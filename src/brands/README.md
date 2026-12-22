# Brands

A brand is one folder with a `theme.css` that changes the look of the whole system. `src/css/base/tokens.css` holds the default variables, and a brand overrides only the ones that differ.

## Making a brand

1. Copy `src/brands/default` to `src/brands/<name>`.
2. In `theme.css`, set the `--sj-*` variables that differ.
3. Preview and build it with `BRAND=<name>`, such as `BRAND=acme npm run dev`. Without `BRAND`, the `default` brand is used.

`npm test` and CI build and test every brand folder, in light and dark, so a brand must pass the accessibility tests before it is done.

## Rules

- Change variables, not rules. Colors, fonts, sizes, spacing, radius and content widths are all variables. Only add a rule to `theme.css` when a variable cannot do the job.
- `theme.css` loads after the defaults and is unlayered on purpose, so its values win. Any rule you add also beats every layered rule. Keep rules short, and scope them like the rest of the project.
- **Dark mode needs its own values.** A color you set replaces the default in both themes. For every color you set, also set its dark value in a `@media (prefers-color-scheme: dark)` block. Inverse bands use the dark values, so also set them in a `[data-color-scheme="inverse"]` block, and set `--sj-color-inverse-bg` to a dark brand color.
- Run `npm run contrast -- src/brands/<name>/theme.css` after changing any color. It checks light and dark against 4.5:1 and APCA Lc 75 for text, and 3:1 for UI and the focus ring, and it exits with an error if a pair fails. Fix every failing pair before the brand is done.
- A brand folder only contains its own overrides. Never put a brand name or a brand condition in shared files.
- Do not delete or edit another brand's folder.
