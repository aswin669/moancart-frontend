import { ApiError, buildApiError, type ApiErrorPayload } from "@/lib/apiError";
import { getCustomerToken, refreshCustomerSession } from "@/lib/customerAuth";
import { API_BASE_URL } from "@/lib/site";

/**
 * Request for customer-facing endpoints. Attaches the access token when
 * present and, on a 401, refreshes the session once and tries again. When the
 * session turns out to be over, the retry goes out as a visitor.
 */
export async function customerRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const send = () => {
    const headers = new Headers(init.headers);
    const token = getCustomerToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (init.body) headers.set("Content-Type", "application/json");
    return fetch(`${API_BASE_URL}${path}`, { ...init, headers, cache: "no-store" });
  };

  let res = await send();
  if (res.status === 401 && getCustomerToken()) {
    try {
      await refreshCustomerSession();
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 401)) throw err;
    }
    res = await send();
  }

  const json = (await res.json().catch(() => null)) as
    | ({ status: string; data?: T } & ApiErrorPayload)
    | null;
  if (!res.ok || !json || json.status !== "success") {
    throw buildApiError(res.status, json);
  }
  return json.data as T;
}
