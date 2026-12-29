"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

import { PasswordField } from "@/components/PasswordField";
import { Button, buttonClass, Field, FormError, Loading, Panel } from "@/components/ui";
import { requestPasswordReset, resetPassword } from "@/lib/customerAuth";
import { errorMessage } from "@/lib/utils";

function useSubmit(work: (form: FormData) => Promise<void>) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    try {
      await work(form);
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return { busy, done, error, submit };
}

function Notice({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <Panel className="mx-auto max-w-md space-y-4 p-6 text-center md:p-8">
      <p role="status" className="text-lg font-bold">
        {title}
      </p>
      <p className="text-sm font-medium text-muted">{text}</p>
      {children}
    </Panel>
  );
}

export function ForgotPasswordForm() {
  const { busy, done, error, submit } = useSubmit((form) =>
    requestPasswordReset(String(form.get("email")).trim())
  );
  if (done) {
    return (
      <Notice
        title="Check your email"
        text="If there is an account with this address, a link to choose a new password is on its way. It works for one hour. Look in your spam folder too."
      >
        <Link href="/profile" className={buttonClass("outline")}>
          Back to sign in
        </Link>
      </Notice>
    );
  }
  return (
    <Panel className="mx-auto max-w-md p-6 md:p-8">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm font-medium text-muted">
          Enter the email of your account and we will send you a link to choose a new password.
        </p>
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy} className="w-full">
          Send link
        </Button>
      </form>
    </Panel>
  );
}

export function ResetPasswordForm() {
  // The token is after the # in the address, which only the browser can read.
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => setToken(window.location.hash.slice(1)), []);

  const { busy, done, error, submit } = useSubmit(async (form) => {
    const password = String(form.get("password"));
    if (password !== form.get("repeat")) throw new Error("The two passwords are not the same");
    await resetPassword(token ?? "", password);
  });

  if (token === null) return <Loading />;
  if (done) {
    return (
      <Notice title="Your password is changed" text="Sign in with your new password.">
        <Link href="/profile" className={buttonClass()}>
          Sign in
        </Link>
      </Notice>
    );
  }
  if (!token) {
    return (
      <Notice title="This link is not complete" text="Open the link from the email again, or ask for a new one.">
        <Link href="/forgot-password" className={buttonClass()}>
          Ask for a new link
        </Link>
      </Notice>
    );
  }
  return (
    <Panel className="mx-auto max-w-md p-6 md:p-8">
      <form onSubmit={submit} className="space-y-4">
        <PasswordField
          label="New password (at least 8 characters)"
          name="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <PasswordField
          label="New password again"
          name="repeat"
          autoComplete="new-password"
          minLength={8}
          required
        />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy} className="w-full">
          Save new password
        </Button>
        {error && (
          <Link
            href="/forgot-password"
            className="block text-center text-sm font-semibold text-link underline underline-offset-4 hover:text-brand"
          >
            Ask for a new link
          </Link>
        )}
      </form>
    </Panel>
  );
}
