import { brand } from "@shared/brand.config";

export default function SiteFooter() {
  return (
    <footer className="page-x relative z-10 pt-14 pb-10 text-white md:pt-20">
      <div className="flex flex-col gap-8 border-t border-white/25 pt-10 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-4">
          <img src={brand.logo.wordmarkOnDark} alt={brand.name} className="h-[24px] w-auto self-start md:h-[28px]" />
          <p className="text-white/85">
            {brand.role} · {brand.city}
          </p>
          <p className="text-white/85">{brand.hours}</p>
        </div>
        <ul className="flex flex-wrap gap-x-2 gap-y-1">
          {brand.socials.map(s => (
            <li key={s.href}>
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[56px] items-center rounded-lg px-3 font-medium text-white hover:bg-white/10"
              >
                {s.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={`mailto:${brand.contact.email}`}
              className="flex min-h-[56px] items-center rounded-lg px-3 font-medium text-white hover:bg-white/10"
            >
              {brand.contact.email}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
