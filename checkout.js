(() => {
'use strict';
const $ = id => document.getElementById(id);
const form = $('checkoutForm');
const money = amount => new Intl.NumberFormat('en-PK',{style:'currency',currency:'PKR',minimumFractionDigits:0,maximumFractionDigits:2}).format(amount/100);
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let cart=[],config,quote,requestNumber=0,busy=false,step=1,quoteLoading=false;
let attempt = null;
let paymentPolls = 0, paymentPollTimer;
try { cart=JSON.parse(localStorage.getItem('stryde_cart') || '[]'); if(!Array.isArray(cart)) cart=[]; } catch { cart=[]; }
try { attempt=JSON.parse(sessionStorage.getItem('stryde_checkout_attempt') || 'null'); } catch {}
$('year').textContent=new Date().getFullYear();
async function api(path,body,headers={}) {
  let response;
  try { response=await fetch(path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined}); }
  catch { throw Error('Unable to connect to checkout. Your cart has been kept. Please try again.'); }
  let data;
  try { data=await response.json(); } catch { throw Error('Checkout is unavailable. Please open the store through its checkout server.'); }
  if(!response.ok) { const error=Error(data.error || 'Unable to complete this request.');error.status=response.status;throw error; }
  return data;
}
function showError(message) { $('error').textContent=message;$('error').hidden=false;$('error').focus(); }
function clearError() { $('error').hidden=true; }
function notice(message) { $('notice').textContent=message;$('notice').hidden=!message; }
function saveCart() { localStorage.setItem('stryde_cart',JSON.stringify(cart)); }
function cartInput() { return cart.map(i=>({id:i.id,size:String(i.size),qty:i.qty})); }
function customer() { return Object.fromEntries(['firstName','lastName','email','phone','address','apartment','city','region','postalCode','country','notes'].map(name=>[name,form.elements[name].value.trim()])); }
function setStep(value) {
  step=value;$('detailsPanel').hidden=value!==1;$('paymentPanel').hidden=value!==2;
  for(let i=1;i<=3;i++) { $('step'+i).removeAttribute('aria-current');if(i===value)$('step'+i).setAttribute('aria-current','step'); }
  if(value===2) { const c=customer();$('addressReview').textContent=c.firstName+' '+c.lastName+'\n'+c.email+' · '+c.phone+'\n'+[c.address,c.apartment,c.city,c.region,c.postalCode,config.countries.find(i=>i.code===c.country)?.name].filter(Boolean).join(', '); }
}
function paymentUI() {
  $('cardAvailability').textContent=config?.cardEnabled?(config.testMode?'Test mode: no real payment will be collected.':''):'Online card payments are temporarily unavailable. Please try again later.';
  $('placeOrder').textContent=busy?'Preparing secure payment…':'Continue to secure card payment →';
  $('placeOrder').disabled=busy || quoteLoading || !quote || !config?.cardEnabled;
}
function renderSummary() {
  if(!quote)return;
  $('itemCount').textContent=quote.items.reduce((n,i)=>n+i.qty,0)+' items';
  $('summaryItems').innerHTML=quote.items.map(i=>'<article class="summary-item"><img src="'+esc(i.img)+'" alt="'+esc(i.name)+'"><div><h3 class="item-name">'+esc(i.name)+'</h3><div class="item-meta">Size '+esc(i.size)+'</div><div class="item-price">'+money(i.unitAmount*i.qty)+'</div><div class="item-controls"><button type="button" class="quantity-button" data-key="'+esc(i.key)+'" data-change="-1" aria-label="Decrease quantity of '+esc(i.name)+'" '+(i.qty<=1?'disabled':'')+'>−</button><span>'+i.qty+'</span><button type="button" class="quantity-button" data-key="'+esc(i.key)+'" data-change="1" aria-label="Increase quantity of '+esc(i.name)+'" '+(i.qty>=10?'disabled':'')+'>+</button><button type="button" class="remove" data-key="'+esc(i.key)+'" data-remove="1">Remove</button></div></div></article>').join('');
  for(const [id,key] of [['subtotal','subtotal'],['shipping','shipping'],['tax','tax'],['total','total']]) $(id).textContent=quote[key]===0 && key==='shipping'?'Complimentary':money(quote[key]);
  $('deliveryPrice').textContent=quote.shipping===0?'Complimentary':money(quote.shipping);
  $('deliveryDescription').textContent=quote.country==='PK'?'Delivery within Pakistan.':'International delivery. Import duties may apply.';
}
async function refreshQuote() {
  const request=++requestNumber;quote=null;quoteLoading=true;
  $('continueButton').disabled=true;
  if(!cart.length) { $('checkoutLayout').hidden=true;$('empty').hidden=false;quoteLoading=false;return; }
  $('empty').hidden=true;$('checkoutLayout').hidden=false;
  if(config)paymentUI();
  try {
    const result=await api('/api/quote',{items:cartInput(),country:form.elements.country.value});
    if(request!==requestNumber)return;
    quote=result;renderSummary();$('continueButton').disabled=false;
  } catch(e) { if(request===requestNumber)showError(e.message); }
  finally { if(request===requestNumber) {quoteLoading=false;paymentUI();} }
}
$('summaryItems').addEventListener('click',async e=>{
  const btn=e.target.closest('button[data-key]');if(!btn || busy || quoteLoading)return;
  const index=cart.findIndex(i=>i.id+'-'+i.size===btn.dataset.key);if(index<0)return;
  if(btn.dataset.remove)cart.splice(index,1);else cart[index].qty+=Number(btn.dataset.change);
  saveCart();clearError();await refreshQuote();
});
$('continueButton').addEventListener('click',()=>{
  if(!form.reportValidity() || !quote)return;
  sessionStorage.setItem('stryde_checkout_draft',JSON.stringify(customer()));
  clearError();setStep(2);paymentUI();$('paymentPanel').scrollIntoView({behavior:'smooth',block:'start'});
});
for(const id of ['editDetails','backToDetails'])$(id).addEventListener('click',()=>{setStep(1);$('detailsPanel').scrollIntoView({behavior:'smooth',block:'start'});});
form.elements.country.addEventListener('change',()=>{ $('postalCode').required=form.elements.country.value!=='AE';clearError();paymentUI();refreshQuote(); });
form.querySelectorAll('[name="payment"]').forEach(el=>el.addEventListener('change',paymentUI));
function clearPurchased(order) {
  const marker='stryde_cleared_'+order.id;
  if(sessionStorage.getItem(marker))return;
  let current=[];try{current=JSON.parse(localStorage.getItem('stryde_cart')||'[]');}catch{}
  if(Array.isArray(current)) {
    current=current.map(i=>{const purchased=order.quote.items.find(p=>p.id===i.id && p.size===String(i.size));return purchased?{...i,qty:i.qty-purchased.qty}:i;}).filter(i=>i.qty>0);
    localStorage.setItem('stryde_cart',JSON.stringify(current));
  }
  sessionStorage.setItem(marker,'1');sessionStorage.removeItem('stryde_checkout_draft');
}
function showOrder(order) {
  clearTimeout(paymentPollTimer);
  const complete=order.status==='paid';
  if(complete)clearPurchased(order);
  $('checkoutLayout').hidden=true;$('empty').hidden=true;$('confirmation').hidden=false;
  $('confirmationTitle').textContent=complete?'Your order is confirmed.':order.status==='expired'?'Your payment session expired.':'Your payment is being verified.';
  $('confirmationMessage').textContent=order.status==='paid'?'Payment received. Keep your order reference for your records.':'Your order is saved, but payment has not been confirmed. Your cart is still available.';
  const c=order.customer;
  $('receipt').innerHTML='<div class="receipt"><div class="receipt-line"><span>Order reference</span><strong>'+esc(order.reference)+'</strong></div><div class="receipt-line"><span>Payment</span><span>'+esc(order.status==='paid'?'Card · paid':'Card · pending')+'</span></div>'+order.quote.items.map(i=>'<div class="receipt-line"><span>'+esc(i.name)+'<br><small>Size '+esc(i.size)+' · Qty '+i.qty+'</small></span><span>'+money(i.unitAmount*i.qty)+'</span></div>').join('')+'<div class="receipt-line"><span>Delivery</span><span>'+money(order.quote.shipping)+'</span></div><div class="receipt-line"><span>Tax</span><span>'+money(order.quote.tax)+'</span></div><div class="receipt-line"><strong>Total</strong><strong>'+money(order.quote.total)+'</strong></div><h3>Deliver to</h3><p>'+esc(c.firstName+' '+c.lastName)+'<br>'+esc([c.address,c.apartment,c.city,c.region,c.postalCode,c.country].filter(Boolean).join(', '))+'</p><p>'+esc(c.email)+' · '+esc(c.phone)+'</p></div>';
  if(!complete) {
    const retry=document.createElement('button');retry.className='secondary';retry.textContent=order.status==='expired'?'Return to checkout':'Check payment status';
    retry.addEventListener('click',()=>{if(order.status==='expired'){sessionStorage.removeItem('stryde_checkout_attempt');location.href='checkout.html';}else loadOrder(order.id);});
    $('receipt').append(retry);
  }
  if (complete || paymentPolls === 0) $('confirmation').focus();
  if (!complete && order.status === 'pending_payment' && paymentPolls++ < 10) {
    paymentPollTimer = setTimeout(() => loadOrder(order.id), 3000);
  }
}
async function loadOrder(id) {
  clearError();
  if(!attempt?.key) {showError('Open this order from the same browser session used at checkout. No payment status can be verified here.');return;}
  try {showOrder(await api('/api/orders/'+encodeURIComponent(id),null,{Authorization:'Bearer '+attempt.key}));}
  catch(e){showError(e.message);}
}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy || !quote || quoteLoading || step!==2)return;
  if(!$('confirmed').checked){showError('Please confirm that your contact and delivery details are correct.');$('confirmed').focus();return;}
  const input={customer:customer(),items:cartInput(),payment:form.elements.payment.value,confirmed:true};
  const fingerprint=JSON.stringify(input);
  if(!attempt || attempt.fingerprint!==fingerprint) {
    const bytes=crypto.getRandomValues(new Uint8Array(32));
    attempt={key:Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''),fingerprint};
  }
  sessionStorage.setItem('stryde_checkout_attempt',JSON.stringify(attempt));
  sessionStorage.setItem('stryde_checkout_draft',JSON.stringify(input.customer));
  busy=true;clearError();paymentUI();
  form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=true);
  try {
    const result=await api('/api/orders',input,{'Idempotency-Key':attempt.key});
    attempt.orderId=result.id;sessionStorage.setItem('stryde_checkout_attempt',JSON.stringify(attempt));
    if(result.checkoutUrl) {
      const url=new URL(result.checkoutUrl);if(url.protocol!=='https:' || !['getsafepay.com','sandbox.api.getsafepay.com'].includes(url.hostname))throw Error('Unexpected payment destination. Please contact the store.');
      location.assign(url.href);return;
    }
    history.replaceState(null,'','checkout.html?order='+encodeURIComponent(result.id));showOrder(result);
  } catch(e) {
    showError(e.message);
    if(e.status===410) {attempt=null;sessionStorage.removeItem('stryde_checkout_attempt');}
  } finally {
    busy=false;form.querySelectorAll('input,select,textarea,button').forEach(el=>el.disabled=false);
    $('continueButton').disabled=!quote;paymentUI();
  }
});
$('printReceipt').addEventListener('click',()=>window.print());
window.addEventListener('storage',e=>{if(e.key==='stryde_cart' && !busy && $('confirmation').hidden){try{cart=JSON.parse(e.newValue||'[]');if(!Array.isArray(cart))cart=[];}catch{cart=[];}refreshQuote();}});
async function init() {
  const params=new URLSearchParams(location.search);
  try {
    config=await api('/api/config');
    $('country').innerHTML=config.countries.map(c=>'<option value="'+esc(c.code)+'">'+esc(c.name)+'</option>').join('');
    try {const draft=JSON.parse(sessionStorage.getItem('stryde_checkout_draft')||'null');if(draft)for(const [name,value] of Object.entries(draft))if(form.elements[name])form.elements[name].value=value;}catch{}
    if(!form.elements.country.value)form.elements.country.value=config.countries[0].code;
    $('postalCode').required=form.elements.country.value!=='AE';
    if(params.has('order')) { $('checkoutLayout').hidden=true;await loadOrder(params.get('order'));return; }
    if(params.has('cancelled')) {notice('Payment was cancelled. Your cart and delivery details are still here. You can return to secure payment when you’re ready.');setStep(2);}
    else if(config.testMode)notice('Safepay test mode is active. Card payments on this store are test transactions.');
    paymentUI();await refreshQuote();
  } catch(e) {showError(e.message);$('continueButton').disabled=true;}
}
init();
})();