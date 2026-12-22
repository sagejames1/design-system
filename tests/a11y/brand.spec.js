// The active brand's variables win over the defaults, so the other tests really check the brand.
import { test, expect } from "@playwright/test";
import { openShowcase } from "./support.js";

test("every variable the brand sets is the one the page uses", async ({ page }) => {
  await openShowcase(page);
  const lost = await page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const found = [];
    const walk = (rules, inBrand) => {
      for (const rule of rules) {
        if (rule instanceof CSSLayerBlockRule) walk(rule.cssRules, rule.name === "brand");
        else if (inBrand && rule.selectorText === ":root") {
          for (const name of rule.style) {
            const value = rule.style.getPropertyValue(name).trim();
            const used = root.getPropertyValue(name).trim();
            if (value !== used) found.push(`${name}: the brand sets ${value}, the page uses ${used}`);
          }
        }
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules, false);
    return found;
  });
  expect(lost, "check the layer order in src/css/site.css: brand must come last").toEqual([]);
});
