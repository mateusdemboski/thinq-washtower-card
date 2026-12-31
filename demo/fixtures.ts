import type { HassEntity } from "home-assistant-js-websocket";
import type { HomeAssistant, MachineKind } from "../src/types";

export interface MachineScenario {
  status: string;
  /** Minutes until the cycle ends. */
  left?: number;
  total?: number;
  /** Minutes until the scheduled end. */
  delayedEnd?: number;
  /** Minutes since the last cycle finished. */
  finished?: number;
  error?: string;
  remoteStart?: boolean;
}
export type Scenario = Record<MachineKind, MachineScenario>;

export const SCENARIOS: Record<string, Scenario> = {
  "Washing and drying": {
    washer: { status: "running", left: 72, total: 98, remoteStart: true },
    dryer: { status: "running", left: 38, total: 120 },
  },
  Rinsing: {
    washer: { status: "rinsing", left: 31, total: 98 },
    dryer: { status: "power_off" },
  },
  Spinning: {
    washer: { status: "spinning", left: 9, total: 98 },
    dryer: { status: "detecting", left: 118, total: 120 },
  },
  Done: { washer: { status: "end" }, dryer: { status: "end" } },
  Scheduled: {
    washer: { status: "reserved", delayedEnd: 400, remoteStart: true },
    dryer: { status: "initial" },
  },
  Paused: {
    washer: { status: "pause", left: 40, total: 98 },
    dryer: { status: "cooling", left: 6, total: 120 },
  },
  Error: {
    washer: { status: "error", error: "water_supply_error" },
    dryer: { status: "power_off", finished: 200 },
  },
  Offline: { washer: { status: "unavailable" }, dryer: { status: "unavailable" } },
};

export const DEVICES = { washer: "device-washer", dryer: "device-dryer" };

/** A `hass` object shaped like the one the LG ThinQ integration produces. */
export function createHass(
  scenario: Scenario,
  { now = new Date(), language = "en" }: { now?: Date; language?: string } = {},
): HomeAssistant {
  const at = (minutes?: number) =>
    minutes === undefined ? "unknown" : new Date(now.getTime() + minutes * 60_000).toISOString();
  const states: Record<string, HassEntity> = {};
  const entities: HomeAssistant["entities"] = {};

  for (const kind of ["washer", "dryer"] as const) {
    const machine = scenario[kind];
    const offline = machine.status === "unavailable";
    const add = (domain: string, key: string, state: string, attributes = {}) => {
      const entity_id = `${domain}.my_${kind}_${key}`;
      const timestamp = at(-110);
      entities[entity_id] = {
        entity_id,
        device_id: DEVICES[kind],
        platform: "lg_thinq",
        translation_key: key,
      };
      states[entity_id] = {
        entity_id,
        state: offline ? "unavailable" : state,
        attributes,
        last_changed: timestamp,
        last_updated: timestamp,
        context: { id: "", user_id: null, parent_id: null },
      };
    };
    const { finished, error } = machine;
    const complete = kind === "washer" ? "washing_is_complete" : "drying_is_complete";
    add("sensor", "current_state", machine.status);
    add("sensor", "remain", at(machine.left));
    add("sensor", "total", String(machine.total ?? "unknown"));
    add("sensor", "relative_to_stop_wm", at(machine.delayedEnd));
    add("binary_sensor", "remote_control_enabled", machine.remoteStart ? "on" : "off");
    add(
      "event",
      "notification",
      at(finished === undefined ? undefined : -finished),
      finished === undefined ? {} : { event_type: complete },
    );
    add("event", "error", at(error ? -3 : undefined), error ? { event_type: error } : {});
  }

  return {
    states,
    entities,
    devices: {
      [DEVICES.washer]: { id: DEVICES.washer, model: "MODEL (DEVICE_WASHTOWER_WASHER)" },
      [DEVICES.dryer]: { id: DEVICES.dryer, model: "MODEL (DEVICE_WASHTOWER_DRYER)" },
    },
    config: { time_zone: "UTC" },
    language,
    locale: { language, time_format: "24", time_zone: "server" },
  };
}
