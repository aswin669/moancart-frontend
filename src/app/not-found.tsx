import Link from "next/link";

import { buttonClass, EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="py-10">
      <EmptyState
        title="Page not found"
        action={
          <Link href="/shop" className={buttonClass()}>
            Browse products
          </Link>
        }
      >
        It may have been moved, or the product is no longer sold.
      </EmptyState>
    </div>
  );
}
