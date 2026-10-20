// sitemap.xml에 넣을 lastmod를 content/ 프론트매터에서 직접 읽는다.
// astro.config.mjs 평가 시점에 동작해야 해서 콘텐츠 컬렉션 API 대신 파일을 바로 읽는다.
import fs from "node:fs";
import path from "node:path";

function parseFrontmatter(raw) {
  const m = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*"?([^"\n]*?)"?\s*$/);
    if (kv) data[kv[1]] = kv[2].trim();
  }
  return data;
}

/** frontmatter에 `noindex: true`인 글의 URL 경로(/desk/slug) 집합. sitemap에서 뺀다. */
export function buildNoindexPaths(rootDir, deskKeys) {
  const set = new Set();
  for (const desk of deskKeys) {
    const dir = path.join(rootDir, "content", desk);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
      const d = parseFrontmatter(fs.readFileSync(path.join(dir, f), "utf8"));
      if (d.slug && d.noindex === "true") set.add(`/${desk}/${d.slug}`);
    }
  }
  return set;
}

/** @returns {Map<string, string>} URL 경로(/desk/slug) → YYYY-MM-DD */
export function buildLastmodMap(rootDir, deskKeys) {
  const map = new Map();
  const allDates = [];
  for (const desk of deskKeys) {
    const dir = path.join(rootDir, "content", desk);
    if (!fs.existsSync(dir)) continue;
    const deskDates = [];
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
      const raw = fs.readFileSync(path.join(dir, f), "utf8");
      const d = parseFrontmatter(raw);
      if (!d.slug || !d.date) continue;
      const lastmod = d.updated || d.checked || d.date;
      map.set(`/${desk}/${d.slug}`, lastmod);
      deskDates.push(d.date);
      allDates.push(d.date);
    }
    deskDates.sort();
    if (deskDates.length) map.set(`/desks/${desk}`, deskDates[deskDates.length - 1]);
  }
  allDates.sort();
  if (allDates.length) map.set("/", allDates[allDates.length - 1]);
  return map;
}
