"use client";

import Link from "next/link";

import { AdminTitle, StockText } from "@/components/admin/parts";
import { SalesChart } from "@/components/admin/SalesChart";
import { OrderStatusBadge } from "@/components/orderStatus";
import { ProductImage } from "@/components/ProductImage";
import { Button, EmptyState, Loading, Panel } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";
import { formatDate, formatMoney, plural } from "@/lib/utils";

function Stat({ label, value, note, href }: { label: string; value: string; note: string; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-line bg-white p-4 shadow-card transition-shadow hover:shadow-lg md:p-5"
    >
      <span className="block text-sm font-semibold text-muted">{label}</span>
      <span className="mt-1 block text-xl font-extrabold lining-nums md:text-2xl">{value}</span>
      <span className="mt-0.5 block text-xs font-medium lining-nums text-muted">{note}</span>
    </Link>
  );
}

export function DashboardView() {
  const { data, error, reload } = useLoad(adminApi.dashboard);
  if (error) {
    return (
      <EmptyState title="The dashboard could not be loaded" action={<Button onClick={reload}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!data) return <Loading />;

  return (
    <>
      <AdminTitle title="Dashboard" />
      {data.openReturns > 0 && (
        <Link
          href="/admin/returns?status=REQUESTED"
          className="mb-5 block rounded-2xl bg-amber-100 px-5 py-4 text-sm font-semibold lining-nums text-amber-900 hover:underline"
        >
          {plural(data.openReturns, "return")} waiting for your answer
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        <Stat
          label="Sales today"
          value={formatMoney(data.today.sales)}
          note={plural(data.today.orders, "order")}
          href="/admin/orders"
        />
        <Stat
          label="Last 30 days"
          value={formatMoney(data.last30Days.sales)}
          note={`${plural(data.last30Days.orders, "order")}, without cancelled`}
          href="/admin/orders"
        />
        <Stat
          label="New orders"
          value={String(data.pendingOrders)}
          note="Waiting to be confirmed"
          href="/admin/orders?status=PENDING"
        />
        <Stat label="Customers" value={String(data.customers)} note="With an account" href="/admin/customers" />
      </div>
      <div className="mt-5">
        <SalesChart daily={data.daily} />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-2 text-lg font-bold">Latest orders</h2>
          {data.recentOrders.length === 0 && <p className="text-sm font-medium text-muted">No orders yet.</p>}
          <ul className="divide-y divide-line">
            {data.recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.orderNumber}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm lining-nums hover:text-brand"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{order.customer.name}</span>
                    <span className="block text-xs font-medium text-muted">
                      {formatDate(order.createdAt)} · {formatMoney(order.total)}
                    </span>
                  </span>
                  <OrderStatusBadge status={order.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">Running out</h2>
            <Link
              href="/admin/products?stock=low"
              className="text-sm font-semibold text-link underline underline-offset-4 hover:text-brand"
            >
              See all
            </Link>
          </div>
          {data.lowStock.length === 0 && (
            <p className="text-sm font-medium text-muted">Every product and size has enough in stock.</p>
          )}
          <ul className="divide-y divide-line">
            {data.lowStock.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/admin/products/${product.id}`}
                  className="flex items-center gap-3 py-2 text-sm font-semibold lining-nums hover:text-brand"
                >
                  <ProductImage
                    src={product.image}
                    alt=""
                    sizes="44px"
                    className="size-11 shrink-0 rounded-lg"
                    imageClassName="p-1"
                  />
                  <span className="min-w-0 flex-1 truncate">{product.name}</span>
                  <span className="shrink-0 text-right">
                    <StockText stock={product.stock} soldOutSizes={product.soldOutSizes} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
