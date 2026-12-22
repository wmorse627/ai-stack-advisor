// Helpers shared by auto-publish.mjs and distribute.mjs.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const AFFILIATES_PATH = path.join(ROOT, "data", "affiliates.json");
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

export function readAffiliates() {
  return JSON.parse(fs.readFileSync(AFFILIATES_PATH, "utf8"));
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

/** Parses JSON that may be wrapped in a code fence. Returns null when it is not valid JSON. */
export function parseJson(text) {
  if (!text) return null;
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}
