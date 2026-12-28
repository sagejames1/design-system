// Checks every color token pair in light, dark and on an inverse band, against WCAG 2 and APCA,
// with the same rules as the browser tests (scripts/contrast-rules.js).
//
//   npm run contrast                               every brand in src/brands, on top of the defaults
//   npm run contrast -- src/brands/acme/theme.css  one brand on top of the defaults
//   sj contrast                                    in a brand's own repository: that brand
//
// Reads the --sj-color-* declarations, with the brand's after the defaults, the same order the
// browser applies them. Understands hex colors, var() aliases and light-dark(light, dark). It reads
// :root blocks, and each [data-theme="<name>"] block in a brand's file as an extra theme, checked on
// its own on top of the brand's :root colors (src/brands/README.md#themes). Tokens set on one
// element are left to the browser tests, which check the rendered text.
// Exits with 1 if any pair fails or a color can't be read.

import { readFileSync } from "node:fs";
import path from "node:path";
import { brandDir, brandNames, coreDir } from "./brands.mjs";
import { REGIONS, apcaLc, contrastRatio, hex, tokenPairs } from "./contrast-rules.js";

const TOKENS = path.join(coreDir, "src/css/base/tokens.css");

// Every --sj-color-* declaration in some CSS
const colorsIn = (css) =>
  Object.fromEntries(
    [...css.matchAll(/--sj-color-([a-z-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  );

// A stylesheet's page colors: "" for its :root blocks, then each theme's [data-theme] block by its
// name. A color token set on one element, such as a logo's own colors, is not a page color
function readColors(path) {
  const css = readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const colors = { "": {} };
  for (const [, body] of css.matchAll(/:root\s*\{([^{}]*)\}/g)) Object.assign(colors[""], colorsIn(body));
  for (const [, name, body] of css.matchAll(/(?::root)?\[data-theme="([a-z0-9-]+)"\]\s*\{([^{}]*)\}/g))
    colors[name] = { ...colors[name], ...colorsIn(body) };
  return colors;
}

// Split "a, b" at its top-level comma
function splitArgs(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")") depth--;
    if (text[i] === "," && depth === 0) return [text.slice(0, i).trim(), text.slice(i + 1).trim()];
  }
  return [text.trim()];
}

// A token's value as [r, g, b] in one color scheme, or null when it can't be read
function resolve(value, scheme, colors, seen = []) {
  const pick = value.match(/^light-dark\((.*)\)$/);
  if (pick) {
    const [light, dark] = splitArgs(pick[1]);
    return dark ? resolve(scheme === "dark" ? dark : light, scheme, colors, seen) : null;
  }
  const alias = value.match(/^var\(--sj-color-([a-z-]+)\)$/);
  if (alias) {
    if (seen.includes(alias[1]) || !(alias[1] in colors)) return null;
    return resolve(colors[alias[1]], scheme, colors, [...seen, alias[1]]);
  }
  const match = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return null;
  const h = match[1].length === 3 ? [...match[1]].map((c) => c + c).join("") : match[1];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

// Checks one stylesheet, and each of its themes, on top of the defaults and returns the number of failures
function check(brandPath) {
  const defaults = readColors(TOKENS)[""];
  const { "": brand, ...themes } = brandPath ? readColors(brandPath) : { "": {} };
  return Object.entries({ "": {}, ...themes }).reduce(
    (sum, [theme, own]) =>
      sum + checkColors({ ...defaults, ...brand, ...own }, `${brandPath ?? ""}${theme ? `, theme ${theme}` : ""}`),
    0,
  );
}

// Checks one set of colors, labeled with where they come from, and returns the number of failures
function checkColors(colors, source) {
  let failures = 0;
  for (const scheme of ["light", "dark"]) {
    for (const region of REGIONS) {
      // A band always uses the dark theme, so checking it once is enough
      if (region.scheme === "inverse" && scheme === "light") continue;
      const label = region.scheme === "inverse" ? region.label : scheme;
      console.log(`\n${label}${source ? ` (with ${source})` : ""}`);
      for (const { fg, bg, role, ratio: minRatio, lc: minLc } of tokenPairs(Object.keys(colors), region)) {
        const pair = `${fg} on ${bg}`.padEnd(30);
        const [a, b] = [fg, bg].map((name) => resolve(colors[name], scheme, colors));
        if (!a || !b) {
          console.log(`  FAIL  ${pair} could not read --sj-color-${!a ? fg : bg} as a hex color`);
          failures++;
          continue;
        }
        const ratio = contrastRatio(a, b);
        const lc = apcaLc(a, b);
        const ok = Number(ratio.toFixed(2)) >= minRatio && Number(lc.toFixed(1)) >= minLc;
        if (!ok) failures++;
        console.log(
          `  ${ok ? "pass" : "FAIL"}  ${pair} ${hex(a)} on ${hex(b)}  ${ratio.toFixed(2).padStart(5)}:1  Lc ${lc.toFixed(1).padStart(5)}  (${role}: ${minRatio}:1, Lc ${minLc})`,
        );
      }
    }
  }
  return failures;
}

const brands = process.argv[2]
  ? [process.argv[2]]
  : brandNames.map((name) => path.relative(process.cwd(), path.join(brandDir(name), "theme.css")));
const failures = brands.reduce((sum, brand) => sum + check(brand), 0);
console.log(failures ? `\n${failures} failing pair${failures > 1 ? "s" : ""}` : "\nAll pairs pass");
process.exit(failures ? 1 : 0);
