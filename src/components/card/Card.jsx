// @ts-check
import "./card.css";

/** @param {{ title?: string, children?: import("react").ReactNode }} props */
export default function Card({ title, children }) {
  return (
    <article data-card>
      {title && <h3>{title}</h3>}
      {children}
    </article>
  );
}
