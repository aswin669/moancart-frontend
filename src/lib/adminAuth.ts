import { ApiError, buildApiError, type ApiErrorPayload } from "@/lib/apiError";
import { API_BASE_URL } from "@/lib/site";
import type { AdminUser } from "@/types/admin";

const ADMIN_TOKEN_KEY = "moancart_admin_token";
const ADMIN_USER_KEY = "moancart_admin_user";
const ADMIN_REFRESH_KEY = "moancart_admin_refresh";

/** Fired in this tab whenever the admin signs in, out, or is signed out. */
export const ADMIN_SESSION_EVENT = "moancart:admin-session";

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

const announce = () => window.dispatchEvent(new Event(ADMIN_SESSION_EVENT));

export function getAdminToken(): string | null {
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

function getAdminRefreshToken(): string | null {
  return window.localStorage.getItem(ADMIN_REFRESH_KEY);
}

export function getAdminUser(): AdminUser | null {
  if (!getAdminToken()) return null;
  try {
    const user: AdminUser | null = JSON.parse(window.localStorage.getItem(ADMIN_USER_KEY) || "null");
    // Sessions from before there were roles know nothing about permissions yet.
    return user && { ...user, permissions: user.permissions ?? [] };
  } catch {
    return null;
  }
}

export function setAdminUser(user: AdminUser): void {
  window.localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(user));
  announce();
}

export function setAdminTokens(pair: TokenPair): void {
  window.localStorage.setItem(ADMIN_TOKEN_KEY, pair.accessToken);
  window.localStorage.setItem(ADMIN_REFRESH_KEY, pair.refreshToken);
}

export function clearAdminSession(): void {
  window.localStorage.removeItem(ADMIN_TOKEN_KEY);
  window.localStorage.removeItem(ADMIN_USER_KEY);
  window.localStorage.removeItem(ADMIN_REFRESH_KEY);
  announce();
}

async function authRequest<T>(path: string, body: object): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/api/admin/auth${path}`, {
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

export async function loginAdmin(params: { email: string; password: string }): Promise<void> {
  const session = await authRequest<TokenPair & { user: AdminUser }>("/login", params);
  setAdminTokens(session);
  setAdminUser(session.user);
}

export function logoutAdmin(): void {
  const refreshToken = getAdminRefreshToken();
  clearAdminSession();
  // Best-effort revocation; the endpoint is idempotent.
  if (refreshToken) void authRequest("/logout", { refreshToken }).catch(() => {});
}

let refreshInFlight: Promise<void> | null = null;

/** Single-flight, and one tab at a time: a refresh token works once. */
export function refreshAdminSession(): Promise<void> {
  refreshInFlight ??= doRefresh().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function doRefresh(): Promise<void> {
  const before = getAdminRefreshToken();
  if (!navigator.locks) return exchange();
  return navigator.locks.request("moancart_admin_refresh", async () => {
    const current = getAdminRefreshToken();
    if (current && current !== before) return;
    return exchange();
  });
}

async function exchange(): Promise<void> {
  try {
    const refreshToken = getAdminRefreshToken();
    if (!refreshToken) throw new ApiError("Please sign in again.", 401, "UNAUTHORIZED");
    setAdminTokens(await authRequest<TokenPair>("/refresh", { refreshToken }));
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) clearAdminSession();
    throw err;
  }
}
