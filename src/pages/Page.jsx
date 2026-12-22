// @ts-check
import SkipLink from "../components/skip-link/SkipLink.jsx";
import { Footer, Header, sectionTypes, site } from "../site.js";

/**
 * The page shell: the skip link and the banner, main and contentinfo landmarks, the same on every
 * page of every brand. The brand fills the header and footer; the page's sections fill main.
 * @param {{ path: string, sections: import("../data/types.js").Page["sections"] }} props
 */
export default function Page({ path, sections }) {
  return (
    <>
      <SkipLink href="#main">Skip to main content</SkipLink>
      <header>
        <Header site={site} path={path} />
      </header>
      <main id="main">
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
      <footer>
        <Footer site={site} path={path} />
      </footer>
    </>
  );
}
