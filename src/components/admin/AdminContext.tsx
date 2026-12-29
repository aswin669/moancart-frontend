"use client";

import { createContext, useContext } from "react";

import type { AdminUser, Permission } from "@/types/admin";

export const AdminContext = createContext<AdminUser | null>(null);

/** The signed-in admin. Only for pages inside AdminShell. */
export function useAdmin() {
  const user = useContext(AdminContext);
  return {
    user,
    can: (permission: Permission) => user?.permissions.includes(permission) ?? false,
  };
}
