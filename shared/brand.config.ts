/**
 * ONE place for everything brand- and business-specific.
 * Components read from here; nothing below is typed inside components.
 * Projects and call requests live in the database — their sample rows are in
 * `server/seedData.ts` (see `seedFile`).
 */

export type CategoryId = "branding" | "packaging" | "web";
export type CardColor = "paper" | "mustard" | "mint" | "tomato" | "sky";
export type CardArt = "tea" | "grid" | "cloud" | "wave" | "arch" | "calendar";

export const brand = {
  /* ---------- identity ---------- */
  name: "Mateo Ruiz",
  shortName: "Mateo",
  role: "Brand & packaging designer",
  /** The hero headline, one entry per line. */
  heroHeadline: ["Mateo Ruiz", "designs brands", "and packaging."],
  tagline: "Brand identities and packaging that earn their place on the shelf.",
  city: "Austin, Texas",
  workMode: "On-site in Austin or remote",
  logo: {
    wordmark: "/brand/logo.svg",
    wordmarkOnDark: "/brand/logo-white.svg",
    mark: "/brand/mark.svg",
    favicon: "/favicon.ico",
    appleTouchIcon: "/brand/apple-touch-icon.png",
  },
  portrait: {
    src: "/brand/portrait.webp",
    alt: "Mateo Ruiz in a mustard corduroy overshirt, holding his sketchbook",
  },

  /* ---------- contact ---------- */
  contact: {
    email: "mateo.ruiz@example.com",
    phone: "+1 (512) 555-0148",
    phoneHref: "+15125550148",
    /** Digits only, with country code, for https://wa.me/<number> */
    whatsapp: "15125550148",
    linkedin: "https://www.linkedin.com/in/mateo-ruiz-example",
    address: "Austin, TX 78702",
    mapUrl: "https://maps.google.com/?q=Austin,+TX+78702",
  },
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/mateo-ruiz-example" },
    { label: "Behance", href: "https://www.behance.net/mateo-ruiz-example" },
    { label: "Instagram", href: "https://www.instagram.com/mateo.ruiz.example" },
  ],

  /* ---------- locale ---------- */
  locale: "en-US",
  timeZone: "America/Chicago",
  timeZoneLabel: "Austin time",
  currency: "USD",

  /* ---------- 15-minute call ---------- */
  call: {
    minutes: 15,
    /** Weekdays (1 = Monday … 5 = Friday) when calls can be booked. */
    weekdays: [1, 2, 3, 4, 5],
    /** Start times in the time zone above. */
    times: ["10:00", "11:30", "14:00", "16:30"],
    /** How many bookable days to offer, counting from tomorrow. */
    daysAhead: 8,
  },
  /** Shown as "call hours" in the footer. */
  hours: "Calls Mon–Fri, 10:00–17:00 Austin time",

  /* ---------- work categories (filter chips) ---------- */
  categories: [
    { id: "branding", label: "Branding" },
    { id: "packaging", label: "Packaging" },
    { id: "web", label: "Web" },
  ] as { id: CategoryId; label: string }[],
  /** Category selected when the home page opens. */
  heroCategory: "packaging" as CategoryId,

  /* ---------- about + one-page CV ---------- */
  about:
    "I design identities and packaging for food, drink and everyday products. Eight years across studios and in-house teams taught me to start from the shelf: what a shopper sees in two seconds, and what makes them pick it up.",
  skills: [
    "Brand identity",
    "Packaging & dielines",
    "Art direction",
    "Design systems",
    "Retail & shelf testing",
    "Web & e-commerce",
  ],
  tools: ["Figma", "Illustrator", "InDesign", "Photoshop", "Esko ArtiosCAD", "Blender"],
  languages: ["English", "Spanish"],
  experience: [
    {
      years: "2022 – now",
      role: "Senior designer",
      company: "Northloop Studio",
      place: "Austin, TX",
      points: [
        "Lead designer on 14 food & drink packaging launches",
        "Built a dieline library that cut print prep from 3 weeks to 2",
      ],
    },
    {
      years: "2019 – 2022",
      role: "Brand designer",
      company: "Pantry & Co. (in-house)",
      place: "Dallas, TX",
      points: [
        "Redesigned 60+ private-label products for a regional grocer",
        "Ran shelf tests with store teams in 12 locations",
      ],
    },
    {
      years: "2017 – 2019",
      role: "Junior designer",
      company: "Marea Creative",
      place: "San Antonio, TX",
      points: ["Identity and print work for restaurants, cafés and festivals"],
    },
  ],
  education: [
    { years: "2013 – 2017", title: "BFA, Graphic Design", school: "Lone Star School of Art (fictional)" },
  ],
  cvFileName: "Mateo-Ruiz-CV.pdf",

  /* ---------- theme (become CSS variables) ---------- */
  theme: {
    colors: {
      cobalt: "#2046D8",
      cobaltMid: "#2752E7",
      cobaltBright: "#2D5BF0",
      cobaltDeep: "#1636B4",
      navy: "#0E1A4A",
      mustard: "#FFC23A",
      mustardEdge: "#CE8A18",
      tomato: "#FF4F3A",
      mint: "#6FE3C1",
      mintEdge: "#30A98A",
      paper: "#FFF9F1",
      paperEdge: "#E2C7A6",
      sky: "#A9C4FF",
      skyEdge: "#6C8FE0",
    },
    fonts: {
      display: "Unbounded",
      body: "Inter",
      /** Google Fonts query for the families above. */
      googleFontsQuery: "family=Inter:wght@400;500;600;700&family=Unbounded:wght@600;700",
    },
  },

  /* ---------- SEO ---------- */
  seo: {
    title: "Mateo Ruiz — Brand & packaging designer in Austin",
    description:
      "Portfolio of Mateo Ruiz, brand and packaging designer in Austin, Texas. Selected branding, packaging and web projects, a one-page CV and a 15-minute call.",
  },

  /** Database-backed lists (projects, sample call requests) are seeded from: */
  seedFile: "server/seedData.ts",
} as const;

export type Brand = typeof brand;

export function categoryLabel(id: string): string {
  return brand.categories.find(c => c.id === id)?.label ?? id;
}

export function whatsappLink(text: string): string {
  return `https://wa.me/${brand.contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function smsLink(text: string): string {
  return `sms:${brand.contact.phoneHref}?&body=${encodeURIComponent(text)}`;
}

export function mailtoLink(subject: string, body = ""): string {
  const q = new URLSearchParams({ subject, body }).toString().replace(/\+/g, "%20");
  return `mailto:${brand.contact.email}?${q}`;
}
