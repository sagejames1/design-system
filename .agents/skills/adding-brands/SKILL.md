---
name: adding-brands
description: "Creates or changes a brand in this design system: a src/brands/<name>/ folder whose theme.css overrides --sj-* tokens, with light and dark colors that pass WCAG 2 and APCA contrast. Use when asked to add, set up, retheme or recolor a brand, apply a client's colors or fonts, or fix a brand's failing contrast. Not for changing the default tokens in src/css/base/tokens.css; use reviewing-token-changes for that."
---

# Adding brands

A brand is one folder, `src/brands/<name>/`: a `theme.css` that overrides only the `--sj-*` variables that differ from `src/css/base/tokens.css`, its pages in `content/`, and optional components of its own. Read `src/brands/README.md` and `ARCHITECTURE.md` first; they hold the rules. This skill is the procedure and the checks.

## Procedure

A real brand, such as a client's or the portfolio in `sagejames1/sj-portfolio`, can live in its own repository instead; see "A brand in its own repository" in `src/brands/README.md`. There the folder is that repository's root, `npm run dev`, `npm run contrast` and `npm test` replace the `BRAND=<name>` commands below, and `.pages.yml` has one collection and one image library. The procedure is otherwise the same.

1. Copy `src/brands/default` to `src/brands/<name>`. Use a lowercase folder name. Never edit or delete another brand's folder.
2. Collect what the brand changes: colors, fonts, type sizes, spacing, radius, content widths. List the variables you can set with `grep -o -e '--sj-[a-z0-9-]*' src/css/base/tokens.css | sort -u`. Set only variables that already exist; adding a token is an ask-first change.
3. Write each color once, with both themes: `--sj-color-primary: light-dark(#0f766e, #99f6e4);`. A plain color applies in both themes, so the light color would end up on the dark background. A `var(--sj-color-…)` alias follows the aliased color. `--sj-color-inverse-bg` takes one dark value, because bands always use the dark theme.
4. Write the home page in `content/index.json`, in the shape in `src/data/README.md`. Set the brand's name, address, language and links in `content/site.json`, replace `public/favicon.svg` and `public/og-image.png`, and design its header and footer in `header/` and `footer/`, following "Header and footer" in `src/brands/README.md`. Add the brand's group and image library to `.pages.yml` by copying another brand's.
5. Run the checks below and fix every failure.
6. Preview it with `BRAND=<name> npm run dev`, and check the home page and `/showcase/` at 320px, tablet and desktop width in light and dark.
7. Run `npm test`. It builds and tests every brand folder, so the new brand must pass the accessibility tests, not only the quick contrast check.

## Checks

Run these from the repository root:

- `npm run validate` checks the brand's content JSON and `site.json` against the schema.

- `npm run contrast -- src/brands/<name>/theme.css` checks every foreground token against every background in light, dark and on the inverse band, with the same rules as the tests. It reads hex colors, `var()` aliases and `light-dark()`, so write colors as hex.
- `node .agents/skills/reviewing-token-changes/scripts/check-tokens.mjs` finds misspelled or removed tokens. A misspelled variable fails silently in the browser; `npm test` also fails on it, and on a raw color outside the color tokens.
- `npm test` is final. It also checks the rendered text and the screenshots, so it can fail where `npm run contrast` passes. A new brand needs its screenshots once: check them, then run `npm run test:screenshots -- --update-snapshots`, which needs Docker.

## Fixing a failing pair

For each failing pair, run the suggestion script with the foreground color, the background color and the pair's kind (text, focus or border). It keeps the hue and saturation, changes lightness, and prints the closest passing color on each side:

```sh
node .agents/skills/adding-brands/scripts/suggest-color.mjs "#0b3d91" "#111827"
node .agents/skills/adding-brands/scripts/suggest-color.mjs "#1d4ed8" "#111827" --kind focus
```

Pick the side that keeps the brand's look, usually darker in light mode and lighter in dark mode. When a brand color must stay exact, such as a logo blue that fails as link text, keep it for `--sj-color-primary` only where it passes and give `--sj-color-link` its own passing value; tell the user which brand colors you changed and why. Rerun the checks after every change, because one color can sit in several pairs.

## Gotchas

- `src/css/site.css` imports `@brand/theme.css` into the `brand` layer; Vite resolves `@brand` from `BRAND` (default `default`). Never edit shared files to switch brands.
- The `brand` layer comes last, so any rule in `theme.css` beats every set and component. Change variables, not rules; add a rule only when no variable can do the job.
- Never put a brand name or a brand condition in a shared file.
