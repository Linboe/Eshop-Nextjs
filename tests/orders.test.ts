// File: tests/orders.test.ts
// Owner: Person C (Orders)   Tickets: 11, 12, 13, 14
// Integration tests for orders.
//
// - Ticket 11: /checkout redirects when logged out, and returns 200 for the test customer
// - Logged in: POST /api/orders -> 201, status pending, and the saved total = price from the database x quantity
// - No login -> 401. An empty field -> 400
// - /orders/[id] shows the order; /orders/999999999 gives 404; /profile shows the order number
// - Name the orders test-... and remove them in afterAll

import { afterAll, expect, test } from "vitest";
import { sql } from "../lib/db";
import { formatDate, formatPrice } from "../lib/format";
import { get, loginAsTestUser, postJson, someProducts } from "./helpers";

const orderIds: number[] = [];

afterAll(async () => {
  if (orderIds.length === 0) return;
  await sql`delete from orders where id in ${sql(orderIds)}`;
});

test("checkout redirects when logged out", async () => {
  const res = await get("/checkout");
  expect(res.status).toBe(307);
  expect(res.headers.get("location")).toContain("/login?next=/checkout");
});

test("checkout loads for the test customer", async () => {
  const cookie = await loginAsTestUser();
  const res = await get("/checkout", cookie);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain("Checkout");
  expect(html).toContain("Your cart is empty");
  expect(html).toContain("/products");
});

test("posting an order without login returns 401", async () => {
  const res = await postJson("/api/orders", {
    fullName: "test-nobody",
    address: "Street 1",
    postcode: "12345",
    city: "Town",
    items: [{ productId: 1, quantity: 1 }],
  });
  expect(res.status).toBe(401);
});

test("an empty delivery field returns 400", async () => {
  const cookie = await loginAsTestUser();
  const products = await someProducts();
  const res = await postJson(
    "/api/orders",
    {
      fullName: "",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(products[0].id), quantity: 1 }],
    },
    cookie,
  );
  expect(res.status).toBe(400);
  const body = await res.json();
  expect(body.error).toBe("Please fill in all fields");
});

test("the test customer can place an order", async () => {
  const cookie = await loginAsTestUser();
  const products = await someProducts();
  const product = products[0];
  const quantity = 2;
  const res = await postJson(
    "/api/orders",
    {
      fullName: "test-order",
      address: "Street 1",
      postcode: "12345",
      city: "Town",
      items: [{ productId: Number(product.id), quantity }],
    },
    cookie,
  );
  expect(res.status).toBe(201);
  const body = await res.json();
  orderIds.push(Number(body.id));

  const [saved] = await sql<{ total: number; status: string }[]>`
    select total, status from orders where id = ${body.id}
  `;
  expect(Number(saved.total)).toBe(Number(product.price) * quantity);
  expect(saved.status).toBe("pending");
});

test("the order page shows the test customer's order", async () => {
  const cookie = await loginAsTestUser();
  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error("TEST_USER_EMAIL is not set");
  const [user] = await sql<{ id: string }[]>`
    select id from auth.users where email = ${email}
  `;
  const products = await someProducts();
  const product = products[0];
  const quantity = 2;
  const total = Number(product.price) * quantity;

  const [order] = await sql<{ id: number; created_at: Date }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total)
    values (${user.id}, ${"test-confirm"}, ${"Street 1"}, ${"12345"}, ${"Town"}, ${total})
    returning id, created_at
  `;
  const orderId = Number(order.id);
  orderIds.push(orderId);
  await sql`
    insert into order_items (order_id, product_id, product_name, unit_price, quantity)
    values (${order.id}, ${product.id}, ${product.name}, ${product.price}, ${quantity})
  `;

  const res = await get(`/orders/${orderId}`, cookie);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain(`Order ${orderId}`);
  expect(html).toContain("test-confirm");
  expect(html).toContain("Street 1");
  expect(html).toContain("12345");
  expect(html).toContain("Town");
  expect(html).toContain(product.name);
  expect(html).toContain(`Qty ${quantity}`);
  expect(html).toContain(formatPrice(total));
  expect(html).toContain(formatDate(new Date(order.created_at)));
});

test("a missing order shows the 404 page", async () => {
  const cookie = await loginAsTestUser();
  const res = await get("/orders/999999999", cookie);
  const html = await res.text();
  expect(res.status).toBe(404);
  expect(html).toContain("This page could not be found");
});

test("the profile shows the test customer's order number", async () => {
  const cookie = await loginAsTestUser();
  const email = process.env.TEST_USER_EMAIL;
  if (!email) throw new Error("TEST_USER_EMAIL is not set");
  const [user] = await sql<{ id: string }[]>`
    select id from auth.users where email = ${email}
  `;
  const [product] = await someProducts();
  const [order] = await sql<{ id: number }[]>`
    insert into orders (user_id, full_name, address, postcode, city, total)
    values (${user.id}, ${"test-history"}, ${"Street 1"}, ${"12345"}, ${"Town"}, ${Number(product.price)})
    returning id
  `;
  const orderId = Number(order.id);
  orderIds.push(orderId);

  const res = await get("/profile", cookie);
  const html = await res.text();
  expect(res.status).toBe(200);
  expect(html).toContain(`Order ${orderId}`);
  expect(html).toContain(`/orders/${orderId}`);
});
