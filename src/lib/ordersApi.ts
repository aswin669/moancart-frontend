import { customerRequest } from "@/lib/customerHttp";
import type { CustomerUser, Notification, Order, OrderDetail, ReturnPayload, ShippingAddress } from "@/types/order";

export async function placeOrder(payload: {
  address: ShippingAddress;
  expectedTotal: number;
}): Promise<Order> {
  return customerRequest<Order>("/api/orders", {
    method: "POST",
    body: JSON.stringify({ ...payload, paymentMethod: "COD" }),
  });
}

export async function getOrders(): Promise<Order[]> {
  return customerRequest<Order[]>("/api/orders");
}

export async function getOrder(orderNumber: string): Promise<OrderDetail> {
  return customerRequest<OrderDetail>(`/api/orders/${encodeURIComponent(orderNumber)}`);
}

export async function cancelOrder(orderNumber: string): Promise<OrderDetail> {
  return customerRequest<OrderDetail>(
    `/api/orders/${encodeURIComponent(orderNumber)}/cancel`,
    { method: "POST" }
  );
}

export async function requestReturn(orderNumber: string, payload: ReturnPayload): Promise<OrderDetail> {
  return customerRequest<OrderDetail>(`/api/orders/${encodeURIComponent(orderNumber)}/returns`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getNotifications(): Promise<Notification[]> {
  return customerRequest<Notification[]>("/api/notifications");
}

export async function updateProfile(payload: {
  name: string;
  phone: string;
}): Promise<CustomerUser> {
  return customerRequest<CustomerUser>("/api/auth/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
