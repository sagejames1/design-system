import "./widths.css";
import Card from "../../components/card/Card.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

export default function Widths({ id, title, description, action, items }) {
  return (
    <section data-set="widths">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
      </div>
      {/* The width classes replace .content-width, so the cards sit outside it */}
      {items.map(({ size, title, text }) => {
        const card = (
          <Card title={title}>
            <p>{text}</p>
          </Card>
        );
        return (
          <div key={size} className={`content-${size}`}>
            {/* Full is only a background band, so its content uses base */}
            {size === "full" ? <div className="content-base">{card}</div> : card}
          </div>
        );
      })}
    </section>
  );
}
