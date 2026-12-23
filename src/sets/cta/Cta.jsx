// @ts-check
import "./cta.css";
import Actions from "../../components/actions/Actions.jsx";

/**
 * A band that asks the visitor to act: a heading, a line of text and up to two buttons, on the
 * brand's inverse color in both themes.
 * @param {Omit<import("../../data/types.js").CtaSection, "type">} props
 */
export default function Cta({ id, title, text, actions }) {
  return (
    <section aria-labelledby={id} data-set="cta" data-color-scheme="inverse">
      <div className="content-width">
        <h2 id={id}>{title}</h2>
        {text && <p>{text}</p>}
        <Actions links={actions} />
      </div>
    </section>
  );
}
