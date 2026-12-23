// Static checks of every CSS file: each --sj-* name is a known token, and colors come only from
// tokens. Raw colors belong in src/css/base/tokens.css, and in a brand's theme.css only as the
// value of a --sj-color-* token. Runs once, in the light project; it reads files, not pages.
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";
import { coreDir, externalDir } from "../../scripts/brands.mjs";

const read = (file) => readFileSync(path.resolve(coreDir, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
// The design system's CSS, plus an outside brand's (scripts/brands.mjs), by its full path
const outside = externalDir
  ? globSync("**/*.css", { cwd: externalDir, exclude: ["node_modules/**", "dist/**"] }).map((file) =>
      path.join(externalDir, file),
    )
  : [];
const files = [...globSync("src/**/*.css", { cwd: coreDir }), ...outside].sort();
const isTheme = (file) =>
  /^src\/brands\/[^/]+\/theme\.css$/.test(file) || file === path.join(externalDir ?? "", "theme.css");
const isBrand = (file) => file.startsWith("src/brands/") || outside.includes(file);

// Shared CSS defines the tokens: the base ones in tokens.css, component tokens in core component files
const known = new Set(
  files
    .filter((file) => !isBrand(file))
    .flatMap((file) => [...read(file).matchAll(/(--sj-[a-z0-9-]+)\s*:/g)].map(([, name]) => name)),
);

// Declarations as [property, value], skipping selectors such as a:hover and queries such as (width >= 768px)
const declarations = (css) =>
  [...css.matchAll(/([-\w]+)\s*:\s*([^;{}]+)(?=[;}])/g)].map(([, prop, value]) => [prop, value.trim()]);

// Words a browser accepts as colors, other than keywords such as currentColor and system colors
const NOT_RAW =
  /^(transparent|currentcolor|inherit|initial|unset|revert|canvas|canvastext|linktext|visitedtext|activetext|buttonface|buttontext|buttonborder|field|fieldtext|highlight|highlighttext|selecteditem|selecteditemtext|mark|marktext|graytext|accentcolor|accentcolortext)$/;

test.skip(() => test.info().project.name !== "light", "reads files, so it runs in one project");

test("every --sj-* name in brand and shared CSS is a known token", () => {
  const unknown = files.flatMap((file) =>
    [...new Set([...read(file).matchAll(/--sj-[a-z0-9-]+/g)].map(([name]) => name))]
      .filter((name) => !known.has(name))
      .map((name) => `${file}: ${name}`),
  );
  expect(unknown, "use a token from src/css/base/tokens.css or a core component, or fix the spelling").toEqual([]);
});

test("colors come from tokens, not raw values", async ({ page }) => {
  const found = [];
  const words = new Set();
  const checked = files
    .filter((file) => file !== "src/css/base/tokens.css")
    .flatMap((file) =>
      declarations(read(file))
        .filter(([prop]) => !(isTheme(file) && prop.startsWith("--sj-color-")))
        .map(([prop, value]) => ({ file, prop, value })),
    );
  for (const { file, prop, value } of checked) {
    if (/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i.test(value))
      found.push(`${file}: ${prop}: ${value}`);
    for (const word of value.toLowerCase().match(/(?<![-\w])[a-z]+(?![-\w(])/g) ?? [])
      if (!NOT_RAW.test(word)) words.add(word);
  }
  const named = await page.evaluate((list) => list.filter((word) => CSS.supports("color", word)), [...words]);
  for (const { file, prop, value } of checked) {
    const word = named.find((w) => new RegExp(`(?<![-\\w])${w}(?![-\\w(])`, "i").test(value));
    if (word) found.push(`${file}: ${prop}: ${value}`);
  }
  expect(found, "use a --sj-color-* token; only tokens.css and a brand's color tokens hold raw colors").toEqual([]);
});
