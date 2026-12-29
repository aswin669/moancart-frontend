import type { Metadata } from "next";

import { OrderView } from "@/components/admin/OrderView";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return <OrderView key={orderNumber} orderNumber={orderNumber} />;
}
