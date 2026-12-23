// @ts-check
// Content for the showcase page. Each section has a `type` that picks how it renders.
// Change the data to test the design; later this can come from a CMS.
// Importing an image gives its address on the site; the build copies it with a fingerprint in its name
import sample800 from "./images/sample-800.webp";
import sample1600 from "./images/sample-1600.webp";
import logoNorth from "./images/logo-north.svg";
import logoOrbit from "./images/logo-orbit.svg";
import logoSquare from "./images/logo-square.svg";
import logoWave from "./images/logo-wave.svg";

/** @type {import("./types.js").Image} */
const sample = {
  src: sample1600,
  srcset: `${sample800} 800w, ${sample1600} 1600w`,
  alt: "Three translucent circles on a gradient from blue to teal",
  width: 1600,
  height: 1000,
};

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
      "Body text sits at the base font size with a comfortable line height. It can hold a [link to the cards](#cards) and some `inline code`.",
      "Each paragraph is one line of Markdown, so editors can write it in a form: **bold**, *italic*, links and code. Other Markdown shows as typed.",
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
        image: sample,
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
  {
    id: "hero",
    type: "hero",
    title: "Plan every project in one place",
    text: "A hero opens a landing page: its only heading level 1, a short promise and up to two buttons, with an image beside them on wider screens.",
    actions: [
      { href: "#pricing", label: "See pricing" },
      { href: "#features", label: "Explore the features" },
    ],
    image: sample,
  },
  {
    id: "features",
    type: "media-text",
    title: "Roadmaps that update themselves",
    text: "Media and text presents one feature: a heading, a paragraph and buttons beside an image. Stack several to walk through a product.",
    actions: [{ href: "#faq", label: "Read the questions" }],
    image: sample,
  },
  {
    id: "stats",
    type: "stats",
    title: "Stats",
    description: "A few figures, each with a label.",
    items: [
      { label: "Teams on the platform", value: "12,000" },
      { label: "Projects delivered on time", value: "94%" },
      { label: "A long figure that wraps", value: "99.98%" },
    ],
  },
  {
    id: "logos",
    type: "logos",
    title: "Trusted by teams at",
    items: [
      { src: logoNorth, alt: "Northwind", width: 160, height: 40 },
      { src: logoOrbit, alt: "Orbitly", width: 160, height: 40 },
      { src: logoSquare, alt: "Blockwise", width: 160, height: 40 },
      { src: logoWave, alt: "Tidewater", width: 160, height: 40 },
    ],
  },
  {
    id: "testimonials",
    type: "testimonials",
    title: "What customers say",
    items: [
      {
        quote: "We stopped chasing status updates. The plan is simply right, every morning.",
        name: "Dana Whitfield",
        role: "Head of Operations, Northwind",
      },
      {
        quote: "Setup took an afternoon, and the whole team was using it by the end of the week.",
        name: "Luis Moreno",
        role: "Engineering Manager, Orbitly",
      },
      { quote: "A quote can have a name without a role.", name: "Sam Okafor" },
    ],
  },
  {
    id: "pricing",
    type: "pricing",
    title: "Pricing",
    description: "Plans side by side. A plan with a highlight gets the primary button.",
    plans: [
      {
        name: "Starter",
        price: "$0",
        period: "per month",
        description: "For one team trying it out.",
        features: ["Up to 5 people", "3 projects", "Email support"],
        action: { href: "#contact", label: "Start with Starter" },
      },
      {
        name: "Team",
        price: "$12",
        period: "per person, per month",
        description: "For teams that plan together every day.",
        features: ["Unlimited projects", "Roadmaps and reports", "Priority support"],
        action: { href: "#contact", label: "Choose Team" },
        highlight: "Most popular",
      },
      {
        name: "Enterprise",
        price: "Custom",
        features: ["Single sign-on", "Audit log", "A named contact"],
        action: { href: "#contact", label: "Talk to sales about Enterprise" },
      },
    ],
  },
  {
    id: "comparison",
    type: "comparison",
    title: "Compare plans",
    columns: ["Starter", "Team", "Enterprise"],
    rows: [
      { label: "People", values: ["Up to 5", "Unlimited", "Unlimited"] },
      { label: "Roadmaps", values: ["No", "Yes", "Yes"] },
      { label: "Single sign-on", values: ["No", "No", "Yes"] },
    ],
  },
  {
    id: "faq",
    type: "faq",
    title: "Frequently asked questions",
    items: [
      {
        question: "Can I change plans later?",
        answer: "Yes. Change plans at any time, and we prorate the difference on your next bill.",
      },
      {
        question: "What happens to my data if I leave?",
        answer:
          "You can export everything first:\n\n- projects and tasks as CSV\n- files as a ZIP archive\n\nSee the [rich text example](#rich-text) for more Markdown.",
      },
    ],
  },
  {
    id: "team",
    type: "team",
    title: "Team",
    items: [
      {
        name: "Ada Brooks",
        role: "Founder and CEO",
        image: { ...sample, alt: "Ada Brooks" },
        link: { href: "#contact", label: "Contact Ada Brooks" },
      },
      { name: "Kenji Sato", role: "Head of Design", image: { ...sample, alt: "Kenji Sato" } },
      { name: "Priya Nair", role: "A person without a photo" },
    ],
  },
  {
    id: "gallery",
    type: "gallery",
    title: "Gallery",
    items: [
      { image: sample, caption: "An image with a caption." },
      { image: { ...sample, alt: "The same circles, a second time" } },
      { image: { ...sample, alt: "The same circles, a third time" }, caption: "Captions are optional." },
    ],
  },
  {
    id: "timeline",
    type: "timeline",
    title: "How it works",
    items: [
      { date: "Step 1", title: "Import your projects", text: "Bring tasks in from a spreadsheet or another tool." },
      { date: "Step 2", title: "Invite the team", text: "Everyone sees the same plan, updated as work moves." },
      { date: "2026", title: "A milestone with a year", text: "The label can be a step, a date or a year." },
    ],
  },
  {
    id: "rich-text",
    type: "rich-text",
    title: "Rich text",
    description: "Long-form writing, such as a legal page.",
    body: `A paragraph of **bold**, *italic*, a [link to the FAQ](#faq) and \`code\`.\n\n## A subheading\n\nSubheadings in the body sit one level below the section heading.\n\n- A list item\n- Another list item\n\n1. A numbered item\n2. Another numbered item\n\n> A quote set apart from the text.\n\n![${sample.alt}](${sample.src} =1600x1000 "A figure: an image on a line of its own, with an optional caption.")\n\n| Plan | People | Support |\n| --- | --- | --- |\n| Starter | Up to 5 | Email |\n| Team | Unlimited | Priority, within one business day |`,
  },
  {
    id: "contact",
    type: "contact",
    title: "Contact",
    description: "Ways to reach the team.",
    items: [
      { label: "Email", value: "hello@example.com", href: "mailto:hello@example.com" },
      { label: "Phone", value: "+1 555 555 0100", href: "tel:+15555550100" },
      { label: "Office", value: "1 Market Street, Springfield" },
    ],
  },
  {
    id: "cta",
    type: "cta",
    title: "Ready to plan your next project?",
    text: "A call to action ends a page on the inverse band, in both themes.",
    actions: [
      { href: "#pricing", label: "Get started" },
      { href: "#contact", label: "Talk to us" },
    ],
  },
];
