// @ts-check
import "./team.css";
import Media from "../../components/media/Media.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * People with their role, and optionally a photo and a link, such as a profile.
 * @param {Omit<import("../../data/types.js").TeamSection, "type">} props
 */
export default function Team({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="team">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">
          {items.map(({ name, role, image, link }, i) => (
            <li key={`${name}-${i}`}>
              {image && <Media {...image} sizes="(width >= 800px) 16rem, 50vw" />}
              <h3>{name}</h3>
              <p>{role}</p>
              {link?.href && link.label && (
                <p>
                  <a href={link.href}>{link.label}</a>
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
