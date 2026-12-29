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
  Modal,
  useAction,
  useToast,
} from "@/components/admin/parts";
import { ProductImage } from "@/components/ProductImage";
import { Button, Field, FormError } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { useLoad } from "@/lib/useLoad";
import type { AdminBanner } from "@/types/admin";

export function BannersView() {
  const { data, error, reload } = useLoad(adminApi.banners);
  const [editing, setEditing] = useState<AdminBanner | "new" | null>(null);
  const toast = useToast();

  return (
    <>
      <AdminTitle title="Banners">
        <Button onClick={() => setEditing("new")}>
          <Plus aria-hidden className="size-5" />
          Add banner
        </Button>
      </AdminTitle>
      <ListState items={data} error={error} onRetry={reload} empty="No banners yet">
        <ul className="grid gap-4 md:grid-cols-2">
          {data?.map((banner) => (
            <li key={banner.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
              <div className="hero-stage flex h-40 items-center gap-3 pl-5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold">{banner.eyebrow}</p>
                  <p className="text-xl font-extrabold lining-nums leading-tight text-brand">{banner.title}</p>
                  <p className="text-xs font-semibold">{banner.subtitle}</p>
                </div>
                <ProductImage
                  src={banner.image}
                  alt=""
                  sizes="220px"
                  className="h-full w-1/2 bg-none!"
                  imageClassName="p-2"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2 p-4">
                {banner.isActive ? <Badge tone="good">In the shop</Badge> : <Badge tone="plain">Hidden</Badge>}
                <span className="mr-auto text-xs font-medium lining-nums text-muted">Position {banner.sortOrder}</span>
                <Button
                  variant="outline"
                  className="px-3"
                  aria-label={`Edit ${banner.title}`}
                  onClick={() => setEditing(banner)}
                >
                  Edit
                </Button>
                <ConfirmButton
                  className="px-3 text-danger"
                  aria-label={`Delete ${banner.title}`}
                  title="Delete this banner?"
                  text="To hide it for a while, edit it and turn off “Show in the shop” instead."
                  action="Delete banner"
                  onConfirm={async () => {
                    await adminApi.deleteBanner(banner.id);
                    toast("Banner deleted");
                    reload();
                  }}
                >
                  Delete
                </ConfirmButton>
              </div>
            </li>
          ))}
        </ul>
      </ListState>
      {editing && (
        <BannerDialog
          banner={editing === "new" ? null : editing}
          nextPosition={Math.max(0, ...(data ?? []).map((b) => b.sortOrder)) + 1}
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

function BannerDialog({
  banner,
  nextPosition,
  onClose,
  onSaved,
}: {
  banner: AdminBanner | null;
  nextPosition: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { busy, error, run } = useAction();
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState(banner ? [banner.image] : []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    const saved = await run(async () => {
      if (images.length === 0) throw new Error("Add a picture");
      const payload = {
        eyebrow: text("eyebrow"),
        title: text("title"),
        subtitle: text("subtitle"),
        ctaLabel: text("ctaLabel"),
        ctaLink: text("ctaLink"),
        image: images[0],
        isActive: form.has("isActive"),
        sortOrder: Number(text("sortOrder")),
      };
      return banner ? adminApi.updateBanner(banner.id, payload) : adminApi.createBanner(payload);
    });
    if (saved) onSaved();
  };

  return (
    <Modal title={banner ? "Edit banner" : "Add banner"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Small text above" name="eyebrow" defaultValue={banner?.eyebrow ?? ""} maxLength={40} />
        <Field label="Title" name="title" defaultValue={banner?.title} required maxLength={40} />
        <Field label="Small text below" name="subtitle" defaultValue={banner?.subtitle ?? ""} maxLength={60} />
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Button text"
            name="ctaLabel"
            defaultValue={banner?.ctaLabel ?? "Shop now"}
            required
            maxLength={24}
          />
          <Field
            label="Button opens"
            name="ctaLink"
            defaultValue={banner?.ctaLink ?? "/shop"}
            required
            maxLength={300}
          />
        </div>
        <Field
          label="Position (lower comes first)"
          name="sortOrder"
          type="number"
          min="0"
          max="10000"
          step="1"
          defaultValue={banner?.sortOrder ?? nextPosition}
          required
        />
        <ImageField
          label="Picture"
          hint="A transparent background (PNG or WebP) looks best."
          images={images}
          onChange={setImages}
          onBusy={setUploading}
        />
        <CheckField label="Show in the shop" name="isActive" defaultChecked={banner?.isActive ?? true} />
        {error && <FormError>{error}</FormError>}
        <Button type="submit" disabled={busy || uploading} className="w-full">
          Save
        </Button>
      </form>
    </Modal>
  );
}
