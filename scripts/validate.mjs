// Checks every brand's content JSON, which editors change through Pages CMS and which no type
// checker reads: each content/<page>.json and content/site.json against src/data/content.schema.json,
// plus the rules a schema cannot state. Exits with an error listing every problem.
//
//   npm run validate
//
// A section's type must be a core set or one of the brand's components, and a brand component
// describes its section in schema.json next to its .jsx. A page has exactly one h1, so its first
// section, and only that one, is an intro, a hero or a brand component marked "x-page-heading". Ids an editor or developer set are unique on a
// page; a section without one gets its anchor from its heading. A button is either filled in or empty.

import { existsSync, globSync, readFileSync } from "node:fs";
import Ajv from "ajv/dist/2020.js";
import { brandDir as dirOf, brandNames, coreDir } from "./brands.mjs";

process.chdir(coreDir);

const schema = JSON.parse(readFileSync("src/data/content.schema.json", "utf8"));
// Every core set, by folder; each needs its $defs/section-<type> in the schema
const core = globSync("src/sets/*/").map((dir) => dir.replace(/\/$/, "").split("/").at(-1));
// The sets that render the page's h1. A brand component that does says "x-page-heading": true in its schema.json.
const H1_SETS = ["intro", "hero"];
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const problems = [];

// A button with an address and no label, or the reverse: Pages CMS lets editors leave both empty
function halfButtons(value, where) {
  if (Array.isArray(value)) return value.forEach((item, i) => halfButtons(item, `${where}/${i}`));
  if (!value || typeof value !== "object") return;
  for (const [key, field] of Object.entries(value)) {
    const path = `${where}/${key}`;
    if ((key === "action" || key === "link") && field && typeof field === "object" && !Array.isArray(field)) {
      if (!field.href !== !field.label)
        problems.push(`${path}: a button needs both an address and a label, or neither`);
    } else halfButtons(field, path);
  }
}

const ajv = new Ajv({ allErrors: true });
ajv.addSchema(schema);
ajv.addKeyword({ keyword: "x-page-heading", schemaType: "boolean" });
const report = (file, errors) => {
  for (const e of errors ?? []) {
    const field = e.params?.additionalProperty ? `: ${e.params.additionalProperty}` : "";
    problems.push(`${file}${e.instancePath || ""}: ${e.message}${field}`);
  }
};

// Brands and their components are found by folder, as the build finds them
for (const brand of brandNames) {
  const brandDir = `${dirOf(brand)}/`;
  const h1Types = [...H1_SETS];
  const local = globSync(`${brandDir}components/*/*.jsx`).map((file) => file.split("/").at(-2));
  const sectionSchemas = Object.fromEntries([
    ...core.map((type) => {
      const check = ajv.getSchema(`content.schema.json#/$defs/section-${type}`);
      if (!check) problems.push(`src/data/content.schema.json: add $defs/section-${type} for the ${type} set`);
      return [type, check ?? null];
    }),
    ...[...new Set(local)].map((type) => {
      const file = `${brandDir}components/${type}/schema.json`;
      if (!existsSync(file)) {
        problems.push(`${file}: missing. Describe the ${type} section's fields, so its content can be checked.`);
        return [type, null];
      }
      const sectionSchema = read(file);
      if (sectionSchema["x-page-heading"]) h1Types.push(type);
      return [type, ajv.compile(sectionSchema)];
    }),
  ]);

  const siteFile = `${brandDir}content/site.json`;
  if (!existsSync(siteFile)) problems.push(`${siteFile}: missing`);
  else {
    const check = ajv.getSchema("content.schema.json#/$defs/site");
    if (!check(read(siteFile))) report(siteFile, check.errors);
  }

  const pageFiles = globSync(`${brandDir}content/*.json`).filter((file) => !file.endsWith("/site.json"));
  if (!pageFiles.some((file) => file.endsWith("/index.json"))) problems.push(`${brandDir}content/index.json: missing`);
  const checkPage = ajv.getSchema("content.schema.json#/$defs/page");
  for (const file of pageFiles) {
    let page;
    try {
      page = read(file);
    } catch (error) {
      problems.push(`${file}: not valid JSON: ${error.message}`);
      continue;
    }
    if (!checkPage(page)) {
      report(file, checkPage.errors);
      if (!Array.isArray(page?.sections)) continue;
    }
    const ids = new Set();
    page.sections.forEach((section, i) => {
      const where = `${file}/sections/${i}`;
      const check = sectionSchemas[section?.type];
      if (check === undefined) {
        problems.push(
          `${where}: type "${section?.type}" is not a section type of ${brand}: ${Object.keys(sectionSchemas).join(", ")}`,
        );
      } else if (check && !check(section)) report(where, check.errors);
      if (section?.id) {
        if (ids.has(section.id)) problems.push(`${where}: id "${section.id}" is used twice on the page`);
        ids.add(section.id);
      }
      halfButtons(section, where);
      if (h1Types.includes(section?.type) !== (i === 0)) {
        problems.push(
          `${where}: a page has one h1, so its first section, and only that, is one of ${h1Types.join(", ")}`,
        );
      }
    });
  }
}

if (problems.length) {
  console.error(`Content problems:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log("Content OK");
