# AI Stack Advisor

A Next.js (App Router) + Tailwind + MDX comparison site with a daily pipeline
that researches one queued tool, writes its comparison article, and publishes
it by committing to `main`.

To put it live, follow [DEPLOY.md](DEPLOY.md).

## Layout

```
data/affiliates.json            The queue: 15 tools, their affiliate links and status
data/official-sites.json        Vendor websites, used until an affiliate link is set
content/posts/*.mdx             Published comparisons (frontmatter + Markdown)
scripts/auto-publish.mjs        Research (Tavily) -> write (Claude) -> validate -> save
scripts/distribute.mjs          Social summary (Claude) -> SOCIAL_WEBHOOK_URL
scripts/lib/engine.mjs          Shared helpers for the two scripts
.github/workflows/daily-engine.yml   Runs the pipeline daily and on demand
app/page.tsx                    Homepage: featured comparisons, category filter, newsletter
app/posts/[slug]/page.tsx       Article page: table of contents, sticky CTA, SEO metadata
app/sitemap.ts, app/robots.ts   sitemap.xml and robots.txt
app/api/subscribe/route.ts      Forwards newsletter signups to NEWSLETTER_WEBHOOK_URL
components/Affiliate.tsx        Disclosure banner, in-article CTA, sidebar card, mobile bar
lib/                            Post loading, MDX rendering, affiliate link lookup
```

## Writing a post by hand

Add `content/posts/<slug>.mdx` with this frontmatter:

```yaml
---
title: "Tool vs Rival: Which is Better in 2026?"
description: "One or two sentences for search results."
verdict: "One or two sentences shown on the homepage and in the sidebar."
date: "2026-12-22"
slug: "tool-vs-rival"
category: "AI Writing"
tool: "Tool"
competitor: "Rival"
keyword: "Tool vs Rival"
affiliateId: "2"            # id in data/affiliates.json; decides where buttons go
ctaLabel: "Try Tool free"   # optional button text
featured: true              # optional; pins the post to the top of the homepage
---
```

Two components are available in the body: `<AffiliateDisclosure />` and
`<AffiliateCTA label="..." />`. Any other JSX, and any `{expression}`, is
stripped when the page is built.
