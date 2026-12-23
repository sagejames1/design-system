// @ts-check
// The content shape of each section type, as JSDoc types. src/data/README.md describes the same shapes.

/**
 * @typedef {{ href: string, label: string }} Link
 * An optional button or link that editors may leave empty: it shows only with both fields
 * @typedef {{ href?: string, label?: string } | null} Button
 * An image: its address, its text alternative ("" when it only decorates), its size in pixels, and
 * optionally other sizes of the same file as a srcset, such as "/a-800.webp 800w, /a-1600.webp 1600w"
 * @typedef {{ src: string, alt: string, width: number, height: number, srcset?: string }} Image
 * @typedef {{ id?: string, title: string, description?: string, action?: Button }} SectionBase
 *
 * @typedef {SectionBase & { type: "intro", text: string }} IntroSection
 * @typedef {SectionBase & { type: "headings", items: { level: 1 | 2 | 3 | 4 | 5 | 6, text: string }[] }} HeadingsSection
 * A paragraph is one line of Markdown that may hold links, [label](href), and inline code, `code`
 * @typedef {SectionBase & { type: "text", paragraphs: string[] }} TextSection
 * @typedef {SectionBase & { type: "widths", items: { size: "narrow" | "base" | "full", title: string, text: string, link?: Button }[] }} WidthsSection
 * @typedef {SectionBase & { type: "cards", items: { title: string, text: string, image?: Image, link?: Button }[] }} CardsSection
 * @typedef {SectionBase & { type: "schemes", items: { scheme: "light" | "dark" | "inverse", title: string, text: string, link?: Button }[] }} SchemesSection
 *
 * @typedef {SectionBase & { type: "hero", text: string, actions?: Link[], image?: Image }} HeroSection
 * @typedef {SectionBase & { type: "media-text", text: string, actions?: Link[], image: Image }} MediaTextSection
 * @typedef {SectionBase & { type: "cta", text?: string, actions?: Link[] }} CtaSection
 * @typedef {SectionBase & { type: "contact", items: { label: string, value: string, href?: string }[] }} ContactSection
 * @typedef {{ name: string, price: string, period?: string, description?: string, features: string[], action?: Button, highlight?: string }} Plan
 * @typedef {SectionBase & { type: "pricing", plans: Plan[] }} PricingSection
 * An answer is Markdown, as in rich-text
 * @typedef {SectionBase & { type: "faq", items: { question: string, answer: string }[] }} FaqSection
 * @typedef {SectionBase & { type: "testimonials", items: { quote: string, name: string, role?: string }[] }} TestimonialsSection
 * Each logo's alt is the organization's name
 * @typedef {SectionBase & { type: "logos", items: Image[] }} LogosSection
 * @typedef {SectionBase & { type: "team", items: { name: string, role: string, image?: Image, link?: Button }[] }} TeamSection
 * @typedef {SectionBase & { type: "gallery", items: { image: Image, caption?: string }[] }} GallerySection
 * @typedef {SectionBase & { type: "stats", items: { label: string, value: string }[] }} StatsSection
 * The body is Markdown: paragraphs, "- " and "1. " lists, "> " quotes, "## " to "#### " subheadings, links, `code`, **bold** and *italic*
 * @typedef {SectionBase & { type: "rich-text", body: string }} RichTextSection
 * `feature` heads the first column, "Feature" by default; each row has one value per column
 * @typedef {SectionBase & { type: "comparison", feature?: string, columns: string[], rows: { label: string, values: string[] }[] }} ComparisonSection
 * @typedef {SectionBase & { type: "timeline", items: { date: string, title: string, text: string }[] }} TimelineSection
 *
 * @typedef {IntroSection | HeroSection | HeadingsSection | TextSection | RichTextSection | WidthsSection | CardsSection | MediaTextSection | SchemesSection | CtaSection | StatsSection | LogosSection | TestimonialsSection | PricingSection | ComparisonSection | FaqSection | TeamSection | GallerySection | TimelineSection | ContactSection} Section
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
