// @ts-check
import "./button.css";

/**
 * A link that looks like a button. Only the secondary variant exists so far.
 * @param {{ href: string, variant?: "secondary", children: import("react").ReactNode }} props
 */
export default function Button({ href, variant = "secondary", children }) {
  return (
    <a href={href} data-button data-variant={variant}>
      {children}
    </a>
  );
}
