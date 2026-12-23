---
name: syncing-docs
description: "Checks this design system's READMEs and AGENTS.md against the code and fixes factual drift: file paths, commands, the data-shape table, the token list, the set and component lists, and the project structure. Use after adding or changing a set, component, token, brand mechanism or script, before a release, or when asked whether the docs are up to date. Not for writing new guides or changing what the rules say."
---

# Syncing docs

This repo keeps its rules in docs: `AGENTS.md`, `ARCHITECTURE.md`, the root `README.md`, and one README per folder (`src/css`, `src/sets`, `src/components`, `src/brands`, `src/data`, `src/pages`). Agents follow them literally, so a stale line causes wrong code. When a README and the code disagree, the newest files in `src/sets/` and `src/components/` show current practice (`AGENTS.md` says so); fix the doc to match the code and tell the user.

## What to check, and against what

- Every path in backticks in a doc must exist. This lists missing ones, resolving each path from the repo root, the doc's folder and `src/`, and skipping placeholders such as `src/brands/<name>`. `primitives/` and `utilities/` in `src/sets/README.md` describe the Statamic project, not this repo, so they are expected:

  ```sh
  for f in AGENTS.md README.md src/*/README.md; do d=$(dirname "$f"); grep -o '`[^` ]*/[^` ]*`' "$f" | tr -d '`' | grep -v '[<*#]' | sort -u | while read -r p; do [ -e "$p" ] || [ -e "$d/$p" ] || [ -e "src/$p" ] || echo "$f: missing $p"; done; done
  ```

- Commands (`npm run …`, `npm test`) must exist in `package.json` `scripts`, and what a doc says they do must match the script, `playwright.config.js` or `vite.config.js`.
- The table in `src/data/README.md` must have one row per key in `src/sets/index.js`, with the fields each set's `.jsx` actually reads, and `src/data/content.schema.json` and the blocks in `.pages.yml` must have the same fields.
- The variables list in `src/brands/README.md` must match the tokens in `src/css/base/tokens.css`.
- The list of core sets in `src/sets/README.md` must name every key in `src/sets/index.js`.
- The structure tree and the components section of the root `README.md` must match the folders in `src/`.
- Rules that name a selector, class, breakpoint or layer (in `src/css/README.md`) must match what the newest sets and components do.

## How to edit

- Change only the lines that are wrong. Do not rewrap or reword lines that are still true, so the diff shows only the fixes.
- Fix facts directly: paths, names, counts, commands, table rows. Ask before changing what a rule means, removing a section, or rewriting more than a few lines.
- Put each fact in one place and link to it from the others, instead of copying it into a second doc.
- Docs ship in the same change as the code they describe.

End with a list of each file you changed and what you fixed, plus any drift you found but did not fix and why.
