import { brand } from "./brand.config";

/** Offset (ms) of `timeZone` from UTC at the given instant. */
function tzOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value ?? 0);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - instant.getTime();
}

/** Converts a wall-clock time in `timeZone` to a UTC Date. */
export function zonedTime(year: number, month: number, day: number, hour: number, minute: number, timeZone: string): Date {
  const guess = Date.UTC(year, month - 1, day, hour, minute);
  const first = guess - tzOffsetMs(new Date(guess), timeZone);
  // second pass handles DST edges
  return new Date(guess - tzOffsetMs(new Date(first), timeZone));
}

/** Calendar date (y, m, d, weekday 0–6) of an instant in `timeZone`. */
export function zonedDate(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    weekday: "short",
  }).formatToParts(instant);
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? "";
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: weekdays.indexOf(get("weekday")),
  };
}

export type SlotDay = { key: string; date: Date; slots: Date[] };

/** Bookable days (starting tomorrow) and their call start times. */
export function upcomingSlotDays(now = new Date()): SlotDay[] {
  const { timeZone, call } = brand;
  const days: SlotDay[] = [];
  let cursor = new Date(now.getTime() + 24 * 3600 * 1000);
  let guard = 0;
  while (days.length < call.daysAhead && guard < 40) {
    guard++;
    const d = zonedDate(cursor, timeZone);
    if ((call.weekdays as readonly number[]).includes(d.weekday)) {
      const slots = call.times.map(t => {
        const [h, m] = t.split(":").map(Number);
        return zonedTime(d.year, d.month, d.day, h, m, timeZone);
      });
      days.push({ key: `${d.year}-${d.month}-${d.day}`, date: slots[0], slots });
    }
    cursor = new Date(cursor.getTime() + 24 * 3600 * 1000);
  }
  return days;
}

/** True when `iso` is one of the offered start times (any day in the window). */
export function isOfferedSlot(instant: Date, now = new Date()): boolean {
  const t = instant.getTime();
  return upcomingSlotDays(now).some(day => day.slots.some(s => s.getTime() === t));
}

export function formatDay(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat(brand.locale, { weekday: "short", day: "numeric", month: "short", timeZone }).format(date);
}

export function formatTime(date: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat(brand.locale, { hour: "numeric", minute: "2-digit", timeZone }).format(date);
}

export function formatSlot(date: Date, timeZone?: string): string {
  return `${formatDay(date, timeZone)} · ${formatTime(date, timeZone)}`;
}
