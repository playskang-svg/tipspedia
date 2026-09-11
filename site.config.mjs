// 사이트 전역 설정. 메뉴 라벨은 검색광고 API 실측(2026-09-11)으로 고른 중형 키워드다 —
// 감으로 바꾸지 말고 바꿀 때는 goldkey searchad.mjs volume으로 다시 잰다.
export const site = {
  name: "팁스피디아",
  latin: ["TIPS", "PEDIA"],
  url: "https://tipspedia.kr",
  lang: "ko",
  tagline: "LIFE · ISSUE · HIDDEN TIPS",
  title: "팁스피디아 — 생활꿀팁·생활정보 뉴스룸",
  description: "몰라서 놓치는 생활의 돈과 권리를 확인해서 알려드립니다. 숨은돈찾기, 환불·보상 기준, 보이스피싱 대응, 증명서발급, 생활정보를 공식 출처로 정리합니다.",
  statement: "몰라서 놓치는 생활의 돈과 권리,\n확인한 것만 기록합니다.",
  email: "contact@tipspedia.kr",
  author: "팁스피디아 편집팀",
  adsenseClient: "ca-pub-4030620718116834",
  pageCap: 150, // 공통규칙 3 — 넘기지 않는다. 늘리고 싶으면 기존 글을 깊게 만든다
  pageSize: 12,
};

// 데스크 순서가 곧 메뉴 순서다. layout은 목록 화면의 형태.
export const desks = [
  {
    key: "money",
    label: "숨은돈찾기",
    code: "MONEY",
    no: "01",
    layout: "insight",
    heading: "숨은돈찾기",
    title: "숨은돈찾기 — 환급금조회·카드포인트·휴면예금 한 번에",
    lede: "환급금, 카드포인트, 잠든 예금과 보험금처럼 내 이름으로 남아 있는데 몰라서 못 찾은 돈을 조회하는 법을 정리합니다.",
    note: "조회 서비스 이름과 신청 창구는 모두 운영 기관 페이지에서 확인한 뒤 적습니다.",
  },
  {
    key: "refund",
    label: "환불·보상",
    code: "REFUND",
    no: "02",
    layout: "research",
    heading: "환불·보상",
    title: "환불·보상 기준 — 소비자분쟁해결기준과 택배분실 배상",
    lede: "환불과 교환, 분실과 파손 배상을 어떤 기준으로 요구할 수 있는지 법령과 고시로 따져 봅니다.",
    note: "표준약관·고시·법령 조항을 근거로 쓰고, 개별 분쟁의 판단은 공식 상담 창구로 안내합니다.",
  },
  {
    key: "phishing",
    label: "보이스피싱",
    code: "ALERT",
    no: "03",
    layout: "mosaic",
    heading: "보이스피싱",
    title: "보이스피싱·스미싱 — 구별하는 법과 피해 직후 할 일",
    lede: "사칭 문자와 전화를 구별하는 법, 이미 눌렀거나 송금했을 때 순서대로 할 일을 공식 기관 안내로 정리합니다.",
    note: "수법은 금융감독원·경찰청·한국인터넷진흥원이 공개한 유형만 다룹니다.",
  },
  {
    key: "documents",
    label: "증명서발급",
    code: "DOCS",
    no: "04",
    layout: "people",
    heading: "증명서발급",
    title: "증명서발급 — 무인민원발급기·인터넷 발급 방법",
    lede: "민원 서류와 증명서를 창구에 가지 않고 온라인과 무인민원발급기로 떼는 법, 수수료와 준비물을 정리합니다.",
    note: "수수료와 발급 가능 서류는 연도와 기관에 따라 달라져 확인일을 함께 적습니다.",
  },
  {
    key: "news",
    label: "생활정보",
    code: "NEWS",
    no: "05",
    layout: "news",
    heading: "생활정보",
    title: "생활정보 — 달라지는 제도와 명절·계절 생활 소식",
    lede: "달라지는 제도, 명절과 계절마다 챙길 생활 소식을 발표 기관 자료로 전합니다.",
    note: "발표 기관과 발표일을 함께 적고, 바뀌면 글을 고칩니다.",
  },
];

export const infoPages = [
  { slug: "about", label: "소개" },
  { slug: "editorial", label: "편집 원칙" },
  { slug: "archive", label: "아카이브" },
  { slug: "search", label: "검색" },
  { slug: "contact", label: "문의" },
];
