"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import type { Product } from "@/lib/types";

// Gives the cart rows with full product details and the total.
// The cart only stores ids, so we ask GET /api/products for the details.
export function useCartProducts() {
  const cart = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);

  const idsKey = cart.map((item) => item.productId).join(",");

  useEffect(() => {
    if (!idsKey) return;
    let cancelled = false;
    fetch(`/api/products?ids=${idsKey}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products ?? []);
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [idsKey]);

  const lines = cart.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });

  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  return { cart, lines, total, loading: cart.length > 0 && !loaded };
}
