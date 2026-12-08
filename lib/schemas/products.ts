// File: lib/schemas/products.ts
// Owner: Products   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Zod schemas for the search and paging.
//
// - q: trimmed text, at most 100 characters, optional
// - category: one of the five categories, optional
// - page: a whole number above 0, default 1
// - A bad value must give a message on the page, never a crash

export {};
