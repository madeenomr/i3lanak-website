import { brand } from "@shared/brand.config";
import type { CardArt as ArtKind, CardColor, CategoryId } from "@shared/brand.config";
import { ArrowLeft, ImagePlus, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Plate, cardColorClass } from "@/components/CardArt";
import Toggle from "@/components/Toggle";
import { trpc } from "@/lib/trpc";
import type { ProjectItem } from "@/lib/types";

const ARTS: ArtKind[] = ["tea", "grid", "cloud", "wave", "arch", "calendar"];
const COLORS: CardColor[] = ["paper", "mustard", "mint", "tomato", "sky"];
const MAX_BYTES = 8 * 1024 * 1024;

type Step = { title: string; body: string; image: string; caption: string };
type Result = { value: string; label: string };

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

function readBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function ImageField({ value, onChange, label }: { value: string; onChange: (url: string) => void; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const upload = trpc.projects.upload.useMutation();
  const pick = async (file?: File) => {
    if (!file) return;
    if (file.size > MAX_BYTES) return toast.error("Pick an image under 8 MB.");
    const type = file.type as "image/png" | "image/jpeg" | "image/webp" | "image/gif";
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(type)) {
      return toast.error("Use a PNG, JPG, WebP or GIF image.");
    }
    try {
      const base64 = await readBase64(file);
      const { url } = await upload.mutateAsync({ fileName: file.name, contentType: type, base64 });
      onChange(url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
  };
  return (
    <div>
      <p className="field-label">{label}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] border border-navy/15 bg-navy/5 sm:w-[180px]">
          {value ? <img src={value} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => input.current?.click()} disabled={upload.isPending} className="btn btn-outline">
            <ImagePlus className="size-5" aria-hidden="true" />
            {upload.isPending ? "Uploading…" : value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="btn btn-outline">
              Remove
            </button>
          )}
        </div>
        <input
          ref={input}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="hidden"
          onChange={e => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}

export default function ProjectEditor({ project, onClose }: { project: ProjectItem | null; onClose: () => void }) {
  const utils = trpc.useUtils();
  const isNew = !project;
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [f, setF] = useState({
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    client: project?.client ?? "",
    category: (project?.category ?? "branding") as CategoryId,
    year: project?.year ?? new Date().getFullYear(),
    summary: project?.summary ?? "",
    background: project?.background ?? "",
    role: project?.role ?? "",
    coverImage: project?.coverImage ?? "",
    art: (project?.art ?? "grid") as ArtKind,
    color: (project?.color ?? "paper") as CardColor,
    published: project?.published ?? true,
  });
  const [results, setResults] = useState<Result[]>(
    project?.results?.length ? project.results.map(r => ({ ...r })) : [{ value: "", label: "" }],
  );
  const [steps, setSteps] = useState<Step[]>(
    project?.process?.length
      ? project.process.map(s => ({ title: s.title, body: s.body, image: s.image ?? "", caption: s.caption ?? "" }))
      : [{ title: "", body: "", image: "", caption: "" }],
  );

  const save = trpc.projects.save.useMutation({
    onSuccess: () => {
      utils.projects.adminList.invalidate();
      utils.projects.list.invalidate();
      utils.projects.bySlug.invalidate();
      toast.success(isNew ? "Project added" : "Changes saved");
      onClose();
    },
    onError: e => toast.error(e.message),
  });

  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF(prev => ({ ...prev, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return toast.error("Add a title.");
    if (!f.slug) return toast.error("Add a link name.");
    save.mutate({
      id: project?.id,
      ...f,
      year: Number(f.year) || new Date().getFullYear(),
      results: results.filter(r => r.value.trim() && r.label.trim()).map(r => ({ value: r.value.trim(), label: r.label.trim() })),
      process: steps
        .filter(s => s.title.trim())
        .map(s => ({ title: s.title.trim(), body: s.body.trim(), image: s.image || null, caption: s.caption.trim() || null })),
    });
  };

  const box = "paper-card on-paper p-5 md:p-7";

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onClose} className="-ml-3 flex min-h-[56px] items-center gap-2 rounded-lg px-3 font-medium hover:bg-navy/5">
          <ArrowLeft className="size-5" aria-hidden="true" /> Projects
        </button>
        <label className="flex items-center gap-1 font-medium">
          <Toggle checked={f.published} onChange={v => set("published", v)} label="Show on the site" />
          {f.published ? "Live" : "Hidden"}
        </label>
      </div>

      <section className={box}>
        <h2 className="display text-[22px] md:text-[28px]">{isNew ? "New project" : f.title || "Project"}</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="p-title" className="field-label">
              Title
            </label>
            <input
              id="p-title"
              value={f.title}
              maxLength={120}
              onChange={e => {
                set("title", e.target.value);
                if (!slugTouched) set("slug", slugify(e.target.value));
              }}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="p-slug" className="field-label">
              Link: /work/{f.slug || "…"}
            </label>
            <input
              id="p-slug"
              value={f.slug}
              onChange={e => {
                setSlugTouched(true);
                set("slug", slugify(e.target.value));
              }}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="p-client" className="field-label">
              Client
            </label>
            <input id="p-client" value={f.client} maxLength={160} onChange={e => set("client", e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="p-year" className="field-label">
              Year
            </label>
            <input
              id="p-year"
              type="number"
              inputMode="numeric"
              value={f.year}
              onChange={e => set("year", Number(e.target.value))}
              className="field"
            />
          </div>
        </div>
        <fieldset className="mt-5">
          <legend className="field-label">Type</legend>
          <div className="flex flex-wrap gap-2">
            {brand.categories.map(c => (
              <button
                key={c.id}
                type="button"
                aria-pressed={f.category === c.id}
                onClick={() => set("category", c.id)}
                className="chip chip-paper"
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="mt-5">
          <label htmlFor="p-summary" className="field-label">
            One line for the card
          </label>
          <input id="p-summary" value={f.summary} maxLength={240} onChange={e => set("summary", e.target.value)} className="field" />
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="p-bg" className="field-label">
              Background
            </label>
            <textarea id="p-bg" rows={5} value={f.background} maxLength={4000} onChange={e => set("background", e.target.value)} className="field" />
          </div>
          <div>
            <label htmlFor="p-role" className="field-label">
              My role
            </label>
            <textarea id="p-role" rows={5} value={f.role} maxLength={2000} onChange={e => set("role", e.target.value)} className="field" />
          </div>
        </div>
      </section>

      <section className={box}>
        <h2 className="display text-[22px] md:text-[28px]">Look</h2>
        <div className="mt-6">
          <ImageField label="Cover image" value={f.coverImage} onChange={v => set("coverImage", v)} />
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_auto]">
          <div className="flex flex-col gap-5">
            <fieldset>
              <legend className="field-label">Card mark</legend>
              <div className="flex flex-wrap gap-2">
                {ARTS.map(a => (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={f.art === a}
                    onClick={() => set("art", a)}
                    className="chip chip-paper size-[64px] p-1.5"
                    aria-label={a}
                  >
                    <Plate kind={a} color={f.color} className="h-full w-full" />
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="field-label">Card color</legend>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={f.color === c}
                    onClick={() => set("color", c)}
                    className="chip chip-paper size-[64px] p-2"
                    aria-label={c}
                  >
                    <span className={`paper-card ${cardColorClass(c)} block h-full w-full rounded-[8px] shadow-none`} />
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          <div className={`paper-card ${cardColorClass(f.color)} relative h-[200px] w-full overflow-hidden lg:w-[300px]`} aria-hidden="true">
            <p className="absolute top-4 left-5 text-[22px] font-bold">{f.title || "Title"}</p>
            {results[0]?.value && (
              <p className="absolute top-[70px] left-5 text-[24px] font-bold">
                {results[0].value} {results[0].label}
              </p>
            )}
            <div className="absolute right-4 bottom-4 h-[100px] w-[110px]">
              <Plate kind={f.art} color={f.color} className="h-full w-full" />
            </div>
          </div>
        </div>
      </section>

      <section className={box}>
        <h2 className="display text-[22px] md:text-[28px]">Results</h2>
        <ul className="mt-6 flex flex-col gap-3">
          {results.map((r, i) => (
            <li key={i} className="grid grid-cols-[1fr_1.6fr_auto] gap-2 md:gap-3">
              <input
                aria-label={`Result ${i + 1} number`}
                placeholder="+38%"
                value={r.value}
                maxLength={24}
                onChange={e => setResults(rs => rs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                className="field font-semibold"
              />
              <input
                aria-label={`Result ${i + 1} label`}
                placeholder="sales"
                value={r.label}
                maxLength={60}
                onChange={e => setResults(rs => rs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                className="field"
              />
              <button
                type="button"
                onClick={() => setResults(rs => rs.filter((_, j) => j !== i))}
                className="flex size-[56px] items-center justify-center rounded-xl border border-navy/15 bg-white"
                aria-label={`Remove result ${i + 1}`}
              >
                <Trash2 className="size-5" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          disabled={results.length >= 4}
          onClick={() => setResults(rs => [...rs, { value: "", label: "" }])}
          className="btn btn-outline mt-4"
        >
          <Plus className="size-5" aria-hidden="true" /> {results.length >= 4 ? "4 results max" : "Add result"}
        </button>
      </section>

      <section className={box}>
        <h2 className="display text-[22px] md:text-[28px]">Process</h2>
        <ol className="mt-6 flex flex-col gap-6">
          {steps.map((s, i) => (
            <li key={i} className="rounded-[14px] border border-navy/12 bg-white p-4 md:p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="display text-[20px] text-tomato">{String(i + 1).padStart(2, "0")}</span>
                <button
                  type="button"
                  onClick={() => setSteps(ss => ss.filter((_, j) => j !== i))}
                  className="flex min-h-[56px] items-center gap-2 rounded-lg px-3 font-medium hover:bg-navy/5"
                >
                  <Trash2 className="size-5" aria-hidden="true" /> Remove
                </button>
              </div>
              <div className="mt-3 grid gap-4">
                <input
                  aria-label={`Step ${i + 1} title`}
                  placeholder="Step title"
                  value={s.title}
                  maxLength={120}
                  onChange={e => setSteps(ss => ss.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                  className="field font-semibold"
                />
                <textarea
                  aria-label={`Step ${i + 1} text`}
                  rows={3}
                  value={s.body}
                  maxLength={1200}
                  onChange={e => setSteps(ss => ss.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)))}
                  className="field"
                />
                <ImageField
                  label="Image"
                  value={s.image}
                  onChange={url => setSteps(ss => ss.map((x, j) => (j === i ? { ...x, image: url } : x)))}
                />
                <input
                  aria-label={`Step ${i + 1} caption`}
                  placeholder="Caption"
                  value={s.caption}
                  maxLength={160}
                  onChange={e => setSteps(ss => ss.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
                  className="field"
                />
              </div>
            </li>
          ))}
        </ol>
        <button
          type="button"
          disabled={steps.length >= 8}
          onClick={() => setSteps(ss => [...ss, { title: "", body: "", image: "", caption: "" }])}
          className="btn btn-outline mt-4"
        >
          <Plus className="size-5" aria-hidden="true" /> {steps.length >= 8 ? "8 steps max" : "Add step"}
        </button>
      </section>

      <div className="sticky bottom-0 z-10 -mx-5 flex flex-col gap-3 border-t border-navy/10 bg-paper/95 px-5 py-4 backdrop-blur sm:flex-row md:-mx-10 md:px-10">
        <button type="submit" disabled={save.isPending} className="btn btn-mustard flex-1">
          {save.isPending ? "Saving…" : isNew ? "Add project" : "Save changes"}
        </button>
        <button type="button" onClick={onClose} className="btn btn-outline">
          Cancel
        </button>
      </div>
    </form>
  );
}
