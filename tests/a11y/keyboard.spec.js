// Keyboard access: every control is reachable in order (WCAG 2.1.1, 2.4.3), shows a visible
// focus indicator with enough contrast (2.4.7, 1.4.11) and is not hidden behind other content (2.4.11).
// Target size (2.5.8) is covered by axe's target-size rule in axe.spec.js.
import { test, expect } from "@playwright/test";
import { apcaLc, contrastRatio, hex, openShowcase } from "./support.js";

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

async function tabThrough(page, key, count) {
  const visited = [];
  for (let i = 0; i < count; i++) {
    await page.keyboard.press(key);
    // WebKit scrolls the focused control into view after the key press, so let two frames pass first
    visited.push(
      await page.evaluate(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return window.a11y.focusState();
      }),
    );
  }
  return visited;
}

test("Tab and Shift+Tab reach every control once, in reading order", { tag: "@viewport" }, async ({ page }) => {
  const stops = await page.evaluate(() => window.a11y.tabStops());
  expect(stops.length, "the showcase should have at least one control").toBeGreaterThan(0);
  expect(
    stops.filter((s) => Number(s.tabIndex) > 0),
    "positive tabindex breaks the reading order",
  ).toEqual([]);

  const forward = await tabThrough(page, "Tab", stops.length);
  expect(forward.map((f) => f?.element)).toEqual(stops.map((s) => s.element));

  const backward = await tabThrough(page, "Shift+Tab", stops.length - 1);
  expect(backward.map((f) => f?.element)).toEqual(
    stops
      .slice(0, -1)
      .reverse()
      .map((s) => s.element),
  );
});

test(
  "every control shows a visible focus indicator with enough contrast",
  { tag: ["@scheme", "@viewport"] },
  async ({ page }) => {
    const stops = await page.evaluate(() => window.a11y.tabStops());
    for (const focus of await tabThrough(page, "Tab", stops.length)) {
      expect.soft(focus.focusVisible, `${focus.element} should match :focus-visible after Tab`).toBe(true);
      const hasOutline = focus.outlineStyle !== "none" && focus.outlineWidth >= 2;
      expect.soft(hasOutline || focus.boxShadow !== "none", `${focus.element} has no focus indicator`).toBe(true);
      if (!hasOutline) continue;
      const ring = `${focus.element}: focus ring ${hex(focus.outlineColor)} on ${hex(focus.background)}`;
      expect.soft(contrastRatio(focus.outlineColor, focus.background), `${ring} needs 3:1`).toBeGreaterThanOrEqual(3);
      expect.soft(apcaLc(focus.outlineColor, focus.background), `${ring} needs APCA Lc 45`).toBeGreaterThanOrEqual(45);
    }
  },
);

test("focused controls are not hidden behind other content", { tag: "@viewport" }, async ({ page }) => {
  const stops = await page.evaluate(() => window.a11y.tabStops());
  for (const focus of await tabThrough(page, "Tab", stops.length)) {
    expect.soft(focus.visiblePoints, `${focus.element} is fully covered or off screen when focused`).toBeGreaterThan(0);
  }
});
