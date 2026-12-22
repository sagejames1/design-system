// @ts-check
import { sectionTypes } from "../site.js";

/** @param {{ sections: import("../data/types.js").Page["sections"] }} props */
export default function Page({ sections }) {
  return (
    <main>
      {sections.map(({ id, type, ...props }) => {
        const Section = sectionTypes[type];
        if (!Section) {
          // Data from a CMS is not type-checked, so a misspelled type would otherwise vanish from the page
          console.error(
            `Section "${id}" has type "${type}", which no set or brand component renders. Fix the type, or add the set to src/sets/index.js.`,
          );
          return null;
        }
        return <Section key={id} id={id} {...props} />;
      })}
    </main>
  );
}
