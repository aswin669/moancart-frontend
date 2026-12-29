"use client";

import Link from "next/link";

import { BuyBox } from "@/components/BuyBox";
import { DiscountBadge, ProductGrid } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { ReviewsSection } from "@/components/ReviewsSection";
import { Stars } from "@/components/Stars";
import { SectionHeading } from "@/components/ui";
import { formatMoney } from "@/lib/utils";
import type { ProductDetail } from "@/types/catalog";

/** A client component given plain data, for the reason explained at PageSlot in AppShell. */
export function ProductView({ product }: { product: ProductDetail }) {
  const specs = Object.entries(product.specs);

  return (
    <>
      <nav aria-label="Breadcrumb" className="py-4 text-sm font-medium text-muted md:py-6">
        <Link href="/" className="hover:text-brand">Home</Link>
        <span aria-hidden> / </span>
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-brand">
          {product.category.name}
        </Link>
      </nav>
      <div className="grid gap-6 md:grid-cols-2 md:gap-12">
        <div className="relative min-w-0">
          <ProductGallery key={product.id} product={product} />
          {product.discount !== null && (
            <DiscountBadge
              percent={product.discount}
              className="pointer-events-none absolute left-4 top-4 px-3 py-1 text-xs md:text-sm"
            />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold md:text-4xl">{product.name}</h1>
          {product.reviewCount > 0 && (
            <a href="#reviews" className="mt-2 inline-flex min-h-8 items-center gap-2 text-sm font-semibold lining-nums text-link hover:text-brand">
              <Stars rating={product.rating} />
              {product.rating.toFixed(1)} ({product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"})
            </a>
          )}
          <p className="mt-3 flex items-baseline gap-3 md:mt-4">
            <span className="text-2xl font-bold text-brand md:text-3xl">{formatMoney(product.price)}</span>
            {product.discount !== null && product.oldPrice !== null && (
              <s className="font-medium text-muted">
                <span className="sr-only">Was </span>
                {formatMoney(product.oldPrice)}
              </s>
            )}
          </p>
          {product.description && <p className="mt-4 max-w-prose leading-relaxed text-ink/85">{product.description}</p>}
          <div className="mt-6">
            <BuyBox key={product.id} product={product} />
          </div>
          {specs.length > 0 && (
            <dl className="mt-8 divide-y divide-line border-y border-line text-sm lining-nums">
              {specs.map(([name, value]) => (
                <div key={name} className="grid grid-cols-[8rem_1fr] py-3">
                  <dt className="font-semibold text-muted">{name}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
      <ReviewsSection key={`reviews-${product.id}`} product={product} />
      {product.related.length > 0 && (
        <section aria-labelledby="related" className="mt-10 md:mt-16">
          <SectionHeading id="related" title="You may also like" href={`/shop?category=${product.category.slug}`} linkLabel="View all" />
          <ProductGrid products={product.related} />
        </section>
      )}
    </>
  );
}
