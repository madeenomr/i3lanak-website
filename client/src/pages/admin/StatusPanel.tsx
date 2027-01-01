import { useEffect, useState } from "react";
import { toast } from "sonner";
import OpenToWorkPill from "@/components/OpenToWorkPill";
import Toggle from "@/components/Toggle";
import { trpc } from "@/lib/trpc";

export default function StatusPanel() {
  const utils = trpc.useUtils();
  const q = trpc.site.get.useQuery();
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (q.data) setNote(q.data.availabilityNote);
  }, [q.data]);

  const update = trpc.site.update.useMutation({
    onSuccess: data => {
      utils.site.get.setData(undefined, data);
    },
    onError: e => toast.error(e.message),
  });

  if (!q.data) return <div className="h-[240px] animate-pulse rounded-[20px] bg-navy/5" />;
  const dirty = note.trim() !== q.data.availabilityNote;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="paper-card on-paper p-6 md:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="display text-[22px] md:text-[28px]">Open to work</h2>
            <p className="mt-1 text-navy/70">{q.data.openToWork ? "Shown on the home page" : "Hidden: “Not looking right now”"}</p>
          </div>
          <Toggle
            checked={q.data.openToWork}
            label="Open to work"
            disabled={update.isPending}
            onChange={v => update.mutate({ openToWork: v })}
          />
        </div>
        <div className="mt-8">
          <label htmlFor="availability" className="field-label">
            Availability line
          </label>
          <input
            id="availability"
            value={note}
            maxLength={160}
            onChange={e => {
              setNote(e.target.value);
              setSaved(false);
            }}
            placeholder="Full-time or contract, from January"
            className="field"
          />
          <button
            type="button"
            disabled={!dirty || update.isPending}
            onClick={() => update.mutate({ availabilityNote: note.trim() }, { onSuccess: () => setSaved(true) })}
            className="btn btn-cobalt mt-4 w-full sm:w-auto"
          >
            {saved && !dirty ? "Saved ✓" : "Save"}
          </button>
        </div>
      </div>
      <div className="cobalt-field grain relative flex min-h-[240px] flex-col items-start justify-center gap-3 overflow-hidden rounded-[20px] p-8">
        <div className="relative z-10 flex flex-col items-start gap-3">
          <OpenToWorkPill />
          {q.data.availabilityNote && <p className="text-white/90">{q.data.availabilityNote}</p>}
        </div>
      </div>
    </div>
  );
}
