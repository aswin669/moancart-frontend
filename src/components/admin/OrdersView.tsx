"use client";

import Link from "next/link";

import { ListState } from "@/components/admin/ListState";
import { AdminTitle, DataTable, FilterSelect, Pager, SearchField } from "@/components/admin/parts";
import { SupplierBadge } from "@/components/admin/SupplierPanel";
import { ORDER_STATUS, OrderStatusBadge } from "@/components/orderStatus";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate, formatMoney } from "@/lib/utils";
import type { AdminOrder } from "@/types/admin";

export function OrdersView() {
  const { items, meta, error, reload, params, setParam } = useAdminList<AdminOrder>("/orders");
  return (
    <>
      <AdminTitle title="Orders" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchField
          label="Search by order number, name, email or phone"
          value={params.get("search") ?? ""}
          onSearch={(v) => setParam("search", v)}
        />
        <FilterSelect
          label="Status"
          value={params.get("status") ?? ""}
          onChange={(v) => setParam("status", v)}
          options={[
            ["", "Any status"],
            ...Object.entries(ORDER_STATUS).map(([v, s]): [string, string] => [v, s.label]),
          ]}
        />
      </div>
      <ListState items={items} error={error} onRetry={reload} empty="No orders found">
        <DataTable
          label="Orders"
          rows={items ?? []}
          rowKey={(o) => o.id}
          columns={[
            {
              header: "Order",
              cell: (o) => (
                <Link href={`/admin/orders/${o.orderNumber}`} className="block hover:text-brand">
                  <span className="block font-bold">{o.customer.name}</span>
                  <span className="block text-xs text-muted">{o.orderNumber}</span>
                </Link>
              ),
            },
            {
              header: "Date",
              cell: (o) => formatDate(o.createdAt),
              className: "hidden whitespace-nowrap md:table-cell",
            },
            {
              header: "Items",
              cell: (o) => o.items.reduce((sum, item) => sum + item.qty, 0),
              className: "hidden md:table-cell",
            },
            { header: "Total", cell: (o) => formatMoney(o.total) },
            { header: "Status", cell: (o) => (
                <div className="flex flex-col items-start gap-1.5">
                  <OrderStatusBadge status={o.status} />
                  <SupplierBadge order={o} />
                </div>
              ),
            },
          ]}
        />
        <Pager meta={meta} onPage={(page) => setParam("page", page)} />
      </ListState>
    </>
  );
}
