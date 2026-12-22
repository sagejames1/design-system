// Suggests the nearest color that passes both WCAG 2 and APCA against a background, keeping the
// hue and saturation and changing only lightness. Use it to fix a pair that `npm run contrast` fails.
//
//   node .agents/skills/adding-brands/scripts/suggest-color.mjs <color> <background> [--kind text|focus|border]
//   node .agents/skills/adding-brands/scripts/suggest-color.mjs "#0b3d91" "#111827"
//
// Kinds and their targets match scripts/contrast-rules.js, which the tests and npm run contrast use:
//   text    4.5:1 and Lc 75 (default; body text, links, muted text, primary)
//   focus   3:1 and Lc 45   (focus ring)
//   border  3:1 and Lc 30   (component borders)
// Prints the closest passing color on the darker and on the lighter side.

import { APCAcontrast, sRGBtoY } from "apca-w3";

const TARGETS = { text: [4.5, 75], focus: [3, 45], border: [3, 30] };
const args = process.argv.slice(2);
const kindAt = args.indexOf("--kind");
const kind = kindAt === -1 ? "text" : args[kindAt + 1];
const [fg, bg] = args.filter((a, i) => !a.startsWith("--") && (kindAt === -1 || i !== kindAt + 1));

const toRgb = (hex) => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  return /^[0-9a-f]{6}$/i.test(full) ? [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) : null;
};
if (args.includes("--help") || !fg || !bg || !toRgb(fg) || !toRgb(bg) || !TARGETS[kind]) {
  console.log(
    'Usage: suggest-color.mjs <color> <background> [--kind text|focus|border]\nColors are hex, such as "#0b3d91". Run with --help for details.',
  );
  process.exit(args.includes("--help") ? 0 : 1);
}

const toHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
function rgbToHsl([r, g, b]) {
  [r, g, b] = [r / 255, g / 255, b / 255];
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    l = (max + min) / 2,
    d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}
function hslToRgb([h, s, l]) {
  const c = (1 - Math.abs(2 * l - 1)) * s,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = l - c / 2;
  const [r, g, b] =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return [r, g, b].map((v) => (v + m) * 255);
}
function wcag(a, b) {
  const lum = (rgb) => {
    const [r, g, bl] = rgb.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const lc = (text, back) => Math.abs(APCAcontrast(sRGBtoY(text), sRGBtoY(back)));

const [minRatio, minLc] = TARGETS[kind];
const back = toRgb(bg);
const report = (rgb) => `${toHex(rgb)}  ${wcag(rgb, back).toFixed(2)}:1  Lc ${lc(rgb, back).toFixed(1)}`;
const passes = (rgb) => wcag(rgb, back) >= minRatio && lc(rgb, back) >= minLc;

const start = toRgb(fg);
const [h, s, l] = rgbToHsl(start);
console.log(`${kind}: need ${minRatio}:1 and Lc ${minLc} on ${toHex(back)}`);
console.log(`now      ${report(start)}  ${passes(start) ? "passes" : "fails"}`);
if (passes(start)) process.exit(0);
for (const [label, step] of [
  ["darker", -0.0025],
  ["lighter", 0.0025],
]) {
  let found = null;
  for (let x = l; x >= 0 && x <= 1; x += step) {
    const rgb = hslToRgb([h, s, x]).map((v) => Math.round(v));
    if (passes(rgb)) {
      found = rgb;
      break;
    }
  }
  console.log(`${label.padEnd(8)} ${found ? report(found) : "no passing color on this side"}`);
}
