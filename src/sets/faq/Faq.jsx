// @ts-check
import "./faq.css";
import Markdown from "../../components/markdown/Markdown.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * Questions that open to show their answers, with native <details>: no JavaScript, and the
 * browser's find-in-page searches closed answers too. An answer is Markdown.
 * @param {Omit<import("../../data/types.js").FaqSection, "type">} props
 */
export default function Faq({ id, title, description, action, items }) {
  return (
    <section aria-labelledby={id} data-set="faq">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <ul role="list">
          {items.map(({ question, answer }, i) => (
            <li key={i}>
              <details>
                <summary>{question}</summary>
                <Markdown source={answer} />
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
