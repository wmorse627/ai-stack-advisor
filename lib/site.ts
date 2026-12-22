export const SITE_NAME = "AI Stack Advisor";
export const SITE_TAGLINE = "Side-by-side comparisons of AI and SaaS tools";
export const SITE_DESCRIPTION =
  "Plain comparisons of AI and SaaS tools, built from current pricing pages and public reviews, with a clear verdict on who each tool suits.";

/** Canonical origin with no trailing slash. Set SITE_URL in production. */
export function siteUrl(): string {
  const raw =
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}
