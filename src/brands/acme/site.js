// @ts-check
// Acme's name and the links its header and footer show

/** @type {import("../../data/types.js").Site} */
export default {
  name: "Acme",
  nav: [
    { href: "/#products", label: "Products" },
    { href: "/#numbers", label: "Acme in numbers" },
    { href: "/showcase/", label: "Design system" },
  ],
  footer: [
    { href: "/", label: "Home" },
    { href: "/#products", label: "Products" },
    { href: "/showcase/", label: "Design system" },
  ],
};
