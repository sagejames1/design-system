#!/usr/bin/env node
// Runs the design system's build, checks and tests on a brand kept in its own repository. Run it
// from that repository, which installs the design system as a package; its folder is the brand.
//
//   sj dev                 serve the brand's site, with live reload
//   sj build               prerender the site into dist/
//   sj preview             serve dist/
//   sj validate            check content/*.json, as Pages CMS saves it
//   sj contrast            check the theme's color pairs
//   sj test [args]         the accessibility, SEO and CSS tests; args go to Playwright
//
// Each command runs this repository's own script with BRAND_DIR set to the brand's folder (see
// scripts/brands.mjs). Inside the design system, the npm scripts do the same for src/brands.

import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { coreDir } from "./brands.mjs";

const require = createRequire(import.meta.url);
// A package's command-line script, from its package.json
const bin = (name, command) => path.join(path.dirname(require.resolve(`${name}/package.json`)), command);

const env = { ...process.env, BRAND_DIR: path.resolve(process.env.BRAND_DIR ?? process.cwd()) };
const [command, ...args] = process.argv.slice(2);
const commands = {
  dev: [bin("vite", "bin/vite.js"), ...args],
  build: ["scripts/build.mjs", ...args],
  preview: [bin("vite", "bin/vite.js"), "preview", ...args],
  validate: ["scripts/validate.mjs", ...args],
  contrast: ["scripts/contrast.mjs", ...args],
  test: [bin("@playwright/test", "cli.js"), "test", ...args],
};

if (!(command in commands)) {
  console.error(`Usage: sj ${Object.keys(commands).join(" | ")}`);
  process.exit(1);
}
const { status } = spawnSync(process.execPath, commands[command], { cwd: coreDir, env, stdio: "inherit" });
process.exit(status ?? 1);
