import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import boundaries from "./eslint-boundaries.js";

export default [
  { ignores: ["dist*", "playwright-report", "test-results", ".amp"] },
  js.configs.recommended,
  {
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.node },
    },
  },
  {
    // Tests pass functions to page.evaluate(), which run in the browser
    files: ["src/**/*.{js,jsx}", "tests/**/*.js"],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ["src/**/*.{js,jsx}"],
    plugins: { local: { rules: { boundaries } } },
    rules: { "local/boundaries": "error" },
  },
  {
    files: ["src/**/*.jsx"],
    plugins: { react },
    rules: {
      // ESLint does not count a component used only in JSX as used
      "react/jsx-uses-vars": "error",
      "react/jsx-key": "error",
    },
  },
  {
    files: ["src/**/*.jsx"],
    ...reactHooks.configs.flat.recommended,
  },
  {
    files: ["src/**/*.jsx"],
    ...jsxA11y.flatConfigs.recommended,
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      // Safari drops list semantics when the bullets are removed, so lists keep role="list"
      "jsx-a11y/no-redundant-roles": ["error", { ul: ["list"], ol: ["list"] }],
    },
  },
];
