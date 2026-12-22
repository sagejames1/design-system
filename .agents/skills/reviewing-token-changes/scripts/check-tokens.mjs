// Checks --sj-* variables across the repo for mistakes that fail silently in the browser.
// Run from the repository root:  node .agents/skills/reviewing-token-changes/scripts/check-tokens.mjs
//
// Errors (exit 1):
//   - var(--sj-x) used in src/ but --sj-x is not declared in src/css/base/tokens.css
//   - a brand theme.css sets a --sj-* variable that tokens.css does not declare (typo or renamed token)
//   - a brand sets a --sj-color-* to a literal color in :root without a dark value
//   - a set or component file declares its own --sj-* variable
// Notes (no failure):
//   - tokens declared in tokens.css that nothing in src/ uses

import { readFileSync, readdirSync } from "node:fs";

if (process.argv.includes("--help")) {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).join("\n"));
  process.exit(0);
}

const TOKENS = "src/css/base/tokens.css";
const files = readdirSync("src", { recursive: true })
  .map((f) => `src/${f}`)
  .filter((f) => /\.(css|jsx?)$/.test(f));
const read = (f) => readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
const lineOf = (text, index) => text.slice(0, index).split("\n").length;

// Splits a stylesheet into the text outside and inside its prefers-color-scheme: dark block
function splitDark(css) {
  const start = css.search(/@media\s*\(\s*prefers-color-scheme:\s*dark\s*\)\s*\{/);
  if (start === -1) return { root: css, dark: "" };
  let depth = 0;
  let end = css.indexOf("{", start);
  for (let i = end; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) {
      end = i;
      break;
    }
  }
  return { root: css.slice(0, start) + css.slice(end + 1), dark: css.slice(start, end + 1) };
}

const declarations = (css) => [...css.matchAll(/(--sj-[a-z0-9-]+)\s*:\s*([^;]+);/g)];
const declared = new Set(declarations(read(TOKENS)).map((m) => m[1]));
const used = new Set();
const errors = [];

for (const file of files) {
  const text = read(file);
  for (const m of text.matchAll(/var\(\s*(--sj-[a-z0-9-]+)/g)) {
    used.add(m[1]);
    if (!declared.has(m[1])) errors.push(`${file}:${lineOf(text, m.index)}  ${m[1]} is used but not declared in ${TOKENS}`);
  }
  if (!file.endsWith(".css") || file === TOKENS) continue;
  const isBrand = file.startsWith("src/brands/");
  for (const m of declarations(text)) {
    const where = `${file}:${lineOf(text, m.index)}`;
    if (!isBrand) errors.push(`${where}  ${m[1]} is declared outside tokens.css and brand files`);
    else if (!declared.has(m[1])) errors.push(`${where}  ${m[1]} is not a token in ${TOKENS}; check the spelling or a rename`);
  }
  if (isBrand) {
    const { root, dark } = splitDark(text);
    const darkNames = new Set(declarations(dark).map((m) => m[1]));
    for (const m of declarations(root)) {
      if (m[1].startsWith("--sj-color-") && !m[2].trim().startsWith("var(") && !darkNames.has(m[1])) {
        errors.push(`${file}:${lineOf(text, m.index)}  ${m[1]} has no dark value; set it in the @media (prefers-color-scheme: dark) block too`);
      }
    }
  }
}

const unused = [...declared].filter((name) => !used.has(name));
for (const e of errors) console.log(`FAIL  ${e}`);
if (unused.length) console.log(`note  declared in ${TOKENS} but not used in src/: ${unused.join(", ")}`);
console.log(errors.length ? `\n${errors.length} problem${errors.length > 1 ? "s" : ""}` : "\nTokens OK");
process.exit(errors.length ? 1 : 0);
