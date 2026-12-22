import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The brand to build: BRAND=<folder in src/brands>, such as `BRAND=acme npm run build`
const brand = process.env.BRAND || "default";
const brandDir = fileURLToPath(new URL(`src/brands/${brand}`, import.meta.url));
if (!existsSync(`${brandDir}/theme.css`)) throw new Error(`BRAND=${brand}: src/brands/${brand}/theme.css not found`);

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@brand": brandDir } },
  build: {
    // Browsers with native light-dark(). For older targets the build rewrites light-dark() into a
    // fallback that resolves on :root, so data-color-scheme regions would keep the page's colors.
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
});
