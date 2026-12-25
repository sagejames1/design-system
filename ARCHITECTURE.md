# Architecture

One shared codebase serves every brand. A brand changes values, not code; it may add code of its own, but it never changes shared code. Each brand builds its own static site from the same code.

## Four layers, from shared to brand

```text
core              src/css, src/sets, src/components, src/pages: markup, layout, behavior
semantic tokens   src/css/base/tokens.css: the --sj-* variables, the contract between the two
brand theme       src/brands/<brand>/theme.css: values for the tokens that differ
content           src/brands/<brand>/content/: the brand's pages, as plain data
```

**Core** is shared by every brand. Sets and components style themselves only through tokens, so they work in any brand without knowing which one.

**Semantic tokens are the contract.** Tokens name a role, such as `--sj-color-link` or `--sj-space-lg`, not a value. Colors are `light-dark()` pairs, so a brand states each color once for both themes. Components may add their own tokens, such as `--sj-card-padding`, defaulting to the global ones. Changing what a token means, or removing one, breaks brands, so it needs agreement first.

**A brand theme** sets token values. It can restyle the whole system without a single rule.

**Content** is data: each page is a JSON file holding a list of sections, and each section names its type. Editors change it in Pages CMS, which commits to the repository, and `npm run validate` checks it against `src/data/content.schema.json` in CI.

**A brand can live in its own repository.** The theme and content layers, with the brand's header, footer and components, are one folder, so a real brand can keep that folder in a repository of its own and install this one as a package pinned to a release tag. Its editors see only its content, every brand still runs one codebase, and a brand takes a core change when it moves to the new tag. [src/brands/README.md](src/brands/README.md#a-brand-in-its-own-repository) says how.

## What a brand may change

A brand may:

- set any public token in `theme.css`, including component tokens on their component, such as `[data-card] { --sj-card-radius: 0; }`
- write its own pages in `content/`
- design its own header and footer in `header/` and `footer/`, with their links in `content/site.json`, and give either an island (`island.js`) when it needs JavaScript in the browser
- add components only it needs in `components/`, built from public tokens and core pieces in `src/components/`, with an island (`island.js`) when one needs JavaScript in the browser

A brand may not:

- edit shared files, or add a brand name or brand condition to them
- import shared internals, such as `src/css` or `src/sets`, or another brand's files
- define new `--sj-*` tokens, or hard-code colors outside its color tokens

ESLint enforces the imports, and `tests/css/tokens.spec.js` fails on an unknown `--sj-*` name or a raw color in any brand file. The accessibility and screenshot tests run against every brand.

## The header and footer are slots each brand fills

Some parts of a page must look completely different on each site, such as the header and footer. Theming one shared header into every brand does not work, so these are slots: core requires them and owns the page around them, and each brand supplies its own.

**Core owns the page shell** in `src/pages/Page.jsx`: the skip link, and the `<header>`, `<main id="main">` and `<footer>` elements. Every page of every brand has the same landmarks and the same first stop for keyboard users, so no brand can lose them.

**The brand fills the slots** with `header/Header.jsx` and `footer/Footer.jsx` in its folder, and their links come from its `content/site.json`, which editors change in Pages CMS. Each brand writes its own markup and CSS. A brand that lacks one of the three files does not build. The default brand has a plain header and footer to copy.

**Tests check what visitors can do, not the design.** `tests/a11y/shell.spec.js` runs on every brand: the skip link is the first stop and jumps to main, each landmark appears once and every `<nav>` has a distinct name, Tab reaches every nav link at 320px, tablet and desktop width, opening collapsed menus on the way, Escape closes an open header menu and returns focus to its button, the footer shows its links, and only links to the current page carry `aria-current="page"`. The contrast, focus, reflow and axe tests cover the header and footer like the rest of the page.

Core may add building blocks that brands can use in their slots, such as a disclosure menu for small screens. They go in `src/components/`, which brand code may import.

## The brand layer is a last resort

`site.css` imports each brand's `theme.css` into the `brand` cascade layer, the last one, so a rule there beats every shared rule. Use it only for a small override that no token can express, scoped like any set or component rule. When a brand needs the same override twice, or another brand needs it too, the fix is a token in core.

## How a component moves from brand to core

1. **Brand-local.** A component starts in the one brand that needs it, in `src/brands/<brand>/components/`.
2. **Shared, opt-in.** When a second brand needs it, it moves out of the brand into shared code that brands opt into, instead of being copied. No component has reached this stage yet, so the opt-in folder does not exist; create it, with a way for a brand to list what it uses, when the first one does.
3. **Core.** When most brands use it, it becomes a core set or component in `src/sets/` or `src/components/`, available to every brand.

A component that fits every brand can go straight to core, as Acme's `stats` did. Each move keeps the component's tokens and data shape, so brand themes and content keep working.
