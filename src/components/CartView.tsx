"use client";

import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { CouponBox } from "@/components/CouponBox";
import { OrderSummary } from "@/components/OrderSummary";
import { ProductImage } from "@/components/ProductImage";
import { QtyStepper } from "@/components/QtyStepper";
import { Button, buttonClass, EmptyState, Loading } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { removeCartItem, updateCartItemQty } from "@/lib/cartApi";
import { errorMessage, formatMoney } from "@/lib/utils";
import type { Cart } from "@/types/order";

export function CartView() {
  const { ready, cart, setCart, reloadCart, notify } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    reloadCart().catch((err) => setError(errorMessage(err)));
  };
  // Prices and stock may have changed since the cart was last read.
  useEffect(() => {
    if (ready) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const change = async (action: () => Promise<Cart>) => {
    setBusy(true);
    try {
      setCart(await action());
    } catch (err) {
      notify(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error && !cart) {
    return (
      <EmptyState title="Your cart could not be loaded" action={<Button onClick={load}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!cart) return <Loading label="Loading your cart" />;
  if (cart.items.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        action={
          <Link href="/shop" className={buttonClass()}>
            Browse products
          </Link>
        }
      />
    );
  }

  const canCheckOut = cart.items.every((item) => item.inStock);
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <ul className="space-y-3">
        {cart.items.map((item) => (
          <li key={item.id} className="flex gap-3.5 rounded-2xl border border-line bg-white p-3 shadow-card md:gap-5 md:p-4">
            <ProductImage src={item.product.image} alt="" sizes="112px" className="size-24 shrink-0 rounded-xl md:size-28" />
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link href={`/product/${item.product.slug}`} className="font-bold leading-snug hover:text-brand">
                    {item.product.name}
                  </Link>
                  {item.size && <p className="text-sm font-medium lining-nums text-muted">Size {item.size}</p>}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.product.name}`}
                  disabled={busy}
                  onClick={() => change(() => removeCartItem(item.id))}
                  className="-mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:text-danger disabled:opacity-50"
                >
                  <Trash2 aria-hidden className="size-[18px]" />
                </button>
              </div>
              {!item.inStock && (
                <p className="text-sm font-semibold lining-nums text-danger">
                  {item.availableStock > 0 ? `Only ${item.availableStock} left. Please lower the quantity.` : "No longer available. Please remove it."}
                </p>
              )}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                <QtyStepper
                  qty={item.qty}
                  max={Math.min(item.availableStock, 20)}
                  label={item.product.name}
                  disabled={busy}
                  onChange={(qty) => change(() => updateCartItemQty(item.id, qty))}
                />
                <p className="font-bold lining-nums text-brand">{formatMoney(item.lineTotal)}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <OrderSummary
        subtotal={cart.subtotal}
        discount={cart.discount}
        couponCode={cart.coupon?.code}
        shippingFee={cart.shippingFee}
        total={cart.total}
      >
        <CouponBox />
        {canCheckOut ? (
          <Link href="/checkout" className={buttonClass("primary", "w-full")}>
            Check out
          </Link>
        ) : (
          <p className="text-sm font-semibold text-danger">Update the marked items to check out.</p>
        )}
      </OrderSummary>
    </div>
  );
}
