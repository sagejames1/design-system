# Pages

A page renders a list of sections inside the page shell. `Page.jsx` renders the skip link, the brand's `Header` in `<header>`, the sections in `<main id="main">` and the brand's `Footer` in `<footer>`, so every page of every brand has the same landmarks; see [the brands README](../brands/README.md#header-and-footer). It looks up each section's `type` in the core sets and the brand's components, and renders it with its `id` and content as props. `src/site.js` lists the pages of the active brand: one per file in its `content/` folder, plus `/showcase/`, built from `src/data/showcase.js` and the examples of the brand's components.

## Rules

- A page holds no styling. Layout belongs to sets, and shared layout to `src/css/base`.
- A real page has exactly one `<h1>`, in its first section, and heading levels stay in order. The showcase is the exception.
- Pages get their sections as data. A page does not reach into a set's internals.
- `Page.jsx` owns the skip link and the `<header>`, `<main>` and `<footer>` elements. Sets and brand components never render them.

## Rendering

**Decision: pages are prerendered to HTML at build time, and ship no JavaScript except the islands of the components they render.** `npm run build` builds every brand's site from the same code into `dist/<brand>/`, one `index.html` per page, so visitors, search engines and link previews get the full content from the HTML, and `#anchor` links work without JavaScript.

How it works: `scripts/build.mjs` runs a Vite client build for the CSS and the HTML template, then a Vite server build of `src/entry-server.jsx`, which renders each page in `src/site.js` with React's `prerender` from `react-dom/static`. The script writes each page into the template with its head tags, and removes the script tag. From the page and the brand's `content/site.json` it sets `<html lang>`, the title ("Page · Brand", or the brand's name alone on the home page), the description, the canonical link, Open Graph and Twitter card tags, `robots` `noindex` for pages that ask for it, and `Organization` structured data on the home page. It also writes `404.html` (the `notFound` page in `src/site.js`, with the shell), `sitemap.xml` with every indexable page's full address, and `robots.txt`. `tests/seo/head.spec.js` checks all of it on every brand. A console error while rendering, such as an unknown section type, fails the build.

`npm run dev` still renders in the browser, through `src/main.jsx` and `src/App.jsx`, so edits show at once.

Moving between pages: `index.html` has speculation rules that prerender a same-origin link once the visitor points at it for a moment (Chrome and Edge), so the next page opens at once, and `base/elements.css` turns on cross-document view transitions, so pages cross-fade unless the visitor asks for reduced motion (Chrome, Edge and Safari). A `<link rel="expect">` holds the first paint until `<main>` is parsed, so the fade never ends on a blank page. A prerendered page runs its scripts before the visitor sees it, so anything a page reads from the visitor's choices, such as a saved theme, must be read again on `pagereveal`. Playwright cannot test a real prerender, because Chrome turns prerendering off for a page DevTools is attached to.

Write components so they can prerender:

- Render the same output from the same props. Do not read `window`, `document`, `localStorage` or the current time while rendering. Use `useEffect` for anything that needs the browser.
- Make ids with `useId()`, not counters or random values, so server and browser agree.
- Keep interactivity in small components with an island, so pages without them need no JavaScript.

## Islands

A component that needs JavaScript in the browser, such as icons visitors can drag, gets an island: an `island.js` in its folder, next to its `.jsx`. Sets, core components and brand components can each have one, and so can a brand's `header/` and `footer/`, whose island is named `header` or `footer`. Use an island only when the interaction cannot work without it; a menu that a native popover or `<details>` can open needs none.

- The component renders `data-island="<folder name>"` on the element the island works on, usually its root.
- `island.js` default-exports a function that takes that element, such as `export default function start(element) { … }`. It is plain browser code, not React, and may import packages.
- The page's prerendered HTML must work without it: the island adds behavior, and the content is already there. It respects `prefers-reduced-motion`.
- Decoration an island moves, such as falling icons, goes in an element with `aria-hidden="true"`. The reflow tests let hidden decoration overlap and clip, since it holds no content.

`vite.config.js` makes each `island.js` its own entry. `scripts/build.mjs` looks for `data-island` in each rendered page and adds a small module script that imports the island and starts it on every marked element, so only the pages that render the component load it. It keeps the chunks islands import, including those they load later with `import()`, and deletes every other JS file; the build fails if a kept file still names a deleted one. `npm run dev` starts islands the same way, from `src/App.jsx`. `tests/a11y/data.spec.js` checks that each page has one script per island it renders and no other.

The one script outside islands restores a brand's extra theme: when the brand's `theme.css` has a `[data-theme]` block, `vite.config.js` puts a small inline script first in `<head>`, which sets the theme saved in `localStorage` on `<html>` before the page draws, and again on `pagereveal`. [The brands README](../brands/README.md#themes) explains themes.

## Adding a page

Add a file to the brand's `content/` folder, such as `src/brands/acme/content/about.json` for `/about/`, in the shape in [../data/README.md](../data/README.md), or create it in Pages CMS. Nothing else changes. `npm run validate` checks it.
