export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  author: string;
  createdAt: string;
}

export interface OwnReview {
  rating: number;
  comment: string | null;
  /** Hidden by the store. */
  isHidden: boolean;
}

export interface ReviewPage {
  items: Review[];
  /** `stars`: how many gave 1, 2, 3, 4 and 5. */
  summary: { average: number; count: number; stars: number[] };
  page: number;
  totalPages: number;
}
