// @ts-check
// The default brand's name and the links its header and footer show

/** @type {import("../../data/types.js").Site} */
export default {
  name: "Design system",
  // A placeholder address: set the real one before the site goes live
  url: "https://design-system.example",
  locale: "en-US",
  image: "/og-image.png",
  nav: [
    { href: "/#features", label: "Features" },
    { href: "/showcase/", label: "Showcase" },
  ],
  footer: [
    { href: "/", label: "Home" },
    { href: "/showcase/", label: "Showcase" },
  ],
};
