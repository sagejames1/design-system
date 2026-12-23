// Every content page of the brand: it renders, has one h1, logs no errors and has no axe violations.
import { test, expect } from "@playwright/test";
import { axe, brandDir, brandOf, contentPaths, formatViolations, openShowcase } from "./support.js";

test("every content page renders with one h1 and no axe violations", { tag: "@scheme" }, async ({ page }) => {
  const paths = contentPaths(brandOf());
  expect(paths, `add ${brandDir(brandOf())}/content/index.json, the home page`).toContain("/");
  for (const path of paths) {
    const errors = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    await openShowcase(page, path);
    await expect.soft(page.locator("h1"), `${path} needs exactly one h1`).toHaveCount(1);
    const { violations } = await axe(page).analyze();
    expect.soft(violations, `${path}\n${formatViolations(violations)}`).toEqual([]);
    expect.soft(errors, `${path} logged errors`).toEqual([]);
    page.removeAllListeners("console");
  }
});
