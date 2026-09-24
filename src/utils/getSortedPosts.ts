import type { CollectionEntry } from "astro:content";
import { postFilter } from "./postFilter";

/** 발행일(date) 최신순 — 제목순으로 동점 처리(한국어 로캘). */
export function getSortedPosts(posts: CollectionEntry<"posts">[]) {
  return posts
    .filter(postFilter)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.data.title.localeCompare(b.data.title, "ko"));
}
