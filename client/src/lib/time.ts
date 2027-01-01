import { brand } from "@shared/brand.config";
import { formatDay, formatSlot, formatTime } from "@shared/slots";

export const visitorTimeZone = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || brand.timeZone;
  } catch {
    return brand.timeZone;
  }
})();

export const sameZoneAsOwner = visitorTimeZone === brand.timeZone;

/** "Tue, Nov 25 · 2:00 PM" in the visitor's own time zone. */
export const localSlot = (d: Date) => formatSlot(d);
export const localTime = (d: Date) => formatTime(d);
export const localDay = (d: Date) => formatDay(d);

/** e.g. "2:00 PM <brand.timeZoneLabel>" */
export const ownerTime = (d: Date) => `${formatTime(d, brand.timeZone)} ${brand.timeZoneLabel}`;
export const ownerSlot = (d: Date) => `${formatSlot(d, brand.timeZone)} ${brand.timeZoneLabel}`;

export function longDate(d: Date) {
  return new Intl.DateTimeFormat(brand.locale, { weekday: "long", month: "long", day: "numeric" }).format(d);
}

export function zoneName(tz: string) {
  return tz.split("/").pop()?.replace(/_/g, " ") ?? tz;
}
