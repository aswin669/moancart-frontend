import { buildApiError, type ApiErrorPayload } from "@/lib/apiError";
import { API_BASE_URL } from "@/lib/site";
import type {
  Category,
  HomeData,
  Product,
  ProductDetail,
  ProductListMeta,
  ProductQuery,
} from "@/types/catalog";
import type { PublicStore } from "@/types/store";

/** Catalogue pages are rendered on the server and reuse an answer this long. */
const REVALIDATE_SECONDS = 60;

async function publicRequest<T>(
  path: string
): Promise<{ data: T; meta?: ProductListMeta }> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  const json = (await res.json().catch(() => null)) as
    | ({ status: string; data: T; meta?: ProductListMeta } & ApiErrorPayload)
    | null;
  if (!res.ok || !json || json.status !== "success") {
    throw buildApiError(res.status, json);
  }
  return { data: json.data, meta: json.meta };
}

export async function getHome(): Promise<HomeData> {
  return (await publicRequest<HomeData>("/api/home")).data;
}

/** Null until the owner has filled in the store details. */
export async function getStore(): Promise<PublicStore | null> {
  return (await publicRequest<PublicStore | null>("/api/store")).data;
}

export async function getPublicCategories(): Promise<Category[]> {
  return (await publicRequest<Category[]>("/api/categories")).data;
}

export async function getPublicProducts(
  query: ProductQuery
): Promise<{ data: Product[]; meta: ProductListMeta }> {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value);
  }
  const res = await publicRequest<Product[]>(`/api/products?${params}`);
  return { data: res.data, meta: res.meta as ProductListMeta };
}

export async function getPublicProductBySlug(slug: string): Promise<ProductDetail> {
  return (
    await publicRequest<ProductDetail>(`/api/products/${encodeURIComponent(slug)}`)
  ).data;
}
