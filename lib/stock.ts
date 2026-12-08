// File: lib/stock.ts
// Owner: Products   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Stock in the database. Orders uses these functions.
//
// - checkStock(items) returns { ok: true }, or { ok: false, problems: [{ productId, name, available }] }
// - decrementStock(tx, items) lowers the stock only where it is enough (update ... where stock >= quantity), and returns [{ productId, stock }] with the new stock
// - If any product is short, throw NotEnoughStockError, so the transaction is rolled back

export {};
