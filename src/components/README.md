# Components

A component is a small reusable piece that sets or pages place inside their content, such as a card. A section of a page is a set, not a component; see [../sets/README.md](../sets/README.md).

Read [../css/README.md](../css/README.md) before writing a component's CSS.

## Layout of a component

```text
src/components/<name>/
  <Name>.jsx     the component
  <name>.css     its styles, imported by the .jsx
```

Each component gets its own folder and its own CSS file. Look at `card/` for a plain component and `section-header/` for one that renders nothing when it has no content. `media/` is the one way to show an image, so every image reserves its space. `skip-link/` is placed by the page shell, not by sets, and brands may use components in their header and footer.

- `button/` is a link styled as a button: `variant="secondary"` (outlined, the default) or `variant="primary"` (filled with the link color), with a visible border in forced colors.
- `actions/` is a row of buttons from a list of links: the first is primary, the rest secondary. Hero, media and text, and the call to action use it.
- `markdown/` renders the safe Markdown subset editors write: `Inline` for one line (links, `` `code` ``, `**bold**`, `*italic*`), and `Markdown` for blocks (paragraphs, lists, quotes, subheadings one level below the section heading, tables, and figures: `![alt](/photo.webp "caption")` on a line of its own). A figure's image needs its size, written `=WIDTHxHEIGHT` after the address; in brand content `scripts/markdown-images.mjs` adds it from the file at build time, so editors never type it. Text keeps the reading width, and figures and tables use the whole column. It builds React elements, never HTML strings, so content cannot inject markup.

## Rules

- Scope the CSS to one `data-*` attribute on the component's root element, such as `[data-card]`. Do not invent class names.
- The component imports its own CSS: `import "./card.css";`.
- Props are plain data and children. A component never fetches data.
- Pass any other props through to the root element, so callers can add `id` and `aria-*`. Card shows how.
- A component with a heading takes a `headingLevel`, so it fits under any section heading, and gives the heading a stable `useId()` id that callers can point `aria-describedby` at.
- No inline styles, no color or size values in the `.jsx`. Style through CSS and the `--sj-*` variables.
- Use the right semantic element, such as `<article>` for a card, and keep it keyboard accessible.
- Options and state are `data-*` attributes, such as `data-variant="..."`, not extra classes. Add one only when the design needs it.
- Do not style anything for a variant or component that does not exist yet.

## Adding a component

1. Create the folder with the `.jsx` and `.css`.
2. Add it to the showcase: use it in a set, or add a section in `src/data/showcase.js`, so it can be seen and tested in light and dark.
3. Mention it in the root `README.md` components section.
