import type { Metadata } from "next";

import { StoreView } from "@/components/admin/StoreView";

export const metadata: Metadata = { title: "Store details" };

export default function AdminStorePage() {
  return <StoreView />;
}
