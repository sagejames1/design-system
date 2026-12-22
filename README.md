# design-system

A small CSS starter built on `--sj-*` custom properties, with a dark theme and accessible color contrast, plus React components. The stylesheets are plain CSS. Vite builds the components.

## Files

| File | What it holds |
| --- | --- |
| `src/styles.css` | Variables, dark mode, base element styles and the set layout |
| `src/layouts.css` | Content width classes |
| `index.html` | Sample page that mounts the React components |
| `src/components/<name>/` | One folder per component, with its `.jsx` and its own `.css` |

Run `npm install`, then `npm run dev` to preview and `npm run build` to build. The global stylesheets are imported once, in `src/main.jsx`, and each component imports its own CSS:

```js
import "./styles.css";
import "./layouts.css";
```

## Variables

All variables are defined in `:root` in `src/styles.css`. Change a value there and everything that uses it updates.

- **Colors:** `--sj-color-primary`, `-secondary`, `-accent`, `-text`, `-text-muted`, `-bg`, `-surface`, `-border`, `-link`, `-link-hover` and `-focus`
- **Fonts:** `--sj-font-body`, `--sj-font-heading`, `--sj-font-mono`
- **Type:** `--sj-font-size` (1.1rem) plus small, large and h1 to h3 sizes, two weights and two line heights
- **Spacing:** `--sj-space-xs` to `--sj-space-xl`
- **Layout:** `--sj-max-width`, `--sj-radius`

## Dark mode

A `prefers-color-scheme: dark` block overrides the color variables when the visitor's system is set to dark. There is no manual toggle.

## Accessibility

Colors meet WCAG 2 contrast (4.5:1 for text, 3:1 for UI) and APCA Lc 75 or higher for text, in both themes. The stylesheet also keeps link underlines, shows a 3px focus ring on `:focus-visible`, and uses `rem` units so text scales with the browser setting.

Recheck contrast after changing any color.

## Layout

All rules sit in `@layer components`, and the `:root` variables sit outside it.

**Sets.** A set is a `<section data-set="name">` with a `.content-width` inside it. `.content-width` is the query container, so `@container` rules work on elements inside it, not on `.content-width` itself. The sample set turns its inner `div` into two columns at 768px of container width:

```html
<section data-set="sample">
  <div class="content-width">
    <div>
      <div>One column</div>
      <div>Two columns from 768px</div>
    </div>
  </div>
</section>
```

**Content widths.** `src/layouts.css` provides four classes that center a block and cap its width, minus a 2rem gutter on small screens:

| Class | Max width |
| --- | --- |
| `.content-narrow` | 40rem |
| `.content-base` | 48rem |
| `.content-wide` | 64rem |
| `.content-full` | 160rem, with no gutter |

Change the sizes with `--sj-content-narrow`, `--sj-content-base`, `--sj-content-wide`, `--sj-content-full` and `--sj-content-gutter`.

## Components

Each component lives in its own folder under `src/components/` and imports its own CSS. The only component so far is `card`: `<Card title="...">children</Card>` renders `<article data-card>` and is styled in `src/components/card/card.css`.

## Conventions

- Selectors are scoped with `[data-set="name"]` and use element selectors, not invented class names.
- Options and state use `data-*` attributes.
- Layout uses logical properties, such as `margin-inline` and `inline-size`.
- Container queries use range syntax. Breakpoints are written as pixel values, such as `768px`.
