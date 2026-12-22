import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { siteUrl } from "@/lib/site";

// Rebuilt on every deploy, so a newly published post is in the sitemap as
// soon as the daily engine's commit goes live.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const posts = getAllPosts();
  const newest = posts[0]?.date;

  return [
    {
      url: base,
      lastModified: newest ? new Date(`${newest}T12:00:00Z`) : undefined,
      changeFrequency: "daily",
      priority: 1,
    },
    { url: `${base}/disclosure`, changeFrequency: "yearly", priority: 0.2 },
    ...posts.map((post) => ({
      url: `${base}/posts/${post.slug}`,
      lastModified: new Date(`${post.date}T12:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
