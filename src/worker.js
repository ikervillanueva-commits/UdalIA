import catalog from "./catalog/initial-indicators.json" with { type: "json" };
import { handleIndicatorAssistant } from "./indicator-assistant.js";

function normalize(text) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const indicators = new Map(catalog.items.map(({ observations, comparisons, ...metadata }) => [
  metadata.id, { metadata, observations, comparisons },
]));
const searchIndex = Array.from(indicators.values(), ({ metadata }) => ({
  metadata,
  text: normalize(`${metadata.name} ${metadata.source} ${metadata.id} ${metadata.id.startsWith("ine:DPOP") ? "población" : ""}`),
}));
const context = { municipality: catalog.municipality, retrievedAt: catalog.generatedAt };
const cacheHeaders = { "cache-control": "public, max-age=300" };

function json(data) {
  return Response.json(data, { headers: cacheHeaders });
}

function error(status, code, headers) {
  return Response.json({ error: code }, { status, headers });
}

function listIndicators(params) {
  const terms = normalize(params.get("q") ?? "").trim().split(/\s+/).filter(Boolean);
  const source = normalize(params.get("source") ?? "").trim();
  const items = searchIndex
    .filter(({ metadata, text }) =>
      (!source || normalize(metadata.source) === source) &&
      terms.every((term) => text.includes(term)),
    )
    .map(({ metadata }) => metadata);
  return json({ ...context, count: items.length, items });
}

function downloadSeries(indicator, municipalityCodes) {
  const { metadata, observations, comparisons = [] } = indicator;
  const knownCodes = new Set(comparisons.map(({ code }) => code));
  if (municipalityCodes.some((code) => !knownCodes.has(code))) {
    return error(400, "unknown_municipality");
  }
  const included = new Set(municipalityCodes);
  const comparative = included.size > 0;
  const municipalities = [
    { code: catalog.municipality.ineCode, name: catalog.municipality.name, observations },
    ...comparisons.filter(({ code }) => included.has(code)),
  ];
  const header = "period,value,source,indicator_id,municipality_code" +
    (comparative ? ",municipality" : "");
  const rows = municipalities.flatMap((municipality) =>
    municipality.observations.map(({ period, value }) =>
      `${period},${value},${metadata.source},${metadata.id},${municipality.code}` +
      (comparative ? `,"${municipality.name.replaceAll('"', '""')}"` : ""),
    ),
  );
  const filename = metadata.id.replace(/[^\w.-]/g, "-") + (comparative ? "-comparacion" : "");
  return new Response([header, ...rows, ""].join("\r\n"), {
    headers: {
      ...cacheHeaders,
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}.csv"`,
    },
  });
}

function indicatorDetail(id, params) {
  const indicator = indicators.get(id);
  if (!indicator) return error(404, "indicator_not_found");

  const format = params.get("format") ?? "json";
  if (format === "json") {
    return json({
      ...context,
      ...indicator.metadata,
      observations: indicator.observations,
      ...(params.get("compare") === "1" ? { comparisons: indicator.comparisons ?? [] } : {}),
    });
  }
  if (format === "csv") {
    return downloadSeries(indicator, params.getAll("municipality"));
  }
  return error(400, "invalid_format");
}

export default {
  fetch(request, env) {
    const { pathname, searchParams } = new URL(request.url);
    if (pathname === "/api/assistant" || pathname === "/api/housing-assistant") {
      return handleIndicatorAssistant(request, env, indicators);
    }
    if (request.method !== "GET") return error(405, "method_not_allowed", { allow: "GET" });
    if (pathname === "/api/health") return json({ status: "ok", ...context });
    if (pathname === "/api/indicators") return listIndicators(searchParams);

    const match = /^\/api\/indicators\/([^/]+)$/.exec(pathname);
    if (!match) return error(404, "route_not_found");
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      return error(400, "invalid_indicator_id");
    }
    return indicatorDetail(id, searchParams);
  },
};
