// @ts-check
import "./cards.css";
import Card from "../../components/card/Card.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/** @param {Omit<import("../../data/types.js").CardsSection, "type">} props */
export default function Cards({ id, title, description, action, items }) {
  return (
    <section data-set="cards">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <div>
          {items.map(({ title, text, link }, i) => (
            <Card key={i} title={title}>
              <p>{text}</p>
              {link && (
                <p>
                  <a href={link.href}>{link.label}</a>
                </p>
              )}
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
