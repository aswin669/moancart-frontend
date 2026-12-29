import type { Metadata } from "next";

import { ContactLines, PolicyPage, Section } from "@/components/PolicyPage";

export const metadata: Metadata = { title: "Contact us" };

export default function ContactPage() {
  return (
    <PolicyPage title="Contact us">
      {(store) => (
        <>
          <Section title="Write or call">
            <ContactLines store={store} />
            {store.supportHours && <p>We answer {store.supportHours}.</p>}
            <p>Is it about an order? Please have the order number ready, such as MC-ABCD2345.</p>
          </Section>
          {store.grievanceOfficer && (
            <Section title="Complaints">
              <p>
                If we could not solve your problem, write to our grievance officer, {store.grievanceOfficer}, at the
                address above.
              </p>
            </Section>
          )}
        </>
      )}
    </PolicyPage>
  );
}
