import type { Metadata } from "next";

import { ProfitView } from "@/components/admin/ProfitView";

export const metadata: Metadata = { title: "Profit" };

export default function AdminProfitPage() {
  return <ProfitView />;
}
