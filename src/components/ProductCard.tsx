import { Star } from "lucide-react";
import Link from "next/link";

import { ProductImage } from "@/components/ProductImage";
import { cn, formatMoney } from "@/lib/utils";
import type { Product } from "@/types/catalog";

export function DiscountBadge({ percent, className }: { percent: number; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold lining-nums text-white md:text-xs",
        className
      )}
    >
      <span className="sr-only">Discount </span>-{percent}%
    </span>
  );
}

export function ProductCard({ product, sizes }: { product: Product; sizes: string }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-card transition-shadow hover:shadow-lg md:rounded-2xl">
      <ProductImage
        src={product.image}
        alt=""
        sizes={sizes}
        className="aspect-[10/9]"
        imageClassName="transition-transform duration-300 group-hover:scale-105"
      />
      {product.discount !== null && (
        <DiscountBadge percent={product.discount} className="absolute left-1.5 top-1.5 md:left-3 md:top-3" />
      )}
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2.5 md:px-4 md:pb-4 md:pt-3.5">
        <h3 className="text-xs font-bold leading-tight md:text-base md:leading-snug">
          <Link href={`/product/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {product.reviewCount > 0 && (
          <p className="flex items-center gap-1 pt-1 text-[11px] font-semibold lining-nums text-muted md:text-sm">
            <Star aria-hidden className="size-3 fill-current text-amber-600 md:size-3.5" />
            <span className="sr-only">Rated </span>
            {product.rating.toFixed(1)}
            <span className="sr-only"> out of 5 by </span>({product.reviewCount})
          </p>
        )}
        <p className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2 pt-2.5">
          <span className="text-xs font-bold text-brand md:text-lg">{formatMoney(product.price)}</span>
          {product.discount !== null && product.oldPrice !== null && (
            <s className="text-[10px] font-medium text-muted md:text-sm">
              <span className="sr-only">Was </span>
              {formatMoney(product.oldPrice)}
            </s>
          )}
        </p>
        {product.stock === 0 && <p className="pt-1 text-xs font-semibold text-danger">Out of stock</p>}
      </div>
    </article>
  );
}

const LAYOUTS = {
  /** Three across on a phone, as in the deals row. */
  compact: {
    grid: "grid-cols-3 gap-2.5 md:grid-cols-3 md:gap-5 lg:grid-cols-6 lg:gap-4",
    sizes: "(min-width: 1024px) 190px, 33vw",
  },
  regular: {
    grid: "grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5",
    sizes: "(min-width: 1024px) 230px, (min-width: 768px) 33vw, 50vw",
  },
  beside: {
    grid: "grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4",
    sizes: "(min-width: 1280px) 230px, (min-width: 768px) 33vw, 50vw",
  },
};

export function ProductGrid({
  products,
  layout = "regular",
}: {
  products: Product[];
  layout?: keyof typeof LAYOUTS;
}) {
  const { grid, sizes } = LAYOUTS[layout];
  return (
    <ul className={cn("grid", grid)}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} sizes={sizes} />
        </li>
      ))}
    </ul>
  );
}
