# Pages

A page renders a list of sections as sets. `Showcase.jsx` takes sections from `src/data/showcase.js`, looks up each section's `type` in `src/sets/index.js`, and renders it with its `id` and content as props.

## Rules

- A page holds no styling. Layout belongs to sets, and shared layout to `src/css/base`.
- A real page has exactly one `<h1>`, in its first section, and heading levels stay in order. The showcase is the exception.
- Pages get their sections as data. A page does not reach into a set's internals.
- Wrap sections in `<main>`.

## Adding a page

1. Add its content to `src/data/`, following [../data/README.md](../data/README.md).
2. Create `src/pages/<Name>.jsx`, copying `Showcase.jsx`.
3. Render it from `src/App.jsx`. There is no router yet, so adding more than one page means adding one.
