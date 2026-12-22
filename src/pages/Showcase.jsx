import sets from "../sets/index.js";
import { sections } from "../data/showcase.js";

export default function Showcase() {
  return (
    <main>
      {sections.map(({ id, type, ...props }) => {
        const Section = sets[type];
        if (!Section) return null;
        return <Section key={id} id={id} {...props} />;
      })}
    </main>
  );
}
