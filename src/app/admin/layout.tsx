import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: `Admin | ${SITE_TITLE}`, template: `%s | ${SITE_TITLE} admin` },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
