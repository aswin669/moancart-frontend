"use client";

import type { FormEvent } from "react";

import { useAction, useToast } from "@/components/admin/parts";
import { Button, Field, FormError, Panel } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import type { AdminOrder } from "@/types/admin";

export function TrackingPanel({ order, onChange }: { order: AdminOrder; onChange: (order: AdminOrder) => void }) {
  const { busy, error, run } = useAction();
  const toast = useToast();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const textOrNull = (name: string) => String(form.get(name) ?? "").trim() || null;
    void run(async () => {
      onChange(
        await adminApi.setTracking(order.orderNumber, {
          courier: textOrNull("courier"),
          trackingNumber: textOrNull("trackingNumber"),
          trackingUrl: textOrNull("trackingUrl"),
        })
      );
      toast("Tracking saved");
    });
  };

  return (
    <Panel>
      <h2 className="font-bold">Tracking</h2>
      <p className="mt-1 text-sm font-medium text-muted">
        The customer sees this. Use the courier&apos;s own link, not a Meesho link.
      </p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        <Field label="Courier" name="courier" defaultValue={order.courier ?? ""} maxLength={60} />
        <Field
          label="Tracking number"
          name="trackingNumber"
          defaultValue={order.trackingNumber ?? ""}
          maxLength={60}
          autoComplete="off"
        />
        <Field
          label="Tracking link"
          name="trackingUrl"
          type="url"
          placeholder="https://"
          defaultValue={order.trackingUrl ?? ""}
          maxLength={1000}
        />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" variant="outline" disabled={busy} className="w-full">
          Save tracking
        </Button>
      </form>
    </Panel>
  );
}
