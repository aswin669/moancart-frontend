import type { Metadata } from "next";

import { ProductEditor } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Add product" };

export default function AdminNewProductPage() {
  return <ProductEditor />;
}
