import { MUNICIPALITY, SOURCES } from "../config.js";
import { fetchJson, postJson } from "../http.js";
import { statisticValue } from "../statistic-value.js";

const restrictedMunicipalityThreshold = /(?:>|≥|>=)\s*(?:10[. ]?000|40[. ]?000|100[. ]?000)|municipios?\s+(?:de|con)\s+m[aá]s\s+de\s+(?:10[. ]?000|40[. ]?000|100[. ]?000)/i;

export async function fetchEustatMunicipalCatalogue(fetcher = fetchJson) {
  const catalog = await fetcher(SOURCES.eustat.url);
  const entries = Array.isArray(catalog) ? catalog : catalog?.children;
  if (!Array.isArray(entries)) throw new Error("El catálogo de Eustat no tiene el formato esperado");

  const municipalityTables = entries.filter((entry) => /municip|udal/i.test(entry?.text ?? entry?.id ?? ""));
  return {
    totalCatalogEntries: entries.length,
    municipalityTables: municipalityTables.map((entry) => ({
      id: String(entry.id ?? ""),
      title: String(entry.text ?? ""),
      updated: entry.updated ?? null,
      appearsApplicableToGorliz: !restrictedMunicipalityThreshold.test(entry.text ?? ""),
    })),
    municipalityCode: MUNICIPALITY.eustatMunicipalityCode,
  };
}

export async function fetchEustatGorlizBirths(getJson = fetchJson, sendJson = postJson) {
  return fetchMunicipalBirths(MUNICIPALITY.eustatMunicipalityCode, MUNICIPALITY.name, getJson, sendJson);
}

export async function fetchMunicipalBirths(code, name, getJson = fetchJson, sendJson = postJson) {
  const tableId = "PX_010302_cmnp_enac51.px";
  const tableUrl = `${SOURCES.eustat.url}/${tableId}`;
  const metadata = await getJson(tableUrl);
  const variables = metadata?.variables;
  if (!Array.isArray(variables)) throw new Error("Eustat no devolvió metadatos de la tabla de nacimientos");

  const municipality = variables.find((variable) => /municipio|udal/i.test(variable.code));
  const birthOrder = variables.find((variable) => /orden de nacimiento/i.test(variable.code));
  const maternalBirthPeriod = variables.find((variable) => /quinquenio de nacimiento de la madre/i.test(variable.code));
  const period = variables.find((variable) => /^periodo$/i.test(variable.code));
  if (!municipality || !birthOrder || !maternalBirthPeriod || !period) {
    throw new Error("La estructura de la tabla de nacimientos de Eustat ha cambiado");
  }

  if (!municipality.values.includes(code)) {
    throw new Error(`No se encontró ${name} en la dimensión municipal de Eustat`);
  }
  const totalBirthOrder = birthOrder.values[birthOrder.valueTexts.findIndex((value) => /^total$/i.test(value))];
  const totalMaternalPeriod = maternalBirthPeriod.values[maternalBirthPeriod.valueTexts.findIndex((value) => /^total$/i.test(value))];
  if (!totalBirthOrder || !totalMaternalPeriod) throw new Error("No se encontraron categorías total en la tabla de Eustat");

  const data = await sendJson(tableUrl, {
    query: [
      { code: municipality.code, selection: { filter: "item", values: [code] } },
      { code: birthOrder.code, selection: { filter: "item", values: [totalBirthOrder] } },
      { code: maternalBirthPeriod.code, selection: { filter: "item", values: [totalMaternalPeriod] } },
      { code: period.code, selection: { filter: "all", values: ["*"] } },
    ],
    response: { format: "json" },
  });

  const periodIndex = data.columns?.findIndex((column) => column.code === period.code) ?? -1;
  const hasValueColumn = data.columns?.some((column) => column.type === "c") ?? false;
  if (!Array.isArray(data.data) || periodIndex < 0 || !hasValueColumn) {
    throw new Error("Eustat devolvió un resultado con estructura inesperada");
  }
  return {
    tableId,
    title: data.metadata?.[0]?.label ?? metadata.title ?? "Nacimientos vivos de madre residente",
    municipality: name,
    source: data.metadata?.[0]?.source ?? "Eustat",
    observations: data.data.map((row) => ({
      period: row.key[periodIndex],
      value: statisticValue(row.values[0]),
    })).filter((row) => Number.isFinite(row.value)),
  };
}
