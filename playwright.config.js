import { readdirSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Accessibility and screenshot tests run against the production build of the showcase page,
// in both color schemes and at desktop and phone sizes. Every other brand in src/brands gets its
// own build and server, and runs the accessibility tests in light and dark.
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
    { name: "dark", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
    { name: "light-mobile", use: { ...devices["Pixel 7"], colorScheme: "light" } },
    { name: "dark-mobile", use: { ...devices["Pixel 7"], colorScheme: "dark" } },
    ...brands.flatMap((brand, i) =>
      ["light", "dark"].map((colorScheme) => ({
        name: `${brand}-${colorScheme}`,
        testIgnore: "visual/**",
        use: { ...devices["Desktop Chrome"], colorScheme, baseURL: url(i + 1) },
      })),
    ),
  ],
  webServer: [
    {
      command: `npm run build && npm run preview -- --port 4173 --strictPort`,
      url: url(0),
      reuseExistingServer: !process.env.CI,
    },
    // Vite allows one preview server per project unless --bypass-lock is passed
    ...brands.map((brand, i) => ({
      command: `npm run build && npm run preview -- --port ${4173 + i + 1} --strictPort --bypass-lock`,
      env: { BRAND: brand },
      url: url(i + 1),
      reuseExistingServer: !process.env.CI,
    })),
  ],
});
