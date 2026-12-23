// @ts-check
// Content for the showcase page. Each section has a `type` that picks how it renders.
// Change the data to test the design; later this can come from a CMS.
// Importing an image gives its address on the site; the build copies it with a fingerprint in its name
import sample800 from "./images/sample-800.webp";
import sample1600 from "./images/sample-1600.webp";

/** @type {import("./types.js").Section[]} */
export const sections = [
  {
    id: "intro",
    type: "intro",
    title: "Design system showcase",
    text: "Every element and component in the system, rendered from data. Change the variables in your brand's theme.css (src/brands) and reload to see a new look.",
  },
  {
    id: "headings",
    type: "headings",
    title: "Headings",
    description: "All six heading levels, sized from the type scale.",
    items: [
      { level: 1, text: "Heading level 1" },
      { level: 2, text: "Heading level 2" },
      { level: 3, text: "Heading level 3" },
      { level: 4, text: "Heading level 4" },
      { level: 5, text: "Heading level 5" },
      { level: 6, text: "Heading level 6" },
    ],
  },
  {
    id: "text",
    type: "text",
    title: "Text",
    paragraphs: [
      [
        "Body text sits at the base font size with a comfortable line height. It can hold a ",
        { link: { href: "#cards", label: "link to the cards" } },
        " and some ",
        { code: "inline code" },
        ".",
      ],
      [{ small: "Small, muted text for captions and fine print." }],
    ],
  },
  {
    id: "widths",
    type: "widths",
    title: "Content widths",
    items: [
      { size: "narrow", title: "Narrow", text: "Best for long reading." },
      { size: "base", title: "Base", text: "The default width. Every set uses it." },
      {
        size: "full",
        title: "Full",
        text: "Edge to edge, for background bands. The band uses the inverse color scheme, and the content inside still uses base.",
        link: { href: "#cards", label: "A link on the band, going to the cards" },
      },
    ],
  },
  {
    id: "cards",
    type: "cards",
    title: "Cards",
    description: "A section opens with a heading, a description and an optional action.",
    action: { href: "#headings", label: "Back to the headings" },
    items: [
      {
        title: "Card with a link",
        text: "Cards use the surface and border colors.",
        image: {
          src: sample1600,
          srcset: `${sample800} 800w, ${sample1600} 1600w`,
          alt: "Three translucent circles on a gradient from blue to teal",
          width: 1600,
          height: 1000,
        },
        link: { href: "#widths", label: "See the content widths" },
      },
      { title: "Card", text: "They sit in a grid that goes to two columns on wider screens." },
      { title: "Another card", text: "Add more items to the data to test the layout." },
    ],
  },
  {
    id: "schemes",
    type: "schemes",
    title: "Color schemes",
    items: [
      {
        scheme: "light",
        title: "Light",
        text: "Always light, even on a dark page.",
        link: { href: "#intro", label: "Back to the top of the showcase" },
      },
      {
        scheme: "dark",
        title: "Dark",
        text: "Always dark, even on a light page.",
        link: { href: "#headings", label: "See the headings" },
      },
      {
        scheme: "inverse",
        title: "Inverse",
        text: "The band colors, the same in both themes.",
        link: { href: "#text", label: "See the text styles" },
      },
    ],
  },
];
