import details from "@/data/site.json";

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

// ------------------------------------------------------- business details
//
// Fill these in once in data/site.json. They appear on the Terms, Privacy and
// Media Kit pages. Anything left blank is simply left off the page.
//
//   operator       the person or company that runs the site, e.g. "Acme Media LLC"
//   contact_email  where partners and readers can reach you
//   governing_law  the state or country whose law applies, e.g. "the State of Texas, USA"

export const OPERATOR: string = details.operator.trim();
export const CONTACT_EMAIL: string = details.contact_email.trim();
export const GOVERNING_LAW: string = details.governing_law.trim();

/** "Acme Media LLC" when set, otherwise "the operator of AI Stack Advisor". */
export const OPERATOR_NAME = OPERATOR || `the operator of ${SITE_NAME}`;
