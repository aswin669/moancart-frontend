"use client";

import { Plus } from "lucide-react";
import Link from "next/link";

import { ListState } from "@/components/admin/ListState";
import {
  AdminTitle,
  Badge,
  DataTable,
  FilterSelect,
  Pager,
  SearchField,
  StockText,
} from "@/components/admin/parts";
import { ProductImage } from "@/components/ProductImage";
import { buttonClass } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useAdminList } from "@/lib/useAdminList";
import { useLoad } from "@/lib/useLoad";
import { formatMoney } from "@/lib/utils";
import type { AdminProduct, ProductStatus } from "@/types/admin";

export const PRODUCT_STATUS: Record<ProductStatus, { label: string; tone: "good" | "warn" | "plain" }> = {
  Active: { label: "In the shop", tone: "good" },
  Draft: { label: "Draft", tone: "warn" },
  Archived: { label: "Archived", tone: "plain" },
};

export function ProductsView() {
  const { items, meta, error, reload, params, setParam } = useAdminList<AdminProduct>("/products");
  const { data: categories } = useLoad(adminApi.categories);

  return (
    <>
      <AdminTitle title="Products">
        <Link href="/admin/products/new" className={buttonClass()}>
          <Plus aria-hidden className="size-5" />
          Add product
        </Link>
      </AdminTitle>
      <div className="mb-4 flex flex-wrap gap-3">
        <SearchField
          label="Search by name or SKU"
          value={params.get("search") ?? ""}
          onSearch={(v) => setParam("search", v)}
        />
        <FilterSelect
          label="Category"
          value={params.get("categoryId") ?? ""}
          onChange={(v) => setParam("categoryId", v)}
          options={[["", "All categories"], ...(categories ?? []).map((c): [string, string] => [c.id, c.name])]}
        />
        <FilterSelect
          label="Status"
          value={params.get("status") ?? ""}
          onChange={(v) => setParam("status", v)}
          options={[
            ["", "Any status"],
            ...Object.entries(PRODUCT_STATUS).map(([v, s]): [string, string] => [v, s.label]),
          ]}
        />
        <FilterSelect
          label="Stock"
          value={params.get("stock") ?? ""}
          onChange={(v) => setParam("stock", v)}
          options={[
            ["", "Any stock"],
            ["low", "Running low"],
            ["out", "Sold out"],
          ]}
        />
      </div>
      <ListState items={items} error={error} onRetry={reload} empty="No products found">
        <DataTable
          label="Products"
          rows={items ?? []}
          rowKey={(p) => p.id}
          columns={[
            {
              header: "Product",
              cell: (p) => (
                <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:text-brand">
                  <ProductImage
                    src={p.image}
                    alt=""
                    sizes="48px"
                    className="size-12 shrink-0 rounded-lg"
                    imageClassName="p-1"
                  />
                  <span className="min-w-0">
                    <span className="block font-bold">{p.name}</span>
                    <span className="block text-xs text-muted">{p.category.name}</span>
                  </span>
                </Link>
              ),
            },
            { header: "SKU", cell: (p) => p.sku, className: "hidden whitespace-nowrap xl:table-cell" },
            {
              header: "Price",
              cell: (p) => (
                <>
                  {formatMoney(p.price)}
                  {p.oldPrice !== null && (
                    <s className="block text-xs text-muted">
                      <span className="sr-only">before </span>
                      {formatMoney(p.oldPrice)}
                    </s>
                  )}
                </>
              ),
            },
            {
              header: "Stock",
              className: "whitespace-nowrap",
              cell: (p) => (
                <StockText
                  stock={p.stock}
                  soldOutSizes={p.sizes.filter((size) => size.stock === 0).map((size) => size.name)}
                />
              ),
            },
            {
              header: "Status",
              className: "hidden md:table-cell",
              cell: (p) => <Badge tone={PRODUCT_STATUS[p.status].tone}>{PRODUCT_STATUS[p.status].label}</Badge>,
            },
          ]}
        />
        <Pager meta={meta} onPage={(page) => setParam("page", page)} />
      </ListState>
    </>
  );
}
