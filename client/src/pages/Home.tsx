import { brand, mailtoLink } from "@shared/brand.config";
import type { CategoryId } from "@shared/brand.config";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, Download, Mail } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import CallButton from "@/components/CallButton";
import CallDialog from "@/components/CallDialog";
import CallRequestForm from "@/components/CallRequestForm";
import HeroFan, { FAN_DESKTOP, FAN_MOBILE } from "@/components/HeroFan";
import OpenToWorkPill, { useSiteStatus } from "@/components/OpenToWorkPill";
import ProjectTile from "@/components/ProjectTile";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import { useMediaQuery, useMyCall } from "@/lib/hooks";
import { localSlot } from "@/lib/time";
import { trpc } from "@/lib/trpc";
import type { ProjectItem } from "@/lib/types";
import { useFitScale } from "@/lib/useFitScale";

type Filter = CategoryId | "all";

const portraitShadow =
  "drop-shadow(14px 15px 15px rgba(13,33,125,.3)) drop-shadow(-2px 0 1px rgba(162,190,255,.38))";

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

function HeroChips({
  cats,
  value,
  onChange,
  mobile,
}: {
  cats: { id: CategoryId; label: string }[];
  value: CategoryId;
  onChange: (c: CategoryId) => void;
  mobile?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Project type"
      className={mobile ? "grid gap-2" : "flex justify-center gap-2.5"}
      style={
        mobile
          ? { gridTemplateColumns: cats.length === 3 ? "1.1fr 1.35fr .75fr" : `repeat(${cats.length}, 1fr)` }
          : undefined
      }
    >
      {cats.map(c => {
        const on = c.id === value;
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(c.id)}
            className={`chip chip-hero ${mobile ? "px-2" : ""}`}
          >
            {c.label}
            {on && <Check className="size-[18px] shrink-0" strokeWidth={2.6} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}

function Headline({ className = "" }: { className?: string }) {
  return (
    <h1 className={`display ${className}`}>
      {brand.heroHeadline.map((line, i) => (
        <span key={line} className="rise-in block whitespace-nowrap" style={delay(0.12 + i * 0.08)}>
          {line}
        </span>
      ))}
    </h1>
  );
}

type HeroProps = {
  cards: ProjectItem[];
  cats: { id: CategoryId; label: string }[];
  category: CategoryId;
  onPick: (c: CategoryId) => void;
  onBook: () => void;
  ready: boolean;
};

function HeroWide({ cards, cats, category, onPick, onBook, ready }: HeroProps) {
  const { ref, scale } = useFitScale<HTMLDivElement>(FAN_DESKTOP.w, 0.55, 1.3);
  const { note } = useSiteStatus();
  const ctaWidth = Math.max(360, FAN_DESKTOP.center.w * scale);
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden">
      <SiteNav workHref="#work" />
      <div className="page-x relative grid flex-1 grid-cols-[clamp(340px,27.7vw,443px)_minmax(0,1fr)] gap-x-[clamp(32px,4.7vw,75px)]">
        <div className="relative">
          <img
            src={brand.portrait.src}
            alt={brand.portrait.alt}
            width={772}
            height={1500}
            className="rise-in absolute top-[26px] left-[2px] h-auto w-full max-w-none"
            style={{ filter: portraitShadow, ...delay(0.1) }}
          />
        </div>
        <div className="relative z-10 flex flex-col pt-[clamp(22px,2vw,32px)] pb-[clamp(20px,2.2vw,35px)]">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-5">
            <Headline className="text-[clamp(44px,4.06vw,65px)]" />
            <div className="rise-in flex flex-col items-end gap-3 pt-1 text-right" style={delay(0.32)}>
              <OpenToWorkPill />
              <p className="text-[20px] font-semibold">{brand.city}</p>
              {note && <p className="max-w-[320px] text-balance text-white/85">{note}</p>}
            </div>
          </div>
          <div ref={ref} className="rise-in mt-auto w-full pt-8" style={delay(0.6)}>
            <div style={{ width: FAN_DESKTOP.w * scale }}>
              <HeroChips cats={cats} value={category} onChange={onPick} />
              <div className="mt-[34px]">
                {ready ? (
                  <HeroFan cards={cards} selected={category} onSelect={onPick} layout={FAN_DESKTOP} scale={scale} />
                ) : (
                  <div style={{ height: FAN_DESKTOP.h * scale }} />
                )}
              </div>
              <div className="mt-[28px] flex justify-center">
                <CallButton onBook={onBook} style={{ width: ctaWidth }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroNarrow({ cards, cats, category, onPick, onBook, ready }: HeroProps) {
  const { ref, scale } = useFitScale<HTMLDivElement>(FAN_MOBILE.w, 0.8, 1.95);
  return (
    <section className="relative overflow-hidden">
      <SiteNav workHref="#work" />
      <div className="page-x pt-4 pb-6">
        <div className="mx-auto max-w-[680px]">
          <Headline className="relative z-10 text-[clamp(30px,8.7vw,62px)] leading-[1.16]" />
          <div className="relative mt-2 h-[clamp(300px,78vw,540px)] overflow-hidden">
            <img
              src={brand.portrait.src}
              alt={brand.portrait.alt}
              width={772}
              height={1500}
              className="rise-in absolute top-0 left-[14px] h-[139%] w-auto max-w-none"
              style={{ filter: portraitShadow, ...delay(0.1) }}
            />
            <div className="rise-in absolute top-[28px] right-0 flex flex-col items-end gap-2 text-right" style={delay(0.32)}>
              <OpenToWorkPill className="!h-[44px] !px-4" />
              <p className="pr-1 font-semibold">{brand.city}</p>
            </div>
          </div>
          <div ref={ref} className="rise-in mt-3" style={delay(0.6)}>
            <HeroChips cats={cats} value={category} onChange={onPick} mobile />
            <div className="mt-[14px]">
              {ready ? (
                <HeroFan cards={cards} selected={category} onSelect={onPick} layout={FAN_MOBILE} scale={scale} />
              ) : (
                <div style={{ height: FAN_MOBILE.h * scale }} />
              )}
            </div>
            <CallButton onBook={onBook} className="mt-4 w-full" />
          </div>
        </div>
      </div>
    </section>
  );
}

function WorkSection({
  projects,
  filter,
  setFilter,
}: {
  projects: ProjectItem[];
  filter: Filter;
  setFilter: (f: Filter) => void;
}) {
  const options = [{ id: "all" as Filter, label: "All" }, ...brand.categories];
  const shown = filter === "all" ? projects : projects.filter(p => p.category === filter);
  return (
    <section id="work" className="page-x relative z-10 scroll-mt-4 pt-6 md:pt-10" aria-labelledby="work-title">
      <div className="sheet px-4 pt-8 pb-6 md:px-10 md:pt-12 md:pb-10 lg:px-14 lg:pt-14 lg:pb-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="work-title" className="display text-[34px] md:text-[56px]">
            Selected work
          </h2>
          <div role="group" aria-label="Filter work" className="flex flex-wrap gap-2">
            {options.map(o => {
              const count = o.id === "all" ? projects.length : projects.filter(p => p.category === o.id).length;
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={filter === o.id}
                  disabled={count === 0}
                  onClick={() => setFilter(o.id)}
                  className="chip chip-paper"
                >
                  {o.label}
                  <span className="tabular-nums opacity-60">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
        <motion.div
          layout
          className={`mt-8 grid gap-6 md:grid-cols-2 md:gap-7 lg:mt-12 ${shown.length > 1 ? "md:pb-16 md:[&>*:nth-child(even)]:translate-y-16" : ""}`}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map(p => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <ProjectTile p={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

function Tags({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div>
      <h3 className="mb-3 font-semibold text-white/75">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map(s => (
          <li key={s} className="rounded-full border border-white/35 bg-white/10 px-4 py-2">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AboutSection() {
  const { note } = useSiteStatus();
  return (
    <section id="about" className="page-x relative z-10 pt-20 text-white md:pt-28" aria-labelledby="about-title">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <div>
          <h2 id="about-title" className="display text-[32px] md:text-[52px]">
            {brand.tagline}
          </h2>
          <p className="mt-6 text-[18px] leading-relaxed text-white/90 md:text-[22px]">{brand.about}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
            <OpenToWorkPill />
            {note && <span className="text-white/90">{note}</span>}
          </div>
          <p className="mt-4 text-white/85">
            {brand.city} · {brand.workMode}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="/api/cv.pdf" download={brand.cvFileName} className="btn btn-mustard">
              <Download className="size-5" aria-hidden="true" /> Download CV
            </a>
            <a href={brand.contact.linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost-light">
              LinkedIn <ArrowUpRight className="size-5" aria-hidden="true" />
            </a>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            <Tags title="Skills" items={brand.skills} />
            <Tags title="Tools" items={brand.tools} />
          </div>
        </div>
        <div className="paper-card p-6 md:p-9">
          <h3 className="display text-[24px] md:text-[30px]">Experience</h3>
          <ol className="mt-6 flex flex-col">
            {brand.experience.map(x => (
              <li
                key={x.years + x.company}
                className="grid gap-1 border-t border-navy/10 py-5 first:border-t-0 first:pt-0 md:grid-cols-[150px_1fr] md:gap-6"
              >
                <span className="font-medium text-navy/65 tabular-nums">{x.years}</span>
                <div>
                  <p className="text-[20px] font-semibold md:text-[22px]">
                    {x.role}, {x.company}
                  </p>
                  <p className="text-navy/65">{x.place}</p>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {x.points.map(pt => (
                      <li
                        key={pt}
                        className="relative pl-5 text-navy/85 before:absolute before:top-[0.6em] before:left-0 before:size-2 before:rounded-full before:bg-tomato"
                      >
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
          <h3 className="display mt-6 text-[24px] md:text-[30px]">Education</h3>
          <ul className="mt-5">
            {brand.education.map(e => (
              <li key={e.title} className="grid gap-1 md:grid-cols-[150px_1fr] md:gap-6">
                <span className="font-medium text-navy/65 tabular-nums">{e.years}</span>
                <p>
                  <span className="text-[20px] font-semibold md:text-[22px]">{e.title}</span>
                  <br />
                  <span className="text-navy/70">{e.school}</span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-8 border-t border-navy/10 pt-5 text-navy/75">Languages: {brand.languages.join(", ")}</p>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const { call } = useMyCall();
  return (
    <section id="contact" className="page-x relative z-10 scroll-mt-4 pt-20 md:pt-28" aria-labelledby="contact-title">
      <div className="sheet grid gap-10 px-5 py-9 md:px-10 md:py-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:px-14 lg:py-14">
        <div className="min-w-0">
          <h2 id="contact-title" className="display text-[32px] md:text-[50px]">
            Hiring a designer? Grab {brand.call.minutes} minutes.
          </h2>
          <p className="mt-5 text-[18px] text-navy/80 md:text-[21px]">{brand.hours}</p>
          <div className="mt-8 flex flex-col gap-3">
            <a href={mailtoLink(`Design role — ${brand.name}`)} className="btn btn-cobalt justify-start overflow-hidden">
              <Mail className="size-5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Email {brand.shortName}</span>
              <span className="hidden truncate sm:inline">{brand.contact.email}</span>
            </a>
            <a href={brand.contact.linkedin} target="_blank" rel="noreferrer" className="btn btn-outline justify-start">
              <ArrowUpRight className="size-5" aria-hidden="true" /> LinkedIn
            </a>
            <a href="/api/cv.pdf" download={brand.cvFileName} className="btn btn-outline justify-start">
              <Download className="size-5" aria-hidden="true" /> One-page CV (PDF)
            </a>
          </div>
          {call && (
            <Link
              href={`/r/${call.token}`}
              className="paper-card on-paper card-mint mt-8 flex min-h-[56px] items-center justify-between gap-4 p-5"
            >
              <span>
                <span className="block font-semibold">{call.status === "confirmed" ? "Call confirmed ✓" : "Requested ✓"}</span>
                <span className="block">{localSlot(call.confirmedStart ?? call.slotStart)}</span>
              </span>
              <ArrowUpRight className="size-6 shrink-0" aria-hidden="true" />
            </Link>
          )}
        </div>
        <CallRequestForm idPrefix="inline" />
      </div>
    </section>
  );
}

export default function Home() {
  const projectsQ = trpc.projects.list.useQuery();
  const projects = useMemo(() => projectsQ.data ?? [], [projectsQ.data]);
  const wide = useMediaQuery("(min-width: 1100px)");
  const [category, setCategory] = useState<CategoryId>(brand.heroCategory);
  const [filter, setFilter] = useState<Filter>("all");
  const [callOpen, setCallOpen] = useState(false);

  const cards = useMemo(
    () =>
      brand.categories
        .map(c => projects.find(p => p.category === c.id))
        .filter((p): p is ProjectItem => Boolean(p)),
    [projects],
  );
  const cats = brand.categories.filter(c => cards.some(p => p.category === c.id));
  const active = cats.some(c => c.id === category) ? category : (cats[0]?.id ?? category);

  const pick = (c: CategoryId) => {
    setCategory(c);
    setFilter(c);
  };

  useEffect(() => {
    document.title = brand.seo.title;
  }, []);

  useEffect(() => {
    if (!projectsQ.data || !window.location.hash) return;
    const el = document.querySelector(window.location.hash);
    if (el) window.setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 60);
  }, [projectsQ.data]);

  const heroProps: HeroProps = {
    cards,
    cats,
    category: active,
    onPick: pick,
    onBook: () => setCallOpen(true),
    ready: Boolean(projectsQ.data),
  };

  return (
    <div className="cobalt-field grain min-h-screen">
      {wide ? <HeroWide {...heroProps} /> : <HeroNarrow {...heroProps} />}
      <WorkSection projects={projects} filter={filter} setFilter={setFilter} />
      <AboutSection />
      <ContactSection />
      <SiteFooter />
      <CallDialog open={callOpen} onOpenChange={setCallOpen} />
    </div>
  );
}
