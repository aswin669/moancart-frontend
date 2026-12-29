"use client";

import { Copy, ExternalLink } from "lucide-react";
import type { FormEvent } from "react";

import { useAdmin } from "@/components/admin/AdminContext";
import { Badge, useAction, useToast } from "@/components/admin/parts";
import { Button, buttonClass, Field, FormError, Panel } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { cn, formatMoney } from "@/lib/utils";
import type { AdminOrder, AdminOrderItem } from "@/types/admin";

const isSupplied = (item: AdminOrderItem) => Boolean(item.supplierUrl || item.supplierOrderNumber);
const isOpen = (order: AdminOrder) => order.status === "PENDING" || order.status === "CONFIRMED";

/** What is still to be done on Meesho for an order. */
export function SupplierBadge({ order }: { order: AdminOrder }) {
  if (order.status === "CANCELLED" && order.items.some((item) => item.supplierOrderNumber)) {
    return <Badge tone="bad">Check Meesho</Badge>;
  }
  if (isOpen(order) && order.items.some((item) => item.supplierUrl && !item.supplierOrderNumber)) {
    return <Badge tone="warn">Order on Meesho</Badge>;
  }
  return null;
}

/**
 * Splits what the customer pays, coupon and delivery included, over the items.
 * The parts always add up to the total.
 */
function collectPerItem(order: AdminOrder): Map<string, number> {
  const unit = Number.isInteger(order.total) ? 1 : 100;
  let value = 0;
  let given = 0;
  return new Map(
    order.items.map((item) => {
      value += item.unitPrice * item.qty;
      const upToHere = Math.round((order.total * unit * value) / order.subtotal);
      const part = upToHere - given;
      given = upToHere;
      return [item.id, part / unit];
    })
  );
}

export function SupplierPanel({ order, onChange }: { order: AdminOrder; onChange: (order: AdminOrder) => void }) {
  const items = order.items.filter(isSupplied);
  if (items.length === 0) return null;
  const collect = collectPerItem(order);
  const cancelled = order.status === "CANCELLED";
  return (
    <Panel className="lining-nums">
      <h2 className="font-bold">Meesho</h2>
      <p className="mt-1 text-sm font-medium text-muted">Only staff see this. Nothing is ordered automatically.</p>
      {cancelled && items.some((item) => item.supplierOrderNumber) && (
        <p className="mt-3 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          This order was cancelled. Make sure it is cancelled on Meesho too.
        </p>
      )}
      <ul className="mt-4 divide-y divide-line border-t border-line">
        {items.map((item) => (
          <SupplierItem
            key={item.id}
            order={order}
            item={item}
            collect={collect.get(item.id) ?? 0}
            onChange={onChange}
          />
        ))}
      </ul>
      {!cancelled && <CopyAddress order={order} />}
    </Panel>
  );
}

function SupplierItem({
  order,
  item,
  collect,
  onChange,
}: {
  order: AdminOrder;
  item: AdminOrderItem;
  collect: number;
  onChange: (order: AdminOrder) => void;
}) {
  const { can } = useAdmin();
  const { busy, error, run } = useAction();
  const toast = useToast();
  const toOrder = isOpen(order) && !item.supplierOrderNumber;
  const cost = item.costPrice === null ? null : item.costPrice * item.qty;
  const profit = cost === null ? null : collect - cost;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    void run(async () => {
      onChange(
        await adminApi.setSupplierOrder(order.orderNumber, item.id, {
          supplierOrderNumber: text("supplierOrderNumber") || null,
          costPrice: text("costPrice") ? Number(text("costPrice")) : null,
        })
      );
      toast("Saved");
    });
  };

  return (
    <li className="space-y-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 text-sm">
          <p className="font-bold">{item.name}</p>
          <p className="font-medium text-muted">
            {item.size && `Size ${item.size} · `}Quantity {item.qty}
          </p>
        </div>
        {item.supplierUrl && (
          <a
            href={item.supplierUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass(toOrder ? "primary" : "outline")}
          >
            <ExternalLink aria-hidden className="size-4" />
            {toOrder ? "Order on Meesho" : "Open on Meesho"}
          </a>
        )}
      </div>
      {order.status !== "CANCELLED" && (
        <dl className="grid grid-cols-3 gap-3 rounded-xl bg-field px-4 py-3 text-sm font-medium">
          <div>
            <dt className="text-xs text-muted">To collect</dt>
            <dd className="font-bold">{formatMoney(collect)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">You pay</dt>
            <dd className="font-bold">{cost === null ? "Not set" : formatMoney(cost)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Profit</dt>
            <dd className={cn("font-bold", profit !== null && (profit < 0 ? "text-danger" : "text-emerald-800"))}>
              {profit === null ? "–" : formatMoney(profit)}
            </dd>
          </div>
        </dl>
      )}
      {can("orders.write") ? (
        <form onSubmit={submit} className="space-y-3">
          <div className="grid items-end gap-3 sm:grid-cols-[1fr_10rem_auto]">
            <Field
              label="Meesho order number"
              name="supplierOrderNumber"
              defaultValue={item.supplierOrderNumber ?? ""}
              maxLength={60}
              autoComplete="off"
            />
            <Field
              label="Cost of one piece"
              name="costPrice"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              defaultValue={item.costPrice ?? ""}
            />
            <Button type="submit" variant="outline" disabled={busy} aria-label={`Save Meesho order for ${item.name}`}>
              Save
            </Button>
          </div>
          {error && <FormError>{error}</FormError>}
        </form>
      ) : (
        item.supplierOrderNumber && (
          <p className="text-sm font-medium">Meesho order number: {item.supplierOrderNumber}</p>
        )
      )}
    </li>
  );
}

function CopyAddress({ order: { address } }: { order: AdminOrder }) {
  const toast = useToast();
  const { error, run } = useAction();
  const street = [address.line1, address.line2].filter(Boolean).join(", ");
  const parts: Array<[label: string, text: string]> = [
    ["Name", address.name],
    ["Phone", address.phone],
    ["Address", street],
    ["City", address.city],
    ["State", address.state],
    ["Pincode", address.postalCode],
  ];
  const all = [address.name, address.phone, street, `${address.city}, ${address.state} ${address.postalCode}`];

  const copy = (label: string, text: string) =>
    void run(async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        throw new Error("The browser did not allow copying. Select the address and copy it by hand.");
      }
      toast(`${label} copied`);
    });

  return (
    <div className="border-t border-line pt-4">
      <h3 className="text-sm font-semibold">Copy the customer&apos;s address</h3>
      <div className="mt-2 flex flex-wrap gap-2">
        {parts.map(([label, text]) => (
          <Button key={label} variant="outline" className="px-3" onClick={() => copy(label, text)}>
            <Copy aria-hidden className="size-4" />
            {label}
          </Button>
        ))}
        <Button variant="outline" className="px-3" onClick={() => copy("Full address", all.join("\n"))}>
          <Copy aria-hidden className="size-4" />
          Everything
        </Button>
      </div>
      {error && (
        <div className="mt-3">
          <FormError>{error}</FormError>
        </div>
      )}
    </div>
  );
}
