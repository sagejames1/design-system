// @ts-check
import "./rich-text.css";
import Markdown from "../../components/markdown/Markdown.jsx";
import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/**
 * Long-form writing, such as a legal page or an article: a heading, then a body in Markdown with
 * subheadings, lists and quotes.
 * @param {Omit<import("../../data/types.js").RichTextSection, "type">} props
 */
export default function RichText({ id, title, description, action, body }) {
  return (
    <section aria-labelledby={id} data-set="rich-text">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        <Markdown source={body} />
      </div>
    </section>
  );
}
