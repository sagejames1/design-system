// @ts-check
// The page for a path, rendered in the browser by `npm run dev`. The build prerenders pages instead.
import Page from "./pages/Page.jsx";
import { pages } from "./site.js";

/** @param {{ path: string }} props */
export default function App({ path }) {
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
