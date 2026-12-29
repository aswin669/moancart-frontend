import type { Metadata } from "next";

import { OrderDetail } from "@/components/OrderDetail";
import { SignedIn } from "@/components/SignedIn";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const { orderNumber } = await params;
  const { placed } = await searchParams;
  return (
    <div className="pt-6 md:pt-10">
      <SignedIn reason="Sign in to see this order.">
        <OrderDetail orderNumber={orderNumber} justPlaced={placed === "1"} />
      </SignedIn>
    </div>
  );
}
