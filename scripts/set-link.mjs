#!/usr/bin/env node
// Set a tool's affiliate link in data/affiliates.json without hand-editing JSON.
//
// Usage: node scripts/set-link.mjs "Mangools" "https://mangools.com#your-id"
//        node scripts/set-link.mjs 11 "https://mangools.com#your-id"
//
// The first argument is the tool's name or its id. Every button for that tool,
// in posts already published and in future ones, uses the new link from the
// next deploy.

import { fail, log, readAffiliates, writeAffiliates } from "./lib/engine.mjs";

const [which, url] = process.argv.slice(2);
if (!which || !url) fail('Usage: node scripts/set-link.mjs "Tool name or id" "https://your-affiliate-link"');
if (!/^https:\/\/\S+$/.test(url)) fail("The link must start with https:// and contain no spaces.");

const affiliates = readAffiliates();
const key = which.trim().toLowerCase();
const matches = affiliates.filter((entry) => String(entry.id) === key || entry.name.toLowerCase() === key);
if (matches.length !== 1) {
  fail(
    `Found ${matches.length} tools matching "${which}". Use one of: ` +
      affiliates.map((entry) => `${entry.id} (${entry.name})`).join(", "),
  );
}

const [item] = matches;
const previous = item.affiliate_url;
item.affiliate_url = url;
writeAffiliates(affiliates);
log(`${item.name}: affiliate link set${/^https?:/.test(previous) ? " (replaced an earlier link)" : ""}. Commit data/affiliates.json to put it live.`);
