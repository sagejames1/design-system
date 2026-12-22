// @ts-check
// The home page of the Acme sample brand

/** @type {import("../../../data/types.js").Page} */
export default {
  title: "Acme",
  description: "Acme makes the tools that keep your projects on schedule.",
  sections: [
    {
      id: "intro",
      type: "intro",
      title: "Tools that keep projects on schedule",
      text: "Acme plans, tracks and reports on work for teams of every size, so nothing slips through the cracks.",
    },
    {
      id: "numbers",
      type: "stats",
      title: "Acme in numbers",
      items: [
        { label: "Teams on Acme", value: "12,000" },
        { label: "Projects delivered on time", value: "94%" },
        { label: "Uptime last year", value: "99.98%" },
      ],
    },
    {
      id: "products",
      type: "cards",
      title: "Products",
      items: [
        {
          title: "Acme Plan",
          text: "Roadmaps that update themselves as work moves.",
          link: { href: "/showcase/", label: "See the Acme design system" },
        },
        { title: "Acme Track", text: "Every task, owner and deadline in one place." },
      ],
    },
  ],
};
