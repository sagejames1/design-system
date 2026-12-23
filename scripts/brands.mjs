// Where each brand's folder is and where its site builds. The build, the checks, the tests and
// vite.config.js all ask here, so they agree.
//
// In this repository, brands are the folders in src/brands, and each builds to dist/<brand>/.
// A brand kept in its own repository sets BRAND_DIR to its folder, which the sj command does
// (scripts/sj.mjs). It is then the only brand, and it builds to dist/ in its own folder.

import { globSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** The design system's own folder, wherever it is installed */
export const coreDir = fileURLToPath(new URL("..", import.meta.url));

const external = process.env.BRAND_DIR ? path.resolve(process.env.BRAND_DIR) : null;

/** The outside brand's folder, or null when brands come from src/brands */
export const externalDir = external;

/** Every brand to build and test, by name */
export const brandNames = external
  ? [path.basename(external)]
  : globSync("src/brands/*/theme.css", { cwd: coreDir }).map((file) => file.split(path.sep).at(-2) ?? "");

/** @param {string} brand */
export const brandDir = (brand) => external ?? path.join(coreDir, "src/brands", brand);

/** @param {string} brand */
export const outDir = (brand) => (external ? path.join(external, "dist") : path.join(coreDir, "dist", brand));
