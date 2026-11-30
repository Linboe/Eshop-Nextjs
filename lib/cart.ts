// File: lib/cart.ts
// Owner: Person A (Products)   Tickets: 07
// The cart in the browser. Orders (tickets 11 and 12) use it, so keep the format.
//
// - Saved in localStorage under the key "cart" as [{ productId, quantity }]
// - Functions: getCart, addToCart, setQuantity (never below 1), removeFromCart, clearCart, countItems
// - Broken or missing data counts as an empty cart (no crash)
// - A hook useCart() that re-renders components when the cart changes (useSyncExternalStore + a "cart-changed" event)

export {};