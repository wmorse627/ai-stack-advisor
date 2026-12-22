import Link from "next/link";
import type { ToolLink } from "@/lib/affiliates";

const BUTTON =
  "inline-flex items-center justify-center rounded-lg bg-marigold px-5 py-3 text-base font-bold text-ink shadow-[0_2px_0_var(--color-marigold-deep)] transition-colors hover:bg-marigold-deep";

function linkProps(link: ToolLink) {
  return {
    href: link.href,
    target: "_blank",
    rel: link.sponsored ? "sponsored nofollow noopener" : "noopener",
  };
}

/** The FTC notice that opens every comparison. */
export function AffiliateDisclosure() {
  return (
    <aside
      aria-label="Affiliate disclosure"
      className="rounded-lg border border-line bg-surface px-4 py-3 font-display text-[0.9375rem] leading-snug text-muted"
      style={{ fontFamily: "var(--font-display)" }}
    >
      <strong className="text-ink">Disclosure:</strong> this page contains affiliate links. If you
      sign up through one, we may earn a commission at no extra cost to you.{" "}
      <Link href="/disclosure">How we make comparisons</Link>.
    </aside>
  );
}

/** In-article call to action. Written in posts as <AffiliateCTA label="..." />. */
export function AffiliateCTA({
  link,
  tool,
  defaultLabel,
  label,
}: {
  link: ToolLink | null;
  tool: string;
  defaultLabel: string;
  label?: string;
}) {
  if (!link) return null;
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-xl border border-spruce/25 bg-spruce-wash px-5 py-5 sm:flex-row sm:items-center sm:justify-between"
      style={{ fontFamily: "var(--font-display)" }}
    >
      <div>
        <p className="text-lg font-bold leading-tight text-spruce-deep">{label || defaultLabel}</p>
        <p className="mt-1 text-sm text-muted">
          {link.sponsored
            ? "Affiliate link. We may earn a commission if you sign up."
            : `Opens the ${tool} website.`}
        </p>
      </div>
      {/* Inline colour so the article link styles do not recolour the button. */}
      <a {...linkProps(link)} className={BUTTON} style={{ color: "var(--color-ink)", textDecoration: "none" }}>
        {defaultLabel}
      </a>
    </div>
  );
}

/** Sticky card in the article sidebar. */
export function ToolCard({
  link,
  tool,
  label,
  verdict,
}: {
  link: ToolLink | null;
  tool: string;
  label: string;
  verdict: string;
}) {
  if (!link) return null;
  return (
    <div className="rounded-xl bg-spruce p-5 text-white">
      <p className="text-sm font-medium text-white/75">Featured in this comparison</p>
      <p className="mt-1 text-2xl font-extrabold leading-tight tracking-tight">{tool}</p>
      {verdict ? <p className="mt-3 text-[0.9375rem] leading-snug text-white/90">{verdict}</p> : null}
      <a {...linkProps(link)} className={`${BUTTON} mt-5 w-full`}>
        {label}
      </a>
      <p className="mt-3 text-xs leading-snug text-white/70">
        {link.sponsored
          ? "Affiliate link. We may earn a commission if you sign up."
          : `Opens the ${tool} website.`}
      </p>
    </div>
  );
}

/** Slim bar pinned to the bottom of the screen on phones, where the sidebar is not visible. */
export function MobileToolBar({
  link,
  tool,
  label,
}: {
  link: ToolLink | null;
  tool: string;
  label: string;
}) {
  if (!link) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-spruce-deep bg-spruce px-4 py-3 lg:hidden">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
        <p className="text-sm font-semibold leading-tight text-white">
          {tool}
          <span className="block text-xs font-normal text-white/75">
            {link.sponsored ? "Affiliate link" : "Vendor website"}
          </span>
        </p>
        <a {...linkProps(link)} className={`${BUTTON} px-4 py-2.5 text-sm`}>
          {label}
        </a>
      </div>
    </div>
  );
}
