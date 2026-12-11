import { SOURCES } from "../config.js";
import { fetchJson, postJson } from "../http.js";
import { statisticValue } from "../statistic-value.js";

const tables = [
  { id: "PX_122404_cemv_viv01a.px", category: "tipo de vivienda", indicators: [
    ["10", "Total", "Viviendas totales", "viviendas"],
    ["30", "--Vivienda principal", "Viviendas principales", "viviendas"],
    ["40", "--Resto", "Viviendas familiares no principales", "viviendas"],
  ] },
  { id: "PX_122404_cemv_viv03b.px", category: "características estructurales", indicators: [
    ["120", "Antigüedad media", "Antigüedad media de las viviendas familiares", "años"],
    ["130", "Superficie útil media", "Superficie útil media de las viviendas familiares (m²)", "m²"],
    ["220", "Con ascensor", "Viviendas familiares con ascensor", "viviendas"],
    ["230", "Sin ascensor", "Viviendas familiares sin ascensor", "viviendas"],
  ] },
  { id: "PX_122404_cemv_viv04a.px", category: "instalaciones y servicios (%)", indicators: [
    ["30", "Calefacción", "Viviendas principales con calefacción (%)", "%"],
  ] },
  { id: "PX_122404_cemv_viv08a.px", category: "número de residentes", indicators: [
    ["110", "1 persona", "Viviendas principales con una sola persona", "viviendas"],
    ["160", "Número medio de residentes", "Número medio de residentes por vivienda principal", "personas"],
  ] },
  { id: "PX_122404_cemv_viv09a.px", category: "régimen de tenencia", indicators: [
    ["110", "En propiedad", "Viviendas en propiedad", "viviendas"],
    ["120", "En alquiler", "Viviendas en régimen de alquiler", "viviendas"],
    ["130", "Otra forma", "Viviendas con otra forma de tenencia", "viviendas"],
  ] },
];

export async function fetchEustatHousing(codes) {
  const geo = "ámbitos territoriales";
  const time = "periodo";
  const select = (code, values) => ({ code, selection: { filter: "item", values } });
  const results = await Promise.all(tables.map(async (table) => {
    const url = `${SOURCES.eustat.url}/${table.id}`;
    const metadata = await fetchJson(url);
    const geography = metadata.variables?.find(({ code }) => code === geo);
    const categories = metadata.variables?.find(({ code }) => code === table.category);
    const periods = metadata.variables?.find(({ code }) => code === time)?.values;
    if (!periods?.length || codes.some((code) => !geography?.values.includes(code)) ||
        table.indicators.some(([code, label]) =>
          categories?.valueTexts[categories.values.indexOf(code)] !== label)) {
      throw new Error(`Han cambiado las dimensiones de vivienda de Eustat: ${table.id}`);
    }

    const response = await postJson(url, {
      query: [select(geo, codes), select(table.category, table.indicators.map(([code]) => code)), select(time, periods)],
      response: { format: "json" },
    });
    const dimensions = response.columns?.filter(({ type }) => type !== "c").map(({ code }) => code) ?? [];
    const [municipalityIndex, categoryIndex, periodIndex] = [geo, table.category, time]
      .map((dimension) => dimensions.indexOf(dimension));
    if (!Array.isArray(response.data) || [municipalityIndex, categoryIndex, periodIndex].includes(-1)) {
      throw new Error(`Respuesta de vivienda de Eustat inesperada: ${table.id}`);
    }

    return table.indicators.map(([code, , name, unit]) => {
      const byMunicipality = new Map(codes.map((municipality) => [municipality, []]));
      for (const { key, values } of response.data) {
        const value = statisticValue(values[0]);
        if (key[categoryIndex] === code && Number.isFinite(value)) {
          byMunicipality.get(key[municipalityIndex])?.push({ period: key[periodIndex], value });
        }
      }
      return {
        id: `eustat:${table.id}:${code}`, source: "Eustat", sourceId: table.id, name, unit,
        retrievalUrl: url,
        referenceUrl: "https://es.eustat.eus/estadisticas/tema_443/opt_3/tipo_4/ti_parque-de-viviendas/temas.html",
        byMunicipality,
      };
    });
  }));
  return results.flat();
}
