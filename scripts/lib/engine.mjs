// Helpers shared by every script in scripts/.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const AFFILIATES_PATH = path.join(ROOT, "data", "affiliates.json");
export const OFFICIAL_SITES_PATH = path.join(ROOT, "data", "official-sites.json");
export const COMPETITOR_SITES_PATH = path.join(ROOT, "data", "competitor-sites.json");
export const POSTS_DIR = path.join(ROOT, "content", "posts");
export const STATE_PATH = path.join(ROOT, ".engine", "last-published.json");

export const DEFAULT_MODEL = "claude-sonnet-5-6";

/** Loads .env.local / .env for local runs. In GitHub Actions the secrets are already in the environment. */
export function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    const full = path.join(ROOT, file);
    if (fs.existsSync(full) && typeof process.loadEnvFile === "function") {
      process.loadEnvFile(full);
    }
  }
}

export function log(message) {
  console.log(`[engine] ${message}`);
}

export function fail(message) {
  console.error(`[engine] ERROR: ${message}`);
  process.exit(1);
}

export function siteUrl() {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

function readJson(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function readAffiliates() {
  return readJson(AFFILIATES_PATH, []);
}

/** Writes the list back one tool per line, the same layout the file started with, so diffs stay one line long. */
export function writeAffiliates(items) {
  const lines = items.map((item) => {
    const fields = Object.entries(item)
      .map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`)
      .join(", ");
    return `  { ${fields} }`;
  });
  fs.writeFileSync(AFFILIATES_PATH, `[\n${lines.join(",\n")}\n]\n`);
}

function isHttpUrl(value) {
  return typeof value === "string" && /^https?:\/\/\S+$/i.test(value);
}

/**
 * The vendors' own websites for a queue item. Items added by refill-queue.mjs
 * carry official_url / competitor_url themselves; the original 15 are looked
 * up in data/official-sites.json and data/competitor-sites.json by id.
 */
export function vendorSites(item) {
  const official = readJson(OFFICIAL_SITES_PATH, {});
  const competitors = readJson(COMPETITOR_SITES_PATH, {});
  const tool = isHttpUrl(item.official_url) ? item.official_url : official[item.id];
  const competitor = isHttpUrl(item.competitor_url) ? item.competitor_url : competitors[item.id];
  return {
    tool: isHttpUrl(tool) ? tool : null,
    competitor: isHttpUrl(competitor) ? competitor : null,
  };
}

/** "https://www.jasper.ai/pricing" -> "jasper.ai" */
export function baseDomain(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function readState() {
  if (!fs.existsSync(STATE_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(STATE_PATH, "utf8"));
  } catch {
    return null;
  }
}

export function writeState(state) {
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n");
}

export function clearState() {
  fs.rmSync(STATE_PATH, { force: true });
}

// ------------------------------------------------------------------ Tavily

/**
 * One web search. `domains` restricts results to those sites (used to read a
 * vendor's own pricing pages). Returns [] instead of throwing when
 * `optional` is set, so one failed vendor lookup does not sink a whole run.
 */
export async function tavilySearch(query, { domains, maxResults = 5, depth = "advanced", optional = false } = {}) {
  const base = (process.env.TAVILY_BASE_URL || "https://api.tavily.com").replace(/\/+$/, "");
  const body = { query, search_depth: depth, max_results: maxResults, include_answer: false };
  if (domains?.length) body.include_domains = domains;

  try {
    const response = await fetch(`${base}/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.TAVILY_API_KEY}`,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      throw new Error(`Tavily search failed (${response.status}) for "${query}": ${detail}`);
    }
    const data = await response.json();
    return (data.results || []).map((result) => ({
      query,
      title: String(result.title || "").trim(),
      url: String(result.url || "").trim(),
      content: String(result.content || "").replace(/\s+/g, " ").trim(),
    }));
  } catch (error) {
    if (!optional) throw error;
    log(`Search skipped: ${error.message}`);
    return [];
  }
}

// ------------------------------------------------------------------ Claude

let client;

/** One Claude call that returns the text of the reply. The SDK retries rate limits and transient errors itself. */
export async function askClaude({ system, prompt, maxTokens }) {
  client ??= new Anthropic({ maxRetries: 4 });
  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: prompt }],
  });
  if (response.stop_reason === "max_tokens") {
    throw new Error("Claude's reply was cut off at the token limit.");
  }
  return response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();
}

/** Pulls the contents of <tag>...</tag> out of a model reply. */
export function extractTag(text, tag) {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(text);
  return match ? match[1].trim() : null;
}

/** Parses JSON that may be wrapped in a code fence or have text around it. Returns null when no valid JSON is found. */
export function parseJson(text) {
  if (!text) return null;
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.search(/[{[]/);
    const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

// --------------------------------------------------- reporting and alerts

/** Adds Markdown to the run's summary page in GitHub Actions. Does nothing locally. */
export function stepSummary(markdown) {
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown + "\n\n");
  }
}

export function setOutput(values) {
  if (!process.env.GITHUB_OUTPUT) return;
  const lines = Object.entries(values).map(([key, value]) => `${key}=${String(value).replace(/\r?\n/g, " ")}`);
  fs.appendFileSync(process.env.GITHUB_OUTPUT, lines.join("\n") + "\n");
}

function runUrl() {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  return GITHUB_SERVER_URL && GITHUB_REPOSITORY && GITHUB_RUN_ID
    ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`
    : null;
}

/**
 * Sends a short message to ALERT_WEBHOOK_URL (a Slack, Discord, Zapier or Make
 * hook). Used for failed runs and for things that need a person, such as new
 * tools in the queue. Never throws: an alert that cannot be sent must not
 * change the outcome of the run. Does nothing when the variable is unset.
 */
export async function notify(text) {
  const webhook = process.env.ALERT_WEBHOOK_URL;
  if (!webhook) return false;
  const url = runUrl();
  const message = url ? `${text}\n${url}` : text;
  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // "text" is what Slack reads, "content" is what Discord reads.
      body: JSON.stringify({ text: message, content: message, source: "ai-stack-advisor", run_url: url }),
    });
    if (!response.ok) log(`Alert webhook answered ${response.status}.`);
    return response.ok;
  } catch (error) {
    log(`Alert webhook could not be reached: ${error.message}`);
    return false;
  }
}
