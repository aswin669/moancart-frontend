import type { Metadata } from "next";

import { BannersView } from "@/components/admin/BannersView";

export const metadata: Metadata = { title: "Banners" };

export default function AdminBannersPage() {
  return <BannersView />;
}
