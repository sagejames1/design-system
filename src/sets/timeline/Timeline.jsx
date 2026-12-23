// @ts-check
import "./timeline.css";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * Steps or milestones in order, each with a date or step name, a title and a line of text.
 * @param {Omit<import("../../data/types.js").TimelineSection, "type">} props
 */
export default function Timeline({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="timeline">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ol role="list">
          {items.map(({ date, title, text }, i) => (
            <li key={i}>
              <p>{date}</p>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
