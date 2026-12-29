import { customerRequest } from "@/lib/customerHttp";
import type { Product } from "@/types/catalog";

export async function getWishlist(): Promise<Product[]> {
  return customerRequest<Product[]>("/api/wishlist");
}

export async function toggleWishlistItem(
  productId: string
): Promise<{ productId: string; wishlisted: boolean }> {
  return customerRequest("/api/wishlist/toggle", {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}
