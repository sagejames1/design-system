// @ts-check
import "./widths.css";
import Card from "../../components/card/Card.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/** @param {Omit<import("../../data/types.js").WidthsSection, "type">} props */
export default function Widths({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="widths">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
      </div>
      {/* The width classes replace .content-width, so the items sit outside it */}
      {items.map(({ size, title, text, link }, i) => {
        const content = (
          <>
            <p>{text}</p>
            {link?.href && link.label && (
              <p>
                <a href={link.href}>{link.label}</a>
              </p>
            )}
          </>
        );
        if (size === "full") {
          // Full is a background band: an inverse color scheme, with its content at base width
          return (
            <div key={`${size}-${i}`} className="content-full" data-color-scheme="inverse">
              <div className="content-base">
                <h3>{title}</h3>
                {content}
              </div>
            </div>
          );
        }
        return (
          <div key={`${size}-${i}`} className={`content-${size}`}>
            <Card title={title}>{content}</Card>
          </div>
        );
      })}
    </section>
  );
}
