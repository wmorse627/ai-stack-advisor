import { getAllPosts, getPost } from "@/lib/posts";
import { OG_SIZE, matchupImage } from "@/lib/og";

export const alt = "Side-by-side software comparison";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return matchupImage("This tool", "That tool", "Which should you pay for?");
  return matchupImage(post.tool, post.competitor, `Which is better in ${post.date.slice(0, 4)}?`);
}
