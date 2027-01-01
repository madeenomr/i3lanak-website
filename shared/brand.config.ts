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
  name: "إعلانك | I3LANAK Marketing",
  shortName: "إعلانك",
  role: "وكالة تسويق رقمي",
  /** The hero headline, one entry per line. */
  heroHeadline: ["نصنع حضورك الرقمي"],
  tagline: "من الفكرة إلى حضور رقمي يليق بنشاطك.",
  city: "موريتانيا",
  workMode: "خدمات رقمية عن بُعد",
  logo: {
    wordmark: "/favicon.svg",
    wordmarkOnDark: "/favicon.svg",
    mark: "/favicon.svg",
    favicon: "/favicon.svg",
    appleTouchIcon: "/favicon.svg",
  },
  portrait: {
    src: "/favicon.svg",
    alt: "هوية وكالة إعلانك",
  },

  /* ---------- contact ---------- */
  contact: {
    email: "ilanakmarketing@gmail.com",
    phone: "+222 33134231",
    phoneHref: "+22233134231",
    /** Digits only, with country code, for https://wa.me/<number> */
    whatsapp: "22233134231",
    linkedin: "",
    address: "موريتانيا",
    mapUrl: "",
  },
  socials: [],

  /* ---------- locale ---------- */
  locale: "ar-MR",
  timeZone: "Africa/Nouakchott",
  timeZoneLabel: "توقيت نواكشوط",
  currency: "MRU",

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
  hours: "واتساب 33134231",

  /* ---------- work categories (filter chips) ---------- */
  categories: [
    { id: "branding", label: "Branding" },
    { id: "packaging", label: "Packaging" },
    { id: "web", label: "Web" },
  ] as { id: CategoryId; label: string }[],
  /** Category selected when the home page opens. */
  heroCategory: "packaging" as CategoryId,

  /* ---------- about + one-page CV ---------- */
  about: "وكالة إعلانك للتسويق الرقمي وتطوير الحضور الإلكتروني في موريتانيا.",
  skills: [],
  tools: [],
  languages: ["العربية"],
  experience: [] as { years: string; role: string; company: string; place: string; points: string[] }[],
  education: [] as { years: string; title: string; school: string }[],
  cvFileName: "i3lanak.pdf",

  /* ---------- theme (become CSS variables) ---------- */
  theme: {
    colors: {
      cobalt: "#162A45",
      cobaltMid: "#162A45",
      cobaltBright: "#F28C28",
      cobaltDeep: "#0E1C30",
      navy: "#162A45",
      mustard: "#F28C28",
      mustardEdge: "#CE8A18",
      tomato: "#FB7185",
      mint: "#A3E635",
      mintEdge: "#30A98A",
      paper: "#F8F7F3",
      paperEdge: "#E2C7A6",
      sky: "#22D3EE",
      skyEdge: "#6C8FE0",
    },
    fonts: {
      display: "Tajawal",
      body: "Tajawal",
      /** Google Fonts query for the families above. */
      googleFontsQuery: "family=Tajawal:wght@400;500;600;700;800",
    },
  },

  /* ---------- SEO ---------- */
  seo: {
    title: "إعلانك | I3LANAK Marketing",
    description:
      "إعلانك للتسويق الرقمي في موريتانيا: برمجة المواقع والتطبيقات، تصميم الإعلانات والتسويق الرقمي.",
  },

  /** Database-backed lists (projects, sample call requests) are seeded from: */
  seedFile: "supabase/schema.sql",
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
