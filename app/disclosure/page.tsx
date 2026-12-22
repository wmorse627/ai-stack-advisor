import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Disclosure and how comparisons are made",
  description: `How ${SITE_NAME} earns money and how its comparisons are researched and written.`,
  alternates: { canonical: "/disclosure" },
};

export default function DisclosurePage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-[-0.03em] text-spruce-deep sm:text-5xl">
        Disclosure and how comparisons are made
      </h1>
      <div className="article mt-8">
        <h2>How this site earns money</h2>
        <p>
          {SITE_NAME} takes part in affiliate programs run by some of the software companies it
          covers. When a page links to a tool with an affiliate link and you sign up through it, we
          may earn a commission. You pay the same price either way. Buttons that use an affiliate
          link say so next to the button, and every comparison opens with a disclosure notice.
        </p>
        <p>
          Each comparison features one tool we have an affiliate relationship with, or are applying
          for one with, set against a well-known alternative. Read the verdict with that in mind.
          Where the alternative is the better fit for a kind of buyer, the comparison says so.
        </p>

        <h2>How comparisons are researched and written</h2>
        <p>
          Comparisons are drafted with AI assistance from sources gathered at the time of writing:
          the vendors&rsquo; own pricing and feature pages, and public reviews. The sources used
          are listed at the end of each article. We do not claim hands-on testing unless an article
          says so, and we do not invent quotes, ratings or testimonials.
        </p>

        <h2>Prices change</h2>
        <p>
          Software pricing and plan limits change often. Each article shows the date it was last
          updated. Before you buy, confirm the current price and terms on the vendor&rsquo;s own
          website.
        </p>
      </div>
    </div>
  );
}
