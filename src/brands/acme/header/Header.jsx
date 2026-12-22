// @ts-check
import "./header.css";

/**
 * Acme's header: a dark band with the wordmark above the navigation.
 * @param {import("../../../data/types.js").ShellProps} props
 */
export default function Header({ site, path }) {
  return (
    <div data-color-scheme="inverse" data-site-header>
      <div className="content-width">
        <a href="/" aria-current={path === "/" ? "page" : undefined}>
          {site.name}
        </a>
        <nav aria-label="Main">
          <ul role="list">
            {site.nav.map(({ href, label }) => (
              <li key={href}>
                <a href={href} aria-current={href === path ? "page" : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
