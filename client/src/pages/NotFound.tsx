import { useEffect } from "react";
import { Link } from "wouter";
import { Plate } from "@/components/CardArt";
import { setPageSeo } from "@/lib/seo";

// Hosting answers this path with HTTP 404 while still serving the app.
const basePath = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
const NOT_FOUND_PATH = `${basePath}/404`;

// Render for unknown routes and for items the server confirmed missing (e.g. `/work/:slug`).
// The redirect is irreversible: never render while loading, on other errors, or before auth resolves.
export default function NotFound() {
  useEffect(() => {
    setPageSeo({
      title: "الصفحة غير موجودة | إعلانك",
      description: "هذا الرابط لا يؤدي إلى صفحة متاحة في موقع إعلانك.",
      path: "404",
      noindex: true,
    });
    // Full-page navigation: a client-side route change sends no request, so no 404 status.
    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }
  }, []);

  return (
    <div dir="rtl" lang="ar" className="cobalt-field grain flex min-h-screen items-center justify-center px-5 py-16">
      <div className="paper-card card-mustard relative z-10 w-full max-w-[520px] p-7 text-navy md:p-10">
        <div className="h-[110px] w-[120px]">
          <Plate kind="grid" color="mustard" className="h-full w-full" />
        </div>
        <h1 className="display mt-8 text-[36px] md:text-[48px]">الصفحة غير موجودة</h1>
        <p className="mt-3 text-[18px] md:text-[20px]">هذا الرابط لا يؤدي إلى صفحة متاحة في موقع إعلانك.</p>
        <Link href="/" className="btn btn-cobalt mt-8 w-full">
          العودة إلى إعلانك
        </Link>
      </div>
    </div>
  );
}
