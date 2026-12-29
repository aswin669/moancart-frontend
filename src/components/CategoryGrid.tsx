import Image from "next/image";
import Link from "next/link";

import { isRemoteImage } from "@/lib/utils";
import type { Category } from "@/types/catalog";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid grid-cols-4 gap-2 md:gap-5">
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            href={`/shop?category=${category.slug}`}
            className="flex h-full flex-col items-center gap-1.5 rounded-xl border border-line/70 bg-white px-1 pb-2.5 pt-3.5 text-center shadow-card transition-shadow hover:shadow-lg md:rounded-2xl md:py-5 lg:flex-row lg:gap-5 lg:px-6 lg:text-left"
          >
            {category.icon && (
              <Image
                src={category.icon}
                unoptimized={isRemoteImage(category.icon)}
                alt=""
                width={64}
                height={64}
                className="size-8 md:size-16 object-contain"
              />
            )}
            <span className="min-w-0">
              <span className="block text-[11px] font-medium min-[400px]:text-xs md:text-lg md:font-bold">
                {category.name}
              </span>
              <span className="hidden text-sm text-muted md:block">{category.productCount} products</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
