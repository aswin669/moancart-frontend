import type { Metadata } from "next";

import { ShopView } from "@/components/ShopView";
import { ApiError } from "@/lib/apiError";
import { getPublicCategories, getPublicProducts } from "@/lib/publicApi";
import type { ProductQuery } from "@/types/catalog";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const KEYS = ["category", "search", "minPrice", "maxPrice", "onSale", "inStock", "sort", "page"] as const;

function readQuery(params: Awaited<SearchParams>): ProductQuery {
  const query: ProductQuery = {};
  for (const key of KEYS) {
    const value = params[key];
    if (typeof value === "string" && value.trim()) query[key] = value.trim();
  }
  return query;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const { search } = readQuery(await searchParams);
  return { title: search ? `Search: ${search}` : "Shop" };
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = readQuery(params);
  const [categories, result] = await Promise.all([
    getPublicCategories(),
    getPublicProducts({ ...query, limit: "20" }).catch((err) => {
      // A mistyped address: treat it as nothing found.
      if (err instanceof ApiError && err.status === 400) return null;
      throw err;
    }),
  ]);

  return (
    <ShopView
      categories={categories}
      query={query}
      products={result?.data ?? []}
      meta={result?.meta ?? null}
      filtersOpen={params.filters === "open"}
    />
  );
}
