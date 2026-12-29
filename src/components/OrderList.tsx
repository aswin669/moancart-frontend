"use client";

import Link from "next/link";

import { OrderStatusBadge } from "@/components/orderStatus";
import { ProductImage } from "@/components/ProductImage";
import { Button, buttonClass, EmptyState, Loading } from "@/components/ui";
import { getOrders } from "@/lib/ordersApi";
import { useLoad } from "@/lib/useLoad";
import { formatDate, formatMoney } from "@/lib/utils";

export function OrderList() {
  const { data: orders, error, reload } = useLoad(getOrders);

  if (error) {
    return (
      <EmptyState title="Your orders could not be loaded" action={<Button onClick={reload}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!orders) return <Loading label="Loading your orders" />;
  if (orders.length === 0) {
    return (
      <EmptyState
        title="No orders yet"
        action={
          <Link href="/shop" className={buttonClass()}>
            Browse products
          </Link>
        }
      />
    );
  }
  return (
    <ul className="space-y-3">
      {orders.map((order) => (
        <li key={order.id}>
          <Link href={`/orders/${order.orderNumber}`} className="block rounded-2xl border border-line bg-white p-4 shadow-card transition-shadow hover:shadow-lg md:p-5">
            <span className="flex items-start justify-between gap-3">
              <span>
                <span className="block font-bold lining-nums">{order.orderNumber}</span>
                <span className="block text-sm font-medium lining-nums text-muted">{formatDate(order.createdAt)}</span>
              </span>
              <OrderStatusBadge status={order.status} />
            </span>
            <span className="mt-3 flex items-center justify-between gap-3">
              <span className="flex gap-2">
                {order.items.slice(0, 4).map((item) => (
                  <ProductImage key={item.id} src={item.image} alt={item.name} sizes="56px" className="size-14 rounded-lg" />
                ))}
              </span>
              <span className="font-bold lining-nums text-brand">{formatMoney(order.total)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
