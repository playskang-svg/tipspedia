import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(__dirname, '../content');

const imageMap = {
  'stock/short-selling-meaning.md': {
    image: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3',
    imageAlt: '붉은색과 초록색으로 주가 변동을 나타내는 주식 시장 거래 차트 화면',
    imageCredit: 'Markus Spiske',
    imageCreditUrl: 'https://unsplash.com/@markusspiske?utm_source=tipspedia&utm_medium=referral',
  },
  'stock/dividend-stock-meaning.md': {
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e',
    imageAlt: '유리병에 저축된 동전들과 자라나는 새싹, 배당 수익 이미지',
    imageCredit: 'micheile henderson',
    imageCreditUrl: 'https://unsplash.com/@micheile?utm_source=tipspedia&utm_medium=referral',
  },
  'stock/etf-meaning.md': {
    image: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f',
    imageAlt: '다양한 종목의 주가 지수와 캔들스틱 그래프가 표시된 증권 분석 모니터',
    imageCredit: 'Tech Daily',
    imageCreditUrl: 'https://unsplash.com/@techdaily?utm_source=tipspedia&utm_medium=referral',
  },
  'stock/preferred-stock-meaning.md': {
    image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44',
    imageAlt: '주주 회의실에서 재무 제표와 주식 배당 보고서를 검토하는 투자자',
    imageCredit: 'Austin Distel',
    imageCreditUrl: 'https://unsplash.com/@austindistel?utm_source=tipspedia&utm_medium=referral',
  },
  'stock/rights-issue-meaning.md': {
    image: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7',
    imageAlt: '노트북 화면에 띄워진 기업 자본 증자 및 주식 시장 가격 변동 차트',
    imageCredit: 'Maxim Hopman',
    imageCreditUrl: 'https://unsplash.com/@maximhopman?utm_source=tipspedia&utm_medium=referral',
  },
  'money/dormant-account-search.md': {
    image: 'https://images.unsplash.com/photo-1559526324-593bc073d938',
    imageAlt: '책상 위에 놓인 노란 돼지저금통과 잠들어 있던 잔고 동전들',
    imageCredit: 'Fabian Blank',
    imageCreditUrl: 'https://unsplash.com/@blankerfaeb?utm_source=tipspedia&utm_medium=referral',
  },
  'money/hidden-insurance-money.md': {
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3',
    imageAlt: '스마트폰 금융 앱을 통해 숨은 보험금과 환급 계좌를 확인하는 화면',
    imageCredit: 'rupixen',
    imageCreditUrl: 'https://unsplash.com/@rupixen?utm_source=tipspedia&utm_medium=referral',
  },
  'phishing/phone-identity-theft-block.md': {
    image: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3',
    imageAlt: '노트북 키보드 위에 놓인 자물쇠와 개인정보 보안 심볼',
    imageCredit: 'FLY:D',
    imageCreditUrl: 'https://unsplash.com/@flyd2069?utm_source=tipspedia&utm_medium=referral',
  },
  'phishing/voice-phishing-cases.md': {
    image: 'https://images.unsplash.com/photo-1577563908411-5077b6dc7624',
    imageAlt: '의심스러운 발신 번호의 통화를 받으며 신중하게 확인하는 스마트폰 사용자',
    imageCredit: 'Hassan OUAJBIR',
    imageCreditUrl: 'https://unsplash.com/@hassanouajbir?utm_source=tipspedia&utm_medium=referral',
  },
  'documents/career-certificate.md': {
    image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4',
    imageAlt: '책상 위에 정갈하게 놓인 경력 증명 서류와 만년필',
    imageCredit: 'Markus Winkler',
    imageCreditUrl: 'https://unsplash.com/@markuswinkler?utm_source=tipspedia&utm_medium=referral',
  },
  'documents/insurance-payment-certificate.md': {
    image: 'https://images.unsplash.com/photo-1450133064473-71024230f91b',
    imageAlt: '공식 공공 기관 제출용 서류에 서명하는 비즈니스 실무자',
    imageCredit: 'Romain Dancre',
    imageCreditUrl: 'https://unsplash.com/@romaindancre?utm_source=tipspedia&utm_medium=referral',
  },
  'documents/unmanned-kiosk.md': {
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4',
    imageAlt: '터치스크린 디지털 민원 키오스크 화면을 조작하는 모습',
    imageCredit: 'Headway',
    imageCreditUrl: 'https://unsplash.com/@headwayio?utm_source=tipspedia&utm_medium=referral',
  },
  'news/2026-h2-changes.md': {
    image: 'https://images.unsplash.com/photo-1506784365847-bbad939e9335',
    imageAlt: '하반기 주요 일정과 정책 제도가 표기된 데스크 캘린더와 메모장',
    imageCredit: 'Behnam Norouzi',
    imageCreditUrl: 'https://unsplash.com/@benthursday?utm_source=tipspedia&utm_medium=referral',
  },
  'news/animal-abuse-report.md': {
    image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b',
    imageAlt: '공원에서 활기차고 건강하게 뛰어노는 두 마리의 반려견',
    imageCredit: 'Alvan Nee',
    imageCreditUrl: 'https://unsplash.com/@alvannee?utm_source=tipspedia&utm_medium=referral',
  },
  'news/pet-loss-grief-recovery.md': {
    image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1',
    imageAlt: '따뜻한 햇살 아래서 평화롭게 휴식을 취하고 있는 강아지',
    imageCredit: 'ipet photo',
    imageCreditUrl: 'https://unsplash.com/@ipet_photo?utm_source=tipspedia&utm_medium=referral',
  },
  'sites/tipspedia-network-sites.md': {
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
    imageAlt: '노트북과 디지털 화면에 표시된 웹사이트 네트워크 및 데이터 분석 허브',
    imageCredit: 'Carlos Muza',
    imageCreditUrl: 'https://unsplash.com/@kmuza?utm_source=tipspedia&utm_medium=referral',
  },
};

let count = 0;
for (const [relPath, imgData] of Object.entries(imageMap)) {
  const fullPath = path.join(base, relPath);
  if (!fs.existsSync(fullPath)) {
    console.warn(`파일 없음: ${relPath}`);
    continue;
  }

  let content = fs.readFileSync(fullPath, 'utf8');

  // 프론트매터 구분자 찾기
  const parts = content.split('---');
  if (parts.length < 3) {
    console.warn(`프론트매터 없음: ${relPath}`);
    continue;
  }

  let frontmatter = parts[1];
  if (/^image:\s*/m.test(frontmatter)) {
    console.log(`이미 있음: ${relPath}`);
    continue;
  }

  const imageBlock = `
image: ${imgData.image}
imageAlt: ${imgData.imageAlt}
imageCredit: ${imgData.imageCredit}
imageCreditUrl: ${imgData.imageCreditUrl}`;

  // 프론트매터 끝 직전에 주입
  frontmatter = frontmatter.trimEnd() + imageBlock + '\n';
  parts[1] = frontmatter;
  const newContent = parts.join('---');

  fs.writeFileSync(fullPath, newContent, 'utf8');
  console.log(`✓ 이미지 추가 완료: ${relPath}`);
  count++;
}

console.log(`\n총 ${count}개 파일에 이미지 메타데이터 주입 완료!`);

