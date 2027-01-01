import { brand, categoryLabel } from "@shared/brand.config";
import { ArrowLeft, ArrowRight, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "wouter";
import CallButton from "@/components/CallButton";
import CallDialog from "@/components/CallDialog";
import { ArtPanel, cardColorClass } from "@/components/CardArt";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import { trpc } from "@/lib/trpc";
import type { ProjectPageData } from "@/lib/types";
import LoadError from "@/components/LoadError";
import NotFound from "@/pages/NotFound";

export default function ProjectPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const q = trpc.projects.bySlug.useQuery({ slug });
  const [callOpen, setCallOpen] = useState(false);

  const data = q.data;
  useEffect(() => {
    if (data) document.title = `${data.project.title} — ${brand.name}`;
    window.scrollTo({ top: 0 });
  }, [data]);

  if (q.data === null) return <NotFound />;

  return (
    <div className="cobalt-field grain min-h-screen">
      <SiteNav workHref="/#work" />
      {!data && q.isError ? (
        <div className="page-x relative z-10 pt-12">
          <LoadError onRetry={() => q.refetch()} retrying={q.isFetching} />
        </div>
      ) : !data ? (
        <div className="page-x relative z-10 pt-12" aria-busy="true">
          <div className="h-[56px] w-40 animate-pulse rounded-lg bg-white/15" />
          <div className="mt-6 h-[80px] max-w-[640px] animate-pulse rounded-xl bg-white/15" />
          <div className="sheet mt-10 h-[60vh] animate-pulse opacity-60" />
        </div>
      ) : (
        <ProjectBody data={data} onBook={() => setCallOpen(true)} />
      )}
      <SiteFooter />
      <CallDialog open={callOpen} onOpenChange={setCallOpen} />
    </div>
  );
}

function ProjectBody({
  data,
  onBook,
}: {
  data: ProjectPageData;
  onBook: () => void;
}) {
  const { project: p, next } = data;
  return (
    <main className="relative z-10">
      <header className="page-x pt-6 text-white md:pt-10">
        <Link href="/#work" className="-ml-3 inline-flex min-h-[56px] items-center gap-2 rounded-lg px-3 font-medium hover:bg-white/10">
          <ArrowLeft className="size-5" aria-hidden="true" /> All work
        </Link>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <p className="text-[18px] font-medium text-white/80 md:text-[20px]">
              {categoryLabel(p.category)} · {p.year}
              {p.client ? ` · ${p.client}` : ""}
            </p>
            <h1 className="display rise-in mt-3 text-[clamp(40px,7vw,96px)]">{p.title}</h1>
            <p className="mt-5 max-w-[680px] text-[20px] leading-snug text-white/90 md:text-[24px]">{p.summary}</p>
          </div>
          {p.results.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 md:gap-4">
              {p.results.map((r, i) => (
                <li
                  key={r.label + i}
                  className={`paper-card ${i === 0 ? cardColorClass(p.color === "paper" ? "mint" : p.color) : "card-paper"} rise-in p-5 md:p-6`}
                  style={{ "--d": `${0.15 + i * 0.08}s` } as React.CSSProperties}
                >
                  <span className="display block text-[30px] md:text-[42px]">{r.value}</span>
                  <span className="mt-1 block font-medium text-navy/80">{r.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <div className="page-x mt-10 md:mt-14">
        <div className="sheet overflow-hidden p-3 md:p-4">
          {p.coverImage ? (
            <img
              src={p.coverImage}
              alt={`${p.title}, final work`}
              className="aspect-[4/3] w-full rounded-[18px] object-cover md:aspect-[16/9] md:rounded-[20px]"
            />
          ) : (
            <ArtPanel kind={p.art} color={p.color} className="aspect-[16/9] rounded-[20px]" />
          )}
        </div>
      </div>

      <div className="page-x mt-8 md:mt-12">
        <article className="sheet px-5 py-10 md:px-12 md:py-14 lg:px-16 lg:py-16">
          <div className="grid gap-10 md:grid-cols-2 md:gap-14">
            <section>
              <h2 className="display text-[26px] md:text-[34px]">Background</h2>
              <p className="mt-4 text-[18px] leading-relaxed text-navy/85 md:text-[20px]">{p.background}</p>
            </section>
            <section>
              <h2 className="display text-[26px] md:text-[34px]">My role</h2>
              <p className="mt-4 text-[18px] leading-relaxed text-navy/85 md:text-[20px]">{p.role}</p>
            </section>
          </div>

          {p.process.length > 0 && (
            <section className="mt-14 md:mt-20">
              <h2 className="display text-[26px] md:text-[34px]">Process</h2>
              <ol className="mt-8 flex flex-col gap-12 md:gap-16">
                {p.process.map((s, i) =>
                  s.image && s.image !== p.coverImage ? (
                    <li key={s.title + i} className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-center lg:gap-12">
                      <figure className={i % 2 === 1 ? "lg:order-2" : ""}>
                        <img
                          src={s.image}
                          alt={s.caption || s.title}
                          loading="lazy"
                          className="paper-card on-paper aspect-[4/3] w-full rounded-[16px] object-cover"
                        />
                        {s.caption && <figcaption className="mt-4 text-navy/70">{s.caption}</figcaption>}
                      </figure>
                      <StepText n={i + 1} title={s.title} body={s.body} />
                    </li>
                  ) : (
                    <li key={s.title + i} className="border-l-4 border-mustard pl-5 md:max-w-[760px] md:pl-8">
                      <StepText n={i + 1} title={s.title} body={s.body} />
                    </li>
                  ),
                )}
              </ol>
            </section>
          )}
        </article>
      </div>

      <section className="page-x mt-16 text-white md:mt-24" aria-labelledby="cta-title">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <h2 id="cta-title" className="display text-[30px] md:text-[48px]">
            Want this kind of work on your team?
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row">
            <CallButton onBook={onBook} className="sm:min-w-[340px]" />
            <a href="/api/cv.pdf" download={brand.cvFileName} className="btn btn-ghost-light btn-lg">
              <Download className="size-5" aria-hidden="true" /> CV
            </a>
          </div>
        </div>
      </section>

      {next && (
        <section className="page-x mt-14 md:mt-20">
          <Link
            href={`/work/${next.slug}`}
            className={`paper-card ${cardColorClass(next.color)} group grid items-center gap-5 overflow-hidden p-4 sm:grid-cols-[220px_1fr_auto] md:p-5`}
          >
            <div className="aspect-[4/3] overflow-hidden rounded-[10px] bg-navy/10">
              {next.coverImage ? (
                <img src={next.coverImage} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : (
                <ArtPanel kind={next.art} color={next.color} className="h-full rounded-none border-0" />
              )}
            </div>
            <div>
              <p className="font-medium text-navy/70">Next · {categoryLabel(next.category)}</p>
              <p className="display mt-1 text-[28px] md:text-[40px]">{next.title}</p>
            </div>
            <span className="flex size-[60px] items-center justify-center rounded-full bg-navy text-white transition-transform group-hover:translate-x-1">
              <ArrowRight className="size-7" aria-hidden="true" />
            </span>
          </Link>
        </section>
      )}
    </main>
  );
}

function StepText({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div>
      <span className="display text-[20px] text-tomato md:text-[22px]">{String(n).padStart(2, "0")}</span>
      <h3 className="mt-2 text-[22px] font-bold tracking-[-0.02em] md:text-[28px]">{title}</h3>
      {body && <p className="mt-3 text-[18px] leading-relaxed text-navy/85 md:text-[20px]">{body}</p>}
    </div>
  );
}
