import type { Metadata } from "next";
import Link from "next/link";

import { ContactLines, PolicyPage, Section } from "@/components/PolicyPage";
import { plural } from "@/lib/utils";

export const metadata: Metadata = { title: "Returns and refunds" };

export default function ReturnsPolicyPage() {
  return (
    <PolicyPage title="Returns and refunds">
      {(store) => (
        <>
          <Section title="When you can return something">
            <p>
              You can ask for a return within {plural(store.returnDays, "day")} after delivery. The item must be unused
              and come back with its tags and packaging, unless it arrived damaged, faulty or was the wrong one.
            </p>
          </Section>
          <Section title="How to ask">
            <p>
              Open the order under <Link href="/orders" className="font-semibold text-link underline underline-offset-4">My orders</Link> and choose Return next to the item. Tell us the reason. We may ask you for a
              picture of the item.
            </p>
            <p>We answer on the order page and by email. When we accept the return, we tell you how to send it back.</p>
          </Section>
          <Section title="Your refund">
            <p>
              Once we have the item back and have checked it, we pay the refund within {plural(store.refundDays, "day")}.
              Orders are paid in cash, so we send it to the UPI ID you give us or to your bank account.
            </p>
            <ul>
              <li>You get back what you paid for the item, after any coupon.</li>
              <li>
                The delivery charge is also returned when the item was damaged, faulty or the wrong one, and you return
                the whole order.
              </li>
              <li>We never ask for a PIN, a password or an OTP.</li>
            </ul>
          </Section>
          <Section title="Cancelling an order">
            <p>
              You can cancel on the order page until the order is shipped. Nothing has been paid by then, so there is
              nothing to refund.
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
