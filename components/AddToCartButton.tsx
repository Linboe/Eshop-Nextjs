"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";

// variant "full": a big pink button with text (product page)
// variant "round": a small round "+" button (on product cards)
// soldOut: the button is off, so a sold-out product can not be added (P9)
export default function AddToCartButton({
  productId,
  variant = "full",
  soldOut = false,
  className = "",
}: {
  productId: number;
  variant?: "full" | "round";
  soldOut?: boolean;
  className?: string;
}) {
  const [added, setAdded] = useState(false);

  function handleClick() {
    addToCart(productId);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  if (variant === "round") {
    return (
      <button
        onClick={handleClick}
        disabled={soldOut}
        aria-label={soldOut ? "Sold out" : "Add to cart"}
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-mocha text-2xl text-sand transition hover:bg-pink hover:text-mocha disabled:cursor-not-allowed disabled:opacity-40 ${className}`}
      >
        {added ? "✓" : "+"}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={soldOut}
      className={`btn w-full !bg-mocha !text-sand transition hover:!bg-pink hover:!text-mocha disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {soldOut ? "Sold out" : added ? "Added to cart" : "Add to cart"}
    </button>
  );
}