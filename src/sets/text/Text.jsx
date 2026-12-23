// @ts-check

import { Inline } from "../../components/markdown/Markdown.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/** @param {Omit<import("../../data/types.js").TextSection, "type">} props */
export default function Text({ id, title, description, action, paragraphs }) {
  return (
    <section aria-labelledby={id} data-set="text">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        {paragraphs.map((markdown, i) => (
          <p key={i}>
            <Inline text={markdown} />
          </p>
        ))}
      </div>
    </section>
  );
}
