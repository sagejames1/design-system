# Data

Page content as plain data. `showcase.js` drives the showcase page: every heading level, text style, content width and component. Brand pages live in `src/brands/<brand>/content/`, one JSON file per page, each holding `{ title, description, noindex?, sections }`, so editors can change them in Pages CMS (see the root README). The build puts `title` and `description` in the page's `<title>` (followed by the site's name, except on the home page), meta description and Open Graph tags. `noindex: true` keeps a page out of search results and the sitemap, such as a campaign page.

Each brand's `content/site.json` holds `{ name, url, locale, image, nav, footer }`: the brand's name; its full address, such as `https://acme.example`, used for canonical links, Open Graph and the sitemap; its language, such as `en-US`, for `<html lang>`; its link-preview image in `public/`, such as `/og-image.png` (1200 by 630 pixels); the links its header shows (`nav: [{ href, label }]`) and the links its footer shows (`footer: [{ href, label }]`). `types.js` calls this shape `Site`.

## Shape

A page is an array of sections. Every section has:

- `id`: unique on the page. It becomes the anchor on the section's heading, such as `/#cards`.
- `type`: the set that renders it. It must match a key in `src/sets/index.js`.
- `title`: the section's heading.
- `description` and `action: { href, label }`: optional. They render in the section header next to the title. The action shows as a secondary button, and only when it has both an `href` and a `label`.
- the content for its type, below.

| `type`     | Content fields                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| `intro`    | `text`: a paragraph                                                                                                      |
| `headings` | `items`: `[{ level: 1 to 6, text }]`                                                                                     |
| `text`     | `paragraphs`: a list of paragraphs, each one line of Markdown. Only `[label](href)` links and `` `code` `` are formatted |
| `widths`   | `items`: `[{ size: "narrow" \| "base" \| "full", title, text, link?: { href, label } }]`                                 |
| `cards`    | `items`: `[{ title, text, image?, link?: { href, label } }]`                                                             |
| `schemes`  | `items`: `[{ scheme: "light" \| "dark" \| "inverse", title, text, link?: { href, label } }]`                             |

An `image` is `{ src, alt, width, height, srcset? }`: its address, its text alternative (`""` when it only decorates), the file's size in pixels, and optionally other sizes of the same file, such as `"/a-800.webp 800w, /a-1600.webp 1600w"`. In a `.js` data file, import the image file, as `showcase.js` does, so the build copies it with a fingerprint in its name; the import is its address. Brand content JSON gives the address of a file in the brand's `public/` folder, such as `/photo.webp`, which Pages CMS's image library uploads there.

`types.js` holds the same shapes as JSDoc types, including `Page` and `BrandSection`, the section of a brand component, whose fields the component defines. Files that start with `// @ts-check` are checked against them, and `npm run typecheck` fails on a misspelled `type`, a missing field or an unknown one. The typecheck does not read JSON, so `npm run validate` checks brand content instead, against `content.schema.json`: a misspelled `type`, a missing or unknown field, a duplicate section `id`, and a page whose first section, and only that one, is not an `intro` (its `h1`). A brand component describes its section in a `schema.json` beside its `.jsx`. CI runs the check. At runtime, a section with an unknown `type` still logs an error, and the build fails on it.

## Rules

- Content is plain data: strings, numbers, arrays and objects. No JSX and no HTML strings.
- Keep a type's fields in line with this table, `types.js` and `content.schema.json`. When you add or change a set, update all three, and its block in `.pages.yml`, so editors see the same fields.
- Do not add styling or layout fields, such as colors or widths in pixels. Those belong in CSS and brands.
- The showcase page has several `h1` elements on purpose, so it tests every heading level. A real page has exactly one `h1`.
