import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { test } from "@playwright/test";
import { sections as coreShowcase } from "../../src/data/showcase.js";
import { brandDir, brandNames, themeNames } from "../../scripts/brands.mjs";

const src = fileURLToPath(new URL("../../src/", import.meta.url));
const folders = (dir) =>
  readdirSync(src + dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

// Every set and component in the repo, so new ones are tested without editing the tests
export const setNames = folders("sets");
export const componentNames = folders("components");

// The brand the current project tests, from its metadata in playwright.config.js
export const brandOf = () => test.info().project.metadata.brand;

// A brand's folder (scripts/brands.mjs), and its local components, which render sections like sets
export { brandDir, brandNames, themeNames };
export const brandComponentNames = (brand) => {
  const dir = `${brandDir(brand)}/components`;
  return existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name)
    : [];
};

// Every section type the brand's showcase must show
export const sectionNames = (brand) => [...setNames, ...brandComponentNames(brand)];

// The showcase's sections: the core ones, then each brand component's examples
export async function showcaseSections(brand) {
  const examples = await Promise.all(
    brandComponentNames(brand).map(
      async (name) => (await import(`${brandDir(brand)}/components/${name}/example.js`)).default,
    ),
  );
  return [...coreShowcase, ...examples.flat()];
}

// A brand's content pages, as JSON files: content/index.json is "/", content/about.json is "/about/".
// content/site.json holds the site settings and is not a page.
export const contentFiles = (brand) =>
  readdirSync(`${brandDir(brand)}/content`).filter((file) => file.endsWith(".json") && file !== "site.json");
export const pathOf = (file) => (file === "index.json" ? "/" : `/${file.slice(0, -5)}/`);
export const contentPaths = (brand) => contentFiles(brand).map(pathOf);
export const readContent = (brand, file) => JSON.parse(readFileSync(`${brandDir(brand)}/content/${file}`, "utf8"));

// A brand's content/site.json: its name and the links its header and footer must show
export const siteOf = async (brand) => readContent(brand, "site.json");

export async function openShowcase(page, path = "/showcase/") {
  await page.addInitScript({ path: fileURLToPath(new URL("./browser.js", import.meta.url)) });
  await page.goto(path);
  await page.locator("main [data-set]").first().waitFor();
}

// WCAG 2.0, 2.1 and 2.2 A and AA rules, plus axe's best practices
export function axe(page) {
  return new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]);
}

export function formatViolations(violations) {
  return violations
    .map((v) => {
      const sc = v.tags.filter((t) => /^wcag\d{3,}$/.test(t)).map((t) => t.slice(4).split("").join("."));
      const where = v.nodes.map((n) => `    ${n.target.join(" ")}: ${n.failureSummary.replace(/\s+/g, " ")}`);
      return `  ${v.id} (${sc.length ? `WCAG ${sc.join(", ")}` : v.tags.includes("best-practice") ? "best practice" : v.tags.join(", ")}): ${v.help}\n${where.join("\n")}`;
    })
    .join("\n");
}

export { apcaLc, contrastRatio, hex } from "../../scripts/contrast-rules.js";

// WCAG 1.4.3: large text is at least 24px, or 18.66px (14pt) bold
export function wcagTextMinimum(px, weight) {
  return px >= 24 || (px >= 18.66 && weight >= 700) ? 3 : 4.5;
}

// APCA Bronze Simple Mode minimums for fluent text, by size and weight of the
// reference font (https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell).
// Fine print such as <small> is sub-fluent text, which APCA allows Lc 15 less.
export function apcaTextMinimum(px, weight, subFluent = false) {
  const bold = weight >= 700;
  let lc;
  if (bold) lc = px >= 24 ? 45 : px >= 16 ? 60 : px >= 14 ? 75 : 90;
  else lc = px >= 36 ? 45 : px >= 24 ? 60 : px >= 16 ? 75 : 90;
  return subFluent ? lc - 15 : lc;
}
