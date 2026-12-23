// @ts-check
import "./gallery.css";
import Media from "../../components/media/Media.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * A grid of images, each with an optional caption.
 * @param {Omit<import("../../data/types.js").GallerySection, "type">} props
 */
export default function Gallery({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="gallery">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">
          {items.map(({ image, caption }, i) => (
            <li key={`${image.src}-${i}`}>
              <figure>
                <Media {...image} sizes="(width >= 800px) 24rem, 100vw" />
                {caption && <figcaption>{caption}</figcaption>}
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
