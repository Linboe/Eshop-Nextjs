// File: components/ResendConfirmationButton.tsx
// Owner: Customers   Stories: see docs/PRD.md   Ticket numbers: set when the tickets are written
// The 'Send again' button. Orders places it on paid orders in OrderHistory.
//
// - A Client Component with orderId as a prop
// - Shows 'Sending...', then 'Sent'. On 429 it says how many seconds to wait. On 502 it shows 'We could not send the email right now'

"use client";

import { useEffect, useState } from "react";

export default function ResendConfirmationButton({ orderId }: { orderId: number }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);

  useEffect(() => {
    if (retryAfterSeconds === 0) return;

    const timer = setTimeout(() => {
      setRetryAfterSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [retryAfterSeconds]);

  async function handleClick() {
    if (status === "sending" || retryAfterSeconds > 0) return;

    setStatus("sending");
    setError("");

    try {
      const response = await fetch(`/api/orders/${orderId}/resend-confirmation`, {
        method: "POST",
      });

      if (response.status === 429) {
        const body: { retryAfterSeconds: number } = await response.json();
        setRetryAfterSeconds(body.retryAfterSeconds);
        setStatus("idle");
        return;
      }

      if (!response.ok) {
        setError("We could not send the email right now");
        setStatus("idle");
        return;
      }

      setStatus("sent");
    } catch {
      setError("We could not send the email right now");
      setStatus("idle");
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        className="rounded-full border border-mocha px-4 py-2 text-sm font-medium transition hover:bg-mocha hover:text-sand disabled:cursor-not-allowed disabled:opacity-50"
        disabled={status === "sending" || retryAfterSeconds > 0}
        onClick={handleClick}
      >
        {status === "sending" ? "Sending..." : status === "sent" ? "Sent" : "Send again"}
      </button>
      {retryAfterSeconds > 0 && (
        <p className="text-sm text-muted" role="status">
          Please wait {retryAfterSeconds} seconds before trying again.
        </p>
      )}
      {error && (
        <p className="text-sm font-semibold text-mocha" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
