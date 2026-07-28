import Link from "next/link";
import type { Product } from "@/lib/types";
import { formatCOP } from "@/lib/utils";
import ProductMedia from "./ProductMedia";
import FavoriteButton from "./FavoriteButton";
import AddToCartButton from "./AddToCartButton";

export default function ProductCard({ product }: { product: Product }) {
  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round((1 - product.price / product.compareAtPrice) * 100)
      : 0;

  return (
    <article className="group card flex flex-col animate-fade-up">
      <div className="relative">
        <Link href={`/producto/${product.slug}`} aria-label={product.name}>
          <ProductMedia product={product} />
        </Link>
        <FavoriteButton productId={product.id} className="absolute left-3 top-3" />
        {discount > 0 && (
          <span className="absolute bottom-3 left-3 bg-gold px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-widest text-ink">
            -{discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between text-[0.6rem] uppercase tracking-widest text-cream/45">
          <span>{product.brand}</span>
          <span>{product.size}</span>
        </div>
        <Link href={`/producto/${product.slug}`} className="flex-1">
          <h3 className="font-display text-lg leading-snug text-cream transition group-hover:text-gold">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-medium text-gold">{formatCOP(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-cream/35 line-through">
              {formatCOP(product.compareAtPrice)}
            </span>
          )}
        </div>
        <AddToCartButton product={product} full label="Agregar" />
      </div>
    </article>
  );
}
