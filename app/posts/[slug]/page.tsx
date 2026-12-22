import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AffiliateCTA,
  AffiliateDisclosure,
  MobileToolBar,
  ToolCard,
} from "@/components/Affiliate";
import { resolveToolLink } from "@/lib/affiliates";
import { renderMdx } from "@/lib/mdx";
import { getAllPosts, getHeadings, getPost, type Heading } from "@/lib/posts";
import { SITE_NAME, formatDate, siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Only slugs that exist in content/posts are built; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  const url = `/posts/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    keywords: [post.keyword, post.tool, post.competitor, post.category].filter(Boolean),
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      siteName: SITE_NAME,
      publishedTime: post.date,
      modifiedTime: post.date,
      section: post.category,
    },
    twitter: { card: "summary", title: post.title, description: post.description },
  };
}

function TableOfContents({ headings }: { headings: Heading[] }) {
  return (
    <ol className="space-y-2 text-[0.9375rem] leading-snug">
      {headings.map((heading) => (
        <li key={heading.id} className={heading.depth === 3 ? "pl-4" : ""}>
          <a
            href={`#${heading.id}`}
            className={
              heading.depth === 2
                ? "font-semibold text-ink hover:text-spruce hover:underline"
                : "text-muted hover:text-spruce hover:underline"
            }
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const link = resolveToolLink(post.affiliateId);
  const ctaLabel = post.ctaLabel || `Try ${post.tool} free`;
  const headings = getHeadings(post.body);

  const content = await renderMdx(post.body, {
    AffiliateDisclosure,
    AffiliateCTA: (props: { label?: string }) => (
      <AffiliateCTA link={link} tool={post.tool} defaultLabel={ctaLabel} label={props.label} />
    ),
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    mainEntityOfPage: `${siteUrl()}/posts/${post.slug}`,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
  };

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="max-w-4xl pb-8 pt-10 sm:pt-14">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/#comparisons" className="underline underline-offset-4 hover:text-spruce">
            Comparisons
          </Link>
          <span aria-hidden className="px-2">
            /
          </span>
          <span>{post.category}</span>
        </nav>
        <h1 className="mt-4 text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-spruce-deep sm:text-[3.5rem]">
          {post.title}
        </h1>
        <p className="mt-5 max-w-3xl text-xl leading-relaxed text-ink/85" style={{ fontFamily: "var(--font-body)" }}>
          {post.description}
        </p>
        <p className="mt-4 text-sm text-muted">
          Updated <time dateTime={post.date}>{formatDate(post.date)}</time>, {post.readingMinutes} min
          read
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0">
          {headings.length > 0 ? (
            <details className="mb-8 rounded-lg border border-line bg-surface px-4 py-3 lg:hidden">
              <summary className="cursor-pointer text-base font-semibold">On this page</summary>
              <nav aria-label="Table of contents" className="pb-2 pt-4">
                <TableOfContents headings={headings} />
              </nav>
            </details>
          ) : null}

          <article className="article">{content}</article>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <ToolCard link={link} tool={post.tool} label={ctaLabel} verdict={post.verdict} />
            {headings.length > 0 ? (
              <nav aria-label="Table of contents">
                <p className="mb-3 text-base font-bold text-spruce-deep">On this page</p>
                <TableOfContents headings={headings} />
              </nav>
            ) : null}
          </div>
        </aside>
      </div>

      <MobileToolBar link={link} tool={post.tool} label={ctaLabel} />
    </div>
  );
}
