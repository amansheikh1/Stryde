import { createHash } from 'node:crypto';
export class CheckoutError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}
export const hash = value => createHash('sha256').update(value).digest('hex');
export const countryNames = {PK:'Pakistan',US:'United States',GB:'United Kingdom',AE:'United Arab Emirates',CA:'Canada',AU:'Australia'};
export function checkoutConfig(env = process.env) {
  function amount(name, fallback) {
    const n = Number(env[name] ?? fallback);
    if (!Number.isSafeInteger(n) || n < 0 || n > 1000000) throw new Error('Invalid setting: ' + name);
    return n;
  }
  const countries = (env.SHIPPING_COUNTRIES || 'PK,US,GB,AE,CA,AU').split(',').map(v => v.trim());
  if (!countries.length || countries.some(c => !countryNames[c])) throw new Error('Unsupported SHIPPING_COUNTRIES');
  return { countries, domesticShipping: amount('DOMESTIC_SHIPPING_PKR',0)*100,
    internationalShipping: amount('INTERNATIONAL_SHIPPING_PKR',3500)*100,
    taxBasisPoints: amount('TAX_BASIS_POINTS',0), currency:'pkr' };
}
function text(value, label, min=1, max=120) {
  if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) throw new CheckoutError('Please enter a valid ' + label + '.');
  return value.trim();
}
export function quoteCart(raw, country, catalog, config) {
  if (!config.countries.includes(country)) throw new CheckoutError('Please choose an available delivery country.');
  if (!Array.isArray(raw) || !raw.length || raw.length > 30) throw new CheckoutError('Your cart must contain between 1 and 30 items.');
  const seen = new Set();
  const items = raw.map(item => {
    const p = catalog[item?.id];
    if (!p || !Object.hasOwn(catalog,item.id)) throw new CheckoutError('A product is no longer available. Please update your cart.');
    if (!p.sizes.includes(String(item.size))) throw new CheckoutError('Please choose an available size for ' + p.name + '.');
    if (!Number.isInteger(item.qty) || item.qty < 1 || item.qty > 10) throw new CheckoutError('Choose a quantity between 1 and 10 per item.');
    const key = item.id + '-' + item.size;
    if (seen.has(key)) throw new CheckoutError('Duplicate cart item. Please update your cart.');
    seen.add(key);
    return {id:p.id,key,size:String(item.size),qty:item.qty,name:p.name,img:p.img,unitAmount:p.unitAmount};
  });
  const subtotal = items.reduce((s,i)=>s+i.unitAmount*i.qty,0);
  const shipping = country === 'PK' ? config.domesticShipping : config.internationalShipping;
  const tax = Math.round(subtotal*config.taxBasisPoints/10000);
  const total = subtotal+shipping+tax;
  if (!Number.isSafeInteger(total) || total > 99999999) throw new CheckoutError('This order exceeds the online checkout limit.');
  return {items,subtotal,shipping,tax,total,currency:'pkr',country};
}
export function validateOrder(input, catalog, config) {
  if (!input || typeof input !== 'object') throw new CheckoutError('Invalid checkout.');
  const c = input.customer || {};
  const customer = {
    firstName:text(c.firstName,'first name',1,60),lastName:text(c.lastName,'last name',1,60),
    email:text(c.email,'email address',3,254),phone:text(c.phone,'phone number',7,30),
    address:text(c.address,'street address',5,200),apartment:text(c.apartment || '','apartment',0,100),
    city:text(c.city,'city',2,100),region:text(c.region,'province or state',2,100),
    postalCode:text(c.postalCode || '','postal code',c.country === 'AE' ? 0 : 3,20),
    country:text(c.country,'country',2,2),notes:text(c.notes || '','delivery instructions',0,500)
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) throw new CheckoutError('Please enter a valid email address.');
  if (!/^[+\d\s().-]+$/.test(customer.phone) || customer.phone.replace(/\D/g,'').length < 7) throw new CheckoutError('Please enter a valid phone number.');
  if (input.payment !== 'card') throw new CheckoutError('Choose a payment method.');
  if (input.confirmed !== true) throw new CheckoutError('Please confirm your delivery details.');
  return {customer,payment:input.payment,quote:quoteCart(input.items,customer.country,catalog,config)};
}
export function paymentMatches(order, tracker) {
  const total=tracker.purchase_totals?.quote_amount;
  return tracker.state === 'TRACKER_ENDED' && tracker.token === order.tracker
    && total?.currency === 'PKR' && total.amount === order.quote.total
    && (tracker.metadata?.order_id?.value === order.id || tracker.metadata?.order_id === order.id);
}
