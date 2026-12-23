// @ts-check
import "./testimonials.css";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * Quotes from customers, each with the person's name and, optionally, their role.
 * @param {Omit<import("../../data/types.js").TestimonialsSection, "type">} props
 */
export default function Testimonials({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="testimonials">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">
          {items.map(({ quote, name, role }, i) => (
            <li key={i}>
              <figure>
                <blockquote>
                  <p>{quote}</p>
                </blockquote>
                <figcaption>
                  <span>{name}</span>
                  {role && <span>{role}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
