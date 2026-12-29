import type { ReactNode } from "react";

import { Panel } from "@/components/ui";
import { formatMoney } from "@/lib/utils";

export function OrderSummary({
  subtotal,
  discount,
  couponCode,
  shippingFee,
  total,
  children,
}: {
  subtotal: number;
  discount: number;
  couponCode?: string | null;
  shippingFee: number;
  total: number;
  children?: ReactNode;
}) {
  return (
    <Panel>
      <h2 className="text-lg font-bold">Summary</h2>
      <dl className="mt-4 space-y-2.5 text-sm font-medium lining-nums">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd>{formatMoney(subtotal)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between gap-3">
            <dt className="min-w-0 break-words text-muted">Coupon {couponCode}</dt>
            <dd className="whitespace-nowrap font-bold text-emerald-800">-{formatMoney(discount)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-muted">Delivery</dt>
          <dd>{shippingFee === 0 ? "Free" : formatMoney(shippingFee)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-base font-bold">
          <dt>Total</dt>
          <dd className="text-brand">{formatMoney(total)}</dd>
        </div>
      </dl>
      {children && <div className="mt-5 space-y-3">{children}</div>}
    </Panel>
  );
}
