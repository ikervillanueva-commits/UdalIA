import { writeFile } from "node:fs/promises";
import { MUNICIPALITY, NEARBY_MUNICIPALITIES } from "../src/config.js";
import { fetchWithTimeout, fetchJson } from "../src/http.js";
import { statisticValue } from "../src/statistic-value.js";

const places = [{ code: MUNICIPALITY.ineCode, name: MUNICIPALITY.name }, ...NEARBY_MUNICIPALITIES];
const censusUrl = "https://www.ine.es/jaxi/files/tpx/csv_bdsc/59531.csv";
const censusPage = "https://www.ine.es/jaxi/Tabla.htm?tpx=59531";
const rentalUrl = "https://es.eustat.eus/comun/ExtractorBlob.ashx?id=alquiler_vivienda~1/tbl_0024627_c.csv";
const tourismUrl = "https://servicios.ine.es/wstempus/js/es/DATOS_TABLA/39363?tip=AM&nult=24";

async function getText(url) {
  const response = await fetchWithTimeout(url, { timeoutMs: 45000 });
  if (!response.ok) throw new Error(`HTTP ${response.status} · ${url}`);
  return response.text();
}

function indicator(id, source, sourceId, name, unit, referenceUrl, retrievalUrl, note, read) {
  const byMunicipality = Object.fromEntries(places.map(({ code, name }) => [code, read(code, name)]));
  if (!byMunicipality[MUNICIPALITY.ineCode].length) throw new Error(`Faltan datos de Gorliz: ${id}`);
  return { id, source, sourceId, name, unit, referenceUrl, retrievalUrl, note, byMunicipality };
}

const [census, rental, tourism] = await Promise.all([
  getText(censusUrl), getText(rentalUrl), fetchJson(tourismUrl, { timeoutMs: 60000 }),
]);
const censusRows = new Map(places.map(({ code }) => [code, new Map()]));
for (const line of census.split(/\r?\n/)) {
  const [, , , municipality, category, raw] = line.split(";");
  const values = censusRows.get(municipality?.slice(0, 5));
  if (!values || !/^\d{1,3}(?:\.\d{3})*$|^\d+$/.test(raw ?? "")) continue;
  values.set(category, Number(raw.replaceAll(".", "")));
}
const censusNote = "Censo de 2021. El INE identifica viviendas vacías por falta de contrato eléctrico o consumo inferior al umbral municipal equivalente a 15 días de ocupación. Es una medición puntual.";
const list = [
  ...[
    ["vacias", "Viviendas vacías (Censo 2021)", "viviendas", "Viviendas vacías"],
    ["vacias_pct", "Viviendas vacías sobre el total (%)", "%", "Viviendas vacías"],
    ["bajo_consumo", "Viviendas con bajo consumo eléctrico", "viviendas", "Viviendas con bajo consumo"],
    ["uso_esporadico", "Viviendas de uso esporádico", "viviendas", "Viviendas de uso esporádico"],
  ].map(([id, name, unit, category]) => indicator(
    `ine:59531:${id}`, "INE", "59531", name, unit, censusPage, censusUrl, censusNote,
    (code) => {
      const rows = censusRows.get(code);
      const count = rows.get(category);
      const total = rows.get("Viviendas totales");
      if (count === undefined || !total) return [];
      const value = unit === "%" ? Number((100 * count / total).toFixed(2)) : count;
      return [{ period: "2021", value }];
    },
  )),
];

const rentalRows = new Map();
for (const line of rental.split(/\r?\n/)) {
  const columns = line.replace(/^\uFEFF/, "").split(";").map((value) => value.replace(/^"|"$/g, ""));
  if (columns.length === 13) rentalRows.set(columns[0], columns);
}
const rentalPeriod = rental.split(/\r?\n/, 1)[0].match(/\. (\d{4})"?\s*$/)?.[1];
if (!rentalPeriod) throw new Error("No se encontró el año de referencia del alquiler de Eustat");
for (const [id, name, unit, column] of [
  ["mensual", "Alquiler mensual mediano de vivienda colectiva", "€/mes", 6],
  ["m2", "Alquiler mediano de vivienda colectiva por m²", "€/m² al mes", 2],
  ["superficie", "Superficie construida mediana de la vivienda alquilada", "m²", 10],
]) {
  list.push(indicator(`eustat:24627:${id}`, "Eustat", "24627", name, unit,
    "https://es.eustat.eus/alquiler_vivienda.html", rentalUrl,
    "Referencia del precio del alquiler de vivienda colectiva. Se muestra la mediana de la estadística fiscal de Eustat.",
    (_code, name) => {
      const row = rentalRows.get(name === "Sopela" ? "Sopelana" : name);
      const value = statisticValue(row?.[column]?.replaceAll(".", "").replace(",", "."));
      return Number.isFinite(value) ? [{ period: rentalPeriod, value }] : [];
    }));
}

for (const [id, name, unit, concept] of [
  ["viviendas", "Viviendas turísticas estimadas", "viviendas", "Viviendas turísticas"],
  ["plazas", "Plazas en viviendas turísticas estimadas", "plazas", "Plazas"],
  ["plazas_por_vivienda", "Plazas por vivienda turística", "plazas/vivienda", "Plazas por vivienda turística"],
]) {
  list.push(indicator(`ine:39363:${id}`, "INE", "39363", name, unit,
    "https://www.ine.es/jaxiT3/Tabla.htm?t=39363", tourismUrl,
    "Estadística experimental del INE. Estimación de oferta turística en los meses publicados.",
    (code) => {
      const series = tourism.find(({ MetaData }) => MetaData?.some((m) =>
        m.T3_Variable === "Municipios" && m.Codigo === code) &&
        MetaData.some((m) => m.T3_Variable === "Concepto turístico" && m.Nombre === concept) &&
        MetaData.some((m) => m.T3_Variable === "Tipo de dato" && m.Nombre === "Dato base"));
      return (series?.Data ?? []).flatMap((point) => {
        const period = point.Fecha?.slice(0, 7);
        const value = statisticValue(point.Valor);
        return /^\d{4}-\d{2}$/.test(period) && Number.isFinite(value) ? [{ period, value }] : [];
      });
    }));
}

list.push({
  id: "gorliz:padron:sin_empadronar", source: "Ayuntamiento de Gorliz", sourceId: "Diagnóstico de vivienda · tabla 28",
  name: "Viviendas sin personas empadronadas", unit: "viviendas",
  referenceUrl: "https://www.euskadi.eus/contenidos/anuncio_tablon/inf_4489315/es_def/adjuntos/ITZULPENA_Gorliz_ZT_Diagnostico_y_MemoriaJustificativa_CAS_PDF.pdf#page=58",
  note: "Dato del padrón de Gorliz de 2025. Incluye viviendas que pueden estar en uso. El Ayuntamiento señala que hace falta un censo específico para identificar las viviendas vacías.",
  byMunicipality: { "48043": [{ period: "2025", value: 2025 }] },
});

// Exact-labelled values in the interannual charts of the three ECVI reports.
const salePrices = {
  "48043": [[3646, 302796], [3757, 355986], [3883, 374908]],
  "48077": [[3726, 390207], [3932, 379457], [3933, 371419]],
  "48085": [[3946, 414918], [4209, 426151], [4326, 443764]],
  "48044": [[4148, 419569], [4189, 415959], [4336, 428202]],
  "48016": [[3894, 434571], [3992, 405134], [4332, 400738]],
};
for (const [index, id, name, unit] of [
  [0, "precio_m2", "Precio medio de compraventa de vivienda por m²", "€/m²"],
  [1, "precio_total", "Precio medio de compraventa por vivienda", "€"],
]) {
  list.push(indicator(`gobierno-vasco:ecvi:${id}`, "Gobierno Vasco", "ECVI · Colegio de Registradores",
    name, unit, "https://observatoriovivienda.euskadi.eus/informes-de-resultados-de-la-estadistica-de-compraventa-de-inmuebles-ecvi/webovv00-content/es/",
    null, "Precio medio interanual publicado al cierre del trimestre. Los informes solo muestran una selección de municipios y excluyen los que tienen menos de 30 compraventas.",
    (code) => (salePrices[code] ?? []).map((pair, offset) => ({
      period: `2025-T${2 + offset}`, value: pair[index],
    })),
  ));
}

await writeFile(new URL("../src/catalog/housing-reference.json", import.meta.url), `${JSON.stringify(list, null, 2)}\n`);
for (const item of list) {
  console.log(item.id, item.byMunicipality[MUNICIPALITY.ineCode].length,
    Object.values(item.byMunicipality).filter((points) => points.length).length);
}
