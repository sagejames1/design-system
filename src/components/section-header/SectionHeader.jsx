import "./section-header.css";

// The heading, description and optional action that open a section.
// Renders nothing when there is nothing to show. The anchor id sits on the heading.
export default function SectionHeader({ id, title, description, action }) {
  const hasAction = action?.href && action?.label;
  if (!title && !description && !hasAction) return null;

  return (
    <header data-section-header>
      <div>
        {title && <h2 id={id}>{title}</h2>}
        {description && <p>{description}</p>}
      </div>
      {hasAction && <a href={action.href}>{action.label}</a>}
    </header>
  );
}
