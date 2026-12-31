import { describe, expect, it } from "vitest";
import { createLocalize } from "../src/localize";
import en from "../src/localize/en.json";
import ptBR from "../src/localize/pt-BR.json";

describe("localize", () => {
  it("has the same keys and placeholders in every language", () => {
    expect(Object.keys(ptBR)).toEqual(Object.keys(en));
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(ptBR[key]), key).toEqual(placeholders(en[key]));
    }
  });

  it("falls back to the base language, then to English", () => {
    expect(createLocalize("pt")("machine.washer")).toBe("Lavadora");
    expect(createLocalize("xx")("machine.washer")).toBe("Washer");
  });
});
