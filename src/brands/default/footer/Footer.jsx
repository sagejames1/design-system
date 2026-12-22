// @ts-check
import "./footer.css";

/**
 * The default brand's footer: a row of links and the site name.
 * The page shell puts it in <footer>, so it renders only what goes inside.
 * @param {import("../../../data/types.js").ShellProps} props
 */
export default function Footer({ site, path }) {
  return (
    <div className="content-width" data-site-footer>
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
      <p>
        <small>{site.name}</small>
      </p>
    </div>
  );
}
