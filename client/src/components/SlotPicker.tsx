import { brand } from "@shared/brand.config";
import { formatDay, upcomingSlotDays } from "@shared/slots";
import { Check } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { localTime, ownerTime, sameZoneAsOwner, visitorTimeZone, zoneName } from "@/lib/time";

type Props = {
  value: Date | null;
  onChange: (slot: Date) => void;
  /** Start times already taken (ms since epoch). */
  taken: number[];
  /** The visitor's own current slot (shown as theirs, not as taken). */
  current?: Date | null;
  tone?: "paper" | "cobalt";
};

export default function SlotPicker({ value, onChange, taken, current, tone = "paper" }: Props) {
  const days = useMemo(() => upcomingSlotDays(), []);
  const takenSet = useMemo(() => new Set(taken), [taken]);
  const currentMs = current?.getTime();
  const isFree = (d: Date) => !takenSet.has(d.getTime()) || d.getTime() === currentMs;

  const firstOpen = days.find(d => d.slots.some(isFree))?.key ?? days[0]?.key;
  const [dayKey, setDayKey] = useState<string | undefined>(firstOpen);

  useEffect(() => {
    if (!value) return;
    const match = days.find(d => d.slots.some(s => s.getTime() === value.getTime()));
    if (match) setDayKey(match.key);
  }, [value, days]);

  const day = days.find(d => d.key === dayKey) ?? days[0];
  const chip = tone === "paper" ? "chip chip-paper" : "chip";

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Day" className="-mx-1 flex gap-2 overflow-x-auto px-1 pt-1 pb-3 [scrollbar-width:thin]">
        {days.map(d => {
          const open = d.slots.filter(isFree).length;
          return (
            <button
              key={d.key}
              type="button"
              aria-pressed={d.key === day?.key}
              disabled={open === 0}
              onClick={() => setDayKey(d.key)}
              className={`${chip} shrink-0 px-5`}
            >
              {formatDay(d.date, brand.timeZone)}
            </button>
          );
        })}
      </div>

      {day && (
        <div role="group" aria-label="Time" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {day.slots.map(s => {
            const free = isFree(s);
            const selected = value?.getTime() === s.getTime();
            const localDayDiffers = formatDay(s) !== formatDay(s, brand.timeZone);
            return (
              <button
                key={s.getTime()}
                type="button"
                disabled={!free}
                aria-pressed={selected}
                onClick={() => onChange(s)}
                className={`${chip} w-full px-3`}
              >
                {localDayDiffers ? `${formatDay(s).split(",")[0]} ` : ""}
                {localTime(s)}
                {selected && <Check className="size-5" strokeWidth={2.6} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}

      <p className={tone === "paper" ? "text-navy/75" : "text-white/80"}>
        {brand.call.minutes} min ·{" "}
        {sameZoneAsOwner
          ? brand.timeZoneLabel
          : value
            ? `your time (${zoneName(visitorTimeZone)}), ${ownerTime(value)}`
            : `your time (${zoneName(visitorTimeZone)})`}
      </p>
    </div>
  );
}
