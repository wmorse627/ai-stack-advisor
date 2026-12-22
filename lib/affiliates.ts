import affiliates from "@/data/affiliates.json";
import officialSites from "@/data/official-sites.json";

export type Affiliate = {
  id: string;
  name: string;
  slug: string;
  category: string;
  affiliate_url: string;
  target_keyword: string;
  competitor_name: string;
  status: string;
  /** Set on items added by scripts/refill-queue.mjs; the original 15 use data/official-sites.json. */
  official_url?: string;
  competitor_url?: string;
};

export type ToolLink = {
  href: string;
  /** True when href is the affiliate link, false when it is the plain vendor site. */
  sponsored: boolean;
};

const all = affiliates as Affiliate[];
const sites = officialSites as Record<string, string>;

export function getAffiliates(): Affiliate[] {
  return all;
}

export function getAffiliate(id: string | undefined): Affiliate | undefined {
  return id ? all.find((a) => a.id === String(id)) : undefined;
}

function isHttpUrl(value: string | undefined): value is string {
  return !!value && /^https?:\/\/\S+$/i.test(value);
}

/**
 * Where a "Try X" button should go. The affiliate link is read from
 * data/affiliates.json every time the site builds, so pasting a real link over
 * YOUR_LINK_HERE updates every button in every post. Until then the button
 * goes to the vendor's own site and is not labelled as an affiliate link.
 */
export function resolveToolLink(id: string | undefined): ToolLink | null {
  const affiliate = getAffiliate(id);
  if (!affiliate) return null;
  if (isHttpUrl(affiliate.affiliate_url)) {
    return { href: affiliate.affiliate_url, sponsored: true };
  }
  const official = affiliate.official_url || sites[affiliate.id];
  return isHttpUrl(official) ? { href: official, sponsored: false } : null;
}

export function getQueued(limit: number): Affiliate[] {
  return all.filter((a) => a.status === "queued").slice(0, limit);
}
