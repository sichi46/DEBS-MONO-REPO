/** Public marketing site URL (this app). */
export const SITE_URL: string =
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.debsinsuranceapp.com";

/** Logged-in product (apps/app). The header "Log in" link points here. */
export const APP_URL: string =
  process.env.NEXT_PUBLIC_APP_URL || "https://app.debsinsuranceapp.com";

/**
 * Where "Join the waitlist" sends people: a form that collects emails
 * (e.g. a Tally or Google Form link). Set NEXT_PUBLIC_WAITLIST_URL in Vercel.
 */
export const WAITLIST_URL: string =
  process.env.NEXT_PUBLIC_WAITLIST_URL || "#waitlist";
