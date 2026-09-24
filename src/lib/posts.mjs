// 글 목록 조회 · 정렬 · 데스크별 순번(no, 오래된 글이 1번) · 출처 수 계산.
import { getCollection } from "astro:content";
import { desks } from "../../site.config.mjs";

/** @param {Date} d */
export function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

/** "## 확인한 출처" 아래 - 항목 수. content.mjs의 sourceCount()와 동일한 규칙. */
export function sourceCount(md) {
  const m = md.split(/^##\s+확인한 출처\s*$/m)[1];
  return m ? (m.match(/^\s*-\s+/gm) || []).length : 0;
}

export function charCount(md) {
  return md.replace(/\s/g, "").length;
}

/** @typedef {Awaited<ReturnType<typeof getCollection<"posts">>>[number]} Post */

/** @type {{ all: Post[], byDesk: Record<string, Post[]>, noMap: Map<string, number> } | null} */
let cache = null;

/** 발행된(초안 제외) 모든 글을 최신순으로, 데스크별 no(오래된 글=1)와 함께 반환. */
export async function getSite() {
  if (cache) return cache;
  const all = (await getCollection("posts", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title, "ko"),
  );
  /** @type {Record<string, Post[]>} */
  const byDesk = {};
  const noMap = new Map();
  for (const d of desks) {
    const list = all.filter((p) => p.data.desk === d.key);
    byDesk[d.key] = list;
    [...list].reverse().forEach((p, i) => noMap.set(p.id, i + 1));
  }
  cache = { all, byDesk, noMap };
  return cache;
}

export const deskOf = (key) => desks.find((d) => d.key === key);
export const urlOf = (post) => `/${post.data.desk}/${post.data.slug}`;
