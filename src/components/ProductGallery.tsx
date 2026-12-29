"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useRef, useState } from "react";

import { ProductImage } from "@/components/ProductImage";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

const ARROW =
  "absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand shadow-card hover:bg-white disabled:invisible md:grid";

/** Pictures, then the video. Swipe, use the arrows, or choose one below. */
export function ProductGallery({ product }: { product: Product }) {
  const track = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const pictures = [...new Set([product.image, ...product.gallery])];
  const count = pictures.length + (product.video ? 1 : 0);

  const goTo = (next: number) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div role="group" aria-label={`Pictures of ${product.name}`} className="space-y-3">
      <div className="relative">
        <div
          ref={track}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-2xl md:rounded-3xl"
          onScroll={(e) => {
            const el = e.currentTarget;
            const next = Math.round(el.scrollLeft / el.clientWidth);
            if (next === index) return;
            setIndex(next);
            if (next < pictures.length) video.current?.pause();
          }}
        >
          {pictures.map((src, i) => (
            <div key={src} inert={i !== index} className="w-full shrink-0 snap-center">
              <ProductImage
                src={src}
                alt={i === 0 ? product.name : `${product.name}, picture ${i + 1}`}
                sizes="(min-width: 768px) 560px, 100vw"
                priority={i === 0}
                className="aspect-square"
              />
            </div>
          ))}
          {product.video && (
            <div inert={index !== pictures.length} className="w-full shrink-0 snap-center">
              <video
                ref={video}
                // The time makes iPhones show the first frame instead of nothing.
                src={`${product.video}#t=0.001`}
                controls
                playsInline
                preload="metadata"
                aria-label={`Video of ${product.name}`}
                className="aspect-square w-full bg-black object-contain"
              />
            </div>
          )}
        </div>
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous picture"
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
              className={cn(ARROW, "left-4")}
            >
              <ChevronLeft aria-hidden className="size-6" />
            </button>
            <button
              type="button"
              aria-label="Next picture"
              disabled={index === count - 1}
              onClick={() => goTo(index + 1)}
              className={cn(ARROW, "right-4")}
            >
              <ChevronRight aria-hidden className="size-6" />
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <ul className="grid grid-cols-6 gap-2 md:gap-3">
          {Array.from({ length: count }, (_, i) => (
            <li key={i}>
              <button
                type="button"
                aria-label={i < pictures.length ? `Show picture ${i + 1} of ${pictures.length}` : "Show the video"}
                aria-current={i === index}
                onClick={() => goTo(i)}
                className={cn(
                  "block w-full overflow-hidden rounded-xl border-2 transition-colors",
                  i === index ? "border-brand" : "border-transparent hover:border-link/50"
                )}
              >
                {i < pictures.length ? (
                  <ProductImage src={pictures[i]} alt="" sizes="110px" className="aspect-square" />
                ) : (
                  <span className="grid aspect-square place-content-center place-items-center gap-1 bg-brand text-[11px] font-bold text-white md:text-xs">
                    <Play aria-hidden className="size-5 fill-current md:size-6" />
                    Video
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
