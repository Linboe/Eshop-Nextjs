"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { CartItem } from "@/lib/types";

// The cart lives in localStorage under the key "cart":
// [{ "productId": 1, "quantity": 2 }]

const KEY = "cart";

// Reads the cart as text. If something is wrong, we use an empty cart.
function readRaw() {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

// Turns the text into a list. Broken data counts as an empty cart.
function parseCart(raw: string): CartItem[] {
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item): item is CartItem =>
        typeof item === "object" &&
        item !== null &&
        Number.isInteger(item.productId) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function getCart(): CartItem[] {
  return parseCart(readRaw());
}

function saveCart(cart: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(cart));
  window.dispatchEvent(new Event("cart-changed")); // tells the components to update
}

export function addToCart(productId: number) {
  const cart = getCart();
  const existing = cart.find((item) => item.productId === productId);
  if (existing) existing.quantity += 1;
  else cart.push({ productId, quantity: 1 });
  saveCart(cart);
}

export function setQuantity(productId: number, quantity: number) {
  const cart = getCart().map((item) =>
    item.productId === productId ? { ...item, quantity: Math.max(1, quantity) } : item,
  );
  saveCart(cart);
}

export function removeFromCart(productId: number) {
  saveCart(getCart().filter((item) => item.productId !== productId));
}

export function clearCart() {
  saveCart([]);
}

export function countItems(cart: CartItem[]) {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

// A hook that gives a component the current cart and re-renders it when the cart changes.
function subscribe(callback: () => void) {
  window.addEventListener("cart-changed", callback);
  window.addEventListener("storage", callback); // changes from another tab
  return () => {
    window.removeEventListener("cart-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

export function useCart(): CartItem[] {
  // On the server there is no localStorage, so the cart is empty there.
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  return useMemo(() => parseCart(raw), [raw]);
}
