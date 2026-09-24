// AstroPaper 원본 src/types/config.ts를 우리 site.config.mjs 구조에 맞게 단순화했다.
// (i18n 다국어 지원은 빼고 naver 검증 필드를 추가)
interface SiteConfig {
  url: string;
  title: string;
  description: string;
  author: string;
  profile?: string;
  ogImage?: string;
  lang?: string;
  timezone?: string;
  dir?: "ltr" | "rtl" | "auto";
  googleVerification?: string;
  naverVerification?: string;
  adsenseClient?: string;
}

interface PostsConfig {
  perPage?: number;
  perIndex?: number;
  scheduledPostMargin?: number;
}

interface FeaturesConfig {
  lightAndDarkMode?: boolean;
  showArchives?: boolean;
  showBackButton?: boolean;
  editPost?: { enabled: true; url: string } | { enabled: false };
  search?: "pagefind" | false;
}

interface SocialLink {
  name: string;
  url: string;
  linkTitle?: string;
}

interface ShareLink {
  name: string;
  url: string;
  linkTitle?: string;
}

export interface ResolvedConfig {
  site: Required<
    Pick<SiteConfig, "url" | "title" | "description" | "author" | "lang" | "timezone" | "dir" | "ogImage">
  > &
    Pick<SiteConfig, "profile" | "googleVerification" | "naverVerification" | "adsenseClient">;
  posts: Required<PostsConfig>;
  features: Required<FeaturesConfig>;
  socials: SocialLink[];
  shareLinks: ShareLink[];
}
