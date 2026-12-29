"use client";

import type { FormEvent } from "react";

import { AdminTitle, useAction, useToast } from "@/components/admin/parts";
import { Button, Field, FormError, Panel } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";

export function PasswordView() {
  const { busy, error, run } = useAction();
  const toast = useToast();

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const element = e.currentTarget;
    const form = new FormData(element);
    const text = (name: string) => String(form.get(name) ?? "");
    const changed = await run(async () => {
      if (text("newPassword") !== text("repeat")) throw new Error("The two new passwords are not the same");
      await adminApi.changePassword({
        currentPassword: text("currentPassword"),
        newPassword: text("newPassword"),
      });
    });
    if (!changed) return;
    element.reset();
    toast("Password changed");
  };

  return (
    <>
      <AdminTitle title="Password" />
      <Panel className="max-w-md">
        <p className="mb-4 text-sm font-medium text-muted">Changing it signs you out on every other device.</p>
        <form onSubmit={submit} className="space-y-4">
          <Field
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
          />
          <Field
            label="New password (at least 8 characters)"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          <Field
            label="New password again"
            name="repeat"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
          {error && <FormError>{error}</FormError>}
          <Button type="submit" disabled={busy}>
            Change password
          </Button>
        </form>
      </Panel>
    </>
  );
}
