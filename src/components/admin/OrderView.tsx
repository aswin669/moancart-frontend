"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useCallback } from "react";

import { useAdmin } from "@/components/admin/AdminContext";
import { AdminTitle, ConfirmButton, useAction, useToast } from "@/components/admin/parts";
import { SupplierPanel } from "@/components/admin/SupplierPanel";
import { TrackingPanel } from "@/components/admin/TrackingPanel";
import { ORDER_STATUS, OrderStatusBadge } from "@/components/orderStatus";
import { ProductImage } from "@/components/ProductImage";
import { ReturnStatusBadge } from "@/components/returnStatus";
import { Button, EmptyState, FormError, Loading, Panel } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";
import { formatDate, formatMoney } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

const ACTION: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Confirm order",
  SHIPPED: "Mark as shipped",
  DELIVERED: "Mark as delivered",
};

export function OrderView({ orderNumber }: { orderNumber: string }) {
  const load = useCallback(() => adminApi.order(orderNumber), [orderNumber]);
  const { data: order, setData, error, reload } = useLoad(load);
  const action = useAction();
  const toast = useToast();
  const { can } = useAdmin();

  const change = async (status: OrderStatus) => {
    setData(await adminApi.changeOrderStatus(orderNumber, status));
    toast(`${ORDER_STATUS[status].label}. The customer has been told.`);
  };

  const back = (
    <Link
      href="/admin/orders"
      className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-link hover:text-brand"
    >
      <ArrowLeft aria-hidden className="size-4" />
      All orders
    </Link>
  );
  if (error) {
    return (
      <>
        {back}
        <EmptyState title="This order could not be opened" action={<Button onClick={reload}>Try again</Button>}>
          {error}
        </EmptyState>
      </>
    );
  }
  if (!order) return <Loading />;

  const { address } = order;
  const next = order.nextStatuses.find((status) => status !== "CANCELLED");
  return (
    <>
      {back}
      <AdminTitle title={order.orderNumber}>
        <OrderStatusBadge status={order.status} />
      </AdminTitle>
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-5">
          <Panel>
            <p className="text-sm font-medium lining-nums text-muted">
              Placed on {formatDate(order.createdAt)}, cash on delivery
            </p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3 text-sm lining-nums">
                  <ProductImage
                    src={item.image}
                    alt=""
                    sizes="56px"
                    className="size-14 shrink-0 rounded-lg"
                    imageClassName="p-1"
                  />
                  <div className="min-w-0 flex-1">
                    {item.productId && can("catalog.read") ? (
                      <Link href={`/admin/products/${item.productId}`} className="font-bold hover:text-brand">
                        {item.name}
                      </Link>
                    ) : (
                      <span className="font-bold">{item.name}</span>
                    )}
                    <p className="text-xs font-medium text-muted">
                      {item.size && `Size ${item.size} · `}
                      {item.qty} × {formatMoney(item.unitPrice)}
                    </p>
                    {item.return && (
                      <Link
                        href={`/admin/returns?search=${order.orderNumber}`}
                        className="mt-1.5 inline-block hover:underline"
                      >
                        <ReturnStatusBadge status={item.return.status} />
                      </Link>
                    )}
                  </div>
                  <span className="font-semibold">{formatMoney(item.unitPrice * item.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="ml-auto mt-4 max-w-xs space-y-2 text-sm font-medium lining-nums">
              <div className="flex justify-between">
                <dt className="text-muted">Items</dt>
                <dd>{formatMoney(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between gap-3">
                  <dt className="min-w-0 break-words text-muted">Coupon {order.couponCode}</dt>
                  <dd className="whitespace-nowrap">-{formatMoney(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">Delivery</dt>
                <dd>{order.shippingFee ? formatMoney(order.shippingFee) : "Free"}</dd>
              </div>
              <div className="flex justify-between text-base font-bold">
                <dt>Total to collect</dt>
                <dd>{formatMoney(order.total)}</dd>
              </div>
            </dl>
          </Panel>
          <SupplierPanel order={order} onChange={setData} />
        </div>
        <div className="space-y-5">
          {order.nextStatuses.length > 0 && (
            <Panel className="space-y-3">
              <h2 className="font-bold">Next step</h2>
              {next && (
                <Button className="w-full" disabled={action.busy} onClick={() => action.run(() => change(next))}>
                  {ACTION[next]}
                </Button>
              )}
              <ConfirmButton
                className="w-full text-danger"
                title="Cancel this order?"
                text="The items go back into stock and the customer is told. This cannot be undone."
                action="Cancel order"
                onConfirm={() => change("CANCELLED")}
              >
                Cancel order
              </ConfirmButton>
              {action.error && <FormError>{action.error}</FormError>}
            </Panel>
          )}
          {can("orders.write") && order.status !== "PENDING" && order.status !== "CANCELLED" && (
            <TrackingPanel order={order} onChange={setData} />
          )}
          <Panel className="text-sm font-medium lining-nums">
            <h2 className="mb-2 text-base font-bold">Deliver to</h2>
            <address className="not-italic leading-relaxed">
              {address.name}
              <br />
              {address.line1}
              <br />
              {address.line2 && (
                <>
                  {address.line2}
                  <br />
                </>
              )}
              {address.city}, {address.state} {address.postalCode}
              <br />
              {address.country}
              <br />
              <a href={`tel:${address.phone}`} className="font-semibold text-link">
                {address.phone}
              </a>
            </address>
            <h2 className="mb-2 mt-5 text-base font-bold">Customer</h2>
            <p>{order.customer.name}</p>
            <a href={`mailto:${order.customer.email}`} className="break-all font-semibold text-link">
              {order.customer.email}
            </a>
          </Panel>
        </div>
      </div>
    </>
  );
}
