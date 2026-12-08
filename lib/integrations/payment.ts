// File: lib/integrations/payment.ts
// Owner: Orders   Stories: O2, O5, O6, O8
// All code that talks to Stripe. No other file imports stripe (type imports are fine).
// The functions below are the agreed contract (docs/PRD.md, Touchpoints). Orders fills them in.
//
// - createCheckoutSession: prices in öre (kronor x 100), 30 minutes, client_reference_id = order number, an idempotency key, only sk_test_ keys (ticket 21)
// - verifyWebhook: checks the Stripe-Signature header on the raw body, throws if it is wrong (ticket 23)
// - refundPayment: refunds a payment when a product ran out (ticket 24)
// - A time limit of 10 seconds. If Stripe is down, throw PaymentUnavailableError

import type Stripe from "stripe";

export type CheckoutItem = { productId: number; name: string; unitPrice: number; quantity: number };

export class PaymentUnavailableError extends Error {
  constructor(reason: string) {
    super(`Payment is not available: ${reason}`);
    this.name = "PaymentUnavailableError";
  }
}

export async function createCheckoutSession(input: {
  orderId: number;
  items: CheckoutItem[];
  customerEmail: string;
}): Promise<{ url: string; sessionId: string }> {
  void input;
  throw new Error("Not built yet (Orders, ticket 21)");
}

export async function verifyWebhook(rawBody: string, signature: string | null): Promise<Stripe.Event> {
  void rawBody;
  void signature;
  throw new Error("Not built yet (Orders, ticket 23)");
}

export async function refundPayment(paymentIntentId: string): Promise<void> {
  void paymentIntentId;
  throw new Error("Not built yet (Orders, ticket 24)");
}
