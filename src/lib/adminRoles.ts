import type { AdminRole } from "@/types/admin";

/** What each role may do is decided by the API (src/utils/permissions.ts there). */
export const ROLES: Record<AdminRole, { label: string; description: string }> = {
  OWNER: { label: "Owner", description: "Everything, including the team and the activity log" },
  MANAGER: { label: "Manager", description: "Everything except the team and the activity log" },
  ORDERS: { label: "Order staff", description: "Handles orders and returns, and can look up customers" },
  CATALOG: { label: "Product staff", description: "Products, categories, banners and messages" },
};

export const ROLE_LIST = Object.keys(ROLES) as AdminRole[];
