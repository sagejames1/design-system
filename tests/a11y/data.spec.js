// The showcase renders all of its data: no section or text run is dropped, and nothing logs an error.
import { test, expect } from "@playwright/test";
import { brandOf, contentPaths, openShowcase, showcaseSections, themeNames } from "./support.js";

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
    // Structured data and speculation rules are script elements, but data, not code. The theme script
    // is checked below. Every other script starts one island.
    const scripts = await page
      .locator('script:not([type="application/ld+json"], [type="speculationrules"], [data-theme-script])')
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

test("a brand with themes restores the visitor's theme before the page draws", async ({ page }) => {
  const themes = themeNames(brandOf());
  for (const path of ["/showcase/", ...contentPaths(brandOf())]) {
    await page.goto(path);
    // Inline and first in <head>, so it runs before any stylesheet or content
    const scripts = await page
      .locator("script[data-theme-script]")
      .evaluateAll((list) =>
        list.map((script) => ({ first: script === document.head.firstElementChild, inline: !script.src })),
      );
    expect(scripts, `${path}: ${themes.length ? "one theme script, first in <head>" : "no theme script"}`).toEqual(
      themes.length ? [{ first: true, inline: true }] : [],
    );
  }
  for (const theme of [...themes, "not-a-theme"]) {
    await page.evaluate((value) => localStorage.setItem("sj-theme", value), theme);
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.dataset.theme ?? null)).toBe(
      themes.includes(theme) ? theme : null,
    );
  }
  // A page prerendered on hover ran the script before the visitor picked another theme, so it runs
  // again on pagereveal, when the page is shown. Playwright cannot prerender, so the event is sent here.
  for (const theme of themes.length ? [...themes, null] : []) {
    // The page starts in another look than the one picked next
    const start = theme === themes[0] ? "" : themes[0];
    await page.evaluate((value) => localStorage.setItem("sj-theme", value), start);
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.dataset.theme ?? "")).toBe(start);
    const shown = await page.evaluate((value) => {
      if (value) localStorage.setItem("sj-theme", value);
      else localStorage.removeItem("sj-theme");
      dispatchEvent(new Event("pagereveal"));
      return document.documentElement.dataset.theme ?? null;
    }, theme);
    expect(shown, `on pagereveal, the page switches to ${theme ?? "the brand's own look"}`).toBe(theme);
  }
});
