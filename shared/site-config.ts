import seoConfig from "./seo-config.json";

export type SocialChannel = {
  key: "facebook" | "instagram" | "tiktok" | "linkedin" | "telegram" | "pinterest";
  name: string;
  handle: string;
  href: string | null;
};

/** مصدر موحد لمعلومات الوكالة وقنواتها. لا تضاف روابط قبل أن يرسلها المالك. */
export const siteConfig = {
  brand: {
    name: seoConfig.brandName,
    englishName: seoConfig.englishName,
    headline: seoConfig.headline,
    tagline: "من الفكرة إلى حضور رقمي يليق بنشاطك.",
    logoPath: `${import.meta.env.BASE_URL}logo-i3lanak.svg` as string,
  },
  contact: {
    whatsappNumber: seoConfig.whatsappNumber,
    whatsappDisplay: seoConfig.whatsappDisplay,
    whatsappHref: seoConfig.whatsappHref,
    email: seoConfig.email,
  },
  socials: seoConfig.socials as SocialChannel[],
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
  adminEmail: seoConfig.email,
} as const;

export type ServiceKey = keyof typeof siteConfig.colors.services;
