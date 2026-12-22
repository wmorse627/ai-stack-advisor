import type { NextConfig } from "next";

// Every page on this site is generated at build time from files in
// content/posts, so the classic static model is used: the build is the
// publish step, and a push to main is what puts a new post live.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
