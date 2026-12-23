// @ts-check
import "./button.css";

/**
 * A link that looks like a button: primary (filled) for the main action, secondary (outlined) for the rest.
 * @param {{ href: string, variant?: "primary" | "secondary", children: import("react").ReactNode }} props
 */
export default function Button({ href, variant = "secondary", children }) {
  return (
    <a href={href} data-button data-variant={variant}>
      {children}
    </a>
  );
}
