// File: tests/webhook.test.ts
// Owner: Orders   Stories: O6, O7, O8   Ticket: 23, 24
// Tests for the Stripe webhook. The test signs its own events with STRIPE_WEBHOOK_SECRET.
//
// - A wrong or missing signature gives 400 and changes nothing
// - A signed completed event sets the order to paid, sets paid_at, and lowers the stock once
// - The same event again does not change the stock or confirmation_sent_at
// - The answer is 200 even though the email and the search update are not built yet
// - An expired event cancels a pending order and leaves a paid order as it is
// - Not enough stock cancels the order, leaves the stock, and answers 200

import { createHmac } from "node:crypto";
import { afterAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { BASE } from "./helpers";

const orderIds: number[] = [];
const productIds: number[] = [];

afterAll(async () => {
  if (orderIds.length > 0) await sql`delete from orders where id in ${sql(orderIds)}`;
  if (productIds.length > 0) await sql`delete from products where id in ${sql(productIds)}`;
});

function sign(body: string) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set");
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  return `t=${timestamp},v1=${signature}`;
}

function completedEvent(orderId: number, paymentIntent?: string) {
  return JSON.stringify({
    id: "evt_test_completed",
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test_webhook",
        client_reference_id: String(orderId),
        ...(paymentIntent ? { payment_intent: paymentIntent } : {}),
      },
    },
  });
}

function expiredEvent(orderId: number) {
  return JSON.stringify({
    id: "evt_test_expired",
    type: "checkout.session.expired",
    data: { object: { id: "cs_test_webhook", client_reference_id: String(orderId) } },
  });
}

function postWebhook(body: string, signature?: string) {
  return fetch(`${BASE}/api/webhooks/stripe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(signature ? { "stripe-signature": signature } : {}),
    },
    body,
  });
}

async function makeOrder(stock: number, quantity: number) {
  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error("TEST_USER_EMAIL is not set");
  const [user] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;
  const [product] = await sql<{ id: number }[]>`
    insert into products (name, description, material, price, stock, category, image_url)
    values (${`test-webhook-${Date.now()}`}, ${"A test product"}, ${"Test"}, 100, ${stock}, ${"decor"}, ${"/images/brass-vase.jpg"})
    returning id
  `;
  productIds.push(Number(product.id));
  const [order] = await sql<{ id: number }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total, status)
    values (${user.id}, ${"test-webhook"}, ${"Street 1"}, ${"12345"}, ${"Town"}, ${100 * quantity}, ${"pending"})
    returning id
  `;
  orderIds.push(Number(order.id));
  await sql`
    insert into order_items (order_id, product_id, product_name, unit_price, quantity)
    values (${order.id}, ${product.id}, ${"test-webhook"}, 100, ${quantity})
  `;
  return { orderId: Number(order.id), productId: Number(product.id) };
}

test("a wrong or missing signature gives 400 and changes nothing", async () => {
  const { orderId, productId } = await makeOrder(5, 1);
  const body = completedEvent(orderId);

  const missing = await postWebhook(body);
  expect(missing.status).toBe(400);
  const wrong = await postWebhook(body, "t=1,v1=deadbeef");
  expect(wrong.status).toBe(400);

  const [order] = await sql<{ status: string; paid_at: Date | null }[]>`
    select status, paid_at from orders where id = ${orderId}
  `;
  const [product] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
  expect(order.status).toBe("pending");
  expect(order.paid_at).toBeNull();
  expect(product.stock).toBe(5);
});

test(
  "a signed completed event marks the order paid once and lowers the stock once",
  async () => {
    const { orderId, productId } = await makeOrder(5, 2);
    const body = completedEvent(orderId);

    const first = await postWebhook(body, sign(body));
    expect(first.status).toBe(200);
    const [paid] = await sql<
      { status: string; paid_at: Date | null; confirmation_sent_at: Date | null }[]
    >`
      select status, paid_at, confirmation_sent_at from orders where id = ${orderId}
    `;
    const [afterFirst] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
    expect(paid.status).toBe("paid");
    expect(paid.paid_at).not.toBeNull();
    expect(afterFirst.stock).toBe(3);

    const second = await postWebhook(body, sign(body));
    expect(second.status).toBe(200);
    const [again] = await sql<
      { status: string; paid_at: Date | null; confirmation_sent_at: Date | null }[]
    >`
      select status, paid_at, confirmation_sent_at from orders where id = ${orderId}
    `;
    const [afterSecond] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
    expect(again.status).toBe("paid");
    expect(String(again.paid_at)).toBe(String(paid.paid_at));
    expect(String(again.confirmation_sent_at)).toBe(String(paid.confirmation_sent_at));
    expect(afterSecond.stock).toBe(3);
  },
  20_000,
);

test("a failed transaction answers 500 and saves nothing", async () => {
  const { orderId, productId } = await makeOrder(5, 1);
  if (!Number.isInteger(productId)) throw new Error("Bad product id");
  await sql.unsafe(
    `alter table products add constraint test_webhook_stock_fail check (id <> ${productId} or stock <> 4)`,
  );
  try {
    const body = completedEvent(orderId);
    const res = await postWebhook(body, sign(body));
    expect(res.status).toBe(500);
    const [order] = await sql<{ status: string; paid_at: Date | null }[]>`
      select status, paid_at from orders where id = ${orderId}
    `;
    const [product] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
    expect(order.status).toBe("pending");
    expect(order.paid_at).toBeNull();
    expect(product.stock).toBe(5);
  } finally {
    await sql`alter table products drop constraint if exists test_webhook_stock_fail`;
  }
});

test("an expired event cancels a pending order and never changes a paid order", async () => {
  const pending = await makeOrder(5, 1);
  const pendingBody = expiredEvent(pending.orderId);
  const pendingRes = await postWebhook(pendingBody, sign(pendingBody));
  expect(pendingRes.status).toBe(200);
  const [cancelled] = await sql<{ status: string; paid_at: Date | null }[]>`
    select status, paid_at from orders where id = ${pending.orderId}
  `;
  const [pendingStock] = await sql<{ stock: number }[]>`select stock from products where id = ${pending.productId}`;
  expect(cancelled.status).toBe("cancelled");
  expect(cancelled.paid_at).toBeNull();
  expect(pendingStock.stock).toBe(5);

  const paid = await makeOrder(5, 1);
  await sql`update orders set status = ${"paid"}, paid_at = now() where id = ${paid.orderId}`;
  const paidBody = expiredEvent(paid.orderId);
  const paidRes = await postWebhook(paidBody, sign(paidBody));
  expect(paidRes.status).toBe(200);
  const [stillPaid] = await sql<{ status: string }[]>`select status from orders where id = ${paid.orderId}`;
  const [paidStock] = await sql<{ stock: number }[]>`select stock from products where id = ${paid.productId}`;
  expect(stillPaid.status).toBe("paid");
  expect(paidStock.stock).toBe(5);
});

test("not enough stock cancels the order, keeps the stock, and answers 200", async () => {
  const { orderId, productId } = await makeOrder(1, 2);
  const body = completedEvent(orderId, "pi_test_out_of_stock");
  const res = await postWebhook(body, sign(body));
  expect(res.status).toBe(200);
  const [order] = await sql<{ status: string; paid_at: Date | null; confirmation_sent_at: Date | null }[]>`
    select status, paid_at, confirmation_sent_at from orders where id = ${orderId}
  `;
  const [product] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
  expect(order.status).toBe("cancelled");
  expect(order.paid_at).toBeNull();
  expect(order.confirmation_sent_at).toBeNull();
  expect(product.stock).toBe(1);
});
