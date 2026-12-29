import { customerRequest } from "@/lib/customerHttp";
import type { OwnReview, ReviewPage } from "@/types/review";

const query = (productId: string) => `productId=${encodeURIComponent(productId)}`;

export async function getReviews(productId: string, page = 1): Promise<ReviewPage> {
  return customerRequest<ReviewPage>(`/api/reviews?${query(productId)}&page=${page}`);
}

export async function getOwnReview(
  productId: string
): Promise<{ canReview: boolean; review: OwnReview | null }> {
  return customerRequest(`/api/reviews/mine?${query(productId)}`);
}

export async function saveReview(payload: {
  productId: string;
  rating: number;
  comment: string;
}): Promise<OwnReview> {
  return customerRequest<OwnReview>("/api/reviews", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteReview(productId: string): Promise<void> {
  await customerRequest(`/api/reviews/mine?${query(productId)}`, { method: "DELETE" });
}
