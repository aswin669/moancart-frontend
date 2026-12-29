"use client";

import { Minus, Plus } from "lucide-react";

const buttonClass =
  "grid size-10 place-items-center text-brand transition-colors hover:bg-sky/60 disabled:cursor-not-allowed disabled:opacity-35";

export function QtyStepper({
  qty,
  max,
  label,
  disabled,
  onChange,
}: {
  qty: number;
  max: number;
  /** What is being counted, for screen readers. */
  label: string;
  disabled?: boolean;
  onChange: (qty: number) => void;
}) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="inline-flex items-center overflow-hidden rounded-xl border border-line bg-white">
      <button type="button" aria-label="One less" disabled={disabled || qty <= 1} onClick={() => onChange(qty - 1)} className={buttonClass}>
        <Minus aria-hidden className="size-4" />
      </button>
      <span aria-live="polite" className="w-8 text-center text-sm font-bold lining-nums">
        {qty}
      </span>
      <button type="button" aria-label="One more" disabled={disabled || qty >= max} onClick={() => onChange(qty + 1)} className={buttonClass}>
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}
