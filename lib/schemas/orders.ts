// File: lib/schemas/orders.ts
// Owner: Orders   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Zod schemas for checkout and for the Stripe webhook.
//
// - Checkout body: fullName, address, postcode and city (not empty), and items: a list with at least 1 item of { productId: whole number, quantity: 1 to 99 }
// - The parts of the Stripe event you use (type, the order number in client_reference_id, payment_intent), checked after the signature is verified

export {};
