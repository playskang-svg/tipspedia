# 팁스피디아 (tipspedia.kr)

몰라서 놓치는 생활의 돈과 권리를 공식 출처로 확인해 알려주는 생활정보 뉴스룸. 부제는 **꿀팁 인사이트**.

`AGENTS.md`는 이 파일의 링크다. 글을 쓰기 전에 **`CONTENT_GUIDE.md`를 먼저 읽는다.**

## 구조 (Astro + AstroPaper)

2026-09-24 Astro로 전면 전환했고, 같은 날 **무료 테마 AstroPaper(v6, MIT)로 통째로 교체**했다 — 사이트스피드·접근성·SEO 100점이 목표. 기존 한지·오방색·낙관·절기 표기 같은 커스텀 디자인은 대부분 사라지고 AstroPaper의 미니멀한 "Paper Light" 팔레트를 그대로 쓴다(본문 폰트만 Pretendard/제목 Noto Serif KR로 한글에 맞게 바꿨다). `content/`의 파일 구조·frontmatter 문법(CONTENT_GUIDE.md)은 전혀 바뀌지 않았다 — 글쓰기 워크플로는 그대로다.

| 경로 | 내용 |
|---|---|
| `content/<데스크>/<slug>.md` | 글 한 편 = 파일 하나. 데스크: `money` `refund` `phishing` `documents` `news` `stock` `sites` |
| `content/pages/*.md` | 소개·편집 원칙·문의·개인정보처리방침·이용약관 |
| `site.config.mjs` | 사이트 이름, 데스크 순서·라벨·설명 (그대로 — 자동 발행 도구·CLAUDE.md가 이 경로를 그대로 참조한다) |
| `src/config.ts` | `site.config.mjs`를 AstroPaper 설정 형태로 옮겨 담는다. 소셜 링크·검색·다크모드 등 기능 스위치 |
| `src/content.config.ts` | 콘텐츠 컬렉션 스키마(zod) — `content/`를 파일 이동 없이 그대로 읽는다 |
| `src/layouts/{Layout,PostLayout}.astro` | 공통 틀(head·메타·JSON-LD·다크모드)과 글 상세 전용 틀 |
| `src/components/` | AstroPaper 원본 컴포넌트(Header·Footer·Card·Tag·Pagination 등) |
| `src/pages/` | 홈·`/posts`(전체글)·`/desks/<데스크>`(데스크별)·`/tags`·`/archives`·`/search`·글 상세(`/<데스크>/<slug>`)·정책 문서·`rss.xml`·`robots.txt` |
| `src/styles/{global,theme,typography}.css` | AstroPaper 디자인 토큰(Tailwind v4) — 폰트만 한글용으로 오버라이드 |
| `src/i18n/lang/ko.ts` | 테마 UI 문구 한글화(메뉴·라벨·안내문) |
| `src/utils/` | 정렬·URL·태그·sitemap lastmod 등 헬퍼 |
| `scripts/check-content.mjs` | 글자 수(공백 제외 2,000자)·출처(2곳) 게이트 — 빌드와 무관하게 단독 실행 가능 |

주의할 점:
- **`tags`(frontmatter의 자유 키워드)는 `/tags/<태그>` 페이지를 자동 생성하지만 `noindex`이고 사이트맵에서도 뺐다.** 글마다 거의 겹치지 않는 자유 키워드라 태그당 글이 1편뿐인 경우가 많아, 색인시키면 얇은 페이지가 대량으로 쌓여 SEO에 오히려 해롭다. 브라우징용 기능으로만 쓴다.
- 데스크 라우트는 `/<데스크>/<slug>`(글)와 `/desks/<데스크>`(데스크 목록, 색인 대상)로 나뉜다. 예전 주소 `/<데스크>`·`/<데스크>/page/N`·`/archive`·`/sitemap.xml`은 `firebase.json`의 `redirects`가 새 주소로 301 넘긴다 — 데스크를 추가하면 리다이렉트도 같이 넣는다.
- 이미지는 `astro:assets`로 Unsplash 원본을 빌드 시 webp로 최적화한다(`astro.config.mjs`의 `image.domains`). 검색은 Pagefind(정적 색인, `postbuild`에서 `dist/pagefind`를 만들고 `public/pagefind`에도 복사해 `astro dev`에서도 동작).
- `npm install` 뒤 빌드해야 한다. 새 라이브러리를 들이기 전에 먼저 확인한다.

## 명령

```bash
npm install                     # 최초 1회 (또는 package.json 변경 후)
npm run dev                     # http://localhost:4321 개발 서버
npm run check                   # 글자 수·출처 게이트 + 타입 체크 + 빌드(dist/) — CI와 동일한 게이트
npm run build                   # 빌드 → dist/ (Pagefind 검색 색인이 postbuild로 자동 생성)
npm run preview                 # dist/를 그대로 미리보기 (Firebase에 올라갈 결과물과 동일)
```

## 배포 — Cloudflare Workers (정적 에셋)

- Worker 이름 `tipspedia`, 도메인 `tipspedia.kr` · `www.tipspedia.kr`(2026-09-25 사용자 결정으로 `notebook.tipspedia.kr`과 동일하게 Firebase Hosting에서 Cloudflare Workers 정적 에셋 서빙으로 전환). Worker 스크립트 없이 `dist/`를 정적 에셋으로만 서빙한다 — 설정은 `wrangler.jsonc`.
- **웹폰트를 내려받지 않는다** — `notebook.tipspedia.kr`과 동일하게 시스템 한글 폰트(`Pretendard, "Noto Sans KR", ...`)를 사용하여 모바일 LCP 지연을 제거하고 PageSpeed 100점을 달성한다.
- **브랜치 → PR → main 머지**하면 `.github/workflows/deploy.yml`이 빌드 검증 후 `wrangler deploy`한다. PR에서는 검증만 한다.
- 저장소 시크릿: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- 커스텀 도메인은 `wrangler.jsonc`의 `routes`(`custom_domain: true`)가 연결한다. Workers 커스텀 도메인은 프록시(주황 구름)가 정상이다.
- 헤더(캐시·보안)는 `public/_headers`, 레거시 주소 301 리다이렉트는 `public/_redirects`. 빌드 때 `dist/`로 복사되고 wrangler가 읽는다.

## 지켜야 할 것

- **데스크 라벨은 검색량으로 고른 중형 키워드**다(2026-09-11 실측: 숨은돈찾기 1,700 · 환불 4,670 · 보이스피싱 12,570 · 증명서발급 510 · 생활정보 490). 바꾸려면 `goldkey`의 `searchad.mjs volume`으로 다시 잰다. `site.config.mjs` 한 곳만 고치면 홈 화면 데스크 카드·`/desks` 목록·데스크별 페이지 제목에 모두 반영된다(상단 메뉴에는 "데스크" 링크 하나만 있고 개별 데스크명은 없다 — AstroPaper 원본 내비게이션 구조를 그대로 썼다).
- **다른 사이트 영역을 깊게 쓰지 않는다** — 이사·수리(이사팁스), 청소·정리·요금 절약(살림연구소), 퇴직·근로장려금(adbles), 가전, 반려동물, 여행, VPN, 영양제.
- **첫 10편 뒤에는 멈추고 색인을 확인한다**(`newsiteplan/plan/00_공통규칙.md` 4절). 2026-09-11 사용자 지시로 애드센스 심사용 10편을 더해 **20편에서 멈췄다** — 9/18 색인 확인 전에는 더 쓰지 않는다. 페이지 상한 150(`site.pageCap`).
- **새 글 주제는 `goldkey`로 고른다.** `cd ~/dev/Agent/goldkey && node scripts/goldkey.mjs expand --site tipspedia` → `score --site tipspedia --min-volume 300 --max-volume 12000`. 월 검색량 300 미만은 쓰지 않는다(2026-09-13 사용자 지시, 포스팅당 메인키워드 1개·연관키워드 2~3개로 좁힌다). 경계는 `topics.json`의 `sites.tipspedia`. `1위가능`(질의어를 정면으로 겨냥한 상위 글이 없는 자리)이면서 기존 글의 `keyword:`와 겹치지 않는 것만 쓴다. 결과: `data/tipspedia/golden-*.json`.
- 사실은 공식 출처로 확인한 것만, 확인일과 출처를 남긴다. 지어낸 경험·인물·숫자 금지.
- 사진은 Unsplash 링크를 쓰고 작가를 표기한다(`imageCredit`, `imageCreditUrl`). 검색 순위를 믿지 말고 눈으로 확인한 뒤 넣는다. **사람이 나오면 한국인만**(2026-09-11 지시) — 손만 나와도 같다. 외국어 문서·외국 간판이 보이는 사진도 쓰지 않는다. 맞는 사진이 없으면 비워 둔다 — 글 상세 페이지에만 표지 사진이 나오고(없으면 사진 없이), 목록 화면(AstroPaper 원본 방식)은 어차피 텍스트만 보여준다.
- 2026-10-11 애드센스 점검: 푸터에 소개·편집 원칙·문의·개인정보처리방침·이용약관 링크 추가(그전엔 사이트 어디에도 정책 페이지 링크가 없었다), 개인정보처리방침을 Cloudflare 호스팅·시스템 글꼴·GA4 사용 기준으로 현행화, 주식 글 하단에 투자 유의사항 고정 노출. 현재 글은 28편, 전부 Unsplash 표지 사진이 있다(2026-10-11 16편 추가·눈으로 확인). 사진은 빌드 때 `astro:assets`가 webp(608w·1216w, quality 72)로 변환하므로 원본 URL만 `image:`에 적으면 된다. 2432w 변형은 레티나 데스크톱에서 1.5MB씩 내려가 빼 두었다. 정책 문서 링크는 끝에 `/`를 붙인다(안 붙이면 301).
- 애드센스는 **심사 신청 준비까지 끝났다**(2026-09-11): 메타태그·`public/ads.txt`(실제 게시자 ID)·정책 페이지(개인정보처리방침에 쿠키·DART·옵트아웃)·robots의 Mediapartners-Google 허용·20편·서치콘솔 등록. 광고 스크립트는 승인 뒤에 넣는다. 문의 이메일은 2026-09-13부터 `cosmos0302@kakao.com`(Cloudflare Email Routing 문제로 막혀 있던 `contact@tipspedia.kr` 대신 — 카카오는 바로 수신됨).
- **2026-09-13 사용자 지시로 9/18 대기 규칙을 철회, 즉시 착수로 전환.** 신규 데스크 5종을 검토했고 실측 결과에 따라 갈렸다:
  - **주식정보(`stock`) — 진행 중.** searchad.mjs로 20여 개 후보를 실측해 300 이상·경쟁 낮음 15개 확보(ETF뜻 40,630·공매도뜻 19,670·유상증자뜻 13,190 등 "OO뜻" 용어 설명 자리가 비어 있다). 종목 추천·목표가 제시는 금지(자본시장법 유사투자자문업 리스크) — 지표·용어 설명 등 교육형으로만 쓴다. 1편 완료(`etf-meaning`), 나머지 14개 키워드는 아래 표.
  - **사이트모음(`sites`) — 완료.** 허브 페이지 1편(`tipspedia-network-sites`), 소유 사이트 19곳 이름·링크.
  - **책추천·운세·건강정보 — 보류(2026-09-13 사용자 결정).** 실측 결과 300 이상·경쟁 낮은 키워드가 책추천 0개, 운세 1개(이름궁합테스트 11,900), 건강정보 0개였다 — 교보문고·YES24·알라딘·밀리의서재, 대형 사주앱, 병원·영양제 광고가 SERP를 독식. 커튼·블라인드와 같은 함정이라 데스크 코드는 만들었지만 `site.config.mjs`의 `desks` 배열에서 뺐다(메뉴 비노출). 건강정보에 얹으려던 뉴트리핏 각색·교차 연결 계획도 함께 보류.
  - **기존 데스크 `news`(생활정보) 안에서 하루 2편 이상 상시 발행 — 착수 예정.** `pet.tipspedia.kr`(펫피디아) 키워드·연관 키워드를 타깃으로 잡는다. 새 데스크가 아니라 기존 `news` 데스크에 얹는다. 두 사이트 상호 링크는 매 편 기본 포함(옵션 아님). 300 검색량 기준은 동일 적용하되, **1회성 배치가 아니라 계속 이어지는 캐던스**다 — 몇 편 쓰고 끝내지 않는다.

  **주식정보 남은 14개 키워드(모두 월 300 이상·경쟁 낮음·광고 0)**: 공매도뜻(19,670)·유상증자뜻(13,190)·리밸런싱뜻(6,520)·우선주뜻(4,050)·숏커버링뜻(3,380)·코스피코스닥차이(2,590,경쟁중)·서킷브레이커뜻(1,850)·액면분할뜻(1,580)·밸류에이션뜻(1,210)·상장폐지뜻(1,140)·시가총액뜻(1,130)·배당주뜻(920)·PERPBR뜻(500)·권리락뜻(410).
