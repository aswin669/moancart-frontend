import type { Metadata } from "next";

import { ReturnsView } from "@/components/admin/ReturnsView";

export const metadata: Metadata = { title: "Returns" };

export default function AdminReturnsPage() {
  return <ReturnsView />;
}
