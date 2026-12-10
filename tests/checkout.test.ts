// File: tests/checkout.test.ts
// Owner: Orders   Stories: O2, O5   Ticket: 21
// Tests for starting the payment.
//
// - Without a login: 401. An empty field: 400. Not enough stock: 409
// - A valid order is saved as pending, the total comes from the database, and the answer has a Stripe url
// - O3: pending text, 404 for someone else's order, and the status is unchanged

import { afterAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { BASE, get, loginAsTestUser, postJson, someProducts } from "./helpers";

const orderIds: number[] = [];
const productIds: number[] = [];
const extraEmails: string[] = [];

afterAll(async () => {
  if (orderIds.length > 0) await sql`delete from orders where id in ${sql(orderIds)}`;
  if (productIds.length > 0) await sql`delete from products where id in ${sql(productIds)}`;
  if (extraEmails.length > 0) await sql`delete from auth.users where email in ${sql(extraEmails)}`;
});

test("POST /api/orders without a login returns 401", async () => {
  const res = await postJson("/api/orders", {
    fullName: "test-checkout",
    address: "Street 1",
    postcode: "12345",
    city: "Town",
    items: [{ productId: 1, quantity: 1 }],
  });
  expect(res.status).toBe(401);
});

test("an empty delivery field returns 400", async () => {
  const cookie = await loginAsTestUser();
  const [product] = await someProducts();
  const res = await postJson(
    "/api/orders",
    {
      fullName: "",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(product.id), quantity: 1 }],
    },
    cookie,
  );
  expect(res.status).toBe(400);
  const body = await res.json();
  expect(body.error).toBe("Please fill in all fields");
});

test("not enough stock returns 409 and saves no order", async () => {
  const cookie = await loginAsTestUser();
  const [product] = await sql<{ id: number }[]>`
    insert into products (name, description, material, price, stock, category, image_url)
    values (${"test-checkout-stock"}, ${"A test product"}, ${"Test"}, 100, 0, ${"decor"}, ${"/images/brass-vase.jpg"})
    returning id
  `;
  productIds.push(Number(product.id));

  const res = await postJson(
    "/api/orders",
    {
      fullName: "test-checkout-stock",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(product.id), quantity: 1 }],
    },
    cookie,
  );
  expect(res.status).toBe(409);
  const saved = await sql`select id from orders where full_name = ${"test-checkout-stock"}`;
  expect(saved).toHaveLength(0);
});

test("a valid order is pending and the answer has a Stripe url", async () => {
  const cookie = await loginAsTestUser();
  const [product] = await someProducts();
  const quantity = 2;
  const res = await postJson(
    "/api/orders",
    {
      fullName: "test-checkout",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(product.id), quantity, price: 1 }],
    },
    cookie,
  );
  const body = await res.json();
  if (body.id) orderIds.push(Number(body.id));
  expect(res.status).toBe(201);
  expect(body.url).toContain("checkout.stripe.com");

  const [saved] = await sql<{ total: number; status: string; unit_price: number }[]>`
    select orders.total, orders.status, order_items.unit_price
    from orders
    join order_items on order_items.order_id = orders.id
    where orders.id = ${body.id}
  `;
  expect(saved.status).toBe("pending");
  expect(Number(saved.unit_price)).toBe(Number(product.price));
  expect(Number(saved.total)).toBe(Number(product.price) * quantity);
});

test("a pending order shows that the payment is being confirmed and the status stays the same", async () => {
  const cookie = await loginAsTestUser();
  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error("TEST_USER_EMAIL is not set");
  const [user] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;
  const [order] = await sql<{ id: number; status: string }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total, status)
    values (${user.id}, ${"test-pending-status"}, ${"Street 1"}, ${"12345"}, ${"Town"}, 100, ${"pending"})
    returning id, status
  `;
  orderIds.push(Number(order.id));

  const res = await get(`/orders/${order.id}`, cookie);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain("We are confirming your payment");
  expect(html).toContain("pending");

  const [after] = await sql<{ status: string }[]>`select status from orders where id = ${order.id}`;
  expect(after.status).toBe(order.status);
});

test("a paid order shows the confirmation and a cancelled order shows the cart link", async () => {
  const cookie = await loginAsTestUser();
  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error("TEST_USER_EMAIL is not set");
  const [user] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;

  const [paid] = await sql<{ id: number }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total, status)
    values (${user.id}, ${"test-paid-status"}, ${"Street 1"}, ${"12345"}, ${"Town"}, 100, ${"paid"})
    returning id
  `;
  const [cancelled] = await sql<{ id: number }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total, status)
    values (${user.id}, ${"test-cancelled-status"}, ${"Street 1"}, ${"12345"}, ${"Town"}, 100, ${"cancelled"})
    returning id
  `;
  orderIds.push(Number(paid.id), Number(cancelled.id));

  const paidHtml = await (await get(`/orders/${paid.id}`, cookie)).text();
  expect(paidHtml).toContain("Order confirmation");
  expect(paidHtml).not.toContain("We are confirming your payment");

  const cancelledRes = await get(`/orders/${cancelled.id}`, cookie);
  const cancelledHtml = await cancelledRes.text();
  expect(cancelledRes.status).toBe(200);
  expect(cancelledHtml).toContain("The payment was cancelled");
  expect(cancelledHtml).toContain("Back to cart");
});

test("someone else's order shows the 404 page and the status stays the same", async () => {
  const cookie = await loginAsTestUser();
  const email = `test-other-order-${Date.now()}@example.com`;
  extraEmails.push(email);
  const registered = await fetch(`${BASE}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "test-password-123", fullName: "test-other" }),
  });
  expect(registered.status).toBe(201);
  const [owner] = await sql<{ id: string }[]>`select id from auth.users where email = ${email}`;
  const [order] = await sql<{ id: number; status: string }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total, status)
    values (${owner.id}, ${"test-other-order"}, ${"Street 1"}, ${"12345"}, ${"Town"}, 100, ${"pending"})
    returning id, status
  `;
  orderIds.push(Number(order.id));

  const res = await get(`/orders/${order.id}`, cookie);
  const html = await res.text();
  expect(res.status).toBe(404);
  expect(html).toContain("This page could not be found");

  const [after] = await sql<{ status: string }[]>`select status from orders where id = ${order.id}`;
  expect(after.status).toBe(order.status);
});
