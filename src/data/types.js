// @ts-check
// The content shape of each section type, as JSDoc types. src/data/README.md describes the same shapes.

/**
 * @typedef {{ href: string, label: string }} Link
 * An image: its address, its text alternative ("" when it only decorates), its size in pixels, and
 * optionally other sizes of the same file as a srcset, such as "/a-800.webp 800w, /a-1600.webp 1600w"
 * @typedef {{ src: string, alt: string, width: number, height: number, srcset?: string }} Image
 * @typedef {{ id: string, title: string, description?: string, action?: Link }} SectionBase
 *
 * @typedef {SectionBase & { type: "intro", text: string }} IntroSection
 * @typedef {SectionBase & { type: "headings", items: { level: 1 | 2 | 3 | 4 | 5 | 6, text: string }[] }} HeadingsSection
 * A paragraph is one line of Markdown that may hold links, [label](href), and inline code, `code`
 * @typedef {SectionBase & { type: "text", paragraphs: string[] }} TextSection
 * @typedef {SectionBase & { type: "widths", items: { size: "narrow" | "base" | "full", title: string, text: string, link?: Link }[] }} WidthsSection
 * @typedef {SectionBase & { type: "cards", items: { title: string, text: string, image?: Image, link?: Link }[] }} CardsSection
 * @typedef {SectionBase & { type: "schemes", items: { scheme: "light" | "dark" | "inverse", title: string, text: string, link?: Link }[] }} SchemesSection
 *
 * @typedef {IntroSection | HeadingsSection | TextSection | WidthsSection | CardsSection | SchemesSection} Section
 *
 * A section rendered by a brand component (src/brands/<brand>/components/<type>/), which defines its own fields
 * @typedef {SectionBase & { type: string } & Record<string, unknown>} BrandSection
 *
 * A page of a brand's content (src/brands/<brand>/content/<name>.json). index.json is the home page.
 * `noindex` keeps a page out of search results and the sitemap, such as a campaign page or the showcase.
 * @typedef {{ title: string, description: string, noindex?: boolean, sections: (Section | BrandSection)[] }} Page
 *
 * A brand's site (src/brands/<brand>/content/site.json): its name, its address, such as "https://acme.example", its
 * language, such as "en-US", the link-preview image in its public/ folder, such as "/og-image.png", and
 * the links its header and footer show
 * @typedef {{ name: string, url: string, locale: string, image: string, nav: Link[], footer: Link[] }} Site
 *
 * The props of a brand's Header and Footer: the site, and the path of the page, such as "/" or "/about/"
 * @typedef {{ site: Site, path: string }} ShellProps
 */

export {};
