import { connection } from "next/server";
import type { ReactNode } from "react";

import { EmptyState, PageTitle, Panel } from "@/components/ui";
import { getStore } from "@/lib/publicApi";
import type { PublicStore } from "@/types/store";

/** A page written with the store's details; `children` gets them. */
export async function PolicyPage({
  title,
  children,
}: {
  title: string;
  children: (store: PublicStore) => ReactNode;
}) {
  await connection();
  const store = await getStore();
  return (
    <div className="mx-auto max-w-3xl">
      <PageTitle>{title}</PageTitle>
      {store ? (
        <Panel className="space-y-7 font-medium lining-nums leading-relaxed md:p-9">{children(store)}</Panel>
      ) : (
        <EmptyState title="This page is not ready yet">Please come back soon.</EmptyState>
      )}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
      <h2 className="text-lg font-bold">{title}</h2>
      {children}
    </section>
  );
}

const LINK = "break-words font-semibold text-link underline underline-offset-4 hover:text-brand";

export function ContactLines({ store }: { store: PublicStore }) {
  return (
    <address className="not-italic">
      <strong>{store.businessName}</strong>
      <span className="block whitespace-pre-line">{store.address}</span>
      <span className="block">
        Phone:{" "}
        <a href={`tel:${store.phone.replace(/[^\d+]/g, "")}`} className={LINK}>
          {store.phone}
        </a>
      </span>
      <span className="block">
        Email:{" "}
        <a href={`mailto:${store.email}`} className={LINK}>
          {store.email}
        </a>
      </span>
    </address>
  );
}
