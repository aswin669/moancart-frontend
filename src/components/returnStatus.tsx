import { cn } from "@/lib/utils";
import type { ReturnReason, ReturnStatus } from "@/types/order";

export const RETURN_STATUS: Record<ReturnStatus, { label: string; className: string }> = {
  REQUESTED: { label: "Return requested", className: "bg-amber-100 text-amber-900" },
  APPROVED: { label: "Return accepted", className: "bg-sky text-brand" },
  REJECTED: { label: "Return not accepted", className: "bg-danger/10 text-danger" },
  COMPLETED: { label: "Returned", className: "bg-emerald-100 text-emerald-900" },
};

export const RETURN_REASONS: Record<ReturnReason, string> = {
  DAMAGED: "It arrived damaged or does not work",
  WRONG_ITEM: "I received the wrong item",
  SIZE: "The size does not fit",
  NOT_AS_DESCRIBED: "It is not as described",
  OTHER: "Another reason",
};

export function ReturnStatusBadge({ status }: { status: ReturnStatus }) {
  const { label, className } = RETURN_STATUS[status];
  return (
    <span className={cn("inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold", className)}>
      {label}
    </span>
  );
}
