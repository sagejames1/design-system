function Runs({ runs }) {
  return runs.map((run, i) => {
    if (typeof run === "string") return run;
    if (run.link) return <a key={i} href={run.link.href}>{run.link.label}</a>;
    if (run.code) return <code key={i}>{run.code}</code>;
    if (run.small) return <small key={i}>{run.small}</small>;
    return null;
  });
}

export default function Text({ id, title, paragraphs }) {
  return (
    <section id={id} data-set="text">
      <div className="content-width">
        <h2>{title}</h2>
        {paragraphs.map((runs, i) => (
          <p key={i}>
            <Runs runs={runs} />
          </p>
        ))}
      </div>
    </section>
  );
}
