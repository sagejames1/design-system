// Checks text and UI color pairs in light and dark mode against WCAG 2 and APCA.
//
//   npm run contrast                              the default colors
//   npm run contrast -- src/brands/acme/theme.css  a brand on top of the defaults
//
// Reads the --sj-color-* declarations, with the brand's after the defaults, the same
// order the browser applies them. Understands hex colors, var() aliases and
// light-dark(light, dark). Exits with 1 if any pair fails.

import { readFileSync } from "node:fs";

const TOKENS = "src/css/base/tokens.css";

// WCAG 2 contrast ratio, and APCA Lc (0.0.98G-4g)
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function wcag(fg, bg) {
  const lum = (hex) => {
    const [r, g, b] = rgb(hex).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

function apca(text, background) {
  const y = (hex) => {
    const [r, g, b] = rgb(hex).map((v) => (v / 255) ** 2.4);
    let lum = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    return lum < 0.022 ? lum + (0.022 - lum) ** 1.414 : lum;
  };
  const [yt, yb] = [y(text), y(background)];
  if (Math.abs(yb - yt) < 0.0005) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}

// Every --sj-color-* declaration in a stylesheet
function readColors(path) {
  const css = readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  return Object.fromEntries(
    [...css.matchAll(/--sj-color-([a-z-]+)\s*:\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]),
  );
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

// A token's value as #rrggbb in one color scheme, or null when it can't be read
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
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!hex) return null;
  const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join("") : hex[1];
  return `#${h.toLowerCase()}`;
}

const brandPath = process.argv[2];
const colors = { ...readColors(TOKENS), ...(brandPath ? readColors(brandPath) : {}) };

// An inverse band uses the dark theme on --sj-color-inverse-bg
const themes = { light: "light", dark: "dark", "inverse band": "dark" };

// kind: text needs 4.5:1 and Lc 75. ui (focus ring) needs 3:1 and Lc 45.
// boundary (card border) needs 3:1 and Lc 30. These match the thresholds in tests/a11y/contrast.spec.js.
const rules = { text: [4.5, 75], ui: [3, 45], boundary: [3, 30] };
const pairs = [
  ["text on bg", "text", "bg", "text"],
  ["text on surface", "text", "surface", "text"],
  ["muted text on bg", "text-muted", "bg", "text"],
  ["muted text on surface", "text-muted", "surface", "text"],
  ["link on bg", "link", "bg", "text"],
  ["link on surface", "link", "surface", "text"],
  ["link hover on bg", "link-hover", "bg", "text"],
  ["link hover on surface", "link-hover", "surface", "text"],
  ["focus ring on bg", "focus", "bg", "ui"],
  ["focus ring on surface", "focus", "surface", "ui"],
  ["card border on bg", "border", "bg", "boundary"],
  ["card border on surface", "border", "surface", "boundary"],
];
const bandPairs = [
  ["text on band", "text", "inverse-bg", "text"],
  ["muted text on band", "text-muted", "inverse-bg", "text"],
  ["link on band", "link", "inverse-bg", "text"],
  ["link hover on band", "link-hover", "inverse-bg", "text"],
  ["focus ring on band", "focus", "inverse-bg", "ui"],
  ["card border on band", "border", "inverse-bg", "boundary"],
];

let failures = 0;
for (const [theme, scheme] of Object.entries(themes)) {
  console.log(`\n${theme}${brandPath ? ` (with ${brandPath})` : ""}`);
  for (const [label, fg, bg, kind] of theme === "inverse band" ? [...pairs, ...bandPairs] : pairs) {
    const [a, b] = [fg, bg].map((name) => (name in colors ? resolve(colors[name], scheme, colors) : null));
    if (!a || !b) {
      console.log(`  FAIL  ${label.padEnd(24)} could not read --sj-color-${!a ? fg : bg} as a hex color`);
      failures++;
      continue;
    }
    const ratio = wcag(a, b);
    const lc = Math.abs(apca(a, b));
    const [minRatio, minLc] = rules[kind];
    const ok = ratio >= minRatio && lc >= minLc;
    if (!ok) failures++;
    const need = minLc ? `need ${minRatio}:1 and Lc ${minLc}` : `need ${minRatio}:1`;
    console.log(
      `  ${ok ? "pass" : "FAIL"}  ${label.padEnd(24)} ${a} on ${b}  ${ratio.toFixed(2)}:1  Lc ${lc.toFixed(1).padStart(5)}  (${need})`,
    );
  }
}

console.log(failures ? `\n${failures} failing pair${failures > 1 ? "s" : ""}` : "\nAll pairs pass");
process.exit(failures ? 1 : 0);
