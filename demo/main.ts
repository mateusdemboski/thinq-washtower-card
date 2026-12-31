import "../src/thinq-washtower-card";
import type { Appearance } from "../src/types";
import { createHass, DEVICES, SCENARIOS } from "./fixtures";

const select = (id: string) => document.getElementById(id) as HTMLSelectElement;
const scenario = select("scenario");
scenario.append(...Object.keys(SCENARIOS).map((name) => new Option(name)));

function update() {
  const current = SCENARIOS[scenario.value];
  if (!current) return;
  for (const card of document.querySelectorAll("thinq-washtower-card")) {
    card.setConfig({
      type: "custom:thinq-washtower-card",
      ...DEVICES,
      appearance: select("appearance").value as Appearance,
    });
    card.hass = createHass(current, { language: select("language").value });
  }
}

document.querySelector("form")?.addEventListener("change", update);
update();
