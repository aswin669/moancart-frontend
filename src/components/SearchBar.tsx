"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

/** `filters` adds the button that opens the filter sheet on phones. */
export function SearchBar({ filters, className }: { filters?: boolean; className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const current = pathname === "/shop" ? (params.get("search") ?? "") : "";

  const openFilters = () => {
    const next = new URLSearchParams(pathname === "/shop" ? params : undefined);
    next.set("filters", "open");
    router.push(`/shop?${next}`, { scroll: false });
  };

  return (
    <div className={cn("flex gap-2.5", className)}>
      <form
        role="search"
        action="/shop"
        className="relative flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          const search = String(new FormData(e.currentTarget).get("search")).trim();
          router.push(search ? `/shop?search=${encodeURIComponent(search)}` : "/shop");
        }}
      >
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-[18px] -translate-y-1/2 text-brand" />
        <input
          // A new key shows the search of the page that was just opened.
          key={current}
          type="search"
          name="search"
          defaultValue={current}
          maxLength={100}
          enterKeyHint="search"
          aria-label="Search products"
          placeholder="Search products..."
          className="h-[42px] w-full rounded-xl border border-line bg-field pl-10 pr-3 text-base font-medium placeholder:text-sm placeholder:text-muted focus:border-link focus:bg-white focus:outline-none md:h-12"
        />
      </form>
      {filters && (
        <button
          type="button"
          aria-label="Filters"
          onClick={openFilters}
          className="grid size-[42px] shrink-0 place-items-center rounded-xl border border-line bg-field text-brand"
        >
          <SlidersHorizontal aria-hidden className="size-[18px]" />
        </button>
      )}
    </div>
  );
}
