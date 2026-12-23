// @ts-check
import "./stats.css";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * A few figures, each with a label that says what it counts.
 * @param {Omit<import("../../data/types.js").StatsSection, "type">} props
 */
export default function Stats({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="stats">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <dl>
          {items.map(({ label, value }, i) => (
            <div key={`${label}-${i}`}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
