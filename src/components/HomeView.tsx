"use client";

import { CategoryGrid } from "@/components/CategoryGrid";
import { HeroCarousel } from "@/components/HeroCarousel";
import { ProductGrid } from "@/components/ProductCard";
import { SectionHeading } from "@/components/ui";
import { SITE_TITLE } from "@/lib/site";
import type { HomeData, Product } from "@/types/catalog";

function ProductSection({
  id,
  title,
  href,
  products,
  layout,
}: {
  id: string;
  title: string;
  href?: string;
  products: Product[];
  layout?: "compact" | "regular";
}) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby={id}>
      <SectionHeading id={id} title={title} href={href} linkLabel="View all" />
      <ProductGrid products={products} layout={layout} />
    </section>
  );
}

/** A client component given plain data, for the reason explained at PageSlot in AppShell. */
export function HomeView({ home }: { home: HomeData }) {
  return (
    <div className="space-y-6 pt-2 md:space-y-14 md:pt-4">
      <h1 className="sr-only">{SITE_TITLE}</h1>
      <HeroCarousel banners={home.banners} />
      <section aria-labelledby="categories">
        <SectionHeading id="categories" title="Categories" href="/categories" linkLabel="See all" />
        <CategoryGrid categories={home.categories.slice(0, 4)} />
      </section>
      <ProductSection id="deals" title="Deal of the day" href="/shop?onSale=true" products={home.deals} layout="compact" />
      <ProductSection id="featured" title="Featured" products={home.featured} />
      <ProductSection id="new" title="New arrivals" href="/shop" products={home.newArrivals} />
    </div>
  );
}
