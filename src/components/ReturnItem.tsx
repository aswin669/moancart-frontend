"use client";

import { useState, type FormEvent } from "react";

import { RETURN_REASONS, ReturnStatusBadge } from "@/components/returnStatus";
import { Button, Field, FormError, SelectField, TextAreaField } from "@/components/ui";
import { requestReturn } from "@/lib/ordersApi";
import { errorMessage, formatMoney } from "@/lib/utils";
import type { Order, OrderDetail, OrderItem, ReturnReason } from "@/types/order";

/** Under an item of a delivered order: where its return is, or a form to ask for one. */
export function ReturnItem({
  order,
  item,
  onChange,
}: {
  order: OrderDetail;
  item: OrderItem;
  onChange: (order: OrderDetail) => void;
}) {
  const [open, setOpen] = useState(false);
  if (item.return) return <ReturnState item={item.return} />;
  if (!order.canReturn) return null;
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="ml-20 py-1 text-sm font-semibold text-link underline underline-offset-4 hover:text-brand"
      >
        Return<span className="sr-only"> {item.name}</span>
      </button>
    );
  }
  return <ReturnForm order={order} item={item} onChange={onChange} onClose={() => setOpen(false)} />;
}

function ReturnState({ item }: { item: NonNullable<OrderItem["return"]> }) {
  return (
    <div className="ml-20 mt-2 space-y-1.5 text-sm font-medium lining-nums">
      <ReturnStatusBadge status={item.status} />
      <p className="text-muted">
        Quantity {item.qty}
        {item.refundAmount !== null && `, refund ${formatMoney(item.refundAmount)}`}
      </p>
      {item.reply && <p className="whitespace-pre-line break-words">{item.reply}</p>}
    </div>
  );
}

function ReturnForm({
  order,
  item,
  onChange,
  onClose,
}: {
  order: Order;
  item: OrderItem;
  onChange: (order: OrderDetail) => void;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    setBusy(true);
    setError(null);
    try {
      onChange(
        await requestReturn(order.orderNumber, {
          itemId: item.id,
          qty: Number(text("qty") || 1),
          reason: text("reason") as ReturnReason,
          details: text("details") || null,
          refundTo: text("refundTo") || null,
        })
      );
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 space-y-4 rounded-2xl bg-sky/30 p-4">
      <p className="font-bold">Return {item.name}</p>
      <SelectField label="Reason" name="reason" defaultValue="" required>
        <option value="" disabled>
          Choose…
        </option>
        {Object.entries(RETURN_REASONS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      {item.qty > 1 && (
        <Field
          label={`How many of the ${item.qty}`}
          name="qty"
          type="number"
          inputMode="numeric"
          min="1"
          max={item.qty}
          step="1"
          defaultValue={item.qty}
          required
        />
      )}
      <TextAreaField label="Tell us more (optional)" name="details" rows={3} maxLength={1000} />
      <Field label="UPI ID for the refund (optional)" name="refundTo" maxLength={100} autoComplete="off" />
      <p className="text-sm font-medium text-muted">Never send us a PIN, a password or an OTP.</p>
      {error && <FormError>{error}</FormError>}
      <div className="flex flex-wrap gap-2.5">
        <Button type="submit" disabled={busy}>
          Ask for a return
        </Button>
        <Button variant="outline" disabled={busy} onClick={onClose}>
          Keep it
        </Button>
      </div>
    </form>
  );
}
