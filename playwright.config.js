import { readdirSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Accessibility and screenshot tests run against the production build of the showcase page.
// Each project runs only what can differ there:
//   light          every test, in desktop Chromium
//   dark           tests tagged @scheme, which depend on the colors
//   mobile         tests tagged @viewport, which depend on the screen size and touch
//   webkit-light   every test but the screenshots, in Safari's engine
//   <brand>-light  every test but the screenshots, for each other brand in src/brands
//   <brand>-dark   the @scheme tests for that brand
const brands = readdirSync("src/brands", { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "default")
  .map((entry) => entry.name);
const url = (i) => `http://localhost:${4173 + i}`;

export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  // Use every core on CI; locally keep Playwright's default of half
  workers: process.env.CI ? "100%" : undefined,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: url(0),
  },
  projects: [
    { name: "light", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "dark", grep: /@scheme/, use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
    { name: "mobile", grep: /@viewport/, use: { ...devices["Pixel 7"], colorScheme: "light" } },
    { name: "webkit-light", grepInvert: /@visual/, use: { ...devices["Desktop Safari"], colorScheme: "light" } },
    ...brands.flatMap((brand, i) => [
      {
        name: `${brand}-light`,
        grepInvert: /@visual/,
        use: { ...devices["Desktop Chrome"], colorScheme: "light", baseURL: url(i + 1) },
      },
      {
        name: `${brand}-dark`,
        grep: /@scheme/,
        grepInvert: /@visual/,
        use: { ...devices["Desktop Chrome"], colorScheme: "dark", baseURL: url(i + 1) },
      },
    ]),
  ],
  // Always build and serve afresh, so a run never tests a stale build. Vite allows one preview
  // server per project unless --bypass-lock is passed.
  webServer: [
    {
      command: `npm run build && npm run preview -- --port 4173 --strictPort --bypass-lock`,
      url: url(0),
    },
    ...brands.map((brand, i) => ({
      command: `npm run build && npm run preview -- --port ${4173 + i + 1} --strictPort --bypass-lock`,
      env: { BRAND: brand },
      url: url(i + 1),
    })),
  ],
});
