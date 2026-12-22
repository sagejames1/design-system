// Contrast math and rules shared by `npm run contrast` and the browser tests, so both check the
// same pairs against the same thresholds. Colors are [r, g, b] arrays of 0 to 255.
import { APCAcontrast, sRGBtoY } from "apca-w3";

// WCAG 2.x contrast ratio between two opaque colors
export function contrastRatio(a, b) {
  const luminance = (rgb) => {
    const [r, g, b] = rgb.slice(0, 3).map((c) => {
      const s = c / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// APCA lightness contrast, as a positive Lc regardless of polarity
export function apcaLc(text, background) {
  return Math.abs(APCAcontrast(sRGBtoY(text.slice(0, 3)), sRGBtoY(background.slice(0, 3))));
}

export const hex = ([r, g, b]) => "#" + [r, g, b].map((c) => Math.round(c).toString(16).padStart(2, "0")).join("");

// Every --sj-color-* token gets a role from its name, so a new token is checked against every
// background without editing a list:
//   bg, surface, *-bg, surface-*  backgrounds that text and UI sit on
//   border*                       boundaries of UI components
//   focus*                        focus indicators
//   anything else                 text (body, muted, links, primary, accents)
export function roleOf(name) {
  if (/^(bg|surface)(-|$)|-bg$/.test(name)) return "background";
  if (name.startsWith("border")) return "border";
  if (name.startsWith("focus")) return "focus";
  return "text";
}

export const ROLES = {
  // WCAG 1.4.3: 4.5:1. APCA: Lc 75, the minimum for body text
  text: { ratio: 4.5, lc: 75 },
  // WCAG 1.4.11: 3:1 for UI component boundaries. APCA: Lc 30 for meaningful non-text
  border: { ratio: 3, lc: 30 },
  // WCAG 1.4.11 and 2.4.13: 3:1. APCA: Lc 45 for thin details under 4px, like the 3px ring
  focus: { ratio: 3, lc: 45 },
};

// Where tokens are checked: the page, and an inverse band inside it, which always uses the dark theme.
// inverse-* tokens belong to bands, so they are checked only inside one.
export const REGIONS = [
  { label: "page", scheme: null },
  { label: "inverse band", scheme: "inverse" },
];

// Every foreground token on every background token that can sit under it, in one region
export function tokenPairs(names, region) {
  const inRegion = names.filter((n) => region.scheme === "inverse" || !n.startsWith("inverse-"));
  const backgrounds = inRegion.filter((n) => roleOf(n) === "background");
  return inRegion
    .filter((n) => roleOf(n) !== "background")
    .flatMap((fg) => backgrounds.map((bg) => ({ fg, bg, role: roleOf(fg), ...ROLES[roleOf(fg)] })));
}
