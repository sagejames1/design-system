// @ts-check
// The page for a path, rendered in the browser by `npm run dev`. The build prerenders pages instead.
import Page from "./pages/Page.jsx";
import { pages } from "./site.js";

/** @param {{ path: string }} props */
export default function App({ path }) {
  const page = pages[path] ?? pages[`${path}/`];
  if (!page) {
    const notFound = { id: "not-found", type: "intro", title: "No page at this address", text: "Check the address." };
    return <Page path={path} sections={[notFound]} />;
  }
  return <Page path={pages[path] ? path : `${path}/`} sections={page.sections} />;
}
