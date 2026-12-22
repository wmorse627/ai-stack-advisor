import { ComparisonIndex } from "@/components/ComparisonIndex";
import { Matchup } from "@/components/Matchup";
import { NewsletterForm } from "@/components/NewsletterForm";
import { getQueued } from "@/lib/affiliates";
import { getAllPosts, toMeta } from "@/lib/posts";

export default function HomePage() {
  const posts = getAllPosts().map(toMeta);
  // Newest first, unless a post is pinned with featured: true in its frontmatter.
  const lead = posts.find((post) => post.featured) ?? posts[0];
  const alsoFeatured = posts.filter((post) => post !== lead).slice(0, 2);
  const published = new Set(posts.map((post) => post.slug));
  const comingUp = getQueued(15)
    .filter((item) => !published.has(item.slug))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <section className="pb-10 pt-12 sm:pt-16">
        <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-spruce-deep sm:text-6xl">
          Which tool should you pay for?
        </h1>
        <p
          className="mt-5 max-w-2xl text-xl leading-relaxed text-ink/85"
          style={{ fontFamily: "var(--font-body)" }}
        >
          Side-by-side comparisons of AI and SaaS tools, built from current pricing pages and public
          reviews. Every one ends with a verdict on who each tool suits.
        </p>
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

      {posts.length > 0 ? (
        <section id="comparisons" className="pt-20">
          <h2 className="text-3xl font-extrabold tracking-tight text-spruce-deep">All comparisons</h2>
          <div className="mt-6">
            <ComparisonIndex posts={posts} />
          </div>
        </section>
      ) : null}

      {comingUp.length > 0 ? (
        <section className="pt-16" aria-labelledby="coming-up">
          <h2 id="coming-up" className="text-xl font-bold tracking-tight text-spruce-deep">
            Coming up
          </h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2 text-lg sm:grid-cols-2">
            {comingUp.map((item) => (
              <li key={item.id} className="flex items-baseline gap-2 border-b border-line py-2.5">
                <span className="font-semibold text-spruce">{item.name}</span>
                <span className="text-sm text-muted">vs</span>
                <span className="font-semibold text-slate">{item.competitor_name}</span>
                <span className="ml-auto text-sm text-muted">{item.category}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section
        id="newsletter"
        className="mt-20 grid gap-8 rounded-2xl bg-spruce px-6 py-10 text-white sm:px-10 sm:py-12 md:grid-cols-2 md:items-center"
      >
        <div>
          <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
            Get each new comparison by email
          </h2>
          <p className="mt-3 max-w-md text-lg leading-snug text-white/85" style={{ fontFamily: "var(--font-body)" }}>
            A short note when a new head-to-head is published, with the verdict up top.
          </p>
        </div>
        <NewsletterForm />
      </section>
    </div>
  );
}
