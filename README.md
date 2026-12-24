# design-system

A foundation for marketing sites. Colors, fonts and sizes are `--sj-*` CSS variables, so a brand changes values, not code, and every brand builds its own static site from the same code. It ships with a dark theme, accessible contrast, and React components built with Vite.

## Quick start

```sh
npm install
npm run dev     # the default brand's site; the showcase is /showcase/
npm run build   # every brand's site, prerendered to HTML, in dist/<brand>/
npm run preview # serves the built site (BRAND=acme npm run preview for a brand)
npm run typecheck  # checks the JSDoc types, such as the data shapes
npm run validate   # checks every brand's content JSON against the schema
npm run lint    # ESLint, and Prettier formatting (npm run format fixes it)
```

## Structure

```text
src/
  css/
    site.css          declares the layer order, imports the base files and the brand
    base/
      reset.css       box sizing, body margin, images
      tokens.css      the --sj-* variables, colors as light-dark()
      elements.css    color schemes, body, headings, links, focus ring
      sets.css        section spacing
      layouts.css     .content-width, -narrow, -base, -full
  brands/             one folder per brand: theme.css, public/, header/, footer/, content/ (JSON) and components/
    default/          the defaults, with a plain header and footer and a sample home page
    acme/             a sample brand with its own header and footer
  sets/               page sections, one folder per type
    cards/Cards.jsx   one folder per set: intro, hero, text, rich-text, faq, cards, media-text, timeline,
                      stats, logos, testimonials, pricing, comparison, team, gallery, contact, cta,
                      and headings, widths and schemes for the showcase
    cards/cards.css   scoped to [data-set="cards"]
    index.js          maps a section's type to its set
  components/         small reusable pieces
    card/Card.jsx
    card/card.css
    button/           a link styled as a button (primary and secondary variants)
    actions/          a row of buttons, the first one primary
    markdown/         the safe Markdown subset editors write, as React elements
    section-header/   the heading, description and action that open a section
    skip-link/        the first stop on every page, which jumps to the main content
    media/            an image that reserves its space and loads lazily
  pages/Page.jsx      the page shell: skip link, the brand's header and footer, and the sections
  data/showcase.js    the content of the showcase page
  site.js             the active brand's pages and section types
  entry-server.jsx    renders pages to HTML for the build
  App.jsx
  main.jsx            imports the CSS, mounts React
index.html            the HTML template for every page; the build fills in each page's head tags
scripts/build.mjs      prerenders each brand's site (npm run build)
scripts/brands.mjs     where each brand's folder is and where it builds, for every script and test
scripts/markdown-images.mjs adds each Markdown image's size from its file, at build time
scripts/sj.mjs         the sj command a brand in its own repository runs (sj build, sj test, ...)
scripts/contrast.mjs   color contrast check (npm run contrast)
scripts/contrast-rules.js contrast math and pair rules, shared with the tests
```

## Brands

A brand is one folder in `src/brands/`: a `theme.css` with the token values that differ, its pages in `content/`, and optional components of its own. `src/brands/acme` is a sample. `BRAND=<name> npm run dev` shows one; `npm run build` builds every brand's site. How to make one, the variables a brand can set, and the rules are in [src/brands/README.md](src/brands/README.md); why it works this way is in [ARCHITECTURE.md](ARCHITECTURE.md).

A real brand can instead live in its own repository, which installs this one as a package and runs its build and tests with the `sj` command; see [src/brands/README.md](src/brands/README.md#a-brand-in-its-own-repository).

## Editing content

Editors change each brand's pages, header and footer links and images in [Pages CMS](https://pagescms.org), a free hosted editor that shows forms and commits every save to this repository. `.pages.yml` at the repository root says what they can edit: per brand, a **Pages** collection (`content/<page>.json`), a **Site settings** file (`content/site.json`) and an image library (`public/`). The "add section" menu offers only the section types the brand can render. Every save runs CI, where `npm run validate`, the build and the tests catch broken content. No deploy is set up yet, so a save changes the repository, not a live site.

To set it up and invite editors:

1. Sign in at [app.pagescms.org](https://app.pagescms.org) with a GitHub account that has write access to the repository, install the Pages CMS GitHub App on this repository only, and open it.
2. Open the project, go to **Collaborators**, choose **Invite collaborator** and enter the editors' email addresses. They need no GitHub account. Each gets an email with a link, and must sign in with the address that received it.
3. Invite yourself at a second address first and make a test edit, such as a footer link in a brand's **Site settings**, to see what an editor sees. Check that CI passes on the commit it makes.
4. Remove someone in **Collaborators** when they no longer edit. Their past commits stay in the history.

Editors save straight to `main`. They can edit and add pages but not rename or delete them, because a page's filename is its address; a developer does that. Their commits come from the Pages CMS app unless `.pages.yml` sets `commit.identity: user`. When a set's fields change, update its block in `.pages.yml` with `src/data/content.schema.json`; a new brand needs its own entries there too.

## Light, dark and inverse

Every color is a `light-dark(light, dark)` value, and the `color-scheme` of the element that uses it picks one. The page follows the visitor's system setting. Set `data-color-scheme` on any element to override it for everything inside:

| Value     | Inside the element                                                |
| --------- | ----------------------------------------------------------------- |
| `light`   | the light theme, even on a dark page                              |
| `dark`    | the dark theme, even on a light page                              |
| `inverse` | a band: the dark theme on `--sj-color-inverse-bg`, in both themes |

A theme toggle sets `data-color-scheme` on `<html>`. The element repaints its own text and background, so it works on a `<section>`, a band or a single panel. The `schemes` set on the showcase page shows all three.

## Accessibility

The default colors meet WCAG 2 contrast (4.5:1 for text, 3:1 for UI) in both themes, and APCA Lc 75 or higher for text. The stylesheet also keeps link underlines, shows a 3px focus ring on `:focus-visible`, and uses `rem` units so text scales with the browser setting.

Check contrast with `npm run contrast`. It checks every brand in `src/brands` on top of `src/css/base/tokens.css`; to check one, pass its file: `npm run contrast -- src/brands/<name>/theme.css`. It checks every foreground token against every background token in light, dark and on the inverse band, with the same rules and math as the browser tests (`scripts/contrast-rules.js`), and exits with an error if a pair fails. Run it whenever colors change. CI runs it too.

### Accessibility tests

```sh
npx playwright install --with-deps chromium webkit   # once, downloads the test browsers
npm test                          # builds every brand and runs the tests
```

The tests use Playwright and axe-core on the built site of every brand in `src/brands`, in Chromium and WebKit, in light and dark mode, at desktop and phone sizes. Each project runs only the tests that can differ there; `playwright.config.js` lists them. Every run builds the site afresh. Node is pinned in `.nvmrc`. CI runs them on pushes and pull requests that change the site, the tests or their config (`.github/workflows/test.yml`); changes to docs and `.agents/skills` alone skip them. They fail on:

- any axe violation of WCAG 2.0, 2.1 or 2.2 A/AA, or an axe best practice, on the whole page, which must show every set and component
- a color token pair or rendered text below WCAG 2 contrast (4.5:1 text, 3:1 large text, borders and focus rings) or below its APCA Lc target (Lc 75 body text, 60/45 for larger text, 30 borders, 45 focus ring)
- controls that Tab cannot reach in order, that lack a visible focus ring with contrast, or that are hidden behind other content when focused; target size comes from axe
- vague link text, links without underlines, and motion under `prefers-reduced-motion: reduce`
- sideways scrolling, content spilling out of its box, or boxes overlapping, at 320px wide, at 200% text or with wider text spacing. A canary test checks that this check still finds a card too short for its text
- a section from `src/data/showcase.js` that does not render, or any console error

### Screenshot tests

`tests/visual` takes a screenshot of every set and brand component at 320px, 768px and 1280px, in light and dark, for every brand, and compares it with the committed one in `tests/visual/sets.spec.js-snapshots`. A change that moves one pixel fails, so a token or base change shows which sets it touches.

Text renders slightly differently on every machine, so the screenshots are taken and compared only in Playwright's Docker image, which CI runs everything in. Plain `npm test` skips them. With Docker running:

```sh
npm run test:screenshots                          # compare
npm run test:screenshots -- --update-snapshots    # accept an intended change
```

Look at the diff in the report (`npx playwright show-report`) before accepting, and commit the new images with the change. When `@playwright/test` is upgraded, change the image tag in `package.json` and `.github/workflows/test.yml` to match, then update the screenshots.

New work is covered without editing the tests, as long as it follows the conventions:

- Every folder in `src/sets` and `src/components` must appear on the showcase page. Add a section to `src/data/showcase.js` for a new set, and render each component with a `data-<folder>` attribute, like `data-card`.
- Every `--sj-color-*` token is checked against every background token in both themes. The name sets its role: `bg`, `surface`, `surface-*` and `*-bg` are backgrounds, `border*` are borders, `focus*` are focus rings, and everything else is text. `inverse-*` tokens are checked only inside an inverse band.

Automated tests can't judge everything, so still check new work with a screen reader and the keyboard.

## Pages, sets and components

**Sets** are page sections, like the sets in a CMS. Each one is a `<section aria-labelledby="…" data-set="name">`, named by its heading, which carries the `id`, with a `.content-width` inside it (the widths set uses the width classes instead), and its CSS is scoped to `[data-set="name"]`. `.content-width` is the query container, so `@container` rules work on elements inside it, not on `.content-width` itself.

**Components** are smaller pieces used inside sets and pages. Each lives in its own folder with its own CSS, which it imports. Seven so far:

- `card`: `<Card title="...">children</Card>` renders `<article data-card>` with an `<h3>` title. `headingLevel` (2 to 6, default 3) keeps it one below the heading the card sits under. `headingId` sets the title's `id`, so a link inside can say `aria-describedby={headingId}`; without it the title gets a stable id from `useId()`. Any other prop, such as `id` or `aria-*`, goes on the `<article>`.
- `button`: `<Button href variant>label</Button>` renders `<a data-button data-variant>`, a link styled as a button: `variant="secondary"` (outlined, in the link color, the default) or `variant="primary"` (filled with the link color).
- `actions`: `<Actions links />` renders a list of links as buttons, the first primary and the rest secondary. It renders nothing for an empty list.
- `markdown`: `<Markdown source />` renders paragraphs, lists, quotes, subheadings, tables and figures (images with captions, sized from their files at build time), and `<Inline text />` renders one line with links, `` `code` ``, `**bold**` and `*italic*`. Both build React elements, never HTML, so content cannot inject markup.
- `section-header`: `<SectionHeader id title description action />` renders the `<h2>` (with the anchor `id`), an optional description and an optional action, shown as a secondary `Button`, inside `<header data-section-header>`. It renders nothing when it has nothing to show. Every set opens with it.
- `skip-link`: `<SkipLink href>label</SkipLink>` renders `<a data-skip-link>`, kept above the top of the page until it has keyboard focus. `Page.jsx` puts it first on every page, pointing at `#main`.
- `media`: `<Media src alt width height srcset sizes />` renders `<img data-media>` with `loading="lazy"` and `decoding="async"`. `width` and `height` are the file's size in pixels and are required, so the browser reserves the space before the image loads; CSS scales it to the column and keeps the ratio. `alt` is required, `""` for a decorative image. The set that places it passes `sizes`, the width its layout shows the image at. Cards show it when an item has an `image`.

**The page shell** in `src/pages/Page.jsx` is the same on every page: the skip link, then `<header>`, `<main id="main">` and `<footer>`. Each brand fills the header and footer with its own components and links, as [src/brands/README.md](src/brands/README.md#header-and-footer) describes.

**Pages** are prerendered to static HTML at build time, for each brand, and ship no JavaScript except the islands of the interactive components they render; see [src/pages/README.md](src/pages/README.md#rendering), which also lists the rules that keep components prerenderable.

**Pages** render a list of sections from data. Each section has a `type`, an optional `id` (its anchor, like `#cards`, made from its heading when missing; see `src/pages/anchors.js`) and its content. `src/sets/index.js` maps the `type` to a set, so adding a section type means adding a set and one line there. The data can come from a CMS later.

`src/data/showcase.js` drives the showcase page, `/showcase/` in every brand's site: every heading level, text style, content width and component, plus the brand's own components. The page has several `h1` elements on purpose, so don't copy it as a real page.

**Content widths.** `layouts.css` provides the width classes. Narrow and base center a block and cap its width, minus a 2rem gutter on small screens; full spans the screen:

| Class             | Max width                                                                     |
| ----------------- | ----------------------------------------------------------------------------- |
| `.content-narrow` | 40rem                                                                         |
| `.content-base`   | 72rem, the default. `.content-width`, which every set uses, is the same width |
| `.content-full`   | none: edge to edge at any size, with no gutter                                |

`.content-full` is for background bands. Put the content inside it in a `.content-base`.

**Bands.** Give a band `data-color-scheme="inverse"`. It paints `--sj-color-inverse-bg`, a dark brand color, and everything inside it uses the dark-theme colors, so text, links, the focus ring and cards stay readable in both themes. Never paint a band with `--sj-color-primary`: links and the focus ring use that color and would disappear.

Change the sizes with `--sj-content-narrow`, `--sj-content-base` and `--sj-content-gutter`.

## Working in this repo

[ARCHITECTURE.md](ARCHITECTURE.md) explains the layers, what a brand may change and how a component moves from one brand to core. Each source directory has a README with the rules for that directory. Read it before you change anything there: [css](src/css/README.md), [sets](src/sets/README.md), [components](src/components/README.md), [brands](src/brands/README.md), [data](src/data/README.md) and [pages](src/pages/README.md).

Agents also get step-by-step skills in `.agents/skills/` for adding a brand, adding a set or component, reviewing token changes and syncing these docs. Each one follows the READMEs and adds checks: `adding-brands/scripts/suggest-color.mjs` proposes the nearest color that passes contrast, and `reviewing-token-changes/scripts/check-tokens.mjs` finds misspelled, removed and unused tokens.

## CSS conventions

The rules are in [src/css/README.md](src/css/README.md): cascade layers, scoped `data-*` selectors, logical properties, container queries in range syntax, and values only from `--sj-*` tokens.
