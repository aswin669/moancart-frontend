import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { CURRENCY } from "@/lib/site";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const moneyFormat = (options?: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(CURRENCY === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency: CURRENCY,
    ...options,
  });
const exactMoney = moneyFormat();
const wholeMoney = moneyFormat({ maximumFractionDigits: 0 });

/** Rupees are written without ".00". */
export function formatMoney(amount: number): string {
  const whole = CURRENCY === "INR" && Number.isInteger(amount);
  return (whole ? wholeMoney : exactMoney).format(amount);
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

/** Only pages of this site: `next` comes from the address bar. */
export function safeNextPath(next: string | null | undefined): string | null {
  return next && /^\/(?![/\\])/.test(next) ? next : null;
}

export function errorMessage(err: unknown): string {
  if (err instanceof TypeError) return "Could not reach the store. Check your connection and try again.";
  return err instanceof Error ? err.message : "Something went wrong. Please try again.";
}

/** Uploaded pictures come from the API and are shown as they are. */
export const isRemoteImage = (src: string) => /^https?:/.test(src);
