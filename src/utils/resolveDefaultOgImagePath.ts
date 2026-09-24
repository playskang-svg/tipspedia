import type { ResolvedConfig } from "@/types/config";
import { getAssetPath } from "./withBase";

/** 사이트 기본 OG 이미지 경로. 글 상세 페이지는 실제 표지 사진을 대신 쓴다(Layout.astro 참고). */
export function resolveDefaultOgImagePath(config: ResolvedConfig): string {
  return getAssetPath(config.site.ogImage);
}
