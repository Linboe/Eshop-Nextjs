// File: components/ResendConfirmationButton.tsx
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// The 'Send again' button. Orders places it on paid orders in OrderHistory.
//
// - A Client Component with orderId as a prop
// - Shows 'Sending...', then 'Sent'. On 429 it says how many seconds to wait. On 502 it shows 'We could not send the email right now'

"use client";

export default function ResendConfirmationButton({ orderId }: { orderId: number }) {
  return (
    <button type="button" className="text-sm underline" data-order-id={orderId}>
      Send again
    </button>
  );
}
