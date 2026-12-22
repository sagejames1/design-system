// @ts-check

import SectionHeader from "../../components/section-header/SectionHeader.jsx";

/** @param {{ runs: import("../../data/types.js").Run[] }} props */
function Runs({ runs }) {
  return runs.map((run, i) => {
    if (typeof run === "string") return run;
    if ("link" in run)
      return (
        <a key={i} href={run.link.href}>
          {run.link.label}
        </a>
      );
    if ("code" in run) return <code key={i}>{run.code}</code>;
    if ("small" in run) return <small key={i}>{run.small}</small>;
    console.error(
      `Unknown text run ${JSON.stringify(run)}. A run is a string, { link }, { code } or { small }; see src/data/README.md.`,
    );
    return null;
  });
}

/** @param {Omit<import("../../data/types.js").TextSection, "type">} props */
export default function Text({ id, title, description, action, paragraphs }) {
  return (
    <section aria-labelledby={id} data-set="text">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        {paragraphs.map((runs, i) => (
          <p key={i}>
            <Runs runs={runs} />
          </p>
        ))}
      </div>
    </section>
  );
}
