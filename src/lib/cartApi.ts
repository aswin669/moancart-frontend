import { customerRequest } from "@/lib/customerHttp";
import type { Cart } from "@/types/order";

const GUEST_CART_ID_KEY = "moancart_guest_cart_id";

function randomId(): string {
  // randomUUID exists only on https and localhost, not on a phone using the LAN address.
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}

function getGuestCartId(): string {
  let id = window.localStorage.getItem(GUEST_CART_ID_KEY);
  if (!id) {
    id = `guest-${randomId()}`;
    window.localStorage.setItem(GUEST_CART_ID_KEY, id);
  }
  return id;
}

function cartRequest(path: string, method: string, body?: object): Promise<Cart> {
  return customerRequest<Cart>(`/api/cart${path}`, {
    method,
    headers: { "x-cart-id": getGuestCartId() },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

export async function getCart(): Promise<Cart> {
  return cartRequest("", "GET");
}

export async function addCartItem(payload: {
  productId: string;
  size?: string | null;
  qty: number;
}): Promise<Cart> {
  return cartRequest("/items", "POST", payload);
}

export async function updateCartItemQty(itemId: string, qty: number): Promise<Cart> {
  return cartRequest(`/items/${encodeURIComponent(itemId)}`, "PATCH", { qty });
}

export async function removeCartItem(itemId: string): Promise<Cart> {
  return cartRequest(`/items/${encodeURIComponent(itemId)}`, "DELETE");
}

export async function applyCoupon(code: string): Promise<Cart> {
  return cartRequest("/coupon", "POST", { code });
}

export async function removeCoupon(): Promise<Cart> {
  return cartRequest("/coupon", "DELETE");
}

/** Moves the visitor's cart into the signed-in customer's. */
export async function mergeCart(): Promise<Cart> {
  return cartRequest("/merge", "POST");
}
