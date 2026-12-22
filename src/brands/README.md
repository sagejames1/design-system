# Brands

A brand is one folder with a `theme.css` that changes the look of the whole system. `src/css/base/tokens.css` holds the default variables, and a brand overrides only the ones that differ.

## Making a brand

1. Copy `src/brands/default` to `src/brands/<name>`.
2. In `theme.css`, set the `--sj-*` variables that differ.
3. Preview and build it with `BRAND=<name>`, such as `BRAND=acme npm run dev`. Without `BRAND`, the `default` brand is used.

`npm test` and CI build and test every brand folder, in light and dark, so a brand must pass the accessibility tests before it is done.

`acme/` is a sample brand to copy from.

## Rules

- Change variables, not rules. Colors, fonts, sizes, spacing, radius and content widths are all variables. Only add a rule to `theme.css` when a variable cannot do the job.
- Set component tokens, such as `--sj-card-padding`, on the component, not `:root`: `[data-card] { --sj-card-padding: 1rem; }`.
- `site.css` imports `theme.css` into the `brand` layer, the last one, so its values and any rule you add beat the defaults and every set and component. Keep rules short, and scope them like the rest of the project.
- **Write each color once, with both themes:** `--sj-color-primary: light-dark(#0f766e, #99f6e4);`. A plain value is used in both themes. `--sj-color-inverse-bg` takes one value, a dark brand color, because bands always use the dark theme.
- Run `npm run contrast -- src/brands/<name>/theme.css` after changing any color. It reads hex colors, `var()` aliases and `light-dark()`. It checks light and dark against 4.5:1 and APCA Lc 75 for text, and 3:1 for UI and the focus ring, and it exits with an error if a pair fails. Fix every failing pair before the brand is done.
- A brand folder only contains its own overrides. Never put a brand name or a brand condition in shared files.
- Do not delete or edit another brand's folder.
