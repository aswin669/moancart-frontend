import type { Metadata } from "next";

import { ContactLines, PolicyPage, Section } from "@/components/PolicyPage";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Delivery" };

export default function ShippingPolicyPage() {
  return (
    <PolicyPage title="Delivery">
      {(store) => (
        <>
          <Section title="Delivery charge">
            {store.shippingFee === 0 || store.freeShippingMin === 0 ? (
              <p>Delivery is free.</p>
            ) : (
              <p>
                Delivery costs {formatMoney(store.shippingFee)}. It is free for orders of{" "}
                {formatMoney(store.freeShippingMin)} or more. You see the charge in the cart before you order.
              </p>
            )}
          </Section>
          <Section title="How long it takes">
            {store.deliveryTime && <p>Orders usually arrive within {store.deliveryTime} after we confirm them.</p>}
            <p>
              Holidays, bad weather or a remote address can make it take longer. Items of one order may arrive in
              separate parcels.
            </p>
          </Section>
          <Section title="Following your order">
            <p>
              We tell you by email and on the order page when your order is confirmed, shipped and delivered. When the
              courier gives us a tracking number, you find it on the order page.
            </p>
          </Section>
          <Section title="When the parcel arrives">
            <p>
              You pay the courier in cash. Please make sure the address and phone number are right: if the courier
              cannot reach you, the parcel comes back to us and the order is cancelled.
            </p>
          </Section>
          <Section title="Questions">
            <ContactLines store={store} />
          </Section>
        </>
      )}
    </PolicyPage>
  );
}
