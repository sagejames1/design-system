# Data

Page content as plain data. `showcase.js` drives the showcase page: every heading level, text style, content width and component. A CMS can supply the same shapes later.

## Shape

A page is an array of sections. Every section has:

- `id`: unique on the page. It becomes the anchor on the section's heading, such as `/#cards`.
- `type`: the set that renders it. It must match a key in `src/sets/index.js`.
- `title`: the section's heading.
- `description` and `action: { href, label }`: optional. They render in the section header next to the title. The action shows as a secondary button, and only when it has both an `href` and a `label`.
- the content for its type, below.

| `type` | Content fields |
| --- | --- |
| `intro` | `text`: a paragraph |
| `headings` | `items`: `[{ level: 1 to 6, text }]` |
| `text` | `paragraphs`: a list of paragraphs, each a list of runs. A run is a string, `{ link: { href, label } }`, `{ code }` or `{ small }` |
| `widths` | `items`: `[{ size: "narrow" \| "base" \| "full", title, text, link?: { href, label } }]` |
| `cards` | `items`: `[{ title, text, link?: { href, label } }]` |
| `schemes` | `items`: `[{ scheme: "light" \| "dark" \| "inverse", title, text, link?: { href, label } }]` |

## Rules

- Content is plain data: strings, numbers, arrays and objects. No JSX and no HTML strings.
- Keep a type's fields in line with this table. When you add or change a set, update the table.
- Do not add styling or layout fields, such as colors or widths in pixels. Those belong in CSS and brands.
- The showcase page has several `h1` elements on purpose, so it tests every heading level. A real page has exactly one `h1`.
