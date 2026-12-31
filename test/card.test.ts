import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHass, DEVICES, SCENARIOS, type Scenario } from "../demo/fixtures";
import { ThinqWashtowerCard } from "../src/thinq-washtower-card";

const hassFor = (name: string) => createHass(SCENARIOS[name] as Scenario);
const type = "custom:thinq-washtower-card";

describe("thinq-washtower-card", () => {
  let card: ThinqWashtowerCard;

  beforeEach(async () => {
    card = document.createElement("thinq-washtower-card");
    card.setConfig({ type, ...DEVICES, brand: "Laundry" });
    card.hass = hassFor("Washing and drying");
    document.body.append(card);
    await card.updateComplete;
  });

  afterEach(() => card.remove());

  const query = (selector: string) => card.shadowRoot?.querySelector<HTMLElement>(selector);

  it("renders both machines", () => {
    expect(query("button.washer")?.dataset["phase"]).toBe("washing");
    expect(query("button.dryer")?.dataset["phase"]).toBe("drying");
    expect(query(".brand")?.textContent).toBe("Laundry");
  });

  it("follows state changes", async () => {
    card.hass = hassFor("Error");
    await card.updateComplete;
    expect(query("button.washer")?.textContent).toContain("No water coming in");
  });

  it("ignores changes in unrelated entities", async () => {
    const render = vi.spyOn(card as unknown as { render: () => unknown }, "render");
    const { hass } = card;
    if (!hass) throw new Error("hass is missing");
    card.hass = { ...hass, states: { ...hass.states } };
    await card.updateComplete;
    expect(render).not.toHaveBeenCalled();
  });

  it("opens more info on click", () => {
    const listener = vi.fn();
    card.addEventListener("hass-more-info", listener);
    query("button.dryer")?.click();
    expect((listener.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
      entityId: "sensor.my_dryer_current_state",
    });
  });

  it("rejects invalid configuration", () => {
    expect(() => card.setConfig({ type, appearance: "neon" as "dark" })).toThrow("appearance");
    expect(() => card.setConfig({ type, washer: 3 as unknown as string })).toThrow("washer");
  });

  it("registers itself and offers a visual editor", () => {
    expect(window.customCards?.some((entry) => entry["type"] === "thinq-washtower-card")).toBe(
      true,
    );
    const names = ThinqWashtowerCard.getConfigForm().schema.map((field) => field.name);
    expect(names).toEqual(["washer", "dryer", "appearance", "brand"]);
  });
});
