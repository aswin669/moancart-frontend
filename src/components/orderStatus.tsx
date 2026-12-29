import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

export const ORDER_STATUS: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: { label: "Placed", className: "bg-sky text-brand" },
  CONFIRMED: { label: "Confirmed", className: "bg-sky text-brand" },
  SHIPPED: { label: "Shipped", className: "bg-amber-100 text-amber-900" },
  DELIVERED: { label: "Delivered", className: "bg-emerald-100 text-emerald-900" },
  CANCELLED: { label: "Cancelled", className: "bg-danger/10 text-danger" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = ORDER_STATUS[status];
  return <span className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-bold", className)}>{label}</span>;
}
