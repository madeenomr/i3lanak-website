import { categoryLabel } from "@shared/brand.config";
import { ChevronDown, ChevronUp, Pencil, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArtPanel } from "@/components/CardArt";
import Toggle from "@/components/Toggle";
import { trpc } from "@/lib/trpc";
import type { ProjectItem } from "@/lib/types";
import ProjectEditor from "./ProjectEditor";

export default function ProjectsPanel() {
  const utils = trpc.useUtils();
  const q = trpc.projects.adminList.useQuery();
  const [editing, setEditing] = useState<ProjectItem | "new" | null>(null);

  const invalidate = () => {
    utils.projects.adminList.invalidate();
    utils.projects.list.invalidate();
    utils.projects.bySlug.invalidate();
  };
  const reorder = trpc.projects.reorder.useMutation({ onSettled: invalidate, onError: e => toast.error(e.message) });
  const setPublished = trpc.projects.setPublished.useMutation({ onSettled: invalidate, onError: e => toast.error(e.message) });
  const remove = trpc.projects.remove.useMutation({ onSettled: invalidate, onError: e => toast.error(e.message) });

  if (editing) {
    return <ProjectEditor project={editing === "new" ? null : editing} onClose={() => setEditing(null)} />;
  }
  if (q.isLoading) return <div className="h-[300px] animate-pulse rounded-[20px] bg-navy/5" />;
  const list = q.data ?? [];

  const move = (index: number, dir: -1 | 1) => {
    const next = [...list];
    const [item] = next.splice(index, 1);
    next.splice(index + dir, 0, item);
    utils.projects.adminList.setData(undefined, next);
    reorder.mutate({ ids: next.map(p => p.id) });
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-navy/75">
          {list.filter(p => p.published).length} of {list.length} on the site
        </p>
        <button type="button" onClick={() => setEditing("new")} className="btn btn-mustard">
          <Plus className="size-5" aria-hidden="true" /> Add project
        </button>
      </div>
      <ol className="mt-6 flex flex-col gap-4">
        {list.map((p, i) => (
          <Row
            key={p.id}
            p={p}
            first={i === 0}
            last={i === list.length - 1}
            onUp={() => move(i, -1)}
            onDown={() => move(i, 1)}
            onEdit={() => setEditing(p)}
            onPublish={v => {
              utils.projects.adminList.setData(undefined, list.map(x => (x.id === p.id ? { ...x, published: v } : x)));
              setPublished.mutate({ id: p.id, published: v });
            }}
            onDelete={() => remove.mutate({ id: p.id })}
          />
        ))}
      </ol>
      {list.length === 0 && <p className="mt-6 text-navy/65">No projects yet.</p>}
    </div>
  );
}

function Row({
  p,
  first,
  last,
  onUp,
  onDown,
  onEdit,
  onPublish,
  onDelete,
}: {
  p: ProjectItem;
  first: boolean;
  last: boolean;
  onUp: () => void;
  onDown: () => void;
  onEdit: () => void;
  onPublish: (v: boolean) => void;
  onDelete: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const del = () => {
    if (!confirm) {
      setConfirm(true);
      timer.current = window.setTimeout(() => setConfirm(false), 4000);
      return;
    }
    onDelete();
  };
  const icon = "flex size-[56px] items-center justify-center rounded-xl border border-navy/15 bg-white hover:border-navy/40 disabled:opacity-30";
  return (
    <li className={`paper-card on-paper grid items-center gap-4 p-4 md:grid-cols-[auto_120px_1fr_auto] md:gap-6 md:p-5 ${p.published ? "" : "opacity-75"}`}>
      <div className="flex gap-2 md:flex-col">
        <button type="button" onClick={onUp} disabled={first} className={icon} aria-label={`Move ${p.title} up`}>
          <ChevronUp className="size-6" />
        </button>
        <button type="button" onClick={onDown} disabled={last} className={icon} aria-label={`Move ${p.title} down`}>
          <ChevronDown className="size-6" />
        </button>
      </div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-navy/5 md:w-[120px]">
        {p.coverImage ? (
          <img src={p.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <ArtPanel kind={p.art} color={p.color} className="absolute inset-0 rounded-none border-0" />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-[20px] font-semibold md:text-[22px]">{p.title}</p>
        <p className="text-navy/70">
          {categoryLabel(p.category)} · {p.year} · /work/{p.slug}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        <label className="flex items-center gap-1 pr-2 font-medium">
          <Toggle checked={p.published} onChange={onPublish} label={`Show ${p.title} on the site`} />
          {p.published ? "Live" : "Hidden"}
        </label>
        <button type="button" onClick={onEdit} className="btn btn-outline px-5">
          <Pencil className="size-5" aria-hidden="true" /> Edit
        </button>
        <button type="button" onClick={del} className={`btn px-5 ${confirm ? "btn-tomato" : "btn-outline"}`}>
          {confirm ? "Tap again to delete" : "Delete"}
        </button>
      </div>
    </li>
  );
}
