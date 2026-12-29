import type { Metadata } from "next";

import { ContactLines, PolicyPage, Section } from "@/components/PolicyPage";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy">
      {(store) => (
        <>
          <Section title="What we keep">
            <ul>
              <li>Your name, email address, phone number and password. The password is stored so that nobody can read it.</li>
              <li>Your orders, with the delivery address, and any returns, with the UPI ID you give us for a refund.</li>
              <li>Your cart, wishlist and reviews.</li>
            </ul>
          </Section>
          <Section title="What we use it for">
            <p>
              We use it to deliver your orders, handle returns and refunds, answer you, and tell you how your order is
              going. We do not sell it, and we do not use it for advertising by others.
            </p>
          </Section>
          <Section title="Who else sees it">
            <ul>
              <li>
                The sellers, warehouses and couriers who pack and deliver your order get your name, address and phone
                number.
              </li>
              <li>Companies that run our website, database and email store the data for us.</li>
              <li>Authorities, when the law requires it.</li>
              <li>Other visitors see your reviews with your first name and the first letter of your last name.</li>
            </ul>
          </Section>
          <Section title="On your device">
            <p>
              Your browser remembers that you are signed in and what is in your cart. Clearing the browser&apos;s data
              removes this. We do not use advertising cookies.
            </p>
          </Section>
          <Section title="Your choices">
            <p>
              You can change your name and phone number in your profile. Write to us to get a copy of your data, correct
              it or have your account deleted. We keep records of orders for as long as tax law requires.
            </p>
            <ContactLines store={store} />
            {store.grievanceOfficer && <p>Grievance officer: {store.grievanceOfficer}</p>}
          </Section>
        </>
      )}
    </PolicyPage>
  );
}
