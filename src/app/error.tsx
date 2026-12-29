"use client";

import { Button, EmptyState } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-10">
      <EmptyState title="This page could not be loaded" action={<Button onClick={reset}>Try again</Button>}>
        The store did not answer. Please try again in a moment.
      </EmptyState>
    </div>
  );
}
