# Brands

A brand is one folder. It changes values, not shared code, and it can add code of its own:

```text
src/brands/<name>/
  theme.css            values for the --sj-* tokens that differ from src/css/base/tokens.css
  public/              files copied to the site as they are: favicon.svg, og-image.png, optional site.webmanifest
  header/Header.jsx    what goes inside the page's <header>, with header.css beside it
  footer/Footer.jsx    what goes inside the page's <footer>, with footer.css beside it
  content/             the brand's pages and settings, as JSON that editors change in Pages CMS
    site.json          the brand's name, address, language, preview image, and header and footer links
    index.json         the home page, /. about.json would be /about/
  components/          optional: components only this brand uses
    <name>/
      <Name>.jsx       renders a section; its folder name is the section type
      <name>.css       optional, scoped to [data-set="<name>"]
      example.js       sections that show it on the showcase page
      schema.json      the JSON Schema of its section, which npm run validate checks content against
```

The build, the showcase page and the tests find all of this by folder name, so nothing needs registering. Every brand's site has its content pages and `/showcase/`, which shows every core set plus the brand's components.

## Making a brand

1. Copy `src/brands/default` to `src/brands/<name>`.
2. In `theme.css`, set the `--sj-*` variables that differ.
3. Write its pages in `content/` as JSON, in the shape in [../data/README.md](../data/README.md), and run `npm run validate`.
4. Set its name, address, language and links in `content/site.json`, replace `public/favicon.svg` and `public/og-image.png` (1200 by 630 pixels, used when a page is shared), optionally add `public/site.webmanifest` so visitors can add the site to a home screen (the build links it when it exists), and design its header and footer in `header/` and `footer/`. The copies from `default` are a plain starting point.
5. Add the brand to `.pages.yml`, copying another brand's group and media library, so editors can manage it.
6. Run it with `BRAND=<name> npm run dev`. The tests pick up every brand folder by themselves.

`npm test` and CI build and test every brand folder, in light and dark, so a brand must pass the accessibility tests before it is done.

`acme/` is a sample brand to copy from, with its own header and footer.

## A brand in its own repository

A real brand can live in a repository of its own, so its editors and Pages CMS see only that brand, while every brand still runs this one codebase. The brand repository holds the same folder as above, at its root, and installs this repository as the `design-system` package from a release tag, such as `"design-system": "github:sagejames1/design-system#v0.1.0"`.

The package's `sj` command runs this repository's own build, checks and tests on that folder: `sj dev`, `sj build` (into the brand's `dist/`), `sj preview`, `sj validate`, `sj contrast` and `sj test`. It sets `BRAND_DIR` to the brand's folder, which `scripts/brands.mjs` passes to everything else. The tests skip the screenshots, whose baselines belong to this repository. A brand component in its own repository imports core pieces by package name, such as `design-system/src/components/card/Card.jsx`.

To release a change for brand repositories, raise `version` in `package.json`, and tag the commit `v<version>`. Each brand moves to the new tag when it is ready. `sagejames1/sj-portfolio` is the first brand set up this way.

## Header and footer

Every page has the same shell, from `src/pages/Page.jsx`: a skip link, then `<header>`, `<main id="main">` and `<footer>`. The brand fills the header and footer with its own components, so each site can look completely different. [ARCHITECTURE.md](../../ARCHITECTURE.md#the-header-and-footer-are-slots-each-brand-fills) explains why.

- `Header` and `Footer` get `{ site, path }`: the brand's `content/site.json` and the path of the page, such as `/` or `/about/`. Render the links in `site.nav` in the header and `site.footer` in the footer, and set `aria-current="page"` on any link whose `href` is the page's path.
- Render only what goes inside the landmark: no `<header>`, `<footer>`, `<main>` or skip link of your own. Put each `<nav>` under a distinct `aria-label`, such as "Main" and "Footer".
- Follow the rules for brand components: CSS in `@layer components`, scoped to a `data-*` attribute on your root element, such as `[data-site-header]`, using only public tokens. Use `@media` for the header and footer layout, not `@container`.
- Every nav link must be reachable by Tab at 320px. A menu that collapses on small screens needs a button that opens it with Enter and closes it with Escape: a native popover (`popovertarget`) does both without JavaScript.
- `tests/a11y/shell.spec.js` checks all of this on every brand, without checking the design.

## Brand components

A brand component is a section only this brand needs, such as a booking widget. No brand in this repository has one: Acme's `stats` became the core `stats` set once it proved useful to every brand. It follows the rules for sets in [../sets/README.md](../sets/README.md): a `<section aria-labelledby={id} data-set="<name>">` with a `.content-width` inside, CSS in `@layer components`, and its props typed with JSDoc. Its folder name must not be a core set's name; the build stops if it is.

- Use only the public `--sj-*` tokens and core pieces from `src/components/`. Never import other core files or another brand's files. ESLint stops such imports, and a test fails on an unknown `--sj-*` name or a raw color in any brand file.
- Put the pieces it needs in its own folder.
- `example.js` exports an array of sections, so the showcase, the accessibility tests and the screenshot tests cover it.
- `schema.json` describes its section's fields as JSON Schema, so `npm run validate` can check the brand's content. Add a matching block to the brand's `sections` in `.pages.yml`, so editors can add it.
- A component that renders the page's `h1`, such as a hero of the brand's own, says `"x-page-heading": true` in its `schema.json`, so `npm run validate` lets it be a page's first section.
- A component that needs JavaScript in the browser gets an `island.js` and a `data-island` attribute; [the pages README](../pages/README.md#islands) explains them. Packages it imports go in the brand's own `package.json`.
- When a second brand needs it, move it to shared code rather than copying it.

## Variables a brand can set

- **Colors:** `--sj-color-primary`, `-text`, `-text-muted`, `-bg`, `-surface`, `-border`, `-link`, `-link-hover` and `-focus`, plus `-inverse-bg` for bands
- **Fonts:** `--sj-font-body`, `--sj-font-heading`, `--sj-font-mono`, and `--sj-font-display` for the wordmark and other display text in the header and footer (it defaults to the heading font)
- **Type:** `--sj-font-size-base` (1.1rem), `-sm` and `-h1` to `-h6` (h1 to h3 shrink on small screens with `clamp()`), two weights, and `--sj-line-height-body` and `-heading`
- **Spacing:** `--sj-space-sm`, `-md`, `-lg` and `-xl` (0.5, 1, 2 and 4rem)
- **Focus ring:** `--sj-focus-width` and `--sj-focus-offset`
- **Components:** `--sj-card-padding` and `--sj-card-radius`. Set these on the component, not `:root`: `[data-card] { --sj-card-radius: 0; }`
- **Layout:** `--sj-radius`, `--sj-measure` (the longest line of prose, 65ch), plus the content widths below

## Themes

A brand can offer visitors extra themes beside its own look, such as a picker in its hero. Each theme is a block in `theme.css` that sets the variables it changes, on top of the brand's:

```css
[data-theme="paper"] {
  --sj-color-primary: light-dark(#1d2a44, #ffb38a);
  --sj-font-heading: "Fraunces", Georgia, serif;
}
```

- The theme is on `<html data-theme="<name>">`; without the attribute the page has the brand's own look. Give each theme one plain `[data-theme="<name>"]` block for its variables, with its `@font-face` rules beside it: a browser downloads a font only once a theme uses it. Rules that variables cannot cover, such as another background image, go in their own blocks under that selector.
- Save the visitor's choice in `localStorage` as `sj-theme`, and set or remove `data-theme` on `<html>` yourself, from the island of the component that holds the picker. Remove both to go back to the brand's look. Without JavaScript the picker cannot work, so render it `hidden` and let the island show it.
- When `theme.css` has a theme, every page gets one small inline script, first in `<head>`, that puts the saved theme back on `<html>` before the page draws, so a new page never flashes the brand's look. It ignores names `theme.css` does not have. It runs again on `pagereveal`, when a page prerendered on hover or kept in the back/forward cache is shown, since the visitor may have picked another theme meanwhile.
- `npm run contrast` checks each theme on its own, on top of the brand's colors, and `npm test` runs the accessibility tests in each theme too, as the projects `<theme>-light` and `<theme>-dark`.
- Images and island code are the brand's: an island that shows themed images reads `data-theme` from `<html>`, and can watch it with a `MutationObserver` to follow a change on the same page.

## Rules

- Change variables, not rules. Colors, fonts, sizes, spacing, radius and content widths are all variables. Only add a rule to `theme.css` when a variable cannot do the job.
- Set component tokens, such as `--sj-card-padding`, on the component, not `:root`: `[data-card] { --sj-card-padding: 1rem; }`.
- `site.css` imports `theme.css` into the `brand` layer, the last one, so its values and any rule you add beat the defaults and every set and component. Keep rules short, and scope them like the rest of the project.
- **Write each color once, with both themes:** `--sj-color-primary: light-dark(#0f766e, #99f6e4);`. A plain value is used in both themes. `--sj-color-inverse-bg` takes one value, a dark brand color, because bands always use the dark theme.
- Run `npm run contrast -- src/brands/<name>/theme.css` after changing any color. It reads hex colors, `var()` aliases and `light-dark()`. It checks light and dark against 4.5:1 and APCA Lc 75 for text, and 3:1 for UI and the focus ring, and it exits with an error if a pair fails. Fix every failing pair before the brand is done.
- A brand folder only contains its own overrides. Never put a brand name or a brand condition in shared files.
- Do not delete or edit another brand's folder.
