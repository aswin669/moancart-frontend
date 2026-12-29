"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { CouponBox } from "@/components/CouponBox";
import { OrderSummary } from "@/components/OrderSummary";
import { Button, buttonClass, EmptyState, Field, FormError, Loading, Panel } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { getOrders, placeOrder } from "@/lib/ordersApi";
import { errorMessage } from "@/lib/utils";
import type { ShippingAddress } from "@/types/order";

export function CheckoutForm() {
  const router = useRouter();
  const { user, cart, reloadCart } = useShop();
  /** The last delivery address, to save typing; undefined while loading. */
  const [last, setLast] = useState<ShippingAddress | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    reloadCart().catch((err) => setError(errorMessage(err)));
    getOrders().then(
      (orders) => setLast(orders[0]?.address ?? null),
      () => setLast(null)
    );
  }, [reloadCart]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!cart) return;
    const form = new FormData(e.currentTarget);
    const get = (name: string) => String(form.get(name) ?? "").trim();
    setBusy(true);
    setError(null);
    try {
      const order = await placeOrder({
        address: {
          name: get("name"),
          phone: get("phone"),
          line1: get("line1"),
          line2: get("line2") || null,
          city: get("city"),
          state: get("state"),
          postalCode: get("postalCode"),
          country: get("country"),
        },
        expectedTotal: cart.total,
      });
      router.replace(`/orders/${order.orderNumber}?placed=1`);
      void reloadCart().catch(() => {});
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
      // Shows the new prices or stock when that was the problem.
      void reloadCart().catch(() => {});
    }
  };

  if (busy && cart?.items.length === 0) return <Loading label="Opening your order" />;
  if (!cart || last === undefined) return error ? <FormError>{error}</FormError> : <Loading />;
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

  return (
    <form onSubmit={submit} className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <Panel className="md:p-7">
        <h2 className="mb-4 text-lg font-bold">Delivery address</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Full name" name="name" autoComplete="name" required maxLength={120} defaultValue={last?.name ?? user?.name} />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" required defaultValue={last?.phone ?? user?.phone ?? ""} />
          <Field label="Address" name="line1" autoComplete="address-line1" required maxLength={200} defaultValue={last?.line1} className="md:col-span-2" />
          <Field label="Flat, landmark (optional)" name="line2" autoComplete="address-line2" maxLength={200} defaultValue={last?.line2 ?? ""} className="md:col-span-2" />
          <Field label="City" name="city" autoComplete="address-level2" required maxLength={100} defaultValue={last?.city} />
          <Field label="State" name="state" autoComplete="address-level1" required maxLength={100} defaultValue={last?.state} />
          <Field label="Postal code" name="postalCode" autoComplete="postal-code" required maxLength={12} defaultValue={last?.postalCode} />
          <Field label="Country" name="country" autoComplete="country-name" required maxLength={80} defaultValue={last?.country ?? "India"} />
        </div>
        <h2 className="mb-2 mt-7 text-lg font-bold">Payment</h2>
        <p className="rounded-xl bg-sky/50 px-4 py-3 text-sm font-semibold">Cash on delivery</p>
      </Panel>
      <OrderSummary
        subtotal={cart.subtotal}
        discount={cart.discount}
        couponCode={cart.coupon?.code}
        shippingFee={cart.shippingFee}
        total={cart.total}
      >
        <CouponBox />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Placing order..." : "Place order"}
        </Button>
        <p className="text-center text-xs font-medium text-muted">
          By ordering you agree to our{" "}
          <Link href="/terms" target="_blank" className="font-semibold text-link underline underline-offset-4">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/returns-policy" target="_blank" className="font-semibold text-link underline underline-offset-4">
            returns policy
          </Link>
          .
        </p>
        <Link href="/cart" className="block text-center text-sm font-semibold text-link underline underline-offset-4">
          Back to cart
        </Link>
      </OrderSummary>
    </form>
  );
}
