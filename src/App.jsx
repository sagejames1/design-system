// @ts-check
// The page for a path, rendered in the browser by `npm run dev`. The build prerenders pages instead.
import { useEffect } from "react";
import Page from "./pages/Page.jsx";
import { islands, notFound, pages } from "./site.js";

// Elements whose island has started, so StrictMode's second effect run does not start it twice
const started = new WeakSet();

/** @param {{ path: string }} props */
export default function App({ path }) {
  // Start each island on its elements, as the build's script does on a built page
  useEffect(() => {
    for (const element of document.querySelectorAll("[data-island]")) {
      const name = /** @type {HTMLElement} */ (element).dataset.island ?? "";
      if (started.has(element)) continue;
      started.add(element);
      if (!islands[name]) console.error(`data-island="${name}" has no ${name}/island.js`);
      else islands[name]().then(({ default: start }) => start(/** @type {HTMLElement} */ (element)));
    }
  }, []);

  const page = pages[path] ?? pages[`${path}/`];
  if (!page) return <Page path={path} sections={notFound.sections} />;
  return <Page path={pages[path] ? path : `${path}/`} sections={page.sections} />;
}
