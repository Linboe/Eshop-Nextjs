// File: components/ProductCard.tsx
// Owner: Person A (Products)   Tickets: 02
// One product card for the lists.
//
// - Link to /products/[id] with image, category, name and price (formatPrice)
// - Round "+" <AddToCartButton variant="round" /> on the image, NEXT TO the link (a button inside a link is not valid HTML)

import Image from "next/image";
import ProductArt from "@/components/ProductArt";
import type { Product } from "@/lib/types";

// Shows the product photo if the product has image_url (a file in /public, like "/products/lamp.jpg").
// If not, it shows the illustration.
export default function ProductImage({ product, className = "" }: { product: Product; className?: string }) {
  if (product.image_url) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover"
        />
      </div>
    );
  }
  return <ProductArt category={product.category} tone={product.id} className={className} />;
}