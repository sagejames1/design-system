// @ts-check
// Renders the active brand's pages to HTML at build time; scripts/build.mjs writes them to files
import { prerender } from "react-dom/static";
import Page from "./pages/Page.jsx";
import { notFound, pages, site } from "./site.js";

export { notFound, pages, site };

/**
 * @param {string} path the page's path, such as "/" or "/showcase/"
 * @param {import("./data/types.js").Page} page
 */
export async function render(path, page) {
  const { prelude } = await prerender(<Page path={path} sections={page.sections} />);
  return new Response(prelude).text();
}
