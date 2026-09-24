// site.config.mjs(저장소 루트)가 desk·사이트 정보의 단일 출처다 — CLAUDE.md·자동 발행 도구가
// 그 경로를 그대로 참조하므로 옮기지 않는다. 이 파일은 그 값을 AstroPaper 스타일 설정으로 옮겨 담는다.
import { site as rootSite, desks as rootDesks } from "../site.config.mjs";
import type { ResolvedConfig } from "./types/config";

export const desks = rootDesks;

const config: ResolvedConfig = {
  site: {
    url: rootSite.url,
    title: rootSite.name,
    description: rootSite.description,
    author: rootSite.author,
    ogImage: "og-image.jpg",
    lang: "ko",
    timezone: "Asia/Seoul",
    dir: "ltr",
    googleVerification: rootSite.googleSiteVerification,
    naverVerification: rootSite.naverSiteVerification,
    adsenseClient: rootSite.adsenseClient,
  },
  posts: {
    perPage: 12,
    perIndex: 6,
    scheduledPostMargin: 15 * 60 * 1000,
  },
  features: {
    lightAndDarkMode: true,
    showArchives: true,
    showBackButton: true,
    editPost: { enabled: false },
    search: "pagefind",
  },
  socials: [{ name: "mail", url: `mailto:${rootSite.email}` }],
  shareLinks: [
    { name: "facebook", url: "https://www.facebook.com/sharer.php?u=" },
    { name: "x", url: "https://x.com/intent/post?url=" },
    { name: "telegram", url: "https://t.me/share/url?url=" },
    { name: "mail", url: "mailto:?subject=팁스피디아 글 공유&body=" },
  ],
};

export default config;
