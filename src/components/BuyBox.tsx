"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { QtyStepper } from "@/components/QtyStepper";
import { Button, FormError } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

const MAX_QTY = 20;

/** Size, quantity, and the add-to-cart, buy and wishlist buttons. */
export function BuyBox({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, isWishlisted, toggleWishlist } = useShop();
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [needsSize, setNeedsSize] = useState(false);
  const saved = isWishlisted(product.id);
  const soldOut = product.stock === 0;

  const add = async (thenOpenCart: boolean) => {
    if (product.sizes.length > 0 && !size) {
      setNeedsSize(true);
      return;
    }
    setBusy(true);
    const added = await addToCart(product, qty, size);
    setBusy(false);
    if (added && thenOpenCart) router.push("/cart");
  };

  return (
    <div className="space-y-6">
      {product.sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-bold">Size</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((option) => (
              <label
                key={option}
                className="grid h-11 min-w-11 cursor-pointer place-items-center rounded-xl border border-line bg-white px-3 text-sm font-bold lining-nums has-checked:border-brand has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
              >
                <input
                  type="radio"
                  name="size"
                  value={option}
                  checked={size === option}
                  onChange={() => {
                    setSize(option);
                    setNeedsSize(false);
                  }}
                  className="sr-only"
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {needsSize && <FormError>Please choose a size first.</FormError>}
      {soldOut ? (
        <p className="font-bold text-danger">Out of stock</p>
      ) : (
        <div className="flex items-center gap-4">
          <QtyStepper qty={qty} max={Math.min(product.stock, MAX_QTY)} label={product.name} onChange={setQty} />
          <p className="text-sm font-semibold lining-nums text-muted">
            {product.stock <= 5 ? `Only ${product.stock} left` : "In stock"}
          </p>
        </div>
      )}
      <div className="flex gap-2.5">
        <Button className="flex-1" disabled={busy || soldOut} onClick={() => add(false)}>
          Add to cart
        </Button>
        <Button variant="outline" className="flex-1" disabled={busy || soldOut} onClick={() => add(true)}>
          Buy now
        </Button>
        <Button
          variant="outline"
          aria-label="Save to wishlist"
          aria-pressed={saved}
          className="w-11 shrink-0 px-0"
          onClick={() => toggleWishlist(product)}
        >
          <Heart aria-hidden className={cn("size-5", saved && "fill-current")} />
        </Button>
      </div>
    </div>
  );
}
