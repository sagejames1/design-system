// The showcase renders all of its data: no section or text run is dropped, and nothing logs an error.
import { test, expect } from "@playwright/test";
import { brandOf, contentPaths, openShowcase, showcaseSections } from "./support.js";

test("every showcase section renders, without console errors", async ({ page }) => {
  const errors = [];
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  page.on("pageerror", (error) => errors.push(error.message));
  await openShowcase(page);
  for (const { id, type } of await showcaseSections(brandOf())) {
    await expect.soft(page.locator(`[id="${id}"]`), `section "${id}" (type "${type}") did not render`).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test("pages ship no JavaScript, since none has interactive parts", async ({ page }) => {
  for (const path of ["/showcase/", ...contentPaths(brandOf())]) {
    await page.goto(path);
    // Structured data is a script element, but data, not code
    const scripts = page.locator('script:not([type="application/ld+json"])');
    await expect.soft(scripts, `${path} should be plain HTML`).toHaveCount(0);
  }
});
