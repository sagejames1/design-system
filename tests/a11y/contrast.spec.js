// Color contrast, checked two ways: WCAG 2.2 AA ratios (SC 1.4.3, 1.4.11), which conformance
// requires, and APCA lightness contrast (Lc), the WCAG 3 draft method, as a best practice.
// Each project runs these in its color scheme, so both themes and the active brand are covered.
import { test, expect } from "@playwright/test";
import { apcaLc, apcaTextMinimum, contrastRatio, hex, openShowcase, wcagTextMinimum } from "./support.js";

// Every --sj-color-* token is found in the stylesheets and gets a role from its name, so new
// tokens are checked against every background without editing this file:
//   bg, surface, *-bg, surface-*  backgrounds that text and UI sit on
//   border*                       boundaries of UI components
//   focus*                        focus indicators
//   anything else                 text (body, muted, links, primary, accents)
// inverse-* tokens belong to bands ([data-color-scheme="inverse"]), so they are checked only inside one.
const ROLES = {
  // WCAG 1.4.3: 4.5:1. APCA: Lc 75, the minimum for body text
  text: { ratio: 4.5, lc: 75 },
  // WCAG 1.4.11: 3:1 for UI component boundaries. APCA: Lc 30 for meaningful non-text
  border: { ratio: 3, lc: 30 },
  // WCAG 1.4.11 and 2.4.13: 3:1. APCA: Lc 45 for thin details under 4px, like the 3px ring
  focus: { ratio: 3, lc: 45 },
};

function roleOf(name) {
  if (/^(bg|surface)(-|$)|-bg$/.test(name)) return "background";
  if (name.startsWith("border")) return "border";
  if (name.startsWith("focus")) return "focus";
  return "text";
}

// The page in the current color scheme, and an inverse band inside it
const REGIONS = [
  { label: "page", scheme: null },
  { label: "inverse band", scheme: "inverse" },
];

// Every foreground token on every background token that can sit under it, in the current color scheme and brand
async function tokenPairs(page) {
  const pairs = [];
  for (const region of REGIONS) {
    const tokens = await page.evaluate((scheme) => window.a11y.colorTokens(scheme), region.scheme);
    const names = Object.keys(tokens).filter((n) => region.scheme === "inverse" || !n.startsWith("inverse-"));
    const backgrounds = names.filter((n) => roleOf(n) === "background");
    expect(backgrounds.length, "no --sj-color-bg or --sj-color-surface tokens found").toBeGreaterThan(0);
    for (const fg of names.filter((n) => roleOf(n) !== "background")) {
      const role = roleOf(fg);
      for (const bg of backgrounds) {
        const label = `${region.label}: --sj-color-${fg} ${hex(tokens[fg])} (${role}) on --sj-color-${bg} ${hex(tokens[bg])}`;
        pairs.push({ ...ROLES[role], fg: tokens[fg], bg: tokens[bg], label });
      }
    }
  }
  return pairs;
}

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

test("color tokens meet WCAG 2.2 AA contrast on every background", async ({ page }) => {
  for (const { fg, bg, label, ratio } of await tokenPairs(page)) {
    expect.soft(Number(contrastRatio(fg, bg).toFixed(2)), `${label} needs ${ratio}:1`).toBeGreaterThanOrEqual(ratio);
  }
});

test("color tokens meet APCA Lc targets on every background", async ({ page }) => {
  for (const { fg, bg, label, lc } of await tokenPairs(page)) {
    expect.soft(Number(apcaLc(fg, bg).toFixed(1)), `${label} needs Lc ${lc}`).toBeGreaterThanOrEqual(lc);
  }
});

test("rendered text meets WCAG 2.2 AA and APCA contrast for its size", async ({ page }) => {
  // Links are checked in their hover color as well, since that state is shown to pointer users
  const states = [{ name: "default" }, { name: "hover", hover: "main a[href]" }];
  const failures = [];
  for (const state of states) {
    const targets = state.hover ? await page.locator(state.hover).all() : [null];
    for (const target of targets) {
      await (target ? target.hover() : page.mouse.move(0, 0));
      const runs = await page.evaluate(() => window.a11y.textRuns());
      const checked = target ? runs.filter((r) => r.element.includes("<a>")) : runs;
      for (const run of checked) {
        expect(run.background, `${run.element} sits on a background image; check it by hand`).not.toBeNull();
        const where = `${run.element} (${state.name}, ${run.fontSize}px/${run.fontWeight}) ${hex(run.color)} on ${hex(run.background)}`;
        const ratio = contrastRatio(run.color, run.background);
        const minRatio = wcagTextMinimum(run.fontSize, run.fontWeight);
        if (ratio < minRatio) failures.push(`${where}: ${ratio.toFixed(2)}:1, WCAG 1.4.3 needs ${minRatio}:1`);
        const lc = apcaLc(run.color, run.background);
        const minLc = apcaTextMinimum(run.fontSize, run.fontWeight, run.small);
        if (lc < minLc) failures.push(`${where}: Lc ${lc.toFixed(1)}, APCA needs Lc ${minLc}`);
      }
    }
  }
  expect([...new Set(failures)], "text with too little contrast").toEqual([]);
});
