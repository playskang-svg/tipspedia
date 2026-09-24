#!/usr/bin/env node
// content/ 글자 수·출처 수 게이트. CI에서 astro build 앞에 돌린다.
//   node scripts/check-content.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { desks, site } from "../site.config.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIN_CHARS = 2000;
const MIN_SOURCES = 2;

const problems = [];
const warn = (m) => problems.push(m);

function parseFrontmatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return null;
  const data = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*"?([^"\n]*?)"?\s*$/);
    if (kv) data[kv[1]] = kv[2].trim();
  }
  return { data, body: m[2].trim() };
}

function sourceCount(md) {
  const m = md.split(/^##\s+확인한 출처\s*$/m)[1];
  return m ? (m.match(/^\s*-\s+/gm) || []).length : 0;
}

function charCount(md) {
  // 표·인용부호 등 마크다운 기호를 대략 제거한 뒤 공백 제외 글자 수를 센다(원본 build.mjs와 동일 기준).
  const plain = md.replace(/^#{1,3}\s+/gm, "").replace(/\*\*|`/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  return plain.replace(/\s/g, "").length;
}

let total = 0;
for (const desk of desks) {
  const dir = path.join(ROOT, "content", desk.key);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
    const rel = `content/${desk.key}/${f}`;
    const raw = fs.readFileSync(path.join(dir, f), "utf8").replace(/\r\n/g, "\n");
    const doc = parseFrontmatter(raw);
    if (!doc) { warn(`${rel}: frontmatter 없음`); continue; }
    const d = doc.data;
    for (const k of ["title", "slug", "desk", "date", "summary"]) if (!d[k]) warn(`${rel}: ${k} 없음`);
    if (d.slug && `${d.slug}.md` !== f) warn(`${rel}: slug(${d.slug})가 파일명과 다름`);
    if (d.desk !== desk.key) warn(`${rel}: desk(${d.desk})가 폴더(${desk.key})와 다름`);
    if (d.draft === "true") continue;
    total++;
    const chars = charCount(doc.body);
    const sources = sourceCount(doc.body);
    if (chars < MIN_CHARS) warn(`${rel}: 본문 ${chars}자 (기준 ${MIN_CHARS}자)`);
    if (sources < MIN_SOURCES) warn(`${rel}: 출처 ${sources}곳 (기준 ${MIN_SOURCES}곳)`);
  }
}

console.log(`[check-content] 글 ${total}편 확인`);
if (problems.length) {
  console.log(`[check-content] 확인 필요 ${problems.length}건`);
  problems.forEach((m) => console.log("  - " + m));
  process.exit(1);
}
console.log(`[check-content] 이상 없음 (기준 ${MIN_CHARS}자 · 출처 ${MIN_SOURCES}곳, 상한 ${site.pageCap}페이지는 astro build 로그에서 확인)`);
