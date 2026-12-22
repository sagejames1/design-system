// Automated WCAG 2.2 AA checks with axe-core on the whole page, which includes every set and component.
import { test, expect } from "@playwright/test";
import { axe, brandOf, componentNames, formatViolations, openShowcase, sectionNames } from "./support.js";

test.beforeEach(async ({ page }) => {
  await openShowcase(page);
});

test(
  "the showcase page has no WCAG 2.2 AA or best-practice violations",
  { tag: ["@scheme", "@viewport"] },
  async ({ page }) => {
    const { violations } = await axe(page).analyze();
    expect(violations, formatViolations(violations)).toEqual([]);
  },
);

// The page scan covers only what the page shows, so every set and component must be on it
test("every set and component is on the showcase page", async ({ page }) => {
  for (const name of sectionNames(brandOf())) {
    await expect
      .soft(
        page.locator(`[data-set="${name}"]`),
        `add a "${name}" section to src/data/showcase.js, or to example.js for a brand component, so it is tested`,
      )
      .not.toHaveCount(0);
  }
  for (const name of componentNames) {
    await expect
      .soft(page.locator(`[data-${name}]`), `render <${name}> on the showcase page, with a data-${name} attribute`)
      .not.toHaveCount(0);
  }
});
