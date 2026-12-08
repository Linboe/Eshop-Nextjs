// File: lib/orders.ts
// Owner: Orders   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Order handling that the checkout and the webhook share.
//
// - createPendingOrder(userId, delivery, items) saves the order and its items as pending, with prices from the database
// - markOrderPaid(orderId) in one transaction: set pending -> paid (where status = 'pending'), then decrementStock from lib/stock.ts. Returns { status: 'paid', stock }, { status: 'already-processed' } or { status: 'out-of-stock' }
// - cancelOrder(orderId) sets a pending order to cancelled

export {};
