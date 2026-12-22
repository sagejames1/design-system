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
});
