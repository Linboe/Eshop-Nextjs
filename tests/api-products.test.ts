import { expect, test } from "vitest";
import { get, someProducts } from "./helpers";

test("P5: GET /api/products?ids= returns the products", async () => {
  const products = await someProducts();
  const ids = products.map((p) => p.id).join(",");
  const res = await get(`/api/products?ids=${ids}`);
  const data = await res.json();
  expect(res.status).toBe(200);
  expect(data.products).toHaveLength(products.length);
});

test("P5: missing or bad ids give 400", async () => {
  expect((await get("/api/products")).status).toBe(400);
  expect((await get("/api/products?ids=abc")).status).toBe(400);
});
