import type { UIStrings } from "../types";

export default {
  nav: {
    home: "홈",
    posts: "전체글",
    desks: "데스크",
    tags: "태그",
    about: "소개",
    archives: "아카이브",
    search: "검색",
  },
  post: {
    publishedAt: "발행",
    updatedAt: "수정",
    sharePostIntro: "이 글 공유하기:",
    sharePostOn: "{{platform}}에 공유",
    sharePostViaEmail: "이메일로 공유",
    tagLabel: "태그",
    backToTop: "맨 위로",
    goBack: "뒤로 가기",
    editPage: "문서 수정",
    previousPost: "이전 글",
    nextPost: "다음 글",
  },
  pagination: {
    prev: "이전",
    next: "다음",
    page: "페이지",
  },
  home: {
    socialLinks: "소셜 링크",
    featured: "편집자 추천",
    recentPosts: "최근 발행",
    allPosts: "전체 글 보기",
  },
  footer: {
    copyright: "Copyright",
    allRightsReserved: "All rights reserved.",
  },
  pages: {
    tagTitle: "태그",
    tagDesc: "다음 태그가 붙은 모든 글입니다",

    tagsTitle: "태그",
    tagsDesc: "글에 쓰인 모든 태그입니다.",

    postsTitle: "전체글",
    postsDesc: "지금까지 발행한 모든 글입니다.",

    archivesTitle: "아카이브",
    archivesDesc: "발행한 글을 연도·월별로 모았습니다.",

    searchTitle: "검색",
    searchDesc: "제목·본문·태그를 함께 검색합니다.",
  },
  a11y: {
    skipToContent: "본문 바로가기",
    openMenu: "메뉴 열기",
    closeMenu: "메뉴 닫기",
    toggleTheme: "화면 모드 전환",
    searchPlaceholder: "글 검색...",
    noResults: "검색 결과가 없습니다",
    goToPreviousPage: "이전 페이지로",
    goToNextPage: "다음 페이지로",
  },
  notFound: {
    title: "404 문서 없음",
    message: "찾는 페이지가 없습니다.",
    goHome: "홈으로 돌아가기",
  },
} satisfies UIStrings;
