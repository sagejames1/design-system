import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The brand comes from the environment, such as `BRAND=acme npm run dev`, and `@brand` points at its folder
const brand = process.env.BRAND || "default";
const brandDir = fileURLToPath(new URL(`./src/brands/${brand}/`, import.meta.url));
if (!existsSync(`${brandDir}theme.css`)) {
  throw new Error(`BRAND=${brand}, but src/brands/${brand}/theme.css does not exist`);
}

export default defineConfig({
  plugins: [react()],
  // Each brand has its own static files, such as its favicon and link-preview image
  publicDir: `${brandDir}public`,
  resolve: {
    alias: { "@brand": brandDir },
  },
  build: {
    // Each brand builds to its own folder, so brands can be built and previewed side by side
    outDir: `dist/${brand}`,
    // Browsers with native light-dark(). For older targets the build rewrites light-dark() into a
    // fallback that resolves on :root, so data-color-scheme regions would keep the page's colors.
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
});
