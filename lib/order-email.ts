// File: lib/order-email.ts
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// Builds the email from the database.
//
// - getOrderEmail(orderId) reads the order, the items, the total, the delivery address and the customer's email (auth.users) and returns { to, subject, html, text }
// - Make the text from the database safe to put in HTML
// - The email has the order number, the products, the quantities, the total and the delivery address

export {};
