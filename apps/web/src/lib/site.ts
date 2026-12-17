/** Public marketing site URL (this app). */
export const SITE_URL: string =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.debsinsuranceapp.com";

/** Logged-in product (apps/app). Used by the redirects in next.config.ts. */
export const APP_URL: string =
  process.env.NEXT_PUBLIC_APP_URL || "https://app.debsinsuranceapp.com";
