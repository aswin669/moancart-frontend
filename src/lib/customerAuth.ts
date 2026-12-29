import { ApiError, buildApiError, type ApiErrorPayload } from "@/lib/apiError";
import { API_BASE_URL } from "@/lib/site";
import type { CustomerSession, CustomerUser } from "@/types/order";

const CUSTOMER_TOKEN_KEY = "moancart_customer_token";
const CUSTOMER_USER_KEY = "moancart_customer_user";
const CUSTOMER_REFRESH_KEY = "moancart_customer_refresh";

/** Fired in this tab whenever the customer signs in, out, or is signed out. */
export const SESSION_EVENT = "moancart:session";

const announce = () => window.dispatchEvent(new Event(SESSION_EVENT));

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CUSTOMER_TOKEN_KEY);
}

function getCustomerRefreshToken(): string | null {
  return window.localStorage.getItem(CUSTOMER_REFRESH_KEY);
}

export function getCustomerUser(): CustomerUser | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(window.localStorage.getItem(CUSTOMER_USER_KEY) || "null");
  } catch {
    return null;
  }
}

export function setCustomerUser(user: CustomerUser): void {
  window.localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(user));
  announce();
}

function setCustomerSession(session: CustomerSession): void {
  window.localStorage.setItem(CUSTOMER_TOKEN_KEY, session.accessToken);
  window.localStorage.setItem(CUSTOMER_REFRESH_KEY, session.refreshToken);
}

function clearCustomerSession(): void {
  window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  window.localStorage.removeItem(CUSTOMER_USER_KEY);
  window.localStorage.removeItem(CUSTOMER_REFRESH_KEY);
  announce();
}

async function authRequest<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/api/auth${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => null)) as
    | ({ status: string; data?: T } & ApiErrorPayload)
    | null;
  if (!res.ok || !json || json.status !== "success") {
    throw buildApiError(res.status, json);
  }
  return json.data as T;
}

/**
 * Stores the tokens but does not announce the user yet: the caller first
 * moves the visitor's cart over, then calls `setCustomerUser`.
 */
export async function loginCustomer(params: {
  email: string;
  password: string;
}): Promise<CustomerUser> {
  const session = await authRequest<CustomerSession>("/login", params);
  setCustomerSession(session);
  return session.user;
}

export async function registerCustomer(params: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<CustomerUser> {
  const session = await authRequest<CustomerSession>("/register", params);
  setCustomerSession(session);
  return session.user;
}

/** Emails a link, when there is an account with this address. */
export async function requestPasswordReset(email: string): Promise<void> {
  await authRequest("/forgot-password", { email });
}

export async function resetPassword(token: string, password: string): Promise<void> {
  await authRequest("/reset-password", { token, password });
  // Every session of this customer has just ended, this browser's included.
  if (getCustomerToken()) clearCustomerSession();
}

export function logoutCustomer(): void {
  const refreshToken = getCustomerRefreshToken();
  clearCustomerSession();
  // Best-effort revocation; the endpoint is idempotent.
  if (refreshToken) void authRequest("/logout", { refreshToken }).catch(() => {});
}

let refreshInFlight: Promise<void> | null = null;

/**
 * Exchanges the refresh token for a new pair. Single-flight; when the token
 * is refused the session is cleared, but a network failure keeps it.
 */
export function refreshCustomerSession(): Promise<void> {
  refreshInFlight ??= doRefresh().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function doRefresh(): Promise<void> {
  const before = getCustomerRefreshToken();
  if (!navigator.locks) return exchange();
  // A refresh token works once. One tab at a time, so a second open tab
  // uses the new token instead of being signed out.
  return navigator.locks.request("moancart_refresh", async () => {
    const current = getCustomerRefreshToken();
    if (current && current !== before) return;
    return exchange();
  });
}

async function exchange(): Promise<void> {
  try {
    const refreshToken = getCustomerRefreshToken();
    if (!refreshToken) throw new ApiError("Please sign in again.", 401, "UNAUTHORIZED");
    const pair = await authRequest<{ accessToken: string; refreshToken: string }>(
      "/refresh",
      { refreshToken }
    );
    window.localStorage.setItem(CUSTOMER_TOKEN_KEY, pair.accessToken);
    window.localStorage.setItem(CUSTOMER_REFRESH_KEY, pair.refreshToken);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) clearCustomerSession();
    throw err;
  }
}
