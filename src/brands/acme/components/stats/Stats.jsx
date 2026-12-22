// @ts-check
import "./stats.css";

/** @param {{ id: string, title: string, items: { label: string, value: string }[] }} props */
export default function Stats({ id, title, items }) {
  return (
    <section aria-labelledby={id} data-set="stats">
      <div className="content-width">
        <h2 id={id}>{title}</h2>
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
