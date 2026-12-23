# Pages

A page renders a list of sections inside the page shell. `Page.jsx` renders the skip link, the brand's `Header` in `<header>`, the sections in `<main id="main">` and the brand's `Footer` in `<footer>`, so every page of every brand has the same landmarks; see [the brands README](../brands/README.md#header-and-footer). It looks up each section's `type` in the core sets and the brand's components, and renders it with its `id` and content as props. `src/site.js` lists the pages of the active brand: one per file in its `content/` folder, plus `/showcase/`, built from `src/data/showcase.js` and the examples of the brand's components.

## Rules

- A page holds no styling. Layout belongs to sets, and shared layout to `src/css/base`.
- A real page has exactly one `<h1>`, in its first section, and heading levels stay in order. The showcase is the exception.
- Pages get their sections as data. A page does not reach into a set's internals.
- `Page.jsx` owns the skip link and the `<header>`, `<main>` and `<footer>` elements. Sets and brand components never render them.

## Rendering

**Decision: pages are prerendered to HTML at build time, and ship no JavaScript.** `npm run build` builds every brand's site from the same code into `dist/<brand>/`, one `index.html` per page, so visitors, search engines and link previews get the full content from the HTML, and `#anchor` links work without JavaScript.

How it works: `scripts/build.mjs` runs a Vite client build for the CSS and the HTML template, then a Vite server build of `src/entry-server.jsx`, which renders each page in `src/site.js` with React's `prerender` from `react-dom/static`. The script writes each page into the template with its head tags, and removes the script tag. From the page and the brand's `content/site.json` it sets `<html lang>`, the title ("Page · Brand", or the brand's name alone on the home page), the description, the canonical link, Open Graph and Twitter card tags, `robots` `noindex` for pages that ask for it, and `Organization` structured data on the home page. It also writes `404.html` (the `notFound` page in `src/site.js`, with the shell), `sitemap.xml` with every indexable page's full address, and `robots.txt`. `tests/seo/head.spec.js` checks all of it on every brand. A console error while rendering, such as an unknown section type, fails the build.

`npm run dev` still renders in the browser, through `src/main.jsx` and `src/App.jsx`, so edits show at once.

No page has interactive parts yet, so no page ships JavaScript, and a test checks it. When a component needs the browser, such as a menu, give the pages that use it a small client entry that hydrates only that component, and keep every other page free of JavaScript.

Write components so they can prerender:

- Render the same output from the same props. Do not read `window`, `document`, `localStorage` or the current time while rendering. Use `useEffect` for anything that needs the browser.
- Make ids with `useId()`, not counters or random values, so server and browser agree.
- Keep interactivity in small components, so pages without it need no JavaScript.

## Adding a page

Add a file to the brand's `content/` folder, such as `src/brands/acme/content/about.json` for `/about/`, in the shape in [../data/README.md](../data/README.md), or create it in Pages CMS. Nothing else changes. `npm run validate` checks it.
