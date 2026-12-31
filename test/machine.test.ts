import { describe, expect, it } from "vitest";
import { createHass, DEVICES, type MachineScenario } from "../demo/fixtures";
import { resolveEntities } from "../src/entities";
import { createLocalize } from "../src/localize";
import { describeMachine } from "../src/machine";
import type { MachineKind } from "../src/types";

const now = new Date("2026-06-10T12:00:00Z");

function view(kind: MachineKind, scenario: MachineScenario, language = "en") {
  const hass = createHass({ washer: scenario, dryer: scenario }, { now, language });
  const entities = resolveEntities(hass, DEVICES[kind]);
  return describeMachine(kind, entities, hass, createLocalize(language), now);
}

describe("describeMachine", () => {
  it("shows time left, progress and end time while running", () => {
    expect(view("washer", { status: "running", left: 72, total: 96 })).toMatchObject({
      phase: "washing",
      label: "Washing",
      detail: "Ends at 13:12",
      minutesLeft: 72,
      progress: 0.25,
      step: 1,
      display: "1:12",
    });
  });

  it("names the day when a cycle ends tomorrow", () => {
    expect(view("washer", { status: "reserved", delayedEnd: 19 * 60 }).detail).toBe(
      "Ends tomorrow at 07:00",
    );
  });

  it("doesn't count down while paused", () => {
    const paused = view("washer", { status: "pause", left: 40, total: 90 });
    expect(paused).toMatchObject({ phase: "paused", display: "||" });
    expect(paused.minutesLeft).toBeUndefined();
    expect(paused.detail).toBeUndefined();
  });

  it("leaves progress out when the total time is unknown", () => {
    expect(view("dryer", { status: "running", left: 10 }).progress).toBeUndefined();
  });

  it("explains errors", () => {
    expect(view("washer", { status: "error", error: "door_open_error" }).detail).toBe("Door open");
    expect(view("washer", { status: "error", error: "brand_new_error" }).detail).toBe(
      "brand new error",
    );
    expect(view("washer", { status: "error" }).detail).toBe("Check the code on the appliance");
  });

  it("tells when the last cycle finished", () => {
    expect(view("dryer", { status: "power_off", finished: 60 }).detail).toBe(
      "Last cycle finished at 11:00",
    );
  });

  it("reports connection loss with its start", () => {
    expect(view("dryer", { status: "unavailable" })).toMatchObject({
      phase: "offline",
      detail: "Since 10:10",
    });
  });

  it("falls back to a readable label for unknown states", () => {
    expect(view("dryer", { status: "new_state" })).toMatchObject({
      phase: "idle",
      label: "new state",
    });
  });

  it("asks for a device when there is none", () => {
    const hass = createHass({ washer: { status: "end" }, dryer: { status: "end" } });
    expect(describeMachine("washer", {}, hass, createLocalize("en"), now).phase).toBe(
      "unconfigured",
    );
  });

  it("speaks Portuguese", () => {
    expect(view("dryer", { status: "running", left: 30, total: 60 }, "pt-BR")).toMatchObject({
      label: "Secando",
      detail: "Termina às 12:30",
    });
  });
});
