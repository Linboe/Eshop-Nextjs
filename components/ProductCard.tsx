import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import ProductImage from "@/components/ProductImage";
import Reveal from "@/components/Reveal";
import { categoryName } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductCard({
  product,
  imageClass = "aspect-[4/5]",
  index = 0,
}: {
  product: Product;
  imageClass?: string;
  index?: number;
}) {
  const soldOut = product.stock === 0;

  return (
    <Reveal delay={(index % 4) * 90}>
      <div className="relative transition duration-500 hover:-translate-y-1">
        <Link href={`/products/${product.id}`} className="group relative block">
          <ProductImage product={product} className={`rounded-[28px] ${imageClass}`} eager={index < 3} />
          {soldOut && <span className="chip chip-on absolute top-3 left-3">Sold out</span>}
          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <div className="label-small">{categoryName(product.category)}</div>
              <div className="heading mt-1 text-[22px] leading-tight">{product.name}</div>
            </div>
            <span className="pt-0.5 font-medium whitespace-nowrap">{formatPrice(product.price)}</span>
          </div>
        </Link>
        {/* The button sits on top of the image, next to the link (not inside it) */}
        <AddToCartButton productId={product.id} variant="round" soldOut={soldOut} className="absolute top-3 right-3" />
      </div>
    </Reveal>
  );
}

