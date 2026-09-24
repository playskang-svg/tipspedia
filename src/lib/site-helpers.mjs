import { site } from "../../site.config.mjs";

// 빌드 1회당 한 번 계산 — 원본 build.mjs의 kstNow와 동일하게 전체 페이지가 값을 공유한다.
export const kstNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Seoul" }));

export const abs = (p) => site.url + (p === "/" ? "" : p);

export function isoWeek(d) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil(((t - y0) / 86400000 + 1) / 7);
}

/** JSON-LD를 <script> 안에 그대로 넣어도 안전하도록 이스케이프 */
export function ldJson(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

export function breadcrumb(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["홈", "/"], ...items].map(([name, p], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: abs(p),
    })),
  };
}
