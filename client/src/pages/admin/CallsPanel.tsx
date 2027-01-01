import { brand } from "@shared/brand.config";
import { formatSlot } from "@shared/slots";
import { ArrowUpRight, CalendarClock, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import SlotPicker from "@/components/SlotPicker";
import { trpc } from "@/lib/trpc";
import type { AdminCall } from "@/lib/types";

const ownerWhen = (d: Date) => formatSlot(d, brand.timeZone);
const when = (c: AdminCall) => c.confirmedStart ?? c.slotStart;

const BADGE: Record<AdminCall["status"], string> = {
  requested: "bg-mustard text-navy",
  confirmed: "bg-mint text-navy",
  done: "bg-navy/10 text-navy",
  declined: "bg-tomato/15 text-[color-mix(in_srgb,var(--c-tomato),black_35%)]",
  cancelled: "bg-navy/10 text-navy/70",
};
const LABEL: Record<AdminCall["status"], string> = {
  requested: "Needs reply",
  confirmed: "Confirmed",
  done: "Done",
  declined: "Declined",
  cancelled: "Cancelled by visitor",
};

export default function CallsPanel() {
  const q = trpc.calls.adminList.useQuery(undefined, { refetchInterval: 30_000 });
  const list = q.data ?? [];
  const now = Date.now();
  const byTime = (a: AdminCall, b: AdminCall) => when(a).getTime() - when(b).getTime();
  const needs = list.filter(c => c.status === "requested").sort(byTime);
  const upcoming = list.filter(c => c.status === "confirmed" && when(c).getTime() > now - 30 * 60_000).sort(byTime);
  const past = list
    .filter(c => !needs.includes(c) && !upcoming.includes(c))
    .sort((a, b) => byTime(b, a));

  if (q.isLoading) return <div className="h-[300px] animate-pulse rounded-[20px] bg-navy/5" />;

  return (
    <div className="flex flex-col gap-12">
      <Group title="Needs reply" calls={needs} empty="Nothing waiting." />
      <Group title="Upcoming" calls={upcoming} empty="No confirmed calls yet." />
      <Group title="Past" calls={past} empty="No past calls." />
    </div>
  );
}

function Group({ title, calls, empty }: { title: string; calls: AdminCall[]; empty: string }) {
  return (
    <section>
      <h2 className="display text-[22px] md:text-[28px]">
        {title} <span className="text-navy/45 tabular-nums">{calls.length}</span>
      </h2>
      {calls.length === 0 ? (
        <p className="mt-4 text-navy/65">{empty}</p>
      ) : (
        <ul className="mt-5 grid gap-5 xl:grid-cols-2">
          {calls.map(c => (
            <CallCard key={c.id} call={c} />
          ))}
        </ul>
      )}
    </section>
  );
}

function CallCard({ call }: { call: AdminCall }) {
  const utils = trpc.useUtils();
  const [message, setMessage] = useState(call.ownerMessage ?? "");
  const [saved, setSaved] = useState(false);
  const [confirmDecline, setConfirmDecline] = useState(false);
  const [moving, setMoving] = useState(false);
  const [newSlot, setNewSlot] = useState<Date | null>(null);
  const taken = trpc.calls.takenSlots.useQuery(undefined, { enabled: moving });
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => setMessage(call.ownerMessage ?? ""), [call.ownerMessage]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = trpc.calls.update.useMutation({
    onSuccess: () => {
      utils.calls.adminList.invalidate();
      utils.calls.takenSlots.invalidate();
    },
    onError: e => toast.error(e.message),
  });

  const t = when(call);
  const open = call.status === "requested" || call.status === "confirmed";
  const dirty = message.trim() !== (call.ownerMessage ?? "");

  const decline = () => {
    if (!confirmDecline) {
      setConfirmDecline(true);
      timer.current = window.setTimeout(() => setConfirmDecline(false), 4000);
      return;
    }
    window.clearTimeout(timer.current);
    update.mutate({ id: call.id, status: "declined" });
  };

  return (
    <li className="paper-card on-paper flex flex-col p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="display text-[22px] md:text-[26px]">{ownerWhen(t)}</p>
          <p className="text-navy/65">{brand.timeZoneLabel}</p>
        </div>
        <span className={`rounded-full px-3 py-1 font-semibold ${BADGE[call.status]}`}>{LABEL[call.status]}</span>
      </div>
      <div className="mt-4">
        <p className="text-[20px] font-semibold">
          {call.name} · {call.company}
        </p>
        {call.hiringFor && <p className="text-navy/80">Hiring for: {call.hiringFor}</p>}
        <a href={`mailto:${call.email}`} className="inline-flex min-h-[56px] items-center gap-2 font-medium text-cobalt underline-offset-4 hover:underline">
          <Mail className="size-5" aria-hidden="true" /> {call.email}
        </a>
        {call.note && <p className="mt-2 rounded-xl bg-navy/5 px-4 py-3 whitespace-pre-line text-navy/85">{call.note}</p>}
      </div>

      {open && (
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          {call.status === "requested" ? (
            <button
              type="button"
              disabled={update.isPending}
              onClick={() => update.mutate({ id: call.id, status: "confirmed" })}
              className="btn btn-mint flex-1"
            >
              Confirm {formatSlot(t, brand.timeZone).split(" · ")[1]}
            </button>
          ) : (
            <button
              type="button"
              disabled={update.isPending}
              onClick={() => update.mutate({ id: call.id, status: "done" })}
              className="btn btn-cobalt flex-1"
            >
              Mark done
            </button>
          )}
          <button
            type="button"
            disabled={update.isPending}
            onClick={decline}
            className={`btn flex-1 ${confirmDecline ? "btn-tomato" : "btn-outline"}`}
          >
            {confirmDecline ? "Tap again to decline" : "Decline"}
          </button>
          <button
            type="button"
            aria-expanded={moving}
            onClick={() => {
              setMoving(m => !m);
              setNewSlot(null);
            }}
            className={`btn flex-1 ${moving ? "btn-mustard" : "btn-outline"}`}
          >
            <CalendarClock className="size-5" aria-hidden="true" /> {moving ? "Keep time" : "Move"}
          </button>
        </div>
      )}

      {open && moving && (
        <div className="mt-5 flex flex-col gap-4 rounded-[16px] bg-navy/[0.04] p-4">
          <SlotPicker value={newSlot} onChange={setNewSlot} taken={taken.data ?? []} current={t} />
          <button
            type="button"
            disabled={!newSlot || update.isPending}
            onClick={() =>
              newSlot &&
              update.mutate(
                { id: call.id, status: "confirmed", confirmedStart: newSlot },
                {
                  onSuccess: () => {
                    setMoving(false);
                    setNewSlot(null);
                  },
                },
              )
            }
            className="btn btn-mint w-full"
          >
            {newSlot ? `Confirm ${ownerWhen(newSlot)}` : "Pick a new time"}
          </button>
        </div>
      )}

      <div className="mt-5">
        <label htmlFor={`msg-${call.id}`} className="field-label">
          Message on {call.name.split(" ")[0]}'s status page
        </label>
        <textarea
          id={`msg-${call.id}`}
          rows={2}
          value={message}
          onChange={e => {
            setMessage(e.target.value);
            setSaved(false);
          }}
          className="field"
        />
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={!dirty || update.isPending}
            onClick={() =>
              update.mutate(
                { id: call.id, ownerMessage: message.trim() || null },
                { onSuccess: () => setSaved(true) },
              )
            }
            className="btn btn-outline flex-1"
          >
            {saved && !dirty ? "Saved ✓" : "Save message"}
          </button>
          <a href={`/r/${call.token}`} target="_blank" rel="noreferrer" className="btn btn-outline flex-1">
            Status page <ArrowUpRight className="size-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </li>
  );
}
