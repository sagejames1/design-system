import { existsSync, readdirSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

// Accessibility and screenshot tests run against the production build of the showcase page, for every brand,
// in both color schemes and at desktop and phone sizes. Each brand in src/brands is built on its
// own and served on its own port, so a new brand is tested without editing this file.
const brands = readdirSync("src/brands", { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(`src/brands/${d.name}/theme.css`))
  .map((d) => d.name)
  .sort();

const sizes = [
  { name: "light", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
  { name: "dark", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
  { name: "light-mobile", use: { ...devices["Pixel 7"], colorScheme: "light" } },
  { name: "dark-mobile", use: { ...devices["Pixel 7"], colorScheme: "dark" } },
];

const servers = brands.map((brand, i) => ({ brand, url: `http://localhost:${4173 + i}`, port: 4173 + i }));

export default defineConfig({
  testDir: "tests",
  forbidOnly: !!process.env.CI,
  // Use every core on CI; locally keep Playwright's default of half
  workers: process.env.CI ? "100%" : undefined,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  projects: servers.flatMap(({ brand, url }) =>
    sizes.map((size) => ({ name: `${brand} ${size.name}`, use: { ...size.use, baseURL: url } })),
  ),
  webServer: servers.map(({ brand, url, port }) => ({
    command: `npm run build -- --outDir dist-brands/${brand} && npm run preview -- --outDir dist-brands/${brand} --port ${port} --strictPort --bypass-lock`,
    env: { BRAND: brand },
    url,
    reuseExistingServer: !process.env.CI,
  })),
});
