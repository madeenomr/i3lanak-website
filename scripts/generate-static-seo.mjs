import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputDir = path.join(projectRoot, "dist", "public");
const seoConfig = JSON.parse(await readFile(path.join(projectRoot, "shared", "seo-config.json"), "utf8"));
const firebaseConfig = JSON.parse(await readFile(path.join(projectRoot, "shared", "firebase-public-config.json"), "utf8"));
const basePath = normalizeBasePath(process.env.VITE_BASE_PATH || (process.env.GITHUB_ACTIONS === "true" ? "/i3lanak-website/" : "/"));
const siteBaseUrl = new URL(basePath, seoConfig.origin).href;
const publicImageUrl = new URL(seoConfig.ogImagePath, siteBaseUrl).href;

function normalizeBasePath(value) {
  const leading = value.startsWith("/") ? value : `/${value}`;
  return leading.endsWith("/") ? leading : `${leading}/`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeXml(value) {
  return escapeHtml(value).replaceAll("&apos;", "&apos;");
}

function plainText(value) {
  return String(value ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function truncate(value, maxLength) {
  const text = plainText(value);
  const chars = Array.from(text);
  if (chars.length <= maxLength) return text;
  return `${chars.slice(0, maxLength - 1).join("").trimEnd()}…`;
}

function canonicalUrl(route = "") {
  const relative = String(route).replace(/^\/+/, "");
  return new URL(relative, siteBaseUrl).href;
}

function setMeta(html, attribute, key, content) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\s+${attribute}=["']${escapedKey}["'][^>]*>`, "i");
  const tag = `<meta ${attribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `  ${tag}\n  </head>`);
}

function setTitle(html, title) {
  return html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
}

function setCanonical(html, url) {
  const tag = `<link rel="canonical" href="${escapeHtml(url)}" />`;
  const pattern = /<link\s+rel=["']canonical["'][^>]*\/?\s*>/i;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `  ${tag}\n  </head>`);
}

function setJsonLd(html, schema) {
  const json = JSON.stringify(schema).replaceAll("<", "\\u003c");
  const tag = `<script type="application/ld+json" id="site-structured-data">${json}</script>`;
  const pattern = /<script\s+type=["']application\/ld\+json["']\s+id=["']site-structured-data["'][^>]*>[\s\S]*?<\/script>/i;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace("</head>", `  ${tag}\n  </head>`);
}

function removeMeta(html, attribute, key) {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`\\s*<meta\\s+${attribute}=["']${escapedKey}["'][^>]*>\\s*`, "i");
  return html.replace(pattern, "\n");
}

function applyMetadata(html, { title, description, canonical, image = publicImageUrl, robots = "index,follow", type = "website" }) {
  let result = setTitle(html, title);
  result = setMeta(result, "name", "description", description);
  result = setMeta(result, "name", "keywords", seoConfig.keywords.join(", "));
  result = setMeta(result, "name", "robots", robots);
  result = setCanonical(result, canonical);
  result = setMeta(result, "property", "og:title", title);
  result = setMeta(result, "property", "og:description", description);
  result = setMeta(result, "property", "og:type", type);
  result = setMeta(result, "property", "og:url", canonical);
  result = setMeta(result, "property", "og:site_name", `${seoConfig.brandName} | ${seoConfig.englishName}`);
  result = setMeta(result, "property", "og:locale", "ar_AR");
  result = setMeta(result, "property", "og:image", image);
  result = setMeta(result, "property", "og:image:alt", `${seoConfig.brandName} | ${seoConfig.englishName}`);
  result = setMeta(result, "property", "og:image:width", "512");
  result = setMeta(result, "property", "og:image:height", "512");
  result = setMeta(result, "name", "twitter:card", "summary_large_image");
  result = setMeta(result, "name", "twitter:title", title);
  result = setMeta(result, "name", "twitter:description", description);
  result = setMeta(result, "name", "twitter:image", image);
  return result;
}

function organizationSchema(homeUrl) {
  const organizationId = `${homeUrl}#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: seoConfig.brandName,
        alternateName: seoConfig.englishName,
        url: homeUrl,
        logo: publicImageUrl,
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
        "@id": `${homeUrl}#website`,
        url: homeUrl,
        name: `${seoConfig.brandName} | ${seoConfig.englishName}`,
        inLanguage: "ar",
        publisher: { "@id": organizationId },
      },
    ],
  };
}

function renderHomeFallback(products) {
  const serviceItems = seoConfig.services.map((service) => `<li>${escapeHtml(service)}</li>`).join("");
  const socialLinks = seoConfig.socials.map((social) => `<li><a href="${escapeHtml(social.href)}" rel="me noopener noreferrer">${escapeHtml(social.name)}</a></li>`).join("");
  const productLinks = products.length
    ? `<ul>${products.map((product) => `<li><a href="${escapeHtml(product.path)}">${escapeHtml(product.name)}</a></li>`).join("")}</ul>`
    : "<p>تواصل معنا لوصف احتياج نشاطك والحصول على تفاصيل الخدمة المناسبة.</p>";
  return `<main id="seo-prerender" class="seo-prerender" dir="rtl" lang="ar">
    <header class="seo-prerender-header"><img src="${escapeHtml(new URL("logo-i3lanak.svg", siteBaseUrl).href)}" alt="شعار إعلانك" width="52" height="52" /><p>${escapeHtml(seoConfig.brandName)} | ${escapeHtml(seoConfig.englishName)}</p></header>
    <section class="seo-prerender-hero" id="home"><p>وكالة تسويق رقمي تخدم جمهور الوطن العربي</p><h1>${escapeHtml(seoConfig.headline)}</h1><p>من الفكرة إلى التنفيذ — نصمم ونبرمج ونسوّق حلولاً رقمية تساعد نشاطك على الظهور بشكل أوضح.</p><nav aria-label="روابط الصفحة"><a href="#services">استكشف الخدمات</a><a href="#about">نبذة مهنية</a><a href="#contact">تواصل معنا</a></nav></section>
    <section id="services"><h2>خدمات رقمية للأعمال في الوطن العربي</h2><ul>${serviceItems}</ul></section>
    <section id="about"><h2>خبرة تقنية ورؤية إبداعية</h2><p>أنا خبير في الذكاء الاصطناعي والمونتاج، وأوظّف الأدوات الإبداعية لإنتاج محتوى وحلول رقمية تخدم فكرة المشروع. أبدأ بفهم ما يريده العميل والجمهور الذي يخاطبه، ثم أختار الأسلوب والأدوات المناسبة وأراجع التفاصيل بعناية. هدفي أن أقدّم نتيجة ترضي العميل وتقترب من تطلعاته.</p></section>
    <section id="published-products"><h2>خدمات ومنتجات منشورة</h2>${productLinks}</section>
    <section id="contact"><h2>تواصل مع إعلانك</h2><p><a href="${escapeHtml(seoConfig.whatsappHref)}">واتساب الأعمال · +222 ${escapeHtml(seoConfig.whatsappDisplay)}</a></p><p><a href="mailto:${escapeHtml(seoConfig.email)}">${escapeHtml(seoConfig.email)}</a></p></section>
    <footer><h2>تابع إعلانك</h2><ul>${socialLinks}</ul></footer>
  </main>`;
}

function decodeFirestoreValue(value) {
  if (!value || typeof value !== "object") return null;
  if (Object.hasOwn(value, "stringValue")) return value.stringValue;
  if (Object.hasOwn(value, "booleanValue")) return value.booleanValue;
  if (Object.hasOwn(value, "integerValue")) return Number(value.integerValue);
  if (Object.hasOwn(value, "doubleValue")) return value.doubleValue;
  return null;
}

function safeProductImage(value) {
  try {
    const url = new URL(String(value ?? ""));
    return url.protocol === "https:" ? url.href : null;
  } catch {
    return null;
  }
}

async function loadPublishedProducts() {
  const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/(default)/documents:runQuery?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "products" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "is_published" },
            op: "EQUAL",
            value: { booleanValue: true },
          },
        },
        limit: 501,
      },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Firestore SEO query failed (${response.status}): ${await response.text()}`);
  const rows = await response.json();
  if (!Array.isArray(rows)) throw new Error("Firestore SEO query returned an unexpected payload.");
  const documents = rows.filter((row) => row?.document?.fields);
  if (documents.length > 500) throw new Error("More than 500 published products; add pagination before publishing this snapshot.");

  const products = documents.map(({ document }) => {
    const fields = document.fields;
    return {
      name: plainText(decodeFirestoreValue(fields.name)),
      slug: plainText(decodeFirestoreValue(fields.slug)),
      description: plainText(decodeFirestoreValue(fields.description)),
      category: plainText(decodeFirestoreValue(fields.category)),
      image: safeProductImage(decodeFirestoreValue(fields.image_path)),
      position: Number(decodeFirestoreValue(fields.position) ?? 0),
      published: decodeFirestoreValue(fields.is_published) === true,
    };
  }).filter((product) => product.published && product.name && product.slug && !/[\\/?#\u0000-\u001f]/.test(product.slug) && product.slug !== "." && product.slug !== "..");

  products.sort((a, b) => a.position - b.position || a.name.localeCompare(b.name, "ar"));
  const seen = new Set();
  return products.filter((product) => {
    const key = product.slug.toLocaleLowerCase("ar");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map((product) => {
    const encodedSlug = encodeURIComponent(product.slug);
    return { ...product, encodedSlug, path: `${basePath}product/${encodedSlug}/` };
  });
}

function renderProductFallback(product) {
  const service = seoConfig.services.includes(product.category) ? product.category : "الخدمات الرقمية";
  const image = product.image
    ? `<img class="seo-product-image" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" />`
    : "";
  return `<main id="seo-prerender" class="seo-prerender seo-product-prerender" dir="rtl" lang="ar">
    <header class="seo-prerender-header"><a href="${escapeHtml(basePath)}">${escapeHtml(seoConfig.brandName)} | ${escapeHtml(seoConfig.englishName)}</a></header>
    <nav aria-label="مسار التنقل"><a href="${escapeHtml(basePath)}">الرئيسية</a> / ${escapeHtml(product.name)}</nav>
    <article><p>${escapeHtml(service)}</p><h1>${escapeHtml(product.name)}</h1>${image}<p>${escapeHtml(product.description || "تواصل مع إعلانك للاستفسار عن تفاصيل هذه الخدمة.")}</p><p><a href="${escapeHtml(seoConfig.whatsappHref)}">استفسر عن الخدمة عبر واتساب</a></p></article>
  </main>`;
}

function renderAdminFallback() {
  return `<main id="seo-prerender" class="seo-prerender" dir="rtl" lang="ar"><h1>لوحة إدارة إعلانك</h1><p>هذه مساحة إدارة خاصة بالمالك. يتطلب الدخول حساب المدير الموثّق.</p><p><a href="${escapeHtml(basePath)}">العودة إلى الموقع</a></p></main>`;
}

const products = await loadPublishedProducts();
const homeUrl = canonicalUrl("");
const homeMetadata = {
  title: seoConfig.title,
  description: seoConfig.description,
  canonical: homeUrl,
  image: publicImageUrl,
  robots: "index,follow",
  type: "website",
};

let html = await readFile(path.join(outputDir, "index.html"), "utf8");
html = applyMetadata(html, homeMetadata);
html = setJsonLd(html, organizationSchema(homeUrl));
html = html.replace(/<main\s+id=["']seo-prerender["'][\s\S]*?<\/main>/i, renderHomeFallback(products));
await writeFile(path.join(outputDir, "index.html"), html, "utf8");

const sitemapUrls = [homeUrl];
for (const product of products) {
  const route = `product/${product.encodedSlug}/`;
  const productUrl = canonicalUrl(route);
  const title = truncate(`${product.name} | ${seoConfig.brandName}`, 60);
  const description = truncate(product.description || `تفاصيل ${product.name} من خدمات ${seoConfig.brandName} للأعمال في الوطن العربي.`, 155);
  const image = product.image || publicImageUrl;
  const productSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${productUrl}#service`,
        name: product.name,
        description,
        serviceType: product.category || "خدمات رقمية",
        url: productUrl,
        image,
        areaServed: seoConfig.areaServed,
        provider: { "@id": `${homeUrl}#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "الرئيسية", item: homeUrl },
          { "@type": "ListItem", position: 2, name: product.name, item: productUrl },
        ],
      },
    ],
  };
  let productHtml = applyMetadata(html, { title, description, canonical: productUrl, image, robots: "index,follow", type: "website" });
  productHtml = setJsonLd(productHtml, productSchema);
  productHtml = productHtml.replace(/<main\s+id=["']seo-prerender["'][\s\S]*?<\/main>/i, renderProductFallback(product));
  const destination = path.join(outputDir, "product", product.encodedSlug);
  await mkdir(destination, { recursive: true });
  await writeFile(path.join(destination, "index.html"), productHtml, "utf8");
  sitemapUrls.push(productUrl);
}

const adminUrl = canonicalUrl("admin/");
let adminHtml = applyMetadata(html, {
  title: `لوحة الإدارة | ${seoConfig.brandName}`,
  description: "مساحة إدارة خاصة بمالك موقع إعلانك.",
  canonical: adminUrl,
  image: publicImageUrl,
  robots: "noindex,nofollow",
  type: "website",
});
adminHtml = adminHtml.replace(/\s*<link\s+rel=["']canonical["'][^>]*\/?\s*>/i, "");
adminHtml = removeMeta(adminHtml, "property", "og:title");
adminHtml = removeMeta(adminHtml, "property", "og:description");
adminHtml = removeMeta(adminHtml, "property", "og:type");
adminHtml = removeMeta(adminHtml, "property", "og:url");
adminHtml = removeMeta(adminHtml, "property", "og:site_name");
adminHtml = removeMeta(adminHtml, "property", "og:locale");
adminHtml = removeMeta(adminHtml, "property", "og:image");
adminHtml = removeMeta(adminHtml, "property", "og:image:alt");
adminHtml = removeMeta(adminHtml, "property", "og:image:width");
adminHtml = removeMeta(adminHtml, "property", "og:image:height");
adminHtml = removeMeta(adminHtml, "name", "twitter:card");
adminHtml = removeMeta(adminHtml, "name", "twitter:title");
adminHtml = removeMeta(adminHtml, "name", "twitter:description");
adminHtml = removeMeta(adminHtml, "name", "twitter:image");
adminHtml = adminHtml.replace(/<script\s+type=["']application\/ld\+json["']\s+id=["']site-structured-data["'][^>]*>[\s\S]*?<\/script>/i, "");
adminHtml = adminHtml.replace(/<main\s+id=["']seo-prerender["'][\s\S]*?<\/main>/i, renderAdminFallback());
const adminDestination = path.join(outputDir, "admin");
await mkdir(adminDestination, { recursive: true });
await writeFile(path.join(adminDestination, "index.html"), adminHtml, "utf8");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`).join("\n")}\n</urlset>\n`;
await writeFile(path.join(outputDir, "sitemap.xml"), sitemap, "utf8");
const robots = `# GitHub Pages project-site file. Crawlers normally request /robots.txt at the host root, not this project subpath.\nUser-agent: *\nAllow: ${basePath}\nSitemap: ${new URL("sitemap.xml", siteBaseUrl).href}\n`;
await writeFile(path.join(outputDir, "robots.txt"), robots, "utf8");

console.log(`SEO static output: ${products.length} published product page(s), ${sitemapUrls.length} sitemap URL(s), admin noindex page.`);
console.log(`Project robots file: ${new URL("robots.txt", siteBaseUrl).href} (host-root robots availability depends on GitHub Pages project-site configuration).`);
