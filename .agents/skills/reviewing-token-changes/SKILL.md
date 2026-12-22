---
name: reviewing-token-changes
description: "Reviews or makes changes to the --sj-* design tokens in src/css/base/tokens.css and their effect on every brand, set and component: renames, removals, new tokens, and new default values. Use when a diff touches tokens.css or a brand theme.css, when asked to rename, add, remove or retune a token, or to check for broken or unused variables. Not for creating a brand; use adding-brands."
---

# Reviewing token changes

Tokens are the `--sj-*` variables in `src/css/base/tokens.css`, with dark values in its `@media (prefers-color-scheme: dark)` block. Every set and component reads them, and each folder in `src/brands/` overrides some of them. A token mistake does not fail the build: a misspelled `var()` or a brand still setting a renamed token silently does nothing. Changing any file in `src/css/base/` and adding a token are ask-first changes, so get the user's approval before making one, and say what it affects.

## Steps

1. Scope the change: `git diff <base> -- src/css/base/tokens.css src/brands` for a review, or the token the user named.
2. Run `node .agents/skills/reviewing-token-changes/scripts/check-tokens.mjs`. It fails on uses of undeclared tokens, brand overrides of tokens that no longer exist, brand colors with no dark value, and `--sj-*` declarations in set or component files. It also lists declared tokens that nothing uses.
3. For each renamed or removed token, list every use and every brand that sets it: `grep -rn -e '--sj-old-name' src`. A rename is done only when no file uses the old name. Each brand that set the old name needs the same value under the new one, in both its `:root` and dark blocks.
4. For a new color token, check that its name gives it the right role, because the contrast tests choose the pairs from the name: `bg`, `surface`, `surface-*` and `*-bg` are backgrounds, `border*` are borders, `focus*` are focus rings, and anything else is checked as text against every background. Give it a dark value in `tokens.css`.
5. Run `npm run contrast` for the defaults and `npm run contrast -- src/brands/<name>/theme.css` for each brand, then `npm test`, which builds and tests every brand. `npm run contrast` checks a fixed list of 12 pairs, so a new color token is checked only by `npm test`.
6. Update the README sections that list tokens (the variables list in the root `README.md` under "Making a new brand") in the same change.

## Report

When reviewing, sort each finding into one of three kinds and give `file:line` evidence:

- Violation: code breaks the system, such as a hard-coded color, a misspelled token or a missing dark value. Fix it.
- System gap: the code needs something the tokens do not have, such as a third spacing step. Propose a token and ask; do not add it.
- Outdated docs: a README or `AGENTS.md` describes a token that changed. Fix the docs in the same change.

Say which checks you ran and which you could not run.
