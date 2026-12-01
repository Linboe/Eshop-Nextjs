// File: tests/orders.test.ts
// Owner: Person C (Orders)   Tickets: 11, 12, 13, 14
// Integration tests for orders.
//
// - Ticket 11: /checkout redirects when logged out, and returns 200 for the test customer
// - Logged in: POST /api/orders -> 201 and the saved total = price from the database x quantity
// - No login -> 401. An empty field -> 400
// - /orders/[id] shows the order; /orders/999999999 gives 404; /profile shows the order number
// - Name the orders test-... and remove them in afterAll

import { expect, test } from "vitest";
import { get, loginAsTestUser } from "./helpers";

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
