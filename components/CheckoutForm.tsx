// File: components/CheckoutForm.tsx
// Owner: Person C (Orders)   Tickets: 11, 12
// Cart summary and the delivery form.
//
// - "use client". Use useCartProducts() for the items and the total
// - Form: full name, address, postcode, city. Empty cart -> "Your cart is empty" and a link to /products
// - Place order: POST /api/orders with the delivery fields and the cart (ids and quantities only)
// - 201 -> clearCart() and go to /orders/[id]. 401 -> /login?next=/checkout. Other error -> show the message

"use client";

export default function CheckoutForm() {
  return null;
}