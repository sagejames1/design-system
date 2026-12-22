import "./button.css";

// A link that looks like a button. Only the secondary variant exists so far.
export default function Button({ href, variant = "secondary", children }) {
  return (
    <a href={href} data-button data-variant={variant}>
      {children}
    </a>
  );
}
