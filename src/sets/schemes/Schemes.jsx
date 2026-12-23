// @ts-check
import "./schemes.css";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/** @param {Omit<import("../../data/types.js").SchemesSection, "type">} props */
export default function Schemes({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="schemes">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <div>
          {items.map(({ scheme, title, text, link }, i) => (
            <div key={`${scheme}-${i}`} data-color-scheme={scheme}>
              <h3>{title}</h3>
              <p>{text}</p>
              {link?.href && link.label && (
                <p>
                  <a href={link.href}>{link.label}</a>
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
