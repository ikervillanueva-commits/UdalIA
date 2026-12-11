import test from "node:test";
import assert from "node:assert/strict";
import { fetchGorlizPopulation } from "./ine.js";
import { fetchEustatMunicipalCatalogue, fetchEustatGorlizBirths } from "./eustat.js";
import { fetchGorlizIndicators } from "./udalmap.js";

test("INE: filtra las series de Gorliz y normaliza observaciones", async () => {
  const result = await fetchGorlizPopulation(async () => [
    { COD: "DPOP22651", Nombre: "Población de Gorliz", Data: [{ Anyo: 2025, Valor: 6034, Secreto: false }] },
    { COD: "OTHER", Nombre: "Población de Bilbao", Data: [] },
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].id, "DPOP22651");
  assert.deepEqual(result[0].observations[0], { year: 2025, value: 6034, isConfidential: false });
});

test("Eustat: separa tablas municipales sin restricción explícita de población", async () => {
  const result = await fetchEustatMunicipalCatalogue(async () => [
    { id: "A", text: "Población por municipio" },
    { id: "B", text: "Población por municipio (> 40.000 habitantes)" },
    { id: "C", text: "Indicador provincial" },
  ]);
  assert.equal(result.totalCatalogEntries, 3);
  assert.equal(result.municipalityTables.length, 2);
  assert.deepEqual(result.municipalityTables.map((row) => row.appearsApplicableToGorliz), [true, false]);
});

test("Eustat: selecciona Gorliz y totales en una tabla PxWeb", async () => {
  let submitted;
  const result = await fetchEustatGorlizBirths(
    async () => ({ variables: [
      { code: "municipio", values: ["48043"], valueTexts: ["Gorliz"] },
      { code: "orden de nacimiento", values: ["10"], valueTexts: ["Total"] },
      { code: "quinquenio de nacimiento de la madre", values: ["100"], valueTexts: ["Total"] },
      { code: "periodo", values: ["20212025"], valueTexts: ["2021-2025"] },
    ] }),
    async (_url, body) => {
      submitted = body;
      return {
        columns: [{ code: "periodo", type: "t" }, { code: "nacimientos", type: "c" }],
        data: [{ key: ["20212025"], values: ["118"] }],
        metadata: [{ label: "Nacimientos Gorliz", source: "Eustat" }],
      };
    },
  );
  assert.equal(submitted.query[0].selection.values[0], "48043");
  assert.deepEqual(result.observations[0], { period: "20212025", value: 118 });
});

test("Udalmap: normaliza indicadores y observaciones de Gorliz", async () => {
  const result = await fetchGorlizIndicators(async () => ({
    municipalityId: "48043",
    name: "Gorliz",
    indicators: [{ id: "9", name: "Población", years: [{ 2022: 100 }, { 2023: 105 }] }],
  }));
  assert.equal(result.municipalityName, "Gorliz");
  assert.deepEqual(result.indicators[0].observations.at(-1), { year: 2023, value: 105 });
});

test("Udalmap: falla claramente si la respuesta no incluye indicadores", async () => {
  await assert.rejects(() => fetchGorlizIndicators(async () => ({ municipalityId: "48043" })), {
    message: "Udalmap no devolvió el catálogo municipal esperado",
  });
});
