// Screenshots of each set at phone, tablet and desktop width, compared with the committed ones in
// sets.spec.js-snapshots. A change that moves pixels fails here; after checking the diff in the
// report, accept it with `npx playwright test tests/visual --update-snapshots`.
import { test, expect } from "@playwright/test";
import { openShowcase, setNames } from "../a11y/support.js";

// Fonts render differently on each operating system, so the snapshots are Linux only, like CI
test.skip(process.platform !== "linux", "screenshots are compared on Linux only");
// The light and dark projects cover the colors; these set their own widths
test.skip(({ isMobile }) => isMobile, "screenshots set their own widths");

for (const width of [320, 768, 1280]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    for (const name of setNames) {
      test(`set "${name}" looks the same`, async ({ page }) => {
        await openShowcase(page);
        // Alone at the top, so a set that grows above it does not shift it by a fraction of a pixel
        await page.addStyleTag({ content: `main > [data-set]:not([data-set="${name}"]) { display: none; }` });
        await expect(page.locator(`[data-set="${name}"]`).first()).toHaveScreenshot(`${name}-${width}.png`, {
          animations: "disabled",
          caret: "hide",
        });
      });
    }
  });
}
