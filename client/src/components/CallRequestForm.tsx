import { brand } from "@shared/brand.config";
import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import SlotPicker from "@/components/SlotPicker";
import { saveCallToken } from "@/lib/callToken";
import { localSlot } from "@/lib/time";
import { trpc } from "@/lib/trpc";

type Errors = Partial<Record<"name" | "company" | "email", string>>;

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export default function CallRequestForm({ idPrefix = "call" }: { idPrefix?: string }) {
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const taken = trpc.calls.takenSlots.useQuery(undefined, { refetchInterval: 60_000 });
  const [slot, setSlot] = useState<Date | null>(null);
  const [form, setForm] = useState({ name: "", company: "", email: "", hiringFor: "", note: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  const create = trpc.calls.create.useMutation({
    onSuccess: ({ token }) => {
      setDone(true);
      saveCallToken(token);
      window.setTimeout(() => navigate(`/r/${token}`), 900);
    },
    onError: err => {
      toast.error(err.message);
      if (err.data?.code === "CONFLICT" || err.data?.code === "BAD_REQUEST") {
        setSlot(null);
        utils.calls.takenSlots.invalidate();
      }
    },
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    if (errors[key as keyof Errors]) setErrors(er => ({ ...er, [key]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot || create.isPending || done) return;
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = "Add your name";
    if (!form.company.trim()) next.company = "Add your company";
    if (!emailOk(form.email)) next.email = `Add an email ${brand.shortName} can reply to`;
    setErrors(next);
    if (Object.keys(next).length) return;
    create.mutate({
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      hiringFor: form.hiringFor.trim(),
      note: form.note.trim() || undefined,
      slotStart: slot,
    });
  };

  const label = done
    ? "Requested"
    : create.isPending
      ? "Sending…"
      : slot
        ? `Request ${localSlot(slot)}`
        : "Pick a time";

  const field = (key: "name" | "company" | "email", text: string, type = "text", auto?: string) => (
    <div>
      <label htmlFor={`${idPrefix}-${key}`} className="field-label">
        {text}
      </label>
      <input
        id={`${idPrefix}-${key}`}
        type={type}
        autoComplete={auto}
        value={form[key]}
        onChange={set(key)}
        aria-invalid={Boolean(errors[key])}
        className="field"
      />
      {errors[key] && <p className="mt-2 font-medium text-tomato">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="flex min-w-0 flex-col gap-7">
      <fieldset className="flex min-w-0 flex-col gap-3">
        <legend className="field-label mb-3">Time</legend>
        <SlotPicker value={slot} onChange={setSlot} taken={taken.data ?? []} />
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "Your name", "text", "name")}
        {field("company", "Company", "text", "organization")}
        {field("email", "Work email", "email", "email")}
        <div>
          <label htmlFor={`${idPrefix}-hiringFor`} className="field-label">
            Role you're hiring for
          </label>
          <input
            id={`${idPrefix}-hiringFor`}
            value={form.hiringFor}
            onChange={set("hiringFor")}
            placeholder="Senior packaging designer"
            className="field"
          />
        </div>
      </div>
      <div>
        <label htmlFor={`${idPrefix}-note`} className="field-label">
          Anything {brand.shortName} should know <span className="font-normal text-navy/60">(optional)</span>
        </label>
        <textarea id={`${idPrefix}-note`} value={form.note} onChange={set("note")} className="field" rows={3} />
      </div>

      <button
        type="submit"
        disabled={!slot && !done}
        className={`btn btn-lg w-full ${done ? "btn-mint" : "btn-mustard"}`}
        aria-live="polite"
      >
        {label}
        {done && <Check className="size-6" strokeWidth={2.8} aria-hidden="true" />}
      </button>
      <p className="-mt-3 text-navy/70">
        {brand.call.minutes}-minute video call · reply to {form.email.trim() || "your email"}
      </p>
    </form>
  );
}
