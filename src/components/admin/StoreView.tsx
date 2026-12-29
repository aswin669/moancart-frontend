"use client";

import type { FormEvent } from "react";

import { AdminTitle, useAction, useToast } from "@/components/admin/parts";
import { Button, EmptyState, Field, FormError, Loading, Panel, TextAreaField } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";

/** `settings` is null until they are saved for the first time. */
const loadStore = async () => ({ settings: await adminApi.store() });

const PAGES = [
  ["/contact", "Contact us"],
  ["/returns-policy", "Returns and refunds"],
  ["/shipping-policy", "Delivery"],
  ["/privacy-policy", "Privacy"],
  ["/terms", "Terms"],
];

export function StoreView() {
  const { data, setData, error, reload } = useLoad(loadStore);
  const action = useAction();
  const toast = useToast();

  if (error) {
    return (
      <EmptyState title="The store details could not be loaded" action={<Button onClick={reload}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!data) return <Loading />;
  const { settings } = data;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    void action.run(async () => {
      const saved = await adminApi.saveStore({
        businessName: text("businessName"),
        address: text("address"),
        phone: text("phone"),
        email: text("email"),
        supportHours: text("supportHours") || null,
        grievanceOfficer: text("grievanceOfficer") || null,
        deliveryTime: text("deliveryTime") || null,
        returnDays: Number(text("returnDays")),
        refundDays: Number(text("refundDays")),
      });
      setData({ settings: saved });
      toast("Saved. The shop shows it within a minute.");
    });
  };

  const days = { type: "number", inputMode: "numeric", step: "1", min: "1", max: "60", required: true } as const;
  return (
    <>
      <AdminTitle title="Store details" />
      {!settings && (
        <p className="mb-5 rounded-2xl bg-amber-100 px-5 py-4 text-sm font-semibold text-amber-900">
          Fill this in first. Until then the policy pages are empty and customers cannot ask for returns.
        </p>
      )}
      <form onSubmit={submit} className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Panel className="space-y-4">
            <h2 className="text-lg font-bold">Contact</h2>
            <Field
              label="Name of the business or owner"
              name="businessName"
              defaultValue={settings?.businessName}
              required
              maxLength={150}
            />
            <TextAreaField
              label="Address"
              name="address"
              rows={3}
              defaultValue={settings?.address}
              required
              maxLength={400}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone" name="phone" type="tel" defaultValue={settings?.phone} required maxLength={30} />
              <Field label="Email" name="email" type="email" defaultValue={settings?.email} required maxLength={200} />
              <Field
                label="When you answer (optional)"
                name="supportHours"
                placeholder="Monday to Saturday, 10 to 6"
                defaultValue={settings?.supportHours ?? ""}
                maxLength={100}
              />
              <Field
                label="Grievance officer (optional)"
                name="grievanceOfficer"
                placeholder="Name"
                defaultValue={settings?.grievanceOfficer ?? ""}
                maxLength={120}
              />
            </div>
          </Panel>
          <Panel className="space-y-4">
            <h2 className="text-lg font-bold">Delivery and returns</h2>
            <div className="grid items-end gap-4 sm:grid-cols-3">
              <Field label="Days to ask for a return" name="returnDays" {...days} defaultValue={settings?.returnDays} />
              <Field label="Days to pay a refund" name="refundDays" {...days} defaultValue={settings?.refundDays} />
              <Field
                label="Delivery time (optional)"
                name="deliveryTime"
                placeholder="5 to 8 days"
                defaultValue={settings?.deliveryTime ?? ""}
                maxLength={60}
              />
            </div>
            <p className="text-sm font-medium text-muted">
              For products from Meesho, do not give more return days than Meesho gives you.
            </p>
          </Panel>
          {action.error && <FormError>{action.error}</FormError>}
          <Button type="submit" disabled={action.busy} className="w-full sm:w-auto">
            Save
          </Button>
        </div>
        <Panel className="text-sm font-medium">
          <h2 className="text-lg font-bold">Pages in the shop</h2>
          <p className="mt-1 text-muted">These use what you fill in here. Read them before you open the shop.</p>
          <ul className="mt-3">
            {PAGES.map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener"
                  className="inline-block py-1.5 font-semibold text-link underline underline-offset-4 hover:text-brand"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </Panel>
      </form>
    </>
  );
}
