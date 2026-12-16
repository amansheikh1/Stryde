import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHmac} from 'node:crypto';
import {createStore} from '../server.mjs';
import {verifyWebhook,createGateway} from '../safepay.mjs';
const secret='test-webhook-secret', key='a'.repeat(64);
const input={customer:{firstName:'Ayesha',lastName:'Khan',email:'test@example.com',phone:'+923001234567',address:'12 Test Street',city:'Lahore',region:'Punjab',postalCode:'54000',country:'PK',apartment:'',notes:''},items:[{id:'L001',size:'9',qty:2,price:1}],payment:'card',confirmed:true};
test('checkout totals, validation, idempotency, authorization, signed payment verification and persistence',async()=>{
 const dataPath=await mkdtemp(join(tmpdir(),'stryde-test-'));
 let creations=0,urlFailure=false;
 const gateway={enabled:true,testMode:true,publicKey:'public_test',
  verify:(raw,sig)=>verifyWebhook(raw,sig,secret),
  createTracker:async()=>{creations++;return 'track_test';},
  fetchTracker:async()=>({token:'track_test',state:'TRACKER_STARTED'}),
  checkoutURL:async()=>{if(urlFailure)throw Error('connection failed');return 'https://sandbox.api.getsafepay.com/embedded/?tracker=track_test';}};
 const origin='http://localhost:4242';
 let app=createStore({env:{PUBLIC_ORIGIN:origin},gateway,dataPath});
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
 let base='http://127.0.0.1:'+app.server.address().port;
 const request=async(path,body,headers={})=>{const r=await fetch(base+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Origin:origin,...headers},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json()};};
 const order=()=>request('/api/orders',input,{'Idempotency-Key':key});
 try {
  const q=await request('/api/quote',{items:input.items,country:'PK'});assert.equal(q.data.total,1480000);
  assert.equal((await request('/api/quote',{items:[{id:'L001',size:'9',qty:-1}],country:'PK'})).status,400);
  assert.equal((await request('/api/quote',{items:[{id:'unknown',size:'9',qty:1}],country:'PK'})).status,400);
  assert.equal((await request('/api/quote',{items:[{id:'L001',size:'6',qty:1}],country:'PK'})).status,400);
  assert.equal((await request('/api/quote',{items:[],country:'PK'})).status,400);
  const foreign=await request('/api/quote',{items:input.items,country:'US'});assert.equal(foreign.data.total,1830000);
  assert.equal((await request('/api/orders',{...input,payment:'cod'},{'Idempotency-Key':key})).status,400);
  assert.equal((await request('/api/orders',input,{'Idempotency-Key':key,Origin:'https://bad.example'})).status,403);
  for(const path of ['/.env','/catalog.json','/server.mjs','/.data/orders.sqlite'])assert.equal((await request(path)).status,404);
  urlFailure=true;assert.equal((await order()).status,500);urlFailure=false;
  const first=await order();assert.equal(first.status,200);assert.equal(first.data.status,'pending_payment');assert.equal(creations,1);
  const repeat=await order();assert.equal(repeat.data.id,first.data.id);assert.equal(creations,1);
  const id=first.data.id;
  assert.equal((await request('/api/orders/'+id)).status,404);
  assert.equal((await request('/api/orders/'+id,null,{Authorization:'Bearer '+key})).data.status,'pending_payment');
  const event={token:'evt_test',merchant_api_key:'public_test',version:'2.0.0',type:'payment.succeeded',data:{tracker:'track_test',state:'TRACKER_ENDED',amount:1480000,currency:'PKR',metadata:{order_id:id}}};
  async function hook(event,valid=true) {
    const raw=JSON.stringify(event),signature=valid?createHmac('sha512',secret).update(raw).digest('hex'):'f'.repeat(128);
    return request('/api/payments/webhook',event,{'x-sfpy-signature':signature});
  }
  assert.equal((await hook(event,false)).status,400);
  assert.equal((await hook({...event,data:{...event.data,amount:1}})).status,400);
  assert.equal((await hook(event)).status,200);
  assert.equal((await hook(event)).status,200);
  assert.equal((await request('/api/orders/'+id,null,{Authorization:'Bearer '+key})).data.status,'paid');
  assert.equal((await order()).data.checkoutUrl,undefined);
  await new Promise(r=>app.server.close(r));
  app=createStore({env:{PUBLIC_ORIGIN:origin},gateway,dataPath});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+app.server.address().port;
  assert.equal((await request('/api/orders/'+id,null,{Authorization:'Bearer '+key})).data.status,'paid');
 }finally {await new Promise(r=>app.server.close(r));await rm(dataPath,{recursive:true,force:true});}
});
test('unconfigured card payments fail safely',async()=>{
 const dataPath=await mkdtemp(join(tmpdir(),'stryde-disabled-'));
 const app=createStore({env:{},dataPath});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
 try{
  const url='http://127.0.0.1:'+app.server.address().port;
  const config=await (await fetch(url+'/api/config')).json();assert.equal(config.cardEnabled,false);
  const r=await fetch(url+'/api/orders',{method:'POST',headers:{Origin:'http://localhost:4242','Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(input)});
  assert.equal(r.status,503);
 }finally{await new Promise(r=>app.server.close(r));await rm(dataPath,{recursive:true,force:true});}
});
test('Safepay SDK adapter follows installed API contract',async()=>{
 const calls=[];
 const client={payments:{session:{setup:async body=>{calls.push(body);return {data:{tracker:{token:'track_sdk'}}};}}},
 client:{passport:{create:async()=>({data:'temporary-token'})}},
 checkout:{createCheckoutUrl:options=>{calls.push(options);return 'https://sandbox.api.getsafepay.com/embedded/';}},
 reporter:{payments:{fetch:async token=>({data:{tracker:{token,state:'TRACKER_ENDED'}}})}}};
 const g=createGateway({SAFEPAY_PUBLIC_KEY:'public',SAFEPAY_SECRET_KEY:'secret',SAFEPAY_WEBHOOK_SECRET:secret},client);
 const order={id:'order-sdk',quote:{total:740000},tracker:'track_sdk'};
 assert.equal(await g.createTracker(order),'track_sdk');
 assert.equal(calls[0].amount,740000);assert.equal(calls[0].currency,'PKR');
 await g.checkoutURL(order,'https://store.example');
 assert.equal(calls[1].tracker,'track_sdk');assert.equal(calls[1].env,'sandbox');
 assert.equal((await g.fetchTracker('track_sdk')).state,'TRACKER_ENDED');
});

import Safepay from '@sfpy/node-core';
import {paymentMatches} from '../checkout-core.mjs';
test('installed Safepay SDK sends the documented routes and merchant authentication',async()=>{
 const requests=[];
 const sdk=Safepay('private_test',{authType:'secret',host:'https://sandbox.api.getsafepay.com',httpClient:{
  async makeRequest(host,path,method,headers,data){
   requests.push({host,path,method,headers,data});
   const response=path.includes('passport')?{data:'passport-test'}:{data:{tracker:{token:'track_contract',state:'TRACKER_STARTED'}}};
   return {getStatusCode:()=>200,toJSON:async()=>response};
  }
 }});
 const g=createGateway({SAFEPAY_PUBLIC_KEY:'public_test',SAFEPAY_SECRET_KEY:'private_test',SAFEPAY_WEBHOOK_SECRET:secret},sdk);
 const order={id:'order-contract',quote:{total:740000},tracker:'track_contract'};
 await g.createTracker(order);
 const url=new URL(await g.checkoutURL(order,'https://shop.example'));
 await g.fetchTracker(order.tracker);
 assert.equal(requests[0].path,'/order/payments/v3/');
 assert.equal(requests[1].path,'/client/passport/v1/token');
 assert.equal(requests[2].path,'/reporter/api/v1/payments/track_contract');
 assert.equal(requests[0].headers['x-sfpy-merchant-secret'],'private_test');
 assert.equal(url.origin,'https://sandbox.api.getsafepay.com');
 assert.equal(url.searchParams.get('tracker'),'track_contract');
 assert.equal(url.searchParams.get('redirect_url'),'https://shop.example/checkout.html?order=order-contract');
 const paid={token:order.tracker,state:'TRACKER_ENDED',metadata:{order_id:{value:order.id}},purchase_totals:{quote_amount:{currency:'PKR',amount:740000}}};
 assert.equal(paymentMatches(order,paid),true);
 assert.equal(paymentMatches(order,{...paid,state:'TRACKER_AUTHORIZED'}),false);
 assert.equal(paymentMatches(order,{...paid,token:'track_other'}),false);
 assert.equal(paymentMatches(order,{...paid,purchase_totals:{quote_amount:{currency:'USD',amount:740000}}}),false);
});
