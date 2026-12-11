import { mkdir, writeFile } from "node:fs/promises";
import { SOURCES, MUNICIPALITY } from "../src/config.js";
import { fetchGorlizPopulation } from "../src/connectors/ine.js";
import { fetchEustatMunicipalCatalogue, fetchEustatGorlizBirths } from "../src/connectors/eustat.js";
import { fetchGorlizIndicators } from "../src/connectors/udalmap.js";

async function check(name, run) {
  const startedAt = new Date().toISOString();
  try {
    return { source: name, startedAt, status: "ok", result: await run() };
  } catch (error) {
    return { source: name, startedAt, status: "error", error: error instanceof Error ? error.message : String(error) };
  }
}

const [ine, eustat, udalmap] = await Promise.all([
  check("ine", async () => {
    const series = await fetchGorlizPopulation();
    return {
      municipality: MUNICIPALITY.name,
      seriesCount: series.length,
      series: series.map(({ id, name, observations }) => ({ id, name, observationCount: observations.length, latest: observations.at(-1) ?? null })),
      dataVerified: series.length > 0,
    };
  }),
  check("eustat", async () => {
    const result = await fetchEustatMunicipalCatalogue();
    const births = await fetchEustatGorlizBirths();
    return {
      catalogueEntryCount: result.totalCatalogEntries,
      municipalityTableCount: result.municipalityTables.length,
      potentiallyApplicableCount: result.municipalityTables.filter((table) => table.appearsApplicableToGorliz).length,
      sample: result.municipalityTables.slice(0, 25),
      verifiedTable: births.tableId,
      verifiedTableTitle: births.title,
      verifiedSource: births.source,
      verifiedObservationCount: births.observations.length,
      verifiedLatestPeriod: births.observations.at(-1) ?? null,
      dataVerified: births.observations.length > 0,
      note: "La tabla de nacimientos es una primera verificación directa; cada indicador adicional requiere validar sus dimensiones y cobertura municipal.",
    };
  }),
  check("udalmap", async () => {
    const result = await fetchGorlizIndicators();
    return {
      municipalityId: result.municipalityId,
      municipalityName: result.municipalityName,
      indicatorCount: result.indicators.length,
      indicatorsWithObservations: result.indicators.filter((indicator) => indicator.observations.length > 0).length,
      sample: result.indicators.slice(0, 10).map(({ id, name, observations }) => ({ id, name, observationCount: observations.length, latest: observations.at(-1) ?? null })),
      dataVerified: result.municipalityName.toLocaleLowerCase("es") === MUNICIPALITY.name.toLocaleLowerCase("es") && result.indicators.length > 0,
    };
  }),
]);

const report = {
  project: "UdalIA",
  generatedAt: new Date().toISOString(),
  municipality: MUNICIPALITY,
  sources: { ine: SOURCES.ine, eustat: SOURCES.eustat, udalmap: SOURCES.udalmap },
  checks: [ine, eustat, udalmap],
};

await mkdir(new URL("../reports/", import.meta.url), { recursive: true });
await writeFile(new URL("../reports/source-validation.json", import.meta.url), `${JSON.stringify(report, null, 2)}\n`, "utf8");
console.log(JSON.stringify(report, null, 2));
