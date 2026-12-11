import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { MUNICIPALITY, NEARBY_MUNICIPALITIES, SOURCES } from "../src/config.js";
import { fetchGorlizPopulation, fetchMunicipalPopulation } from "../src/connectors/ine.js";
import { fetchEustatGorlizBirths, fetchMunicipalBirths } from "../src/connectors/eustat.js";
import { fetchEustatHousing } from "../src/connectors/eustat-housing.js";
import { fetchGorlizIndicators, fetchMunicipalIndicators } from "../src/connectors/udalmap.js";
import { fetchJson } from "../src/http.js";
import housingReference from "../src/catalog/housing-reference.json" with { type: "json" };
import housingMarket from "../src/catalog/housing-market.json" with { type: "json" };

const ineTable = fetchJson(SOURCES.ine.url);
const birthsMetadata = fetchJson(`${SOURCES.eustat.url}/PX_010302_cmnp_enac51.px`);
const getIneTable = () => ineTable;
const getBirthsMetadata = () => birthsMetadata;
const [ine, births, udalmap, nearby, housing] = await Promise.all([
  fetchGorlizPopulation(getIneTable),
  fetchEustatGorlizBirths(getBirthsMetadata),
  fetchGorlizIndicators(),
  Promise.all(NEARBY_MUNICIPALITIES.map(async (municipality) => {
    const { code, name } = municipality;
    const [population, localBirths, indicators] = await Promise.all([
      fetchMunicipalPopulation(name, getIneTable),
      fetchMunicipalBirths(code, name, getBirthsMetadata),
      fetchMunicipalIndicators(code),
    ]);
    if (population.length !== 3 || indicators.municipalityId !== code ||
        !indicators.indicators.length) {
      throw new Error(`Las fuentes no devolvieron los conjuntos esperados para ${name}`);
    }
    return { municipality, population, localBirths, indicators };
  })),
  fetchEustatHousing([MUNICIPALITY.eustatMunicipalityCode, ...NEARBY_MUNICIPALITIES.map(({ code }) => code)]),
]);

if (ine.length !== 3 || !births.observations.length ||
    udalmap.municipalityId !== MUNICIPALITY.ineCode || !udalmap.indicators.length) {
  throw new Error("Las fuentes no devolvieron los conjuntos esperados para Gorliz");
}

const items = [
  ...ine.map((series) => ({
    id: `ine:${series.id}`,
    source: "INE",
    sourceId: series.id,
    name: series.name.trim(),
    unit: series.unit,
    municipality: MUNICIPALITY.name,
    referenceUrl: SOURCES.ine.referenceUrl,
    retrievalUrl: SOURCES.ine.url,
  })),
  {
    id: `eustat:${births.tableId}`,
    source: "Eustat",
    sourceId: births.tableId,
    name: births.title,
    unit: "nacimientos",
    municipality: MUNICIPALITY.name,
    referenceUrl: SOURCES.eustat.referenceUrl,
    retrievalUrl: `${SOURCES.eustat.url}/${births.tableId}`,
  },
  ...udalmap.indicators.map((indicator) => ({
    id: `udalmap:${indicator.id}`,
    source: "Udalmap",
    sourceId: indicator.id,
    name: indicator.name.replaceAll("&#x2030;", "‰"),
    unit: null,
    municipality: MUNICIPALITY.name,
    referenceUrl: SOURCES.udalmap.referenceUrl,
    retrievalUrl: `https://api.euskadi.eus/udalmap/indicators/${indicator.id}/municipalities/${MUNICIPALITY.ineCode}?lang=SPANISH`,
  })),
];

const series = new Map([
  ...ine.map(({ id, observations }) => [
    `ine:${id}`, observations.filter((point) => !point.isConfidential),
  ]),
  [`eustat:${births.tableId}`, births.observations],
  ...udalmap.indicators.map(({ id, observations }) => [`udalmap:${id}`, observations]),
]);

const housingById = new Map(housing.map(({ id, byMunicipality }) => [id, byMunicipality]));
for (const { byMunicipality, ...metadata } of housing) {
  const observations = byMunicipality.get(MUNICIPALITY.eustatMunicipalityCode);
  if (!observations?.length) throw new Error(`Faltan datos de Gorliz para ${metadata.id}`);
  items.push({ ...metadata, municipality: MUNICIPALITY.name });
  series.set(metadata.id, observations);
}
for (const { byMunicipality, ...metadata } of [...housingReference, ...housingMarket]) {
  const observationsByCode = new Map(Object.entries(byMunicipality));
  housingById.set(metadata.id, observationsByCode);
  items.push({ ...metadata, municipality: MUNICIPALITY.name });
  series.set(metadata.id, observationsByCode.get(MUNICIPALITY.ineCode));
}

function normalizeObservations(observations) {
  return observations.map(({ year, period, value }) => ({
    period: period && /^\d{8}$/.test(period)
      ? `${period.slice(0, 4)}-${period.slice(4)}`
      : String(period ?? year),
    value,
  })).sort((a, b) => a.period.localeCompare(b.period));
}

const nearbySeries = nearby.map(({ municipality, population, localBirths, indicators }) => {
  const values = new Map([
    ...population.map((entry) => [
      `ine:${entry.name.split(".")[1].trim()}`,
      entry.observations.filter((point) => !point.isConfidential),
    ]),
    [`eustat:${localBirths.tableId}`, localBirths.observations],
    ...indicators.indicators.map(({ id, observations }) => [`udalmap:${id}`, observations]),
  ]);
  return { municipality, values };
});

const catalogItems = items.map((item) => {
  const observations = normalizeObservations(series.get(item.id));
  const comparisonKey = item.id.startsWith("ine:DPOP")
    ? `ine:${item.name.split(".")[1].trim()}`
    : item.id;
  return {
    ...item,
    verified: observations.length > 0,
    observationCount: observations.length,
    latestPeriod: observations.at(-1)?.period ?? null,
    observations,
    comparisons: nearbySeries.map(({ municipality, values }) => ({
      ...municipality,
      observations: normalizeObservations(
        housingById.get(item.id)?.get(municipality.code) ?? values.get(comparisonKey) ?? [],
      ),
    })),
  };
});

const catalog = {
  schemaVersion: 3,
  generatedAt: new Date().toISOString(),
  municipality: MUNICIPALITY,
  sourceCount: new Set(items.map((item) => item.source)).size,
  indicatorCount: items.length,
  verifiedIndicatorCount: catalogItems.filter((item) => item.verified).length,
  items: catalogItems,
};

await mkdir(new URL("../src/catalog/", import.meta.url), { recursive: true });
const target = new URL("../src/catalog/initial-indicators.json", import.meta.url);
const temporary = new URL(`./.catalog-${randomUUID()}.tmp`, target);
try {
  await writeFile(temporary, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
  await rename(temporary, target);
} finally {
  await rm(temporary, { force: true });
}
console.log(`Catálogo actualizado: ${catalog.indicatorCount} indicadores (${catalog.verifiedIndicatorCount} con observaciones), ${catalog.sourceCount} fuentes.`);
