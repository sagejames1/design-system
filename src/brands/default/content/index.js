// @ts-check
// The home page of the default brand

/** @type {import("../../../data/types.js").Page} */
export default {
  title: "Design system",
  description: "A foundation design system for marketing sites: one codebase, a CSS file per brand.",
  sections: [
    {
      id: "intro",
      type: "intro",
      title: "One design system, many brands",
      text: "Every brand shares the same sets and components. A brand changes values, such as colors and fonts, and adds its own content.",
    },
    {
      id: "features",
      type: "cards",
      title: "What every brand gets",
      items: [
        {
          title: "Accessible by default",
          text: "Colors pass WCAG 2 AA and APCA in light and dark, and the tests check every brand.",
          link: { href: "/showcase/", label: "See every component on the showcase" },
        },
        { title: "Light, dark and bands", text: "Each color is declared once, and any section can change its theme." },
        { title: "Static pages", text: "Pages are plain HTML files, built for each brand from the same code." },
      ],
    },
  ],
};
