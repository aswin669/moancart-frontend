import type { Metadata } from "next";

import { ResetPasswordForm } from "@/components/PasswordForms";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <>
      <PageTitle>Choose a new password</PageTitle>
      <ResetPasswordForm />
    </>
  );
}
