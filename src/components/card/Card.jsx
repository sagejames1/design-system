import "./card.css";

export default function Card({ title, children }) {
  return (
    <article data-card>
      {title && <h3>{title}</h3>}
      {children}
    </article>
  );
}
