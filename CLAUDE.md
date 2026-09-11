# 팁스피디아 (tipspedia.kr)

몰라서 놓치는 생활의 돈과 권리를 공식 출처로 확인해 알려주는 생활정보 뉴스룸.
디자인은 AXIS BRIEF형 뉴스룸(흰 바탕·1px 먹선 격자·굵은 한글 제목)을 따른다.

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
- **첫 10편 뒤에는 멈추고 색인을 확인한다**(`newsiteplan/plan/00_공통규칙.md` 4절). 페이지 상한 150(`site.pageCap`).
- 사실은 공식 출처로 확인한 것만, 확인일과 출처를 남긴다. 지어낸 경험·인물·숫자 금지.
- 사진은 Unsplash 링크를 쓰고 작가를 표기한다(`imageCredit`, `imageCreditUrl`). 검색 순위를 믿지 말고 눈으로 확인한 뒤 넣는다. 맞는 사진이 없으면 비워 둔다 — 데스크 코드가 들어간 활자 블록이 대신 나온다.
- 애드센스는 아직 신청 전이다. 메타태그와 `public/ads.txt`에는 실제 게시자 ID만 넣는다. 광고 스크립트는 승인 뒤에 넣는다.
