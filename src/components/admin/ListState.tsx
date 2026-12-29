import type { ReactNode } from "react";

import { Button, EmptyState, Loading } from "@/components/ui";

/** The error, the placeholder, the "nothing here" note, or the list itself. */
export function ListState({
  items,
  error,
  onRetry,
  empty,
  children,
}: {
  items: unknown[] | null;
  error: string | null;
  onRetry: () => void;
  empty: string;
  children: ReactNode;
}) {
  if (error) {
    return (
      <EmptyState title="This list could not be loaded" action={<Button onClick={onRetry}>Try again</Button>}>
        {error}
      </EmptyState>
    );
  }
  if (!items) return <Loading />;
  if (items.length === 0) return <EmptyState title={empty} />;
  return children;
}
