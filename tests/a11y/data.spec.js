// The showcase renders all of its data: no section or text run is dropped, and nothing logs an error.
import { test, expect } from "@playwright/test";
import { brandOf, openShowcase, showcaseSections } from "./support.js";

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

test("a malformed #hash in the address does not break the page", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/showcase/#%E0");
  await page.locator("main [data-set]").first().waitFor();
  expect(errors).toEqual([]);
});
