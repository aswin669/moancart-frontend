"use client";

import Link from "next/link";
import { useState } from "react";

import { useAdmin } from "@/components/admin/AdminContext";
import { ListState } from "@/components/admin/ListState";
import { AdminTitle, Badge, FilterSelect, Pager, SearchField, useToast } from "@/components/admin/parts";
import { ProductImage } from "@/components/ProductImage";
import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useAdminList } from "@/lib/useAdminList";
import { errorMessage, formatDate } from "@/lib/utils";
import type { AdminReview } from "@/types/admin";

export function ReviewsView() {
  const { items, meta, error, reload, params, setParam } = useAdminList<AdminReview>("/reviews");
  const [busyId, setBusyId] = useState<string | null>(null);
  const toast = useToast();
  const { can } = useAdmin();

  const toggle = async (review: AdminReview) => {
    setBusyId(review.id);
    try {
      await adminApi.setReviewHidden(review.id, !review.isHidden);
      toast(review.isHidden ? "Shown in the shop again" : "Hidden from the shop");
      await reload();
    } catch (err) {
      toast(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <AdminTitle title="Reviews" />
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchField
          label="Search by product, customer or text"
          value={params.get("search") ?? ""}
          onSearch={(v) => setParam("search", v)}
        />
        <FilterSelect
          label="Stars"
          value={params.get("rating") ?? ""}
          onChange={(v) => setParam("rating", v)}
          options={[
            ["", "Any rating"],
            ...["5", "4", "3", "2", "1"].map((n): [string, string] => [n, n === "1" ? "1 star" : `${n} stars`]),
          ]}
        />
        <FilterSelect
          label="Shown or hidden"
          value={params.get("isHidden") ?? ""}
          onChange={(v) => setParam("isHidden", v)}
          options={[
            ["", "Shown and hidden"],
            ["false", "Shown"],
            ["true", "Hidden"],
          ]}
        />
      </div>
      <ListState items={items} error={error} onRetry={reload} empty="No reviews found">
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white shadow-card">
          {items?.map((review) => (
            <li key={review.id} className="flex gap-3 px-4 py-4 text-sm font-medium lining-nums md:gap-4 md:px-6">
              <ProductImage
                src={review.product.image}
                alt=""
                sizes="48px"
                className="size-12 shrink-0 rounded-lg"
                imageClassName="p-1"
              />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/${review.product.id}`} className="font-bold hover:text-brand">
                  {review.product.name}
                </Link>
                <p className="mt-1 flex flex-wrap items-center gap-2">
                  <Stars rating={review.rating} />
                  {review.isHidden && <Badge tone="plain">Hidden</Badge>}
                </p>
                {review.comment && (
                  <p className="mt-2 max-w-prose whitespace-pre-line break-words">{review.comment}</p>
                )}
                <p className="mt-2 break-words text-xs text-muted">
                  {review.customer.name} · {review.customer.email} · {formatDate(review.createdAt)}
                </p>
                {can("catalog.write") && (
                  <Button
                    variant="outline"
                    className="mt-3 px-3"
                    disabled={busyId !== null}
                    aria-label={`${review.isHidden ? "Show" : "Hide"} the review of ${review.product.name} by ${review.customer.name}`}
                    onClick={() => toggle(review)}
                  >
                    {review.isHidden ? "Show in the shop" : "Hide"}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
        <Pager meta={meta} onPage={(page) => setParam("page", page)} />
      </ListState>
    </>
  );
}
