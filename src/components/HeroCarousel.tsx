"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn, isRemoteImage } from "@/lib/utils";
import type { Banner } from "@/types/catalog";

const AUTOPLAY_MS = 6000;

export function HeroCarousel({ banners }: { banners: Banner[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((next: number) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduced ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    if (paused || banners.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => goTo((index + 1) % banners.length), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [banners.length, goTo, index, paused]);

  if (banners.length === 0) return null;

  return (
    <section
      aria-label="Offers"
      className="relative overflow-hidden rounded-2xl shadow-card md:rounded-3xl"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {banners.map((banner, i) => (
          <div
            key={banner.id}
            inert={i !== index}
            className="hero-stage relative h-[186px] w-full shrink-0 snap-center md:h-[400px]"
          >
            <div className="absolute inset-y-2 right-1 w-[50%] md:inset-y-8 md:right-16 md:w-[42%]">
              <Image
                src={banner.image}
                unoptimized={isRemoteImage(banner.image)}
                alt=""
                fill
                priority={i === 0}
                sizes="(min-width: 768px) 520px, 50vw"
                className="object-contain"
              />
            </div>
            <div className="relative flex h-full max-w-[58%] flex-col items-start justify-center pb-3 pl-6 md:pl-16">
              {banner.eyebrow && <p className="text-[13px] font-semibold md:text-2xl">{banner.eyebrow}</p>}
              <p className="text-[23px] font-extrabold lining-nums leading-tight text-brand md:text-6xl">
                {banner.title}
              </p>
              {banner.subtitle && <p className="text-[13px] font-semibold md:mt-2 md:text-xl">{banner.subtitle}</p>}
              <Link
                href={banner.ctaLink}
                aria-label={`${banner.ctaLabel}: ${banner.eyebrow ?? banner.title}`}
                className="mt-3 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-dark md:mt-7 md:rounded-xl md:px-8 md:py-4 md:text-base"
              >
                {banner.ctaLabel}
              </Link>
            </div>
          </div>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="absolute inset-x-0 bottom-1 flex justify-center md:bottom-3">
          {banners.map((banner, i) => (
            <button
              key={banner.id}
              type="button"
              aria-label={`Show offer ${i + 1} of ${banners.length}`}
              aria-current={i === index}
              onClick={() => goTo(i)}
              className="group grid h-6 w-3.5 place-items-center md:w-5"
            >
              <span
                className={cn(
                  "rounded-full transition-all",
                  i === index ? "size-2 bg-brand md:size-3" : "size-1.5 bg-brand/50 group-hover:bg-brand md:size-2"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
