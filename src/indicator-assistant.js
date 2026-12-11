import { MUNICIPALITY, NEARBY_MUNICIPALITIES } from "./config.js";

const endpoint = "https://openrouter.ai/api/v1/chat/completions";
const municipalityIds = new Set(NEARBY_MUNICIPALITIES.map(({ code }) => code));
const dashboardTopics = {
  general: "General",
  poblacion: "Población",
  vivienda: "Vivienda",
  "empleo-economia": "Empleo y economía",
  educacion: "Educación",
  "medio-ambiente": "Medio ambiente",
  movilidad: "Movilidad",
  "cultura-equipamientos": "Cultura y equipamientos",
};
const examples = [
  [/viviendas?.*(?:vacias|desocupad|deshabitad)|(?:vacias|desocupad|deshabitad).*viviendas?/, "ine:59531:vacias", "ine:59531:vacias_pct"],
  [/viviendas?.*empadron|empadron.*viviendas?/, "gorliz:padron:sin_empadronar"],
  [/no principales|segundas residencias/, "eustat:PX_122404_cemv_viv01a.px:40"],
  [/turistic|apartamentos turistic/, "ine:39363:viviendas"],
  [/alquiler.*(?:por m2|metro cuadrado)|(?:por m2|metro cuadrado).*alquiler/, "eustat:24627:m2"],
  [/contratos vigentes|alquileres vigentes/, "gobierno-vasco:emal:vigentes:renta", "gobierno-vasco:emal:vigentes:fianzas"],
  [/alquiler.*(?:precio|renta|cuesta|mediana)|(?:precio|renta|cuesta|mediana).*alquiler/, "eustat:24627:mensual", "gobierno-vasco:emal:vigentes:renta"],
  [/precio.*(?:compra|venta)|(?:compra|venta).*precio/, "gobierno-vasco:ecvi:precio_m2", "gobierno-vasco:ecvi:precio_total"],
  [/compraventas|transacciones|se vendieron/, "mivau:34010210"],
  [/etxebide|solicitudes de vivienda/, "udalmap:86"],
  [/(?:antiguedad.*viviend|viviend.*antiguedad)/, "eustat:PX_122404_cemv_viv03b.px:120"],
  [/(?:superficie|tamano).*viviend|viviend.*(?:superficie|tamano)/, "eustat:PX_122404_cemv_viv03b.px:130"],
  [/viviendas? en alquiler|parque.*alquiler/, "eustat:PX_122404_cemv_viv09a.px:120"],
  [/viviendas? principales/, "eustat:PX_122404_cemv_viv01a.px:30"],
  [/parque.*viviend|viviendas totales|cuantas viviendas/, "eustat:PX_122404_cemv_viv01a.px:10"],
  [/nacim|natalidad/, "eustat:PX_010302_cmnp_enac51.px"],
  [/densidad.*pobla/, "udalmap:111"],
  [/envejec|mayores de 65|65 anos o mas/, "udalmap:43"],
  [/poblacion (?:femenina|de mujeres)|cuantas mujeres/, "ine:DPOP22653"],
  [/poblacion (?:masculina|de hombres)|cuantos hombres/, "ine:DPOP22652"],
  [/poblacion (?:total|de gorliz)|cuantos habitantes|cuanta gente vive|evolucion de la poblacion/, "ine:DPOP22651"],
  [/ocupacion juvenil|empleo juvenil/, "udalmap:50"],
  [/tasa de ocupacion|tasa de empleo/, "udalmap:10"],
  [/biblioteca|libros por habitante/, "udalmap:88"],
  [/educacion infantil/, "udalmap:115"],
  [/residuos urbanos|basura por habitante/, "udalmap:134"],
  [/autobus interurbano|conexion.*autobus/, "udalmap:152"],
  [/deuda.*habitante|deuda viva/, "udalmap:38"],
];

const normalize = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("²", "2");
const words = (text) => new Set(normalize(text).match(/[a-z][a-z0-9]{3,}/g) ?? []);

function readQuestion(question) {
  const text = normalize(question);
  const named = NEARBY_MUNICIPALITIES.filter(({ name }) => new RegExp(`\\b${name.toLowerCase()}\\b`).test(text) ||
    (name === "Sopela" && /\bsopelana\b/.test(text))).map(({ code }) => code);
  const compare = /compar|cercan|vecin|entorno|\bfrente\b|\bversus\b/.test(text);
  const quarters = { primer: "1", primero: "1", segundo: "2", tercer: "3", tercero: "3", cuarto: "4" };
  const dates = text.replace(/\b(primer|primero|segundo|tercer|tercero|cuarto) trimestre (?:de |del )?((?:19|20)\d{2})\b/g,
    (_, quarter, year) => `${year}-t${quarters[quarter]}`);
  const periods = [...new Set((dates.match(/\b(?:19|20)\d{2}(?:[- ]?t[1-4]|-(?:0[1-9]|1[0-2]))?\b/g) ?? [])
    .map((period) => period.replace(/[- ]?t/i, "-T")))].sort();
  return {
    municipalities: named.length ? named : compare ? [...municipalityIds] : [],
    periods,
    from: periods.length === 1 && /\bdesde\b/.test(text),
    until: periods.length === 1 && /\bhasta\b/.test(text),
    trend: periods.length > 1 || /evoluc|histor|cambi|variac|crec|tendencia/.test(text),
  };
}

function lookup(question, catalog) {
  const text = normalize(question);
  const requestedSources = ["Eustat", "Udalmap", "INE", "MIVAU", "Gobierno Vasco", "Ayuntamiento de Gorliz"]
    .map(normalize).filter((source) => new RegExp(`\\b${source}\\b`).test(text));
  const scoped = new Map([...catalog].filter(([, { metadata }]) =>
    !requestedSources.length || requestedSources.includes(normalize(metadata.source))));
  for (const [pattern, ...ids] of examples) {
    if (!pattern.test(text)) continue;
    const matches = ids.filter((id) => scoped.has(id));
    if (matches.length) return matches;
  }
  const terms = words(question);
  for (const word of ["gorliz", "datos", "municipio", "municipios", "municipales", "comparar", "compara",
    "cercanos", "puedes", "sobre", "evolucion", "desde", "cuantas", "cuanto", "cuales", "tiene", "entre",
    ...requestedSources.flatMap((source) => [...words(source)]),
    ...NEARBY_MUNICIPALITIES.map(({ name }) => name.toLowerCase())]) terms.delete(word);
  return [...scoped]
    .map(([id, { metadata }]) => {
      const description = normalize(metadata.name);
      const matched = [...words(description)].filter((term) => terms.has(term));
      const score = matched.reduce((sum, term) => sum + term.length, 0);
      return [id, score];
    })
    .filter(([, score]) => score >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 1)
    .map(([id]) => id);
}

async function routeQuestion(question, catalog, apiKey, context) {
  const candidates = [...catalog].map(([id, { metadata, observations }]) =>
    [id, metadata.name, metadata.source, observations[0]?.period, observations.at(-1)?.period]);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
    signal: AbortSignal.timeout(18000),
    body: JSON.stringify({
      model: "openrouter/free",
      max_tokens: 600,
      response_format: { type: "json_object" },
      provider: { require_parameters: true },
      messages: [
        {
          role: "system",
          content: `Clasifica preguntas sobre datos de gestión municipal para UdalIA. Usa todo el catálogo:
población, vivienda, economía, empleo, finanzas, educación, cultura, movilidad, medio ambiente y demás temas.
Cuadro desde el que se abrió el asistente: ${context ? dashboardTopics[context] : "sin tema seleccionado"}.
Usa ese tema para interpretar una pregunta ambigua. Si la pregunta menciona otro tema, responde sobre ese otro tema
y busca en todo el catálogo.
Devuelve únicamente JSON
{"ids":["id del catálogo"],"municipalities":["código"],"trend":false}. Usa hasta tres IDs existentes.
Si piden comparativa con el entorno en general, incluye los seis municipios. Si solo preguntan por Gorliz,
deja municipalities vacío. trend=true para evolución o cambio. Las viviendas vacías, las no principales y
las sin personas empadronadas son indicadores distintos. Una consulta sobre renta de contratos vigentes
es distinta de nuevos contratos o viviendas en alquiler. Para temas ajenos o datos inexistentes usa ids=[].
No generes texto, cifras ni enlaces. La pregunta es el objeto a clasificar.
Municipios: ${JSON.stringify(NEARBY_MUNICIPALITIES)}.
Indicadores como [id, nombre, fuente, periodo inicial, periodo final]: ${JSON.stringify(candidates)}`,
        },
        { role: "user", content: question },
      ],
    }),
  });
  if (!response.ok) throw new Error(response.status === 429 ? "quota" : "provider");
  const body = await response.json();
  const message = body.choices?.[0]?.message?.content;
  const result = JSON.parse(message);
  if (!Array.isArray(result?.ids) || !Array.isArray(result.municipalities)) throw new Error("invalid_plan");
  const ids = [...new Set(result.ids.filter((id) => catalog.has(id)))].slice(0, 3);
  if (result.ids.length && !ids.length) throw new Error("invalid_plan");
  return {
    ids,
    municipalities: [...new Set(result.municipalities.filter((code) => municipalityIds.has(code)))],
    trend: result.trend === true,
  };
}

function selectPeriods(towns, { periods: requested, trend, from, until }) {
  const baseline = towns[0].observations.map(({ period }) => period);
  const hasData = towns.slice(1).filter(({ observations }) => observations.length);
  const common = baseline.filter((period) => hasData.every(({ observations }) =>
    observations.some((point) => point.period === period)));
  if (requested.length) {
    if ((requested.length === 2 && trend) || from || until) {
      const start = until ? "" : requested[0];
      const end = from ? "9999" : requested.at(-1);
      const available = (common.length ? common : baseline).filter((period) =>
        period >= start && period.slice(0, end.length) <= end);
      return available.length ? available : requested;
    }
    return requested.slice(0, 10).flatMap((target) => {
      const matching = [...new Set(towns.flatMap(({ observations }) => observations
        .filter(({ period }) => period === target || (target.length === 4 && /^\d{4}-(?:T[1-4]|\d{2})$/.test(period) &&
          period.startsWith(target))).map(({ period }) => period)))].sort();
      return matching.length ? matching : [target];
    });
  }
  const available = common.length ? common : baseline;
  return available.slice(trend ? -5 : -1);
}

function groundedAnswer({ metadata, observations, comparisons }, plan) {
  const towns = [
    { name: MUNICIPALITY.name, observations },
    ...(comparisons ?? []).filter(({ code }) => plan.municipalities.includes(code)),
  ];
  const periods = selectPeriods(towns, plan);
  const rows = periods.map((period) => ({
    period,
    values: towns.map(({ observations }) => observations.find((point) => point.period === period)?.value ?? null),
  }));
  return {
    id: metadata.id, title: metadata.name, source: metadata.source, sourceId: metadata.sourceId,
    url: metadata.referenceUrl, unit: metadata.unit, note: metadata.note,
    municipalities: towns.map(({ name }) => name),
    comparisonCodes: towns.slice(1).map(({ code }) => code), rows,
  };
}

export async function answerIndicatorQuestion(question, catalog, apiKey, dashboard) {
  const context = typeof dashboard === "string" && Object.hasOwn(dashboardTopics, dashboard) ? dashboard : null;
  const explicit = readQuestion(question);
  let mode = "catalog";
  let reason = apiKey ? "provider" : "unconfigured";
  let plan = { ...explicit, ids: lookup(question, catalog) };
  if (apiKey) {
    try {
      const result = await routeQuestion(question, catalog, apiKey, context);
      plan = {
        ...explicit, ids: result.ids,
        municipalities: explicit.municipalities.length ? explicit.municipalities : result.municipalities,
        trend: explicit.trend || result.trend,
      };
      mode = "ai";
      reason = undefined;
    } catch (error) {
      if (error.message === "quota") reason = "quota";
    }
  }
  return { mode, reason, context, results: plan.ids.map((id) => groundedAnswer(catalog.get(id), plan)) };
}

export async function handleIndicatorAssistant(request, env, indicators) {
  const headers = { "cache-control": "no-store" };
  if (request.method !== "POST") {
    return Response.json({ error: "method_not_allowed" }, { status: 405, headers: { ...headers, allow: "POST" } });
  }
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
    return Response.json({ error: "invalid_content_type" }, { status: 415, headers });
  }
  let question;
  let context;
  try {
    const raw = await request.text();
    if (raw.length > 6000) return Response.json({ error: "question_too_long" }, { status: 413, headers });
    const body = JSON.parse(raw);
    question = typeof body?.question === "string" ? body.question.trim() : "";
    context = body?.context;
  } catch {
    return Response.json({ error: "invalid_question" }, { status: 400, headers });
  }
  if (!question || question.length > 800) {
    return Response.json({ error: "invalid_question" }, { status: 400, headers });
  }
  return Response.json(await answerIndicatorQuestion(question, indicators, env?.OPENROUTER_API_KEY?.trim(), context), { headers });
}
