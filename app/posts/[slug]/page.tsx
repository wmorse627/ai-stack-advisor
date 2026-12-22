import type { ComponentPropsWithoutRef } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AffiliateCTA,
  AffiliateDisclosure,
  MobileToolBar,
  ToolCard,
} from "@/components/Affiliate";
import { Matchup } from "@/components/Matchup";
import { NewsletterForm } from "@/components/NewsletterForm";
import { QuickVerdict } from "@/components/QuickVerdict";
import { resolveToolLink } from "@/lib/affiliates";
import { ScrollTable, renderMdx } from "@/lib/mdx";
import {
  categorySlug,
  getAllPosts,
  getHeadings,
  getPicks,
  getPost,
  getRelated,
  getVerdictId,
  toMeta,
  type Heading,
} from "@/lib/posts";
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
    // The share image comes from opengraph-image.tsx in this folder.
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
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
                ? "font-semibold text-ink hover:text-brand hover:underline"
                : "text-muted hover:text-brand hover:underline"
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
  const picks = getPicks(post);
  const verdictId = getVerdictId(post.body);
  const related = getRelated(post, 2).map(toMeta);
  const pageUrl = `${siteUrl()}/posts/${post.slug}`;

  const toolName = post.tool;

  // The comparison table is where readers decide, so a pricing link sits right under it.
  function ComparisonTable(props: ComponentPropsWithoutRef<"table">) {
    return (
      <>
        <ScrollTable {...props} />
        {link ? (
          <p className="-mt-3 text-[0.9375rem] text-muted" style={{ fontFamily: "var(--font-display)" }}>
            <a href={link.href} target="_blank" rel={link.sponsored ? "sponsored nofollow noopener" : "noopener"}>
              Check current {toolName} pricing
            </a>
            {link.sponsored ? " (affiliate link)" : ""}
          </p>
        ) : null}
      </>
    );
  }

  const content = await renderMdx(post.body, {
    AffiliateDisclosure,
    AffiliateCTA: (props: { label?: string }) => (
      <AffiliateCTA link={link} tool={post.tool} defaultLabel={ctaLabel} label={props.label} />
    ),
    table: ComparisonTable,
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    mainEntityOfPage: pageUrl,
    image: `${pageUrl}/opengraph-image`,
    author: { "@type": "Organization", name: SITE_NAME },
    publisher: { "@type": "Organization", name: SITE_NAME },
  };

  const shareText = encodeURIComponent(post.title);
  const shareUrl = encodeURIComponent(pageUrl);
  const shareLinks = [
    { name: "X", href: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}` },
    { name: "Email", href: `mailto:?subject=${shareText}&body=${shareUrl}` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-28 sm:px-8 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <header className="max-w-4xl pb-8 pt-10 sm:pt-14">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/#comparisons" className="underline underline-offset-4 hover:text-brand">
            Comparisons
          </Link>
          <span aria-hidden className="px-2">
            /
          </span>
          <Link
            href={`/category/${categorySlug(post.category)}`}
            className="underline underline-offset-4 hover:text-brand"
          >
            {post.category}
          </Link>
        </nav>
        <h1 className="mt-4 text-4xl font-extrabold leading-[1.04] tracking-[-0.03em] text-brand-deep sm:text-[3.5rem]">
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

      <div className="mb-10">
        <QuickVerdict
          tool={post.tool}
          competitor={post.competitor}
          verdict={post.verdict}
          picks={picks}
          link={link}
          ctaLabel={ctaLabel}
          verdictId={verdictId}
        />
      </div>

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

          <div className="mt-12 max-w-[44rem] space-y-8">
            <p className="flex flex-wrap items-baseline gap-x-5 gap-y-2 border-t border-line pt-6 text-base">
              <span className="font-semibold text-ink">Share this comparison</span>
              {shareLinks.map((share) => (
                <a
                  key={share.name}
                  href={share.href}
                  target={share.name === "Email" ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="font-medium text-brand underline underline-offset-4 hover:text-brand-deep"
                >
                  {share.name}
                </a>
              ))}
            </p>

            <section aria-labelledby="article-newsletter" className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <h2 id="article-newsletter" className="text-2xl font-extrabold tracking-tight text-brand-deep">
                Deciding on other tools too?
              </h2>
              <p className="mb-5 mt-2 text-lg leading-snug text-ink/85" style={{ fontFamily: "var(--font-body)" }}>
                Get each new comparison by email, with the verdict up top.
              </p>
              <NewsletterForm tone="light" />
            </section>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <ToolCard link={link} tool={post.tool} label={ctaLabel} verdict="" />
            {headings.length > 0 ? (
              <nav aria-label="Table of contents">
                <p className="mb-3 text-base font-bold text-brand-deep">On this page</p>
                <TableOfContents headings={headings} />
              </nav>
            ) : null}
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related" className="mt-20">
          <h2 id="related" className="text-3xl font-extrabold tracking-tight text-brand-deep">
            Compare next
          </h2>
          <div className={`mt-6 grid gap-6 ${related.length > 1 ? "lg:grid-cols-2" : ""}`}>
            {related.map((other) => (
              <Matchup key={other.slug} post={other} size="compact" />
            ))}
          </div>
        </section>
      ) : null}

      <MobileToolBar link={link} tool={post.tool} label={ctaLabel} />
    </div>
  );
}
