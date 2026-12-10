// File: components/OrderStatus.tsx
// Owner: Orders   Stories: O3   Ticket: 22
// The status part of /orders/[id]: a card at the top of the page.
//
// - pending: "We are confirming your payment", then refresh every 2 seconds for 30 seconds
// - after 30 seconds: "Still confirming, check your order history later"
// - paid: a thank-you message (the "Order confirmation") and clearCart() once
// - cancelled: "The payment was cancelled" and a link back to the cart
// - Opening the page never changes the status

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearCart } from "@/lib/cart";

const startedAt = new Map<number, number>();

const badge: Record<string, string> = {
  paid: "bg-sage text-mocha",
  pending: "bg-pink-tint text-mocha",
  cancelled: "bg-line text-muted",
};

export default function OrderStatus({ status, orderId }: { status: string; orderId: number }) {
  const router = useRouter();
  const cleared = useRef(false);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (status !== "paid" || cleared.current) return;
    cleared.current = true;
    clearCart();
  }, [status]);

  useEffect(() => {
    if (status !== "pending") return;
    if (!startedAt.has(orderId)) startedAt.set(orderId, Date.now());

    const timer = setInterval(() => {
      const started = startedAt.get(orderId) ?? Date.now();
      if (Date.now() - started >= 30_000) {
        setGaveUp(true);
        clearInterval(timer);
        return;
      }
      router.refresh();
    }, 2000);

    return () => clearInterval(timer);
  }, [status, orderId, router]);

  return (
    <section className="anim-up rounded-[32px] bg-mocha p-6 text-sand sm:p-10">
      <div className="flex items-start justify-between gap-4">
        {/* The icon changes with the status */}
        <span
          aria-hidden="true"
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${
            status === "paid" ? "bg-sage text-mocha" : status === "pending" ? "bg-pink text-cocoa" : "bg-sand-dark text-mocha"
          }`}
        >
          {status === "paid" && (
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m5 12.5 4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {status === "pending" && (
            <span className="h-6 w-6 animate-spin rounded-full border-[3px] border-cocoa/25 border-t-cocoa" />
          )}
          {status === "cancelled" && (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M7 7l10 10M17 7 7 17" strokeLinecap="round" />
            </svg>
          )}
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badge[status] ?? "bg-line text-muted"}`}>
          {status}
        </span>
      </div>

      {status === "paid" && (
        <>
          <p className="label-small mt-6 !text-sage">Order confirmation</p>
          <h2 className="heading mt-2 text-3xl leading-tight sm:text-4xl">Thank you for your order!</h2>
          <p className="mt-3 max-w-lg leading-relaxed text-sand-dark">
            We have received your order and your payment went through. A confirmation is on its way to your
            email, and we will start packing your pieces right away.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/products" className="btn">
              Continue shopping
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center justify-center rounded-full border border-sand/40 px-6 py-3 text-sm font-medium transition hover:bg-sand hover:text-mocha"
            >
              View your orders
            </Link>
          </div>
        </>
      )}

      {status === "pending" && (
        <>
          <h2 className="heading mt-6 text-3xl leading-tight sm:text-4xl">
            {gaveUp ? "Still confirming, check your order history later" : "We are confirming your payment"}
          </h2>
          <p className="mt-3 max-w-lg leading-relaxed text-sand-dark">
            {gaveUp
              ? "Stripe has not answered yet. Your order is saved, and its status will update in your order history."
              : "This usually takes a few seconds. You can stay on this page."}
          </p>
        </>
      )}

      {status === "cancelled" && (
        <>
          <h2 className="heading mt-6 text-3xl leading-tight sm:text-4xl">The payment was cancelled</h2>
          <p className="mt-3 max-w-lg leading-relaxed text-sand-dark">
            Nothing was charged. If your items are still in the cart, you can try again.
          </p>
          <Link href="/cart" className="btn mt-7">
            Back to cart
          </Link>
        </>
      )}
    </section>
  );
}
