// Color contrast, checked two ways: WCAG 2.2 AA ratios (SC 1.4.3, 1.4.11), which conformance
// requires, and APCA lightness contrast (Lc), the WCAG 3 draft method, as a best practice.
// Each project runs these in its color scheme, so both themes and the active brand are covered.
import { test, expect } from "@playwright/test";
import { REGIONS, roleOf, tokenPairs as pairsIn } from "../../scripts/contrast-rules.js";
import { apcaLc, apcaTextMinimum, contrastRatio, hex, openShowcase, wcagTextMinimum } from "./support.js";

// Every foreground token on every background token that can sit under it, in the current color
// scheme and brand. scripts/contrast-rules.js gives each token its role from its name.
async function tokenPairs(page) {
  const pairs = [];
  for (const region of REGIONS) {
    const tokens = await page.evaluate((scheme) => window.a11y.colorTokens(scheme), region.scheme);
    const names = Object.keys(tokens);
    expect(
      names.filter((n) => roleOf(n) === "background").length,
      "no --sj-color-bg or --sj-color-surface tokens found",
    ).toBeGreaterThan(0);
    for (const { fg, bg, role, ratio, lc } of pairsIn(names, region)) {
      const label = `${region.label}: --sj-color-${fg} ${hex(tokens[fg])} (${role}) on --sj-color-${bg} ${hex(tokens[bg])}`;
      pairs.push({ ratio, lc, fg: tokens[fg], bg: tokens[bg], label });
    }
  }
  return pairs;
}

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

test("color tokens meet WCAG 2.2 AA contrast on every background", { tag: "@scheme" }, async ({ page }) => {
  for (const { fg, bg, label, ratio } of await tokenPairs(page)) {
    expect.soft(Number(contrastRatio(fg, bg).toFixed(2)), `${label} needs ${ratio}:1`).toBeGreaterThanOrEqual(ratio);
  }
});

test("color tokens meet APCA Lc targets on every background", { tag: "@scheme" }, async ({ page }) => {
  for (const { fg, bg, label, lc } of await tokenPairs(page)) {
    expect.soft(Number(apcaLc(fg, bg).toFixed(1)), `${label} needs Lc ${lc}`).toBeGreaterThanOrEqual(lc);
  }
});

test("rendered text meets WCAG 2.2 AA and APCA contrast for its size", { tag: "@scheme" }, async ({ page }) => {
  // Links are checked in their hover color as well, since that state is shown to pointer users
  const states = [{ name: "default" }, { name: "hover", hover: "main a[href]" }];
  const failures = [];
  // Open every disclosure, such as FAQ answers, so the text inside is checked too
  await page.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)));
  for (const state of states) {
    const targets = state.hover ? await page.locator(state.hover).all() : [null];
    for (const target of targets) {
      await (target ? target.hover() : page.mouse.move(0, 0));
      // Hovering changes only the hovered link, so only its text needs checking again
      const runs = target
        ? await target.evaluate((a) => window.a11y.textRuns(a))
        : await page.evaluate(() => window.a11y.textRuns());
      for (const run of runs) {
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
