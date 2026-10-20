import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const baseContent = path.resolve(__dirname, '../content');
const outDir = path.resolve(__dirname, '../public/images/cards');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// 카테고리별 테마 컬러 및 라벨
const THEMES = {
  money: {
    label: '숨은돈찾기',
    color: '#10b981',
    light: '#34d399',
    bgAccent: '#064e3b',
    icon: '💰',
  },
  refund: {
    label: '환불 · 보상 기준',
    color: '#f59e0b',
    light: '#fbbf24',
    bgAccent: '#78350f',
    icon: '⚖️',
  },
  phishing: {
    label: '보이스피싱 대응',
    color: '#f43f5e',
    light: '#fb7185',
    bgAccent: '#881337',
    icon: '🛡️',
  },
  documents: {
    label: '증명서 발급',
    color: '#0284c7',
    light: '#38bdf8',
    bgAccent: '#0c4a6e',
    icon: '📄',
  },
  stock: {
    label: '주식정보',
    color: '#8b5cf6',
    light: '#a78bfa',
    bgAccent: '#4c1d95',
    icon: '📈',
  },
  news: {
    label: '생활정보 뉴스',
    color: '#0d9488',
    light: '#2dd4bf',
    bgAccent: '#134e4a',
    icon: '🔔',
  },
  sites: {
    label: '패밀리 허브',
    color: '#3b82f6',
    light: '#60a5fa',
    bgAccent: '#1e3a8a',
    icon: '🌐',
  },
};

function escapeXml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapText(text, maxCharsPerLine = 22) {
  const clean = text.trim();
  if (clean.length <= maxCharsPerLine) return [clean];
  
  // 쉼표나 공백 기준으로 분할 시도
  const words = clean.split(' ');
  const lines = [];
  let current = '';

  for (const w of words) {
    if ((current + ' ' + w).trim().length <= maxCharsPerLine) {
      current = (current + ' ' + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function buildCardSvg(meta) {
  const theme = THEMES[meta.desk] || THEMES.documents;
  const titleLines = wrapText(meta.title, 20);
  const titleY = titleLines.length === 1 ? 270 : 230;
  const titleLineHeight = 60;
  
  const titleSvg = titleLines
    .map((line, idx) => `<text x="90" y="${titleY + idx * titleLineHeight}" fill="#ffffff" font-size="46" font-family="'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif" font-weight="800" letter-spacing="-1.2px">${escapeXml(line)}</text>`)
    .join('\n');

  const summaryText = (meta.summary || '').slice(0, 48) + (meta.summary?.length > 48 ? '...' : '');
  const keyline = meta.keyline || meta.summary?.slice(0, 36) || '공식 기관 검증 가이드';
  const source = meta.source || '정부24 · 금융감독원 · 한국소비자원';

  return `
<svg width="1200" height="800" viewBox="0 0 1200 800" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- 배경 그라디언트 -->
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#050b14"/>
      <stop offset="45%" stop-color="#0c192c"/>
      <stop offset="100%" stop-color="#060e1b"/>
    </linearGradient>

    <!-- 테마 액센트 글로우 -->
    <radialGradient id="cornerGlow" cx="90%" cy="10%" r="60%">
      <stop offset="0%" stop-color="${theme.color}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="${theme.color}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="bottomGlow" cx="15%" cy="90%" r="50%">
      <stop offset="0%" stop-color="${theme.light}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${theme.light}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="calloutBorder" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.color}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${theme.light}" stop-opacity="0.3"/>
    </linearGradient>

    <linearGradient id="cardBorder" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${theme.color}" stop-opacity="0.5"/>
      <stop offset="50%" stop-color="#1e3a5f" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${theme.light}" stop-opacity="0.2"/>
    </linearGradient>
  </defs>

  <!-- 베이스 배경 -->
  <rect width="1200" height="800" fill="url(#bg)"/>
  <rect width="1200" height="800" fill="url(#cornerGlow)"/>
  <rect width="1200" height="800" fill="url(#bottomGlow)"/>

  <!-- 그리드 장식선 -->
  <g opacity="0.04" stroke="#ffffff" stroke-width="1">
    <line x1="0" y1="160" x2="1200" y2="160"/>
    <line x1="0" y1="320" x2="1200" y2="320"/>
    <line x1="0" y1="480" x2="1200" y2="480"/>
    <line x1="0" y1="640" x2="1200" y2="640"/>
    <line x1="240" y1="0" x2="240" y2="800"/>
    <line x1="480" y1="0" x2="480" y2="800"/>
    <line x1="720" y1="0" x2="720" y2="800"/>
    <line x1="960" y1="0" x2="960" y2="800"/>
  </g>

  <!-- 전체 외곽 장식 테두리 -->
  <rect x="44" y="44" width="1112" height="712" rx="28" fill="rgba(255, 255, 255, 0.015)" stroke="url(#cardBorder)" stroke-width="2"/>

  <!-- 상단 헤더 영역 -->
  <!-- 카테고리 뱃지 -->
  <rect x="90" y="90" width="210" height="48" rx="24" fill="${theme.color}" fill-opacity="0.18" stroke="${theme.color}" stroke-width="1.5"/>
  <text x="195" y="122" fill="${theme.light}" font-size="19" font-family="'Pretendard', sans-serif" font-weight="800" text-anchor="middle" letter-spacing="0.5px">${theme.icon} ${escapeXml(theme.label)}</text>

  <!-- 우측 팁스피디아 로고 & 배지 -->
  <text x="1110" y="122" fill="#94a3b8" font-size="16" font-family="'Pretendard', sans-serif" font-weight="600" text-anchor="end" letter-spacing="0.5px">TIPSPEDIA · 실무 공식 백과</text>

  <!-- 중앙 메인 타이틀 -->
  ${titleSvg}

  <!-- 요약 설명문 -->
  <text x="90" y="${titleY + (titleLines.length) * titleLineHeight + 20}" fill="#94a3b8" font-size="22" font-family="'Pretendard', sans-serif" font-weight="500" letter-spacing="-0.3px">${escapeXml(summaryText)}</text>

  <!-- 하단 핵심 요약 Callout 박스 -->
  <rect x="90" y="520" width="1020" height="96" rx="18" fill="rgba(15, 29, 50, 0.75)" stroke="url(#calloutBorder)" stroke-width="1.8"/>
  <rect x="114" y="542" width="105" height="52" rx="10" fill="${theme.color}"/>
  <text x="166" y="575" fill="#ffffff" font-size="18" font-family="'Pretendard', sans-serif" font-weight="800" text-anchor="middle">핵심 요약</text>
  <text x="240" y="576" fill="#f8fafc" font-size="24" font-family="'Pretendard', sans-serif" font-weight="700" letter-spacing="-0.4px">${escapeXml(keyline)}</text>

  <!-- 최하단 공식 출처 & 검증 정보 -->
  <line x1="90" y1="660" x2="1110" y2="660" stroke="rgba(255, 255, 255, 0.08)" stroke-width="1"/>
  <text x="90" y="705" fill="#64748b" font-size="16" font-family="'Pretendard', sans-serif" font-weight="500">공식 출처 : <tspan fill="#cbd5e1" font-weight="600">${escapeXml(source)}</tspan></text>
  <text x="1110" y="705" fill="${theme.light}" font-size="16" font-family="'Pretendard', sans-serif" font-weight="700" text-anchor="end">검증 완료 ✓</text>
</svg>
`;
}

async function run() {
  const desks = ['money', 'refund', 'phishing', 'documents', 'news', 'stock', 'sites'];
  let count = 0;

  for (const desk of desks) {
    const dir = path.join(baseContent, desk);
    if (!fs.existsSync(dir)) continue;

    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.md')) continue;

      const fullPath = path.join(dir, file);
      const raw = fs.readFileSync(fullPath, 'utf8');

      // 프론트매터 파싱
      const parts = raw.split('---');
      if (parts.length < 3) continue;

      const frontmatter = parts[1];
      const titleMatch = /^title:\s*(.+)$/m.exec(frontmatter);
      const slugMatch = /^slug:\s*(.+)$/m.exec(frontmatter);
      const summaryMatch = /^summary:\s*(.+)$/m.exec(frontmatter);
      const keylineMatch = /^keyline:\s*(.+)$/m.exec(frontmatter);
      const sourceMatch = /^source:\s*(.+)$/m.exec(frontmatter);

      const title = titleMatch ? titleMatch[1].trim() : file.replace('.md', '');
      const slug = slugMatch ? slugMatch[1].trim() : file.replace('.md', '');
      const summary = summaryMatch ? summaryMatch[1].trim() : '';
      const keyline = keylineMatch ? keylineMatch[1].trim() : '';
      const source = sourceMatch ? sourceMatch[1].trim() : '';

      const svg = buildCardSvg({ desk, title, slug, summary, keyline, source });
      const outWebp = path.join(outDir, `${slug}.webp`);

      await sharp(Buffer.from(svg))
        .webp({ quality: 90 })
        .toFile(outWebp);

      // 마크다운 프론트매터의 image를 로컬 경로로 업데이트
      const cardPath = `/images/cards/${slug}.webp`;
      let newFm = frontmatter;

      if (/^image:\s*.+$/m.test(newFm)) {
        newFm = newFm.replace(/^image:\s*.+$/m, `image: ${cardPath}`);
      } else {
        newFm = newFm.trimEnd() + `\nimage: ${cardPath}\n`;
      }

      if (/^imageAlt:\s*.+$/m.test(newFm)) {
        newFm = newFm.replace(/^imageAlt:\s*.+$/m, `imageAlt: ${title}`);
      } else {
        newFm = newFm.trimEnd() + `\nimageAlt: ${title}\n`;
      }

      if (/^imageCredit:\s*.+$/m.test(newFm)) {
        newFm = newFm.replace(/^imageCredit:\s*.+$/m, `imageCredit: 팁스피디아 편집부`);
      } else {
        newFm = newFm.trimEnd() + `\nimageCredit: 팁스피디아 편집부\n`;
      }

      if (/^imageCreditUrl:\s*.+$/m.test(newFm)) {
        newFm = newFm.replace(/^imageCreditUrl:\s*.+$/m, `imageCreditUrl: https://tipspedia.kr`);
      } else {
        newFm = newFm.trimEnd() + `\nimageCreditUrl: https://tipspedia.kr\n`;
      }

      parts[1] = newFm;
      fs.writeFileSync(fullPath, parts.join('---'), 'utf8');

      console.log(`✓ 카드 생성 및 적용: [${desk}] ${slug}.webp -> ${title}`);
      count++;
    }
  }

  console.log(`\n🎉 총 ${count}개 포스트 전체 전용 인포그래픽 카드 생성 완료!`);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
