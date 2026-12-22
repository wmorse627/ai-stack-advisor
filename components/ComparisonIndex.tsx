"use client";

import Link from "next/link";
import { useState } from "react";
import type { PostMeta } from "@/lib/posts";

const ALL = "All";

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Category pills plus the filtered list of comparisons. */
export function ComparisonIndex({ posts }: { posts: PostMeta[] }) {
  const [active, setActive] = useState(ALL);
  const categories = [ALL, ...Array.from(new Set(posts.map((p) => p.category))).sort()];
  const visible = active === ALL ? posts : posts.filter((p) => p.category === active);

  return (
    <div>
      <div role="group" aria-label="Filter comparisons by category" className="flex flex-wrap gap-2">
        {categories.map((category) => {
          const selected = category === active;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={selected}
              onClick={() => setActive(category)}
              className={
                selected
                  ? "rounded-full border border-spruce bg-spruce px-4 py-1.5 text-sm font-semibold text-white"
                  : "rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium text-ink hover:border-spruce hover:text-spruce"
              }
            >
              {category}
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "comparison" : "comparisons"}
        {active === ALL ? "" : ` in ${active}`}
      </p>

      <ul className="mt-6 border-t border-line">
        {visible.map((post) => (
          <li key={post.slug} className="border-b border-line">
            <Link
              href={`/posts/${post.slug}`}
              className="group grid gap-x-8 gap-y-2 py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto] md:items-baseline"
            >
              <h3 className="text-2xl font-bold leading-tight tracking-tight">
                <span className="text-spruce group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
                  {post.tool}
                </span>{" "}
                <span className="text-base font-medium text-muted">vs</span>{" "}
                <span className="text-slate">{post.competitor}</span>
              </h3>
              <p className="font-body text-[1.0625rem] leading-snug text-ink/85" style={{ fontFamily: "var(--font-body)" }}>
                {post.verdict}
              </p>
              <p className="text-sm text-muted md:text-right">
                {post.category}
                <br className="hidden md:block" />
                <span className="md:hidden">, </span>
                <time dateTime={post.date}>{shortDate(post.date)}</time>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
