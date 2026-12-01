// File: tests/orders.test.ts
// Owner: Person C (Orders)   Tickets: 11, 12, 13, 14
// Integration tests for orders.
//
// - Ticket 11: /checkout redirects when logged out, and returns 200 for the test customer
// - Logged in: POST /api/orders -> 201 and the saved total = price from the database x quantity
// - No login -> 401. An empty field -> 400
// - /orders/[id] shows the order; /orders/999999999 gives 404; /profile shows the order number
// - Name the orders test-... and remove them in afterAll

import { afterAll, expect, test } from "vitest";
import { sql } from "../lib/db";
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

  const [saved] = await sql<{ total: number }[]>`
    select total from orders where id = ${body.id}
  `;
  expect(Number(saved.total)).toBe(Number(product.price) * quantity);
});
