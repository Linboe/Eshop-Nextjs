"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { removeFromCart, setQuantity } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { useCartProducts } from "@/lib/useCartProducts";

export default function CartList() {
  const { cart, lines, total, loading } = useCartProducts();

  if (cart.length === 0) {
    return (
      <div className="panel text-center">
        <p className="text-lg">Your cart is empty</p>
        <Link href="/products" className="btn mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  if (loading) return <p className="text-muted">Loading your cart...</p>;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="panel">
        {lines.map(({ product, quantity }) => (
          <div key={product.id} className="flex flex-wrap items-center gap-4 border-b border-line py-5 first:pt-0 last:border-b-0 last:pb-0">
            <ProductImage product={product} className="h-20 w-20 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1">
              <Link href={`/products/${product.id}`} className="heading text-xl hover:underline">
                {product.name}
              </Link>
              <div className="text-sm text-muted">{formatPrice(product.price)}</div>
              {product.stock === 0 && <div className="mt-1 text-sm font-semibold text-mocha">Sold out</div>}
              <button onClick={() => removeFromCart(product.id)} className="mt-1 text-sm text-muted underline">
                Remove
              </button>
            </div>
            <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
            <div className="flex items-center gap-3 rounded-full border border-line px-3 py-1">
              <button
                onClick={() => setQuantity(product.id, quantity - 1)}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="h-8 w-8 text-lg disabled:opacity-30"
              >
                −
              </button>
              <span className="w-5 text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(product.id, quantity + 1)}
                aria-label="Increase quantity"
                className="h-8 w-8 text-lg"
              >
                +
              </button>
            </div>
            <div className="w-24 text-right font-medium">{formatPrice(product.price * quantity)}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="panel">
        <p className="label-small">Summary</p>
        <div className="my-6 flex items-center justify-between">
          <span className="label-small">Total</span>
          <span className="heading text-3xl">{formatPrice(total)}</span>
        </div>
        <Link href="/checkout" className="btn w-full !bg-mocha !text-sand transition hover:!bg-pink hover:!text-mocha">
          Go to checkout
        </Link>
      </div>
    </div>
  );
}