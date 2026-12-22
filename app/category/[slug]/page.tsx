import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Matchup } from "@/components/Matchup";
import { getQueued } from "@/lib/affiliates";
import { getCategories, toMeta } from "@/lib/posts";
import { SITE_NAME } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// One page per category that has at least one published comparison.
export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategories().find((entry) => entry.slug === slug);
  if (!category) return {};
  const tools = category.posts.map((post) => post.tool).slice(0, 4).join(", ");
  const title = `${category.name} tools compared`;
  const description = `Side-by-side comparisons of ${category.name.toLowerCase()} tools, including ${tools}. Current pricing, features and a verdict on who each one suits.`;
  return {
    title,
    description,
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: { title: `${title} | ${SITE_NAME}`, description, url: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const categories = getCategories();
  const category = categories.find((entry) => entry.slug === slug);
  if (!category) notFound();

  const posts = category.posts.map(toMeta);
  const published = new Set(posts.map((post) => post.slug));
  const comingUp = getQueued(50).filter((item) => item.category === category.name && !published.has(item.slug));
  const others = categories.filter((entry) => entry.slug !== category.slug);

  return (
    <div className="mx-auto max-w-6xl px-5 sm:px-8">
      <header className="max-w-4xl pb-10 pt-10 sm:pt-14">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/#comparisons" className="underline underline-offset-4 hover:text-brand">
            Comparisons
          </Link>
          <span aria-hidden className="px-2">
            /
          </span>
          <span>{category.name}</span>
        </nav>
        <h1 className="mt-4 text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-brand-deep sm:text-[3.5rem]">
          {category.name} tools compared
        </h1>
        <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink/85" style={{ fontFamily: "var(--font-body)" }}>
          {posts.length === 1
            ? "One head-to-head so far, with current pricing and a verdict on who each tool suits."
            : `${posts.length} head-to-heads, each with current pricing and a verdict on who each tool suits.`}
        </p>
      </header>

      <div className="space-y-6">
        {posts.map((post, index) => (
          <Matchup key={post.slug} post={post} size={index === 0 ? "lead" : "compact"} />
        ))}
      </div>

      {comingUp.length > 0 ? (
        <section className="pt-16" aria-labelledby="coming-up">
          <h2 id="coming-up" className="text-xl font-bold tracking-tight text-brand-deep">
            Coming up in {category.name}
          </h2>
          <ul className="mt-4 grid gap-x-8 gap-y-2 text-lg sm:grid-cols-2">
            {comingUp.map((item) => (
              <li key={item.id} className="flex items-baseline gap-2 border-b border-line py-2.5">
                <span className="font-semibold text-brand">{item.name}</span>
                <span className="text-sm text-muted">vs</span>
                <span className="font-semibold text-rival">{item.competitor_name}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="pt-16" aria-labelledby="other-categories">
          <h2 id="other-categories" className="text-xl font-bold tracking-tight text-brand-deep">
            Other categories
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {others.map((entry) => (
              <li key={entry.slug}>
                <Link
                  href={`/category/${entry.slug}`}
                  className="inline-block rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium text-ink hover:border-brand hover:text-brand"
                >
                  {entry.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
