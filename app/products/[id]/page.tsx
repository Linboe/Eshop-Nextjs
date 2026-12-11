import Link from "next/link";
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
    select id, name, description, material, price, stock, category, image_url
    from products
    where id = ${productId}
  `;
  if (!product) notFound();

  const soldOut = product.stock === 0;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-12">
      <Link href="/products" className="anim-up mb-6 inline-block text-sm text-muted transition hover:text-mocha">
        ← Back to all pieces
      </Link>

      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div className="anim-up">
          <ProductImage product={product} className="aspect-[4/5] rounded-[28px]" eager />
        </div>

        <div className="anim-up lg:sticky lg:top-8 lg:self-start" style={{ animationDelay: "150ms" }}>
          <div className="panel">
            <p className="label-small">{categoryName(product.category)}</p>
            <h1 className="heading mt-2 mb-3 text-4xl md:text-5xl">{product.name}</h1>
            <p className="text-2xl font-medium">{formatPrice(product.price)}</p>
            {soldOut && <p className="chip chip-on mt-3">Sold out</p>}
            <p className="mt-6 leading-relaxed text-muted">{product.description}</p>

            {/* Stock, read from the database on every visit */}
            <p className="mt-4 mb-6 flex items-center gap-2 text-sm font-medium">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full ${soldOut ? "bg-muted" : product.stock <= 3 ? "bg-pink" : "bg-sage ring-1 ring-mocha/30"}`}
              />
              {soldOut
                ? "Out of stock"
                : product.stock <= 3
                  ? `Only ${product.stock} left in stock`
                  : `In stock: ${product.stock} pieces`}
            </p>

            <AddToCartButton productId={product.id} soldOut={soldOut} />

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
      </div>
    </div>
  );
}
