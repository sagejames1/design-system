import { readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { defineConfig, devices } from "@playwright/test";

// Tests import src/data/showcase.js, which imports images the way Vite does. Node cannot load an
// image, so here an image import gives its file's address instead, which is all the tests need.
registerHooks({
  load(url, context, nextLoad) {
    if (/\.(avif|gif|jpe?g|png|svg|webp)$/.test(url)) {
      return { format: "module", source: `export default ${JSON.stringify(url)};`, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

// Accessibility and screenshot tests run against the prerendered site of each brand.
// Each project runs only what can differ there:
//   light          every test, in desktop Chromium
//   dark           tests tagged @scheme, which depend on the colors
//   mobile         tests tagged @viewport, which depend on the screen size and touch
//   webkit-light   every test but the screenshots, in Safari's engine
//   <brand>-light  every test, for each other brand in src/brands
//   <brand>-dark   the @scheme tests for that brand
// metadata.brand tells the tests which brand's components and pages to expect.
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
    { name: "light", metadata: { brand: "default" }, use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    {
      name: "dark",
      metadata: { brand: "default" },
      grep: /@scheme/,
      use: { ...devices["Desktop Chrome"], colorScheme: "dark" },
    },
    {
      name: "mobile",
      metadata: { brand: "default" },
      grep: /@viewport/,
      use: { ...devices["Pixel 7"], colorScheme: "light" },
    },
    {
      name: "webkit-light",
      metadata: { brand: "default" },
      grepInvert: /@visual/,
      use: { ...devices["Desktop Safari"], colorScheme: "light" },
    },
    ...brands.flatMap((brand, i) => [
      {
        name: `${brand}-light`,
        metadata: { brand },
        use: { ...devices["Desktop Chrome"], colorScheme: "light", baseURL: url(i + 1) },
      },
      {
        name: `${brand}-dark`,
        metadata: { brand },
        grep: /@scheme/,
        use: { ...devices["Desktop Chrome"], colorScheme: "dark", baseURL: url(i + 1) },
      },
    ]),
  ],
  // Always build and serve afresh, so a run never tests a stale build. Vite allows one preview
  // server per project unless --bypass-lock is passed.
  webServer: [
    {
      command: `npm run build && npm run preview -- --port 4173 --strictPort --bypass-lock`,
      env: { BRAND: "default" },
      url: url(0),
    },
    ...brands.map((brand, i) => ({
      command: `npm run build && npm run preview -- --port ${4173 + i + 1} --strictPort --bypass-lock`,
      env: { BRAND: brand },
      url: url(i + 1),
    })),
  ],
});
