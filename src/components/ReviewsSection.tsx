"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { Stars } from "@/components/Stars";
import { Button, FormError, Loading, Panel, SectionHeading } from "@/components/ui";
import { useShop } from "@/context/ShopContext";
import { deleteReview, getOwnReview, getReviews, saveReview } from "@/lib/reviewsApi";
import { cn, errorMessage, formatDate } from "@/lib/utils";
import type { Product } from "@/types/catalog";
import type { OwnReview, ReviewPage } from "@/types/review";

const FIVE = [1, 2, 3, 4, 5];

/** Read in the browser, so a new review shows at once. */
export function ReviewsSection({ product }: { product: Product }) {
  const { user, ready, notify } = useShop();
  const [data, setData] = useState<ReviewPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [own, setOwn] = useState<{ canReview: boolean; review: OwnReview | null } | null>(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const { id } = product;
  const userId = user?.id;

  const load = useCallback(() => {
    setError(null);
    getReviews(id).then(setData, (err) => setError(errorMessage(err)));
  }, [id]);
  useEffect(load, [load]);

  useEffect(() => {
    setOwn(null);
    if (!userId) return;
    let current = true;
    // Without an answer the button to write is left out.
    getOwnReview(id).then((value) => current && setOwn(value), () => {});
    return () => {
      current = false;
    };
  }, [id, userId]);

  const showMore = async () => {
    if (!data) return;
    setBusy(true);
    try {
      const next = await getReviews(id, data.page + 1);
      const known = new Set(data.items.map((item) => item.id));
      setData({ ...next, items: [...data.items, ...next.items.filter((item) => !known.has(item.id))] });
    } catch (err) {
      notify(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const changed = (review: OwnReview | null, message: string) => {
    setOwn((value) => value && { ...value, review });
    setEditing(false);
    notify(message);
    load();
  };

  const count = data?.summary.count ?? 0;
  return (
    <section aria-labelledby="reviews" className="mt-10 md:mt-16">
      <SectionHeading id="reviews" title="Reviews" />
      <div className="grid items-start gap-5 md:grid-cols-[18rem_1fr] md:gap-10">
        <div className="space-y-4">
          {data && count > 0 && (
            <>
              <p className="flex items-center gap-3 lining-nums">
                <span className="text-4xl font-bold">{data.summary.average.toFixed(1)}</span>
                <span className="text-sm font-medium text-muted">
                  <Stars rating={data.summary.average} className="size-5" />
                  <span className="block">
                    {count} {count === 1 ? "review" : "reviews"}
                  </span>
                </span>
              </p>
              <ul className="space-y-1.5 text-sm font-semibold lining-nums tabular-nums">
                {[...FIVE].reverse().map((n) => {
                  const given = data.summary.stars[n - 1];
                  return (
                    <li key={n} className="flex items-center gap-2.5">
                      <span className="w-3">{n}</span>
                      <span className="sr-only">stars:</span>
                      <span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-line">
                        <span
                          className="block h-full rounded-full bg-amber-600"
                          style={{ width: `${(given / count) * 100}%` }}
                        />
                      </span>
                      <span className="w-8 text-right text-muted">{given}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {ready && !user && (
            <p className="text-sm font-medium text-muted">
              Bought this?{" "}
              <Link
                href={`/profile?next=${encodeURIComponent(`/product/${product.slug}#reviews`)}`}
                className="font-semibold text-link underline underline-offset-4 hover:text-brand"
              >
                Sign in to review it
              </Link>
            </p>
          )}
          {own && !own.canReview && !own.review && (
            <p className="text-sm font-medium text-muted">
              You can write a review once this product has been delivered to you.
            </p>
          )}
          {own?.canReview && !editing && (
            <Button variant="outline" onClick={() => setEditing(true)}>
              {own.review ? "Change your review" : "Write a review"}
            </Button>
          )}
          {own?.review?.isHidden && (
            <p className="text-sm font-medium text-muted">The store has hidden your review.</p>
          )}
        </div>
        <div className="min-w-0 space-y-5">
          {editing && own && (
            <ReviewForm
              productId={id}
              review={own.review}
              onChanged={changed}
              onClose={() => setEditing(false)}
            />
          )}
          {error && !data ? (
            <div className="space-y-3">
              <FormError>{error}</FormError>
              <Button variant="outline" onClick={load}>
                Try again
              </Button>
            </div>
          ) : !data ? (
            <Loading label="Loading reviews" />
          ) : count === 0 ? (
            !editing && <p className="font-medium text-muted">No reviews yet.</p>
          ) : (
            <>
              <ul className="divide-y divide-line border-y border-line">
                {data.items.map((review) => (
                  <li key={review.id} className="py-4">
                    <Stars rating={review.rating} />
                    <p className="mt-1 text-sm font-medium lining-nums text-muted">
                      <span className="font-bold text-ink">{review.author}</span>, {formatDate(review.createdAt)}
                    </p>
                    {review.comment && (
                      <p className="mt-2 max-w-prose whitespace-pre-line break-words leading-relaxed">
                        {review.comment}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
              {data.page < data.totalPages && (
                <Button variant="outline" disabled={busy} onClick={showMore}>
                  Show more reviews
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function ReviewForm({
  productId,
  review,
  onChanged,
  onClose,
}: {
  productId: string;
  review: OwnReview | null;
  onChanged: (review: OwnReview | null, message: string) => void;
  onClose: () => void;
}) {
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Choose 1 to 5 stars");
      return;
    }
    const comment = String(new FormData(e.currentTarget).get("comment") ?? "");
    void run(async () => onChanged(await saveReview({ productId, rating, comment }), "Thank you for your review"));
  };

  return (
    <Panel>
      <form onSubmit={submit} className="space-y-4">
        <fieldset>
          <legend className="text-sm font-semibold">Your rating</legend>
          <div className="-ml-1.5 mt-1 flex">
            {FIVE.map((n) => (
              <label
                key={n}
                className="cursor-pointer rounded-lg p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-link"
              >
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => {
                    setRating(n);
                    setError(null);
                  }}
                  className="sr-only"
                />
                <Star
                  aria-hidden
                  className={cn("size-8", n <= rating ? "fill-current text-amber-600" : "text-muted")}
                />
                <span className="sr-only">
                  {n} {n === 1 ? "star" : "stars"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm font-semibold">
          Your review (optional)
          <textarea
            name="comment"
            rows={4}
            maxLength={2000}
            defaultValue={review?.comment ?? ""}
            className="mt-1.5 block w-full rounded-xl border border-line bg-field px-3.5 py-2.5 text-base font-medium focus:border-link focus:bg-white focus:outline-none"
          />
        </label>
        <p className="text-sm font-medium text-muted">Shown with your first name.</p>
        {error && <FormError>{error}</FormError>}
        <div className="flex flex-wrap gap-2.5">
          <Button type="submit" disabled={busy}>
            {review ? "Save" : "Post review"}
          </Button>
          <Button variant="outline" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          {review && (
            <Button
              variant="outline"
              className="text-danger"
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await deleteReview(productId);
                  onChanged(null, "Your review is deleted");
                })
              }
            >
              Delete
            </Button>
          )}
        </div>
      </form>
    </Panel>
  );
}
