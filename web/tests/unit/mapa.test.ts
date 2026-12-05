import { describe, expect, it } from "vitest";
import type { FieldDef } from "@/lib/admin/fields";
import { parseFormData } from "@/lib/admin/parse";
import { dentroDeMs } from "@/lib/mapa";

const ponto: FieldDef = {
  name: "coordenadas",
  label: "Ponto no mapa",
  type: "point",
  latitude: "latitude",
  longitude: "longitude",
};

function form(entries: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe("ponto da aldeia", () => {
  it("aceita cadastro sem coordenada", () => {
    const result = parseFormData([ponto], form({ latitude: "", longitude: "" }));
    expect(result.errors).toEqual({});
    expect(result.data).toMatchObject({ latitude: null, longitude: null });
  });

  it("grava um ponto em Mato Grosso do Sul", () => {
    const result = parseFormData([ponto], form({ latitude: "-20,4697", longitude: "-54.6201" }));
    expect(result.errors).toEqual({});
    expect(result.data.latitude).toBeCloseTo(-20.4697, 4);
    expect(result.data.longitude).toBeCloseTo(-54.6201, 4);
  });

  it("recusa só uma coordenada", () => {
    const result = parseFormData([ponto], form({ latitude: "-20.5", longitude: "" }));
    expect(result.errors.coordenadas).toBe("Informe a latitude e a longitude.");
  });

  it("recusa ponto fora do estado", () => {
    const result = parseFormData([ponto], form({ latitude: "51.5", longitude: "-0.09" }));
    expect(result.errors.coordenadas).toBe("Marque um ponto em Mato Grosso do Sul.");
    expect(dentroDeMs(51.5, -0.09)).toBe(false);
    expect(dentroDeMs(-20.47, -54.62)).toBe(true);
  });
});
