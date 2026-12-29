import { setAdminTokens } from "@/lib/adminAuth";
import { adminFetch, adminRequest } from "@/lib/adminHttp";
import type {
  AdminBanner,
  AdminCategory,
  AdminCoupon,
  AdminCustomer,
  AdminOrder,
  AdminProduct,
  AdminReturn,
  AdminReview,
  AdminRole,
  AdminUser,
  BannerPayload,
  CategoryPayload,
  CouponPayload,
  DashboardData,
  MonthlyProfit,
  ProductPayload,
  ReturnDecision,
  SupplierOrder,
  TeamMember,
} from "@/types/admin";
import type { Notification, OrderStatus, Tracking } from "@/types/order";
import type { StoreSettings } from "@/types/store";

const orderPath = (orderNumber: string) => `/orders/${encodeURIComponent(orderNumber)}`;

export const adminApi = {
  me: () => adminRequest<AdminUser>("/auth/me"),

  team: () => adminRequest<TeamMember[]>("/team"),
  createMember: (body: { name: string; email: string; role: AdminRole }) =>
    adminRequest<{ member: TeamMember; password: string }>("/team", "POST", body),
  updateMember: (id: string, body: { name: string; role: AdminRole; isActive: boolean }) =>
    adminRequest<TeamMember>(`/team/${id}`, "PATCH", body),
  resetMemberPassword: (id: string) =>
    adminRequest<{ password: string }>(`/team/${id}/reset-password`, "POST"),

  dashboard: () => adminRequest<DashboardData>("/dashboard"),
  profit: (months: string) => adminRequest<MonthlyProfit[]>(`/reports/profit?months=${months}`),

  store: () => adminRequest<StoreSettings | null>("/store"),
  saveStore: (body: StoreSettings) => adminRequest<StoreSettings>("/store", "PATCH", body),

  decideReturn: (id: string, body: ReturnDecision) => adminRequest<AdminReturn>(`/returns/${id}`, "PATCH", body),

  product: (id: string) => adminRequest<AdminProduct>(`/products/${id}`),
  createProduct: (body: ProductPayload) => adminRequest<AdminProduct>("/products", "POST", body),
  updateProduct: (id: string, body: ProductPayload) =>
    adminRequest<AdminProduct>(`/products/${id}`, "PATCH", body),
  deleteProduct: (id: string) => adminRequest(`/products/${id}`, "DELETE"),

  categories: () => adminRequest<AdminCategory[]>("/categories"),
  createCategory: (body: CategoryPayload) => adminRequest("/categories", "POST", body),
  updateCategory: (id: string, body: CategoryPayload) =>
    adminRequest(`/categories/${id}`, "PATCH", body),
  deleteCategory: (id: string) => adminRequest(`/categories/${id}`, "DELETE"),

  banners: () => adminRequest<AdminBanner[]>("/banners"),
  createBanner: (body: BannerPayload) => adminRequest("/banners", "POST", body),
  updateBanner: (id: string, body: BannerPayload) => adminRequest(`/banners/${id}`, "PATCH", body),
  deleteBanner: (id: string) => adminRequest(`/banners/${id}`, "DELETE"),

  coupons: () => adminRequest<AdminCoupon[]>("/coupons"),
  createCoupon: (body: CouponPayload) => adminRequest("/coupons", "POST", body),
  updateCoupon: (id: string, body: CouponPayload) => adminRequest(`/coupons/${id}`, "PATCH", body),
  deleteCoupon: (id: string) => adminRequest(`/coupons/${id}`, "DELETE"),

  setReviewHidden: (id: string, isHidden: boolean) =>
    adminRequest<AdminReview>(`/reviews/${id}`, "PATCH", { isHidden }),

  order: (orderNumber: string) => adminRequest<AdminOrder>(orderPath(orderNumber)),
  changeOrderStatus: (orderNumber: string, status: OrderStatus) =>
    adminRequest<AdminOrder>(`${orderPath(orderNumber)}/status`, "PATCH", { status }),
  setTracking: (orderNumber: string, body: Tracking) =>
    adminRequest<AdminOrder>(`${orderPath(orderNumber)}/tracking`, "PATCH", body),
  setSupplierOrder: (orderNumber: string, itemId: string, body: SupplierOrder) =>
    adminRequest<AdminOrder>(`${orderPath(orderNumber)}/items/${itemId}/supplier`, "PATCH", body),

  changeCustomerStatus: (id: string, status: AdminCustomer["status"]) =>
    adminRequest<AdminCustomer>(`/customers/${id}/status`, "PATCH", { status }),

  notifications: () => adminRequest<Notification[]>("/notifications"),
  createNotification: (body: { title: string; body: string; link: string }) =>
    adminRequest("/notifications", "POST", body),
  deleteNotification: (id: string) => adminRequest(`/notifications/${id}`, "DELETE"),

  /** Signs out every other device; this one goes on with the new tokens. */
  changePassword: async (body: { currentPassword: string; newPassword: string }) => {
    setAdminTokens(
      await adminRequest<{ accessToken: string; refreshToken: string }>(
        "/auth/change-password",
        "POST",
        body
      )
    );
  },

  /** Returns the address of the saved picture. */
  uploadImage: async (file: File): Promise<string> => {
    return upload("/upload", await shrink(file));
  },

  uploadVideo: async (file: File): Promise<string> => {
    if (file.size > MAX_VIDEO_BYTES) throw new Error("This video is larger than 50 MB");
    await assertPlayable(file);
    return upload("/upload/video", file);
  },
};

async function upload(path: string, file: Blob): Promise<string> {
  const form = new FormData();
  form.append("file", file, "file");
  return (await adminFetch<{ url: string }>(path, { method: "POST", body: form })).data.url;
}

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

/** Some phones save videos in a format (HEVC) that many browsers cannot show. */
function assertPlayable(file: File): Promise<void> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  return new Promise<void>((resolve, reject) => {
    const refuse = () =>
      reject(new Error("This video cannot be played in a browser. Save it as MP4 (H.264) and try again."));
    // A width of 0 means only the sound can be played.
    video.onloadedmetadata = () => (video.videoWidth > 0 ? resolve() : refuse());
    video.onerror = refuse;
    video.preload = "metadata";
    video.src = url;
  }).finally(() => URL.revokeObjectURL(url));
}

const MAX_SIDE = 1600;

/** Photos straight from a phone are far larger than the shop ever shows them. */
async function shrink(file: File): Promise<Blob> {
  if (file.size < 300_000) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", 0.85));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    // Not a picture this browser can read; the API says so.
    return file;
  }
}
