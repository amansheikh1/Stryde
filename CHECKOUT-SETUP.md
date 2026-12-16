# STRYDE card checkout

The store now uses a dedicated customer-details → payment/review → confirmation flow.
Debit and credit cards use Safepay Hosted Checkout. No card number or CVV is collected by this server. Stripe and cash on delivery are not included.

## Run locally
Requires Node.js 24 or newer.
1. Run `npm ci`.
2. Copy `.env.example` to `.env` and configure it locally. Never share or commit secret keys.
3. Run `npm start`.
4. Open http://localhost:4242 and add a product to the bag.

Use that origin consistently. Opening HTML through file:// or another static server cannot process checkout requests.
With no merchant credentials, the page works for details, cart editing and review, but card submission is disabled. No payment is simulated.

## Safepay setup
1. Create a Safepay sandbox account and get its public API key, secret API key and webhook HMAC shared secret.
2. Set SAFEPAY_PUBLIC_KEY, SAFEPAY_SECRET_KEY and SAFEPAY_WEBHOOK_SECRET in .env. Keep SAFEPAY_ENVIRONMENT=sandbox.
3. Confirm the account's enabled processing intent (CYBERSOURCE by default; use MPGS only if assigned by Safepay).
4. Expose the server using HTTPS for webhook testing. Set PUBLIC_ORIGIN to that exact HTTPS origin.
5. In Safepay Developers > Endpoints, register:
   https://YOUR-DOMAIN/api/payments/webhook
   Subscribe to payment.succeeded version 2.0.0. payment.failed events are acknowledged without marking an order paid.
6. Test successful, declined, cancelled and 3-D Secure card journeys using Safepay's official test cards.
7. Obtain live merchant approval and enable domestic/international cards with Safepay. Switch all three credentials to live values and SAFEPAY_ENVIRONMENT=production.
8. Deploy the Node server behind HTTPS with NODE_ENV=production. Set HOST=0.0.0.0 if your hosting platform requires it. Keep PUBLIC_ORIGIN set to the public store URL.

Live transactions have NOT been verified: no merchant credentials were supplied. Automated tests use a local fake gateway to verify our own order and webhook logic, not a real card network.

## Store settings to review before launch
- Prices and available sizes are in catalog.json, extracted from the existing store. Update this authoritative server catalog whenever storefront prices or availability change.
- Starter shipping settings: Pakistan complimentary; US, UK, UAE, Canada and Australia PKR 3,500. Set countries and rates to your actual fulfillment policy.
- TAX_BASIS_POINTS defaults to 0; set the applicable rate for your business. This is a simple configured rate, not a jurisdictional tax engine.
- No live stock reservation, shipping carrier integration, promotional-code system, order email service or admin dashboard is configured. Add these before relying on them operationally.
- Publish your actual contact, privacy, returns and delivery policies before launch.

## Orders and verification
Orders and event IDs persist in .data/orders.sqlite. Keep this directory on durable storage and back it up. Only run one Node process against this checkout database; horizontal scaling needs a shared database and distributed locks.
The server prices orders from its catalog; client prices are ignored. It checks sizes, quantities and addresses.
An opaque per-attempt key prevents duplicate submissions and protects order lookup. Customers must use the same browser session to view the returned confirmation.
Paid status comes from a signed Safepay webhook, or an authenticated reporting API response matching the stored tracker, order metadata, currency and total. Redirect parameters alone never mark orders paid.
Only a verified paid order removes purchased quantities from the cart. Cancelled/failed payments retain the cart.
Use the Safepay Dashboard for payment operations. Refund fulfillment workflows and customer email notifications are not implemented.

## Tests
Run `npm test` for order validation, amount tampering, idempotent retries, webhook signature checks, order privacy, persisted payments, missing credentials, and SDK adapter coverage.

Official references:
- https://safepay-docs.netlify.app/build-your-integration/express-checkout/
- https://safepay-docs.netlify.app/developers/webhooks/verify-hmac-signatures/
- https://safepay-docs.netlify.app/developers/webhooks/webhook-types/
