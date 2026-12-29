import { buildApiError, type ApiErrorPayload } from "@/lib/apiError";
import { clearAdminSession, getAdminToken, refreshAdminSession } from "@/lib/adminAuth";
import { API_BASE_URL } from "@/lib/site";
import type { PageMeta } from "@/types/admin";

interface AdminResponse<T> {
  data: T;
  meta?: PageMeta;
}

/** An access token that has run out, or is about to. */
function isExpired(token: string | null): boolean {
  try {
    const payload = token!.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(payload)).exp * 1000 < Date.now() + 30_000;
  } catch {
    return false;
  }
}

/**
 * Request for /api/admin endpoints. On a 401 it refreshes the session once and
 * tries again; when the session is over, the sign-in screen appears.
 */
export async function adminFetch<T>(
  path: string,
  init: RequestInit = {}
): Promise<AdminResponse<T>> {
  const send = () => {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${getAdminToken()}`);
    // The browser writes the header itself for file uploads.
    if (typeof init.body === "string") headers.set("Content-Type", "application/json");
    return fetch(`${API_BASE_URL}/api/admin${path}`, { ...init, headers, cache: "no-store" });
  };

  // The API answers a 401 before a large file has arrived, which the browser
  // reports as a lost connection. So uploads renew the session beforehand.
  if (init.body instanceof FormData && isExpired(getAdminToken())) await refreshAdminSession();

  let res = await send();
  if (res.status === 401) {
    await refreshAdminSession();
    res = await send();
    if (res.status === 401) clearAdminSession();
  }

  const json = (await res.json().catch(() => null)) as
    | ({ status: string; data?: T; meta?: PageMeta } & ApiErrorPayload)
    | null;
  if (!res.ok || !json || json.status !== "success") {
    throw buildApiError(res.status, json);
  }
  return { data: json.data as T, meta: json.meta };
}

export async function adminRequest<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE" = "GET",
  body?: object
): Promise<T> {
  const init = { method, body: body && JSON.stringify(body) };
  return (await adminFetch<T>(path, init)).data;
}
