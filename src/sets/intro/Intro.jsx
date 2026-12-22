// @ts-check

/** @param {Omit<import("../../data/types.js").IntroSection, "type">} props */
export default function Intro({ id, title, text }) {
  return (
    <section aria-labelledby={id} data-set="intro">
      <div className="content-width">
        <h1 id={id}>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}
