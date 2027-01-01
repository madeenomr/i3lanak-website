import { siteConfig } from "@shared/site-config";
import { isSupabaseConfigured, requireSupabase } from "./supabase";

export type ServiceKey = "websites" | "apps" | "telegram" | "design" | "marketing";
export type PackageItem = {
  id: string;
  name: string;
  description: string;
  price_label: string;
  cadence: string;
  features: string[];
  price_options: { label: string; price: string }[];
  highlighted: boolean;
  position: number;
  is_published: boolean;
};
export type WorkItem = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: "website" | "3d" | "design" | string;
  image_path: string | null;
  demo_label: string;
  is_demo: boolean;
  is_published: boolean;
  position: number;
};
export type ProductItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: ServiceKey;
  price_label: string;
  image_path: string | null;
  featured: boolean;
  position: number;
  is_published: boolean;
};

export const serviceOptions: { id: ServiceKey; label: string }[] = [
  { id: "websites", label: "برمجة المواقع الإلكترونية" },
  { id: "apps", label: "برمجة التطبيقات" },
  { id: "telegram", label: "برمجة بوتات تلجرام" },
  { id: "design", label: "تصميم إعلانات الصور والفيديو" },
  { id: "marketing", label: "خدمة التسويق" },
];

export const defaultPackages: PackageItem[] = [
  {
    id: "default-social-management",
    name: "إدارة الصفحات الشاملة",
    description: "خطة متكاملة لإدارة حضورك على منصات التواصل.",
    price_label: "3000 أوقية",
    cadence: "شهرياً · التزام 3 أشهر",
    features: [
      "إنشاء وإدارة صفحات فيسبوك وإنستغرام وتيك توك",
      "شعار وهوية بصرية",
      "12 تصميماً و4 فيديوهات قصيرة",
      "النشر والرد على الرسائل وتقرير شهري",
    ],
    price_options: [],
    highlighted: true,
    position: 1,
    is_published: true,
  },
  {
    id: "default-ad-campaigns",
    name: "الإعلانات الممولة",
    description: "اختر المدة المناسبة لحملتك.",
    price_label: "تبدأ من 725 أوقية",
    cadence: "",
    features: [],
    price_options: [
      { label: "5 أيام", price: "725 أوقية" },
      { label: "7 أيام", price: "815 أوقية" },
      { label: "10 أيام", price: "950 أوقية" },
      { label: "20 يوماً", price: "1400 أوقية" },
      { label: "شهر", price: "1850 أوقية" },
    ],
    highlighted: false,
    position: 2,
    is_published: true,
  },
  {
    id: "default-development",
    name: "المواقع والتطبيقات والبوتات",
    description: "حلول رقمية تُحدّد تكلفتها بحسب نطاق المشروع.",
    price_label: "السعر حسب الطلب",
    cadence: "",
    features: ["برمجة المواقع الإلكترونية", "برمجة التطبيقات", "برمجة بوتات تلجرام"],
    price_options: [],
    highlighted: false,
    position: 3,
    is_published: true,
  },
];

export const defaultWork: WorkItem[] = [
  {
    id: "demo-mauritanian-fashion",
    title: "متجر أزياء موريتانية",
    slug: "mauritanian-fashion-store",
    summary: "تصور تجريبي لواجهة متجر إلكتروني مستوحاة من ألوان الأقمشة المحلية.",
    category: "website",
    image_path: null,
    demo_label: "نموذج تجريبي",
    is_demo: true,
    is_published: true,
    position: 1,
  },
  {
    id: "demo-3d-store",
    title: "متجر ثلاثي الأبعاد",
    slug: "3d-store",
    summary: "تصور تجريبي لتجربة تسوق رقمية تعرض المنتجات بمنظور ثلاثي الأبعاد.",
    category: "3d",
    image_path: null,
    demo_label: "نموذج تجريبي",
    is_demo: true,
    is_published: true,
    position: 2,
  },
];

export async function loadPackages(): Promise<PackageItem[]> {
  if (!isSupabaseConfigured) return defaultPackages;
  try {
    const { data, error } = await requireSupabase().from("packages").select("*").eq("is_published", true).order("position");
    if (error) throw error;
    return data?.length ? (data as PackageItem[]) : defaultPackages;
  } catch (error) {
    console.warn("تعذر تحميل الباقات من Supabase، ستظهر البيانات الأولية.", error);
    return defaultPackages;
  }
}

export async function loadWork(): Promise<WorkItem[]> {
  if (!isSupabaseConfigured) return defaultWork;
  try {
    const { data, error } = await requireSupabase().from("portfolio_work").select("*").eq("is_published", true).order("position");
    if (error) throw error;
    return data?.length ? (data as WorkItem[]) : defaultWork;
  } catch (error) {
    console.warn("تعذر تحميل الأعمال من Supabase، ستظهر النماذج التجريبية.", error);
    return defaultWork;
  }
}

export async function loadProducts(): Promise<ProductItem[]> {
  if (!isSupabaseConfigured) return [];
  try {
    const { data, error } = await requireSupabase().from("products").select("*").eq("is_published", true).order("position");
    if (error) throw error;
    return (data ?? []) as ProductItem[];
  } catch (error) {
    console.warn("تعذر تحميل المنتجات المنشورة.", error);
    return [];
  }
}

export async function loadProduct(slug: string): Promise<ProductItem | null> {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await requireSupabase().from("products").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
    if (error) throw error;
    return data as ProductItem | null;
  } catch (error) {
    console.warn("تعذر تحميل المنتج.", error);
    return null;
  }
}

export function publicImageUrl(path: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  if (!isSupabaseConfigured) return null;
  return requireSupabase().storage.from(siteConfig.storageBucket).getPublicUrl(path).data.publicUrl;
}

export function productUrl(slug: string): string {
  const base = import.meta.env.BASE_URL || "/";
  return `${window.location.origin}${base}product/${encodeURIComponent(slug)}`;
}
