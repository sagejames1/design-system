// Checks --sj-* variables across the repo for mistakes that fail silently in the browser.
// Run from the repository root:  node .agents/skills/reviewing-token-changes/scripts/check-tokens.mjs
//
// Errors (exit 1):
//   - var(--sj-x) used in src/ but --sj-x is not declared in tokens.css or a core component
//   - a brand file sets a --sj-* variable that no shared file declares (typo or renamed token)
//   - a set or component file declares a --sj-* variable that is not a component token,
//     named --sj-<component>-* and declared in that component's own CSS
// Notes (no failure):
//   - tokens declared in tokens.css that nothing in src/ uses

import { readFileSync, readdirSync } from "node:fs";

if (process.argv.includes("--help")) {
  console.log(
    readFileSync(new URL(import.meta.url), "utf8")
      .split("\n")
      .filter((l) => l.startsWith("//"))
      .join("\n"),
  );
  process.exit(0);
}

const TOKENS = "src/css/base/tokens.css";
const files = readdirSync("src", { recursive: true })
  .map((f) => `src/${f}`)
  .filter((f) => /\.(css|jsx?)$/.test(f));
const read = (f) => readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
const lineOf = (text, index) => text.slice(0, index).split("\n").length;

const declarations = (css) => [...css.matchAll(/(--sj-[a-z0-9-]+)\s*:\s*([^;]+);/g)];
// A component token is --sj-<component>-*, declared in src/components/<component>/
const componentOf = (file) => file.match(/^src\/components\/([^/]+)\//)?.[1];
const isComponentToken = (file, name) => !!componentOf(file) && name.startsWith(`--sj-${componentOf(file)}-`);
const declared = new Set(declarations(read(TOKENS)).map((m) => m[1]));
for (const file of files.filter((f) => f.endsWith(".css") && componentOf(f))) {
  for (const m of declarations(read(file))) if (isComponentToken(file, m[1])) declared.add(m[1]);
}
const used = new Set();
const errors = [];

for (const file of files) {
  const text = read(file);
  for (const m of text.matchAll(/var\(\s*(--sj-[a-z0-9-]+)/g)) {
    used.add(m[1]);
    if (!declared.has(m[1]))
      errors.push(
        `${file}:${lineOf(text, m.index)}  ${m[1]} is used but not declared in ${TOKENS} or a core component`,
      );
  }
  if (!file.endsWith(".css") || file === TOKENS) continue;
  const isBrand = file.startsWith("src/brands/");
  for (const m of declarations(text)) {
    const where = `${file}:${lineOf(text, m.index)}`;
    if (isBrand) {
      if (!declared.has(m[1])) errors.push(`${where}  ${m[1]} is not a shared token; check the spelling or a rename`);
    } else if (!isComponentToken(file, m[1])) {
      errors.push(`${where}  ${m[1]} is declared outside tokens.css, brand files and its own component`);
    }
  }
}

const unused = [...declared].filter((name) => !used.has(name));
for (const e of errors) console.log(`FAIL  ${e}`);
if (unused.length) console.log(`note  declared in ${TOKENS} but not used in src/: ${unused.join(", ")}`);
console.log(errors.length ? `\n${errors.length} problem${errors.length > 1 ? "s" : ""}` : "\nTokens OK");
process.exit(errors.length ? 1 : 0);
