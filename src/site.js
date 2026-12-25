// @ts-check
// The site of the active brand (BRAND, see vite.config.js): its pages, and the section types they
// can use. Content and components are found by folder, so a brand registers nothing here.
import sets from "./sets/index.js";
import { sections as showcaseSections } from "./data/showcase.js";

// The brand fills the page shell's header and footer, from the links in its content/site.json. Every
// brand must have all three files; the build stops when one is missing.
export { default as Header } from "@brand/header/Header.jsx";
export { default as Footer } from "@brand/footer/Footer.jsx";
export { default as site } from "@brand/content/site.json";

/** @typedef {import("./data/types.js").Page} Page */

const components = import.meta.glob("@brand/components/*/*.jsx", { eager: true, import: "default" });
const examples = import.meta.glob("@brand/components/*/example.js", { eager: true, import: "default" });
// Pages are JSON, so editors can change them in Pages CMS (.pages.yml); site.json is the settings
const content = import.meta.glob(["@brand/content/*.json", "!@brand/content/site.json"], {
  eager: true,
  import: "default",
});

/** @param {string} path */
const folderOf = (path) => path.split("/").at(-2) ?? "";
/** @param {string} path */
const fileOf = (path) => (path.split("/").at(-1) ?? "").replace(/\.(jsx?|json)$/, "");
/** @param {string} name */
const pascal = (name) => name.replace(/(?:^|-)([a-z])/g, (_, c) => c.toUpperCase());

/**
 * Islands by folder name, loaded on demand: `npm run dev` starts them in the browser, and the build
 * adds each to the pages that render it (vite.config.js).
 * @type {Record<string, () => Promise<{ default: (element: HTMLElement) => void }>>}
 */
export const islands = Object.fromEntries(
  Object.entries(
    import.meta.glob([
      "./sets/*/island.js",
      "./components/*/island.js",
      "@brand/components/*/island.js",
      "@brand/{header,footer}/island.js",
    ]),
  ).map(([path, load]) => [folderOf(path), /** @type {any} */ (load)]),
);

// A brand component folder renders the section type named after it, from <Name>.jsx. Other files
// in the folder are pieces it uses.
/** @type {Record<string, import("react").ComponentType<any>>} */
const brandSets = {};
for (const [path, Component] of Object.entries(components)) {
  const type = folderOf(path);
  if (fileOf(path) !== pascal(type)) continue;
  if (type in sets) throw new Error(`The brand component "${type}" has the name of a core set. Rename its folder.`);
  brandSets[type] = /** @type {import("react").ComponentType<any>} */ (Component);
}

/** @type {Record<string, import("react").ComponentType<any>>} Every section type a page can use: core sets and brand components */
export const sectionTypes = { ...sets, ...brandSets };

/** @type {Record<string, Page>} Pages by path: the brand's content, and the showcase with its components */
export const pages = {
  ...Object.fromEntries(
    Object.entries(content).map(([path, page]) => [
      fileOf(path) === "index" ? "/" : `/${fileOf(path)}/`,
      /** @type {Page} */ (page),
    ]),
  ),
  "/showcase/": {
    title: "Design system showcase",
    // A demo of every component, with several h1s on purpose, so it stays out of search results
    noindex: true,
    description: "Every element and component of the design system, in the active brand.",
    sections: [...showcaseSections, .../** @type {Page["sections"]} */ (Object.values(examples).flat())],
  },
};

/** @type {Page} The page for an address with no page: the build writes it to 404.html */
export const notFound = {
  title: "Page not found",
  description: "There is no page at this address.",
  noindex: true,
  sections: [{ id: "not-found", type: "intro", title: "No page at this address", text: "Check the address." }],
};
