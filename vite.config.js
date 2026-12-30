import { existsSync, globSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { brandDir, coreDir, externalDir, outDir, themeNames } from "./scripts/brands.mjs";
import markdownImages from "./scripts/markdown-images.mjs";

// The brand comes from the environment, such as `BRAND=acme npm run dev`, or is the outside folder
// in BRAND_DIR (see scripts/brands.mjs). `@brand` points at its folder.
const brand = externalDir ? "" : process.env.BRAND || "default";
const dir = `${brandDir(brand)}/`;
if (!existsSync(`${dir}theme.css`)) {
  throw new Error(`The brand folder ${dir} has no theme.css`);
}

// Islands: the island.js of a set, a core component, a brand component or the brand's header or footer,
// which makes it interactive in the browser. Each one is its own entry, named after its folder, so
// scripts/build.mjs can add it to the pages that render that component and to no others.
const islands = Object.fromEntries(
  [
    ...globSync("src/{sets,components}/*/island.js", { cwd: coreDir }).map((file) => path.join(coreDir, file)),
    ...globSync("{components/*,header,footer}/island.js", { cwd: dir }).map((file) => path.join(dir, file)),
  ].map((file) => [`island-${path.basename(path.dirname(file))}`, file]),
);

// A brand with extra themes gets one inline script at the top of <head>, the only script a page runs
// before it draws: it puts the theme the visitor picked, saved in localStorage as "sj-theme", on
// <html data-theme>, so a new page never flashes the default theme. Other brands get no script.
// It runs again on pagereveal, before a page prerendered on hover is shown, since the visitor may
// have picked another theme after it rendered.
const themes = themeNames(brand);
const restoreTheme = {
  name: "restore-theme",
  transformIndexHtml: () =>
    themes.length
      ? [
          {
            tag: "script",
            attrs: { "data-theme-script": true },
            children: `(function(){function r(){try{var t=localStorage.getItem("sj-theme"),d=document.documentElement.dataset;if(${JSON.stringify(themes)}.indexOf(t)>-1)d.theme=t;else delete d.theme}catch(e){}}r();addEventListener("pagereveal",r)})()`,
            injectTo: "head-prepend",
          },
        ]
      : [],
};

export default defineConfig({
  // The design system's folder, so the build works when it is run from a brand's own repository
  root: coreDir,
  // markdownImages gives each image in the brand's Markdown content its size, read from its file
  plugins: [react(), markdownImages(dir), restoreTheme],
  // Each brand has its own static files, such as its favicon and link-preview image
  publicDir: `${dir}public`,
  resolve: {
    alias: { "@brand": dir },
  },
  // The dev server may serve a brand folder outside the design system
  server: { fs: { allow: [coreDir, dir] } },
  build: {
    // Each brand builds to its own folder, so brands can be built and previewed side by side
    outDir: outDir(brand),
    emptyOutDir: true,
    rolldownOptions: { input: { index: path.join(coreDir, "index.html"), ...islands } },
    // .vite/manifest.json tells scripts/build.mjs which files each island needs
    manifest: true,
    // Browsers with native light-dark(). For older targets the build rewrites light-dark() into a
    // fallback that resolves on :root, so data-color-scheme regions would keep the page's colors.
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
});
