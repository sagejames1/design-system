// @ts-check

import SectionHeader from "../../components/section-header/SectionHeader.jsx";

// The Markdown a paragraph may hold: [label](href) and `code`. Anything else stays plain text.
const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/g;

/** @param {{ markdown: string }} props */
function Inline({ markdown }) {
  /** @type {import("react").ReactNode[]} */
  const parts = [];
  let last = 0;
  for (const match of markdown.matchAll(INLINE)) {
    const [whole, label, href, code] = match;
    parts.push(markdown.slice(last, match.index));
    parts.push(
      code === undefined ? (
        <a key={match.index} href={href}>
          {label}
        </a>
      ) : (
        <code key={match.index}>{code}</code>
      ),
    );
    last = match.index + whole.length;
  }
  parts.push(markdown.slice(last));
  return parts;
}

/** @param {Omit<import("../../data/types.js").TextSection, "type">} props */
export default function Text({ id, title, description, action, paragraphs }) {
  return (
    <section aria-labelledby={id} data-set="text">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        {paragraphs.map((markdown, i) => (
          <p key={i}>
            <Inline markdown={markdown} />
          </p>
        ))}
      </div>
    </section>
  );
}
