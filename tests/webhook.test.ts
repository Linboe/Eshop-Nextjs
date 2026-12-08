// File: tests/webhook.test.ts
// Owner: Orders   Stories: O6   Ticket: 23
// Tests for the Stripe webhook. The test signs its own events with STRIPE_WEBHOOK_SECRET.
//
// - A wrong or missing signature gives 400 and changes nothing
// - A signed completed event sets the order to paid, sets paid_at, and lowers the stock once
// - The same event again does not change the stock or confirmation_sent_at
// - The answer is 200 even though the email and the search update are not built yet
// - O7 and O8 stay for ticket 24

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

function completedEvent(orderId: number) {
  return JSON.stringify({
    id: "evt_test_completed",
    type: "checkout.session.completed",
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

test("a signed completed event marks the order paid once and lowers the stock once", async () => {
  const { orderId, productId } = await makeOrder(5, 2);
  const body = completedEvent(orderId);

  const first = await postWebhook(body, sign(body));
  expect(first.status).toBe(200);
  const [paid] = await sql<{ status: string; paid_at: Date | null; confirmation_sent_at: Date | null }[]>`
    select status, paid_at, confirmation_sent_at from orders where id = ${orderId}
  `;
  const [afterFirst] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
  expect(paid.status).toBe("paid");
  expect(paid.paid_at).not.toBeNull();
  expect(afterFirst.stock).toBe(3);

  const second = await postWebhook(body, sign(body));
  expect(second.status).toBe(200);
  const [again] = await sql<{ status: string; paid_at: Date | null; confirmation_sent_at: Date | null }[]>`
    select status, paid_at, confirmation_sent_at from orders where id = ${orderId}
  `;
  const [afterSecond] = await sql<{ stock: number }[]>`select stock from products where id = ${productId}`;
  expect(again.status).toBe("paid");
  expect(String(again.paid_at)).toBe(String(paid.paid_at));
  expect(again.confirmation_sent_at).toBe(paid.confirmation_sent_at);
  expect(afterSecond.stock).toBe(3);
});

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

test.todo("O7: an expired event cancels a pending order, and never changes a paid order");
test.todo("O8: not enough stock: the order is cancelled and the answer is 200");
