export async function fetchWithTimeout(url, options = {}) {
  const { timeoutMs = 15_000, ...fetchOptions } = options;
  const signal = AbortSignal.timeout(timeoutMs);
  return fetch(url, {
    ...fetchOptions,
    signal,
    headers: {
      accept: "application/json, text/plain;q=0.9, */*;q=0.8",
      ...fetchOptions.headers,
    },
  });
}

export async function fetchJson(url, options = {}) {
  const response = await fetchWithTimeout(url, options);
  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.text();
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText} (${url})`);
  }
  if (!contentType.toLowerCase().includes("json")) {
    throw new Error(`La respuesta no es JSON (content-type: ${contentType || "desconocido"})`);
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new Error("La fuente devolvió JSON no válido");
  }
}

export async function postJson(url, payload, options = {}) {
  return fetchJson(url, {
    ...options,
    method: "POST",
    headers: { "content-type": "application/json", ...options.headers },
    body: JSON.stringify(payload),
  });
}
