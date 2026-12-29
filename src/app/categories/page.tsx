import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import { PageTitle } from "@/components/ui";
import { getPublicCategories } from "@/lib/publicApi";
import { isRemoteImage } from "@/lib/utils";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await connection();
  const categories = await getPublicCategories();
  return (
    <>
      <PageTitle>Categories</PageTitle>
      <ul className="grid gap-3 md:grid-cols-2 md:gap-5">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/shop?category=${category.slug}`}
              className="flex h-full items-center gap-4 rounded-2xl border border-line/70 bg-white p-4 shadow-card transition-shadow hover:shadow-lg md:p-7"
            >
              {category.icon && (
                <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-sky/60 md:size-24">
                  <Image
                    src={category.icon}
                    unoptimized={isRemoteImage(category.icon)}
                    alt=""
                    width={64}
                    height={64}
                    className="size-10 md:size-16 object-contain"
                  />
                </span>
              )}
              <span>
                <span className="block font-bold md:text-xl">{category.name}</span>
                <span className="block text-sm text-muted">{category.description}</span>
                <span className="mt-1 block text-sm font-semibold text-brand">{category.productCount} products</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
