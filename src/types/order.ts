export interface CustomerUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
}

export interface CustomerSession {
  accessToken: string;
  refreshToken: string;
  user: CustomerUser;
}

export interface CartItem {
  id: string;
  productId: string;
  size: string | null;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  availableStock: number;
  inStock: boolean;
  product: {
    name: string;
    slug: string;
    image: string;
    oldPrice: number | null;
  };
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  /** `problem` says why the code takes nothing off at the moment. */
  coupon: { code: string; problem: string | null } | null;
  discount: number;
  shippingFee: number;
  total: number;
}

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface ShippingAddress {
  name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: "COD";
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shippingFee: number;
  total: number;
  address: ShippingAddress;
  items: Array<{
    id: string;
    productId: string | null;
    name: string;
    slug: string;
    image: string;
    size: string | null;
    unitPrice: number;
    qty: number;
  }>;
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  body: string;
  link: string | null;
  createdAt: string;
}
