// Automated WCAG 2.2 AA checks with axe-core, for the whole page and for each set and component.
import { test, expect } from "@playwright/test";
import { axe, componentNames, formatViolations, openShowcase, setNames } from "./support.js";

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

test("the showcase page has no WCAG 2.2 AA or best-practice violations", async ({ page }) => {
  const { violations } = await axe(page).analyze();
  expect(violations, formatViolations(violations)).toEqual([]);
});

for (const name of setNames) {
  test(`set "${name}" has no axe violations`, async ({ page }) => {
    const set = page.locator(`[data-set="${name}"]`);
    await expect(set, `add a "${name}" section to src/data/showcase.js so the set is tested`).not.toHaveCount(0);
    const { violations } = await axe(page).include(`[data-set="${name}"]`).analyze();
    expect(violations, formatViolations(violations)).toEqual([]);
  });
}

for (const name of componentNames) {
  test(`component "${name}" has no axe violations`, async ({ page }) => {
    const component = page.locator(`[data-${name}]`);
    await expect(component, `render <${name}> on the showcase page, with a data-${name} attribute`).not.toHaveCount(0);
    const { violations } = await axe(page).include(`[data-${name}]`).analyze();
    expect(violations, formatViolations(violations)).toEqual([]);
  });
}
