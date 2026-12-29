import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

const FIVE = [1, 2, 3, 4, 5];

/** Five stars, filled as far as the rating goes. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const row = (color: string) => (
    <span className={cn("flex w-max", color)}>
      {FIVE.map((n) => (
        <Star key={n} className={cn("size-4 shrink-0 fill-current", className)} />
      ))}
    </span>
  );
  return (
    <span className="relative inline-block align-middle">
      <span className="sr-only">{rating} out of 5 stars</span>
      <span aria-hidden>
        {row("text-line")}
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${rating * 20}%` }}>
          {row("text-amber-600")}
        </span>
      </span>
    </span>
  );
}
