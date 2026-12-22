// @ts-check
import sets from "../sets/index.js";
import { sections } from "../data/showcase.js";

export default function Showcase() {
  return (
    <main>
      {sections.map(({ id, type, ...props }) => {
        const Section = sets[type];
        if (!Section) {
          // Data from a CMS is not type-checked, so a misspelled type would otherwise vanish from the page
          console.error(
            `Section "${id}" has type "${type}", which no set renders. Fix the type or add the set to src/sets/index.js.`,
          );
          return null;
        }
        return <Section key={id} id={id} {...props} />;
      })}
    </main>
  );
}
