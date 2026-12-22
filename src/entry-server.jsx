// @ts-check
// Renders the active brand's pages to HTML at build time; scripts/build.mjs writes them to files
import { prerender } from "react-dom/static";
import Page from "./pages/Page.jsx";
import { pages } from "./site.js";

export { pages };

/** @param {string} path a key of `pages`, such as "/" or "/showcase/" */
export async function render(path) {
  const { prelude } = await prerender(<Page path={path} sections={pages[path].sections} />);
  return new Response(prelude).text();
}
