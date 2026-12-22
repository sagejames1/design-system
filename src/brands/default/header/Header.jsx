// @ts-check
import "./header.css";

/**
 * The default brand's header: the site name and the main navigation in one row, which wraps on a phone.
 * The page shell puts it in <header>, so it renders only what goes inside.
 * @param {import("../../../data/types.js").ShellProps} props
 */
export default function Header({ site, path }) {
  return (
    <div className="content-width" data-site-header>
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
  );
}
