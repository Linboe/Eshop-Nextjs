// File: lib/products.ts
// Owner: Products   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Gets the products for /products: browsing, search and paging in one place.
//
// - PER_PAGE is 6
// - listProducts({ q, category, page }) returns { products, page, totalPages, total, searchUnavailable }
// - No search word: read the database with limit and offset. With a search word: ask Algolia for the ids, then read those products from the database in the same order, so price and stock are always right
// - If Algolia fails, return searchUnavailable instead of crashing

export {};
