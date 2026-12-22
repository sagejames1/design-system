export default function Headings({ id, title, items }) {
  return (
    <section id={id} data-set="headings">
      <div className="content-width">
        <h2>{title}</h2>
        {items.map(({ level, text }) => {
          const Tag = `h${level}`;
          return <Tag key={level}>{text}</Tag>;
        })}
      </div>
    </section>
  );
}
