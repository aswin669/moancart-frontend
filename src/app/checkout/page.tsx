import type { Metadata } from "next";

import { CheckoutForm } from "@/components/CheckoutForm";
import { SignedIn } from "@/components/SignedIn";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <>
      <PageTitle>Checkout</PageTitle>
      <SignedIn reason="Sign in or create an account to place your order. Your cart is kept.">
        <CheckoutForm />
      </SignedIn>
    </>
  );
}
