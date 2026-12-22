// @ts-check

import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/** @param {Omit<import("../../data/types.js").HeadingsSection, "type">} props */
export default function Headings({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="headings">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        {items.map(({ level, text }, i) => {
          const Tag = /** @type {const} */ (`h${level}`);
          return <Tag key={`${level}-${i}`}>{text}</Tag>;
        })}
      </div>
    </section>
  );
}
