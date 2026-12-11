import { MUNICIPALITY, SOURCES } from "../config.js";
import { fetchJson } from "../http.js";
import { statisticValue } from "../statistic-value.js";

export async function fetchGorlizIndicators(fetcher = fetchJson) {
  return fetchMunicipalIndicators(MUNICIPALITY.ineCode, fetcher);
}

export async function fetchMunicipalIndicators(code, fetcher = fetchJson) {
  const url = new URL(SOURCES.udalmap.url);
  url.pathname = `/udalmap/indicators/municipalities/${encodeURIComponent(code)}`;
  const result = await fetcher(url.href);
  if (!result || !Array.isArray(result.indicators)) {
    throw new Error("Udalmap no devolvió el catálogo municipal esperado");
  }
  const indicators = result.indicators.map((indicator) => {
    const observations = (Array.isArray(indicator.years) ? indicator.years : [])
      .flatMap((yearEntry) => Object.entries(yearEntry ?? {}))
      .map(([year, value]) => ({ year: Number(year), value: statisticValue(value) }))
      .filter((point) => Number.isFinite(point.year) && Number.isFinite(point.value))
      .sort((a, b) => a.year - b.year);
    return { id: String(indicator.id ?? ""), name: String(indicator.name ?? ""), observations };
  });
  return {
    municipalityId: String(result.municipalityId ?? ""),
    municipalityName: String(result.name ?? ""),
    indicators,
  };
}
