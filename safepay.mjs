import Safepay from '@sfpy/node-core';
import { createHmac, timingSafeEqual } from 'node:crypto';
export function verifyWebhook(raw, signature, secret) {
  if(!secret || typeof signature!=='string' || !/^[a-fA-F0-9]{128}$/.test(signature)) return false;
  const expected=createHmac('sha512',secret).update(raw).digest();
  return timingSafeEqual(expected,Buffer.from(signature,'hex'));
}
export function createGateway(env=process.env, clientOverride) {
  const environment=env.SAFEPAY_ENVIRONMENT || 'sandbox';
  if(!['sandbox','production'].includes(environment)) throw Error('Invalid SAFEPAY_ENVIRONMENT');
  const publicKey=env.SAFEPAY_PUBLIC_KEY;
  const enabled=Boolean(publicKey && env.SAFEPAY_SECRET_KEY && env.SAFEPAY_WEBHOOK_SECRET);
  const client=clientOverride || (enabled ? Safepay(env.SAFEPAY_SECRET_KEY,{
    authType:'secret',host:environment==='production'?'https://api.getsafepay.com':'https://sandbox.api.getsafepay.com',timeout:20000
  }):null);
  return {
    enabled,testMode:environment==='sandbox',publicKey,
    verify(raw,signature){return verifyWebhook(raw,signature,env.SAFEPAY_WEBHOOK_SECRET);},
    async createTracker(order) {
      const response=await client.payments.session.setup({
        merchant_api_key:publicKey,intent:env.SAFEPAY_INTENT || 'CYBERSOURCE',
        mode:'payment',entry_mode:'raw',currency:'PKR',amount:order.quote.total,
        metadata:{order_id:order.id},include_fees:false
      });
      const token=response?.data?.tracker?.token;
      if(typeof token!=='string' || !token.startsWith('track_')) throw Error('Invalid Safepay session');
      return token;
    },
    async checkoutURL(order,origin) {
      const response=await client.client.passport.create();
      if(typeof response?.data!=='string' || !response.data)throw Error('Invalid Safepay passport');
      return client.checkout.createCheckoutUrl({
        env:environment,tracker:order.tracker,tbt:response.data,source:'hosted',
        redirect_url:origin+'/checkout.html?order='+order.id,
        cancel_url:origin+'/checkout.html?cancelled=1'
      });
    },
    async fetchTracker(token) {
      const response=await client.reporter.payments.fetch(token);
      if(!response?.data?.tracker)throw Error('Missing Safepay tracker');
      return response.data.tracker;
    }
  };
}
