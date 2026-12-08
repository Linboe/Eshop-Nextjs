// File: lib/integrations/search.ts
// Owner: Products   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// All code that talks to Algolia. No other file imports algoliasearch.
//
// - searchProducts({ q, category, page, perPage }) returns the product ids in order, and the total number of hits
// - replaceAllProducts(products) sends every product to the index (used by scripts/index-products.mjs)
// - updateSearchStock([{ productId, stock }]) updates the stock, without creating products that are missing
// - A search key for searching and an admin key for writing. Both only on the server, never NEXT_PUBLIC_
// - A time limit on every call (about 3 seconds). If Algolia is down, throw a SearchUnavailableError that the pages can show as a message
// - Use relative imports only, so a Node script can import this file
//
// The products ticket fills in the real search update. Until then the call fails, and the webhook logs it.

export async function updateSearchStock(stock: { productId: number; stock: number }[]) {
  void stock;
  throw new Error("Search is not built yet");
}
