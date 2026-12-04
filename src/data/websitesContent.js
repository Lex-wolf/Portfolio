/** Edit prices here. The /websites page reads these strings as-is. */
export const websitePrices = {
  launch: "From $900",
  business: "From $1,800",
  custom: "From $3,400",
  care: "$79",
  careInterval: "/month",
};

/**
 * Rotating hero swap phrases (handoff). First line of the headline is fixed.
 */
export const heroSwapPhrases = [
  "Facebook page.",
  "Yelp listing.",
  "link in bio.",
  "2014 website.",
];

/** Flip to true to show the Launch / Business / Custom / Care cards again. */
export const SHOW_PRICING_TIERS = false;

/** Empty until real quotes exist. The section renders only when this has items. */
export const testimonials = [];

export const websitesSeo = {
  title: "Websites for local businesses in San Diego | Alex Curiel",
  description:
    "Clear, fast websites for restaurants, clinics, shops, and trades. Show up on Google, get more calls and walk-ins. You own the site. Free quote.",
  areaServed: "San Diego",
};

/**
 * Editable slots for /websites. Timelines and care note match the handoff.
 * Client notes live in websitesCopy.js so they can be translated.
 */
export const websitesPlaceholders = {
  timelines: {
    launch: "About 2 weeks",
    business: "About 3–4 weeks",
    custom: "Scoped with the quote",
    care: "Starts after launch",
  },
  careOptionalNote: "Optional — not required to own your site. Renews monthly until you email info@alexcuriel.com to cancel.",
  portraitAlt: "Alejandro Curiel",
  beforeAfter: {
    heading: "Same business. Two first impressions.",
    lede: "Drag the handle. On the left, a customer scrolls posts hoping to find your hours. On the right, they already know how to reach you.",
    before: {
      caption: "Questions in the comments — hours, address, prices buried or missing.",
      alt: "Illustration of a social-media-only business page with unanswered questions",
    },
    after: {
      caption: "Answers on the first screen — what you do, when you’re open, one tap to call or book.",
      alt: "Illustration of a clear business website with hours, location, and call-to-action",
    },
  },
};
