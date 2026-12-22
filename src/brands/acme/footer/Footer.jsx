// @ts-check
import "./footer.css";

/**
 * Acme's footer: the name and tagline beside a column of links, on the surface color.
 * @param {import("../../../data/types.js").ShellProps} props
 */
export default function Footer({ site, path }) {
  return (
    <div data-site-footer>
      <div className="content-width">
        <p>
          <strong>{site.name}</strong>
          <br />
          Tools that keep projects on schedule.
        </p>
        <nav aria-label="Footer">
          <ul role="list">
            {site.footer.map(({ href, label }) => (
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
