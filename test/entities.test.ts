import { describe, expect, it } from "vitest";
import { createHass, DEVICES, SCENARIOS, type Scenario } from "../demo/fixtures";
import { findTower, resolveEntities, suggestCard } from "../src/entities";

const hass = createHass(SCENARIOS["Done"] as Scenario);

describe("resolveEntities", () => {
  it("finds every entity through the device", () => {
    expect(resolveEntities(hass, DEVICES.washer)).toEqual({
      status: "sensor.my_washer_current_state",
      remaining: "sensor.my_washer_remain",
      total: "sensor.my_washer_total",
      delayed_end: "sensor.my_washer_relative_to_stop_wm",
      remote_start: "binary_sensor.my_washer_remote_control_enabled",
      notification: "event.my_washer_notification",
      error: "event.my_washer_error",
    });
  });

  it("lets overrides win", () => {
    const entities = resolveEntities(hass, DEVICES.dryer, { status: "sensor.other" });
    expect(entities.status).toBe("sensor.other");
    expect(entities.remaining).toBe("sensor.my_dryer_remain");
  });

  it("returns nothing without a device", () => {
    expect(resolveEntities(hass, undefined)).toEqual({});
  });
});

describe("findTower", () => {
  it("recognises both halves by model", () => {
    expect(findTower(hass)).toEqual(DEVICES);
  });
});

describe("suggestCard", () => {
  it("suggests the card for a status sensor", () => {
    expect(suggestCard(hass, "sensor.my_dryer_current_state")?.config).toEqual({
      type: "custom:thinq-washtower-card",
      ...DEVICES,
    });
  });

  it.each(["sensor.my_dryer_total", "light.kitchen"])("stays quiet for %s", (id) => {
    expect(suggestCard(hass, id)).toBeNull();
  });
});
