"use client";

import Image from "next/image";
import { useState } from "react";
import ProductArt from "@/components/ProductArt";
import type { Product } from "@/lib/types";

// Shows the product photo (image_url, a file in /public like "/images/lamp.jpg").
// If the product has no photo, or the photo cannot be loaded, it shows the illustration instead,
// so there is never an empty box. Inside a parent with the class "group", the photo zooms on hover.
// eager: load the photo at once (for photos at the top of the page). The rest load when scrolled to.
export default function ProductImage({
  product,
  className = "",
  eager = false,
}: {
  product: Product;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!product.image_url || failed) {
    return <ProductArt category={product.category} tone={product.id} className={className} />;
  }

  return (
    <div className={`relative overflow-hidden bg-sand-dark ${className}`}>
      <Image
        src={product.image_url}
        alt={product.name}
        fill
        loading={eager ? "eager" : "lazy"}
        sizes="(min-width: 1024px) 33vw, 100vw"
        className="object-cover object-center transition duration-700 ease-out group-hover:scale-105"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
