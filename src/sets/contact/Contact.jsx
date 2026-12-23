// @ts-check
import "./contact.css";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * Ways to reach the brand, each a label and a value, linked when it has an address such as
 * mailto:, tel: or a map.
 * @param {Omit<import("../../data/types.js").ContactSection, "type">} props
 */
export default function Contact({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="contact">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <dl>
          {items.map(({ label, value, href }, i) => (
            <div key={`${label}-${i}`}>
              <dt>{label}</dt>
              <dd>{href ? <a href={href}>{value}</a> : value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
