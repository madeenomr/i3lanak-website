import { brand, mailtoLink, smsLink, whatsappLink } from "@shared/brand.config";
import type { CallStatus } from "../../../drizzle/schema";
import { ArrowLeft, Check, Download, Mail, MessageCircle, MessageSquare } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Link, useParams } from "wouter";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import SlotPicker from "@/components/SlotPicker";
import { getSavedCallToken, saveCallToken } from "@/lib/callToken";
import LoadError from "@/components/LoadError";
import { localSlot, ownerSlot, sameZoneAsOwner } from "@/lib/time";
import { trpc } from "@/lib/trpc";
import type { PublicCall } from "@/lib/types";
import NotFound from "@/pages/NotFound";

const HEAD: Record<CallStatus, { title: string; line: string }> = {
  requested: { title: "Request sent", line: `${brand.shortName} will confirm the time here.` },
  confirmed: { title: "Call confirmed", line: `${brand.shortName} will send the video link by email.` },
  done: { title: "Call done", line: "Thanks for the conversation." },
  declined: { title: `${brand.shortName} can't make this time`, line: "Pick another time that works for you." },
  cancelled: { title: "Call cancelled", line: "You can book a new time any day." },
};

const STEPS: { id: CallStatus; label: string }[] = [
  { id: "requested", label: "Requested" },
  { id: "confirmed", label: "Confirmed" },
  { id: "done", label: "Done" },
];

function Tracker({ status }: { status: CallStatus }) {
  const stopped = status === "declined" || status === "cancelled";
  const reached = stopped ? 0 : STEPS.findIndex(s => s.id === status);
  return (
    <ol className="grid grid-cols-3 gap-2 md:gap-3" aria-label="Status">
      {STEPS.map((s, i) => {
        const on = i <= reached;
        const current = !stopped && i === reached;
        const stopHere = stopped && i === 1;
        return (
          <li
            key={s.id}
            aria-current={current ? "step" : undefined}
            className={`flex min-h-[64px] min-w-0 flex-col justify-center rounded-[12px] border px-2.5 py-2 sm:px-3 md:px-5 ${
              stopHere
                ? "border-tomato bg-tomato text-white"
                : on
                  ? "border-[color-mix(in_srgb,var(--c-mint),white_30%)] bg-mint text-navy shadow-[0_4px_0_var(--c-mint-edge)]"
                  : "border-navy/15 bg-white text-navy/55"
            }`}
          >
            <span className="flex flex-col items-start gap-1 font-semibold sm:flex-row sm:items-center sm:gap-2">
              {on && !stopHere && <Check className="size-5 shrink-0" strokeWidth={2.8} aria-hidden="true" />}
              {stopHere ? (status === "declined" ? "Declined" : "Cancelled") : s.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function RequestStatus() {
  const { token = "" } = useParams<{ token: string }>();
  const q = trpc.calls.status.useQuery({ token }, { refetchInterval: 15_000, enabled: token.length >= 8 });

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    document.title = `Your call request — ${brand.name}`;
    return () => robots.remove();
  }, []);

  const status = q.data?.status;
  useEffect(() => {
    if (!status) return;
    const open = status === "requested" || status === "confirmed";
    if (!open && getSavedCallToken() === token) saveCallToken(null);
  }, [status, token]);

  if (token.length < 8 || q.data === null) return <NotFound />;

  return (
    <div className="cobalt-field grain min-h-screen">
      <SiteNav workHref="/#work" />
      <main className="page-x relative z-10 pt-6 md:pt-10">
        <div className="mx-auto max-w-[920px]">
          <Link href="/" className="-ml-3 inline-flex min-h-[56px] items-center gap-2 rounded-lg px-3 font-medium text-white hover:bg-white/10">
            <ArrowLeft className="size-5" aria-hidden="true" /> {brand.name}
          </Link>
          {!q.data && q.isError ? (
            <LoadError onRetry={() => q.refetch()} retrying={q.isFetching} />
          ) : !q.data ? (
            <div className="sheet mt-4 h-[520px] animate-pulse opacity-70" aria-busy="true" />
          ) : (
            <StatusCard call={q.data} token={token} />
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function StatusCard({ call, token }: { call: PublicCall; token: string }) {
  const utils = trpc.useUtils();
  const taken = trpc.calls.takenSlots.useQuery();
  const [moving, setMoving] = useState(false);
  const [newSlot, setNewSlot] = useState<Date | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const cancelTimer = useRef<number | undefined>(undefined);

  const refresh = (data: PublicCall) => {
    utils.calls.status.setData({ token }, data);
    utils.calls.takenSlots.invalidate();
  };
  const reschedule = trpc.calls.reschedule.useMutation({
    onSuccess: data => {
      refresh(data);
      setMoving(false);
      setNewSlot(null);
    },
    onError: e => {
      toast.error(e.message);
      setNewSlot(null);
      utils.calls.takenSlots.invalidate();
    },
  });
  const cancel = trpc.calls.cancel.useMutation({
    onSuccess: refresh,
    onError: e => toast.error(e.message),
  });

  useEffect(() => () => window.clearTimeout(cancelTimer.current), []);

  const when = call.confirmedStart ?? call.slotStart;
  const open = call.status === "requested" || call.status === "confirmed";
  const head = HEAD[call.status];
  const statusUrl = typeof window !== "undefined" ? window.location.href : "";
  const message = `Hi ${brand.shortName}, this is ${call.name} from ${call.company}. About our ${brand.call.minutes}-min call on ${ownerSlot(when)}: ${statusUrl}`;

  const onCancel = () => {
    if (!confirmCancel) {
      setConfirmCancel(true);
      cancelTimer.current = window.setTimeout(() => setConfirmCancel(false), 4000);
      return;
    }
    window.clearTimeout(cancelTimer.current);
    cancel.mutate({ token });
  };

  return (
    <div className="sheet mt-4 px-5 py-8 md:px-12 md:py-12">
      <p className="font-medium text-navy/70">
        {brand.call.minutes}-min call with {brand.name}
      </p>
      <h1 className="display mt-2 text-[34px] md:text-[54px]">{head.title}</h1>
      <p className="mt-3 text-[18px] text-navy/80 md:text-[21px]">{head.line}</p>

      <div className="mt-8">
        <Tracker status={call.status} />
      </div>

      <div className={`paper-card on-paper mt-8 p-5 md:p-7 ${open ? "card-mustard" : "card-paper"}`}>
        <p className="font-medium text-navy/75">{call.status === "confirmed" ? "Confirmed time" : "Requested time"}</p>
        <p className={`display mt-1 text-[26px] md:text-[38px] ${open ? "" : "text-navy/55 line-through decoration-2"}`}>
          {localSlot(when)}
        </p>
        {!sameZoneAsOwner && <p className="mt-1 font-medium text-navy/80">{ownerSlot(when)}</p>}
      </div>

      {call.ownerMessage && (
        <div className="mt-6 rounded-[14px] border-l-4 border-cobalt bg-white px-5 py-4 md:px-6">
          <p className="font-semibold">{brand.shortName}</p>
          <p className="mt-1 whitespace-pre-line text-navy/85">{call.ownerMessage}</p>
        </div>
      )}

      <dl className="mt-8 grid gap-x-8 gap-y-4 border-t border-navy/10 pt-6 sm:grid-cols-2">
        {[
          ["Name", call.name],
          ["Company", call.company],
          ["Email", call.email],
          ["Hiring for", call.hiringFor || "—"],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-navy/65">{k}</dt>
            <dd className="font-medium break-words">{v}</dd>
          </div>
        ))}
        {call.note && (
          <div className="sm:col-span-2">
            <dt className="text-navy/65">Note</dt>
            <dd className="font-medium whitespace-pre-line">{call.note}</dd>
          </div>
        )}
      </dl>

      {open && (
        <div className="mt-8 border-t border-navy/10 pt-6">
          {moving ? (
            <div className="flex flex-col gap-5">
              <p className="field-label mb-0">New time</p>
              <SlotPicker value={newSlot} onChange={setNewSlot} taken={taken.data ?? []} current={when} />
              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={!newSlot || newSlot.getTime() === when.getTime() || reschedule.isPending}
                  onClick={() => newSlot && reschedule.mutate({ token, slotStart: newSlot })}
                  className="btn btn-mustard flex-1"
                >
                  {reschedule.isPending
                    ? "Moving…"
                    : newSlot && newSlot.getTime() !== when.getTime()
                      ? `Move to ${localSlot(newSlot)}`
                      : "Pick a new time"}
                </button>
                <button type="button" onClick={() => setMoving(false)} className="btn btn-outline">
                  Keep {localSlot(when)}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={() => setMoving(true)} className="btn btn-outline flex-1">
                Move the call
              </button>
              <button
                type="button"
                onClick={onCancel}
                disabled={cancel.isPending}
                className={`btn flex-1 ${confirmCancel ? "btn-tomato" : "btn-outline"}`}
              >
                {cancel.isPending ? "Cancelling…" : confirmCancel ? "Tap again to cancel" : "Cancel the call"}
              </button>
            </div>
          )}
        </div>
      )}

      {!open && (
        <div className="mt-8 border-t border-navy/10 pt-6">
          <Link href="/#contact" className="btn btn-mustard w-full sm:w-auto">
            Book a new time
          </Link>
        </div>
      )}

      <div className="mt-8 border-t border-navy/10 pt-6">
        <p className="field-label">Message {brand.shortName}</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <a href={mailtoLink(`${brand.call.minutes}-min call — ${call.company}`, message)} className="btn btn-cobalt">
            <Mail className="size-5" aria-hidden="true" /> Email
          </a>
          <a href={whatsappLink(message)} target="_blank" rel="noreferrer" className="btn btn-outline">
            <MessageCircle className="size-5" aria-hidden="true" /> WhatsApp
          </a>
          <a href={smsLink(message)} className="btn btn-outline">
            <MessageSquare className="size-5" aria-hidden="true" /> Text
          </a>
        </div>
        <a href="/api/cv.pdf" download={brand.cvFileName} className="btn btn-outline mt-3 w-full">
          <Download className="size-5" aria-hidden="true" /> Download CV
        </a>
      </div>
    </div>
  );
}
