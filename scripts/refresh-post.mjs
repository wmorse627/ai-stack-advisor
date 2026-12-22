#!/usr/bin/env node
// Re-research and rewrite the oldest post that is due for a refresh.
//
// Prices and plans change, so a comparison written months ago drifts out of
// date. Each run picks the one published post with the oldest date that is
// more than REFRESH_AFTER_DAYS old (default 90) and runs it through the same
// research, writing and fact-check pipeline as a new post. The slug and URL
// stay the same; the date, title year and content are updated.
//
// A post with `locked: true` in its frontmatter is never refreshed. Use that
// for posts you have edited by hand and want to keep.
//
// Usage: node scripts/refresh-post.mjs

import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  POSTS_DIR,
  fail,
  loadEnv,
  log,
  readAffiliates,
  setOutput,
  stepSummary,
} from "./lib/engine.mjs";
import { flagForReview, producePost, summarise } from "./lib/pipeline.mjs";

function isoDate(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value ?? "");
  return /^\d{4}-\d{2}-\d{2}/.test(text) ? text.slice(0, 10) : null;
}

async function main() {
  loadEnv();

  const maxAgeDays = Number(process.env.REFRESH_AFTER_DAYS || 90);
  if (!Number.isFinite(maxAgeDays) || maxAgeDays < 1) fail("REFRESH_AFTER_DAYS must be a positive number.");
  const cutoff = new Date(Date.now() - maxAgeDays * 86_400_000).toISOString().slice(0, 10);

  const affiliates = readAffiliates();
  const files = fs.existsSync(POSTS_DIR) ? fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx")) : [];

  const due = [];
  for (const file of files) {
    const { data } = matter(fs.readFileSync(path.join(POSTS_DIR, file), "utf8"));
    const date = isoDate(data.date);
    if (!date || date > cutoff) continue;
    if (data.locked === true) continue;
    const item = affiliates.find((entry) => String(entry.id) === String(data.affiliateId));
    // Only posts the engine can rebuild: they need a queue entry to research from.
    if (!item || item.status !== "published") continue;
    due.push({ file, date, item });
  }

  if (due.length === 0) {
    log(`No post is older than ${maxAgeDays} days. Nothing to refresh.`);
    stepSummary(`### Nothing to refresh\n\nNo unlocked post is older than ${maxAgeDays} days.`);
    return;
  }

  due.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.file.localeCompare(b.file)));
  const { file, date, item } = due[0];

  if (!process.env.TAVILY_API_KEY) fail("TAVILY_API_KEY is not set.");
  if (!process.env.ANTHROPIC_API_KEY) fail("ANTHROPIC_API_KEY is not set.");

  log(`Refreshing ${file} (last updated ${date}). ${due.length - 1} more post(s) are due after this one.`);

  let result;
  try {
    result = await producePost(item);
  } catch (error) {
    fail(`${error.message} ${file} was left as it is.`);
  }

  fs.writeFileSync(path.join(POSTS_DIR, file), result.file);
  log(`Rewrote content/posts/${file} (${result.words} words)`);

  stepSummary(summarise(result, `Refreshed: ${result.title}`) + `\nPrevious version dated ${date}.`);
  setOutput({ refreshed: "true", slug: item.slug, title: result.title });
  await flagForReview(result, "Refreshed");
}

main().catch((error) => fail(error.stack || String(error)));
