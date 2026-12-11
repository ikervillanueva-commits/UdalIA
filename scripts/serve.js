import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import worker from "../src/worker.js";

try {
  process.loadEnvFile(new URL("../.dev.vars", import.meta.url));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const port = Number(process.env.PORT ?? 8787);
const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/panel.js", ["panel.js", "text/javascript"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/manifest.webmanifest", ["manifest.webmanifest", "application/manifest+json"]],
  ["/icons/udalia-192.png", ["icons/udalia-192.png", "image/png"]],
  ["/icons/udalia-512.png", ["icons/udalia-512.png", "image/png"]],
]);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const asset = assets.get(url.pathname);
    if (asset && (req.method === "GET" || req.method === "HEAD")) {
      const [filename, mime] = asset;
      const body = await readFile(new URL(`../public/${filename}`, import.meta.url));
      res.writeHead(200, { "content-type": mime.startsWith("image/") ? mime : `${mime}; charset=utf-8` });
      res.end(req.method === "HEAD" ? undefined : body);
      return;
    }
    let body;
    if (req.method === "POST" && ["/api/assistant", "/api/housing-assistant"].includes(url.pathname)) {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 8192) {
          res.writeHead(413, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: "question_too_long" }));
          return;
        }
        chunks.push(chunk);
      }
      body = Buffer.concat(chunks);
    }
    const response = await worker.fetch(new Request(url, { method: req.method, headers: req.headers, body }), process.env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(req.method === "HEAD" ? undefined : await response.text());
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.writeHead(500, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "internal_error" }));
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`UdalIA disponible en http://127.0.0.1:${port}/`);
});
