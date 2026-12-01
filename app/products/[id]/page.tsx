import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import ProductImage from "@/components/ProductImage";
import { categoryName } from "@/lib/categories";
import { sql } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // "abc" or a huge number is not a real product id
  const productId = Number(id);
  if (!/^\d+$/.test(id) || !Number.isSafeInteger(productId)) notFound();

  const [product] = await sql<Product[]>`
    select id, name, description, material, price, category, image_url
    from products
    where id = ${productId}
  `;
  if (!product) notFound();

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 md:px-12 lg:grid-cols-[1.15fr_1fr]">
      <ProductImage product={product} className="aspect-[4/5] rounded-[28px] lg:aspect-auto lg:min-h-[600px]" />

      <div className="panel self-start">
        <p className="label-small">{categoryName(product.category)}</p>
        <h1 className="heading mt-2 mb-3 text-4xl md:text-5xl">{product.name}</h1>
        <p className="text-2xl font-medium">{formatPrice(product.price)}</p>
        <p className="my-6 leading-relaxed text-muted">{product.description}</p>

        <AddToCartButton productId={product.id} />

        <div className="mt-8 flex justify-between border-t border-line py-4 text-[15px]">
          <span className="label-small">Material</span>
          <span>{product.material}</span>
        </div>
        <div className="flex justify-between border-t border-b border-line py-4 text-[15px]">
          <span className="label-small">Category</span>
          <span>{categoryName(product.category)}</span>
        </div>
      </div>
    </div>
  );
}
