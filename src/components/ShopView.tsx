"use client";

import Link from "next/link";

import { ProductGrid } from "@/components/ProductCard";
import { ShopFilters } from "@/components/ShopFilters";
import { buttonClass, EmptyState } from "@/components/ui";
import type { Category, Product, ProductListMeta, ProductQuery } from "@/types/catalog";

/** A client component given plain data, for the reason explained at PageSlot in AppShell. */
export function ShopView({
  categories,
  query,
  products,
  meta,
  filtersOpen,
}: {
  categories: Category[];
  query: ProductQuery;
  products: Product[];
  meta: ProductListMeta | null;
  filtersOpen: boolean;
}) {
  const category = categories.find((c) => c.slug === query.category);
  const title = query.search
    ? `Results for “${query.search}”`
    : (category?.name ?? (query.onSale === "true" ? "Offers" : "All products"));
  const total = meta?.total ?? 0;
  const page = meta?.page ?? 1;
  const totalPages = meta?.totalPages ?? 0;
  const pageUrl = (n: number) => `/shop?${new URLSearchParams({ ...query, page: String(n) } as Record<string, string>)}`;

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 py-4 md:py-8">
        <h1 className="min-w-0 break-words text-xl font-bold md:text-3xl">{title}</h1>
        <p className="text-sm font-medium lining-nums text-muted">
          {total} {total === 1 ? "product" : "products"}
        </p>
      </div>
      <div className="flex items-start gap-8">
        <ShopFilters categories={categories} query={query} open={filtersOpen} />
        <div className="min-w-0 flex-1">
          {products.length > 0 ? (
            <ProductGrid products={products} layout="beside" />
          ) : (
            <EmptyState
              title="No products found"
              action={
                <Link href="/shop" className={buttonClass()}>
                  Show all products
                </Link>
              }
            >
              Try another word or remove some filters.
            </EmptyState>
          )}
          {totalPages > 1 && (
            <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4 lining-nums">
              {page > 1 && (
                <Link href={pageUrl(page - 1)} rel="prev" className={buttonClass("outline")}>
                  Previous
                </Link>
              )}
              <span className="text-sm font-semibold">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <Link href={pageUrl(page + 1)} rel="next" className={buttonClass("outline")}>
                  Next
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
