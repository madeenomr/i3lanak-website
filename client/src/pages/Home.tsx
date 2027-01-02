import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUpLeft, Bot, Check, ChevronDown, Clapperboard, Code2, ExternalLink, Facebook, Globe2, Instagram, Linkedin, Mail, Megaphone, MessageCircle, Music2, Pin, Send, Smartphone, Sparkles } from "lucide-react";
import { siteConfig } from "@shared/site-config";
import seoConfig from "@shared/seo-config.json";
import { loadPackages, loadProducts, loadWork, publicImageUrl, serviceOptions, type PackageItem, type ProductItem, type WorkItem } from "@/lib/catalog";
import { homeStructuredData, setPageSeo, setPageStructuredData } from "@/lib/seo";

const serviceIcons = [Globe2, Smartphone, Bot, Clapperboard, Megaphone];
const serviceKeys = ["websites", "apps", "telegram", "design", "marketing"] as const;
const filters = [
  { id: "all", label: "كل الأعمال" },
  { id: "website", label: "المتاجر الإلكترونية" },
  { id: "3d", label: "ثلاثي الأبعاد" },
];

function WhatsAppLink({ children, className = "", message = "مرحباً، أود الاستفسار عن خدمات إعلانك." }: { children: React.ReactNode; className?: string; message?: string }) {
  const href = `${siteConfig.contact.whatsappHref}?text=${encodeURIComponent(message)}`;
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function Header() {
  return (
    <header className="site-header wrap">
      <a className="wordmark" href="#home" aria-label="إعلانك — الرئيسية">
        <img className="brand-logo" src={siteConfig.brand.logoPath} alt="" />
        <span className="wordmark-text"><span className="wordmark-ar">إعلانك</span><span className="wordmark-en">I3LANAK <i>MARKETING</i></span></span>
      </a>
      <nav className="main-nav" aria-label="التنقل الرئيسي">
        <a href="#services">الخدمات</a>
        <a href="#about">نبذة عنّي</a>
        <a href="#packages">الباقات</a>
        <a href="#work">أعمالنا</a>
        <a href="#contact">تواصل معنا</a>
      </nav>
      <WhatsAppLink className="button button-small button-orange">اطلب الآن <ArrowUpLeft size={17} aria-hidden="true" /></WhatsAppLink>
    </header>
  );
}

function HeroArt() {
  return (
    <div className="hero-art" aria-label="تصميم توضيحي تجريبي لهوية رقمية" role="img">
      <div className="art-orbit art-orbit-one" />
      <div className="art-orbit art-orbit-two" />
      <div className="hero-sticker"><Sparkles size={16} /> أفكار تتحول إلى أثر</div>
      <div className="mockup-board">
        <div className="mockup-top"><span /><span /><span /><b>i3lanak.digital</b></div>
        <div className="mockup-content">
          <div className="mockup-copy"><small>حلول رقمية لنمو أعمالك</small><strong>إبدأ<br />من هنا.</strong><span className="mockup-cta">استكشف الحلول <ArrowLeft size={13} /></span></div>
          <div className="mockup-shape"><div className="shape-sun" /><div className="shape-block" /><div className="shape-line" /></div>
        </div>
        <div className="mockup-foot"><span>تصميم</span><span>برمجة</span><span>تسويق</span><span>2026</span></div>
      </div>
      <div className="art-note note-orange"><Code2 size={15} /> تصميم بفكرة</div>
      <div className="art-note note-cream"><span className="tiny-dot" /> حضور واضح</div>
      <span className="art-number" aria-hidden="true">01</span>
    </div>
  );
}

function Hero() {
  return (
    <section id="home" className="hero-section">
      <Header />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> وكالة تسويق رقمي · نخدم جمهور الوطن العربي</p>
          <h1>نصنع<br /><em>حضورك الرقمي</em></h1>
          <p className="hero-intro">من الفكرة إلى التنفيذ — نصمم ونبرمج ونسوّق حلولاً رقمية تساعد نشاطك على الظهور بشكل أوضح.</p>
          <div className="hero-actions">
            <WhatsAppLink className="button button-orange button-large"><MessageCircle size={19} /> اطلب عبر واتساب <ArrowUpLeft size={19} /></WhatsAppLink>
            <a className="button button-outline-light button-large" href="#work">شاهد أعمالنا <ArrowDown size={17} /></a>
          </div>
          <div className="hero-services" aria-label="مجالات خدماتنا">
            <span>مواقع</span><i /> <span>تطبيقات</span><i /> <span>تصميم</span><i /> <span>تسويق</span>
          </div>
        </div>
        <HeroArt />
      </div>
      <a className="scroll-hint" href="#services"><span>اكتشف خدماتنا</span><ChevronDown size={16} /></a>
    </section>
  );
}

function SectionHeading({ index, kicker, title, text, light = false }: { index: string; kicker: string; title: string; text?: string; light?: boolean }) {
  return (
    <div className={`section-heading ${light ? "section-heading-light" : ""}`}>
      <span className="section-index">{index}</span>
      <div><p className="section-kicker">{kicker}</p><h2>{title}</h2>{text && <p className="section-description">{text}</p>}</div>
    </div>
  );
}

function Services() {
  return (
    <section id="services" className="section services-section">
      <div className="wrap">
        <SectionHeading index="01" kicker="ماذا نقدم" title="خدمات تبني حضورك" text="من أول فكرة إلى وصولها للناس — خدمات رقمية تحت سقف واحد." />
        <div className="service-grid">
          {serviceOptions.map((service, i) => {
            const Icon = serviceIcons[i];
            const color = siteConfig.colors.services[serviceKeys[i]];
            return (
              <article className="service-card" key={service.id} style={{ "--service-color": color } as React.CSSProperties}>
                <div className="service-card-head"><span className="service-icon"><Icon size={22} strokeWidth={1.8} /></span><span className="service-number">0{i + 1}</span></div>
                <h3>{service.label}</h3>
                <span className="service-marker" aria-hidden="true" />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Packages({ items, loading }: { items: PackageItem[]; loading: boolean }) {
  return (
    <section id="packages" className="section packages-section">
      <div className="wrap">
        <SectionHeading index="02" kicker="خطط مرنة" title="باقات تناسب خطوتك" text="اطلب عرضًا مناسبًا لاحتياج نشاطك عبر واتساب." />
        <div className="package-grid">
          {items.map((item, index) => (
            <article className={`package-card ${item.highlighted ? "package-featured" : ""}`} key={item.id}>
              <div className="package-topline"><span>0{index + 1} / باقة</span>{item.highlighted && <span className="package-tag">اختيار شامل</span>}</div>
              <h3>{item.name}</h3><p className="package-description">{item.description}</p>
              {item.features.length > 0 && <ul className="feature-list">{item.features.map((feature) => <li key={feature}><Check size={16} />{feature}</li>)}</ul>}
              <WhatsAppLink className={`button package-button ${item.highlighted ? "button-orange" : "button-navy"}`} message={`مرحباً، أود الاستفسار عن باقة ${item.name}.`}>
                اطلب هذه الباقة <ArrowUpLeft size={17} />
              </WhatsAppLink>
            </article>
          ))}
        </div>
        {loading ? <p className="empty-note" role="status">جارٍ تحميل الباقات…</p> : items.length === 0 && <p className="empty-note">لا توجد باقات منشورة حاليًا.</p>}
        <p className="package-note">تواصل معنا عبر واتساب لطلب عرض يناسب احتياجك.</p>
      </div>
    </section>
  );
}

function FashionArtwork() {
  return (
    <div className="work-art fashion-art" aria-hidden="true">
      <div className="fashion-sun" /><div className="fashion-pattern" />
      <div className="fabric fabric-back" /><div className="fabric fabric-front" />
      <div className="fashion-copy"><small>متجر إلكتروني</small><b>أزياء<br />موريتانية</b><span>لون · نقش · حكاية</span></div>
      <div className="fashion-mark">م</div>
    </div>
  );
}

function ThreeDArtwork() {
  return (
    <div className="work-art three-d-art" aria-hidden="true">
      <div className="grid-floor" /><div className="three-d-orbit" />
      <div className="product-cube"><div className="cube-top" /><div className="cube-front">I3<br /><small>OBJECT 01</small></div><div className="cube-side" /></div>
      <div className="three-d-label"><small>تجربة متجر</small><b>SPACE<br />/ SHOP</b></div>
      <div className="three-d-pill">3D / WEB</div>
    </div>
  );
}

function WorkCard({ item }: { item: WorkItem }) {
  const art = item.category === "3d" ? <ThreeDArtwork /> : <FashionArtwork />;
  return (
    <article className="work-card">
      <div className="work-card-image">
        {item.image_path && publicImageUrl(item.image_path) ? <img src={publicImageUrl(item.image_path)!} alt={`صورة ${item.title}`} loading="lazy" /> : art}
        {item.is_demo && <span className="demo-label">{item.demo_label || "نموذج تجريبي"}</span>}
        <span className="work-card-arrow"><ArrowUpLeft size={21} /></span>
      </div>
      <div className="work-card-copy"><div><span className="work-category">{item.category === "3d" ? "تصميم ثلاثي الأبعاد" : "متجر إلكتروني"}</span><h3>{item.title}</h3><p>{item.summary}</p></div><span className="work-card-index">{String(item.position).padStart(2, "0")}</span></div>
    </article>
  );
}

function WorkSection({ items, loading }: { items: WorkItem[]; loading: boolean }) {
  const [filter, setFilter] = useState("all");
  const visible = useMemo(() => items.filter((item) => item.is_published && (filter === "all" || item.category === filter)), [items, filter]);
  const availableFilters = filters.filter((filterItem) => filterItem.id === "all" || items.some((item) => item.category === filterItem.id));
  return (
    <section id="work" className="section work-section">
      <div className="wrap">
        <div className="work-heading-row"><SectionHeading index="03" kicker="أعمال مختارة" title="أفكار على أرض الواقع" text="نماذج تجريبية توضّح أسلوبنا في تقديم التجارب الرقمية." light />
          <div className="work-filters" role="group" aria-label="تصفية الأعمال">{availableFilters.map((item) => <button key={item.id} type="button" onClick={() => setFilter(item.id)} className={filter === item.id ? "filter-button active" : "filter-button"} aria-pressed={filter === item.id}>{item.label}</button>)}</div>
        </div>
        <div className="work-grid">{visible.map((item) => <WorkCard item={item} key={item.id} />)}</div>
        {loading ? <p className="empty-note" role="status">جارٍ تحميل الأعمال…</p> : visible.length === 0 && <p className="empty-note">لا توجد أعمال منشورة ضمن هذا القسم حاليًا.</p>}
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    { n: "01", title: "تواصل", text: "شاركنا نبذة عن نشاطك وما تريد إنجازه.", icon: MessageCircle },
    { n: "02", title: "اتفاق", text: "نحدد نطاق الخدمة والخطوات قبل البدء.", icon: Check },
    { n: "03", title: "تنفيذ", text: "نعمل على الحل ونتابع معك خلال التنفيذ.", icon: Code2 },
    { n: "04", title: "تسليم", text: "نراجع المخرجات ثم نسلّمها لك بوضوح.", icon: ExternalLink },
  ];
  return (
    <section id="process" className="section process-section">
      <div className="wrap"><SectionHeading index="04" kicker="خطوات واضحة" title="كيف نعمل" text="مسار بسيط يحوّل طلبك إلى مخرج جاهز للاستخدام." />
        <ol className="process-grid">{steps.map(({ n, title, text, icon: Icon }) => <li key={n} className="process-step"><div className="process-step-top"><span>{n}</span><Icon size={20} /></div><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="about" className="section about-section">
      <div className="wrap about-layout">
        <SectionHeading index="05" kicker="نبذة عنّي" title="خبرة تقنية، ورؤية إبداعية" text="أحوّل الفكرة إلى مخرج رقمي واضح يبدأ من احتياج العميل." />
        <div className="about-copy">
          <p>أنا خبير في الذكاء الاصطناعي والمونتاج، وأوظّف الأدوات الإبداعية لإنتاج محتوى وحلول رقمية تخدم فكرة المشروع. أبدأ بفهم ما يريده العميل والجمهور الذي يخاطبه، ثم أختار الأسلوب والأدوات المناسبة وأراجع التفاصيل بعناية. هدفي أن أقدّم نتيجة ترضي العميل وتقترب من تطلعاته.</p>
          <div className="about-skills" aria-label="مجالات الخبرة"><span>الذكاء الاصطناعي</span><span>المونتاج وصناعة الفيديو</span><span>حلول رقمية مخصصة</span></div>
          <a className="about-contact-link" href="#contact">تحدث معي عن فكرتك <ArrowUpLeft size={17} /></a>
        </div>
      </div>
    </section>
  );
}

function Products({ items }: { items: ProductItem[] }) {
  if (!items.length) return null;
  return (
    <section className="section products-section">
      <div className="wrap"><SectionHeading index="06" kicker="كتالوج" title="منتجات وخدمات منشورة" text="تعرّف على التفاصيل ثم أرسل استفسارك مباشرة." />
        <div className="products-grid">{items.map((item) => {
          const image = publicImageUrl(item.image_path);
          return <a className="product-card" href={`${import.meta.env.BASE_URL}product/${encodeURIComponent(item.slug)}/`} key={item.id}>
            <div className="product-card-image">{image ? <img src={image} alt={item.name} loading="lazy" /> : <div className="product-placeholder"><Sparkles size={26} /><span>إعلانك</span></div>}{item.featured && <span className="product-featured">مميز</span>}</div>
            <div className="product-card-copy"><div><small>{serviceOptions.find((service) => service.id === item.category)?.label}</small><h3>{item.name}</h3><p>استفسر عن التفاصيل عبر واتساب</p></div><ArrowUpLeft size={20} /></div>
          </a>;
        })}</div>
      </div>
    </section>
  );
}

function ContactSection() {
  const [submitted, setSubmitted] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") || "").trim();
    const activity = String(form.get("activity") || "").trim();
    const message = String(form.get("message") || "").trim();
    const service = selectedService || "لم أحدد الخدمة بعد";
    const text = ["مرحباً إعلانك، أود طلب خدمة.", `الاسم: ${name}`, `النشاط: ${activity}`, `الخدمة: ${service}`, `التفاصيل: ${message}`].join("\n");
    setSubmitted(true);
    window.open(`${siteConfig.contact.whatsappHref}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }
  return (
    <section id="contact" className="section contact-section">
      <div className="wrap contact-layout">
          <div className="contact-copy"><SectionHeading index="07" kicker="ابدأ من هنا" title="لديك فكرة؟" text="أخبرنا عن نشاطك والخدمة التي تحتاجها. سننقل طلبك إلى واتساب برسالة جاهزة." light />
          <div className="contact-direct"><p>تواصل مباشر</p><a href={siteConfig.contact.whatsappHref} target="_blank" rel="noreferrer"><MessageCircle size={18} /> واتساب الأعمال · +222 {siteConfig.contact.whatsappDisplay}</a><a href={`mailto:${siteConfig.contact.email}`}><Mail size={18} />{siteConfig.contact.email}</a></div>
        </div>
        <form className="request-form" onSubmit={submit}>
          <div className="form-title"><span>نموذج طلب خدمة</span><span>07 / 07</span></div>
          <label>الاسم<input name="name" autoComplete="name" placeholder="الاسم الكامل" required /></label>
          <label>نوع النشاط<input name="activity" placeholder="مثال: متجر، مطعم، مشروع ناشئ" required /></label>
          <label>الخدمة المطلوبة<select value={selectedService} onChange={(event) => setSelectedService(event.target.value)} required><option value="" disabled>اختر الخدمة</option>{serviceOptions.map((service) => <option key={service.id} value={service.label}>{service.label}</option>)}</select></label>
          <label>رسالتك<textarea name="message" placeholder="ما الذي ترغب في إنجازه؟" rows={3} required /></label>
          <button className="button button-orange form-submit" type="submit">{submitted ? "إرسال رسالة أخرى" : "أرسل الطلب عبر واتساب"}<ArrowUpLeft size={18} /></button>
          <p className="form-note">لن تُحفظ بيانات النموذج في هذا الموقع؛ سيفتح واتساب بالرسالة التي كتبتها.</p>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  const socialIcons = { facebook: Facebook, instagram: Instagram, tiktok: Music2, linkedin: Linkedin, telegram: Send, pinterest: Pin } as const;
  const socialIconFiles = { tiktok: `${import.meta.env.BASE_URL}icons/tiktok.svg`, pinterest: `${import.meta.env.BASE_URL}icons/pinterest.svg` } as const;
  return (
    <footer className="site-footer"><div className="wrap footer-top">
      <div className="footer-brand"><a className="wordmark" href="#home"><img className="brand-logo" src={siteConfig.brand.logoPath} alt="" /><span className="wordmark-text"><span className="wordmark-ar">إعلانك</span><span className="wordmark-en">I3LANAK <i>MARKETING</i></span></span></a><p>نصنع حضورك الرقمي.</p></div>
      <div className="footer-links"><h3>تواصل</h3><a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a><a href={siteConfig.contact.whatsappHref} target="_blank" rel="noreferrer">+222 {siteConfig.contact.whatsappDisplay} · واتساب</a></div>
      <div className="footer-links footer-social"><h3>تابعنا</h3><div className="social-list">{siteConfig.socials.map((social) => { const Icon = socialIcons[social.key]; const iconFile = social.key === "tiktok" ? socialIconFiles.tiktok : social.key === "pinterest" ? socialIconFiles.pinterest : null; return social.href ? <a key={social.key} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.name} title={social.name}>{iconFile ? <img className="social-brand-icon" src={iconFile} alt="" aria-hidden="true" /> : <Icon size={21} aria-hidden="true" />}<span>{social.name}</span></a> : null; })}</div></div>
    </div><div className="wrap footer-bottom"><span>© {new Date().getFullYear()} إعلانك | I3LANAK Marketing</span><a href="#home">العودة إلى الأعلى <ArrowUpLeft size={14} /></a></div></footer>
  );
}

export default function Home() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [work, setWork] = useState<WorkItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  useEffect(() => {
    setPageSeo({ title: seoConfig.title, description: seoConfig.description });
    setPageStructuredData(homeStructuredData());
    let alive = true;
    Promise.all([loadPackages(), loadWork(), loadProducts()]).then(([nextPackages, nextWork, nextProducts]) => {
      if (!alive) return;
      setPackages(nextPackages);
      setWork(nextWork);
      setProducts(nextProducts);
    }).catch((error) => {
      console.error("تعذر تحميل كتالوج الموقع.", error);
    }).finally(() => {
      if (alive) setCatalogLoading(false);
    });
    return () => { alive = false; };
  }, []);
  return <main dir="rtl"><Hero /><Services /><Packages items={packages} loading={catalogLoading} /><WorkSection items={work} loading={catalogLoading} /><Process /><AboutSection /><Products items={products} /><ContactSection /><Footer /></main>;
}
