// File: app/products/page.tsx
// Owner: Person A (Products)   Tickets: 02, 04
// The product list page.
//
// - Server Component: read products with sql from lib/db.ts. Take category from searchParams (it is a Promise in Next 16: await it)
// - Chips: All + the 5 categories. The active chip looks selected
// - No category: all products, empty list -> "No products yet"
// - Unknown category: "No products in this category" (do not crash)

export default function Page() {
  return <p>TODO</p>;
}