// File: lib/integrations/payment.ts
// Owner: Orders   Stories: O2, O5   Ticket: 21
// All code that talks to Stripe. No other file imports stripe.
//
// - createCheckoutSession({ orderId, items, customerEmail }) returns { url, sessionId }
// - Prices are kronor from the database, sent to Stripe as öre. The session lasts 30 minutes
// - client_reference_id is the order number. An idempotency key stops a second session for the same order
// - Refuse to start unless STRIPE_SECRET_KEY starts with sk_test_
// - A time limit of 10 seconds. If Stripe is down, throw PaymentUnavailableError

const MESSAGE = "Payment is unavailable right now, please try again";

export class PaymentUnavailableError extends Error {
  constructor() {
    super(MESSAGE);
    this.name = "PaymentUnavailableError";
  }
}

type CheckoutItem = { name: string; unitPrice: number; quantity: number };

export async function createCheckoutSession({
  orderId,
  items,
  customerEmail,
  origin,
}: {
  orderId: number;
  items: CheckoutItem[];
  customerEmail: string;
  origin: string;
}) {
  const secret = process.env.STRIPE_SECRET_KEY ?? "";
  if (!secret.startsWith("sk_test_")) throw new PaymentUnavailableError();

  const params = new URLSearchParams();
  params.set("mode", "payment");
  params.set("success_url", `${origin}/orders/${orderId}`);
  params.set("cancel_url", `${origin}/cart`);
  params.set("client_reference_id", String(orderId));
  params.set("customer_email", customerEmail);
  params.set("expires_at", String(Math.floor(Date.now() / 1000) + 30 * 60));
  items.forEach((item, index) => {
    params.set(`line_items[${index}][quantity]`, String(item.quantity));
    params.set(`line_items[${index}][price_data][currency]`, "sek");
    params.set(`line_items[${index}][price_data][unit_amount]`, String(item.unitPrice * 100));
    params.set(`line_items[${index}][price_data][product_data][name]`, item.name);
  });

  let res: Response;
  try {
    res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": `order-${orderId}`,
      },
      body: params,
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new PaymentUnavailableError();
  }

  if (!res.ok) throw new PaymentUnavailableError();
  const data: { id?: unknown; url?: unknown } = await res.json();
  if (typeof data.id !== "string" || typeof data.url !== "string") throw new PaymentUnavailableError();
  return { url: data.url, sessionId: data.id };
}
