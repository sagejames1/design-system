import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { APCAcontrast, sRGBtoY } from "apca-w3";

const src = fileURLToPath(new URL("../../src/", import.meta.url));
const folders = (dir) =>
  readdirSync(src + dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

// Every set and component in the repo, so a new one is tested without editing the tests
export const setNames = folders("sets");
export const componentNames = folders("components");

export async function openShowcase(page) {
  await page.addInitScript({ path: fileURLToPath(new URL("./browser.js", import.meta.url)) });
  await page.goto("/");
  await page.locator("main [data-set]").first().waitFor();
}

// WCAG 2.0, 2.1 and 2.2 A and AA rules, plus axe's best practices
export function axe(page) {
  return new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]);
}

export function formatViolations(violations) {
  return violations
    .map((v) => {
      const sc = v.tags.filter((t) => /^wcag\d{3,}$/.test(t)).map((t) => t.slice(4).split("").join("."));
      const where = v.nodes.map((n) => `    ${n.target.join(" ")}: ${n.failureSummary.replace(/\s+/g, " ")}`);
      return `  ${v.id} (${sc.length ? `WCAG ${sc.join(", ")}` : v.tags.includes("best-practice") ? "best practice" : v.tags.join(", ")}): ${v.help}\n${where.join("\n")}`;
    })
    .join("\n");
}

// WCAG 2.x contrast ratio between two opaque [r, g, b] colors
export function contrastRatio(a, b) {
  const luminance = (rgb) => {
    const [r, g, b] = rgb.slice(0, 3).map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// APCA lightness contrast, as a positive Lc regardless of polarity
export function apcaLc(text, background) {
  return Math.abs(APCAcontrast(sRGBtoY(text.slice(0, 3)), sRGBtoY(background.slice(0, 3))));
}

// WCAG 1.4.3: large text is at least 24px, or 18.66px (14pt) bold
export function wcagTextMinimum(px, weight) {
  return px >= 24 || (px >= 18.66 && weight >= 700) ? 3 : 4.5;
}

// APCA Bronze Simple Mode minimums for fluent text, by size and weight of the
// reference font (https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell).
// Fine print such as <small> is sub-fluent text, which APCA allows Lc 15 less.
export function apcaTextMinimum(px, weight, subFluent = false) {
  const bold = weight >= 700;
  let lc;
  if (bold) lc = px >= 24 ? 45 : px >= 16 ? 60 : px >= 14 ? 75 : 90;
  else lc = px >= 36 ? 45 : px >= 24 ? 60 : px >= 16 ? 75 : 90;
  return subFluent ? lc - 15 : lc;
}

export const hex = ([r, g, b]) => "#" + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");
