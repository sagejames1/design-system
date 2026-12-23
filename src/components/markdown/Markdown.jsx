// @ts-check
import "./markdown.css";

// The Markdown that content may hold, so editors can write it in a form. Inline: [label](href),
// `code`, **bold** and *italic*. Blocks, separated by a blank line: paragraphs, "- " and "1. "
// lists, "> " quotes, and "## " to "#### " headings, which render one level below the section's
// own h2 ("## " is an h3). Anything else shows as typed. React escapes the text, so no HTML gets through.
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

/** @typedef {{ kind: "p" | "quote" | "ul" | "ol" | "h", text: string, items: string[], level: number }} Block */

/** @param {string} source @returns {Block[]} */
function blocks(source) {
  /** @type {Block[]} */
  const out = [];
  /** @type {Block | null} */
  let open = /** @type {Block | null} */ (null);
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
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
