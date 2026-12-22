# CSS

Rules for anyone, human or agent, writing CSS in this project. Follow them. If this file and the code disagree, the newest files in `src/sets/` and `src/components/` show current practice.

## Where CSS goes

| What you are styling                    | File                                                                   | Scope selector                         |
| --------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------- |
| A page section (set)                    | `src/sets/<type>/<type>.css`, imported by the set's `.jsx`             | `[data-set="<type>"]`                  |
| A component                             | `src/components/<name>/<name>.css`, imported by the component's `.jsx` | `[data-<name>]`, such as `[data-card]` |
| A brand                                 | `src/brands/<brand>/theme.css`                                         | `:root` overrides                      |
| Variables, bare elements, shared layout | `src/css/base/*.css`                                                   | none                                   |

`site.css` declares the layer order, then imports the base files and the brand. A new base file must be imported there, inside one of the layers.

Do not put set or component CSS in `base/`. A CSS file that no `.jsx` imports does nothing.

## Rules

### Layers

`site.css` declares the layers in order: `@layer reset, base, layouts, components, brand;`. A later layer beats an earlier one whatever the specificity, so the import order of the `.jsx` files no longer decides which rule wins.

| Layer        | What goes in it                                                                           |
| ------------ | ----------------------------------------------------------------------------------------- |
| `reset`      | `base/reset.css`: box sizing, body margin, images                                         |
| `base`       | `base/tokens.css` and `base/elements.css`: the variables, color schemes and bare elements |
| `layouts`    | `base/layouts.css` and `base/sets.css`: the shared layout classes and set spacing         |
| `components` | every set and component file                                                              |
| `brand`      | the brand's `theme.css`, which `site.css` imports into it                                 |

- Wrap a set or component file in `@layer components`, and a base file in its layer from the table.
- Write nothing outside a layer. Unlayered CSS beats every layer, the brand's too.
- Brand files are plain CSS; `site.css` puts them in the `brand` layer, so their values win.

### Selectors

- Use element selectors and `data-*` attributes, nested under the scope selector. Do not invent class names and do not use BEM.
- The only classes are the shared layout ones: `.content-width`, `.content-narrow`, `.content-base` and `.content-full`. Use them in markup instead of restyling them.
- Options and state are `data-*` attributes, targeted with `&[data-...]`. For native state, use what the browser or ARIA already gives you: `[open]`, `:checked`, `[aria-current="page"]`.
- Do not write selectors for markup or variants that no component outputs today.
- No `!important`. If a rule does not apply, check the layers.

### Syntax

- Plain CSS with native nesting. No preprocessors.
- Use logical properties: `margin-block-end`, `padding-inline`, `inline-size`, `max-inline-size`, `inset-block-start`. Not `margin-bottom`, `width` or `top`.
- Use range syntax in queries: `(width >= 768px)`, not `min-width`.
- Nest each query inside the rule it changes.
- Write the small-screen layout first, then add to it.

### Values

- Take every color, font, size and spacing value from an `--sj-*` variable in `base/tokens.css`. Do not hard-code colors, and do not use a fixed gray for text. Use `--sj-color-text` and `--sj-color-text-muted`, which a brand and the color scheme can change.
- Color tokens are `light-dark(light, dark)` values. Write new ones that way, and never add a `prefers-color-scheme` block for colors. To change the theme of a region, set `data-color-scheme` on it in the markup.
- Use only variables that exist. A misspelled `var()` fails silently in the browser; the tests catch it.
- Do not create a `:root` block in a set or component file. A component may declare its own tokens, named `--sj-<component>-*`, on its scope selector, with a global token as the default: `--sj-card-padding: var(--sj-space-lg)`. Brands override them on the same selector.
- When you set a heading's size, use the matching `--sj-font-size-h1` to `-h6` variable. The scale has six levels.
- Paragraphs stop at `--sj-measure`, about 65 characters, because longer lines are hard to read. Do not widen them.
- Spacing and sizes are `rem`. Reuse `--sj-space-sm`, `-md`, `-lg` and `-xl` before adding a step. Use `px` only for borders, outlines, radii and queries.

### Responsive layout

| Situation                           | Use          |
| ----------------------------------- | ------------ |
| Layout change inside a set          | `@container` |
| Page-level layout, header or footer | `@media`     |

Sets use container queries because the same set can sit in a full-width page or a narrow column. Breakpoints are written as pixels: 640, 768, 1024, 1280 and 1536.

Things that catch people out:

- **An element cannot query itself.** A set's query container is `.content-width`. `@container` rules work on elements inside it, not on `.content-width` or the `<section>`. To change the top-level layout of a set, add an inner `<div>` and style `.content-width > div`.
- **Do not add outer margin or padding to a set.** `base/sets.css` gives every `[data-set]` its vertical padding.
- **`.content-full` is only for background bands.** Put its content in a `.content-base`, and color the band with `data-color-scheme="inverse"`, not a background color of its own.
- **Base styles add margins** to headings, paragraphs and lists. Reset the ones you do not want.
- **Do not limit the width of a full-width element**, such as with `max-inline-size`, or its background gets cut off. Limit the content inside it.
- **Nothing may scroll sideways at 320px.** Use `minmax(0, 1fr)` in grids, and `overflow-wrap` where long content could push a column wider.

### Accessibility

- Text contrast must be at least 4.5:1 (WCAG 2) and APCA Lc 75, and UI and focus indicators at least 3:1, in both light and dark. Run `npm run contrast` whenever a color changes, and fix every failing pair. For a brand, pass its file: `npm run contrast -- src/brands/<name>/theme.css`. The script reads `base/tokens.css`, applies the brand on top, and checks light, dark and the inverse band.
- Never remove a focus outline without a visible replacement. Check that `overflow: hidden` does not clip it.
- Links keep their underline. Color alone must not be the only cue.
- For every transition or animation, nest `@media (prefers-reduced-motion: reduce)` in the same rule and turn it off.
- If you replace a native control's look and show its state with a background color, add a `forced-colors: active` rule.
- Add `@media print` when the screen layout would print badly.

### Comments

The default is no comment. Add one only when someone could tidy the code and silently break something, and keep it to a line that says why.

## What the tools check

`tests/css/tokens.spec.js` fails when any CSS file, shared or brand, uses an `--sj-*` name that no shared file defines, or hard-codes a color. Raw colors belong only in `base/tokens.css`, and in a brand's `theme.css` as the value of a `--sj-color-*` token. ESLint stops brand code from importing shared internals.

Prettier formats CSS, but it only formats. No linter reads the rest of the CSS rules, so these are enforced by review, and by you reading this file:

- every rule sits in the layer for its file, and nothing is unlayered
- no hard-coded fonts, sizes or spacing, and `px` only for borders, outlines, radii and queries
- logical properties only, and queries in range syntax, nested in the rule they change, small screens first
- selectors scoped to `[data-set]` or `[data-<component>]`, no invented classes and no BEM
- no `!important`, and no selectors for markup that no component outputs
- no `:root` blocks in set or component files, and component tokens named `--sj-<component>-*`
- reduced motion, forced colors and print handled where they apply

The tests catch some of the results: too little contrast, sideways scrolling and overflow, and, through the screenshot tests, any change to how a set looks. ESLint checks the `.jsx` files for hooks, keys and accessibility rules such as `alt` text.

## Ask before you

- Add a token, a breakpoint, a layer or a shared class
- Change any file in `base/`
- Add an option or variant the design does not require
- Remove a value that looks odd. It may be deliberate

## Before you finish

1. `npm run build` passes.
2. Every selector matches markup a component outputs.
3. Every `--sj-*` variable you used exists.
4. It works at 320px, at tablet width and at desktop width, in light and dark.
5. Keyboard focus is visible.
6. Reduced motion and print are handled where they apply.
7. `npm run contrast` passes if you touched a color.
