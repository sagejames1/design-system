import { defineConfig, devices } from "@playwright/test";

// Accessibility tests run against the production build of the showcase page,
// in both color schemes and at desktop and phone sizes.
export default defineConfig({
  testDir: "tests/a11y",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:4173",
  },
  projects: [
    { name: "light", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
    { name: "dark", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
    { name: "light-mobile", use: { ...devices["Pixel 7"], colorScheme: "light" } },
    { name: "dark-mobile", use: { ...devices["Pixel 7"], colorScheme: "dark" } },
  ],
  webServer: {
    command: "npm run build && npm run preview -- --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
});
