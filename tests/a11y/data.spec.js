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

test("pages ship JavaScript only for the islands they render", async ({ page }) => {
  for (const path of ["/showcase/", ...contentPaths(brandOf())]) {
    await page.goto(path);
    // Structured data is a script element, but data, not code. Every other script starts one island.
    const scripts = await page
      .locator('script:not([type="application/ld+json"])')
      .evaluateAll((list) => list.map((script) => script.outerHTML));
    const islands = await page
      .locator("[data-island]")
      .evaluateAll((list) => [...new Set(list.map((element) => element.getAttribute("data-island")))]);
    expect
      .soft(scripts.length, `${path}: one script per island (${islands.join(", ") || "none"})`)
      .toBe(islands.length);
    for (const name of islands) {
      expect
        .soft(
          scripts.filter((script) => script.includes(`[data-island="${name}"]`)),
          `${path}: ${name}`,
        )
        .toHaveLength(1);
    }
  }
});
