# Data

Page content as plain data. `showcase.js` drives the showcase page: every heading level, text style, content width and component. Brand pages live in `src/brands/<brand>/content/`, one file per page, each exporting `{ title, description, sections }`; the build puts `title` and `description` in the page's `<title>` and meta description. A CMS can supply the same shapes later.

Each brand's `site.js` exports `{ name, nav, footer }`: the brand's name, the links its header shows (`nav: [{ href, label }]`) and the links its footer shows (`footer: [{ href, label }]`). `types.js` calls this shape `Site`.

## Shape

A page is an array of sections. Every section has:

- `id`: unique on the page. It becomes the anchor on the section's heading, such as `/#cards`.
- `type`: the set that renders it. It must match a key in `src/sets/index.js`.
- `title`: the section's heading.
- `description` and `action: { href, label }`: optional. They render in the section header next to the title. The action shows as a secondary button, and only when it has both an `href` and a `label`.
- the content for its type, below.

| `type`     | Content fields                                                                                                                     |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `intro`    | `text`: a paragraph                                                                                                                |
| `headings` | `items`: `[{ level: 1 to 6, text }]`                                                                                               |
| `text`     | `paragraphs`: a list of paragraphs, each a list of runs. A run is a string, `{ link: { href, label } }`, `{ code }` or `{ small }` |
| `widths`   | `items`: `[{ size: "narrow" \| "base" \| "full", title, text, link?: { href, label } }]`                                           |
| `cards`    | `items`: `[{ title, text, link?: { href, label } }]`                                                                               |
| `schemes`  | `items`: `[{ scheme: "light" \| "dark" \| "inverse", title, text, link?: { href, label } }]`                                       |

`types.js` holds the same shapes as JSDoc types, including `Page` and `BrandSection`, the section of a brand component, whose fields the component defines. Files that start with `// @ts-check` are checked against them, and `npm run typecheck` fails on a misspelled `type`, a missing field or an unknown one. Data from a CMS is not checked, so at runtime a section with an unknown `type`, or an unknown text run, logs an error in the browser console instead of vanishing silently, and the tests fail on any console error.

## Rules

- Content is plain data: strings, numbers, arrays and objects. No JSX and no HTML strings.
- Keep a type's fields in line with this table and `types.js`. When you add or change a set, update both.
- Do not add styling or layout fields, such as colors or widths in pixels. Those belong in CSS and brands.
- The showcase page has several `h1` elements on purpose, so it tests every heading level. A real page has exactly one `h1`.
