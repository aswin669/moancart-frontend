import type { Banner, Category, Product, ProductSize } from "@/types/catalog";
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
  /** Where the store buys it when it is ordered, and for how much. */
  supplierUrl: string | null;
  costPrice: number | null;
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
  expectedSizes?: ProductSize[];
  status: ProductStatus;
  isDeal: boolean;
  isFeatured: boolean;
  image: string;
  gallery: string[];
  video: string | null;
  specs: Record<string, string>;
  sizes?: ProductSize[];
  supplierUrl: string | null;
  costPrice: number | null;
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

export interface CouponPayload {
  code: string;
  type: "PERCENT" | "FIXED";
  value: number;
  maxDiscount: number | null;
  minSubtotal: number;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  perCustomerLimit: number | null;
  isActive: boolean;
}

export interface AdminCoupon extends CouponPayload {
  id: string;
  /** Orders placed with it, cancelled ones left out. */
  usedCount: number;
}

export interface AdminReview {
  id: string;
  rating: number;
  comment: string | null;
  isHidden: boolean;
  createdAt: string;
  customer: { id: string; name: string; email: string };
  product: { id: string; name: string; slug: string; image: string };
}

/** The order placed with the supplier for one item. */
export interface SupplierOrder {
  supplierOrderNumber: string | null;
  /** For one piece. */
  costPrice: number | null;
}

export type AdminOrderItem = Order["items"][number] & SupplierOrder & { supplierUrl: string | null };

export interface AdminOrder extends Order {
  items: AdminOrderItem[];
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
  lowStock: Array<{ id: string; name: string; image: string; stock: number; soldOutSizes: string[] }>;
  recentOrders: AdminOrder[];
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
