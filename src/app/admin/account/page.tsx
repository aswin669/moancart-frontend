import type { Metadata } from "next";

import { PasswordView } from "@/components/admin/PasswordView";

export const metadata: Metadata = { title: "Password" };

export default function AdminPasswordPage() {
  return <PasswordView />;
}
