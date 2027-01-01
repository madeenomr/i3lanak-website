import { categoryLabel } from "@shared/brand.config";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { ArtPanel } from "@/components/CardArt";
import type { ProjectItem } from "@/lib/types";

export default function ProjectTile({ p, wide = false }: { p: ProjectItem; wide?: boolean }) {
  const result = p.results[0];
  return (
    <Link
      href={`/work/${p.slug}`}
      className={`paper-card on-paper group flex h-full flex-col p-3 transition-transform duration-300 hover:-translate-y-1 md:p-4 ${
        wide ? "lg:grid lg:grid-cols-[1.45fr_1fr] lg:items-stretch lg:gap-4" : ""
      }`}
    >
      <div className={`relative overflow-hidden rounded-[10px] bg-navy/5 ${wide ? "aspect-[4/3] lg:aspect-auto lg:min-h-[440px]" : "aspect-[4/3]"}`}>
        {p.coverImage ? (
          <img
            src={p.coverImage}
            alt={`${p.title}, ${categoryLabel(p.category).toLowerCase()} project`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <ArtPanel kind={p.art} color={p.color} className="absolute inset-0 rounded-none border-0" />
        )}
      </div>
      <div className={`relative flex flex-1 flex-col px-2 pt-5 pb-3 md:px-3 ${wide ? "lg:justify-end lg:p-6" : ""}`}>
        <p className="font-medium text-navy/70">
          {categoryLabel(p.category)} · {p.year}
        </p>
        <h3 className={`display mt-1 text-[28px] md:text-[34px] ${wide ? "lg:text-[48px]" : ""}`}>{p.title}</h3>
        <p className="mt-2 text-navy/80">{p.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-4 pt-5">
          {result ? (
            <span className="inline-flex min-h-[44px] items-center rounded-full bg-[color-mix(in_srgb,var(--c-mint)_55%,white)] px-4 font-semibold">
              {result.value} {result.label}
            </span>
          ) : (
            <span />
          )}
          <span
            aria-hidden="true"
            className="flex size-[52px] shrink-0 items-center justify-center rounded-full border border-navy/15 bg-white transition-colors group-hover:border-navy group-hover:bg-navy group-hover:text-white"
          >
            <ArrowUpRight className="size-6" />
          </span>
        </div>
      </div>
    </Link>
  );
}
