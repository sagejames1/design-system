// @ts-check
import "./hero.css";
import Actions from "../../components/actions/Actions.jsx";
import Media from "../../components/media/Media.jsx";

/**
 * The opening of a page: its h1, a paragraph, up to two buttons and an optional image beside them.
 * Like intro, it holds the page's only h1, so it comes first.
 * @param {Omit<import("../../data/types.js").HeroSection, "type">} props
 */
export default function Hero({ id, title, text, actions, image }) {
  return (
    <section aria-labelledby={id} data-set="hero">
      <div className="content-width">
        <div>
          <div>
            <h1 id={id}>{title}</h1>
            <p>{text}</p>
            <Actions links={actions} />
          </div>
          {/* The hero image is above the fold, so it loads at once rather than lazily */}
          {image && <Media {...image} sizes="(width >= 800px) 36rem, 100vw" loading="eager" fetchPriority="high" />}
        </div>
      </div>
    </section>
  );
}
