// File: components/OrderStatus.tsx
// Owner: Orders   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// The status part of /orders/[id].
//
// - A Client Component with the order status as a prop
// - pending: 'We are confirming your payment', check again every 2 seconds for up to 30 seconds (router.refresh)
// - paid: show the confirmation and call clearCart() once. cancelled: show the message and a link to /cart
// - Never changes the status of the order

"use client";

export default function OrderStatus() {
  return null;
}
