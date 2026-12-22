// @ts-check
import { useEffect } from "react";
import Page from "./pages/Page.jsx";
import { pages } from "./site.js";

/** @param {{ path: string }} props */
export default function App({ path }) {
  // The page renders after the browser has tried to jump to a #hash, so jump again
  useEffect(() => {
    let id;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      return; // a malformed hash such as #%E0 is not an anchor on this page
    }
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  const page = pages[path] ?? pages[`${path}/`];
  if (!page) {
    return (
      <main>
        <section aria-labelledby="not-found" data-set="intro">
          <div className="content-width">
            <h1 id="not-found">No page at this address</h1>
          </div>
        </section>
      </main>
    );
  }
  return <Page sections={page.sections} />;
}
