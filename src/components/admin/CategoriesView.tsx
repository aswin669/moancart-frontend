"use client";

import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

import { ImageField } from "@/components/admin/ImageField";
import { ListState } from "@/components/admin/ListState";
import {
  AdminTitle,
  Badge,
  CheckField,
  ConfirmButton,
  DataTable,
  Modal,
  useAction,
  useToast,
} from "@/components/admin/parts";
import { ProductImage } from "@/components/ProductImage";
import { Button, Field, FormError } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";
import type { AdminCategory } from "@/types/admin";

export function CategoriesView() {
  const { data, error, reload } = useLoad(adminApi.categories);
  const [editing, setEditing] = useState<AdminCategory | "new" | null>(null);
  const toast = useToast();

  return (
    <>
      <AdminTitle title="Categories">
        <Button onClick={() => setEditing("new")}>
          <Plus aria-hidden className="size-5" />
          Add category
        </Button>
      </AdminTitle>
      <ListState items={data} error={error} onRetry={reload} empty="No categories yet">
        <DataTable
          label="Categories"
          rows={data ?? []}
          rowKey={(c) => c.id}
          columns={[
            {
              header: "Category",
              cell: (c) => (
                <span className="flex items-center gap-3">
                  {c.icon && (
                    <ProductImage src={c.icon} alt="" sizes="44px" className="size-11 shrink-0 rounded-lg" imageClassName="p-1.5" />
                  )}
                  <span>
                    <span className="block font-bold">{c.name}</span>
                    {c.status === "Inactive" && <span className="block text-xs text-muted sm:hidden">Hidden</span>}
                    <span className="hidden text-xs text-muted md:block">{c.description}</span>
                  </span>
                </span>
              ),
            },
            { header: "Products", cell: (c) => c.productCount, className: "hidden sm:table-cell" },
            { header: "Position", cell: (c) => c.sortOrder, className: "hidden md:table-cell" },
            {
              header: "Shown",
              className: "hidden sm:table-cell",
              cell: (c) =>
                c.status === "Active" ? <Badge tone="good">In the shop</Badge> : <Badge tone="plain">Hidden</Badge>,
            },
            {
              header: "Actions",
              cell: (c) => (
                <span className="flex flex-wrap gap-2">
                  <Button variant="outline" className="px-3" aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)}>
                    Edit
                  </Button>
                  <ConfirmButton
                    className="px-3 text-danger"
                    aria-label={`Delete ${c.name}`}
                    title={`Delete ${c.name}?`}
                    text="Only a category without products can be deleted. To hide it with its products, edit it and turn off “Show in the shop”."
                    action="Delete category"
                    onConfirm={async () => {
                      await adminApi.deleteCategory(c.id);
                      toast("Category deleted");
                      reload();
                    }}
                  >
                    Delete
                  </ConfirmButton>
                </span>
              ),
            },
          ]}
        />
      </ListState>
      {editing && (
        <CategoryDialog
          category={editing === "new" ? null : editing}
          nextPosition={Math.max(0, ...(data ?? []).map((c) => c.sortOrder)) + 1}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            toast("Saved");
            reload();
          }}
        />
      )}
    </>
  );
}

function CategoryDialog({
  category,
  nextPosition,
  onClose,
  onSaved,
}: {
  category: AdminCategory | null;
  nextPosition: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { busy, error, run } = useAction();
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState(category?.icon ? [category.icon] : []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get("name")),
      description: String(form.get("description")),
      sortOrder: Number(form.get("sortOrder")),
      status: form.has("shown") ? ("Active" as const) : ("Inactive" as const),
      icon: images[0] ?? null,
    };
    const saved = await run(() =>
      category ? adminApi.updateCategory(category.id, payload) : adminApi.createCategory(payload)
    );
    if (saved) onSaved();
  };

  return (
    <Modal title={category ? "Edit category" : "Add category"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Name" name="name" defaultValue={category?.name} required maxLength={120} />
        <Field label="Description" name="description" defaultValue={category?.description ?? ""} maxLength={500} />
        <Field
          label="Position (lower comes first)"
          name="sortOrder"
          type="number"
          min="0"
          max="10000"
          step="1"
          defaultValue={category?.sortOrder ?? nextPosition}
          required
        />
        <ImageField label="Icon" images={images} onChange={setImages} onBusy={setUploading} />
        <CheckField
          label="Show in the shop"
          hint="Hiding a category also hides its products"
          name="shown"
          defaultChecked={category?.status !== "Inactive"}
        />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy || uploading} className="w-full">
          Save
        </Button>
      </form>
    </Modal>
  );
}
