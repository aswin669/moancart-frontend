"use client";

import { useCallback, useState } from "react";

import { AdminTitle, DataTable, FilterSelect } from "@/components/admin/parts";
import { Button, EmptyState, Loading } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";
import { cn, formatMoney, plural } from "@/lib/utils";
import type { MonthlyProfit } from "@/types/admin";

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
const formatMonth = (month: string) => monthFormat.format(new Date(`${month}-01`));

function Stat({ label, value, note, bad }: { label: string; value: number; note?: string; bad?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card md:p-5">
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className={cn("mt-1 text-xl font-extrabold lining-nums md:text-2xl", bad && "text-danger")}>
        {formatMoney(value)}
      </p>
      {note && <p className="mt-0.5 text-xs font-medium lining-nums text-muted">{note}</p>}
    </div>
  );
}

export function ProfitView() {
  const [months, setMonths] = useState("12");
  const { data, error, reload } = useLoad(useCallback(() => adminApi.profit(months), [months]));
  if (error) {
    return (
      <EmptyState title="The report could not be loaded" action={<Button onClick={reload}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!data) return <Loading />;

  const [now] = data;
  const withoutCost = data.reduce((sum, m) => sum + m.itemsWithoutCost, 0);
  return (
    <>
      <AdminTitle title="Profit">
        <FilterSelect
          label="Period"
          value={months}
          onChange={setMonths}
          options={[
            ["6", "6 months"],
            ["12", "12 months"],
            ["24", "24 months"],
          ]}
        />
      </AdminTitle>
      {withoutCost > 0 && (
        <p className="mb-5 rounded-2xl bg-amber-100 px-5 py-4 text-sm font-semibold lining-nums text-amber-900">
          The cost is missing for {plural(withoutCost, "sold item")}, so the profit shown is too high. Add the cost to
          the product or on the order page.
        </p>
      )}
      <h2 className="mb-3 text-lg font-bold">{formatMonth(now.month)}</h2>
      <div className="grid grid-cols-2 gap-3 md:gap-5 xl:grid-cols-4">
        <Stat
          label="Sales"
          value={now.sales}
          note={`${plural(now.orders, "order")}, ${formatMoney(now.undelivered)} not delivered yet`}
        />
        <Stat label="Refunds" value={now.refunds} />
        <Stat label="Cost" value={now.cost} />
        <Stat label="Profit" value={now.profit} bad={now.profit < 0} />
      </div>
      <h2 className="mb-3 mt-7 text-lg font-bold">Month by month</h2>
      <DataTable<MonthlyProfit>
        label="Sales, refunds, cost and profit of each month"
        rows={data}
        rowKey={(m) => m.month}
        columns={[
          {
            header: "Month",
            cell: (m) => (
              <>
                <span className="block whitespace-nowrap font-bold">{formatMonth(m.month)}</span>
                {m.itemsWithoutCost > 0 && <span className="block text-xs text-amber-800">Cost missing</span>}
              </>
            ),
          },
          { header: "Orders", cell: (m) => m.orders, className: "hidden md:table-cell" },
          {
            header: "Sales",
            cell: (m) => (
              <>
                {formatMoney(m.sales)}
                <span className="block text-xs text-muted md:hidden">
                  {formatMoney(m.cost)} cost
                  {m.refunds > 0 && <span className="block">{formatMoney(m.refunds)} refunded</span>}
                </span>
              </>
            ),
          },
          { header: "Refunds", cell: (m) => formatMoney(m.refunds), className: "hidden md:table-cell" },
          { header: "Cost", cell: (m) => formatMoney(m.cost), className: "hidden md:table-cell" },
          {
            header: "Profit",
            cell: (m) => (
              <span className={cn("whitespace-nowrap font-bold", m.profit < 0 && "text-danger")}>{formatMoney(m.profit)}</span>
            ),
          },
        ]}
      />
      <p className="mt-4 max-w-prose text-sm font-medium text-muted">
        Profit is sales less refunds and cost. Sales include the delivery charge. Each order counts in the month it was
        placed, also when it is returned later. Cancelled orders are left out. What you pay couriers, for adverts or in
        tax is not counted.
      </p>
    </>
  );
}
