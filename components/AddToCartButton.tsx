"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart";

// variant "full": a big pink button with text (product page)
// variant "round": a small round "+" button (on product cards)
export default function AddToCartButton({
  productId,
  variant = "full",
  className = "",
}: {
  productId: number;
  variant?: "full" | "round";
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
        aria-label="Add to cart"
        className={`flex h-11 w-11 items-center justify-center rounded-full bg-pink text-2xl text-cocoa transition hover:brightness-95 ${className}`}
      >
        {added ? "✓" : "+"}
      </button>
    );
  }

  return (
    <button onClick={handleClick} className={`btn w-full ${className}`}>
      {added ? "Added to cart" : "Add to cart"}
    </button>
  );
}
