import "./widths.css";
import Card from "../../components/card/Card.jsx";

export default function Widths({ id, title, items }) {
  return (
    <section id={id} data-set="widths">
      <div className="content-width">
        <h2>{title}</h2>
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
