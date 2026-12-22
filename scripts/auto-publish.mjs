#!/usr/bin/env node
// Research one queued tool, write its comparison article, and publish it.
//
//   1. Take the first item in data/affiliates.json with status "queued".
//   2. Search the vendors' own sites, then review sites (Tavily).
//   3. Have Claude write the article from that research and nothing else.
//   4. Check structure, then check every number against the sources.
//   5. Save content/posts/<slug>.mdx, mark the item "published", and leave a
//      note for distribute.mjs.
//
// The research, writing and checking live in scripts/lib/pipeline.mjs.
//
// Usage: node scripts/auto-publish.mjs

import fs from "node:fs";
import path from "node:path";
import {
  POSTS_DIR,
  clearState,
  fail,
  loadEnv,
  log,
  readAffiliates,
  setOutput,
  stepSummary,
  writeAffiliates,
  writeState,
} from "./lib/engine.mjs";
import { flagForReview, producePost, summarise } from "./lib/pipeline.mjs";

async function main() {
  loadEnv();
  clearState(); // a stale note must never cause yesterday's post to be re-shared

  const affiliates = readAffiliates();
  const item = affiliates.find((entry) => entry.status === "queued");
  if (!item) {
    log("Nothing is queued in data/affiliates.json. Nothing to publish.");
    stepSummary("### Nothing to publish\n\nThe queue is empty. The weekly refill adds new comparisons when it runs.");
    return;
  }

  if (!process.env.TAVILY_API_KEY) fail("TAVILY_API_KEY is not set.");
  if (!process.env.ANTHROPIC_API_KEY) fail("ANTHROPIC_API_KEY is not set.");

  log(`Next in queue: ${item.target_keyword} (id ${item.id})`);
  if (!/^https?:\/\//.test(item.affiliate_url)) {
    log(
      `Note: affiliate_url for ${item.name} is still a placeholder. The post's buttons will point to ` +
        `the vendor's own site until you paste the real link into data/affiliates.json.`,
    );
  }

  let result;
  try {
    result = await producePost(item);
  } catch (error) {
    fail(`${error.message} Nothing was published and "${item.name}" stays queued.`);
  }

  fs.mkdirSync(POSTS_DIR, { recursive: true });
  const postPath = path.join(POSTS_DIR, `${item.slug}.mdx`);
  const replaced = fs.existsSync(postPath);
  fs.writeFileSync(postPath, result.file);
  log(`${replaced ? "Replaced" : "Wrote"} content/posts/${item.slug}.mdx (${result.words} words)`);

  item.status = "published";
  writeAffiliates(affiliates);
  log(`Marked "${item.name}" as published in data/affiliates.json`);

  writeState({
    slug: item.slug,
    title: result.title,
    description: result.description,
    verdict: result.verdict,
    tool: item.name,
    competitor: item.competitor_name,
    category: item.category,
  });

  const left = affiliates.filter((entry) => entry.status === "queued").length;
  stepSummary(summarise(result, `Published: ${result.title}`) + `\n${left} comparison(s) left in the queue.`);
  setOutput({ published: "true", slug: item.slug, title: result.title });
  await flagForReview(result, "Published");
}

main().catch((error) => fail(error.stack || String(error)));
