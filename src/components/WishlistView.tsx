"use client";

import { X } from "lucide-react";
import Link from "next/link";

import { ProductCard } from "@/components/ProductCard";
import { Button, buttonClass, EmptyState, Loading } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { useLoad } from "@/lib/useLoad";
import { getWishlist } from "@/lib/wishlistApi";

export function WishlistView() {
  const { wishlist, toggleWishlist } = useShop();
  const { data, error, reload } = useLoad(getWishlist);
  // The shared list changes as items are removed; ours covers the first load.
  const products = wishlist ?? data;

  if (!products) {
    return error ? (
      <EmptyState title="Your wishlist could not be loaded" action={<Button onClick={reload}>Try again</Button>}>
        {error}
      </EmptyState>
    ) : (
      <Loading label="Loading your wishlist" />
    );
  }
  if (products.length === 0) {
    return (
      <EmptyState
        title="Nothing saved yet"
        action={
          <Link href="/shop" className={buttonClass()}>
            Browse products
          </Link>
        }
      >
        Tap the heart on a product to keep it here.
      </EmptyState>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-5">
      {products.map((product) => (
        <li key={product.id} className="relative">
          <ProductCard product={product} sizes="(min-width: 1024px) 230px, 50vw" />
          <button
            type="button"
            aria-label={`Remove ${product.name} from wishlist`}
            onClick={() => toggleWishlist(product)}
            className="absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-white/90 text-brand shadow-sm hover:text-danger"
          >
            <X aria-hidden className="size-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}
