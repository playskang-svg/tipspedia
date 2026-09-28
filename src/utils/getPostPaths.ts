import type { CollectionEntry } from "astro:content";

/** 글의 정규 경로. `/데스크/슬러그` — AstroPaper 원본의 `/posts/...` 대신 데스크를 URL 1단계로 쓴다. */
export function getPostUrl(post: CollectionEntry<"posts">): string {
  return `/${post.data.desk}/${post.data.slug}/`;
}
