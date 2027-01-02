export type SocialChannel = {
  key: "facebook" | "instagram" | "tiktok" | "linkedin" | "telegram" | "pinterest";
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
    logoPath: `${import.meta.env.BASE_URL}logo-i3lanak.svg` as string,
  },
  contact: {
    whatsappNumber: "22233134231",
    whatsappDisplay: "33134231",
    whatsappHref: "https://wa.me/22233134231",
    email: "ilanakmarketing@gmail.com",
  },
  socials: [
    { key: "facebook", name: "فيسبوك", handle: "إعلانك", href: "https://www.facebook.com/share/1EjuV9Q5WV/" },
    { key: "instagram", name: "إنستغرام", handle: "i3lanak_mr", href: "https://www.instagram.com/i3lanak_mr?lqvp=MWtoMTYxaDNwaDlxYg==" },
    { key: "tiktok", name: "تيك توك", handle: "i3lanak", href: "https://www.tiktok.com/@i3lanak?_r=1&_t=ZS-9CizZKskZS4" },
    { key: "linkedin", name: "لينكدإن", handle: "i3lanak marketing", href: "https://www.linkedin.com/in/i3lanak-marketing?utm_source=share_via&utm_content=profile&utm_medium=member_android" },
    { key: "telegram", name: "تلغرام", handle: "قناة إعلانك", href: "https://t.me/i3lanak" },
    { key: "pinterest", name: "بنترست", handle: "i3lanak", href: "https://pin.it/57NpkU7nE" },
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
} as const;

export type ServiceKey = keyof typeof siteConfig.colors.services;
