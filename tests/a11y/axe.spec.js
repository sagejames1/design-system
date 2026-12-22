// Automated WCAG 2.2 AA checks with axe-core on the whole showcase page, which includes every set and component.
import { test, expect } from "@playwright/test";
import { axe, componentNames, formatViolations, openShowcase, setNames } from "./support.js";

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

test("the showcase page has no WCAG 2.2 AA or best-practice violations", async ({ page }) => {
  const { violations } = await axe(page).analyze();
  expect(violations, formatViolations(violations)).toEqual([]);
});

// The whole-page run above covers every set and component. Axe is the slow part of the suite,
// so it runs once per page; this only checks that nothing is missing from the showcase page.
test("every set and component is on the showcase page", async ({ page }) => {
  const missing = [];
  for (const name of setNames) {
    if ((await page.locator(`[data-set="${name}"]`).count()) === 0) {
      missing.push(`set "${name}": add a "${name}" section to src/data/showcase.js`);
    }
  }
  for (const name of componentNames) {
    if ((await page.locator(`[data-${name}]`).count()) === 0) {
      missing.push(`component "${name}": render <${name}> on the showcase page, with a data-${name} attribute`);
    }
  }
  expect(missing, "These are not tested until they appear on the showcase page").toEqual([]);
});
