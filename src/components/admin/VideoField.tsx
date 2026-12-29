"use client";

import { Video } from "lucide-react";
import { useState } from "react";

import { useAction } from "@/components/admin/parts";
import { Button, FormError } from "@/components/ui";
import { adminApi } from "@/lib/adminApi";
import { cn } from "@/lib/utils";

/** One video, uploaded as soon as it is chosen. */
export function VideoField({
  video,
  onChange,
  onBusy,
}: {
  video: string | null;
  onChange: (video: string | null) => void;
  /** Lets the form wait with saving until the upload is done. */
  onBusy: (busy: boolean) => void;
}) {
  const { error, run } = useAction();
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    onBusy(true);
    await run(async () => onChange(await adminApi.uploadVideo(file)));
    setUploading(false);
    onBusy(false);
  };

  return (
    <fieldset>
      <legend className="text-sm font-semibold">Video (optional)</legend>
      <p className="mt-0.5 text-sm font-medium text-muted">MP4 or WebM, up to 50 MB. Shown after the pictures.</p>
      {video && (
        <video
          key={video}
          src={`${video}#t=0.001`}
          controls
          playsInline
          preload="metadata"
          aria-label="Product video"
          className="mt-2 aspect-video w-full max-w-sm rounded-xl bg-black"
        />
      )}
      <div className="mt-3 flex flex-wrap gap-3">
        <label
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-dashed border-link/40 px-4 text-sm font-bold text-link focus-within:border-link hover:bg-sky/40",
            uploading && "pointer-events-none animate-pulse"
          )}
        >
          <Video aria-hidden className="size-5" />
          {uploading ? "Uploading…" : video ? "Change video" : "Add video"}
          <input
            type="file"
            accept="video/mp4,video/webm"
            disabled={uploading}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void upload(file);
            }}
          />
        </label>
        {video && !uploading && (
          <Button variant="outline" className="text-danger" onClick={() => onChange(null)}>
            Remove video
          </Button>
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
