import { MUNICIPALITY, SOURCES } from "../config.js";
import { fetchJson } from "../http.js";
import { statisticValue } from "../statistic-value.js";

export async function fetchGorlizPopulation(fetcher = fetchJson) {
  return fetchPopulation((name) => new RegExp(`\\b${MUNICIPALITY.name}\\b`, "i").test(name), fetcher);
}

export async function fetchMunicipalPopulation(name, fetcher = fetchJson) {
  return fetchPopulation((title) => title.split(".")[0].trim() === name, fetcher);
}

async function fetchPopulation(matches, fetcher) {
  const rows = await fetcher(SOURCES.ine.url);
  if (!Array.isArray(rows)) throw new Error("La API del INE no devolvió una lista de series");

  const series = rows.filter((item) => matches(item?.Nombre ?? ""));

  return series.map((item) => ({
    id: String(item.COD ?? item.Id ?? ""),
    name: String(item.Nombre ?? ""),
    unit: item.Unidad ?? null,
    observations: (Array.isArray(item.Data) ? item.Data : []).map((point) => ({
      year: Number(point.Anyo),
      value: statisticValue(point.Valor),
      isConfidential: point.Secreto === true,
    })).filter((point) => Number.isFinite(point.year) && Number.isFinite(point.value))
      .sort((a, b) => a.year - b.year),
  }));
}
