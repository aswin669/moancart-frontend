"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { useAdmin } from "@/components/admin/AdminContext";
import { ListState } from "@/components/admin/ListState";
import {
  AdminTitle,
  CheckField,
  FilterSelect,
  Modal,
  Pager,
  SearchField,
  useAction,
  useToast,
} from "@/components/admin/parts";
import { ProductImage } from "@/components/ProductImage";
import { RETURN_REASONS, RETURN_STATUS, ReturnStatusBadge } from "@/components/returnStatus";
import { Button, Field, FormError, TextAreaField } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useAdminList } from "@/lib/useAdminList";
import { formatDate, formatMoney } from "@/lib/utils";
import type { AdminReturn, ReturnDecision } from "@/types/admin";

type Step = ReturnDecision["status"];

const STEPS: Record<Step, { button: string; title: string; hint: string }> = {
  APPROVED: {
    button: "Accept",
    title: "Accept this return",
    hint: "Tell the customer how the item comes back to you.",
  },
  REJECTED: { button: "Refuse", title: "Refuse this return", hint: "Tell the customer why." },
  COMPLETED: {
    button: "Complete",
    title: "Complete this return",
    hint: "Pay the refund first. No money is sent from here.",
  },
};

export function ReturnsView() {
  const { items, meta, error, reload, params, setParam } = useAdminList<AdminReturn>("/returns");
  const [open, setOpen] = useState<{ item: AdminReturn; step: Step } | null>(null);
  const toast = useToast();
  const { can } = useAdmin();

  return (
    <>
      <AdminTitle title="Returns" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchField
          label="Search by order number, product or customer"
          value={params.get("search") ?? ""}
          onSearch={(v) => setParam("search", v)}
        />
        <FilterSelect
          label="Status"
          value={params.get("status") ?? ""}
          onChange={(v) => setParam("status", v)}
          options={[
            ["", "Any status"],
            ...Object.entries(RETURN_STATUS).map(([v, s]): [string, string] => [v, s.label]),
          ]}
        />
      </div>
      <ListState items={items} error={error} onRetry={reload} empty="No returns found">
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white shadow-card">
          {items?.map((item) => (
            <li key={item.id} className="flex gap-3 px-4 py-4 text-sm font-medium lining-nums md:gap-4 md:px-6">
              <ProductImage
                src={item.item.image}
                alt=""
                sizes="48px"
                className="size-12 shrink-0 rounded-lg"
                imageClassName="p-1"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="font-bold">{item.item.name}</p>
                <p className="text-muted">
                  {item.item.size && `Size ${item.item.size} · `}Quantity {item.qty} · {formatMoney(item.paid)} paid
                </p>
                <ReturnStatusBadge status={item.status} />
                <p>{RETURN_REASONS[item.reason]}</p>
                {item.details && <p className="max-w-prose whitespace-pre-line break-words">{item.details}</p>}
                {item.refundTo && <p className="break-words">Refund to: {item.refundTo}</p>}
                {item.item.supplierOrderNumber && (
                  <p className="break-words">Meesho order number: {item.item.supplierOrderNumber}</p>
                )}
                {item.reply && <p className="break-words text-muted">You wrote: {item.reply}</p>}
                {item.refundAmount !== null && (
                  <p>
                    Refunded {formatMoney(item.refundAmount)}, cost got back {formatMoney(item.costRecovered ?? 0)}
                  </p>
                )}
                <p className="break-words text-xs text-muted">
                  <Link
                    href={`/admin/orders/${item.order.orderNumber}`}
                    className="font-semibold text-link underline underline-offset-4 hover:text-brand"
                  >
                    {item.order.orderNumber}
                  </Link>{" "}
                  · {item.customer.name} · {item.customer.phone} · asked {formatDate(item.createdAt)}
                </p>
                {can("orders.write") && item.nextStatuses.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    {item.nextStatuses.map((step) => (
                      <Button
                        key={step}
                        variant={step === "REJECTED" ? "outline" : "primary"}
                        className={step === "REJECTED" ? "text-danger" : undefined}
                        aria-label={`${STEPS[step].button} the return of ${item.item.name}, ${item.order.orderNumber}`}
                        onClick={() => setOpen({ item, step })}
                      >
                        {STEPS[step].button}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
        <Pager meta={meta} onPage={(page) => setParam("page", page)} />
      </ListState>
      {open && (
        <DecisionDialog
          {...open}
          onClose={() => setOpen(null)}
          onSaved={() => {
            setOpen(null);
            toast("Saved. The customer has been told.");
            void reload();
          }}
        />
      )}
    </>
  );
}

function DecisionDialog({
  item,
  step,
  onClose,
  onSaved,
}: {
  item: AdminReturn;
  step: Step;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { busy, error, run } = useAction();
  const { title, hint, button } = STEPS[step];

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const reply = text("reply") || null;
    const decision: ReturnDecision =
      step === "COMPLETED"
        ? {
            status: step,
            reply,
            refundAmount: Number(text("refundAmount")),
            costRecovered: Number(text("costRecovered")),
            restock: form.has("restock"),
          }
        : { status: step, reply };
    if (await run(() => adminApi.decideReturn(item.id, decision))) onSaved();
  };

  const money = { type: "number", inputMode: "decimal", step: "0.01", min: "0", required: true } as const;
  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm font-medium text-muted">{hint}</p>
        {step === "COMPLETED" && (
          <>
            {item.refundTo && <p className="break-words text-sm font-semibold">Refund to: {item.refundTo}</p>}
            <div className="grid grid-cols-2 items-end gap-4">
              <Field label="Refund you paid" name="refundAmount" {...money} defaultValue={item.paid} />
              <Field label="Cost you got back" name="costRecovered" {...money} defaultValue={item.cost ?? 0} />
            </div>
            <p className="text-sm font-medium text-muted">
              Cost you got back: what Meesho returned to you, or the cost of an item you can sell again. Enter 0 if it
              is lost.
            </p>
            <CheckField
              label="Put it back into stock"
              hint="Only if you have it and can sell it again"
              name="restock"
              defaultChecked={!item.item.supplierOrderNumber}
            />
          </>
        )}
        <TextAreaField
          label="Message to the customer"
          name="reply"
          rows={3}
          maxLength={500}
          defaultValue={step === "COMPLETED" ? "" : item.reply ?? ""}
          required={step !== "COMPLETED"}
        />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy} className="w-full">
          {button}
        </Button>
      </form>
    </Modal>
  );
}
