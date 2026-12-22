---
name: adding-brands
description: "Creates or changes a brand in this design system: a src/brands/<name>/theme.css that overrides --sj-* tokens, with light and dark colors that pass WCAG 2 and APCA contrast. Use when asked to add, set up, retheme or recolor a brand, apply a client's colors or fonts, or fix a brand's failing contrast. Not for changing the default tokens in src/css/base/tokens.css; use reviewing-token-changes for that."
---

# Adding brands

A brand is one folder, `src/brands/<name>/theme.css`, that overrides only the `--sj-*` variables that differ from `src/css/base/tokens.css`. Read `src/brands/README.md` first; it holds the rules. This skill is the procedure and the checks.

## Procedure

1. Copy `src/brands/default` to `src/brands/<name>`. Use a lowercase folder name. Never edit or delete another brand's folder.
2. Collect what the brand changes: colors, fonts, type sizes, spacing, radius, content widths. List the variables you can set with `grep -o -e '--sj-[a-z0-9-]*' src/css/base/tokens.css | sort -u`. Set only variables that already exist; adding a token is an ask-first change.
3. Write every color twice: once in `:root` and once in the `@media (prefers-color-scheme: dark)` block. A color set only in `:root` replaces the default dark value too, so the light color ends up on the dark background. A `var(--sj-color-…)` alias needs no dark value, because it follows the aliased color.
4. Run the checks below and fix every failure.
5. Preview it with `BRAND=<name> npm run dev`, and check the showcase at 320px, tablet and desktop width in light and dark.
6. Run `npm test`. It builds and tests every brand folder, so the new brand must pass the accessibility tests, not only the quick contrast check.

## Checks

Run these from the repository root:

- `npm run contrast -- src/brands/<name>/theme.css` checks 12 text, link, focus and border pairs in light and dark. It reads only hex colors and `var()` aliases, so write colors as hex.
- `node .agents/skills/reviewing-token-changes/scripts/check-tokens.mjs` finds misspelled or removed tokens and colors with no dark value. A misspelled variable fails silently in the browser.
- `npm test` is final. It checks every `--sj-color-*` token against every background, plus the rendered text, so it can fail where `npm run contrast` passes.

## Fixing a failing pair

For each failing pair, run the suggestion script with the foreground color, the background color and the pair's kind (text, focus or border). It keeps the hue and saturation, changes lightness, and prints the closest passing color on each side:

```sh
node .agents/skills/adding-brands/scripts/suggest-color.mjs "#0b3d91" "#111827"
node .agents/skills/adding-brands/scripts/suggest-color.mjs "#1d4ed8" "#111827" --kind focus
```

Pick the side that keeps the brand's look, usually darker in light mode and lighter in dark mode. When a brand color must stay exact, such as a logo blue that fails as link text, keep it for `--sj-color-primary` only where it passes and give `--sj-color-link` its own passing value; tell the user which brand colors you changed and why. Rerun the checks after every change, because one color can sit in several pairs.

## Gotchas

- `src/main.jsx` imports `@brand/theme.css`; Vite resolves it from `BRAND` (default `default`). Do not edit `main.jsx` to switch brands.
- `theme.css` is unlayered on purpose, so any rule in it beats every set and component. Change variables, not rules; add a rule only when no variable can do the job.
- Never put a brand name or a brand condition in a shared file.
