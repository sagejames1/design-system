# design-system

A foundation for marketing sites. Colors, fonts and sizes are `--sj-*` CSS variables, so a new brand is one CSS file. It ships with a dark theme, accessible contrast, and React components built with Vite.

## Quick start

```sh
npm install
npm run dev     # preview the showcase page
npm run build   # every brand's site, prerendered to HTML, in dist/<brand>/
npm run preview # serves the built site (BRAND=acme npm run preview for a brand)
npm run typecheck  # checks the JSDoc types, such as the data shapes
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
  brands/             one folder per brand: theme.css, content/ and components/
    default/          the defaults, with a sample home page
    acme/             a sample brand with a local component
  sets/               page sections, one folder per type
    cards/Cards.jsx   one folder per set (also intro, headings, text, widths, schemes)
    cards/cards.css   scoped to [data-set="cards"]
    index.js          maps a section's type to its set
  components/         small reusable pieces
    card/Card.jsx
    card/card.css
    button/           a link styled as a button (secondary variant)
    section-header/   the heading, description and action that open a section
  pages/Page.jsx      renders a page's list of sections
  data/showcase.js    the content of the showcase page
  site.js             the active brand's pages and section types
  entry-server.jsx    renders pages to HTML for the build
  App.jsx
  main.jsx            imports the CSS, mounts React
index.html            the HTML template for every page
scripts/build.mjs      prerenders each brand's site (npm run build)
scripts/contrast.mjs   color contrast check (npm run contrast)
scripts/contrast-rules.js contrast math and pair rules, shared with the tests
```

## Making a new brand

1. Copy `src/brands/default` to `src/brands/<name>`.
2. In `theme.css`, set only the variables that differ from `src/css/base/tokens.css`.
3. Write its pages in `content/`. [src/brands/README.md](src/brands/README.md) has the folder layout, including brand-local components.
4. Run it with `BRAND=<name> npm run dev`. `npm run build` builds every brand into `dist/<brand>/`; `BRAND=<name> npm run build` builds one. Without `BRAND`, dev and preview use the `default` brand.

`src/brands/acme` is a sample brand with real overrides: colors, the heading font and the radius. The tests run against every brand folder, in light and dark.

The brand file loads after the defaults, so its values win. Write each color once, with both themes in it: `--sj-color-primary: light-dark(#0f766e, #99f6e4);`. Then recheck contrast in both themes.

## Light, dark and inverse

Every color is a `light-dark(light, dark)` value, and the `color-scheme` of the element that uses it picks one. The page follows the visitor's system setting. Set `data-color-scheme` on any element to override it for everything inside:

| Value     | Inside the element                                                |
| --------- | ----------------------------------------------------------------- |
| `light`   | the light theme, even on a dark page                              |
| `dark`    | the dark theme, even on a light page                              |
| `inverse` | a band: the dark theme on `--sj-color-inverse-bg`, in both themes |

A theme toggle sets `data-color-scheme` on `<html>`. The element repaints its own text and background, so it works on a `<section>`, a band or a single panel. The `schemes` set on the showcase page shows all three.

Variables you can set:

- **Colors:** `--sj-color-primary`, `-text`, `-text-muted`, `-bg`, `-surface`, `-border`, `-link`, `-link-hover` and `-focus`, plus `-inverse-bg` for bands
- **Fonts:** `--sj-font-body`, `--sj-font-heading`, `--sj-font-mono`
- **Type:** `--sj-font-size-base` (1.1rem), `-sm` and `-h1` to `-h6` (h1 to h3 shrink on small screens with `clamp()`), two weights, and `--sj-line-height-body` and `-heading`
- **Spacing:** `--sj-space-sm`, `-md`, `-lg` and `-xl` (0.5, 1, 2 and 4rem)
- **Focus ring:** `--sj-focus-width` and `--sj-focus-offset`
- **Components:** `--sj-card-padding` and `--sj-card-radius`. Set these on the component, not `:root`: `[data-card] { --sj-card-radius: 0; }`
- **Layout:** `--sj-radius`, `--sj-measure` (the longest line of prose, 65ch), plus the content widths below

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

`tests/visual` takes a screenshot of every set at 320px, 768px and 1280px, in light and dark, and compares it with the committed one in `tests/visual/sets.spec.js-snapshots`. A change that moves pixels fails, so a token or base change shows which sets it touches. When the change is intended, look at the diff in the report (`npx playwright show-report`), then accept it with `npx playwright test tests/visual --update-snapshots` and commit the new images with the change.

Fonts render differently on each operating system, so the screenshots are Linux only, like CI. On macOS and Windows these tests are skipped.

New work is covered without editing the tests, as long as it follows the conventions:

- Every folder in `src/sets` and `src/components` must appear on the showcase page. Add a section to `src/data/showcase.js` for a new set, and render each component with a `data-<folder>` attribute, like `data-card`.
- Every `--sj-color-*` token is checked against every background token in both themes. The name sets its role: `bg`, `surface`, `surface-*` and `*-bg` are backgrounds, `border*` are borders, `focus*` are focus rings, and everything else is text. `inverse-*` tokens are checked only inside an inverse band.

Automated tests can't judge everything, so still check new work with a screen reader and the keyboard.

## Pages, sets and components

**Sets** are page sections, like the sets in a CMS. Each one is a `<section aria-labelledby="…" data-set="name">`, named by its heading, which carries the `id`, with a `.content-width` inside it (the widths set uses the width classes instead), and its CSS is scoped to `[data-set="name"]`. `.content-width` is the query container, so `@container` rules work on elements inside it, not on `.content-width` itself.

**Components** are smaller pieces used inside sets. Each lives in its own folder with its own CSS, which it imports. Three so far:

- `card`: `<Card title="...">children</Card>` renders `<article data-card>` with an `<h3>` title. `headingLevel` (2 to 6, default 3) keeps it one below the heading the card sits under. `headingId` sets the title's `id`, so a link inside can say `aria-describedby={headingId}`; without it the title gets a stable id from `useId()`. Any other prop, such as `id` or `aria-*`, goes on the `<article>`.
- `button`: `<Button href variant>label</Button>` renders `<a data-button data-variant>`, a link styled as a button. Only `variant="secondary"` (outlined, in the link color) exists so far.
- `section-header`: `<SectionHeader id title description action />` renders the `<h2>` (with the anchor `id`), an optional description and an optional action, shown as a secondary `Button`, inside `<header data-section-header>`. It renders nothing when it has nothing to show. Every set opens with it.

**Pages** are prerendered to static HTML at build time, for each brand, and ship no JavaScript; see [src/pages/README.md](src/pages/README.md#rendering), which also lists the rules that keep components prerenderable.

**Pages** render a list of sections from data. Each section has an `id` (also the section's anchor, like `#cards`), a `type` and its content. `src/sets/index.js` maps the `type` to a set, so adding a section type means adding a set and one line there. The data can come from a CMS later.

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

Each source directory has a README with the rules for that directory. Read it before you change anything there: [css](src/css/README.md), [sets](src/sets/README.md), [components](src/components/README.md), [brands](src/brands/README.md), [data](src/data/README.md) and [pages](src/pages/README.md).

Agents also get step-by-step skills in `.agents/skills/` for adding a brand, adding a set or component, reviewing token changes and syncing these docs. Each one follows the READMEs and adds checks: `adding-brands/scripts/suggest-color.mjs` proposes the nearest color that passes contrast, and `reviewing-token-changes/scripts/check-tokens.mjs` finds misspelled tokens and brand colors with no dark value.

## CSS conventions

The short version. The full rules are in [src/css/README.md](src/css/README.md).

- `site.css` declares the layers `reset, base, layouts, components, brand`. Sets and components sit in `@layer components`, and the brand comes last so it wins.
- Selectors are scoped with `[data-set="name"]` and use element selectors, not invented class names.
- Options and state use `data-*` attributes.
- Layout uses logical properties, such as `margin-inline` and `inline-size`.
- Container queries use range syntax. Breakpoints are written as pixel values, such as `768px`.
