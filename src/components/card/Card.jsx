// @ts-check
import { useId } from "react";
import "./card.css";

/**
 * @param {{
 *   title?: string,
 *   headingLevel?: 2 | 3 | 4 | 5 | 6,
 *   headingId?: string,
 *   children?: import("react").ReactNode,
 * } & Omit<import("react").ComponentPropsWithoutRef<"article">, "title">} props
 *   headingLevel keeps the heading in order under the section's heading. Pass headingId to point
 *   aria-describedby at the heading; without it the heading still gets a stable id.
 *   Other props, such as id or aria-*, go on the <article>.
 */
export default function Card({ title, headingLevel = 3, headingId, children, ...props }) {
  const generatedId = useId();
  const Heading = /** @type {const} */ (`h${headingLevel}`);
  return (
    <article data-card {...props}>
      {title && <Heading id={headingId ?? generatedId}>{title}</Heading>}
      {children}
    </article>
  );
}
