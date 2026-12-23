// @ts-check
import Intro from "./intro/Intro.jsx";
import Hero from "./hero/Hero.jsx";
import Headings from "./headings/Headings.jsx";
import Text from "./text/Text.jsx";
import RichText from "./rich-text/RichText.jsx";
import Widths from "./widths/Widths.jsx";
import Cards from "./cards/Cards.jsx";
import MediaText from "./media-text/MediaText.jsx";
import Schemes from "./schemes/Schemes.jsx";
import Cta from "./cta/Cta.jsx";
import Stats from "./stats/Stats.jsx";
import Logos from "./logos/Logos.jsx";
import Testimonials from "./testimonials/Testimonials.jsx";
import Pricing from "./pricing/Pricing.jsx";
import Comparison from "./comparison/Comparison.jsx";
import Faq from "./faq/Faq.jsx";
import Team from "./team/Team.jsx";
import Gallery from "./gallery/Gallery.jsx";
import Timeline from "./timeline/Timeline.jsx";
import Contact from "./contact/Contact.jsx";

// Maps a section's `type` in the data to the set that renders it
/** @type {Record<import("../data/types.js").Section["type"], import("react").ComponentType<any>>} */
export default {
  intro: Intro,
  hero: Hero,
  headings: Headings,
  text: Text,
  "rich-text": RichText,
  widths: Widths,
  cards: Cards,
  "media-text": MediaText,
  schemes: Schemes,
  cta: Cta,
  stats: Stats,
  logos: Logos,
  testimonials: Testimonials,
  pricing: Pricing,
  comparison: Comparison,
  faq: Faq,
  team: Team,
  gallery: Gallery,
  timeline: Timeline,
  contact: Contact,
};
