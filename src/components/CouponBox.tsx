"use client";

import { TicketPercent } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { applyCoupon, removeCoupon } from "@/lib/cartApi";
import { errorMessage } from "@/lib/utils";
import type { Cart } from "@/types/order";

/** Not a form of its own: at checkout it sits inside one. */
export function CouponBox() {
  const { cart, setCart } = useShop();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<Cart>) => {
    setBusy(true);
    setError(null);
    try {
      setCart(await action());
      setCode("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const apply = () => {
    if (code.trim()) void run(() => applyCoupon(code));
  };

  const coupon = cart?.coupon;
  return (
    <div>
      {coupon ? (
        <div className="flex items-center gap-2.5 rounded-xl bg-sky/50 py-1 pl-4 pr-1.5 text-sm">
          <TicketPercent aria-hidden className="size-5 shrink-0 text-brand" />
          <p className="min-w-0 flex-1 break-words py-1.5 font-bold lining-nums">{coupon.code}</p>
          <button
            type="button"
            disabled={busy}
            aria-label={`Remove coupon ${coupon.code}`}
            onClick={() => run(removeCoupon)}
            className="min-h-10 rounded-lg px-3 font-semibold text-link hover:text-brand disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <input
            aria-label="Coupon code"
            placeholder="Coupon code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={40}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              apply();
            }}
            className="h-11 w-full min-w-0 flex-1 rounded-xl border border-line bg-field px-3.5 text-base font-medium uppercase lining-nums placeholder:normal-case focus:border-link focus:bg-white focus:outline-none"
          />
          <Button variant="outline" disabled={busy || !code.trim()} onClick={apply}>
            Apply
          </Button>
        </div>
      )}
      {(error ?? coupon?.problem) && (
        <p role="alert" className="mt-2 text-sm font-semibold lining-nums text-danger">
          {error ?? coupon?.problem}
        </p>
      )}
    </div>
  );
}
