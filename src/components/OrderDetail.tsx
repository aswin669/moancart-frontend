"use client";

import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { OrderStatusBadge } from "@/components/orderStatus";
import { OrderSummary } from "@/components/OrderSummary";
import { ProductImage } from "@/components/ProductImage";
import { ReturnItem } from "@/components/ReturnItem";
import { Button, EmptyState, Loading, Panel } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { cancelOrder, getOrder } from "@/lib/ordersApi";
import { useLoad } from "@/lib/useLoad";
import { errorMessage, formatDate, formatMoney } from "@/lib/utils";

export function OrderDetail({ orderNumber, justPlaced }: { orderNumber: string; justPlaced: boolean }) {
  const { notify } = useShop();
  const { data: order, setData, error, reload } = useLoad(useCallback(() => getOrder(orderNumber), [orderNumber]));
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (error) {
    return (
      <EmptyState title="This order could not be loaded" action={<Button onClick={reload}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!order) return <Loading label="Loading your order" />;

  const cancel = async () => {
    setBusy(true);
    try {
      setData(await cancelOrder(orderNumber));
      notify("Your order is cancelled");
    } catch (err) {
      notify(errorMessage(err));
      reload();
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };

  const { address } = order;
  const canCancel = order.status === "PENDING" || order.status === "CONFIRMED";
  return (
    <>
      {justPlaced && order.status !== "CANCELLED" && (
        <p className="mb-6 flex items-center gap-3 rounded-2xl bg-sky/60 px-5 py-4 font-bold text-brand">
          <CircleCheck aria-hidden className="size-6 shrink-0" />
          Thank you! Your order is placed.
        </p>
      )}
      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-xl font-bold lining-nums md:text-3xl">Order {order.orderNumber}</h1>
        <OrderStatusBadge status={order.status} />
        <p className="w-full text-sm font-medium lining-nums text-muted">{formatDate(order.createdAt)}</p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel>
            <ul className="divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-4">
                    <ProductImage src={item.image} alt="" sizes="64px" className="size-16 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/product/${item.slug}`} className="font-bold hover:text-brand">
                        {item.name}
                      </Link>
                      <p className="text-sm font-medium lining-nums text-muted">
                        {item.size && `Size ${item.size}, `}
                        {item.qty} × {formatMoney(item.unitPrice)}
                      </p>
                      {order.status === "DELIVERED" && item.productId && (
                        <Link
                          href={`/product/${item.slug}#reviews`}
                          className="inline-block py-1 text-sm font-semibold text-link underline underline-offset-4 hover:text-brand"
                        >
                          Review<span className="sr-only"> {item.name}</span>
                        </Link>
                      )}
                    </div>
                    <p className="font-bold lining-nums">{formatMoney(item.unitPrice * item.qty)}</p>
                  </div>
                  <ReturnItem
                    order={order}
                    item={item}
                    onChange={(updated) => {
                      setData(updated);
                      notify("We have your return request");
                    }}
                  />
                </li>
              ))}
            </ul>
            {order.canReturn && order.returnUntil && (
              <p className="mt-4 border-t border-line pt-3 text-sm font-medium lining-nums text-muted">
                You can ask for a return until {formatDate(order.returnUntil)}.{" "}
                <Link href="/returns-policy" className="font-semibold text-link underline underline-offset-4">
                  How returns work
                </Link>
              </p>
            )}
          </Panel>
          {(order.trackingNumber || order.trackingUrl) && order.status !== "CANCELLED" && (
            <Panel className="font-medium lining-nums">
              <h2 className="mb-2 text-lg font-bold">Follow your parcel</h2>
              {order.courier && <p>{order.courier}</p>}
              {order.trackingNumber && <p className="break-words">Tracking number: {order.trackingNumber}</p>}
              {order.trackingUrl && (
                <a
                  href={order.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1 font-semibold text-link underline underline-offset-4 hover:text-brand"
                >
                  See where it is
                </a>
              )}
            </Panel>
          )}
          <Panel>
            <h2 className="mb-2 text-lg font-bold">Delivery address</h2>
            <address className="font-medium lining-nums not-italic leading-relaxed text-ink/85">
              {address.name}
              <br />
              {address.line1}
              {address.line2 && `, ${address.line2}`}
              <br />
              {address.city}, {address.state} {address.postalCode}
              <br />
              {address.country}
              <br />
              {address.phone}
            </address>
          </Panel>
        </div>
        <OrderSummary
          subtotal={order.subtotal}
          discount={order.discount}
          couponCode={order.couponCode}
          shippingFee={order.shippingFee}
          total={order.total}
        >
          <p className="text-sm font-semibold text-muted">Cash on delivery</p>
          {canCancel && !confirming && (
            <Button variant="outline" className="w-full" onClick={() => setConfirming(true)}>
              Cancel order
            </Button>
          )}
          {canCancel && confirming && (
            <div className="space-y-3">
              <p className="text-sm font-bold">Cancel this order?</p>
              <div className="flex gap-2.5">
                <Button className="flex-1 bg-danger hover:bg-danger/90" disabled={busy} onClick={cancel}>
                  Yes, cancel
                </Button>
                <Button variant="outline" className="flex-1" disabled={busy} onClick={() => setConfirming(false)}>
                  Keep it
                </Button>
              </div>
            </div>
          )}
        </OrderSummary>
      </div>
    </>
  );
}
