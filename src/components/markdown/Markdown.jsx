// @ts-check
import "./markdown.css";

import Media from "../media/Media.jsx";

// The Markdown that content may hold, so editors can write it in a form. Inline: [label](href),
// `code`, **bold** and *italic*. Blocks, separated by a blank line: paragraphs, "- " and "1. "
// lists, "> " quotes, "## " to "#### " headings, which render one level below the section's own h2
// ("## " is an h3), tables, and images on a line of their own, as figures:
//
//   ![What the image shows](/photo.webp =1600x900 "An optional caption")
//
// =WIDTHxHEIGHT is the file's size in pixels, so the page saves its space. In brand content the build
// adds it from the file (scripts/markdown-images.mjs), so editors leave it out. A table's first row
// is its header, the line under it is "| --- |", and its first column names each row. Anything else
// shows as typed. React escapes the text, so no HTML gets through.
const IMAGE = /^!\[([^\]]*)\]\(\s*(\S+?)(?:\s+=(\d+)x(\d+))?(?:\s+"([^"]*)")?\s*\)$/;
const ROW = /^\|(.*)\|$/;
const SEPARATOR = /^\|(\s*:?-+:?\s*\|)+$/;
/** @param {string} line */
const cells = (line) => (line.match(ROW)?.[1] ?? "").split("|").map((cell) => cell.trim());
const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;

/** @param {{ text: string }} props */
export function Inline({ text }) {
  /** @type {import("react").ReactNode[]} */
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, label, href, code, bold, italic] = match;
    const key = match.index;
    parts.push(text.slice(last, match.index));
    if (label !== undefined)
      parts.push(
        <a key={key} href={href}>
          {label}
        </a>,
      );
    else if (code !== undefined) parts.push(<code key={key}>{code}</code>);
    else if (bold !== undefined) parts.push(<strong key={key}>{bold}</strong>);
    else parts.push(<em key={key}>{italic}</em>);
    last = match.index + whole.length;
  }
  parts.push(text.slice(last));
  return parts;
}

/**
 * @typedef {{ kind: "p" | "quote" | "ul" | "ol" | "h", text: string, items: string[], level: number }} TextBlock
 * @typedef {{ kind: "img", alt: string, src: string, width: number, height: number, caption: string }} ImageBlock
 * @typedef {{ kind: "table", head: string[], rows: string[][] }} TableBlock
 * @typedef {TextBlock | ImageBlock | TableBlock} Block
 */

/** @param {string} source @returns {Block[]} */
function blocks(source) {
  /** @type {Block[]} */
  const out = [];
  /** @type {TextBlock | null} */
  let open = /** @type {TextBlock | null} */ (null);
  /** @type {TableBlock | null} */
  let table = null;
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    const image = line.match(IMAGE);
    if (ROW.test(line)) {
      // A table goes on until a line that is not a row; the separator only follows the header
      if (table && SEPARATOR.test(line) && !table.rows.length) continue;
      if (table) table.rows.push(cells(line));
      else out.push((table = { kind: "table", head: cells(line), rows: [] }));
      open = null;
      continue;
    }
    table = null;
    if (image) {
      const [, alt, src, width, height, caption = ""] = image;
      out.push({ kind: "img", alt, src, width: Number(width) || 0, height: Number(height) || 0, caption });
      open = null;
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.*)$/);
    const bullet = line.match(/^[-*+]\s+(.*)$/);
    const number = line.match(/^\d+[.)]\s+(.*)$/);
    const quote = line.match(/^>\s?(.*)$/);
    if (!line) open = null;
    else if (heading) {
      out.push({ kind: "h", level: Math.min(6, Math.max(3, heading[1].length + 1)), text: heading[2], items: [] });
      open = null;
    } else if (bullet || number) {
      const kind = bullet ? "ul" : "ol";
      const item = (bullet ?? number)?.[1] ?? "";
      if (open?.kind === kind) open.items.push(item);
      else out.push((open = { kind, items: [item], text: "", level: 0 }));
    } else if (quote && open?.kind === "quote") open.text += ` ${quote[1]}`;
    else if (quote) out.push((open = { kind: "quote", text: quote[1], items: [], level: 0 }));
    else if (open?.kind === "p") open.text += ` ${line}`;
    else out.push((open = { kind: "p", text: line, items: [], level: 0 }));
  }
  return out;
}

/**
 * Text written in a small, safe subset of Markdown, rendered as HTML. Any other prop goes on the <div>.
 * @param {{ source: string } & Record<string, unknown>} props
 */
export default function Markdown({ source, ...props }) {
  return (
    <div data-markdown {...props}>
      {blocks(source).map((block, i) => {
        if (block.kind === "img") {
          // The build fails on this, so a page never ships an image that makes it jump while loading
          if (!block.width || !block.height) console.error(`The Markdown image ${block.src} needs =WIDTHxHEIGHT.`);
          return (
            <figure key={i}>
              <Media
                src={block.src}
                alt={block.alt}
                width={block.width}
                height={block.height}
                sizes="(width >= 800px) 48rem, 100vw"
              />
              {block.caption && (
                <figcaption>
                  <Inline text={block.caption} />
                </figcaption>
              )}
            </figure>
          );
        }
        if (block.kind === "table") {
          // Below 640px each row stacks, and each value shows its column's name (markdown.css). The
          // explicit roles keep it a table for screen readers once its display changes.
          const [first, ...rest] = block.head;
          return (
            <table key={i} role="table">
              <thead>
                <tr role="row">
                  <th role="columnheader" scope="col">
                    <Inline text={first} />
                  </th>
                  {rest.map((cell, j) => (
                    <th key={j} role="columnheader" scope="col">
                      <Inline text={cell} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map(([label = "", ...values], j) => (
                  <tr key={j} role="row">
                    <th role="rowheader" scope="row">
                      <Inline text={label} />
                    </th>
                    {rest.map((column, k) => (
                      // The rule takes <td> for a grid cell; in a table its role is cell, kept for the stacked layout
                      // eslint-disable-next-line jsx-a11y/no-interactive-element-to-noninteractive-role
                      <td key={k} role="cell" data-label={column}>
                        <Inline text={values[k] ?? ""} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (block.kind === "h") {
          const Heading = /** @type {"h3" | "h4" | "h5" | "h6"} */ (`h${block.level}`);
          return (
            <Heading key={i}>
              <Inline text={block.text} />
            </Heading>
          );
        }
        if (block.kind === "ul" || block.kind === "ol") {
          const List = block.kind;
          return (
            <List key={i}>
              {block.items.map((item, j) => (
                <li key={j}>
                  <Inline text={item} />
                </li>
              ))}
            </List>
          );
        }
        if (block.kind === "quote")
          return (
            <blockquote key={i}>
              <p>
                <Inline text={block.text} />
              </p>
            </blockquote>
          );
        return (
          <p key={i}>
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
