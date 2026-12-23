// @ts-check
import "./actions.css";
import Button from "../button/Button.jsx";

/**
 * A row of buttons: the first is the primary action, the rest are secondary. Renders nothing
 * without links.
 * @param {{ links?: import("../../data/types.js").Link[] }} props
 */
export default function Actions({ links = [] }) {
  if (!links.length) return null;
  return (
    <ul role="list" data-actions>
      {links.map(({ href, label }, i) => (
        <li key={`${href}-${i}`}>
          <Button href={href} variant={i === 0 ? "primary" : "secondary"}>
            {label}
          </Button>
        </li>
      ))}
    </ul>
  );
}
