// @ts-check
import "./media-text.css";
import Actions from "../../components/actions/Actions.jsx";
import Media from "../../components/media/Media.jsx";

/**
 * A heading, text and buttons beside an image: the usual way to present one feature.
 * @param {Omit<import("../../data/types.js").MediaTextSection, "type">} props
 */
export default function MediaText({ id, title, text, actions, image }) {
  return (
    <section aria-labelledby={id} data-set="media-text">
      <div className="content-width">
        <div>
          <div>
            <h2 id={id}>{title}</h2>
            <p>{text}</p>
            <Actions links={actions} />
          </div>
          <Media {...image} sizes="(width >= 800px) 36rem, 100vw" />
        </div>
      </div>
    </section>
  );
}
