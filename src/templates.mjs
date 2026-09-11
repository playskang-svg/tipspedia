import { site, desks, infoPages } from "../site.config.mjs";
import { esc } from "./lib/content.mjs";
import { KO_MONTHS, koDate, solarTerm } from "./lib/korean-date.mjs";

// 낙관 — 붉은 인주 도장. 데스크 낙관은 오방색을 쓴다.
const seal = (ch, color = "", cls = "") => `<span class="seal${cls ? ` ${cls}` : ""}"${color ? ` style="--seal:${color}"` : ""} aria-hidden="true">${ch}</span>`;
export const deskSeal = (desk, cls = "") => seal(desk.seal, desk.color, cls);

export const deskOf = (key) => desks.find((d) => d.key === key);
export const urlOf = (doc) => `/${doc.data.desk}/${doc.data.slug}`;
const abs = (p) => site.url + (p === "/" ? "" : p);

function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 86400000 + 1) / 7);
}

// ── 이미지 ─────────────────────────────────────────────
function img(doc, w, cls = "", eager = false) {
  const { image, imageAlt } = doc.data;
  const desk = deskOf(doc.data.desk);
  // 사진이 없으면 창살 무늬 위에 데스크 낙관과 이름을 찍는다
  if (!image) return `<div class="ph lattice ${cls}" aria-hidden="true"><span class="ph-mark">${desk ? deskSeal(desk, "lg") : ""}<b>${desk?.label || site.name}</b><span class="ph-code">${desk?.code || "TIPS"}</span></span></div>`;
  const u = (x) => `${image}${image.includes("?") ? "&" : "?"}auto=format&fit=crop&w=${x}&q=72`;
  return `<div class="ph ${cls}"><img src="${u(w)}" srcset="${u(Math.round(w / 2))} ${Math.round(w / 2)}w, ${u(w)} ${w}w, ${u(w * 2)} ${w * 2}w" sizes="(max-width: 760px) 100vw, ${w}px" alt="${esc(imageAlt || "")}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
}

function credit(doc) {
  const { imageCredit, imageCreditUrl } = doc.data;
  if (!imageCredit) return "";
  return `<p class="credit">사진 · ${imageCreditUrl ? `<a href="${esc(imageCreditUrl)}" rel="noopener" target="_blank">${esc(imageCredit)}</a>` : esc(imageCredit)} · Unsplash</p>`;
}

// ── 공통 틀 ────────────────────────────────────────────
export function layout({ path, title, description, body, current, type = "website", doc, jsonld = [], noindex = false, now }) {
  const pageTitle = title === site.title ? title : `${title} | ${site.name}`;
  const canonical = abs(path);
  const ogImage = doc?.data.image ? `${doc.data.image}?auto=format&fit=crop&w=1200&h=630&q=75` : "";
  const week = isoWeek(now);
  const today = `${koDate(now)} · ${solarTerm(now)}`;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.name,
      alternateName: [site.latin.join(""), `${site.name} ${site.subtitle}`],
      url: site.url,
      inLanguage: "ko-KR",
      potentialAction: { "@type": "SearchAction", target: `${site.url}/search?q={q}`, "query-input": "required name=q" },
    },
    ...jsonld,
  ];
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="google-adsense-account" content="${site.adsenseClient}">
<meta name="naver-site-verification" content="${site.naverSiteVerification}">
<meta name="google-site-verification" content="${site.googleSiteVerification}">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="ko_KR">
${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<link rel="alternate" type="application/rss+xml" title="${site.name}" href="/rss.xml">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;600;700&family=Noto+Serif+KR:wght@600;700;900&display=swap">
<link rel="stylesheet" href="/assets/site.css?v=${now.getTime().toString(36)}">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join("\n")}
</head>
<body>
<a class="sr-only" href="#main">본문 바로가기</a>
<div class="saekdong" aria-hidden="true"></div>
<div class="util"><div class="wrap"><span>TIPSPEDIA · 제${week}호</span><span class="mid">${site.tagline}</span><span>${today}</span></div></div>
<header class="masthead"><div class="wrap">
  <a class="brand" href="/" aria-label="${site.name} ${site.subtitle} 홈"><span class="logo"><b>${site.latin[0]}</b><i>${site.latin[1]}</i></span>${seal("꿀<br>팁", "", "logo-seal")}<span class="subtitle">${site.subtitle}</span></a>
  <nav class="nav" aria-label="데스크">${desks.map((d) => `<a href="/${d.key}"${current === d.key ? ' aria-current="page"' : ""}>${d.label}</a>`).join("")}</nav>
  <div class="tools"><a href="/search">SEARCH</a></div>
</div></header>
<main id="main" class="wrap">
${body}
</main>
<footer class="foot"><div class="wrap">
  <div class="grid">
    <div><span class="label ink">TIPSPEDIA · ${site.subtitle}</span><p class="brand-line">${esc(site.statement).replace("\n", "<br>")}</p></div>
    <div><span class="label ink">DESKS</span><ul>${desks.map((d) => `<li><a href="/${d.key}">${d.label}</a></li>`).join("")}</ul></div>
    <div><span class="label ink">INFORMATION</span><ul>${infoPages.map((p) => `<li><a href="/${p.slug}">${p.label}</a></li>`).join("")}</ul></div>
    <div class="rss"><span class="label ink">SUBSCRIBE</span><p>새 글이 올라오면 RSS 리더에서 바로 받아 볼 수 있습니다.</p><a class="feed" href="/rss.xml">tipspedia.kr/rss.xml<span>RSS ↗</span></a></div>
  </div>
  <div class="bar"><span>© ${now.getFullYear()} ${site.latin.join("")}</span><span class="ko">대한민국 서울 ${seal("팁", "", "sm")}</span><span><a href="/privacy">PRIVACY</a> · <a href="/terms">TERMS</a></span></div>
</div></footer>
</body>
</html>
`;
}

const catTabs = (items, all = "ALL") => {
  const cats = [...new Set(items.map((d) => d.data.category).filter(Boolean))];
  return `<div class="row tabs" data-filter>
  <button type="button" aria-pressed="true" data-cat="">${all}</button>
  ${cats.map((c) => `<button type="button" aria-pressed="false" data-cat="${esc(c)}">${esc(c)} <span class="n">${items.filter((d) => d.data.category === c).length}</span></button>`).join("")}
</div>`;
};

const filterScript = `<script>
document.querySelectorAll("[data-filter]").forEach(function (bar) {
  var scope = document.querySelector(bar.getAttribute("data-scope") || "[data-items]");
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]"); if (!b || !scope) return;
    bar.querySelectorAll("[data-cat]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    var c = b.getAttribute("data-cat");
    scope.querySelectorAll("[data-category]").forEach(function (it) { it.hidden = !!c && it.getAttribute("data-category") !== c; });
  });
});
</script>`;

function pager(desk, page, pages) {
  if (pages <= 1) return "";
  const href = (p) => (p === 1 ? `/${desk.key}` : `/${desk.key}/page/${p}`);
  return `<nav class="pager" aria-label="페이지">${page > 1 ? `<a href="${href(page - 1)}" aria-label="이전">‹</a>` : ""}${Array.from({ length: pages }, (_, i) => `<a href="${href(i + 1)}"${i + 1 === page ? ' aria-current="page"' : ""}>${i + 1}</a>`).join("")}${page < pages ? `<a href="${href(page + 1)}" aria-label="다음">›</a>` : ""}</nav>`;
}

const listFoot = (desk, page, pages, total) => `<div class="list-foot"><span class="label">${desk.code} DESK · ${total} FILES · 확인일 순 정리</span>${pager(desk, page, pages)}</div>`;

// ── 데스크 목록 5종 ─────────────────────────────────────
function deskHead(desk, items, total) {
  const latest = items[0]?.data.date || "";
  return `<section class="row head" style="--desk:${desk.color}">
  <span class="label">${deskSeal(desk)} ${desk.no} / ${desk.code} DESK</span>
  <h1 class="display">${esc(desk.heading)}</h1>
  <div><p class="desc">${esc(desk.lede)}</p>
  <div class="stats"><div><span class="label muted">문서</span><b>${total}</b></div><div><span class="label muted">최근 확인</span><b>${esc(latest)}</b></div></div></div>
</section>`;
}

const layouts = {
  insight(desk, items, all) {
    const cats = [...new Set(all.map((d) => d.data.category).filter(Boolean))];
    return `<section class="row split">
  <aside>
    <div class="side-block"><span class="label">FILTER BY TOPIC</span>
      <ul class="side-list" data-filter data-scope="[data-items]">
        <li><button type="button" aria-pressed="true" data-cat=""><span>전체</span><span class="n">${all.length}</span></button></li>
        ${cats.map((c) => `<li><button type="button" aria-pressed="false" data-cat="${esc(c)}"><span>${esc(c)}</span><span class="n">${all.filter((d) => d.data.category === c).length}</span></button></li>`).join("")}
      </ul></div>
    <form class="side-block" action="/search" role="search"><span class="label">SEARCH ARCHIVE</span>
      <div class="side-search"><input name="q" placeholder="키워드 입력" aria-label="검색어"><button aria-label="검색">↗</button></div></form>
    <p class="side-note"><span class="label">EDITOR'S NOTE</span><br>${esc(desk.note)}</p>
  </aside>
  <div class="main">
    <div class="list-head"><h2>All ${desk.code.toLowerCase()} files</h2><span class="meta">최신순</span></div>
    <div data-items>
    ${items.map((d) => `<a class="ins-item" href="${urlOf(d)}" data-category="${esc(d.data.category)}">
      ${img(d, 448)}
      <div><div class="cat"><span class="label">${esc(d.data.category)}</span><span class="meta">${esc(d.data.date)}</span></div>
      <h3>${esc(d.data.title)}</h3><p>${esc(d.data.summary)}</p>
      <span class="meta">BY ${esc(d.data.author || site.author)} · 확인 ${esc(d.data.checked || d.data.date)}</span></div>
      <span class="arrow" aria-hidden="true">↗</span></a>`).join("\n")}
    </div>
  </div>
</section>`;
  },
  research(desk, items) {
    return `${catTabs(items, "ALL RULES")}
<section class="row" data-items>
${items.map((d, i) => `<a class="rs-item" href="${urlOf(d)}" data-category="${esc(d.data.category)}">
  <div class="no"><b>RULE / ${d.no}</b><span class="label">${esc(d.data.category)}</span></div>
  <div class="body"><span class="meta">RULE NOTE · ${esc(d.data.date)}</span><h3>${esc(d.data.title)}</h3><p>${esc(d.data.summary)}</p>
  <span class="meta">확인 ${esc(d.data.checked || d.data.date)} · 출처 ${d.sources}곳</span></div>
  ${img(d, 420)}
  <span class="more go">Open</span></a>`).join("\n")}
</section>`;
  },
  mosaic(desk, items) {
    return `${catTabs(items, "ALL ALERTS")}
<section class="row mosaic" data-items>
${items.map((d) => `<a class="mc" href="${urlOf(d)}" data-category="${esc(d.data.category)}">
  <div class="mc-media">${img(d, 900)}<span class="label code">ALERT ${d.no} / ${esc(d.data.category)}</span></div>
  <div class="mc-body"><div class="top"><span class="meta">${esc(d.data.date)}</span><span class="meta">신고 ${esc((d.data.report || "").split(/[,·(]/)[0])}</span></div>
  <h3>${esc(d.data.title)}</h3><p>${esc(d.data.summary)}</p>
  <div class="bottom"><span class="meta">확인 ${esc(d.data.checked || d.data.date)}</span><span class="more">Read alert</span></div></div></a>`).join("\n")}
</section>`;
  },
  people(desk, items) {
    return `${catTabs(items, "ALL DOCUMENTS")}
<section class="row" data-items>
${items.map((d) => `<a class="pp-item" href="${urlOf(d)}" data-category="${esc(d.data.category)}">
  <span class="label ink no">D / ${d.no}</span>${img(d, 604)}
  <div class="body"><span class="label">${esc(d.data.category)} · ${esc(d.data.where || "")}</span><h3>${esc(d.data.title)}</h3><p>${esc(d.data.summary)}</p>
  <div class="facts">${d.data.cost ? `<span class="meta">수수료 <b>${esc(d.data.cost)}</b></span>` : ""}${d.data.need ? `<span class="meta">준비물 <b>${esc(d.data.need)}</b></span>` : ""}</div>
  <div class="bottom"><span class="meta">${esc(d.data.date)}</span><span class="more">Read guide</span></div></div></a>`).join("\n")}
</section>`;
  },
  news(desk, items) {
    return `${catTabs(items, "ALL NEWS")}
<section class="row">
<div class="nw-head"><span class="label muted">DATE / TYPE</span><span class="label muted">RELEASE</span><span class="label muted">SOURCE</span><span class="label muted">FILE</span></div>
<div data-items>
${items.map((d) => `<a class="nw-item" href="${urlOf(d)}" data-category="${esc(d.data.category)}">
  <div class="date"><span class="label ink">${esc(d.data.date)}</span><span class="label">${esc(d.data.type || d.data.category)}</span></div>
  <div><h3>${esc(d.data.title)}</h3><p>${esc(d.data.summary)}</p></div>
  <span class="src">${esc(d.data.source || "")}</span><span class="more">Read</span></a>`).join("\n")}
</div>
</section>`;
  },
};

export function deskPage(desk, pageItems, allItems, page, pages) {
  return `<div class="sheet">
${deskHead(desk, allItems, allItems.length)}
${allItems.length ? layouts[desk.layout](desk, pageItems, allItems) : `<section class="row"><p class="search-note">첫 글을 준비하고 있습니다.</p></section>`}
${listFoot(desk, page, pages, allItems.length)}
</div>
${filterScript}`;
}

// ── 글 상세 ────────────────────────────────────────────
function deskStrip(doc) {
  const d = doc.data;
  const cells =
    doc.data.desk === "phishing"
      ? [["PATTERN · 수법", d.pattern], ["RESPONSE · 바로 할 일", d.response], ["REPORT · 신고", d.report]]
      : doc.data.desk === "documents"
        ? [["WHERE · 발급처", d.where], ["COST · 수수료", d.cost], ["NEED · 준비물", d.need]]
        : null;
  if (!cells || !cells.some(([, v]) => v)) return "";
  return `<section class="row strip">${cells.map(([k, v]) => `<div><span class="label">${k}</span><p>${esc(v || "-")}</p></div>`).join("")}</section>`;
}

export function articlePage(doc, { prev, next, related }) {
  const d = doc.data;
  const desk = deskOf(d.desk);
  return `<article class="sheet">
<header class="row art-head">
  <div>
    <div class="crumbs"><a class="label" href="/${desk.key}">← ${desk.label}</a><span class="label ink">${esc(d.category)}</span><span class="meta">${esc(d.date)}</span></div>
    <h1>${esc(d.title)}</h1>
    <p class="dek">${esc(d.summary)}</p>
  </div>
  <aside>
    <span class="label muted" style="text-align:right">${desk.code} NO. ${doc.no}</span>
    <div class="kv">
      <div><span class="label muted">WRITER</span><b>${esc(d.author || site.author)}</b></div>
      <div><span class="label muted">CHECKED</span><b>${esc(d.checked || d.date)}</b></div>
      <div><span class="label muted">SOURCES</span><b>${doc.sources}곳</b></div>
    </div>
  </aside>
</header>
<figure class="row figure" style="margin:0">${img(doc, 1216, "", true)}${credit(doc)}</figure>
${deskStrip(doc)}
<div class="row art-body">
  <nav class="toc" aria-label="목차"><span class="label">IN THIS FILE</span>
    <ol>${doc.toc.map((t) => `<li><a href="#${t.id}">${esc(t.text)}</a></li>`).join("")}</ol>
    <div class="tools"><button type="button" data-copy>COPY LINK</button><button type="button" onclick="print()">PRINT</button></div>
  </nav>
  <div class="prose">${doc.html}</div>
  <aside class="aside">
    <span class="label">EDITOR'S NOTE</span>
    <p>이 글의 금액·기한·절차는 ${esc(d.checked || d.date)}에 아래 공식 출처로 확인했습니다. 제도는 바뀔 수 있으니 신청 전 해당 기관에서 한 번 더 확인하세요.</p>
    ${d.keyline ? `<span class="label">KEY LINE</span><p class="key">${esc(d.keyline)}</p>` : ""}
  </aside>
</div>
<footer class="row art-foot">
  <div><span class="label muted">FILED UNDER</span><div class="tags">${d.tags.map((t) => `<a href="/search?q=${encodeURIComponent(t)}">#${esc(t)}</a>`).join("")}</div></div>
  <nav><a class="label ink" href="/${desk.key}">${desk.label} 목록</a><a class="label ink" href="/archive">ARCHIVE</a></nav>
</footer>
${next || prev ? `<div class="row hair art-next">${next ? `<a href="${urlOf(next)}"><span class="label">NEXT</span><b>${esc(next.data.title)}</b></a>` : `<a href="${urlOf(prev)}"><span class="label">PREVIOUS</span><b>${esc(prev.data.title)}</b></a>`}</div>` : ""}
<div class="row correction"><span class="label">CORRECTION</span><p>틀린 내용이나 바뀐 제도를 발견하셨다면 알려 주세요. 확인한 뒤 고치고 수정일을 남깁니다.</p><a class="more" href="mailto:${site.email}?subject=${encodeURIComponent(`[정정] ${d.title}`)}">정정 요청</a></div>
</article>
${related.length ? `<section class="sheet" style="margin-top:64px;border-top:1px solid var(--ink)"><div class="sec-title"><span class="label">MORE FROM ${desk.code}</span><h2>${desk.label}의 다른 글</h2></div>
<div class="row cols" style="--n:${Math.min(related.length, 3)}">${related.slice(0, 3).map((r) => `<a href="${urlOf(r)}"><span class="label">${esc(r.data.category)}</span><h3>${esc(r.data.title)}</h3><p>${esc(r.data.summary)}</p></a>`).join("")}</div></section>` : ""}
<script>document.querySelector("[data-copy]")?.addEventListener("click",function(e){navigator.clipboard&&navigator.clipboard.writeText(location.href).then(function(){e.target.textContent="COPIED";});});</script>`;
}

// ── 홈 ─────────────────────────────────────────────────
export function homePage(all, byDesk, now) {
  const lead = all.find((d) => d.data.lead === "true") || all[0]; // frontmatter lead: true 로 편집자가 고른다
  const month = now.getMonth();
  const thisMonth = all.filter((d) => d.data.date.slice(0, 7) === now.toISOString().slice(0, 7));
  return `<div class="sheet">
<section class="row head">
  <span class="label">${site.subtitle} / NEWSROOM</span>
  <h1 class="display">몰라서 놓친 돈과 권리를 확인해서 알려드립니다.</h1>
  <div><p class="desc">${esc(site.description)}</p>
  <div class="stats"><div><span class="label muted">발행</span><b>${all.length}편</b></div><div><span class="label muted">데스크</span><b>${desks.length}</b></div><div><span class="label muted">원칙</span><b>출처 공개</b></div></div></div>
</section>
${lead ? `<section class="row lead">
  <a href="${urlOf(lead)}" aria-hidden="true" tabindex="-1">${img(lead, 760, "", true)}</a>
  <div class="body"><span class="label">LATEST · ${deskOf(lead.data.desk).label}</span>
  <h2><a href="${urlOf(lead)}">${esc(lead.data.title)}</a></h2><p>${esc(lead.data.summary)}</p>
  <div class="bottom"><span class="meta">확인 ${esc(lead.data.checked || lead.data.date)} · 출처 ${lead.sources}곳</span><a class="more" href="${urlOf(lead)}">Read</a></div></div>
</section>` : ""}
<section class="row sec-title"><span class="label">FIVE DESKS</span><h2>다섯 개의 데스크</h2></section>
<section class="row cols" style="--n:5">
${desks.map((d) => `<div class="desk-col" style="--desk:${d.color}"><span class="label">${deskSeal(d)} ${d.no}</span><h3 class="lg"><a href="/${d.key}">${d.label}</a></h3><p>${esc(d.lede)}</p>
<ul class="picks">${(byDesk[d.key] || []).slice(0, 2).map((x) => `<li><a href="${urlOf(x)}"><span class="meta">${esc(x.data.date)}</span><b>${esc(x.data.title)}</b></a></li>`).join("")}</ul>
<p style="margin-top:14px"><a class="more" href="/${d.key}">All ${d.code}</a></p></div>`).join("")}
</section>
<a class="row month" href="/archive"><span class="mm">${String(month + 1).padStart(2, "0")}</span><span class="mt"><b>${KO_MONTHS[month]} <small>${solarTerm(now)} 무렵</small></b><span>이번 달 새로 확인한 생활 기록</span></span><span class="label ink cnt">${thisMonth.length} FILES</span></a>
<section class="row sec-title"><span class="label">EDITORIAL STANDARDS</span><h2>네 가지 기준</h2></section>
<section class="row cols" style="--n:4">
${STANDARDS.map((s, i) => `<div><span class="label">0${i + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("")}
</section>
</div>`;
}

export const STANDARDS = [
  ["확인한 것만 씁니다.", "금액·기한·절차·연락처는 정부와 공공기관, 법령과 고시에서 확인한 값만 적습니다."],
  ["확인일과 출처를 남깁니다.", "모든 글 끝에 열어 본 공식 페이지와 확인한 날짜를 공개합니다."],
  ["판단은 창구에 맡깁니다.", "개별 분쟁과 법률·금융 판단이 필요한 대목은 공식 상담 창구를 안내합니다."],
  ["바뀌면 고칩니다.", "제도가 바뀌거나 틀린 곳을 알게 되면 글을 고치고 수정일을 남깁니다."],
];

// ── 소개 ───────────────────────────────────────────────
export function aboutPage(byDesk) {
  return `<div class="sheet">
<section class="row head">
  <span class="label">ABOUT TIPSPEDIA</span>
  <h1 class="display">생활의 다음 선택을 위해 확인한 것만 기록합니다.</h1>
  <p class="desc">팁스피디아는 몰라서 놓치기 쉬운 생활의 돈과 권리 — 환급금, 환불과 배상 기준, 사기 대응, 서류 발급, 달라지는 제도 — 를 공식 출처로 확인해 정리하는 생활정보 뉴스룸입니다.</p>
</section>
<section class="row sec-title"><span class="label">EDITORIAL PRINCIPLES</span><h2>기록의 네 가지 기준</h2></section>
<section class="row cols" style="--n:4">${STANDARDS.map((s, i) => `<div><span class="label">0${i + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join("")}</section>
<section class="row sec-title"><span class="label">FIVE DESKS</span><h2>서로 다른 다섯 개의 데스크</h2></section>
<section class="row cols" style="--n:5">${desks.map((d) => `<a href="/${d.key}" style="--desk:${d.color}"><span class="label">${deskSeal(d)} ${d.no}</span><h3 class="lg">${d.label}</h3><p>${esc(d.lede)}</p><p style="margin-top:14px"><span class="meta">${(byDesk[d.key] || []).length} FILES</span></p></a>`).join("")}</section>
<section class="row sec-title"><span class="label">OPERATION</span><h2>누가, 어떻게 운영하나</h2></section>
<section class="row cols" style="--n:4">
  <div><span class="label">운영</span><h3>${site.author}</h3><p>${site.name}(${site.url.replace("https://", "")})는 편집팀이 직접 운영하는 독립 생활정보 매체입니다. 특정 기관·기업과 제휴하지 않습니다.</p></div>
  <div><span class="label">개설</span><h3>2026년 9월</h3><p>다섯 데스크의 글을 공식 출처로 확인해 발행하고, 제도가 바뀌면 고친 날짜를 남깁니다.</p></div>
  <div><span class="label">작성 방식</span><h3>확인 후 발행</h3><p>자료 조사와 초안에 AI 도구를 쓰되, 금액·기한·절차는 공식 페이지를 열어 확인한 것만 싣습니다. 자세한 기준은 <a href="/editorial">편집 원칙</a>에 있습니다.</p></div>
  <div><span class="label">연락</span><h3><a href="mailto:${site.email}">${site.email}</a></h3><p>정정·제보·문의는 메일로 받습니다. 개별 법률·금융 상담은 하지 않고 공식 창구를 안내합니다.</p></div>
</section>
<section class="row contact"><span class="label">CONTACT</span><h2>제보와 정정 요청</h2><p>바뀐 제도, 틀린 내용, 다뤘으면 하는 주제를 알려 주세요. 확인 절차를 거쳐 반영합니다.</p><a class="more" href="/contact">문의하기</a></section>
</div>`;
}

// ── 아카이브 ───────────────────────────────────────────
export function archivePage(all) {
  const years = [...new Set(all.map((d) => d.data.date.slice(0, 4)))];
  const months = [...new Set(all.map((d) => d.data.date.slice(0, 7)))];
  return `<div class="sheet">
<section class="row head">
  <span class="label">${years[0] || ""} / DOCUMENT ARCHIVE</span>
  <h1 class="display">발행한 생활 기록을 달 단위로 보관합니다.</h1>
  <p class="desc">몰라서 놓치는 생활의 돈과 권리, 확인한 기록</p>
</section>
<div class="row tabs">${years.map((y, i) => `<a href="#y${y}"${i === 0 ? ' aria-current="page"' : ""}>${y}</a>`).join("")}</div>
${months.map((ym) => {
    const items = all.filter((d) => d.data.date.startsWith(ym));
    const m = Number(ym.slice(5, 7)) - 1;
    return `<section id="y${ym.slice(0, 4)}"><div class="row month"><span class="mm">${ym.slice(5, 7)}</span><span class="mt"><b>${KO_MONTHS[m]}</b><span>${ym.slice(0, 4)}년 ${m + 1}월 발행 문서</span></span><span class="label ink cnt">${items.length} FILES</span></div>
<div class="row cols" style="--n:5">${desks.map((dk) => `<div class="desk-col"><span class="label">${dk.no} / ${dk.label}</span><ul class="picks">${items.filter((x) => x.data.desk === dk.key).map((x) => `<li><a href="${urlOf(x)}"><span class="meta">${esc(x.data.date)}</span><b>${esc(x.data.title)}</b></a></li>`).join("") || '<li><span class="meta">—</span></li>'}</ul></div>`).join("")}</div></section>`;
  }).join("\n")}
</div>`;
}

// ── 검색 ───────────────────────────────────────────────
export function searchPage() {
  return `<div class="sheet">
<section class="row head">
  <span class="label">INTEGRATED SEARCH</span>
  <h1 class="display md">다섯 개의 데스크에서 필요한 팁을 찾습니다.</h1>
  <form role="search" action="/search"><span class="label muted">검색어</span>
    <div class="search-field"><input id="q" name="q" placeholder="예: 환급금, 택배, 스미싱" aria-label="검색어" autocomplete="off"><button>SEARCH ↗</button></div></form>
</section>
<p class="row search-note" id="note">제목, 요약, 분류, 태그를 함께 살펴봅니다.</p>
<div id="results"></div>
</div>
<script src="/assets/search.js" defer></script>`;
}

// ── 정책·안내 문서 ─────────────────────────────────────
export function docPage(doc) {
  return `<div class="sheet">
<section class="row head">
  <span class="label">${esc(doc.data.label || "INFORMATION")}</span>
  <h1 class="display md">${esc(doc.data.heading || doc.data.title)}</h1>
  <p class="desc">${esc(doc.data.summary || "")}</p>
</section>
<section class="row doc"><span class="label">${esc(doc.data.updatedLabel || `UPDATED ${doc.data.date || ""}`)}</span><div class="prose">${doc.html}</div></section>
</div>`;
}

export function notFoundPage() {
  return `<div class="nf">
  <div><span class="label">DOCUMENT CONTROL</span><span class="label ink">404</span></div>
  <div><p class="label muted" style="margin:0 0 14px">문서 없음</p><h1 class="display md">찾는 문서가 없습니다.</h1><p class="desc" style="margin-top:22px;color:var(--muted)">주소가 바뀌었거나 삭제된 문서입니다.</p></div>
  <div style="display:flex;flex-direction:column;justify-content:center;gap:22px">
    <form role="search" action="/search"><span class="label muted">검색어</span><div class="search-field"><input name="q" aria-label="검색어"><button>SEARCH ↗</button></div></form>
    <a class="more" href="/">홈으로</a></div>
</div>`;
}
