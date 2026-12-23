// @ts-check
import "./cards.css";
import Card from "../../components/card/Card.jsx";
import Media from "../../components/media/Media.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/** @param {Omit<import("../../data/types.js").CardsSection, "type">} props */
export default function Cards({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="cards">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">
          {items.map(({ title, text, image, link }, i) => (
            <li key={i}>
              <Card title={title}>
                {/* The grid has two columns from a 768px container, an 800px screen with the gutter */}
                {image && <Media {...image} sizes="(width >= 800px) 36rem, 100vw" />}
                <p>{text}</p>
                {link?.href && link.label && (
                  <p>
                    <a href={link.href}>{link.label}</a>
                  </p>
                )}
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
