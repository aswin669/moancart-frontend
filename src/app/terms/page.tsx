import type { Metadata } from "next";
import Link from "next/link";

import { ContactLines, PolicyPage, Section } from "@/components/PolicyPage";
import { SITE_TITLE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms" };

const LINK = "font-semibold text-link underline underline-offset-4 hover:text-brand";

export default function TermsPage() {
  return (
    <PolicyPage title="Terms">
      {(store) => (
        <>
          <Section title="Who we are">
            <p>
              {SITE_TITLE} is run by {store.businessName}. These terms apply when you use this website and order from it.
            </p>
          </Section>
          <Section title="Your account">
            <p>
              Give us correct details and keep your password to yourself. We may block accounts that are used for fraud
              or to disturb others.
            </p>
          </Section>
          <Section title="Orders">
            <ul>
              <li>Your order is accepted when we confirm it.</li>
              <li>
                We may cancel an order, for example when an item is no longer available, the price was clearly a mistake
                or we do not deliver to the address. We tell you, and you pay nothing.
              </li>
              <li>You can cancel on the order page until the order is shipped.</li>
              <li>Colours can look a little different on a screen than in reality.</li>
            </ul>
          </Section>
          <Section title="Prices and payment">
            <p>
              The price you see when you place the order is the price you pay, with the delivery charge shown in the cart.
              You pay in cash when the order is delivered. Coupons work only under the conditions they were given with.
            </p>
          </Section>
          <Section title="Delivery and returns">
            <p>
              See <Link href="/shipping-policy" className={LINK}>Delivery</Link> and{" "}
              <Link href="/returns-policy" className={LINK}>Returns and refunds</Link>. How we handle your data is under{" "}
              <Link href="/privacy-policy" className={LINK}>Privacy</Link>.
            </p>
          </Section>
          <Section title="Reviews">
            <p>Write only about products you have received. We may hide reviews that are insulting, false or advertising.</p>
          </Section>
          <Section title="The law">
            <p>The law of India applies. Nothing here takes away the rights that law gives you as a consumer.</p>
          </Section>
          <Section title="Contact">
            <ContactLines store={store} />
          </Section>
        </>
      )}
    </PolicyPage>
  );
}
