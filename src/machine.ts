import type { HassEntity } from "home-assistant-js-websocket";
import { formatClock, formatMoment, stateDate } from "./format";
import { hasTranslation, type Localize } from "./localize";
import type { EntityRole, HomeAssistant, MachineEntities, MachineKind } from "./types";

/** What the machine is doing, as far as the drawing is concerned. */
export type Phase =
  | "off"
  | "idle"
  | "scheduled"
  | "sensing"
  | "washing"
  | "rinsing"
  | "spinning"
  | "drying"
  | "cooling"
  | "paused"
  | "done"
  | "error"
  | "offline"
  | "unconfigured";

export interface MachineView {
  phase: Phase;
  /** Status in words. */
  label: string;
  /** Extra line under the status. */
  detail?: string;
  /** Minutes left, only while a cycle runs. */
  minutesLeft?: number;
  /** Cycle progress, from 0 to 1. */
  progress?: number;
  /** Index of the current step; equal to the number of steps when the cycle is over. */
  step?: number;
  /** Text on the tower's own display. */
  display: string;
  remoteStart: boolean;
}

/** Number of steps in the bar under each machine. */
export const STEP_COUNT: Record<MachineKind, number> = { washer: 4, dryer: 3 };

const RUNNING: ReadonlySet<Phase> = new Set<Phase>([
  "sensing",
  "washing",
  "rinsing",
  "spinning",
  "drying",
  "cooling",
]);
export const isRunning = (phase: Phase): boolean => RUNNING.has(phase);

/** Every value of the integration's "Current status" sensor. */
const STATES: Record<MachineKind, Record<string, { phase: Phase; step?: number }>> = {
  washer: {
    power_off: { phase: "off" },
    initial: { phase: "idle" },
    reserved: { phase: "scheduled" },
    detecting: { phase: "sensing", step: 0 },
    dispensing: { phase: "washing", step: 1 },
    steam_softening: { phase: "washing", step: 1 },
    running: { phase: "washing", step: 1 },
    refreshing: { phase: "washing", step: 1 },
    rinsing: { phase: "rinsing", step: 2 },
    rinse_hold: { phase: "paused", step: 2 },
    spinning: { phase: "spinning", step: 3 },
    drying: { phase: "drying", step: 3 },
    cool_down: { phase: "cooling", step: 3 },
    pause: { phase: "paused" },
    end: { phase: "done", step: 4 },
    error: { phase: "error" },
  },
  dryer: {
    power_off: { phase: "off" },
    initial: { phase: "idle" },
    reserved: { phase: "scheduled" },
    detecting: { phase: "sensing", step: 0 },
    running: { phase: "drying", step: 1 },
    cooling: { phase: "cooling", step: 2 },
    wrinkle_care: { phase: "cooling", step: 2 },
    pause: { phase: "paused" },
    end: { phase: "done", step: 3 },
    error: { phase: "error" },
  },
};

const humanize = (value: string) => value.replaceAll("_", " ");
const eventType = (stateObj?: HassEntity) =>
  stateObj?.attributes["event_type"] as string | undefined;

export function describeMachine(
  kind: MachineKind,
  entities: MachineEntities,
  hass: HomeAssistant,
  localize: Localize,
  now: Date,
): MachineView {
  const get = (role: EntityRole): HassEntity | undefined => {
    const id = entities[role];
    return id ? hass.states[id] : undefined;
  };

  if (!entities.status) {
    return {
      phase: "unconfigured",
      label: localize("state.unconfigured"),
      detail: localize("hint.unconfigured"),
      display: "",
      remoteStart: false,
    };
  }

  const status = get("status");
  if (!status || status.state === "unavailable" || status.state === "unknown") {
    const since = Date.parse(status?.last_changed ?? "");
    return {
      phase: "offline",
      label: localize("state.offline"),
      detail: Number.isNaN(since)
        ? entities.status
        : formatMoment("time.since", new Date(since), now, hass, localize),
      display: "--",
      remoteStart: false,
    };
  }

  const { phase, step }: { phase: Phase; step?: number } = STATES[kind][status.state] ?? {
    phase: "idle",
  };
  const key = `state.${kind}.${status.state}`;
  const view: MachineView = {
    phase,
    step,
    label: hasTranslation(key)
      ? localize(key)
      : (hass.formatEntityState?.(status) ?? humanize(status.state)),
    display: "",
    remoteStart: get("remote_start")?.state === "on",
  };
  const end = stateDate(get("remaining"));

  if (isRunning(phase)) {
    if (!end) return view;
    const minutesLeft = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 60_000));
    const total = Number(get("total")?.state);
    return {
      ...view,
      minutesLeft,
      detail: formatMoment("time.ends", end, now, hass, localize),
      progress: total > 0 ? Math.min(1, Math.max(0.02, 1 - minutesLeft / total)) : undefined,
      display: `${Math.floor(minutesLeft / 60)}:${String(minutesLeft % 60).padStart(2, "0")}`,
    };
  }

  switch (phase) {
    case "done":
      return { ...view, detail: localize(`hint.${kind}_done`), progress: 1, display: "End" };
    case "scheduled": {
      const at = stateDate(get("delayed_end")) ?? end;
      return at
        ? {
            ...view,
            detail: formatMoment("time.ends", at, now, hass, localize),
            display: formatClock(at, hass).replace(/\s?[ap]\.?m\.?$/i, ""),
          }
        : { ...view, display: "--" };
    }
    case "error":
      return {
        ...view,
        detail: describeError(get("error"), hass, localize),
        progress: 1,
        display: "Err",
      };
    case "off": {
      const notification = get("notification");
      const finished = eventType(notification)?.endsWith("_is_complete")
        ? stateDate(notification)
        : undefined;
      return finished
        ? { ...view, detail: formatMoment("time.finished", finished, now, hass, localize) }
        : view;
    }
    case "paused":
      // The end time is stale while paused: Home Assistant keeps the last one it was given.
      return { ...view, display: "||" };
    default:
      return view;
  }
}

function describeError(
  stateObj: HassEntity | undefined,
  hass: HomeAssistant,
  localize: Localize,
): string {
  const code = eventType(stateObj);
  if (!stateObj || !code) return localize("hint.error");
  const key = `error.${code}`;
  if (hasTranslation(key)) return localize(key);
  return hass.formatEntityAttributeValue?.(stateObj, "event_type") ?? humanize(code);
}
