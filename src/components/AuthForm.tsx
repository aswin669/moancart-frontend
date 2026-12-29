"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { PasswordField } from "@/components/PasswordField";
import { Button, Field, FormError, Panel } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { loginCustomer, registerCustomer } from "@/lib/customerAuth";
import { cn, errorMessage } from "@/lib/utils";

/** Sign in or create an account. The page it is on re-renders when done. */
export function AuthForm({ onDone }: { onDone?: () => void }) {
  const { finishSignIn } = useShop();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isNew = mode === "register";

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (name: string) => String(form.get(name) ?? "");
    setBusy(true);
    setError(null);
    try {
      const credentials = { email: get("email").trim(), password: get("password") };
      const user = isNew
        ? await registerCustomer({ ...credentials, name: get("name"), phone: get("phone") })
        : await loginCustomer(credentials);
      await finishSignIn(user);
      onDone?.();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Panel className="mx-auto max-w-md p-6 md:p-8">
      <div className="mb-6 grid grid-cols-2 rounded-xl bg-field p-1">
        {(["login", "register"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            onClick={() => {
              setMode(option);
              setError(null);
            }}
            className={cn("h-10 rounded-lg text-sm font-bold", mode === option ? "bg-white text-brand shadow-sm" : "text-muted")}
          >
            {option === "login" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        {isNew && <Field label="Name" name="name" autoComplete="name" required maxLength={120} />}
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        {isNew && <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />}
        <PasswordField
          label={isNew ? "Password (at least 8 characters)" : "Password"}
          name="password"
          autoComplete={isNew ? "new-password" : "current-password"}
          required
          minLength={isNew ? 8 : undefined}
        />
        {!isNew && (
          <Link
            href="/forgot-password"
            className="inline-block text-sm font-semibold text-link underline underline-offset-4 hover:text-brand"
          >
            Forgot your password?
          </Link>
        )}
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy} className="w-full">
          {isNew ? "Create account" : "Sign in"}
        </Button>
      </form>
    </Panel>
  );
}
