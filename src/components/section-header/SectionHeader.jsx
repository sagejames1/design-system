// @ts-check
import "./section-header.css";
import Button from "../button/Button.jsx";

// The heading, description and optional action (a secondary button) that open a section.
// Renders nothing when there is nothing to show. The anchor id sits on the heading.
/** @param {{ id: string, title?: string, description?: string, action?: import("../../data/types.js").Link }} props */
export default function SectionHeader({ id, title, description, action }) {
  const hasAction = action?.href && action?.label;
  if (!title && !description && !hasAction) return null;

  return (
    <header data-section-header>
      <div>
        {title && <h2 id={id}>{title}</h2>}
        {description && <p>{description}</p>}
      </div>
      {action && hasAction && <Button href={action.href}>{action.label}</Button>}
    </header>
  );
}
