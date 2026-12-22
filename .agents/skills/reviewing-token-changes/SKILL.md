---
name: reviewing-token-changes
description: "Reviews or makes changes to the --sj-* design tokens in src/css/base/tokens.css and their effect on every brand, set and component: renames, removals, new tokens, and new default values. Use when a diff touches tokens.css or a brand theme.css, when asked to rename, add, remove or retune a token, or to check for broken or unused variables. Not for creating a brand; use adding-brands."
---

# Reviewing token changes

Tokens are the `--sj-*` variables in `src/css/base/tokens.css`; colors are `light-dark(light, dark)` pairs. Components may add their own `--sj-<component>-*` tokens in their CSS. Every set and component reads them, and each folder in `src/brands/` overrides some of them. A misspelled `var()` or a brand still setting a renamed token does nothing in the browser; `tests/css/tokens.spec.js` catches it in `npm test`. Changing any file in `src/css/base/` and adding a token are ask-first changes, so get the user's approval before making one, and say what it affects.

## Steps

1. Scope the change: `git diff <base> -- src/css/base/tokens.css src/brands` for a review, or the token the user named.
2. Run `node .agents/skills/reviewing-token-changes/scripts/check-tokens.mjs`. It fails on uses of undeclared tokens, brand overrides of tokens that no longer exist, and `--sj-*` declarations in set or component files other than a component's own tokens. It also lists declared tokens that nothing uses.
3. For each renamed or removed token, list every use and every brand that sets it: `grep -rn -e '--sj-old-name' src`. A rename is done only when no file uses the old name. Each brand that set the old name needs the same value under the new one.
4. For a new color token, check that its name gives it the right role, because the contrast tests choose the pairs from the name: `bg`, `surface`, `surface-*` and `*-bg` are backgrounds, `border*` are borders, `focus*` are focus rings, and anything else is checked as text against every background. Write it as `light-dark(light, dark)` in `tokens.css`.
5. Run `npm run contrast` for the defaults and `npm run contrast -- src/brands/<name>/theme.css` for each brand, then `npm test`, which builds and tests every brand. Both derive the pairs from token names with `scripts/contrast-rules.js`, so a new color token is checked by both.
6. Update the README sections that list tokens (the variables list in `src/brands/README.md`) in the same change.

## Report

When reviewing, sort each finding into one of three kinds and give `file:line` evidence:

- Violation: code breaks the system, such as a hard-coded color, a misspelled token or a color without its dark value. Fix it.
- System gap: the code needs something the tokens do not have, such as a third spacing step. Propose a token and ask; do not add it.
- Outdated docs: a README or `AGENTS.md` describes a token that changed. Fix the docs in the same change.

Say which checks you ran and which you could not run.
