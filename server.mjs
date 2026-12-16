import http from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { createGateway } from './safepay.mjs';
import { CheckoutError, hash, countryNames, checkoutConfig, quoteCart, validateOrder, paymentMatches } from './checkout-core.mjs';
const root=dirname(fileURLToPath(import.meta.url));
export function createStore({env=process.env,gateway=createGateway(env),dataPath=env.DATA_DIR || join(root,'.data')}={}) {
  const catalog=JSON.parse(readFileSync(join(root,'catalog.json'),'utf8'));
  const config=checkoutConfig(env), port=Number(env.PORT || 4242);
  const origin=new URL(env.PUBLIC_ORIGIN || 'http://localhost:'+port).origin;
  if(env.NODE_ENV==='production' && !origin.startsWith('https://'))throw Error('PUBLIC_ORIGIN must use HTTPS in production.');
  mkdirSync(dataPath,{recursive:true});
  const db=new DatabaseSync(join(dataPath,'orders.sqlite'));
  db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, token_hash TEXT UNIQUE NOT NULL, fingerprint TEXT NOT NULL, tracker TEXT UNIQUE, data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS payment_events (id TEXT PRIMARY KEY, type TEXT NOT NULL, order_id TEXT, received_at TEXT NOT NULL);');
  const byId=id=>{const row=db.prepare('SELECT data FROM orders WHERE id=?').get(id);return row?JSON.parse(row.data):null;};
  function save(order){db.prepare('UPDATE orders SET tracker=?,data=? WHERE id=?').run(order.tracker || null,JSON.stringify(order),order.id);}
  const active=new Set(),limits=new Map();
  function rateLimit(req) {
    const key=req.socket.remoteAddress,now=Date.now();
    if(limits.size>10000)for(const [k,v] of limits)if(now>v.until)limits.delete(k);
    const v=limits.get(key);
    if(!v || now>v.until)limits.set(key,{count:1,until:now+60000});
    else if(++v.count>90)throw new CheckoutError('Too many requests. Please wait a minute.',429);
  }
  function publicOrder(order){return {id:order.id,reference:order.reference,status:order.status,payment:'card',quote:order.quote,customer:order.customer,createdAt:order.createdAt};}
  function markPaid(order) {
    order.status='paid';order.paidAt ||= new Date().toISOString();save(order);
  }
  async function refreshPayment(order) {
    if(order.status!=='paid' && order.tracker) {
      const tracker=await gateway.fetchTracker(order.tracker);
      if(paymentMatches(order,tracker))markPaid(order);
    }
  }
  async function webhook(req,res) {
    if(!gateway.enabled)throw new CheckoutError('Payments are unavailable.',503);
    const raw=await body(req);
    if(!gateway.verify(raw,req.headers['x-sfpy-signature']))throw new CheckoutError('Invalid webhook signature.',400);
    let event;try{event=JSON.parse(raw);}catch{throw new CheckoutError('Invalid webhook payload.');}
    if(typeof event.token!=='string' || event.merchant_api_key!==gateway.publicKey)throw new CheckoutError('Invalid webhook account.',400);
    if(db.prepare('SELECT id FROM payment_events WHERE id=?').get(event.token))return json(res,200,{received:true});
    const data=event.data || {};
    const row=db.prepare('SELECT data FROM orders WHERE tracker=?').get(typeof data.tracker==='string'?data.tracker:'');
    const order=row?JSON.parse(row.data):null;
    if(event.type==='payment.succeeded' && !order)throw new CheckoutError('Order not ready. Retry delivery.',409);
    if(order && event.type==='payment.succeeded' &&
       (data.state!=='TRACKER_ENDED' || data.amount!==order.quote.total || data.currency!=='PKR' || data.metadata?.order_id!==order.id))throw new CheckoutError('Payment does not match order.',400);
    db.exec('BEGIN IMMEDIATE');
    try {
      if(order && event.type==='payment.succeeded')markPaid(order);
      db.prepare('INSERT INTO payment_events VALUES (?,?,?,?)').run(event.token,String(event.type),order?.id || null,new Date().toISOString());
      db.exec('COMMIT');
    } catch(e){db.exec('ROLLBACK');throw e;}
    json(res,200,{received:true});
  }
  async function createOrder(req,res,input) {
    const key=req.headers['idempotency-key'];
    if(typeof key!=='string' || !/^[a-f0-9]{64}$/.test(key))throw new CheckoutError('Invalid checkout request. Please reload.');
    const valid=validateOrder(input,catalog,config);
    if(!gateway.enabled)throw new CheckoutError('Card payments are currently unavailable. Your cart has been kept. Please try again later.',503);
    const tokenHash=hash(key),fingerprint=hash(JSON.stringify(valid));
    if(active.has(tokenHash))throw new CheckoutError('Your order is being processed. Please try again shortly.',409);
    active.add(tokenHash);
    try {
      const row=db.prepare('SELECT * FROM orders WHERE token_hash=?').get(tokenHash);
      let order;
      if(row) {
        if(row.fingerprint!==fingerprint)throw new CheckoutError('This checkout changed. Please refresh and review your order.',409);
        order=JSON.parse(row.data);
      } else {
        const id=randomUUID();
        order={...valid,id,reference:'ST-'+id.slice(0,8).toUpperCase(),createdAt:new Date().toISOString(),status:'pending_payment'};
        db.prepare('INSERT INTO orders (id,token_hash,fingerprint,data) VALUES (?,?,?,?)').run(id,tokenHash,fingerprint,JSON.stringify(order));
      }
      if(order.status==='paid')return json(res,200,publicOrder(order));
      if(!order.tracker) {order.tracker=await gateway.createTracker(order);save(order);}
      else await refreshPayment(order);
      if(order.status==='paid')return json(res,200,publicOrder(order));
      const checkoutUrl=await gateway.checkoutURL(order,origin);
      json(res,200,{...publicOrder(order),checkoutUrl});
    } finally {active.delete(tokenHash);}
  }
  const staticFiles=new Set(['index.html','category.html','product.html','script.js','style.css','checkout.html','checkout.css','checkout.js']);
  const types={html:'text/html',css:'text/css',js:'text/javascript'};
  const server=http.createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('X-Frame-Options','DENY');
    try {
      const url=new URL(req.url,origin),path=url.pathname;
      if(path==='/api/payments/webhook' && req.method==='POST')return await webhook(req,res);
      if(path.startsWith('/api/')) {
        rateLimit(req);
        if(req.method==='POST') {
          if(req.headers.origin!==origin)throw new CheckoutError('Please open checkout from the store website.',403);
          if(!String(req.headers['content-type']).startsWith('application/json'))throw new CheckoutError('JSON required.',415);
        }
        if(path==='/api/config' && req.method==='GET')return json(res,200,{
          ...config,countries:config.countries.map(code=>({code,name:countryNames[code]})),
          cardEnabled:gateway.enabled,testMode:gateway.enabled && gateway.testMode
        });
        if(path==='/api/quote' && req.method==='POST') {
          const input=await jsonBody(req);return json(res,200,quoteCart(input.items,input.country,catalog,config));
        }
        if(path==='/api/orders' && req.method==='POST')return await createOrder(req,res,await jsonBody(req));
        if(path.startsWith('/api/orders/') && req.method==='GET') {
          const id=path.split('/').pop(),token=String(req.headers.authorization || '').replace(/^Bearer /,'');
          const row=db.prepare('SELECT data FROM orders WHERE id=? AND token_hash=?').get(id,hash(token));
          if(!row)throw new CheckoutError('Order not found or access expired.',404);
          const order=JSON.parse(row.data);
          // Persisted webhook status is authoritative. Reporting API provides recovery if delivery is delayed.
          try{await refreshPayment(order);}catch{ /* Remain pending; never infer success from the redirect. */ }
          return json(res,200,publicOrder(order));
        }
        throw new CheckoutError('Not found.',404);
      }
      const file=path==='/'?'index.html':path.slice(1);
      if(!['GET','HEAD'].includes(req.method) || !staticFiles.has(file))throw new CheckoutError('Not found.',404);
      res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-cache'});
      res.end(req.method==='HEAD'?undefined:readFileSync(resolve(root,file)));
    }catch(e){
      const status=e instanceof CheckoutError?e.status:500;
      if(status===500)console.error('Checkout operation failed:',e.type || e.code || e.name);
      json(res,status,{error:status===500?'We could not complete this request. Your cart is safe. Please try again.':e.message});
    }
  });
  server.on('close',()=>db.close());
  return {server,origin,port};
}
function json(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function body(req) {
  const chunks=[];let size=0;
  for await(const chunk of req){size+=chunk.length;if(size>65536)throw new CheckoutError('Request is too large.',413);chunks.push(chunk);}
  return Buffer.concat(chunks);
}
async function jsonBody(req) {
  const raw=await body(req);try{return JSON.parse(raw);}catch{throw new CheckoutError('Invalid request.');}
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const {server,origin,port}=createStore();
  server.listen(port,process.env.HOST || '127.0.0.1',()=>console.log('STRYDE running at '+origin));
}
