// Shared by the site renderer (lib/mdx.tsx) and the publishing pipeline
// (scripts/auto-publish.mjs).
//
// Posts are written by a model from web search results, and MDX can run
// JavaScript at build time. This plugin makes a post inert: it removes
// import/export statements and {expressions}, and it drops every JSX tag
// except the short list of components the site provides.

export const ALLOWED_COMPONENTS = ["AffiliateCTA", "AffiliateDisclosure"];

const EXECUTABLE = new Set([
  "mdxjsEsm",
  "mdxFlowExpression",
  "mdxTextExpression",
]);
const JSX = new Set(["mdxJsxFlowElement", "mdxJsxTextElement"]);

function clean(node) {
  if (!node || !Array.isArray(node.children)) return;
  node.children = node.children.filter((child) => {
    if (EXECUTABLE.has(child.type)) return false;
    if (JSX.has(child.type)) {
      if (!ALLOWED_COMPONENTS.includes(child.name)) return false;
      // Only plain string attributes survive: label="..." yes, label={...} no.
      child.attributes = (child.attributes || []).filter(
        (attr) =>
          attr.type === "mdxJsxAttribute" &&
          (attr.value === null || typeof attr.value === "string"),
      );
      child.children = [];
      return true;
    }
    clean(child);
    return true;
  });
}

export function remarkSafeMdx() {
  return (tree) => clean(tree);
}

const ALLOWED_TAG = new RegExp(
  `^<\\/?(?:${ALLOWED_COMPONENTS.join("|")})\\b`,
);

/**
 * Escapes the characters that make MDX fail to compile when they show up in
 * ordinary prose ("<$20/mo", "{name}"), while leaving fenced code blocks and
 * the allowed component tags alone.
 */
export function escapeMdxText(source) {
  let inFence = false;
  return source
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        return line;
      }
      if (inFence) return line;
      let out = "";
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        const escaped = i > 0 && line[i - 1] === "\\";
        if ((ch === "{" || ch === "}") && !escaped) {
          out += "\\" + ch;
        } else if (ch === "<" && !ALLOWED_TAG.test(line.slice(i))) {
          out += "&lt;";
        } else {
          out += ch;
        }
      }
      return out;
    })
    .join("\n");
}
