# Agent guide

A foundation design system for marketing sites: one shared codebase, and a folder per brand that changes values, not shared code. Read `README.md` for the overview and [ARCHITECTURE.md](ARCHITECTURE.md) for the layers and what a brand may change.

Stack: React 19, Vite 8, and plain CSS (cascade layers, native nesting, container queries) driven by `--sj-*` variables. No Tailwind, no TypeScript and no router: pages are prerendered to static HTML, one site per brand. Accessibility tests run with Playwright and axe.

Browser support: use Baseline Widely available features freely. Use a newer feature only with a fallback, or as an enhancement whose absence changes nothing else, such as speculation rules or view transitions. Popovers need a fallback for Firefox before 125, and anchor positioning one for Safari 18, put in `@supports`.

## Commands

- `npm install`
- `npm run dev` serves the default brand's site, rendered in the browser; the showcase page is `/showcase/`. `BRAND=<name> npm run dev` serves another brand. Edits reload live.
- `npm run build` prerenders every brand's site into `dist/<brand>/`. It must pass before you finish, and it fails on any console error while rendering. `dist/` is gitignored.
- `npm test` builds each brand's site and runs the accessibility tests (axe, contrast, keyboard, reflow), the CSS token checks and the screenshot tests, in light and dark. Run `npx playwright install --with-deps chromium webkit` once first. It must pass before you finish when you change anything the site or tests use. CI runs it on pushes that change `src/` (except READMEs), `tests/`, or the build and test config, and skips docs-only changes.
- `npm run lint` runs ESLint and checks Prettier formatting. It must pass before you finish. `npm run format` fixes the formatting.
- `npm run typecheck` checks the JSDoc types in files that start with `// @ts-check`. It must pass before you finish. Start new `.js` and `.jsx` files with `// @ts-check`.
- A visual change fails the screenshot tests in `tests/visual`, which run only in Playwright's Docker image: `npm run test:screenshots`. Check the diff, then run `npm run test:screenshots -- --update-snapshots` and commit the images with the change. Never update them to silence a change you did not intend.
- `npm run validate` checks every brand's content JSON against `src/data/content.schema.json` and each brand component's `schema.json`. It must pass before you finish when you change content, a set's fields or a brand component. CI runs it.
- `npm run contrast` is a quick color check of every brand in light, dark and on the inverse band, with no browser. Run it after any color change. For one brand: `npm run contrast -- src/brands/<name>/theme.css`.
- `BRAND=<name> npm run dev` shows a brand. Without `BRAND`, it is `default`.

## Read the README first

Each source directory has a README with the rules for it. Read the one for the directory you are editing before you change it:

- `src/css/README.md`: CSS rules and standards. Required for any CSS change.
- `src/sets/README.md`: page sections, plus reference notes from the Statamic project.
- `src/components/README.md`: reusable pieces such as the card.
- `src/brands/README.md`: brand overrides.
- `src/data/README.md`: the content shape for each section type.
- `src/pages/README.md`: pages.

If a README and the code disagree, follow the newest files in `src/sets/` and `src/components/`, and tell the user.

## Boundaries

Always:

- Check changes on the showcase page at 320px, tablet and desktop width, in light and dark.
- Run `npm run contrast` after changing any color, in `tokens.css` or a brand, and fix every failing pair.
- Update the matching README and `src/data/showcase.js` in the same change when you add or change a set, component, token or section type. The tests require every folder in `src/sets` and `src/components` to appear on the showcase page.

Ask first:

- Adding a token, breakpoint, layer or shared class.
- Changing any file in `src/css/base/`.
- Adding an option or variant the design does not require.

Never:

- Break a rule in `src/css/README.md`, such as hard-coding a color, font or spacing value, or writing CSS outside its layer.
- Change shared code for one brand. Put a brand name or brand condition in a shared file, or edit another brand's folder. [ARCHITECTURE.md](ARCHITECTURE.md) says where brand code goes instead.
- Style markup or variants that do not exist yet.
- Commit `node_modules/`, `dist/` or secrets.

## Gotchas

- A CSS file does nothing unless a `.jsx` file or `src/css/site.css` imports it.
- Colors are `light-dark(light, dark)` values. A plain color in a brand's `theme.css` applies in both themes.
- `.content-width` is the container for `@container` queries, and an element cannot query itself.
- A section whose `type` is neither a core set nor a brand component fails `npm run build`. `npm run typecheck` catches it in `showcase.js` sooner.
- Brand pages and `site.json` are JSON that editors change in Pages CMS (`.pages.yml`). Prettier skips them, and the typecheck does not read them; `npm run validate` does. When a set's fields change, update `content.schema.json` and the set's block in `.pages.yml` too.
- The showcase page, `/showcase/`, has several `h1` elements on purpose. Real pages, in `src/brands/<brand>/content/`, have one, and a test checks it.
- A brand can also live in its own repository, which installs this one from a release tag and runs `sj build` and `sj test` (`scripts/sj.mjs`). Scripts and tests find brands through `scripts/brands.mjs`, never by reading `src/brands` themselves, so they work for both. A change to anything a brand repository runs needs a new `version` and `v<version>` tag before a brand can use it.
- A brand is a folder: `theme.css`, `public/` (favicon and link-preview image), `header/`, `footer/`, `content/` (JSON pages plus `site.json`) and optional `components/`. The build stops if `content/site.json`, `header/Header.jsx` or `footer/Footer.jsx` is missing. Everything is found by folder name, so never register a brand or a brand component in shared code.

## Git

There are two remotes: `origin` (the Amp project) and `github`. Commit and push only when asked. Write the commit message as a short imperative subject, then a body that says why. When asked to push everywhere, push `main` to both.
