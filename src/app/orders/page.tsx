import type { Metadata } from "next";

import { OrderList } from "@/components/OrderList";
import { SignedIn } from "@/components/SignedIn";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "My orders" };

export default function OrdersPage() {
  return (
    <>
      <PageTitle>My orders</PageTitle>
      <SignedIn reason="Sign in to see your orders.">
        <OrderList />
      </SignedIn>
    </>
  );
}
