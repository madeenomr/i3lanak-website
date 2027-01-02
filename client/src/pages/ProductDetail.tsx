import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpLeft, MessageCircle, PackageOpen } from "lucide-react";
import { Link, useParams } from "wouter";
import { siteConfig } from "@shared/site-config";
import seoConfig from "@shared/seo-config.json";
import { loadProduct, publicImageUrl, productUrl, serviceOptions, type ProductItem } from "@/lib/catalog";
import { productStructuredData, setPageSeo, setPageStructuredData } from "@/lib/seo";
import NotFound from "@/pages/NotFound";

export default function ProductDetail() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<ProductItem | null | undefined>(undefined);
  useEffect(() => {
    setProduct(undefined);
    setPageSeo({
      title: `تفاصيل الخدمة | ${siteConfig.brand.name}`,
      description: seoConfig.description,
      path: `/product/${encodeURIComponent(slug)}/`,
    });
    setPageStructuredData(null);
    let active = true;
    loadProduct(slug).then((value) => { if (active) setProduct(value); });
    return () => { active = false; };
  }, [slug]);
  useEffect(() => {
    if (!product) return;
    const path = `/product/${encodeURIComponent(product.slug)}/`;
    const description = product.description || `تفاصيل ${product.name} من خدمات إعلانك للأعمال في الوطن العربي.`;
    const category = serviceOptions.find((item) => item.id === product.category)?.label ?? product.category;
    const image = publicImageUrl(product.image_path);
    setPageSeo({
      title: `${product.name} | ${siteConfig.brand.name}`,
      description,
      path,
      image,
    });
    setPageStructuredData(productStructuredData({
      name: product.name,
      description,
      category,
      path,
      image,
    }));
  }, [product]);
  if (product === undefined) return <main className="product-loading" dir="rtl" aria-busy="true"><span className="loading-dot" /> جارٍ تحميل التفاصيل…</main>;
  if (!product) return <NotFound />;
  const image = publicImageUrl(product.image_path);
  const href = productUrl(product.slug);
  const message = `مرحباً إعلانك، أود الاستفسار عن: ${product.name}\nرابط المنتج: ${href}`;
  const whatsApp = `${siteConfig.contact.whatsappHref}?text=${encodeURIComponent(message)}`;
  return (
    <main className="product-page" dir="rtl">
      <header className="product-header wrap"><Link href="/" className="product-back"><ArrowRight size={18} /> الرئيسية</Link><a className="wordmark" href={`${import.meta.env.BASE_URL}`}><img className="brand-logo" src={siteConfig.brand.logoPath} alt="" /><span className="wordmark-text"><span className="wordmark-ar">إعلانك</span><span className="wordmark-en">I3LANAK <i>MARKETING</i></span></span></a></header>
      <section className="wrap product-detail">
        <div className="product-detail-image">{image ? <img src={image} alt={product.name} /> : <div className="product-detail-placeholder"><PackageOpen size={48} /><span>إعلانك · {product.name}</span></div>}</div>
        <div className="product-detail-copy"><p className="section-kicker">{serviceOptions.find((item) => item.id === product.category)?.label}</p><h1>{product.name}</h1><p className="product-detail-description">{product.description}</p><p className="product-detail-price">تواصل معنا لطلب عرض</p>
          <a className="button button-orange button-large" href={whatsApp} target="_blank" rel="noreferrer"><MessageCircle size={19} /> اطلب عبر واتساب <ArrowUpLeft size={18} /></a>
          <p className="product-url-note">تتضمن الرسالة اسم المنتج ورابط هذه الصفحة لتسهيل الاستفسار.</p>
          <Link href="/#contact" className="product-contact-link">أو أرسل طلب خدمة <ArrowUpLeft size={16} /></Link>
        </div>
      </section>
      <footer className="product-footer wrap"><a href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a><span>© {new Date().getFullYear()} إعلانك</span></footer>
    </main>
  );
}
