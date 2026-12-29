import type { Metadata } from "next";

import { SignedIn } from "@/components/SignedIn";
import { PageTitle } from "@/components/ui";
import { WishlistView } from "@/components/WishlistView";

export const metadata: Metadata = { title: "Wishlist" };

export default function WishlistPage() {
  return (
    <>
      <PageTitle>Wishlist</PageTitle>
      <SignedIn reason="Sign in to see the items you saved.">
        <WishlistView />
      </SignedIn>
    </>
  );
}
