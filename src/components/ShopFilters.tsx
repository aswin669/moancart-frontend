"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui";
import type { Category, ProductQuery } from "@/types/catalog";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

function shopUrl(query: ProductQuery, extra: Record<string, string> = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...query, ...extra })) {
    if (value) params.set(key, value);
  }
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold">{legend}</legend>
      {children}
    </fieldset>
  );
}

const optionClass = "flex min-h-9 items-center gap-2.5 text-sm font-medium";
const priceClass =
  "h-11 w-full min-w-0 rounded-xl border border-line bg-field px-3 text-base font-medium lining-nums focus:border-link focus:bg-white focus:outline-none";

function FilterForm({ categories, query }: { categories: Category[]; query: ProductQuery }) {
  const router = useRouter();
  return (
    <form
      // Rebuilt when the address changes, so it always shows what is applied.
      key={JSON.stringify(query)}
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const get = (name: string) => String(form.get(name) ?? "");
        router.push(
          shopUrl({
            search: query.search,
            category: get("category"),
            sort: get("sort") === "newest" ? "" : get("sort"),
            minPrice: get("minPrice"),
            maxPrice: get("maxPrice"),
            onSale: get("onSale"),
            inStock: get("inStock"),
          })
        );
      }}
    >
      <Group legend="Category">
        {[{ slug: "", name: "All" }, ...categories].map((category) => (
          <label key={category.slug} className={optionClass}>
            <input
              type="radio"
              name="category"
              value={category.slug}
              defaultChecked={(query.category ?? "") === category.slug}
              className="size-4 accent-brand"
            />
            {category.name}
          </label>
        ))}
      </Group>
      <Group legend="Sort by">
        {SORTS.map((sort) => (
          <label key={sort.value} className={optionClass}>
            <input
              type="radio"
              name="sort"
              value={sort.value}
              defaultChecked={(query.sort ?? "newest") === sort.value}
              className="size-4 accent-brand"
            />
            {sort.label}
          </label>
        ))}
      </Group>
      <Group legend="Price">
        <div className="flex items-center gap-2">
          <input name="minPrice" type="number" min={0} step="any" inputMode="decimal" aria-label="Lowest price" placeholder="Min" defaultValue={query.minPrice} className={priceClass} />
          <span aria-hidden>–</span>
          <input name="maxPrice" type="number" min={0} step="any" inputMode="decimal" aria-label="Highest price" placeholder="Max" defaultValue={query.maxPrice} className={priceClass} />
        </div>
      </Group>
      <Group legend="Show only">
        <label className={optionClass}>
          <input type="checkbox" name="onSale" value="true" defaultChecked={query.onSale === "true"} className="size-4 accent-brand" />
          On offer
        </label>
        <label className={optionClass}>
          <input type="checkbox" name="inStock" value="true" defaultChecked={query.inStock === "true"} className="size-4 accent-brand" />
          In stock
        </label>
      </Group>
      <div className="flex gap-2.5">
        <Button type="submit" className="flex-1">
          Apply
        </Button>
        <Button variant="outline" onClick={() => router.push(shopUrl({ search: query.search }))}>
          Clear
        </Button>
      </div>
    </form>
  );
}

/** A sidebar on wide screens, a sheet from the search bar's button on phones. */
export function ShopFilters({
  categories,
  query,
  open,
}: {
  categories: Category[];
  query: ProductQuery;
  open: boolean;
}) {
  const router = useRouter();
  const sheet = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) sheet.current?.showModal();
    else sheet.current?.close();
  }, [open]);

  const close = () => {
    if (open) router.replace(shopUrl(query), { scroll: false });
  };

  return (
    <>
      <aside aria-label="Filters" className="hidden w-60 shrink-0 md:block">
        <div className="sticky top-24 rounded-2xl border border-line bg-white p-5 shadow-card">
          <FilterForm categories={categories} query={query} />
        </div>
      </aside>
      <dialog
        ref={sheet}
        aria-label="Filters"
        onClose={close}
        onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
        className="mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-0 text-ink"
      >
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-lg font-bold">Filters</p>
            <button type="button" aria-label="Close filters" onClick={() => sheet.current?.close()} className="grid size-10 place-items-center rounded-full text-brand">
              <X aria-hidden className="size-6" />
            </button>
          </div>
          <FilterForm categories={categories} query={query} />
        </div>
      </dialog>
    </>
  );
}
