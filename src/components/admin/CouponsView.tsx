"use client";

import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ListState } from "@/components/admin/ListState";
import {
  AdminTitle,
  Badge,
  CheckField,
  ConfirmButton,
  DataTable,
  Modal,
  SelectField,
  useAction,
  useToast,
} from "@/components/admin/parts";
import { Button, Field, FormError } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";
import { formatDate, formatMoney } from "@/lib/utils";
import type { AdminCoupon, CouponPayload } from "@/types/admin";

function discountText(coupon: AdminCoupon): string {
  if (coupon.type === "FIXED") return `${formatMoney(coupon.value)} off`;
  const most = coupon.maxDiscount === null ? "" : `, up to ${formatMoney(coupon.maxDiscount)}`;
  return `${coupon.value}% off${most}`;
}

function conditions(coupon: AdminCoupon): string[] {
  const { minSubtotal, startsAt, expiresAt, perCustomerLimit } = coupon;
  return [
    minSubtotal > 0 ? `Orders from ${formatMoney(minSubtotal)}` : "",
    startsAt ? `From ${formatDate(startsAt)}` : "",
    expiresAt ? `Until ${formatDate(expiresAt)}` : "",
    perCustomerLimit ? `${perCustomerLimit === 1 ? "Once" : `${perCustomerLimit} times`} per customer` : "",
  ].filter(Boolean);
}

function CouponStatus({ coupon }: { coupon: AdminCoupon }) {
  const now = new Date().toISOString();
  if (!coupon.isActive) return <Badge tone="plain">Off</Badge>;
  if (coupon.expiresAt && coupon.expiresAt < now) return <Badge tone="plain">Expired</Badge>;
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return <Badge tone="plain">Used up</Badge>;
  }
  if (coupon.startsAt && coupon.startsAt > now) return <Badge tone="warn">Not started</Badge>;
  return <Badge tone="good">Working</Badge>;
}

export function CouponsView() {
  const { data, error, reload } = useLoad(adminApi.coupons);
  const [editing, setEditing] = useState<AdminCoupon | "new" | null>(null);
  const toast = useToast();

  return (
    <>
      <AdminTitle title="Coupons">
        <Button onClick={() => setEditing("new")}>
          <Plus aria-hidden className="size-5" />
          Add coupon
        </Button>
      </AdminTitle>
      <ListState items={data} error={error} onRetry={reload} empty="No coupons yet">
        <DataTable
          label="Coupons"
          rows={data ?? []}
          rowKey={(c) => c.id}
          columns={[
            {
              header: "Coupon",
              cell: (c) => (
                <>
                  <span className="block break-all font-bold">{c.code}</span>
                  <span className="block">{discountText(c)}</span>
                  <span className="mt-1 block sm:hidden">
                    <CouponStatus coupon={c} />
                  </span>
                </>
              ),
            },
            {
              header: "Conditions",
              className: "hidden md:table-cell",
              cell: (c) =>
                conditions(c).map((text) => (
                  <span key={text} className="block text-xs text-muted">
                    {text}
                  </span>
                )),
            },
            {
              header: "Used",
              className: "whitespace-nowrap",
              cell: (c) => (c.usageLimit === null ? c.usedCount : `${c.usedCount} of ${c.usageLimit}`),
            },
            {
              header: "Status",
              className: "hidden sm:table-cell",
              cell: (c) => <CouponStatus coupon={c} />,
            },
            {
              header: "Actions",
              cell: (c) => (
                <span className="flex flex-wrap gap-2">
                  <Button variant="outline" className="px-3" aria-label={`Edit ${c.code}`} onClick={() => setEditing(c)}>
                    Edit
                  </Button>
                  <ConfirmButton
                    className="px-3 text-danger"
                    aria-label={`Delete ${c.code}`}
                    title={`Delete ${c.code}?`}
                    text="Orders already placed keep their discount. To stop it for a while, edit it and turn it off instead."
                    action="Delete coupon"
                    onConfirm={async () => {
                      await adminApi.deleteCoupon(c.id);
                      toast("Coupon deleted");
                      reload();
                    }}
                  >
                    Delete
                  </ConfirmButton>
                </span>
              ),
            },
          ]}
        />
      </ListState>
      {editing && (
        <CouponDialog
          coupon={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            toast("Saved");
            reload();
          }}
        />
      )}
    </>
  );
}

/** For a date field, in the time zone of whoever is looking. */
function dayOf(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function CouponDialog({
  coupon,
  onClose,
  onSaved,
}: {
  coupon: AdminCoupon | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { busy, error, run } = useAction();
  const [type, setType] = useState<CouponPayload["type"]>(coupon?.type ?? "PERCENT");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    const numberOrNull = (name: string) => (text(name) ? Number(text(name)) : null);
    const moment = (name: string, time: string) =>
      text(name) ? new Date(`${text(name)}T${time}`).toISOString() : null;
    const payload: CouponPayload = {
      code: text("code"),
      type,
      value: Number(text("value")),
      maxDiscount: type === "PERCENT" ? numberOrNull("maxDiscount") : null,
      minSubtotal: numberOrNull("minSubtotal") ?? 0,
      startsAt: moment("startsAt", "00:00:00"),
      expiresAt: moment("expiresAt", "23:59:59.999"),
      usageLimit: numberOrNull("usageLimit"),
      perCustomerLimit: numberOrNull("perCustomerLimit"),
      isActive: form.has("isActive"),
    };
    const saved = await run(() =>
      coupon ? adminApi.updateCoupon(coupon.id, payload) : adminApi.createCoupon(payload)
    );
    if (saved) onSaved();
  };

  const money = { type: "number", inputMode: "decimal", step: "0.01" } as const;
  const whole = { type: "number", inputMode: "numeric", step: "1", min: "1" } as const;
  return (
    <Modal title={coupon ? "Edit coupon" : "Add coupon"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Code customers type in"
          name="code"
          placeholder="ONAM20"
          defaultValue={coupon?.code}
          required
          minLength={3}
          maxLength={30}
          pattern="[A-Za-z0-9\-]+"
          title="Letters, numbers and hyphens"
          autoComplete="off"
        />
        <div className="grid grid-cols-2 items-end gap-4">
          <SelectField
            label="Takes off"
            value={type}
            onChange={(e) => setType(e.target.value as CouponPayload["type"])}
          >
            <option value="PERCENT">A percentage</option>
            <option value="FIXED">An amount</option>
          </SelectField>
          <Field
            label={type === "PERCENT" ? "Percent" : "Amount"}
            name="value"
            {...money}
            min="0.01"
            max={type === "PERCENT" ? "100" : undefined}
            defaultValue={coupon?.value}
            required
          />
          {type === "PERCENT" && (
            <Field
              label="Highest discount"
              name="maxDiscount"
              {...money}
              min="0.01"
              placeholder="No limit"
              defaultValue={coupon?.maxDiscount ?? ""}
            />
          )}
          <Field
            label="Smallest order"
            name="minSubtotal"
            {...money}
            min="0"
            placeholder="Any order"
            defaultValue={coupon?.minSubtotal || ""}
          />
        </div>
        <div className="grid grid-cols-2 items-end gap-4">
          <Field label="First day" name="startsAt" type="date" defaultValue={dayOf(coupon?.startsAt)} />
          <Field label="Last day" name="expiresAt" type="date" defaultValue={dayOf(coupon?.expiresAt)} />
          <Field
            label="Uses per customer"
            name="perCustomerLimit"
            {...whole}
            placeholder="No limit"
            defaultValue={coupon ? coupon.perCustomerLimit ?? "" : 1}
          />
          <Field
            label="Uses in all"
            name="usageLimit"
            {...whole}
            placeholder="No limit"
            defaultValue={coupon?.usageLimit ?? ""}
          />
        </div>
        <CheckField label="Customers can use it" name="isActive" defaultChecked={coupon?.isActive ?? true} />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy} className="w-full">
          Save
        </Button>
      </form>
    </Modal>
  );
}
