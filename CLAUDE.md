# 팁스피디아 (tipspedia.kr)

몰라서 놓치는 생활의 돈과 권리를 공식 출처로 확인해 알려주는 생활정보 뉴스룸.
부제는 **꿀팁 인사이트**. 디자인은 AXIS BRIEF형 뉴스룸 격자(1px 먹선·굵은 제목·작은 대문자 라벨)에 한국적 정서를 입혔다 — 한지 바탕과 결, 명조(Noto Serif KR) 제목, 인주 낙관, 데스크마다 오방색 한 가지(`site.config.mjs`의 `color`·`seal`), 상단 오방색 띠, 사진 없는 글의 띠살문 자리표시, 절기 표기(`src/lib/korean-date.mjs`).

`AGENTS.md`는 이 파일의 링크다. 글을 쓰기 전에 **`CONTENT_GUIDE.md`를 먼저 읽는다.**

## 구조

| 경로 | 내용 |
|---|---|
| `content/<데스크>/<slug>.md` | 글 한 편 = 파일 하나. 데스크: `money` `refund` `phishing` `documents` `news` |
| `content/pages/*.md` | 편집 원칙·문의·개인정보처리방침·이용약관 |
| `site.config.mjs` | 사이트 이름, 데스크 순서·라벨·설명 |
| `src/templates.mjs` | 모든 화면 템플릿 (홈·데스크 목록 5종·글·소개·아카이브·검색·404) |
| `src/lib/content.mjs` | frontmatter·마크다운 변환 (CONTENT_GUIDE의 문법만) |
| `assets/site.css` | 디자인 전체 |
| `scripts/build.mjs` | `content/` → `dist/` 정적 빌드. RSS·sitemap·검색 색인 포함 |

의존성이 없다. `npm install` 없이 `node scripts/build.mjs`로 빌드된다. 새 라이브러리를 들이기 전에 먼저 확인한다.

## 명령

```bash
node scripts/build.mjs          # 빌드 → dist/
node scripts/build.mjs --check  # 빌드 + 글자 수(공백 제외 2,000자)·출처(2곳) 미달이면 실패
node scripts/serve.mjs          # http://localhost:5055 미리보기 (cleanUrls 흉내)
```

## 배포 — autopub_f (Firebase Hosting)

- Firebase 프로젝트 `tipspedia-kr`, 기본 사이트 `tipspedia-kr.web.app`, 도메인 `tipspedia.kr`(루트) · `www.tipspedia.kr`(루트로 넘김).
- **브랜치 → PR → main 머지**하면 `.github/workflows/firebase-hosting-merge.yml`이 빌드 검증 후 배포한다. PR에서는 검증만 한다.
- Cloudflare(wrangler)로 배포하지 않는다. DNS는 Cloudflare 존 `tipspedia.kr`에 있고 레코드는 반드시 DNS only(회색 구름).
- 도메인 재연결: `node .github/autopub_f/firebase-domain.mjs --project tipspedia-kr --domain tipspedia.kr` (원본 `~/dev/skill/autopub_f`).

## 지켜야 할 것

- **메뉴 라벨은 검색량으로 고른 중형 키워드**다(2026-09-11 실측: 숨은돈찾기 1,700 · 환불 4,670 · 보이스피싱 12,570 · 증명서발급 510 · 생활정보 490). 바꾸려면 `goldkey`의 `searchad.mjs volume`으로 다시 잰다. 라벨을 바꾸면 상단 메뉴·푸터·데스크 제목을 함께 바꾼다(한 곳에서 관리: `site.config.mjs`).
- **다른 사이트 영역을 깊게 쓰지 않는다** — 이사·수리(이사팁스), 청소·정리·요금 절약(살림연구소), 퇴직·근로장려금(adbles), 가전, 반려동물, 여행, VPN, 영양제.
- **첫 10편 뒤에는 멈추고 색인을 확인한다**(`newsiteplan/plan/00_공통규칙.md` 4절). 2026-09-11 사용자 지시로 애드센스 심사용 10편을 더해 **20편에서 멈췄다** — 9/18 색인 확인 전에는 더 쓰지 않는다. 페이지 상한 150(`site.pageCap`).
- **새 글 주제는 `goldkey`로 고른다.** `cd ~/dev/Agent/goldkey && node scripts/goldkey.mjs expand --site tipspedia` → `score --site tipspedia --min-volume 300 --max-volume 12000`. 월 검색량 300 미만은 쓰지 않는다(2026-09-13 사용자 지시, 포스팅당 메인키워드 1개·연관키워드 2~3개로 좁힌다). 경계는 `topics.json`의 `sites.tipspedia`. `1위가능`(질의어를 정면으로 겨냥한 상위 글이 없는 자리)이면서 기존 글의 `keyword:`와 겹치지 않는 것만 쓴다. 결과: `data/tipspedia/golden-*.json`.
- 사실은 공식 출처로 확인한 것만, 확인일과 출처를 남긴다. 지어낸 경험·인물·숫자 금지.
- 사진은 Unsplash 링크를 쓰고 작가를 표기한다(`imageCredit`, `imageCreditUrl`). 검색 순위를 믿지 말고 눈으로 확인한 뒤 넣는다. **사람이 나오면 한국인만**(2026-09-11 지시) — 손만 나와도 같다. 외국어 문서·외국 간판이 보이는 사진도 쓰지 않는다. 맞는 사진이 없으면 비워 둔다 — 띠살문 무늬 위에 데스크 낙관과 이름을 찍은 자리표시가 대신 나온다.
- 애드센스는 **심사 신청 준비까지 끝났다**(2026-09-11): 메타태그·`public/ads.txt`(실제 게시자 ID)·정책 페이지(개인정보처리방침에 쿠키·DART·옵트아웃)·robots의 Mediapartners-Google 허용·20편·서치콘솔 등록. 광고 스크립트는 승인 뒤에 넣는다. 문의 이메일은 2026-09-13부터 `cosmos0302@kakao.com`(Cloudflare Email Routing 문제로 막혀 있던 `contact@tipspedia.kr` 대신 — 카카오는 바로 수신됨).
- **9/18 색인 확인 전에는 새 카테고리·글을 늘리지 않는다** — 2026-09-13 사용자 지시. 다음을 메뉴에 추가할 예정이지만 9/18 이후 착수한다:
  - 주식정보·도서리뷰·운세: 데스크당 15편, 월 검색량 300 이상만(위 규칙 그대로 적용). 주식정보는 종목 추천·목표가 제시 금지(자본시장법 유사투자자문업 리스크) — 지표·용어 설명 등 교육형으로만 쓴다.
  - 건강정보: `~/dev/Nutrifit`(nutrifit.kr)의 정보성 글을 원문 그대로 쓰지 않고 tipspedia 키워드에 맞게 각색해 새로 쓴다. 두 사이트가 자연스럽게 서로 링크되도록 연결한다.
  - 사이트모음: 허브 페이지 1개(15편 아님) — 소유 사이트 전체의 이름·링크.
  - **기존 데스크 `news`(생활정보) 안에서 하루 2편 이상 상시 발행**: `pet.tipspedia.kr`(펫피디아) 키워드·연관 키워드를 타깃으로 잡는다. 새 데스크가 아니라 기존 `news` 데스크에 얹는다. 두 사이트 상호 링크는 매 편 기본 포함(옵션 아님). 이것도 300 검색량 기준·9/18 이후 착수는 동일하게 적용하되, 이후로는 **1회성 배치가 아니라 계속 이어지는 캐던스**다 — 몇 편 쓰고 끝내지 않는다.
