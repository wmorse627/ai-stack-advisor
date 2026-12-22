import type { ToolLink } from "@/lib/affiliates";
import type { Picks } from "@/lib/posts";

/**
 * The answer, before the article. Most readers arrive from a "X vs Y" search
 * wanting to know which to pick, so the verdict, the reasons for each side and
 * the button all sit above the fold. The two columns reuse the site's colour
 * code: brand for the featured tool, rival for its rival.
 */
export function QuickVerdict({
  tool,
  competitor,
  verdict,
  picks,
  link,
  ctaLabel,
  verdictId,
}: {
  tool: string;
  competitor: string;
  verdict: string;
  picks: Picks;
  link: ToolLink | null;
  ctaLabel: string;
  verdictId: string | null;
}) {
  const hasPicks = picks.tool.length > 0 && picks.competitor.length > 0;

  return (
    <section aria-labelledby="quick-verdict" className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="px-6 pb-5 pt-6 sm:px-8">
        <h2 id="quick-verdict" className="text-sm font-semibold text-muted">
          The quick verdict
        </h2>
        <p className="mt-2 text-2xl leading-snug text-ink sm:text-[1.75rem]" style={{ fontFamily: "var(--font-body)" }}>
          {verdict}
        </p>
      </div>

      {hasPicks ? (
        <div className="grid border-t border-line md:grid-cols-2">
          <div className="border-b border-line px-6 py-6 sm:px-8 md:border-b-0 md:border-r">
            <h3 className="text-lg font-bold text-brand">{tool} is the better pick for</h3>
            <ul className="mt-3 space-y-2.5 text-[1.0625rem] leading-snug">
              {picks.tool.map((reason) => (
                <li key={reason} className="flex gap-3">
                  <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-rival-wash/50 px-6 py-6 sm:px-8">
            <h3 className="text-lg font-bold text-rival">{competitor} is the better pick for</h3>
            <ul className="mt-3 space-y-2.5 text-[1.0625rem] leading-snug">
              {picks.competitor.map((reason) => (
                <li key={reason} className="flex gap-3">
                  <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rounded-full bg-rival" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-4 border-t border-line bg-brand-wash px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        {link ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <a
              href={link.href}
              target="_blank"
              rel={link.sponsored ? "sponsored nofollow noopener" : "noopener"}
              className="inline-flex items-center justify-center rounded-lg bg-gold px-6 py-3 text-base font-bold text-ink shadow-[0_2px_0_var(--color-gold-deep)] transition-colors hover:bg-gold-deep"
            >
              {ctaLabel}
            </a>
            <span className="text-sm text-muted">
              {link.sponsored ? "Affiliate link. We may earn a commission." : `Opens the ${tool} website.`}
            </span>
          </div>
        ) : (
          <span />
        )}
        {verdictId ? (
          <a
            href={`#${verdictId}`}
            className="text-base font-semibold text-brand underline decoration-2 underline-offset-4 hover:text-brand-deep"
          >
            Read the full verdict
          </a>
        ) : null}
      </div>
    </section>
  );
}
