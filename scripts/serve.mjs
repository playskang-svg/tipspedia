#!/usr/bin/env node
// dist/ 미리보기 서버 — Firebase의 cleanUrls처럼 /money → money.html 로 푼다.
//   node scripts/serve.mjs [포트]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIST = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");
const PORT = Number(process.argv[2] || 5055);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".xml": "application/xml", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8" };

http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const candidates = p === "/" ? ["index.html"] : [p.slice(1), `${p.slice(1)}.html`, `${p.slice(1)}/index.html`];
  const hit = candidates.map((c) => path.join(DIST, c)).find((f) => f.startsWith(DIST) && fs.existsSync(f) && fs.statSync(f).isFile());
  const file = hit || path.join(DIST, "404.html");
  res.writeHead(hit ? 200 : 404, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, () => console.log(`[serve] http://localhost:${PORT}`));
