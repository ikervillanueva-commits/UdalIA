const $ = (id) => document.getElementById(id);
const number = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 3 });
const percent = new Intl.NumberFormat("es-ES", {
  style: "percent", maximumFractionDigits: 2, signDisplay: "exceptZero",
});
const signed = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
const populationId = "ine:DPOP22651";
const detailUrl = (id) => `/api/indicators/${encodeURIComponent(id)}`;
const indicatorLink = (id) => `#indicador/${encodeURIComponent(id)}`;
const dashboardMetrics = [
  { id: populationId, name: "Población total", unit: "hab." },
  { id: "udalmap:43", name: "Población de 65 años o más", unit: "%" },
  { id: "udalmap:10", name: "Tasa de ocupación", unit: "%" },
  { id: "ine:59531:vacias_pct", name: "Viviendas vacías", unit: "%" },
  { id: "udalmap:88", name: "Fondos de bibliotecas", unit: "vol./hab." },
];
const housingDefault = "eustat:PX_122404_cemv_viv01a.px:10";
const housingMetrics = [
  { id: housingDefault, name: "Parque de viviendas", unit: "viviendas" },
  { id: "eustat:PX_122404_cemv_viv01a.px:40", name: "Viviendas no principales", unit: "viviendas" },
  { id: "ine:59531:vacias", name: "Viviendas vacías", unit: "viviendas", detail: "Medición censal de 2021" },
  { id: "ine:59531:vacias_pct", name: "Viviendas vacías sobre el parque", unit: "%", detail: "Medición censal de 2021" },
  { id: "gorliz:padron:sin_empadronar", name: "Sin personas empadronadas", unit: "viviendas", detail: "Dato exclusivo de Gorliz" },
  { id: "ine:39363:viviendas", name: "Viviendas turísticas estimadas", unit: "viviendas" },
  { id: "gobierno-vasco:emal:vigentes:renta", name: "Renta media de contratos vigentes", unit: "€/mes" },
  { id: "gobierno-vasco:ecvi:precio_m2", name: "Precio medio de compraventa", unit: "€/m²" },
  { id: "mivau:34010210", name: "Compraventas trimestrales", unit: "operaciones" },
  { id: "udalmap:86", name: "Solicitudes en Etxebide", unit: "‰ hab." },
];
const topics = [
  { slug: "poblacion", name: "Población", subtopics: [
    ["Población total", populationId],
    ["Población masculina", "ine:DPOP22652"],
    ["Población femenina", "ine:DPOP22653"],
    ["Nacimientos", "eustat:PX_010302_cmnp_enac51.px"],
    ["Envejecimiento", "udalmap:43"],
    ["Densidad de población", "udalmap:111"],
    ["Población extranjera", "udalmap:74"],
  ] },
  { name: "Vivienda", groups: [
    { title: "Vivienda vacía y usos", subtopics: [
    ["Viviendas vacías (2021) · INE", "ine:59531:vacias"],
    ["Porcentaje de viviendas vacías · INE", "ine:59531:vacias_pct"],
    ["Viviendas de uso esporádico · INE", "ine:59531:uso_esporadico"],
    ["Viviendas con bajo consumo · INE", "ine:59531:bajo_consumo"],
    ["Viviendas sin personas empadronadas (2025) · Gorliz", "gorliz:padron:sin_empadronar"],
    ["Viviendas desocupadas · Udalmap (histórico)", "udalmap:68"],
    ["Viviendas turísticas · INE", "ine:39363:viviendas"],
    ["Plazas en viviendas turísticas · INE", "ine:39363:plazas"],
    ["Plazas por vivienda turística · INE", "ine:39363:plazas_por_vivienda"],
    ] },
    { title: "Alquiler", subtopics: [
    ["Alquiler mensual mediano · Eustat", "eustat:24627:mensual"],
    ["Alquiler mediano por m² · Eustat", "eustat:24627:m2"],
    ["Superficie mediana de la vivienda alquilada · Eustat", "eustat:24627:superficie"],
    ["Renta mensual media de nuevos contratos · EMAL", "gobierno-vasco:emal:renta"],
    ["Renta media por m² de nuevos contratos · EMAL", "gobierno-vasco:emal:m2"],
    ["Fianzas de nuevos contratos · EMAL", "gobierno-vasco:emal:fianzas"],
    ["Renta mensual de contratos vigentes · EMAL", "gobierno-vasco:emal:vigentes:renta"],
    ["Renta por m² de contratos vigentes · EMAL", "gobierno-vasco:emal:vigentes:m2"],
    ["Contratos vigentes · EMAL", "gobierno-vasco:emal:vigentes:fianzas"],
    ] },
    { title: "Compraventas", subtopics: [
    ["Precio medio de compraventa · ECVI", "gobierno-vasco:ecvi:precio_total"],
    ["Precio medio de compraventa por m² · ECVI", "gobierno-vasco:ecvi:precio_m2"],
    ["Compraventas totales · MIVAU", "mivau:34010210"],
    ["Compraventas de vivienda libre · MIVAU", "mivau:34010220"],
    ["Compraventas de vivienda protegida · MIVAU", "mivau:34010230"],
    ["Compraventas de vivienda nueva · MIVAU", "mivau:34010240"],
    ["Compraventas de segunda mano · MIVAU", "mivau:34010250"],
    ] },
    { title: "Parque y características de la vivienda", subtopics: [
    ["Viviendas totales · Eustat", "eustat:PX_122404_cemv_viv01a.px:10"],
    ["Viviendas principales · Eustat", "eustat:PX_122404_cemv_viv01a.px:30"],
    ["Viviendas no principales · Eustat", "eustat:PX_122404_cemv_viv01a.px:40"],
    ["Viviendas en alquiler · Eustat", "eustat:PX_122404_cemv_viv09a.px:120"],
    ["Antigüedad media · Eustat", "eustat:PX_122404_cemv_viv03b.px:120"],
    ["Superficie útil media · Eustat", "eustat:PX_122404_cemv_viv03b.px:130"],
    ["Viviendas en propiedad · Eustat", "eustat:PX_122404_cemv_viv09a.px:110"],
    ["Otras formas de tenencia · Eustat", "eustat:PX_122404_cemv_viv09a.px:130"],
    ["Viviendas con ascensor · Eustat", "eustat:PX_122404_cemv_viv03b.px:220"],
    ["Viviendas sin ascensor · Eustat", "eustat:PX_122404_cemv_viv03b.px:230"],
    ["Viviendas con calefacción · Eustat", "eustat:PX_122404_cemv_viv04a.px:30"],
    ["Viviendas con una sola persona · Eustat", "eustat:PX_122404_cemv_viv08a.px:110"],
    ["Residentes por vivienda · Eustat", "eustat:PX_122404_cemv_viv08a.px:160"],
    ["Antigüedad media · Udalmap", "udalmap:175"],
    ["Superficie media · Udalmap", "udalmap:178"],
    ] },
    { title: "Demanda, protección y licencias", subtopics: [
    ["Demanda en Etxebide", "udalmap:86"],
    ["Adjudicación de vivienda protegida", "udalmap:108"],
    ["Licencias de vivienda nueva", "udalmap:72"],
    ["Vivienda protegida terminada", "udalmap:73"],
    ["Certificados de eficiencia energética", "udalmap:95"],
    ] },
  ] },
  { slug: "educacion", name: "Educación", subtopics: [
    ["Oferta de educación infantil", "udalmap:115"],
    ["Estudios secundarios", "udalmap:33"],
    ["Estudios profesionales", "udalmap:34"],
    ["Estudios universitarios", "udalmap:35"],
    ["Nivel de educación superior", "udalmap:227"],
  ] },
  { slug: "empleo-economia", name: "Empleo y economía", subtopics: [
    ["Tasa de ocupación", "udalmap:10"],
    ["Ocupación juvenil", "udalmap:50"],
    ["Brecha de género en la ocupación", "udalmap:144"],
    ["Renta personal", "udalmap:60"],
    ["Comercio minorista", "udalmap:30"],
    ["Establecimientos del sector servicios", "udalmap:21"],
  ] },
  { slug: "medio-ambiente", name: "Medio ambiente", subtopics: [
    ["Superficie protegida", "udalmap:52"],
    ["Demanda de agua", "udalmap:145"],
    ["Calidad sanitaria del agua", "udalmap:114"],
    ["Residuos urbanos", "udalmap:134"],
  ] },
  { slug: "movilidad", name: "Movilidad", subtopics: [
    ["Conexión por autobús interurbano", "udalmap:152"],
    ["Vehículos por habitante", "udalmap:102"],
    ["Suelo destinado a transporte", "udalmap:112"],
  ] },
  { slug: "cultura-equipamientos", name: "Cultura y equipamientos", subtopics: [
    ["Fondos de bibliotecas públicas", "udalmap:88"],
    ["Pantallas de cine (histórico)", "udalmap:124"],
    ["Aforo de cines (histórico)", "udalmap:125"],
    ["Accesibilidad de equipamientos municipales (histórico)", "udalmap:126"],
    ["Plazas en centros de día para mayores", "udalmap:118"],
  ] },
];
const themes = new Map(topics.filter(({ slug }) => slug).map(({ slug, name, subtopics }) => [
  slug, { name, metrics: subtopics.map(([name, id]) => ({ id, name })) },
]));
const assistantSuggestions = {
  general: [
    ["Población", "¿Cómo ha cambiado la población total de Gorliz y Plentzia desde 2020?"],
    ["Vivienda vacía", "¿Qué porcentaje de viviendas vacías tenían Gorliz, Plentzia y Barrika en 2021?"],
    ["Ocupación", "Compara la tasa de ocupación de Gorliz, Sopela y Berango."],
  ],
  poblacion: [
    ["Evolución demográfica", "¿Cómo ha cambiado la población total de Gorliz y Plentzia desde 2020?"],
    ["Envejecimiento", "¿Qué porcentaje de población de 65 años o más tienen Gorliz, Barrika y Lemoiz?"],
    ["Nacimientos", "Compara los nacimientos de Gorliz, Sopela y Berango entre 2021 y 2025."],
  ],
  vivienda: [
    ["Vivienda vacía", "¿Cuántas viviendas vacías había en Gorliz, Plentzia y Barrika en 2021?"],
    ["Parque residencial", "¿Cómo ha cambiado el parque total de viviendas en Gorliz, Sopela y Getxo?"],
    ["Precio del alquiler", "¿Cuál fue el alquiler mensual mediano en Gorliz y los municipios cercanos en 2024?"],
  ],
  "empleo-economia": [
    ["Tasa de ocupación", "Compara la tasa de ocupación de Gorliz, Sopela y Berango."],
    ["Ocupación juvenil", "¿Cómo ha evolucionado la ocupación juvenil en Gorliz y Plentzia?"],
    ["Renta personal", "Compara la renta personal total de Gorliz, Barrika y Getxo."],
  ],
  educacion: [
    ["Educación infantil", "Compara las unidades de educación infantil de Gorliz, Plentzia y Sopela."],
    ["Estudios profesionales", "¿Cómo han evolucionado los estudios profesionales en Gorliz y Berango?"],
    ["Estudios universitarios", "Compara el porcentaje de población con estudios universitarios en Gorliz y Getxo."],
  ],
  "medio-ambiente": [
    ["Residuos urbanos", "¿Cómo ha cambiado la generación de residuos urbanos por habitante en Gorliz y Barrika?"],
    ["Demanda de agua", "Compara la demanda de agua por habitante de Gorliz, Lemoiz y Plentzia."],
    ["Superficie protegida", "¿Qué porcentaje de superficie municipal de especial protección tienen Gorliz y Barrika?"],
  ],
  movilidad: [
    ["Autobús interurbano", "Compara la conexión por autobús interurbano de Gorliz, Plentzia y Sopela."],
    ["Vehículos por habitante", "¿Cómo ha cambiado el parque de vehículos por habitante en Gorliz y Berango?"],
    ["Infraestructuras", "Compara la superficie destinada a infraestructuras de transporte y comunicaciones en Gorliz y Getxo."],
  ],
  "cultura-equipamientos": [
    ["Bibliotecas", "Compara los fondos de bibliotecas públicas de Gorliz, Sopela y Berango en 2024."],
    ["Equipamientos accesibles", "Compara los equipamientos y edificios municipales accesibles en Gorliz y Plentzia."],
    ["Centros de día", "Compara las plazas en centros de día para mayores de Gorliz, Getxo y Barrika."],
  ],
};
let activeId = populationId;
const selectedIndicators = {
  general: populationId, vivienda: housingDefault,
  ...Object.fromEntries([...themes].map(([slug, { metrics }]) => [slug, metrics[0].id])),
};
let activeView;
let assistantContext;
let dashboardLoaded = false;
let observations = [];
let comparisons = [];
let visibleSeries = [];
let visiblePeriods = [];
let sharedPeriods = [];
let isPercentage = false;
let displayUnit = "";
const pickedMunicipalities = new Set(["48077", "48014"]);
const comparisonColors = ["#9b3a03", "#087467", "#8d3884", "#6646ad", "#a52b49", "#4d631b"];
let detailRequest;
let searchRequest;
let searchTimer;

async function get(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function indicatorName(indicator) {
  const names = {
    "ine:DPOP22651": "Población total",
    "ine:DPOP22652": "Población masculina",
    "ine:DPOP22653": "Población femenina",
  };
  return names[indicator.id] ?? indicator.name.replaceAll("&#x20AC;", "€");
}

function markActive() {
  for (const button of document.querySelectorAll(".metric[data-id]")) {
    button.setAttribute("aria-pressed", String(button.dataset.id === activeId));
  }
}

function subtopicButtons(subtopics) {
  return subtopics.map(([label, id]) => {
    const link = document.createElement("a");
    link.href = indicatorLink(id);
    link.textContent = label;
    return link;
  });
}

function showTopic(topic) {
  for (const button of $("topics").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.textContent === topic.name));
  }
  $("subtopics-title").textContent = topic.name;
  const content = topic.groups?.map(({ title, subtopics }) => {
    const section = document.createElement("section");
    const heading = document.createElement("h4");
    const buttons = document.createElement("div");
    section.className = "subtopic-group";
    heading.textContent = title;
    buttons.className = "subtopics";
    buttons.append(...subtopicButtons(subtopics));
    section.append(heading, buttons);
    return section;
  }) ?? subtopicButtons(topic.subtopics);
  $("subtopics").replaceChildren(...content);
  markActive();
}

function renderResults(items) {
  $("results").replaceChildren(...items.map((item) => {
    const row = document.createElement("li");
    const link = document.createElement("a");
    const metadata = document.createElement("small");
    link.href = indicatorLink(item.id);
    metadata.textContent = [item.source, item.latestPeriod].filter(Boolean).join(" · ");
    link.append(indicatorName(item), metadata);
    row.append(link);
    return row;
  }));
  markActive();
  $("result-count").textContent = items.length
    ? `${number.format(items.length)} ${items.length === 1 ? "resultado" : "resultados"}`
    : "Sin resultados. Prueba otro término o fuente.";
}

async function search() {
  searchRequest?.abort();
  const request = new AbortController();
  searchRequest = request;
  const params = new URLSearchParams({ q: $("query").value, source: $("source").value });
  try {
    const data = await get(`/api/indicators?${params}`, request.signal);
    if (!request.signal.aborted) {
      renderResults(data.items);
    }
  } catch {
    if (!request.signal.aborted) {
      $("results").replaceChildren();
      $("result-count").textContent = "No se pudo consultar el catálogo. Vuelve a buscar.";
    }
  }
}

function drawChart() {
  if (!visiblePeriods.length || $("series-data").hidden) return;
  const canvas = $("chart");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(scale, scale);
  ctx.font = "12px system-ui";
  if (visiblePeriods.length === 1 && visibleSeries.length > 1) {
    const entries = visibleSeries.map(({ label, color, observations: points }) =>
      ({ label, color, value: points[0].value }),
    );
    const max = Math.max(...entries.map(({ value }) => value), 1);
    if (entries.every(({ value }) => value >= 0)) {
      const labelWidth = Math.max(...entries.map(({ label }) => ctx.measureText(label).width)) + 12;
      const valueWidth = Math.max(...entries.map(({ value }) => ctx.measureText(number.format(value)).width)) + 16;
      const plotWidth = Math.max(0, width - labelWidth - valueWidth);
      const step = (height - 20) / entries.length;
      entries.forEach(({ label, color, value }, i) => {
        const center = 10 + (i + .5) * step;
        const length = value / max * plotWidth;
        ctx.fillStyle = "#425c7e";
        ctx.fillText(label, 0, center + 4);
        ctx.fillStyle = color;
        ctx.fillRect(labelWidth, center - 6, length, 12);
        ctx.fillText(number.format(value), labelWidth + length + 8, center + 4);
      });
      return;
    }
  }
  const values = visibleSeries.flatMap((series) => series.observations.map(({ value }) => value));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const margin = (max - min) * .08 || Math.max(Math.abs(min) * .05, 1);
  const low = min - margin;
  const high = max + margin;
  const ticks = Array.from({ length: 5 }, (_, i) => high - (high - low) * i / 4);
  const left = Math.max(...ticks.map((tick) => ctx.measureText(number.format(tick)).width)) + 12;
  const right = width - 12;
  const top = 14;
  const bottom = height - 31;
  const timeline = (period) => {
    const subperiod = period.slice(5);
    const monthOffset = /^\d{2}$/.test(subperiod) ? Number(subperiod) - 1 : 0;
    const quarterOffset = /^T[1-4]$/.test(subperiod) ? (Number(subperiod[1]) - 1) * 3 : 0;
    return Number(period.slice(0, 4)) * 12 + monthOffset + quarterOffset;
  };
  const first = timeline(visiblePeriods[0]);
  const span = timeline(visiblePeriods.at(-1)) - first;
  const x = (period) => left + (span ? (timeline(period) - first) / span : .5) * (right - left);
  const y = (value) => bottom - (value - low) / (high - low) * (bottom - top);

  ctx.fillStyle = "#425c7e";
  for (const tick of ticks) {
    const lineY = y(tick);
    ctx.strokeStyle = "#d5e0ee";
    ctx.beginPath();
    ctx.moveTo(left, lineY);
    ctx.lineTo(right, lineY);
    ctx.stroke();
    ctx.fillText(number.format(tick), 0, lineY + 4);
  }
  ctx.fillText(visiblePeriods[0], left, height - 9);
  if (visiblePeriods.length > 1) {
    ctx.textAlign = "right";
    ctx.fillText(visiblePeriods.at(-1), right, height - 9);
  }
  ctx.lineWidth = 2.5;
  for (const series of visibleSeries) {
    ctx.strokeStyle = series.color;
    ctx.fillStyle = series.color;
    ctx.setLineDash(series.dash);
    ctx.beginPath();
    series.observations.forEach(({ period, value }, i) => {
      if (i === 0) ctx.moveTo(x(period), y(value));
      else ctx.lineTo(x(period), y(value));
    });
    ctx.stroke();
    const point = series.observations.find(({ period }) => period === $("period").value)
      ?? (series.observations.length === 1 ? series.observations[0] : null);
    if (point) {
      ctx.beginPath();
      ctx.arc(x(point.period), y(point.value), 4, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
}

function showPoint() {
  const selectedPeriod = $("period").value;
  if (!selectedPeriod) return;
  $("selected-point").textContent = selectedPeriod;
  $("chart-legend").replaceChildren(...visibleSeries.map((series) => {
    const point = series.observations.find(({ period }) => period === selectedPeriod);
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.setProperty("--series-color", series.color);
    swatch.setAttribute("aria-hidden", "true");
    item.append(swatch, `${series.label} · ${point ? number.format(point.value) : "Sin dato"}`);
    return item;
  }));
  renderPeriodComparison(selectedPeriod);
  if (activeView === "indicador") {
    const available = comparisons.filter(({ observations }) =>
      observations.some(({ period }) => period === selectedPeriod)).length;
    $("indicator-coverage").textContent = `${available} de ${comparisons.length}`;
    $("indicator-coverage-period").textContent = `Cobertura de la fuente en ${selectedPeriod}`;
  }
  drawChart();
}

function renderPeriodComparison(period) {
  const selected = comparisons.filter(({ code }) => pickedMunicipalities.has(code));
  $("level-panel").hidden = activeView === "explorar" || selected.length === 0;
  if ($("level-panel").hidden) return;
  const rows = [{ label: "Gorliz", observations }, ...selected];
  const baseline = observations.find((point) => point.period === period)?.value;
  $("level-period").textContent = displayUnit ? `${period} (${displayUnit})` : period;
  $("level-rows").replaceChildren(...rows.map((entry, index) => {
    const row = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = entry.label;
    row.append(label);
    const value = entry.observations.find((point) => point.period === period)?.value;
    row.insertCell().textContent = value === undefined ? "Sin dato" : number.format(value);
    row.insertCell().textContent = index && value !== undefined && baseline !== undefined
      ? formatChange(value - baseline, isPercentage ? "p. p." : displayUnit)
      : "—";
    return row;
  }));
}

function changeBetween(start, end, relative) {
  if (!relative) return end - start;
  return start > 0 ? 100 * (end - start) / start : null;
}

function formatChange(value, unit) {
  if (value === null) return "—";
  return `${signed.format(value)}${unit ? ` ${unit}` : ""}`;
}

function renderChanges() {
  const start = $("change-start").value;
  const end = $("change-end").value;
  const relative = $("change-mode").value === "relative";
  const rows = visibleSeries.map((series) => {
    const first = series.observations.find(({ period }) => period === start).value;
    const last = series.observations.find(({ period }) => period === end).value;
    return { label: series.label, first, last, change: changeBetween(first, last, relative) };
  });
  const benchmark = rows[0].change;
  $("change-start-heading").textContent = start;
  $("change-end-heading").textContent = end;
  $("change-rows").replaceChildren(...rows.map((entry, index) => {
    const row = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = entry.label;
    row.append(label);
    const gap = index && entry.change !== null && benchmark !== null ? entry.change - benchmark : null;
    const values = [
      number.format(entry.first),
      number.format(entry.last),
      formatChange(entry.change, relative ? "%" : isPercentage ? "p. p." : displayUnit),
      formatChange(gap, relative || isPercentage ? "p. p." : displayUnit),
    ];
    for (const value of values) row.insertCell().textContent = value;
    return row;
  }));
  $("change-status").textContent = rows.some(({ change }) => change === null)
    ? "El cambio porcentual requiere un valor inicial mayor que cero."
    : isPercentage && !relative ? "Los cambios se expresan en puntos porcentuales." : "";
}

function updateChangePeriods() {
  const start = $("change-start");
  const end = $("change-end");
  const previousStart = start.value;
  const previousEnd = end.value;
  const comparable = visibleSeries.length > 1;
  const otherPeriods = visibleSeries.slice(1).map(({ observations }) =>
    new Set(observations.map(({ period }) => period)),
  );
  sharedPeriods = observations.map(({ period }) => period)
    .filter((period) => otherPeriods.every((periods) => periods.has(period)));
  const canCompare = comparable && sharedPeriods.length >= 2;
  $("change-controls").hidden = !canCompare;
  $("change-results").hidden = !canCompare;
  if (!canCompare) {
    start.replaceChildren();
    end.replaceChildren();
    $("change-status").textContent = comparable
      ? sharedPeriods.length === 1
        ? `Solo hay un periodo común (${sharedPeriods[0]}). Puedes comparar los valores del periodo en el gráfico.`
        : "No hay periodos comunes para todos los municipios con serie. Prueba con menos municipios."
      : "Selecciona un municipio con datos para comparar su cambio con Gorliz.";
    return;
  }
  start.replaceChildren(...sharedPeriods.slice(0, -1).map((period) => new Option(period, period)));
  end.replaceChildren(...sharedPeriods.slice(1).map((period) => new Option(period, period)));
  const endPeriod = sharedPeriods.slice(1).includes(previousEnd) ? previousEnd : sharedPeriods.at(-1);
  const endIndex = sharedPeriods.indexOf(endPeriod);
  end.value = endPeriod;
  start.value = sharedPeriods.slice(0, endIndex).includes(previousStart)
    ? previousStart
    : sharedPeriods[endIndex - 1];
  renderChanges();
}

function updateComparison() {
  const previousPeriod = $("period").value;
  const selected = comparisons.filter(({ code }) => pickedMunicipalities.has(code));
  visibleSeries = [
    { label: "Gorliz", color: "#135eb2", dash: [], observations },
    ...selected.filter((series) => series.observations.length),
  ];
  visiblePeriods = [...new Set(visibleSeries.flatMap((series) =>
    series.observations.map(({ period }) => period),
  ))].sort();
  $("period").replaceChildren(...visiblePeriods.map((period) => new Option(period, period)));
  const unavailable = selected.filter((item) => !item.observations.length).map((item) => item.label);
  $("compare-status").textContent = unavailable.length ? `Sin serie disponible: ${unavailable.join(", ")}.` : "";
  const csvParams = new URLSearchParams({ format: "csv" });
  for (const { code } of selected) csvParams.append("municipality", code);
  $("download").href = `${detailUrl(activeId)}?${csvParams}`;
  $("download").textContent = selected.length ? "Descargar comparación en CSV" : "Descargar CSV de Gorliz";
  updateChangePeriods();
  const defaultPeriod = activeView !== "explorar"
    ? sharedPeriods.at(-1) ?? observations.at(-1).period
    : visiblePeriods.at(-1);
  $("period").value = visiblePeriods.includes(previousPeriod) ? previousPeriod : defaultPeriod;
  showPoint();
}

function renderComparisonOptions() {
  $("compare-options").replaceChildren(...comparisons.map((municipality) => {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = pickedMunicipalities.has(municipality.code);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) pickedMunicipalities.add(municipality.code);
      else pickedMunicipalities.delete(municipality.code);
      updateComparison();
    });
    label.append(checkbox, municipality.label);
    return label;
  }));
}

function renderSeries(series) {
  observations = series.observations;
  displayUnit = seriesUnit(series);
  isPercentage = displayUnit === "%";
  comparisons = (series.comparisons ?? []).map((item, index) => ({
    ...item, label: item.label ?? item.name, color: comparisonColors[index],
    dash: [4 + index * 2, 4],
  }));
  $("series-title").textContent = indicatorName(series);
  $("open-indicator").href = indicatorLink(series.id);
  $("open-indicator").hidden = activeView === "indicador";
  if (activeView === "indicador") {
    $("indicator-title").textContent = indicatorName(series);
    const latest = observations.at(-1);
    const previous = observations.at(-2);
    if (latest) {
      const suffix = displayUnit ? ` ${displayUnit}` : "";
      $("indicator-latest").textContent = number.format(latest.value) + suffix;
      $("indicator-latest-period").textContent = `${latest.period} · ${series.source}`;
      $("indicator-change").textContent = previous
        ? formatChange(latest.value - previous.value, isPercentage ? "p. p." : displayUnit)
        : "—";
      $("indicator-change-period").textContent = previous
        ? `${previous.period} → ${latest.period}`
        : "Solo hay una observación";
      $("indicator-summary").hidden = false;
    }
  }
  $("series-source").textContent = series.source;
  $("series-note").textContent = series.note ?? "";
  $("series-note").hidden = !series.note;
  $("series-status").textContent = observations.length ? "" : "Sin observaciones publicadas.";
  if (!observations.length) return;
  $("period").replaceChildren();
  $("change-start").replaceChildren();
  $("change-end").replaceChildren();
  renderComparisonOptions();
  $("observations").replaceChildren(...observations.toReversed().map(({ period, value }) => {
    const row = document.createElement("tr");
    row.insertCell().textContent = period;
    row.insertCell().textContent = number.format(value);
    return row;
  }));
  $("download").hidden = false;
  $("reference").href = series.referenceUrl;
  $("reference").textContent = `Fuente oficial · ${series.source}`;
  const date = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeZone: "Europe/Madrid" });
  $("retrieved").textContent = `Datos descargados el ${date.format(new Date(series.retrievedAt))}`;
  $("series-data").hidden = false;
  updateComparison();
}

async function loadSeries(id) {
  detailRequest?.abort();
  const request = new AbortController();
  detailRequest = request;
  activeId = id;
  if (Object.hasOwn(selectedIndicators, activeView)) selectedIndicators[activeView] = id;
  markActive();
  $("series-status").textContent = "Cargando la serie…";
  $("series-data").hidden = true;
  $("series-note").hidden = true;
  $("download").hidden = true;
  $("open-indicator").hidden = true;
  if (activeView === "indicador") {
    $("indicator-title").textContent = "Indicador";
    $("indicator-summary").hidden = true;
  }
  try {
    const series = await get(`${detailUrl(id)}?compare=1`, request.signal);
    if (!request.signal.aborted) renderSeries(series);
  } catch {
    if (!request.signal.aborted) $("series-status").textContent = "No se pudo cargar el indicador. Puedes elegir otro en el catálogo.";
  }
}

function loadDashboard(container, metrics) {
  for (const { id, name, unit, detail } of metrics) {
    const button = document.createElement("button");
    const title = document.createElement("span");
    const value = document.createElement("strong");
    const source = document.createElement("small");
    const change = document.createElement("small");
    button.type = "button";
    button.className = "metric";
    button.dataset.id = id;
    button.setAttribute("aria-controls", "series-detail");
    title.className = "metric-name";
    title.textContent = name;
    value.textContent = "—";
    source.textContent = "Cargando…";
    change.className = "metric-change";
    change.hidden = true;
    button.append(title, value, source, change);
    button.addEventListener("click", () => {
      loadSeries(id);
      $("series-title").focus();
    });
    container.append(button);

    get(detailUrl(id)).then((series) => {
      const latest = series.observations.at(-1);
      const previous = series.observations.at(-2);
      source.textContent = latest ? `${series.source} · ${latest.period}` : "Sin observaciones publicadas";
      if (!latest) return;
      const metricUnit = unit ?? seriesUnit(series);
      value.textContent = `${number.format(latest.value)}${metricUnit ? ` ${metricUnit}` : ""}`;
      if (detail) {
        change.textContent = detail;
        change.hidden = false;
      }
      if (!previous) return;
      const delta = latest.value - previous.value;
      const variation = id === populationId && previous.value > 0
        ? percent.format(delta / previous.value)
        : formatChange(delta, metricUnit === "%" ? "p. p." : metricUnit);
      change.textContent = `${variation} · ${previous.period} → ${latest.period}`;
      change.hidden = false;
    }).catch(() => { source.textContent = "Dato no disponible"; });
  }
  markActive();
}

function seriesUnit(series) {
  if (series.unit) return series.unit;
  if (series.id.startsWith("ine:DPOP")) return "hab.";
  if (series.id === "eustat:PX_010302_cmnp_enac51.px") return "nacimientos";
  const suffix = series.name.match(/\(([^()]*)\)\s*$/)?.[1]?.trim();
  if (!suffix) return "";
  if (suffix.startsWith("%")) return "%";
  if (suffix === "p.p.") return "p. p.";
  return /^(?:kg|l\/hab|hab\.|vehiculos\/|vehículos\/|nº|m²|vol\.|‰)/i.test(suffix)
    ? suffix : "";
}

function showView() {
  const hash = window.location.hash;
  const contextMatch = /^#asistente\/([a-z-]+)$/.exec(hash);
  let indicatorId;
  if (hash.startsWith("#indicador/")) {
    try { indicatorId = decodeURIComponent(hash.slice("#indicador/".length)); } catch {}
  }
  const theme = themes.get(hash.slice(1));
  const view = contextMatch ? "asistente" : indicatorId ? "indicador" : theme ? hash.slice(1) : {
    "#vivienda": "vivienda", "#asistente": "asistente", "#asistente-vivienda": "asistente",
    "#explorar": "explorar", "#vivienda-catalogo": "explorar",
  }[hash] ?? (hash.startsWith("#indicador/") ? "explorar" : "general");
  const viewChanged = activeView !== view;
  if (viewChanged) {
    activeView = view;
    const section = theme ? "tema" : view;
    for (const id of ["general", "vivienda", "tema", "explorar", "asistente", "indicador"]) {
      $(id).hidden = id !== section;
    }
    for (const link of document.querySelectorAll(".main-nav a")) {
      const current = view === "indicador" ? "#explorar" : `#${view}`;
      if (link.hash === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    const detailContainers = { general: "general-detail", vivienda: "housing-detail", tema: "theme-detail", indicador: "indicator-detail" };
    if (detailContainers[section]) {
      $(detailContainers[section]).append($("series-detail"));
      $("series-detail").setAttribute("aria-labelledby", view === "indicador" ? "indicator-title" : "series-title");
    } else detailRequest?.abort();
    if (view === "vivienda" && !dashboardLoaded) {
      loadDashboard($("housing-metrics"), housingMetrics);
      dashboardLoaded = true;
    }
    if (theme) {
      $("theme-title").textContent = theme.name;
      $("theme-assistant").href = `#asistente/${view}`;
      $("theme-metrics").replaceChildren();
      loadDashboard($("theme-metrics"), theme.metrics);
    }
    if (view === "explorar") search();
    if (selectedIndicators[view]) loadSeries(selectedIndicators[view]);
    window.scrollTo(0, 0);
  }
  if (view === "asistente") {
    showAssistantContext(contextMatch?.[1] ?? (hash === "#asistente-vivienda" ? "vivienda" : ""));
  }
  if (view === "indicador" && (viewChanged || activeId !== indicatorId)) {
    loadSeries(indicatorId);
    $("indicator-title").focus();
  }
  if (hash === "#vivienda-catalogo") {
    showTopic(topics.find(({ name }) => name === "Vivienda"));
    $("explorar").scrollIntoView();
  }
  if (view === "asistente" || hash === "#vivienda" || hash === "#general") window.scrollTo(0, 0);
}

function showAssistantContext(context) {
  const slug = Object.hasOwn(assistantSuggestions, context) ? context : "";
  if (assistantContext === slug) return;
  assistantContext = slug;
  const topic = themes.get(slug)?.name ?? (slug === "vivienda" ? "Vivienda" : "General");
  const back = $("assistant-back");
  back.href = `#${slug || "general"}`;
  back.textContent = `← Volver a ${topic}`;
  back.hidden = !slug;
  $("assistant-examples-title").textContent = slug && slug !== "general"
    ? `Preguntas sugeridas · ${topic}`
    : "Preguntas sugeridas";
  const questions = assistantSuggestions[slug] ?? assistantSuggestions.general;
  $("assistant-question").placeholder = questions[0][1];
  $("assistant-examples").replaceChildren(...questions.map(([label, question]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => {
      $("assistant-question").value = question;
      $("assistant-question").focus();
    });
    return button;
  }));
}

function renderAssistantResult(result) {
  const section = document.createElement("section");
  section.className = "assistant-result";
  const title = document.createElement("h3");
  title.textContent = indicatorName({ id: result.id, name: result.title });
  section.append(title);
  const last = result.rows.findLast(({ values }) => values[0] !== null);
  if (last) {
    const summary = document.createElement("p");
    const value = (amount) => `${number.format(amount)}${result.unit ? ` ${result.unit}` : ""}`;
    const first = result.rows.find(({ values }) => values[0] !== null);
    const parts = [`Gorliz registró ${value(last.values[0])} en ${last.period}.`];
    const changeUnit = result.unit === "%" || /\([^)]*%[^)]*\)\s*$/.test(result.title)
      ? "p. p."
      : result.unit;
    if (first.period !== last.period) {
      parts.push(`En ${first.period} registró ${value(first.values[0])}. El cambio fue de ${formatChange(last.values[0] - first.values[0], changeUnit)}.`);
    }
    if (result.municipalities.length === 2 && last.values[1] !== null) {
      parts.push(`En ${last.period}, ${result.municipalities[1]} registró ${value(last.values[1])} (diferencia con Gorliz: ${formatChange(last.values[1] - last.values[0], changeUnit)}).`);
    }
    summary.textContent = parts.join(" ");
    section.append(summary);
  } else {
    const summary = document.createElement("p");
    summary.textContent = "La fuente no publica un valor de Gorliz para los periodos consultados.";
    section.append(summary);
  }
  const wrapper = document.createElement("div");
  wrapper.className = "table-scroll";
  wrapper.tabIndex = 0;
  wrapper.setAttribute("role", "region");
  wrapper.setAttribute("aria-label", result.title);
  const table = document.createElement("table");
  const header = table.createTHead().insertRow();
  for (const name of [result.unit ? `Periodo · ${result.unit}` : "Periodo", ...result.municipalities]) {
    const column = document.createElement("th");
    column.scope = "col";
    column.textContent = name;
    header.append(column);
  }
  const body = table.createTBody();
  for (const { period, values } of result.rows) {
    const row = body.insertRow();
    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = period;
    row.append(label);
    for (const value of values) row.insertCell().textContent = value === null ? "Sin dato" : number.format(value);
  }
  wrapper.append(table);
  section.append(wrapper);
  const source = document.createElement("p");
  source.className = "assistant-source";
  const link = document.createElement("a");
  link.href = result.url;
  link.textContent = result.source;
  source.append("Fuente oficial: ", link, ` · ${result.sourceId}`);
  section.append(source);
  if (result.note) {
    const note = document.createElement("p");
    note.className = "series-note";
    note.textContent = result.note;
    section.append(note);
  }
  const detail = document.createElement("a");
  detail.className = "button";
  detail.href = indicatorLink(result.id);
  detail.textContent = "Abrir indicador en el comparador";
  detail.addEventListener("click", () => {
    pickedMunicipalities.clear();
    for (const code of result.comparisonCodes) pickedMunicipalities.add(code);
  });
  section.append(detail);
  $("assistant-results").append(section);
}

$("assistant-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = $("assistant-question").value.trim();
  if (!question || $("assistant-send").disabled) return;
  $("assistant-send").disabled = true;
  $("assistant-results").replaceChildren();
  $("assistant-status").textContent = "Consultando los datos municipales…";
  try {
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ question, context: assistantContext }),
    });
    if (!response.ok) throw new Error("assistant_unavailable");
    const answer = await response.json();
    const status = answer.mode === "ai" ? "Pregunta interpretada con IA."
      : answer.reason === "unconfigured" ? "Consulta directa al catálogo. La IA está pendiente de configurar."
      : answer.reason === "quota" ? "Límite del servicio de IA alcanzado. Respuesta del catálogo."
      : "IA temporalmente no disponible. Respuesta del catálogo.";
    $("assistant-status").textContent = answer.results.length
      ? status
      : `${status} No he encontrado un indicador adecuado. Prueba con otro tema o con una pregunta de ejemplo.`;
    answer.results.forEach(renderAssistantResult);
  } catch {
    $("assistant-status").textContent = "No se pudo completar la consulta. Inténtalo otra vez.";
  } finally {
    $("assistant-send").disabled = false;
  }
});

$("query").addEventListener("input", () => {
  searchRequest?.abort();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(search, 180);
});
$("source").addEventListener("change", () => {
  clearTimeout(searchTimer);
  search();
});
for (const topic of topics) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = topic.name;
  button.setAttribute("aria-controls", "topic-content");
  button.addEventListener("click", () => showTopic(topic));
  $("topics").append(button);
}
showTopic(topics[0]);
$("period").addEventListener("change", showPoint);
$("change-start").addEventListener("change", () => {
  if ($("change-start").value >= $("change-end").value) {
    $("change-end").value = sharedPeriods[sharedPeriods.indexOf($("change-start").value) + 1];
  }
  renderChanges();
});
$("change-end").addEventListener("change", () => {
  if ($("change-end").value <= $("change-start").value) {
    $("change-start").value = sharedPeriods[sharedPeriods.indexOf($("change-end").value) - 1];
  }
  renderChanges();
});
$("change-mode").addEventListener("change", renderChanges);
$("nav-toggle").addEventListener("click", () => {
  const toggle = $("nav-toggle");
  toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
});
$("primary-nav").addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  const toggle = $("nav-toggle");
  if (toggle.getAttribute("aria-expanded") === "true") {
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus({ preventScroll: true });
  }
});
$("primary-nav").addEventListener("keydown", (event) => {
  const toggle = $("nav-toggle");
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  }
});
new ResizeObserver(drawChart).observe($("chart"));
loadDashboard($("dashboard-metrics"), dashboardMetrics);
window.addEventListener("hashchange", showView);
showView();
