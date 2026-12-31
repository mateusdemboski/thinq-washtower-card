import type { HassEntity } from "home-assistant-js-websocket";
import type { Localize } from "./localize";
import type { HomeAssistant } from "./types";

const DAY_MS = 86_400_000;

export function language(hass?: HomeAssistant): string {
  return hass?.locale?.language ?? hass?.language ?? "en";
}

/** Time zone and clock format chosen in the user's profile. */
function timeOptions(hass: HomeAssistant): Intl.DateTimeFormatOptions {
  const { time_format, time_zone } = hass.locale ?? {};
  return {
    timeZone: time_zone === "server" ? hass.config.time_zone : undefined,
    hourCycle: time_format === "12" ? "h12" : time_format === "24" ? "h23" : undefined,
  };
}

export function formatClock(date: Date, hass: HomeAssistant): string {
  return new Intl.DateTimeFormat(language(hass), {
    hour: "2-digit",
    minute: "2-digit",
    ...timeOptions(hass),
  }).format(date);
}

/** Whole calendar days between two moments, in the user's time zone. */
function dayOffset(date: Date, now: Date, hass: HomeAssistant): number {
  const { timeZone } = timeOptions(hass);
  const midnight = (d: Date) =>
    Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone }).format(d));
  return Math.round((midnight(date) - midnight(now)) / DAY_MS);
}

/** "Ends at 12:31", or "Ends tomorrow at 07:10" when the moment isn't today. */
export function formatMoment(
  key: "time.ends" | "time.finished" | "time.since",
  date: Date,
  now: Date,
  hass: HomeAssistant,
  localize: Localize,
): string {
  const time = formatClock(date, hass);
  const days = dayOffset(date, now, hass);
  if (days === 0) return localize(key, { time });
  const day =
    Math.abs(days) === 1
      ? new Intl.RelativeTimeFormat(language(hass), { numeric: "auto" }).format(days, "day")
      : new Intl.DateTimeFormat(language(hass), {
          day: "numeric",
          month: "short",
          timeZone: timeOptions(hass).timeZone,
        }).format(date);
  return localize(`${key}_day`, { day, time });
}

/** The state as a date, or undefined for `unknown`, `unavailable` and missing entities. */
export function stateDate(stateObj?: HassEntity): Date | undefined {
  const time = Date.parse(stateObj?.state ?? "");
  return Number.isNaN(time) ? undefined : new Date(time);
}
