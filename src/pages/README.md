# Pages

A page renders a list of sections as sets. `Showcase.jsx` takes sections from `src/data/showcase.js`, looks up each section's `type` in `src/sets/index.js`, and renders it with its `id` and content as props.

## Rules

- A page holds no styling. Layout belongs to sets, and shared layout to `src/css/base`.
- A real page has exactly one `<h1>`, in its first section, and heading levels stay in order. The showcase is the exception.
- Pages get their sections as data. A page does not reach into a set's internals.
- Wrap sections in `<main>`.

## Rendering

**Today pages render only in the browser.** `index.html` ships an empty `<div id="root">`, and React fills it from a JavaScript bundle of about 70 kB gzipped. That is fine for the showcase.

**Recommendation: prerender real pages to HTML at build time.** This is a proposal waiting for a decision; nothing is built yet. The reasons:

- Visitors see content before, and without, JavaScript, so first paint is faster on slow phones.
- Search engines and link previews read the full page from the HTML.
- `#anchor` links work natively, so the re-scroll workaround in `src/App.jsx` can go.
- Marketing pages change when content is published, not per visitor, so a page can be built once and served as a static file.
- It is cheap here: there is no data fetching, and React's `prerender` (from `react-dom/static`) with a small Vite server entry renders each page to a file. Pages without interactive parts can ship no client JavaScript at all.

The costs are a second build entry, a list of pages to render (a small router), and the rules below. The alternative is to keep the system a client-rendered showcase that real sites copy into their own framework, which a CMS such as Statamic would render anyway.

Either way, write components so they can prerender:

- Render the same output from the same props. Do not read `window`, `document`, `localStorage` or the current time while rendering. Use `useEffect` for anything that needs the browser.
- Make ids with `useId()`, not counters or random values, so server and browser agree.
- Keep interactivity in small components, so pages without it need no JavaScript.

## Adding a page

1. Add its content to `src/data/`, following [../data/README.md](../data/README.md).
2. Create `src/pages/<Name>.jsx`, copying `Showcase.jsx`.
3. Render it from `src/App.jsx`. There is no router yet, so adding more than one page means adding one.
