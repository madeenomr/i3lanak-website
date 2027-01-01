import { brand } from "@shared/brand.config";
import { Link } from "wouter";

/** Top bar on the cobalt field: wordmark, Work, CV. */
export default function SiteNav({ workHref = "/#work" }: { workHref?: string }) {
  return (
    <header className="page-x relative z-20">
      <nav
        aria-label="Main"
        className="rule-light flex items-center justify-between gap-4 pt-3 pb-3 md:pt-5 lg:pt-6"
      >
        <Link href="/" className="-ml-2 flex min-h-[56px] items-center px-2" aria-label={`${brand.name}, home`}>
          <img
            src={brand.logo.wordmarkOnDark}
            alt={brand.name}
            className="h-[20px] w-auto md:h-[clamp(22px,1.6vw,31px)]"
          />
        </Link>
        <div className="flex items-center gap-2 md:gap-5">
          <a
            href={workHref}
            className="flex min-h-[56px] items-center px-3 text-[18px] font-medium text-white md:text-[20px]"
          >
            Work
          </a>
          <a
            href="/api/cv.pdf"
            download={brand.cvFileName}
            className="btn btn-ghost-light min-w-[96px] rounded-full px-6 text-[18px] font-medium md:min-w-[106px] md:text-[20px]"
          >
            CV
          </a>
        </div>
      </nav>
    </header>
  );
}
