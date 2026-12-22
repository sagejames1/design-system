import SectionHeader from "../../components/section-header/SectionHeader.jsx";

export default function Headings({ id, title, description, action, items }) {
  return (
    <section data-set="headings">
      <div className="content-width">
        <SectionHeader id={id} title={title} description={description} action={action} />
        {items.map(({ level, text }) => {
          const Tag = `h${level}`;
          return <Tag key={level}>{text}</Tag>;
        })}
      </div>
    </section>
  );
}
