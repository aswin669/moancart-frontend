"use client";

import { ImagePlus, Star, X } from "lucide-react";
import { useState } from "react";

import { useAction } from "@/components/admin/parts";
import { ProductImage } from "@/components/ProductImage";
import { FormError } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { cn } from "@/lib/utils";

/** Pictures upload as soon as they are chosen. The first one is the main picture. */
export function ImageField({
  label,
  hint,
  images,
  onChange,
  onBusy,
  max = 1,
}: {
  label: string;
  hint?: string;
  images: string[];
  onChange: (update: (images: string[]) => string[]) => void;
  /** Lets the form wait with saving until the upload is done. */
  onBusy: (busy: boolean) => void;
  max?: number;
}) {
  const { error, run } = useAction();
  const [uploading, setUploading] = useState(0);

  const add = async (files: File[]) => {
    const room = max === 1 ? 1 : max - images.length;
    const chosen = files.slice(0, room);
    if (chosen.length === 0) return;
    setUploading(chosen.length);
    onBusy(true);
    await run(async () => {
      // One after the other, so they keep the order they were chosen in.
      for (const file of chosen) {
        const url = await adminApi.uploadImage(file);
        onChange((current) => (max === 1 ? [url] : [...current, url]));
        setUploading((n) => n - 1);
      }
    });
    setUploading(0);
    onBusy(false);
  };

  return (
    <fieldset>
      <legend className="text-sm font-semibold">{label}</legend>
      {hint && <p className="mt-0.5 text-sm font-medium text-muted">{hint}</p>}
      <div className="mt-2 flex flex-wrap gap-3">
        {images.map((image, i) => (
          <div key={image} className="relative">
            <ProductImage
              src={image}
              alt={`Picture ${i + 1}`}
              sizes="112px"
              className="size-28 rounded-xl"
              imageClassName="p-2"
            />
            <button
              type="button"
              aria-label={`Remove picture ${i + 1}`}
              onClick={() => onChange((current) => current.filter((c) => c !== image))}
              className="absolute -right-2 -top-2 grid size-8 place-items-center rounded-full border border-line bg-white text-danger shadow-card"
            >
              <X aria-hidden className="size-4" />
            </button>
            {max > 1 &&
              (i === 0 ? (
                <span className="absolute bottom-1 left-1 rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-white">
                  Main
                </span>
              ) : (
                <button
                  type="button"
                  aria-label={`Make picture ${i + 1} the main one`}
                  onClick={() => onChange((current) => [image, ...current.filter((c) => c !== image)])}
                  className="absolute bottom-1 left-1 grid size-8 place-items-center rounded-md bg-white/90 text-brand"
                >
                  <Star aria-hidden className="size-4" />
                </button>
              ))}
          </div>
        ))}
        {(max === 1 || images.length < max) && (
          <label
            className={cn(
              "grid size-28 cursor-pointer place-items-center content-center gap-1 rounded-xl border-2 border-dashed border-link/40 text-center text-xs font-bold text-link focus-within:border-link hover:bg-sky/40",
              uploading > 0 && "pointer-events-none animate-pulse"
            )}
          >
            <ImagePlus aria-hidden className="size-6" />
            {uploading > 0 ? "Uploading…" : max === 1 && images.length ? "Change" : "Add picture"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple={max > 1}
              disabled={uploading > 0}
              className="sr-only"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                void add(files);
              }}
            />
          </label>
        )}
      </div>
      {error && (
        <div className="mt-3">
          <FormError>{error}</FormError>
        </div>
      )}
    </fieldset>
  );
}
