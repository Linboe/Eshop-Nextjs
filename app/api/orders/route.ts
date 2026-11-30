// File: app/api/orders/route.ts
// Owner: Person C (Orders)   Tickets: 12
// POST /api/orders { fullName, address, postcode, city, items }.
//
// - Not logged in (getCurrentUser) -> 401. Empty field -> 400 "Please fill in all fields". Empty cart or unknown product -> 400
// - Read the prices from the database. NEVER trust a price from the browser
// - Save the order and its items together with sql.begin, then answer 201 { id }

export async function POST() {
  return Response.json({ error: "Not built yet" }, { status: 501 });
}