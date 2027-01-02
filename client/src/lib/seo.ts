import seoConfig from "@shared/seo-config.json";

const baseUrl = new URL(import.meta.env.BASE_URL || "/", seoConfig.origin);
const defaultImage = new URL(seoConfig.ogImagePath, baseUrl).href;

function absolutePageUrl(route = ""): string {
  return new URL(String(route).replace(/^\/+/, ""), baseUrl).href;
}

function upsertMeta(attribute: "name" | "property", key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${CSS.escape(key)}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

function upsertCanonical(url: string): void {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.appendChild(element);
  }
  element.href = url;
}

export type PageSeo = {
  title: string;
  description: string;
  path?: string;
  image?: string | null;
  noindex?: boolean;
  type?: "website" | "article";
};

export function setPageSeo({
  title,
  description,
  path = "",
  image,
  noindex = false,
  type = "website",
}: PageSeo): string {
  const canonical = absolutePageUrl(path);
  const imageUrl = image?.startsWith("https://") ? image : defaultImage;
  document.title = title;
  upsertMeta("name", "description", description);
  upsertMeta("name", "keywords", seoConfig.keywords.join(", "));
  upsertMeta("name", "robots", noindex ? "noindex,nofollow" : "index,follow");
  upsertMeta("property", "og:title", title);
  upsertMeta("property", "og:description", description);
  upsertMeta("property", "og:type", type);
  upsertMeta("property", "og:url", canonical);
  upsertMeta("property", "og:site_name", `${seoConfig.brandName} | ${seoConfig.englishName}`);
  upsertMeta("property", "og:locale", "ar_AR");
  upsertMeta("property", "og:image", imageUrl);
  upsertMeta("property", "og:image:alt", `${seoConfig.brandName} | ${seoConfig.englishName}`);
  upsertMeta("name", "twitter:card", "summary_large_image");
  upsertMeta("name", "twitter:title", title);
  upsertMeta("name", "twitter:description", description);
  upsertMeta("name", "twitter:image", imageUrl);
  upsertCanonical(canonical);
  return canonical;
}

export function setPageStructuredData(value: Record<string, unknown> | null): void {
  document.head.querySelector("#site-structured-data")?.remove();
  const current = document.head.querySelector<HTMLScriptElement>("script[data-page-structured-data]");
  current?.remove();
  if (!value) return;
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.dataset.pageStructuredData = "true";
  script.textContent = JSON.stringify(value);
  document.head.appendChild(script);
}

export function homeStructuredData(): Record<string, unknown> {
  const home = absolutePageUrl("");
  const organizationId = `${home}#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: seoConfig.brandName,
        alternateName: seoConfig.englishName,
        url: home,
        logo: defaultImage,
        description: seoConfig.description,
        areaServed: seoConfig.areaServed,
        sameAs: seoConfig.socials.map((social) => social.href),
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: `+${seoConfig.whatsappNumber}`,
          email: seoConfig.email,
          url: seoConfig.whatsappHref,
          availableLanguage: "Arabic",
        },
        knowsAbout: seoConfig.services,
      },
      {
        "@type": "WebSite",
        "@id": `${home}#website`,
        url: home,
        name: `${seoConfig.brandName} | ${seoConfig.englishName}`,
        inLanguage: "ar",
        publisher: { "@id": organizationId },
      },
    ],
  };
}

export function productStructuredData({ name, description, category, path, image }: {
  name: string;
  description: string;
  category: string;
  path: string;
  image?: string | null;
}): Record<string, unknown> {
  const home = absolutePageUrl("");
  const url = absolutePageUrl(path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name,
        description,
        serviceType: category,
        url,
        image: image?.startsWith("https://") ? image : defaultImage,
        areaServed: seoConfig.areaServed,
        provider: { "@id": `${home}#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: home },
          { "@type": "ListItem", position: 2, name, item: url },
        ],
      },
    ],
  };
}
