import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";

const POSTS_DIR = path.join(process.cwd(), "content", "posts");

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  verdict: string;
  date: string;
  category: string;
  tool: string;
  competitor: string;
  keyword: string;
  affiliateId?: string;
  ctaLabel?: string;
  /** Optional. A post with featured: true in its frontmatter leads the homepage. */
  featured: boolean;
  readingMinutes: number;
};

export type Post = PostMeta & { body: string };

export type Heading = { depth: 2 | 3; text: string; id: string };

function toIsoDate(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value ?? "");
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : "1970-01-01";
}

function readPost(file: string): Post {
  const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const slug = String(data.slug || file.replace(/\.mdx$/, ""));
  const words = content.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: String(data.title || slug),
    description: String(data.description || ""),
    verdict: String(data.verdict || data.description || ""),
    date: toIsoDate(data.date),
    category: String(data.category || "Comparisons"),
    tool: String(data.tool || ""),
    competitor: String(data.competitor || ""),
    keyword: String(data.keyword || ""),
    affiliateId: data.affiliateId ? String(data.affiliateId) : undefined,
    ctaLabel: data.ctaLabel ? String(data.ctaLabel) : undefined,
    featured: data.featured === true,
    readingMinutes: Math.max(1, Math.round(words / 230)),
    body: content,
  };
}

export function getAllPosts(): Post[] {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith(".mdx"))
    .map(readPost)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
}

export function getPost(slug: string): Post | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function toMeta(post: Post): PostMeta {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { body, ...meta } = post;
  return meta;
}

/** h2/h3 headings with the same ids rehype-slug gives them in the rendered page. */
export function getHeadings(body: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let inFence = false;
  for (const line of body.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const text = match[2]
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[*_`~]/g, "")
      .replace(/\\([{}<>])/g, "$1")
      .trim();
    headings.push({
      depth: match[1].length as 2 | 3,
      text,
      id: slugger.slug(text),
    });
  }
  return headings;
}

// ------------------------------------------------------------ categories

export function categorySlug(category: string): string {
  return category
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type CategorySummary = { name: string; slug: string; posts: Post[] };

/** Categories that have at least one published comparison, largest first. */
export function getCategories(): CategorySummary[] {
  const byName = new Map<string, Post[]>();
  for (const post of getAllPosts()) {
    byName.set(post.category, [...(byName.get(post.category) ?? []), post]);
  }
  return [...byName.entries()]
    .map(([name, posts]) => ({ name, slug: categorySlug(name), posts }))
    .sort((a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name));
}

// ------------------------------------------------- quick verdict and links

function stripInline(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`~]/g, "")
    .replace(/\\([{}<>])/g, "$1")
    .replace(/&lt;/g, "<")
    .trim();
}

/** The bullet list that follows a "## Who should choose <name>" heading. */
function bulletsUnder(body: string, name: string, max: number): string[] {
  const lines = body.split("\n");
  const wanted = `who should choose ${name}`.toLowerCase();
  const start = lines.findIndex((line) => /^##\s+/.test(line) && stripInline(line.replace(/^#+\s+/, "")).toLowerCase() === wanted);
  if (start === -1) return [];
  const bullets: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^#{1,6}\s/.test(line)) break;
    const match = /^\s*[-*]\s+(.+)$/.exec(line);
    if (match) bullets.push(stripInline(match[1]));
    if (bullets.length >= max) break;
  }
  return bullets;
}

export type Picks = { tool: string[]; competitor: string[] };

/**
 * "X is the better pick for..." bullets for the summary box at the top of an article,
 * read from the article's own "Who should choose" sections so the box can
 * never say something the article does not.
 */
export function getPicks(post: Post): Picks {
  return {
    tool: bulletsUnder(post.body, post.tool, 3),
    competitor: bulletsUnder(post.body, post.competitor, 3),
  };
}

/** Id of the article's verdict heading, for the "full verdict" jump link. */
export function getVerdictId(body: string): string | null {
  return getHeadings(body).find((heading) => /^verdict\b/i.test(heading.text))?.id ?? null;
}

/** Other comparisons to read next: same category first, then the newest. */
export function getRelated(post: Post, limit = 3): Post[] {
  const others = getAllPosts().filter((other) => other.slug !== post.slug);
  const sameCategory = others.filter((other) => other.category === post.category);
  const rest = others.filter((other) => other.category !== post.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
