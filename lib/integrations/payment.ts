// File: lib/integrations/payment.ts
// Owner: Orders   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// All code that talks to Stripe. No other file imports stripe.
//
// - createCheckoutSession({ orderId, items, customerEmail }) returns { url, sessionId }. Prices come from the database, in öre (kronor x 100). The session lasts 30 minutes. client_reference_id is the order number
// - verifyWebhook(rawBody, signature) returns the Stripe event, or throws if the signature is wrong
// - refundPayment(paymentIntentId) refunds a payment
// - Refuse to start unless STRIPE_SECRET_KEY starts with sk_test_
// - A time limit on every call (about 10 seconds). If Stripe is down, throw a PaymentUnavailableError

export {};
