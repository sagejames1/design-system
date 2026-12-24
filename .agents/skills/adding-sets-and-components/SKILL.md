---
name: adding-sets-and-components
description: "Adds or changes a page section (set) in src/sets or a reusable component in src/components of this design system, the house way, including the registry, data docs and showcase entries the tests require. Use when asked to build a new section, block, set or component, such as a hero, FAQ, testimonial, button or badge, or to add a field or option to an existing one. Not for brand colors or token changes."
---

# Adding sets and components

A set is one section of a page, `<section data-set="<type>">`, picked by a section's `type` in the data. A component is a smaller piece used inside sets, such as `Card`. Read `src/css/README.md` and the README for the folder you work in (`src/sets/README.md` or `src/components/README.md`) before writing code; they hold the rules. Copy the newest working example: `src/sets/cards/` for a set and `src/components/card/` for a component.

## A new set touches five places

Missing any one of these is the usual failure. A section whose `type` is not registered fails `npm run build`, and the tests fail when a folder in `src/sets` or `src/components` is not on the showcase page.

1. `src/sets/<type>/<Type>.jsx`, starting with `// @ts-check`, plus `<type>.css` only if it needs styles, imported by the `.jsx`. The folder name is lowercase and equals the `type`.
2. One line in the registry, `src/sets/index.js`, and the set in the list of core sets in `src/sets/README.md`.
3. A row for the type's fields in the table in `src/data/README.md`, its JSDoc type in `src/data/types.js`, its `$defs/section-<type>` in `src/data/content.schema.json` (`npm run validate` fails without it), and a block in each brand's `sections` in `.pages.yml`, so editors can add it. Define a block without images once under `components:` and list it in each brand as `{ name: <type>, component: <type> }`. A block with an image is written out in each brand, with its image field as `component: <brand>-image`, because the image field picks the brand's own library.
4. An example section in `src/data/showcase.js`.
5. A mention in the root `README.md` where sets or components are listed, if the change adds something a reader would look for.

A new component needs its folder (`<Name>.jsx` and `<name>.css`), a use on the showcase page with a `data-<folder>` attribute on its root (such as `data-card`), and a line in the components section of the root `README.md`.

## Markup and CSS the house way

- Set markup is `<section aria-labelledby={id} data-set="<type>">` with a `<div className="content-width">` inside. Open it with `<SectionHeader id={id} title={title} description={description} action={action} />` from `src/components/section-header/`, which renders the `<h2>` and puts the anchor `id` on it. Use `<h3>` for item titles. Only `intro` and `hero`, which hold the page `<h1>`, skip `SectionHeader`; a new opener like them also goes in `H1_SETS` in `scripts/validate.mjs`.
- Reuse what exists: `Actions` for a row of buttons (the first is primary), `Markdown` and `Inline` for editor text, `Media` for every image and `Card` for boxed items. Never render an HTML string.
- A section must fit 320px with whole words and survive 200% text: the reflow tests fail on anything that spills, clips or scrolls sideways, including a table. Give grid columns `minmax(0, 1fr)`, and stack a wide table on narrow screens, as `comparison` does.
- Props are plain data and children. A set never imports from `src/data/` and nothing fetches data.
- All CSS sits inside `@layer components`, scoped to `[data-set="<type>"]` or `[data-<name>]`, with element selectors and `data-*` attributes nested under the scope. Options are `data-*` attributes, not classes; the only classes are the shared layout ones.
- Layout changes inside a set use `@container` on elements inside `.content-width`, never on `.content-width` itself; to change the set's top-level layout, add an inner `<div>` and style `.content-width > div`. Breakpoints are 640, 768, 1024, 1280 and 1536px, in range syntax such as `(width >= 768px)`.
- Every value comes from an existing `--sj-*` variable, and every length uses logical properties. Ask before adding a token, breakpoint, layer, shared class, or an option the design does not ask for.
- Pages ship no JavaScript. A part that cannot work without it, such as something visitors drag, gets an `island.js` beside its `.jsx` and `data-island="<folder>"` on the element it works on; follow [the islands section](../../../src/pages/README.md#islands). The prerendered HTML must work without the island, and decoration it moves goes in an `aria-hidden="true"` element.

A component only one brand needs goes in that brand's `components/` folder instead; see `src/brands/README.md`. A brand section component also needs a `schema.json` beside its `.jsx` and a block in that brand's `sections` in `.pages.yml`. A brand component that renders the page `<h1>` says `"x-page-heading": true` in its `schema.json` instead of going in `H1_SETS`.

## Before you finish

1. `node .agents/skills/reviewing-token-changes/scripts/check-tokens.mjs` passes, so every `var(--sj-…)` you used exists.
2. `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` pass. The tests cover every brand, both themes, phone size and screenshots; check and accept new screenshots with `npm run test:screenshots -- --update-snapshots`, which needs Docker.
3. You looked at the showcase (`npm run dev`, then `/showcase/`) at 320px, tablet and desktop width, in light and dark, with keyboard focus visible and nothing scrolling sideways at 320px.
