# Sets

A set is one section of a page, like a set in a CMS: intro, headings, cards. A page is a list of sets.

Read [../css/README.md](../css/README.md) before writing a set's CSS.

## Layout of a set

```text
src/sets/<type>/
  <Type>.jsx     the component
  <type>.css     only if the set needs its own CSS, imported by the .jsx
```

Folder names are lowercase and match the section `type` in the data. Component names are capitalized. Look at `cards/` for the standard shape and `widths/` for the one exception.

## Core sets

Every brand can use these. [../data/README.md](../data/README.md) gives each one's fields.

- Page openers: `intro` and `hero`, the only sets that render an `<h1>`. A page starts with one of them.
- Text: `text` (short paragraphs), `rich-text` (long-form Markdown, such as a legal page) and `faq` (questions that open with `<details>`).
- Features: `cards`, `media-text` (one feature beside its image) and `timeline`.
- Proof: `stats`, `logos` and `testimonials`.
- Plans: `pricing` and `comparison`.
- People and places: `team`, `gallery` and `contact`.
- Closing: `cta`, on the inverse band.
- Showcase only: `headings`, `widths` and `schemes`, which demonstrate the foundation.

Headers, footers and navigation are not sets: each brand fills the page shell's header and footer slots (see [../../ARCHITECTURE.md](../../ARCHITECTURE.md)).

## What a set looks like

```jsx
import "./cards.css";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

export default function Cards({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="cards">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">...</ul>
      </div>
    </section>
  );
}
```

- The root is a `<section aria-labelledby={id} data-set="<type>">`. The `id` goes to `SectionHeader`, which puts it on the `<h2>` as the anchor for links such as `/#cards`, and `aria-labelledby` names the section by that heading, which makes it a region landmark.
- Content goes in a `.content-width`, which sets the width and is the container for `@container` queries. The `widths` set is the one exception, because it demonstrates the width classes themselves.
- Start with `SectionHeader` for the title, description and action. It renders the `<h2>`. Only `intro` and `hero` use `<h1>`.
- Use the existing components, such as `Card`, `Actions` and `Markdown`, instead of rebuilding them.
- Props are plain data from the page. A set never fetches data, and it never imports from `data/`.
- Use semantic elements, and keep heading levels in order.
- A list of items, such as cards, is a `<ul role="list">` with an `<li>` per item, so screen readers announce how many there are. `role="list"` keeps that when the CSS removes the bullets.

## Adding a set

1. Create `src/sets/<type>/<Type>.jsx`, and `<type>.css` if it needs one. Scope the CSS to `[data-set="<type>"]`.
2. Add it to the registry in `src/sets/index.js`, and to the list of core sets above.
3. Add its data shape to `src/data/types.js`, `src/data/content.schema.json`, `.pages.yml` and [../data/README.md](../data/README.md), start the `.jsx` with `// @ts-check` and type its props with that shape, and add an example section to `src/data/showcase.js`, so it shows up on the showcase page.
4. Check the showcase at 320px, tablet and desktop width, in light and dark.

A section whose `type` is not in the registry is skipped and logs an error in the browser console. `npm run typecheck` catches it in `showcase.js` before that.

## Reference: conventions from the Statamic project

Sets in the Statamic project this system is modeled on follow these conventions. They are reference notes for new sets here. Items marked (inferred) come from reading templates, not from documentation.

### Markup

- The root element is semantic and carries a scope attribute: `<section data-set="cards">` for sets and `<nav data-navigation="on-this-page">` for navigation.
- A set's root has one class at most: the background, chosen by a field. Only include it when the set has a background field.
- A set always starts `section[data-set] > div.content-width`, with the set intro first, then the set's own content.
- There are almost no classes. The ones seen are `content-width`, `set-intro`, the background class and `size-12`, which only sizes an icon. List items, headings and links carry none.
- Every list is `<ul role="list">`, apparently so it keeps list semantics after the CSS removes the bullets (inferred).
- Options are data attributes whose values are computed before rendering, such as `data-grid-columns="3"`. CSS reads them.
- Item titles in a set are `<h3>`. The set's `<h2>` comes from the set intro.
- A heading that links wraps the text in the anchor inside the heading: `<h3><a href>…</a></h3>`, not the reverse.
- Icons are Font Awesome, in both the solid and regular styles. A size class can be passed through.
- Images go through one shared image piece that takes a ratio, with a default of `5:4`, and a size hint tied to the number of grid columns.
- Expand and collapse is native `<details><summary>`, with no JavaScript.
- Navigation has an `aria-label` that matches its visible text. Its list is output twice, once inside `<details>` for small screens and once in a plain `<div>` for large ones, and CSS shows one of them.

### Set intro

This project builds it as the `section-header` component (`src/components/section-header/`), so it does not use the name "set intro". The notes below describe the original. Most sets start with it. It outputs nothing unless there is a heading, a description, or an action with both a link and a label.

```html
<header class="set-intro">
  <div>
    <h2 id="heading-id">Heading</h2>
    <p>Description</p>
  </div>
  <!-- action button, when the action has a link and a label -->
</header>
```

- The root is a `<header class="set-intro">`. `set-intro` is one of the shared classes.
- The heading and description sit together in an inner `<div>`. The action button is a sibling of that `<div>`, so the layout can put text and button on opposite sides.
- Each part is optional, so no empty tags are output.
- The `<h2>` gets an `id` only when there is a heading id. The anchor for the "On this page" navigation is on the heading itself, not on the `<section>`. This project does the same: `SectionHeader` puts the `id` on the `<h2>`.
- The description is a plain `<p>` of plain text.
- The action is a link and a label, rendered by a shared arrow-button piece from a `primitives/` folder.

### Behavior

- Option fields are string values with a type suffix, such as a heading type of `linked` and a media type of `image` or `icon`.
- The column count is clamped to the number of items, `min(count, columns)`, so a grid never has empty columns.
- Random display shuffles the items and shows the first three.
- Shared pieces live in folders by purpose, such as `primitives/` and `utilities/`.

### Escaping

Headings, heading ids, labels and the set intro description are plain text. A card's description is rich text that is already trusted (inferred), unlike the intro description. React escapes text by default, so render plain text as text, and never use `dangerouslySetInnerHTML` for it.
