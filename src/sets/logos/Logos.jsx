// @ts-check
import "./logos.css";
import Media from "../../components/media/Media.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * A row of logos, such as customers or partners. Each image's alt is the organization's name.
 * @param {Omit<import("../../data/types.js").LogosSection, "type">} props
 */
export default function Logos({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="logos">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">
          {items.map((image, i) => (
            <li key={`${image.src}-${i}`}>
              <Media {...image} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
