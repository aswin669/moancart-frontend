import type { Metadata } from "next";

import { ForgotPasswordForm } from "@/components/PasswordForms";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Forgot your password?", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <>
      <PageTitle>Forgot your password?</PageTitle>
      <ForgotPasswordForm />
    </>
  );
}
