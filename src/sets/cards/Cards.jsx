import "./cards.css";
import Card from "../../components/card/Card.jsx";

export default function Cards({ id, title, items }) {
  return (
    <section id={id} data-set="cards">
      <div className="content-width">
        <h2>{title}</h2>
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
