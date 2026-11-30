// File: app/api/products/route.ts
// Owner: Person A (Products)   Tickets: 09
// GET /api/products?ids=1,2,3 (the cart needs product details).
//
// - Read the ids from the query. Missing, or not numbers -> 400
// - Otherwise 200 with { products }. Use sql`... where id in ${sql(ids)}`

export async function GET() {
  return Response.json({ error: "Not built yet" }, { status: 501 });
}