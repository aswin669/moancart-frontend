/** The store's name, used in the header, footer and page titles. */
export const SITE_NAME = "MOANCART";
export const SITE_TITLE = "MoanCart";
export const SITE_DESCRIPTION =
  "Electronics, home, fashion and beauty in one place.";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:4100"
).replace(/\/$/, "");

export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "INR";
