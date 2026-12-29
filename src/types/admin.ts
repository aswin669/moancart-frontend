import type { Banner, Category, Product } from "@/types/catalog";
import type { Order, OrderStatus } from "@/types/order";

export type AdminRole = "OWNER" | "MANAGER" | "ORDERS" | "CATALOG";

type PermissionArea = "dashboard" | "orders" | "customers" | "catalog" | "marketing" | "team" | "activity";
export type Permission = `${PermissionArea}.${"read" | "write"}`;

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  permissions: Permission[];
}

export interface TeamMember {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  createdAt: string;
}

export interface ActivityChange {
  field: string;
  from: string;
  to: string;
}

export interface AdminActivity {
  id: string;
  adminUserId: string | null;
  adminName: string;
  adminEmail: string;
  /** "<area>.<verb>", e.g. products.update */
  action: string;
  targetId: string | null;
  target: string;
  changes: ActivityChange[];
  ip: string | null;
  createdAt: string;
}

export type ProductStatus = "Active" | "Draft" | "Archived";

export interface AdminProduct extends Product {
  status: ProductStatus;
  isDeal: boolean;
  isFeatured: boolean;
}

export interface ProductPayload {
  categoryId: string;
  name: string;
  sku?: string;
  description: string;
  price: number;
  oldPrice: number | null;
  stock?: number;
  /** The stock the form was opened with; refused when it has changed since. */
  expectedStock?: number;
  status: ProductStatus;
  isDeal: boolean;
  isFeatured: boolean;
  image: string;
  gallery: string[];
  video: string | null;
  specs: Record<string, string>;
  sizes: string[];
}

export interface AdminCategory extends Category {
  status: "Active" | "Inactive";
}

export type CategoryPayload = Omit<AdminCategory, "id" | "slug" | "productCount">;

export interface AdminBanner extends Banner {
  isActive: boolean;
  sortOrder: number;
}

export type BannerPayload = Omit<AdminBanner, "id">;

export interface AdminOrder extends Order {
  customer: { id: string; name: string; email: string };
  nextStatuses: OrderStatus[];
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: "ACTIVE" | "BLOCKED";
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface DailySales {
  /** YYYY-MM-DD */
  date: string;
  orders: number;
  sales: number;
}

export interface DashboardData {
  today: { orders: number; sales: number };
  last30Days: { orders: number; sales: number };
  pendingOrders: number;
  customers: number;
  daily: DailySales[];
  lowStock: Array<{ id: string; name: string; image: string; stock: number }>;
  recentOrders: AdminOrder[];
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
