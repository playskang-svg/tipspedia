import { getCollection, type CollectionEntry } from "astro:content";
import { getSortedPosts } from "./getSortedPosts";
import { desks } from "@/config";

let cache: { all: CollectionEntry<"posts">[]; byDesk: Record<string, CollectionEntry<"posts">[]> } | null = null;

/** 발행된 모든 글(최신순)과 데스크별 목록. */
export async function getSite() {
  if (cache) return cache;
  const all = getSortedPosts(await getCollection("posts"));
  const byDesk: Record<string, CollectionEntry<"posts">[]> = {};
  for (const d of desks) byDesk[d.key] = all.filter(p => p.data.desk === d.key);
  cache = { all, byDesk };
  return cache;
}
