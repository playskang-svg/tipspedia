import type { CollectionEntry } from "astro:content";
import config from "@/config";

/**
 * 목록/렌더링 대상 여부.
 * - draft는 항상 제외
 * - 운영 빌드에서는 date - scheduledPostMargin 이전이면(예약 발행) 제외
 * - 개발 모드에서는 draft가 아니면 항상 보여준다(작성 편의)
 */
export function postFilter({ data }: CollectionEntry<"posts">) {
  const isPublishTimePassed = Date.now() > data.date.getTime() - config.posts.scheduledPostMargin;
  return !data.draft && (import.meta.env.DEV || isPublishTimePassed);
}
