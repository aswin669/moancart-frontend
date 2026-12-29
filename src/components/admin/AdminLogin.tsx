"use client";

import type { FormEvent } from "react";

import { useAction } from "@/components/admin/parts";
import { PasswordField } from "@/components/PasswordField";
import { Button, Field, FormError, Panel } from "@/components/ui";
import { loginAdmin } from "@/lib/adminAuth";
import { SITE_NAME } from "@/lib/site";

export function AdminLogin() {
  const { busy, error, run } = useAction();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    void run(() =>
      loginAdmin({ email: String(form.get("email")).trim(), password: String(form.get("password")) })
    );
  };

  return (
    <main className="grid min-h-dvh place-items-center p-5">
      <Panel className="w-full max-w-md p-6 md:p-8">
        <p className="text-sm font-extrabold tracking-wide text-brand">{SITE_NAME}</p>
        <h1 className="mb-6 text-2xl font-bold">Admin sign in</h1>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email" name="email" type="email" autoComplete="username" required />
          <PasswordField label="Password" name="password" autoComplete="current-password" required />
          {error && <FormError>{error}</FormError>}
          <Button type="submit" disabled={busy} className="w-full">
            Sign in
          </Button>
        </form>
      </Panel>
    </main>
  );
}
