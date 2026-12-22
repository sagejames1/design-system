// Builds each brand's site as static HTML, one file per page, with no client JavaScript.
//
//   npm run build                    every brand in src/brands, into dist/<brand>/
//   BRAND=acme npm run build         one brand
//
// A client build makes the CSS and the HTML template, a server build of src/entry-server.jsx
// renders the pages with React's prerender, and this script writes each page into the template.
// Any console error while rendering, such as an unknown section type, fails the build.

import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { build } from "vite";

const brands = process.env.BRAND
  ? [process.env.BRAND]
  : globSync("src/brands/*/theme.css").map((file) => file.split("/").at(-2));

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

for (const brand of brands) {
  process.env.BRAND = brand; // read by vite.config.js
  const outDir = `dist/${brand}`;
  const ssrDir = `node_modules/.cache/ssr/${brand}`;
  await build({ logLevel: "warn" });
  await build({ logLevel: "warn", build: { ssr: "src/entry-server.jsx", outDir: ssrDir, emptyOutDir: true } });

  // The template keeps the CSS and drops the script: pages have no interactive parts yet
  const template = readFileSync(`${outDir}/index.html`, "utf8")
    .replace(/\s*<script type="module"[^>]*><\/script>/g, "")
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, "");
  rmSync(`${outDir}/index.html`);
  for (const file of globSync(`${outDir}/assets/*.js`)) rmSync(file);

  const { pages, render } = await import(`${pathToFileURL(`${ssrDir}/entry-server.js`)}?${Date.now()}`);
  const errors = [];
  const consoleError = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  for (const [path, page] of Object.entries(pages)) {
    const html = template
      .replace("<title>Design system</title>", `<title>${escape(page.title)}</title>`)
      .replace(
        '<meta name="description" content="" />',
        `<meta name="description" content="${escape(page.description)}" />`,
      )
      .replace('<div id="root"></div>', `<div id="root">${await render(path)}</div>`);
    mkdirSync(`${outDir}${path}`, { recursive: true });
    writeFileSync(`${outDir}${path}index.html`, html);
  }
  console.error = consoleError;
  if (errors.length) {
    console.error(`${brand}: rendering logged errors:\n  ${errors.join("\n  ")}`);
    process.exit(1);
  }
  console.log(`${brand}: ${Object.keys(pages).join(", ")} in ${outDir}/`);
}
