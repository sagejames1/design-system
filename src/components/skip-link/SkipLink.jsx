// @ts-check
import "./skip-link.css";

/**
 * The first stop on every page: hidden until it has keyboard focus, then it jumps past the header (WCAG 2.4.1).
 * The page shell renders it, so sets and brands never need to.
 * @param {{ href: string, children: import("react").ReactNode }} props
 */
export default function SkipLink({ href, children }) {
  return (
    <a href={href} data-skip-link>
      {children}
    </a>
  );
}
