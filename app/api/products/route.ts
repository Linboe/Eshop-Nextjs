// File: app/api/products/route.ts
// Owner: Person A (Products)   Tickets: 09
// GET /api/products?ids=1,2,3 (the cart needs product details).
//
// - Read the ids from the query. Missing, or not numbers -> 400
// - Otherwise 200 with { products }. Use sql`... where id in ${sql(ids)}`

import { sql } from "@/lib/db";
import type { Product } from "@/lib/types";

// GET /api/products?ids=1,2,3
// Used by the cart, which only knows the ids of the products.
export async function GET(request: Request) {
  const idsParam = new URL(request.url).searchParams.get("ids");

  if (!idsParam) {
    return Response.json({ error: "ids is required" }, { status: 400 });
  }

  const parts = idsParam.split(",");
  const ids = parts.map(Number);
  const allNumbers = parts.every((part) => /^\d+$/.test(part)) && ids.every(Number.isSafeInteger);

  if (!allNumbers) {
    return Response.json({ error: "ids must be numbers separated by commas" }, { status: 400 });
  }

  const products = await sql<Product[]>`
    select id, name, description, material, price, category, image_url
    from products
    where id in ${sql(ids)}
    order by id
  `;

  return Response.json({ products });
}