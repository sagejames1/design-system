import { createRequire, registerHooks } from "node:module";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import { brandNames, externalDir, themeNames } from "./scripts/brands.mjs";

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
//   <theme>-light, <theme>-dark   the same as light and dark, in each of a brand's extra themes,
//                  which the page head restores from localStorage (src/brands/README.md#themes);
//                  another brand's are named <brand>-<theme>-light and -dark
// metadata.brand tells the tests which brand's components and pages to expect.
//
// A brand in its own repository (BRAND_DIR, see scripts/brands.mjs) takes the place of default
// and is the only brand. It skips the screenshots, whose baselines are this repository's, and
// writes its results into its own folder.
const main = externalDir ? brandNames[0] : "default";
const brands = externalDir ? [] : brandNames.filter((name) => name !== "default");
const skip = externalDir ? { grepInvert: /@visual/ } : {};
const results = (dir) => (externalDir ? path.join(externalDir, dir) : dir);
const url = (i) => `http://localhost:${4173 + i}`;
// Build and preview with this repository's scripts and Vite, so they work from a brand's repository too
const vite = path.join(path.dirname(createRequire(import.meta.url).resolve("vite/package.json")), "bin/vite.js");
// A brand's extra themes, picked the way a visitor's choice is saved
const themed = (brand, port, prefix) =>
  themeNames(brand).flatMap((theme) => {
    const use = {
      ...devices["Desktop Chrome"],
      baseURL: url(port),
      storageState: {
        cookies: [],
        origins: [{ origin: url(port), localStorage: [{ name: "sj-theme", value: theme }] }],
      },
    };
    const meta = { metadata: { brand, theme } };
    return [
      { name: `${prefix}${theme}-light`, ...meta, grepInvert: /@visual/, use: { ...use, colorScheme: "light" } },
      { name: `${prefix}${theme}-dark`, ...meta, grep: /@scheme/, use: { ...use, colorScheme: "dark" } },
    ];
  });
const serve = (port) => `node scripts/build.mjs && node ${vite} preview --port ${port} --strictPort --bypass-lock`;

export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  // Use every core on CI; locally keep Playwright's default of half
  workers: process.env.CI ? "100%" : undefined,
  reporter: process.env.CI
    ? [["list"], ["html", { open: "never", outputFolder: results("playwright-report") }]]
    : "list",
  outputDir: results("test-results"),
  use: {
    baseURL: url(0),
  },
  projects: [
    {
      name: "light",
      metadata: { brand: main },
      ...skip,
      use: { ...devices["Desktop Chrome"], colorScheme: "light" },
    },
    {
      name: "dark",
      metadata: { brand: main },
      grep: /@scheme/,
      ...skip,
      use: { ...devices["Desktop Chrome"], colorScheme: "dark" },
    },
    {
      name: "mobile",
      metadata: { brand: main },
      grep: /@viewport/,
      use: { ...devices["Pixel 7"], colorScheme: "light" },
    },
    {
      name: "webkit-light",
      metadata: { brand: main },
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
      ...themed(brand, i + 1, `${brand}-`),
    ]),
    ...themed(main, 0, ""),
  ],
  // Always build and serve afresh, so a run never tests a stale build. Vite allows one preview
  // server per project unless --bypass-lock is passed.
  webServer: [
    {
      command: serve(4173),
      env: { BRAND: main },
      url: url(0),
    },
    ...brands.map((brand, i) => ({
      command: serve(4173 + i + 1),
      env: { BRAND: brand },
      url: url(i + 1),
    })),
  ],
});
