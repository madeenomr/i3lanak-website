export type SocialChannel = {
  key: "facebook" | "instagram" | "tiktok" | "linkedin";
  name: string;
  handle: string;
  href: string | null;
};

/** مصدر موحد لمعلومات الوكالة وقنواتها. لا تضاف روابط قبل أن يرسلها المالك. */
export const siteConfig = {
  brand: {
    name: "إعلانك",
    englishName: "I3LANAK Marketing",
    headline: "نصنع حضورك الرقمي",
    tagline: "من الفكرة إلى حضور رقمي يليق بنشاطك.",
    logoPath: null as string | null,
  },
  contact: {
    whatsappNumber: "22233134231",
    whatsappDisplay: "33134231",
    whatsappHref: "https://wa.me/22233134231",
    email: "ilanakmarketing@gmail.com",
  },
  socials: [
    { key: "facebook", name: "فيسبوك", handle: "إعلانك", href: null },
    { key: "instagram", name: "إنستغرام", handle: "i3lanak_mr", href: null },
    { key: "tiktok", name: "تيك توك", handle: "i3lanak", href: null },
    { key: "linkedin", name: "لينكدإن", handle: "i3lanak marketing", href: null },
  ] satisfies SocialChannel[],
  colors: {
    navy: "#162A45",
    orange: "#F28C28",
    warmWhite: "#F8F7F3",
    gray: "#707782",
    services: {
      websites: "#22D3EE",
      apps: "#A3E635",
      telegram: "#A78BFA",
      design: "#FB7185",
      marketing: "#FBBF24",
    },
  },
  adminEmail: "ilanakmarketing@gmail.com",
  storageBucket: "i3lanak-assets",
} as const;

export type ServiceKey = keyof typeof siteConfig.colors.services;
