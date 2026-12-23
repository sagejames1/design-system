// Builds each brand's site as static HTML, one file per page, with no client JavaScript.
//
//   npm run build                    every brand in src/brands, into dist/<brand>/
//   BRAND=acme npm run build         one brand
//   sj build                         in a brand's own repository: that brand, into its dist/
//
// A client build makes the CSS and the HTML template, a server build of src/entry-server.jsx
// renders the pages with React's prerender, and this script writes each page into the template with
// its head tags (title, description, canonical, Open Graph, structured data on the home page). It also
// writes 404.html, sitemap.xml and robots.txt from the brand's content/site.json.
// Any console error while rendering, such as an unknown section type, fails the build.

import { globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "vite";
import { brandNames, coreDir, externalDir, outDir as outDirOf } from "./brands.mjs";

const startDir = process.cwd();
process.chdir(coreDir); // the paths below, and Vite's, are the design system's
const brands = process.env.BRAND && !externalDir ? [process.env.BRAND] : brandNames;

const escape = (text) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The head tags for a page. path is null for the 404 page, which has no address of its own.
function headTags(site, path, page) {
  const url = path && new URL(path, site.url).href;
  const image = new URL(site.image, site.url).href;
  const meta = (attr, key, value) => `<meta ${attr}="${key}" content="${escape(value)}" />`;
  // Organization on the home page tells search engines who runs the site; < is escaped so text cannot end the script
  const organization = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: new URL("/", site.url).href,
    description: page.description,
  }).replace(/</g, "\\u003c");
  return [
    meta("name", "description", page.description),
    page.noindex && meta("name", "robots", "noindex"),
    url && `<link rel="canonical" href="${escape(url)}" />`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", site.name),
    meta("property", "og:title", page.title),
    meta("property", "og:description", page.description),
    url && meta("property", "og:url", url),
    meta("property", "og:image", image),
    meta("property", "og:locale", site.locale.replace("-", "_")),
    meta("name", "twitter:card", "summary_large_image"),
    path === "/" && `<script type="application/ld+json">${organization}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");
}

for (const brand of brands) {
  process.env.BRAND = brand; // read by vite.config.js
  const outDir = outDirOf(brand);
  const ssrDir = `node_modules/.cache/ssr/${brand}`;
  await build({ logLevel: "warn" });
  await build({ logLevel: "warn", build: { ssr: "src/entry-server.jsx", outDir: ssrDir, emptyOutDir: true } });

  // The template keeps the CSS and drops the script: pages have no interactive parts yet
  const template = readFileSync(`${outDir}/index.html`, "utf8")
    .replace(/\s*<script type="module"[^>]*><\/script>/g, "")
    .replace(/\s*<link rel="modulepreload"[^>]*>/g, "");
  rmSync(`${outDir}/index.html`);
  for (const file of globSync(`${outDir}/assets/*.js`)) rmSync(file);

  const { notFound, pages, render, site } = await import(`${pathToFileURL(`${ssrDir}/entry-server.js`)}?${Date.now()}`);
  const errors = [];
  const consoleError = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  new URL(site.url); // throws unless site.json has an absolute address, which canonical and Open Graph need
  const write = async (path, page, file) => {
    // The home page is titled by its own title; other pages add the site's name, such as "Pricing · Acme"
    const title = page.title === site.name ? page.title : `${page.title} · ${site.name}`;
    const html = template
      .replace('<html lang="en">', `<html lang="${escape(site.locale)}">`)
      .replace("<title>Design system</title>", `<title>${escape(title)}</title>`)
      .replace('<meta name="description" content="" />', headTags(site, path, page))
      .replace('<div id="root"></div>', `<div id="root">${await render(path ?? "/404.html", page)}</div>`);
    writeFileSync(`${outDir}${file}`, html);
  };
  for (const [path, page] of Object.entries(pages)) {
    mkdirSync(`${outDir}${path}`, { recursive: true });
    await write(path, page, `${path}index.html`);
  }
  await write(null, notFound, "/404.html");

  const urls = Object.entries(pages)
    .filter(([, page]) => !page.noindex)
    .map(([path]) => `  <url><loc>${escape(new URL(path, site.url).href)}</loc></url>`);
  writeFileSync(
    `${outDir}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
  );
  writeFileSync(
    `${outDir}/robots.txt`,
    `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", site.url).href}\n`,
  );
  console.error = consoleError;
  if (errors.length) {
    console.error(`${brand}: rendering logged errors:\n  ${errors.join("\n  ")}`);
    process.exit(1);
  }
  console.log(
    `${brand}: ${Object.keys(pages).join(", ")}, 404.html, sitemap.xml, robots.txt in ${relative(externalDir ?? startDir, outDir) || "."}/`,
  );
}
