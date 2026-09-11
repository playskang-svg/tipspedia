#!/usr/bin/env node
// content/ → dist/ 정적 사이트 빌드. 의존성 없음.
//   node scripts/build.mjs          빌드
//   node scripts/build.mjs --check  빌드 + 글자 수·출처 수 미달이면 실패(CI용)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { site, desks } from "../site.config.mjs";
import { readDoc, renderMarkdown, sourceCount, esc } from "../src/lib/content.mjs";
import * as T from "../src/templates.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = process.env.DIST_DIR ? path.resolve(process.env.DIST_DIR) : path.join(ROOT, "dist");
const CONTENT = process.env.CONTENT_DIR ? path.resolve(process.env.CONTENT_DIR) : path.join(ROOT, "content"); // 견본 빌드용
const CHECK = process.argv.includes("--check");
const MIN_CHARS = 2000;
const MIN_SOURCES = 2;
const kstNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul" }));

const problems = [];
const warn = (m) => problems.push(m);

// ── 글 읽기 ─────────────────────────────────────────────
const posts = [];
for (const desk of desks) {
  const dir = path.join(CONTENT, desk.key);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
    const doc = readDoc(path.join(dir, f));
    const d = doc.data;
    const rel = `content/${desk.key}/${f}`;
    for (const k of ["title", "slug", "desk", "date", "summary"]) if (!d[k]) warn(`${rel}: ${k} 없음`);
    if (d.slug && `${d.slug}.md` !== f) warn(`${rel}: slug(${d.slug})가 파일명과 다름`);
    if (d.desk !== desk.key) warn(`${rel}: desk(${d.desk})가 폴더(${desk.key})와 다름`);
    if (d.draft === "true") continue;
    const r = renderMarkdown(doc.body);
    Object.assign(doc, r, { sources: sourceCount(doc.body), chars: r.text.replace(/\s/g, "").length });
    if (doc.chars < MIN_CHARS) warn(`${rel}: 본문 ${doc.chars}자 (기준 ${MIN_CHARS}자)`);
    if (doc.sources < MIN_SOURCES) warn(`${rel}: 출처 ${doc.sources}곳 (기준 ${MIN_SOURCES}곳)`);
    posts.push(doc);
  }
}
posts.sort((a, b) => b.data.date.localeCompare(a.data.date) || a.data.title.localeCompare(b.data.title, "ko"));

const byDesk = Object.fromEntries(desks.map((d) => [d.key, posts.filter((p) => p.data.desk === d.key)]));
for (const list of Object.values(byDesk)) list.slice().reverse().forEach((p, i) => (p.no = i + 1)); // 오래된 글이 1번

const pages = [];
const pageCount = () => pages.length;

// ── 출력 ────────────────────────────────────────────────
fs.rmSync(DIST, { recursive: true, force: true });
const write = (rel, html) => {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};
const page = (urlPath, opts, { sitemap = true, lastmod } = {}) => {
  write(urlPath === "/" ? "index.html" : `${urlPath.slice(1)}.html`, T.layout({ path: urlPath, now: kstNow, ...opts }));
  if (sitemap) pages.push({ loc: site.url + (urlPath === "/" ? "/" : urlPath), lastmod: lastmod || kstNow.toISOString().slice(0, 10) });
};

// 홈
page("/", { title: site.title, description: site.description, body: T.homePage(posts, byDesk, kstNow) }, { lastmod: posts[0]?.data.date });

// 데스크 허브 — 글이 없어도 먼저 세운다(공통규칙 1)
for (const desk of desks) {
  const list = byDesk[desk.key];
  const total = Math.max(1, Math.ceil(list.length / site.pageSize));
  for (let p = 1; p <= total; p++) {
    const slice = list.slice((p - 1) * site.pageSize, p * site.pageSize);
    const urlPath = p === 1 ? `/${desk.key}` : `/${desk.key}/page/${p}`;
    page(urlPath, {
      title: p === 1 ? desk.title : `${desk.title} (${p}쪽)`,
      description: desk.lede,
      current: desk.key,
      body: T.deskPage(desk, slice, list, p, total),
      jsonld: [breadcrumb([[desk.label, `/${desk.key}`]])],
    }, { lastmod: list[0]?.data.date });
  }
}

// 글
for (const doc of posts) {
  const d = doc.data;
  const list = byDesk[d.desk];
  const i = list.indexOf(doc);
  const desk = T.deskOf(d.desk);
  const url = T.urlOf(doc);
  page(url, {
    title: d.title,
    description: d.summary,
    current: d.desk,
    type: "article",
    doc,
    body: T.articlePage(doc, { prev: list[i + 1], next: list[i - 1], related: list.filter((x) => x !== doc) }),
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: d.title,
        description: d.summary,
        datePublished: d.date,
        dateModified: d.updated || d.checked || d.date,
        inLanguage: "ko-KR",
        mainEntityOfPage: site.url + url,
        articleSection: desk.label,
        keywords: d.tags.join(", "),
        author: { "@type": "Organization", name: d.author || site.author, url: `${site.url}/about` },
        publisher: { "@type": "Organization", name: site.name, url: site.url, logo: { "@type": "ImageObject", url: `${site.url}/favicon.svg` } },
        ...(d.image ? { image: `${d.image}?auto=format&fit=crop&w=1200&q=75` } : {}),
      },
      breadcrumb([[desk.label, `/${desk.key}`], [d.title, url]]),
    ],
  }, { lastmod: d.updated || d.checked || d.date });
}

// 소개 · 아카이브 · 검색
page("/about", { title: "팁스피디아 소개 — 편집 기준과 다섯 데스크", description: "팁스피디아가 생활의 돈과 권리를 확인하는 기준과 다섯 개의 데스크를 소개합니다.", body: T.aboutPage(byDesk) });
page("/archive", { title: "아카이브 — 월별 발행 문서", description: "팁스피디아가 발행한 생활정보 문서를 달 단위로 모았습니다.", body: T.archivePage(posts) });
page("/search", { title: "검색", description: "팁스피디아 다섯 데스크의 글을 한 번에 검색합니다.", body: T.searchPage(), noindex: true }, { sitemap: false });

// 정책·안내 문서 (content/pages)
const pagesDir = path.join(ROOT, "content", "pages");
for (const f of fs.existsSync(pagesDir) ? fs.readdirSync(pagesDir).filter((f) => f.endsWith(".md")) : []) {
  const doc = readDoc(path.join(pagesDir, f));
  Object.assign(doc, renderMarkdown(doc.body));
  const slug = f.replace(/\.md$/, "");
  page(`/${slug}`, { title: doc.data.title, description: doc.data.summary || doc.data.title, body: T.docPage(doc) }, { lastmod: doc.data.date });
}

// 404
write("404.html", T.layout({ path: "/404", title: "문서를 찾을 수 없습니다", description: "주소가 바뀌었거나 삭제된 문서입니다.", body: T.notFoundPage(), noindex: true, now: kstNow }));

// 정적 자산
fs.cpSync(path.join(ROOT, "assets"), path.join(DIST, "assets"), { recursive: true });
if (fs.existsSync(path.join(ROOT, "public"))) fs.cpSync(path.join(ROOT, "public"), DIST, { recursive: true });

// 검색 색인
write("search-index.json", JSON.stringify({
  desks: desks.map(({ key, label, code, no }) => ({ key, label, code, no })),
  items: posts.map((p) => ({ url: T.urlOf(p), title: p.data.title, summary: p.data.summary, category: p.data.category || "", tags: p.data.tags, date: p.data.date, deskKey: p.data.desk, desk: T.deskOf(p.data.desk).label })),
}));

// RSS
const rfc822 = (iso) => new Date(`${iso}T09:00:00+09:00`).toUTCString();
write("rss.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(site.name)}</title>
<link>${site.url}</link>
<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
<description>${esc(site.description)}</description>
<language>ko</language>
${posts[0] ? `<lastBuildDate>${rfc822(posts[0].data.date)}</lastBuildDate>` : ""}
${posts.slice(0, 30).map((p) => `<item><title>${esc(p.data.title)}</title><link>${site.url}${T.urlOf(p)}</link><guid>${site.url}${T.urlOf(p)}</guid><pubDate>${rfc822(p.data.date)}</pubDate><category>${esc(T.deskOf(p.data.desk).label)}</category><description>${esc(p.data.summary)}</description></item>`).join("\n")}
</channel>
</rss>
`);

// sitemap · robots
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${p.loc}</loc><lastmod>${p.lastmod}</lastmod></url>`).join("\n")}
</urlset>
`);
// 애드센스 크롤러는 * 규칙을 따르지 않으므로 따로 열어 둔다
write("robots.txt", `User-agent: *\nAllow: /\nDisallow: /search\n\nUser-agent: Mediapartners-Google\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

function breadcrumb(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["홈", "/"], ...items].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + (p === "/" ? "/" : p) })),
  };
}

// ── 보고 ────────────────────────────────────────────────
if (pageCount() > site.pageCap) warn(`페이지 ${pageCount()}개 — 상한 ${site.pageCap}개 초과(공통규칙 3)`);
console.log(`[build] 글 ${posts.length}편 · 페이지 ${pageCount()}개 → dist/`);
for (const p of posts) console.log(`  ${p.chars >= MIN_CHARS ? "✓" : "✗"} ${String(p.chars).padStart(5)}자 · 출처 ${p.sources} · /${p.data.desk}/${p.data.slug}`);
if (problems.length) {
  console.log(`[build] 확인 필요 ${problems.length}건`);
  problems.forEach((m) => console.log("  - " + m));
  if (CHECK) process.exit(1);
}
