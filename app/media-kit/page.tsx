import type { Metadata } from "next";
import Link from "next/link";
import { getQueued } from "@/lib/affiliates";
import { getAllPosts, getCategories } from "@/lib/posts";
import { CONTACT_EMAIL, SITE_NAME, formatDate, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Media kit",
  description: `What ${SITE_NAME} publishes, who reads it, and how software companies can work with the site.`,
  alternates: { canonical: "/media-kit" },
};

const COLOURS = [
  { name: "Blue", hex: "#1A3F95", use: "The tool being reviewed" },
  { name: "Gray", hex: "#4A5568", use: "The tool it is compared against" },
  { name: "Gold", hex: "#F5B82E", use: "Buttons and the vs mark" },
  { name: "Light gray", hex: "#F5F6F8", use: "Page background" },
];

export default function MediaKitPage() {
  // Every figure on this page is read from the site's own content at build
  // time, so the kit never claims more than is published.
  const posts = getAllPosts();
  const categories = getCategories();
  const queued = getQueued(100).length;
  const first = posts.reduce((oldest, post) => (post.date < oldest ? post.date : oldest), posts[0]?.date ?? "");
  const domain = siteUrl().replace(/^https?:\/\//, "");

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-[-0.03em] text-brand-deep sm:text-5xl">
        Media kit
      </h1>
      <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink/85" style={{ fontFamily: "var(--font-body)" }}>
        For software companies and affiliate managers who want to know what {SITE_NAME} is, who it
        reaches and how it works with partners.
      </p>

      <dl className="mt-10 grid gap-x-10 gap-y-6 border-y border-line py-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-sm text-muted">Comparisons published</dt>
          <dd className="mt-1 text-3xl font-extrabold tracking-tight text-brand-deep">{posts.length}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Categories covered</dt>
          <dd className="mt-1 text-3xl font-extrabold tracking-tight text-brand-deep">{categories.length}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Comparisons scheduled</dt>
          <dd className="mt-1 text-3xl font-extrabold tracking-tight text-brand-deep">{queued}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">Publishing since</dt>
          <dd className="mt-1 text-3xl font-extrabold tracking-tight text-brand-deep">
            {first ? formatDate(first).replace(/ \d+,/, "") : "2026"}
          </dd>
        </div>
      </dl>

      <div className="article mt-4">
        <h2>What we publish</h2>
        <p>
          {SITE_NAME} ({domain}) publishes head-to-head comparisons of AI and SaaS tools. Each
          article sets one product against a well-known alternative and covers current pricing,
          plan limits, the features that differ, and what reviewers commonly report. Every
          article ends with a verdict on which kind of buyer each tool suits.
        </p>
        <p>
          Articles follow one format: a quick verdict at the top, an at-a-glance comparison table,
          pricing in detail, features compared, reviewer feedback, and a list of the sources used.
          Older articles are re-researched on a schedule so prices stay current.
        </p>

        <h2>Who reads it</h2>
        <p>
          The site is written for small-business owners, marketers, creators and other
          professionals who are choosing between two specific tools and are close to a purchase
          decision. Readers arrive through search queries of the form &ldquo;Product A vs Product
          B&rdquo;.
        </p>
        <p>
          The site began publishing in{" "}
          {first ? formatDate(first).replace(/ \d+,/, "") : "December 2026"}. Audience and traffic
          figures will be added to this page once there is enough history to report them
          accurately.
        </p>

        {categories.length > 0 ? (
          <>
            <h2>Categories covered</h2>
            <ul>
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link href={`/category/${category.slug}`}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        <h2>How we work with partners</h2>
        <ul>
          <li>
            <strong>Affiliate programs.</strong> We join affiliate programs for products we cover
            and link to them from the comparison, its summary box and its sidebar.
          </li>
          <li>
            <strong>Promotion method.</strong> Organic search only. We do not run paid ads or bid
            on brand terms.
          </li>
          <li>
            <strong>Disclosure.</strong> Every article opens with an affiliate disclosure, and
            affiliate links are labelled and marked as sponsored for search engines.
          </li>
          <li>
            <strong>Editorial independence.</strong> Verdicts are not for sale. A partner product
            is described from published sources like any other, and where the alternative is the
            better fit for some buyers the article says so.
          </li>
          <li>
            <strong>Corrections.</strong> If a price, plan or feature is out of date, tell us and
            we will check it against your pricing page and correct the article.
          </li>
        </ul>
        <p>
          More detail is on the <Link href="/disclosure">disclosure page</Link> and in the{" "}
          <Link href="/terms">terms of service</Link>.
        </p>

        <h2>Brand assets</h2>
        <p>
          Use the name as &ldquo;{SITE_NAME}&rdquo;, three words, each capitalised.{" "}
          <a href="/ai-stack-advisor-logo.svg" download>
            Download the logo (SVG)
          </a>
          .
        </p>
      </div>

      <ul className="mt-6 grid max-w-[44rem] gap-4 sm:grid-cols-2">
        {COLOURS.map((colour) => (
          <li key={colour.hex} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-4">
            <span
              aria-hidden
              className="h-12 w-12 shrink-0 rounded-lg border border-line"
              style={{ background: colour.hex }}
            />
            <span>
              <span className="block font-bold text-ink">
                {colour.name} <span className="font-normal text-muted">{colour.hex}</span>
              </span>
              <span className="block text-sm text-muted">{colour.use}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="article mt-4">
        <h2>Contact</h2>
        {CONTACT_EMAIL ? (
          <p>
            Partnership enquiries, corrections and press questions:{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        ) : (
          <p>
            Reach us through the affiliate network or partner program you found this site on.
          </p>
        )}
      </div>
    </div>
  );
}
