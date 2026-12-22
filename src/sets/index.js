// @ts-check
import Intro from "./intro/Intro.jsx";
import Headings from "./headings/Headings.jsx";
import Text from "./text/Text.jsx";
import Widths from "./widths/Widths.jsx";
import Cards from "./cards/Cards.jsx";
import Schemes from "./schemes/Schemes.jsx";

// Maps a section's `type` in the data to the set that renders it
/** @type {Record<import("../data/types.js").Section["type"], import("react").ComponentType<any>>} */
export default { intro: Intro, headings: Headings, text: Text, widths: Widths, cards: Cards, schemes: Schemes };
