// An ESLint rule for the line between shared code and brands (see ARCHITECTURE.md):
// - brand code imports only its own files, core components (src/components/<name>/<Name>.jsx)
//   and packages, never other shared code or another brand
// - shared code never imports a brand folder, and only src/site.js imports the active brand (@brand)
import path from "node:path";

const src = path.resolve("src");

export default {
  meta: { type: "problem", schema: [] },
  create(context) {
    const file = path.relative(src, context.filename);
    if (file.startsWith("..")) return {};
    const brand = file.match(/^brands\/([^/]+)\//)?.[1];

    function check(node) {
      const spec = node.source?.value;
      if (typeof spec !== "string") return;
      if (spec === "@brand" || spec.startsWith("@brand/")) {
        if (brand || file !== "site.js") {
          context.report({ node, message: "Only src/site.js imports the active brand through @brand." });
        }
        return;
      }
      if (!spec.startsWith(".")) return; // a package
      const target = path.relative(src, path.resolve(path.dirname(context.filename), spec));
      if (brand) {
        if (target.startsWith(`brands/${brand}/`) || /^components\/[^/]+\/[A-Z][^/]*\.jsx$/.test(target)) return;
        context.report({
          node,
          message: `Brand code imports only its own files and core components (src/components/<name>/<Name>.jsx), not src/${target}.`,
        });
      } else if (target.startsWith("brands/")) {
        context.report({ node, message: `Shared code must not depend on a brand: src/${target}.` });
      }
    }

    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};
