// The active brand's variables, and its theme's, win over the defaults, so the other tests really check them.
import { test, expect } from "@playwright/test";
import { openShowcase } from "./support.js";

// In a theme's project the theme's own block wins over the brand's :root (src/brands/README.md#themes)
test("every variable the brand sets is the one the page uses", async ({ page }) => {
  await openShowcase(page);
  const theme = test.info().project.metadata.theme ?? null;
  const lost = await page.evaluate((theme) => {
    const root = getComputedStyle(document.documentElement);
    const found = [];
    const values = new Map();
    const walk = (rules, inBrand) => {
      for (const rule of rules) {
        if (rule instanceof CSSLayerBlockRule) walk(rule.cssRules, rule.name === "brand");
        else if (inBrand && [":root", `[data-theme="${theme}"]`].includes(rule.selectorText)) {
          // Variables only: a theme's block can also hold rules for the page, such as its background
          for (const name of rule.style)
            if (name.startsWith("--")) values.set(name, rule.style.getPropertyValue(name).trim());
        }
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules, false);
    for (const [name, value] of values) {
      const used = root.getPropertyValue(name).trim();
      if (value !== used) found.push(`${name}: the brand sets ${value}, the page uses ${used}`);
    }
    return found;
  }, theme);
  expect(lost, "check the layer order in src/css/site.css: brand must come last").toEqual([]);
});
