import Link from "next/link";
import { ComparisonIndex } from "@/components/ComparisonIndex";
import { Matchup } from "@/components/Matchup";
import { NewsletterForm } from "@/components/NewsletterForm";
import { getQueued } from "@/lib/affiliates";
import { getAllPosts, getCategories, toMeta } from "@/lib/posts";
import { formatDate } from "@/lib/site";

const METHOD = [
  {
    title: "Prices from the source",
    text: "Plans, prices and limits are taken from each vendor's own pricing page, gathered on the date shown on the article.",
  },
  {
    title: "What buyers report",
    text: "Pros and cons are summarised from public review sites, named in the article. No invented quotes or ratings.",
  },
  {
    title: "A verdict for each buyer",
    text: "Every comparison says who should pick which tool, including when the better fit is the one we earn nothing from.",
  },
];

export default function HomePage() {
  const posts = getAllPosts().map(toMeta);
  // Newest first, unless a post is pinned with featured: true in its frontmatter.
  const lead = posts.find((post) => post.featured) ?? posts[0];
  const alsoFeatured = posts.filter((post) => post !== lead).slice(0, 2);
  const categories = getCategories();
  const published = new Set(posts.map((post) => post.slug));
  const comingUp = getQueued(30)
    .filter((item) => !published.has(item.slug))
    .slice(0, 4);
  const newest = posts.reduce((latest, post) => (post.date > latest ? post.date : latest), "");

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="pb-10 pt-12 sm:pt-16">
        <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-brand-deep sm:text-6xl">
          Which tool should you pay for?
        </h1>
        <p
          className="mt-5 max-w-2xl text-xl leading-relaxed text-ink/85"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Skip the ten open tabs. Each comparison puts two AI or SaaS tools side by side on price,
          limits and features, then tells you which one fits your situation.
        </p>
        {lead ? (
          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Link
              href={`/posts/${lead.slug}`}
              className="inline-flex items-center justify-center rounded-lg bg-gold px-6 py-3.5 text-base font-bold text-ink shadow-[0_2px_0_var(--color-gold-deep)] transition-colors hover:bg-gold-deep"
            >
              Read {lead.tool} vs {lead.competitor}
            </Link>
            <a
              href="#comparisons"
              className="text-base font-semibold text-brand underline decoration-2 underline-offset-4 hover:text-brand-deep"
            >
              Browse all {posts.length} comparisons
            </a>
          </div>
        ) : null}
        {newest ? (
          <p className="mt-6 text-sm text-muted">
            Prices checked against vendor pricing pages. Latest comparison published{" "}
            <time dateTime={newest}>{formatDate(newest)}</time>.
          </p>
        ) : null}
      </section>

      {lead ? (
        <section aria-label="Featured comparisons" className="space-y-6">
          <Matchup post={lead} />
          {alsoFeatured.length > 0 ? (
            <div className={`grid gap-6 ${alsoFeatured.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {alsoFeatured.map((post) => (
                <Matchup key={post.slug} post={post} size="compact" />
              ))}
            </div>
          ) : null}
        </section>
      ) : (
        <p className="rounded-xl border border-line bg-surface p-8 text-lg">
          No comparisons are published yet. Add an .mdx file to content/posts, or run the daily
          engine once from the Actions tab.
        </p>
      )}

      <section aria-labelledby="method" className="pt-20">
        <h2 id="method" className="text-3xl font-extrabold tracking-tight text-brand-deep">
          Why you can act on these
        </h2>
        <div className="mt-6 grid gap-x-10 gap-y-8 border-t border-line pt-8 md:grid-cols-3">
          {METHOD.map((point) => (
            <div key={point.title}>
              <h3 className="text-xl font-bold text-ink">{point.title}</h3>
              <p className="mt-2 text-[1.0625rem] leading-relaxed text-ink/85" style={{ fontFamily: "var(--font-body)" }}>
                {point.text}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">
          Some links are affiliate links.{" "}
          <Link href="/disclosure" className="underline underline-offset-4 hover:text-brand">
            How comparisons are made and how the site earns money
          </Link>
          .
        </p>
      </section>

      {categories.length > 0 ? (
        <section aria-labelledby="categories" className="pt-20">
          <h2 id="categories" className="text-3xl font-extrabold tracking-tight text-brand-deep">
            Browse by what you are buying
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/category/${category.slug}`}
                  className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 hover:border-brand"
                >
                  <span className="text-xl font-bold text-brand-deep group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                    {category.name}
                  </span>
                  <span className="mt-2 text-[0.9375rem] leading-snug text-muted">
                    {category.posts
                      .slice(0, 3)
                      .map((post) => `${post.tool} vs ${post.competitor}`)
                      .join(", ")}
                    {category.posts.length > 3 ? `, and ${category.posts.length - 3} more` : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {posts.length > 0 ? (
        <section id="comparisons" className="pt-20">
          <h2 className="text-3xl font-extrabold tracking-tight text-brand-deep">All comparisons</h2>
          <div className="mt-6">
            <ComparisonIndex posts={posts} />
          </div>
        </section>
      ) : null}

      {comingUp.length > 0 ? (
        <section className="pt-16" aria-labelledby="coming-up">
          <h2 id="coming-up" className="text-xl font-bold tracking-tight text-brand-deep">
            Coming up
          </h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2 text-lg sm:grid-cols-2">
            {comingUp.map((item) => (
              <li key={item.id} className="flex items-baseline gap-2 border-b border-line py-2.5">
                <span className="font-semibold text-brand">{item.name}</span>
                <span className="text-sm text-muted">vs</span>
                <span className="font-semibold text-rival">{item.competitor_name}</span>
                <span className="ml-auto text-sm text-muted">{item.category}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-base text-ink/85">
            Want one of these the day it lands?{" "}
            <a href="#newsletter" className="font-semibold text-brand underline underline-offset-4 hover:text-brand-deep">
              Get it by email
            </a>
            .
          </p>
        </section>
      ) : null}

      <section
        id="newsletter"
        className="mt-20 grid gap-8 rounded-2xl bg-brand px-6 py-10 text-white sm:px-10 sm:py-12 md:grid-cols-2 md:items-center"
      >
        <div>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
            Get each new comparison by email
          </h2>
          <p className="mt-3 max-w-md text-lg leading-snug text-white/85" style={{ fontFamily: "var(--font-body)" }}>
            One short email when a new head-to-head is published, with the verdict up top so you can
            decide without opening it.
          </p>
        </div>
        <NewsletterForm />
      </section>
    </div>
  );
}
