// A Vite plugin that gives every image in a brand's Markdown content its size, so editors write only
// ![What it shows](/photo.webp "Caption") and the page still saves the image's space (no CLS). It
// reads each file in the brand's public/ folder and adds =WIDTHxHEIGHT after its address, which the
// Markdown component (src/components/markdown/) puts on the <img>. A missing file stops the build.

import { readFileSync } from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";

// An image on a line of its own, with an address on the site and no size yet
const IMAGE = /^(\s*!\[[^\]]*\]\(\s*)(\/[^\s)]+)(?!\s+=\d+x\d+)/gm;

/** @param {string} brandDir the brand's folder, with content/ and public/ */
export default function markdownImages(brandDir) {
  const content = path.join(brandDir, "content") + path.sep;
  const publicDir = path.join(brandDir, "public");
  /** @param {unknown} value @returns {unknown} */
  const walk = (value) => {
    if (typeof value === "string")
      return value.replace(IMAGE, (whole, start, src) => {
        const file = path.join(publicDir, decodeURI(src));
        let size;
        try {
          size = imageSize(readFileSync(file));
        } catch {
          throw new Error(`The Markdown image ${src} is not an image in ${publicDir}.`);
        }
        return `${start}${src} =${size.width}x${size.height}`;
      });
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object")
      return Object.fromEntries(Object.entries(value).map(([key, field]) => [key, walk(field)]));
    return value;
  };
  return {
    name: "markdown-images",
    enforce: /** @type {const} */ ("pre"),
    /** @param {string} code @param {string} id */
    transform(code, id) {
      if (!id.startsWith(content) || !id.endsWith(".json") || !code.includes("![")) return null;
      return { code: JSON.stringify(walk(JSON.parse(code))), map: null };
    },
  };
}
