// Screenshots of each set and brand component at phone, tablet and desktop width, in every brand,
// compared with the committed ones in sets.spec.js-snapshots. A change that moves pixels fails here;
// after checking the diff in the report, accept it with `npm run test:screenshots -- --update-snapshots`.
import { test, expect } from "@playwright/test";
import { brandComponentNames, brandNames, brandOf, openShowcase, setNames } from "../a11y/support.js";

// Text renders slightly differently on every machine, so screenshots are taken and compared only in
// the Playwright Docker image, as CI does. Run them locally with `npm run test:screenshots`.
test.skip(!process.env.PLAYWRIGHT_CONTAINER, "screenshots run only in the Playwright image: npm run test:screenshots");

// Core sets appear in every brand; a brand component only in its own brand
const sections = [
  ...setNames.map((name) => ({ name, brand: null })),
  ...brandNames.flatMap((brand) => brandComponentNames(brand).map((name) => ({ name, brand }))),
];

for (const width of [320, 768, 1280]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const { name, brand } of sections) {
      const label = brand ? `${brand} component "${name}"` : `set "${name}"`;
      test(`${label} looks the same`, { tag: ["@scheme", "@visual"] }, async ({ page }) => {
        test.skip(brand !== null && brand !== brandOf(), `"${name}" belongs to the ${brand} brand`);
        await openShowcase(page);
        // Alone at the top, without the page header, so nothing above it shifts it by a fraction of a pixel
        await page.addStyleTag({
          content: `main > [data-set]:not([data-set="${name}"]), body header:not(main *), body footer:not(main *) { display: none; }`,
        });
        await expect(page.locator(`[data-set="${name}"]`).first()).toHaveScreenshot(`${name}-${width}.png`, {
          animations: "disabled",
          caret: "hide",
        });
      });
    }
  });
}
