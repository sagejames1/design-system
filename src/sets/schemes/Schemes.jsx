// @ts-check
import "./schemes.css";

/** @param {Omit<import("../../data/types.js").SchemesSection, "type">} props */
export default function Schemes({ id, title, items }) {
  return (
    <section aria-labelledby={id} data-set="schemes">
      <div className="content-width">
        <h2 id={id}>{title}</h2>
        <div>
          {items.map(({ scheme, title, text, link }, i) => (
            <div key={`${scheme}-${i}`} data-color-scheme={scheme}>
              <h3>{title}</h3>
              <p>{text}</p>
              {link && (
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
