// @ts-check
// Each section's anchor: the id on its heading, which links such as /#pricing jump to. Editors
// never type it: it comes from the heading, so "Our pricing" becomes "our-pricing". A section that
// already has an id keeps it, so links to it keep working. The build and npm run validate share this.

// Ids the page shell uses itself
const RESERVED = new Set(["main"]);

/** @param {string} text */
export function slugify(text) {
  const slug = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return /^[a-z]/.test(slug) ? slug : `section${slug ? `-${slug}` : ""}`;
}

/**
 * One unique id per section, in order: its own id, or one made from its heading. A repeat gets a
 * number, such as "faq-2".
 * @param {{ id?: string, title?: string }[]} sections
 */
export function anchorIds(sections) {
  const used = new Set(RESERVED);
  return sections.map(({ id, title }) => {
    const base = id || slugify(title ?? "");
    let anchor = base;
    for (let n = 2; used.has(anchor); n++) anchor = `${base}-${n}`;
    used.add(anchor);
    return anchor;
  });
}
