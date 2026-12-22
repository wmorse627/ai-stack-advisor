import Link from "next/link";
import type { PostMeta } from "@/lib/posts";
import { formatDate } from "@/lib/site";

/**
 * The site's signature element: a comparison shown as two halves of one panel,
 * the reviewed tool on spruce and its rival on slate, joined by a "vs" token.
 */
export function Matchup({ post, size = "lead" }: { post: PostMeta; size?: "lead" | "compact" }) {
  const lead = size === "lead";
  const name = lead
    ? "text-[clamp(2.25rem,6.2vw,4.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em]"
    : "text-3xl font-extrabold leading-none tracking-tight";
  const pad = lead ? "px-6 py-10 sm:px-10 sm:py-16" : "px-6 py-8";

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-surface">
      <Link href={`/posts/${post.slug}`} className="group block" aria-label={post.title}>
        <div className="relative grid sm:grid-cols-2">
          <div className={`bg-spruce text-white ${pad}`}>
            <p className="text-sm font-medium text-white/75">Reviewed</p>
            <p className={`mt-2 break-words ${name}`}>{post.tool}</p>
          </div>
          <div className={`bg-slate-wash text-slate sm:text-right ${pad}`}>
            <p className="text-sm font-medium text-slate/80">Compared against</p>
            <p className={`mt-2 break-words ${name}`}>{post.competitor}</p>
          </div>
          <span
            aria-hidden
            className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-marigold font-extrabold text-ink ring-4 ring-surface ${
              lead ? "h-14 w-14 text-lg sm:h-16 sm:w-16 sm:text-xl" : "h-11 w-11 text-sm"
            }`}
          >
            vs
          </span>
        </div>
        <div
          className={`grid gap-3 border-t border-line ${
            lead ? "px-6 py-6 sm:grid-cols-[1fr_auto] sm:items-end sm:px-10" : "px-6 py-5"
          }`}
        >
          <div>
            <p
              className={`max-w-3xl leading-snug ${lead ? "text-xl sm:text-2xl" : "text-lg"}`}
              style={{ fontFamily: "var(--font-body)" }}
            >
              {post.verdict}
            </p>
            <p className="mt-3 text-sm text-muted">
              {post.category}, updated <time dateTime={post.date}>{formatDate(post.date)}</time>,{" "}
              {post.readingMinutes} min read
            </p>
          </div>
          <span className="text-base font-bold text-spruce underline decoration-2 underline-offset-4 group-hover:text-spruce-deep">
            Read the comparison
          </span>
        </div>
      </Link>
    </article>
  );
}
