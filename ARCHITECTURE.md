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

**Content** is data: each page is a list of sections, and each section names its type. A CMS can supply the same shapes.

## What a brand may change

A brand may:

- set any public token in `theme.css`, including component tokens on their component, such as `[data-card] { --sj-card-radius: 0; }`
- write its own pages in `content/`
- add components only it needs in `components/`, built from public tokens and core pieces in `src/components/`

A brand may not:

- edit shared files, or add a brand name or brand condition to them
- import shared internals, such as `src/css` or `src/sets`, or another brand's files
- define new `--sj-*` tokens, or hard-code colors outside its color tokens

ESLint enforces the imports, and `tests/css/tokens.spec.js` fails on an unknown `--sj-*` name or a raw color in any brand file. The accessibility and screenshot tests run against every brand.

## The brand layer is a last resort

`site.css` imports each brand's `theme.css` into the `brand` cascade layer, the last one, so a rule there beats every shared rule. Use it only for a small override that no token can express, scoped like any set or component rule. When a brand needs the same override twice, or another brand needs it too, the fix is a token in core.

## How a component moves from brand to core

1. **Brand-local.** A component starts in the one brand that needs it, in `src/brands/<brand>/components/`.
2. **Shared, opt-in.** When a second brand needs it, it moves out of the brand into shared code that brands opt into, instead of being copied. No component has reached this stage yet, so the opt-in folder does not exist; create it, with a way for a brand to list what it uses, when the first one does.
3. **Core.** When most brands use it, it becomes a core set or component in `src/sets/` or `src/components/`, available to every brand.

Each move keeps the component's tokens and data shape, so brand themes and content keep working.
