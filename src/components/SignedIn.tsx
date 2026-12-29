"use client";

import type { ReactNode } from "react";

import { AuthForm } from "@/components/AuthForm";
import { Loading } from "@/components/ui";
import { useShop } from "@/context/ShopContext";

/** Shows its content to signed-in customers, and the sign-in form to others. */
export function SignedIn({ reason, children }: { reason: string; children: ReactNode }) {
  const { ready, user } = useShop();
  if (!ready) return <Loading />;
  if (user) return <>{children}</>;
  return (
    <>
      <p className="mb-5 text-center font-medium text-muted">{reason}</p>
      <AuthForm />
    </>
  );
}
