"use client";

import { useState } from "react";

import { DataTable } from "@/components/admin/parts";
import { CURRENCY } from "@/lib/site";
import { cn, formatMoney } from "@/lib/utils";
import type { DailySales } from "@/types/admin";

const dayFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const formatDay = (date: string) => dayFormat.format(new Date(date));

const axisFormat = new Intl.NumberFormat(CURRENCY === "INR" ? "en-IN" : "en-US", {
  style: "currency",
  currency: CURRENCY,
  notation: "compact",
  maximumFractionDigits: 1,
});

/** The smallest of 1, 2, 2.5 or 5 × a power of ten that fits in four steps. */
function axisStep(max: number): number {
  const raw = Math.max(max, 4) / 4;
  const power = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 2.5, 5, 10].find((n) => n * power >= raw) ?? 10) * power;
}

const orderCount = (n: number) => `${n} ${n === 1 ? "order" : "orders"}`;

export function SalesChart({ daily }: { daily: DailySales[] }) {
  const [asTable, setAsTable] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const step = axisStep(Math.max(...daily.map((d) => d.sales)));
  const top = step * 4;
  const shown = active === null ? null : daily[active];

  return (
    <section aria-labelledby="sales-title" className="rounded-2xl border border-line bg-white p-5 shadow-card md:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 id="sales-title" className="text-lg font-bold">
          Sales per day
        </h2>
        <button
          type="button"
          onClick={() => setAsTable(!asTable)}
          className="min-h-9 text-sm font-semibold text-link underline underline-offset-4 hover:text-brand"
        >
          {asTable ? "Show chart" : "Show table"}
        </button>
      </div>
      {asTable ? (
        <div className="max-h-80 overflow-y-auto">
          <DataTable
            label="Sales per day, newest first"
            rows={[...daily].reverse()}
            rowKey={(d) => d.date}
            columns={[
              { header: "Day", cell: (d) => formatDay(d.date) },
              { header: "Orders", cell: (d) => d.orders },
              { header: "Sales", cell: (d) => formatMoney(d.sales) },
            ]}
          />
        </div>
      ) : (
        <div className="pl-12 text-xs font-medium lining-nums tabular-nums text-muted">
          <div
            role="img"
            aria-label="Bar chart of sales per day for the last 30 days. Choose “Show table” for the numbers."
            className="relative h-52 md:h-64"
            onPointerLeave={() => setActive(null)}
          >
            {[0, 1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className={cn("absolute inset-x-0 border-t", n === 0 ? "border-muted/50" : "border-line")}
                style={{ bottom: `${n * 25}%` }}
              >
                <span className="absolute -left-12 w-10 -translate-y-1/2 text-right">
                  {axisFormat.format(n * step)}
                </span>
              </div>
            ))}
            <div className="absolute inset-0 flex">
              {daily.map((d, i) => (
                <div
                  key={d.date}
                  className="flex h-full flex-1 items-end justify-center px-px"
                  onPointerEnter={() => setActive(i)}
                  onPointerDown={() => setActive(i)}
                >
                  <div
                    className={cn("w-full max-w-5 rounded-t", active === i ? "bg-brand" : "bg-link")}
                    style={{ height: `${(d.sales / top) * 100}%`, minHeight: d.sales > 0 ? 2 : 0 }}
                  />
                </div>
              ))}
            </div>
            {shown && active !== null && (
              <div
                className="pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-line bg-white px-3 py-2 text-ink shadow-lg"
                style={
                  active < daily.length / 2
                    ? { left: `calc(${((active + 1) / daily.length) * 100}% + 6px)` }
                    : { right: `calc(${(1 - active / daily.length) * 100}% + 6px)` }
                }
              >
                <p className="text-sm font-bold">{formatMoney(shown.sales)}</p>
                <p>
                  {formatDay(shown.date)} · {orderCount(shown.orders)}
                </p>
              </div>
            )}
          </div>
          <div aria-hidden className="relative mt-2 h-4">
            {daily.map((d, i) =>
              // Counted back from today, which always has its label.
              (daily.length - 1 - i) % 7 === 0 ? (
                <span
                  key={d.date}
                  className="absolute -translate-x-1/2 whitespace-nowrap"
                  style={{ left: `${((i + 0.5) / daily.length) * 100}%` }}
                >
                  {i === daily.length - 1 ? "Today" : formatDay(d.date)}
                </span>
              ) : null
            )}
          </div>
        </div>
      )}
    </section>
  );
}
