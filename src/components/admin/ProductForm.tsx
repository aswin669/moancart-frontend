"use client";

import { ArrowLeft, ExternalLink, Plus, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState, type FormEvent } from "react";

import { ImageField } from "@/components/admin/ImageField";
import {
  AdminTitle,
  CheckField,
  ConfirmButton,
  SelectField,
  TextAreaField,
  useAction,
  useToast,
} from "@/components/admin/parts";
import { VideoField } from "@/components/admin/VideoField";
import { PRODUCT_STATUS } from "@/components/admin/ProductsView";
import { Button, EmptyState, Field, FormError, Loading, Panel } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { ApiError } from "@/lib/apiError";
import { useLoad } from "@/lib/useLoad";
import type { ProductSize } from "@/types/catalog";
import type { AdminCategory, AdminProduct, ProductPayload, ProductStatus } from "@/types/admin";

/** Without an id: a new product. */
export function ProductEditor({ id }: { id?: string }) {
  const load = useCallback(
    async () => ({
      categories: await adminApi.categories(),
      product: id ? await adminApi.product(id) : null,
    }),
    [id]
  );
  const { data, error, reload } = useLoad(load);

  return (
    <>
      <Link
        href="/admin/products"
        className="mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-link hover:text-brand"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All products
      </Link>
      {error ? (
        <EmptyState title="This product could not be opened" action={<Button onClick={reload}>Try again</Button>}>
          {error}
        </EmptyState>
      ) : !data ? (
        <Loading />
      ) : data.categories.length === 0 ? (
        <EmptyState title="Add a category first" action={<Link href="/admin/categories">Go to categories</Link>}>
          Every product belongs to a category.
        </EmptyState>
      ) : (
        <ProductForm product={data.product} categories={data.categories} />
      )}
    </>
  );
}

function ProductForm({ product, categories }: { product: AdminProduct | null; categories: AdminCategory[] }) {
  const router = useRouter();
  const toast = useToast();
  const { busy, error, run } = useAction();
  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [video, setVideo] = useState(product?.video ?? null);
  const [images, setImages] = useState(product ? [...new Set([product.image, ...product.gallery])] : []);
  const [specs, setSpecs] = useState(() =>
    Object.entries(product?.specs ?? {}).map(([name, value], key) => ({ key, name, value }))
  );
  const [sizes, setSizes] = useState(() => (product?.sizes ?? []).map((size, key) => ({ key, ...size })));
  // The heading follows what was last saved.
  const [shown, setShown] = useState(product);
  // What the shop has now, as far as this form knows.
  const [knownStock, setKnownStock] = useState(product?.stock);
  const [knownSizes, setKnownSizes] = useState(product?.sizes ?? []);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();
    void run(async () => {
      if (images.length === 0) throw new Error("Add at least one picture");
      const names = form.getAll("specName").map((v) => String(v).trim());
      const values = form.getAll("specValue").map((v) => String(v).trim());
      const sizeStocks = form.getAll("sizeStock").map(Number);
      const newSizes = form
        .getAll("sizeName")
        .map((name, i) => ({ name: String(name).trim(), stock: sizeStocks[i] }));
      const payload: ProductPayload = {
        name: text("name"),
        categoryId: text("categoryId"),
        description: text("description"),
        price: Number(text("price")),
        oldPrice: text("oldPrice") ? Number(text("oldPrice")) : null,
        status: text("status") as ProductStatus,
        isDeal: form.has("isDeal"),
        isFeatured: form.has("isFeatured"),
        image: images[0],
        gallery: images.slice(1),
        video,
        specs: Object.fromEntries(
          names.map((name, i) => [name, values[i]]).filter(([name, value]) => name && value)
        ),
        supplierUrl: text("supplierUrl") || null,
        costPrice: text("costPrice") ? Number(text("costPrice")) : null,
        ...(text("sku") ? { sku: text("sku") } : {}),
      };

      if (!product) {
        await adminApi.createProduct({
          ...payload,
          sizes: newSizes,
          ...(newSizes.length === 0 ? { stock: Number(text("stock")) } : {}),
        });
        toast("Product added");
        router.push("/admin/products");
        return;
      }
      // An untouched stock is left out, so sales made meanwhile stay counted.
      if (JSON.stringify(newSizes) !== JSON.stringify(knownSizes)) {
        Object.assign(payload, { sizes: newSizes, expectedSizes: knownSizes });
      }
      const stock = Number(text("stock"));
      if (newSizes.length === 0 && (stock !== knownStock || knownSizes.length > 0)) {
        payload.stock = stock;
        // After removing the sizes, their own stocks are what is compared.
        if (knownSizes.length === 0) payload.expectedStock = knownStock;
      }
      try {
        const saved = await adminApi.updateProduct(product.id, payload);
        // When untouched, the field still shows the number the form knew.
        if (payload.stock !== undefined || payload.sizes) setKnownStock(saved.stock);
        if (payload.sizes) setKnownSizes(saved.sizes);
        setShown(saved);
        toast("Saved");
      } catch (err) {
        if (err instanceof ApiError && typeof err.details?.stock === "number") {
          setKnownStock(err.details.stock);
          setKnownSizes(err.details.sizes as ProductSize[]);
        }
        throw err;
      }
    });
  };

  return (
    <>
      <AdminTitle title={shown ? shown.name : "Add product"}>
        {product && (
          <div className="flex gap-3">
            {shown?.status === "Active" && (
              <a
                href={`/product/${product.slug}`}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-link hover:text-brand"
              >
                <ExternalLink aria-hidden className="size-4" />
                See in shop
              </a>
            )}
            <ConfirmButton
              className="text-danger"
              title="Delete this product?"
              text="It leaves the shop, carts and wishlists for good. Past orders keep it. To hide it for a while, set its status to Archived instead."
              action="Delete product"
              onConfirm={async () => {
                await adminApi.deleteProduct(product.id);
                toast("Product deleted");
                router.push("/admin/products");
              }}
            >
              Delete
            </ConfirmButton>
          </div>
        )}
      </AdminTitle>
      <form onSubmit={submit} className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-5">
          <Panel className="space-y-4">
            <Field label="Name" name="name" defaultValue={product?.name} required maxLength={200} />
            <TextAreaField
              label="Description"
              name="description"
              rows={5}
              maxLength={5000}
              defaultValue={product?.description ?? ""}
            />
            <ImageField
              label="Pictures"
              hint="Up to 10, chosen one by one or together. A transparent background (PNG or WebP) looks best."
              images={images}
              onChange={setImages}
              onBusy={setUploading}
              max={10}
            />
            <VideoField video={video} onChange={setVideo} onBusy={setUploadingVideo} />
          </Panel>
          <Panel className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field
                label="Price"
                name="price"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                defaultValue={product?.price}
                required
              />
              <Field
                label="Price before offer"
                name="oldPrice"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                placeholder="No offer"
                defaultValue={product?.oldPrice ?? ""}
              />
              {sizes.length === 0 && (
                <Field
                  label="Stock"
                  name="stock"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="0"
                  defaultValue={knownStock ?? 0}
                  required
                />
              )}
              <Field
                label="SKU"
                name="sku"
                defaultValue={product?.sku}
                placeholder={product ? undefined : "Made for you"}
                required={Boolean(product)}
                maxLength={60}
              />
            </div>
            <fieldset>
              <legend className="text-sm font-semibold">Sizes, each with its own stock</legend>
              <div className="mt-2 space-y-3">
                {sizes.map((size, index) => (
                  <div key={size.key} className="flex items-end gap-2">
                    <Field
                      label="Size"
                      name="sizeName"
                      defaultValue={size.name}
                      required
                      maxLength={40}
                      autoFocus={size.name === "" && index === sizes.length - 1}
                      className="min-w-0 flex-1"
                    />
                    <Field
                      label="Stock"
                      name="sizeStock"
                      type="number"
                      inputMode="numeric"
                      step="1"
                      min="0"
                      defaultValue={size.stock}
                      required
                      className="min-w-0 flex-1"
                    />
                    <button
                      type="button"
                      aria-label="Remove this size"
                      onClick={() => setSizes(sizes.filter((s) => s !== size))}
                      className="grid size-11 shrink-0 place-items-center rounded-xl text-danger hover:bg-danger/10"
                    >
                      <X aria-hidden className="size-5" />
                    </button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() => setSizes([...sizes, { key: (sizes.at(-1)?.key ?? -1) + 1, name: "", stock: 0 }])}
                >
                  <Plus aria-hidden className="size-4" />
                  Add size
                </Button>
              </div>
            </fieldset>
          </Panel>
          <Panel>
            <fieldset>
              <legend className="text-sm font-semibold">Meesho, if you buy it there when it is ordered</legend>
              <p className="mt-1 text-sm font-medium text-muted">Only staff see this.</p>
              <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_10rem]">
                <Field
                  label="Meesho link"
                  name="supplierUrl"
                  type="url"
                  placeholder="https://www.meesho.com/…"
                  defaultValue={product?.supplierUrl ?? ""}
                  maxLength={1000}
                />
                <Field
                  label="Cost of one piece"
                  name="costPrice"
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min="0.01"
                  defaultValue={product?.costPrice ?? ""}
                />
              </div>
            </fieldset>
          </Panel>
          <Panel>
            <fieldset>
              <legend className="text-sm font-semibold">Details, such as Colour: Blue</legend>
              <div className="mt-2 space-y-3">
                {specs.map((spec) => (
                  <div key={spec.key} className="flex items-end gap-2">
                    <Field
                      label="Name"
                      name="specName"
                      defaultValue={spec.name}
                      maxLength={60}
                      className="min-w-0 flex-1"
                    />
                    <Field
                      label="Value"
                      name="specValue"
                      defaultValue={spec.value}
                      maxLength={300}
                      className="min-w-0 flex-[2]"
                    />
                    <button
                      type="button"
                      aria-label="Remove this detail"
                      onClick={() => setSpecs(specs.filter((s) => s !== spec))}
                      className="grid size-11 shrink-0 place-items-center rounded-xl text-danger hover:bg-danger/10"
                    >
                      <X aria-hidden className="size-5" />
                    </button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={() =>
                    setSpecs([...specs, { key: (specs.at(-1)?.key ?? -1) + 1, name: "", value: "" }])
                  }
                >
                  <Plus aria-hidden className="size-4" />
                  Add detail
                </Button>
              </div>
            </fieldset>
          </Panel>
        </div>
        <Panel className="space-y-4 lg:sticky lg:top-6">
          <SelectField label="Status" name="status" defaultValue={product?.status ?? "Active"}>
            {Object.entries(PRODUCT_STATUS).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <SelectField label="Category" name="categoryId" defaultValue={product?.category.id ?? ""} required>
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
                {category.status === "Inactive" && " (hidden)"}
              </option>
            ))}
          </SelectField>
          <CheckField
            label="Deal"
            hint="Shown under the deals on the home page"
            name="isDeal"
            defaultChecked={product?.isDeal}
          />
          <CheckField
            label="Featured"
            hint="Shown under the featured products"
            name="isFeatured"
            defaultChecked={product?.isFeatured}
          />
          {error && <FormError>{error}</FormError>}
          <Button type="submit" disabled={busy || uploading || uploadingVideo} className="w-full">
            {product ? "Save" : "Add product"}
          </Button>
        </Panel>
      </form>
    </>
  );
}
