# AI Stack Advisor

A Next.js (App Router) + Tailwind + MDX comparison site with a daily pipeline
that researches one queued tool, writes its comparison article, and publishes
it by committing to `main`.

To put it live, follow [DEPLOY.md](DEPLOY.md).

## Layout

```
data/affiliates.json            The queue: tools, their affiliate links and status
data/official-sites.json        Websites of the original 15 tools
data/competitor-sites.json      Websites of their competitors
content/posts/*.mdx             Published comparisons (frontmatter + Markdown)
scripts/auto-publish.mjs        Publish the next queued comparison
scripts/refresh-post.mjs        Re-research the oldest post that is due
scripts/refill-queue.mjs        Add new comparisons when the queue runs low
scripts/distribute.mjs          Social summary (Claude) -> SOCIAL_WEBHOOK_URL
scripts/alert.mjs               Send a message to ALERT_WEBHOOK_URL
scripts/set-link.mjs            Set a tool's affiliate link by name
scripts/lib/pipeline.mjs        Vendor-first research -> write -> fact check
scripts/lib/engine.mjs          Shared helpers (search, Claude, files, alerts)
.github/workflows/daily-engine.yml    One new post a day
.github/workflows/refresh-posts.yml   One refreshed post a week
.github/workflows/refill-queue.yml    Weekly queue top-up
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
locked: true                # optional; the weekly refresh will not rewrite this post
---
```

Two components are available in the body: `<AffiliateDisclosure />` and
`<AffiliateCTA label="..." />`. Any other JSX, and any `{expression}`, is
stripped when the page is built.
