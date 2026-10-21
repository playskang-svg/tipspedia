import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const testDir = path.resolve(__dirname, '../public/test_photos');
if (!fs.existsSync(testDir)) fs.mkdirSync(testDir, { recursive: true });

// 28편의 포스트 주제별 완벽하게 일치하는 실사 사진 매핑
export const PHOTO_MAP = {
  // === 주식 (stock) ===
  // 1. 공매도 뜻 (주식 차트와 캔들스틱 그래프 실사)
  'short-selling-meaning': 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3',
  // 2. 배당주 뜻 (금융 저축과 동전, 투자 결실 실사)
  'dividend-stock-meaning': 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e',
  // 3. ETF 뜻 (다양한 지수 차트 모니터 실사)
  'etf-meaning': 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f',
  // 4. 우선주 뜻 (기업 재무 분석 및 투자 보고서 실사)
  'preferred-stock-meaning': 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44',
  // 5. 유상증자 뜻 (노트북 주식 시장 거래 화면 실사)
  'rights-issue-meaning': 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7',

  // === 숨은돈찾기 (money) ===
  // 6. 카드포인트 조회 (원래 들어있던 검증된 실사: 신용카드 여러 장)
  'card-point-cash': 'https://images.unsplash.com/photo-1646992914433-de93d0d06c98',
  // 7. 휴면계좌 찾기 (돼지저금통과 잠든 동전 실사)
  'dormant-account-search': 'https://images.unsplash.com/photo-1559526324-593bc073d938',
  // 8. 숨은 보험금 찾기 (스마트폰 모바일 뱅킹 앱 실사)
  'hidden-insurance-money': 'https://images.unsplash.com/photo-1563986768609-322da13575f3',
  // 9. 병원비 환급금 (원래 들어있던 검증된 실사: 계산기와 영수증/의료)
  'health-insurance-refund': 'https://images.unsplash.com/photo-1625980344922-a4df108b2bd0',

  // === 보이스피싱 (phishing) ===
  // 10. 스미싱 문자 클릭 (원래 들어있던 검증된 실사: 스마트폰 화면 조작)
  'smishing-clicked': 'https://images.unsplash.com/photo-1778466401664-145d10ea6e49',
  // 11. 휴대폰 명의도용 차단 (사이버 보안 자물쇠와 키보드 실사)
  'phone-identity-theft-block': 'https://images.unsplash.com/photo-1563013544-824ae1b704d3',
  // 12. 보이스피싱 사례 (스마트폰 보안 스크린 실사)
  'voice-phishing-cases': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b',
  // 13. 보이스피싱 지급정지 (원래 들어있던 실사: ATM / 금융 단말기)
  'voice-phishing-payment-stop': 'https://images.unsplash.com/photo-1706534267290-281a6647d56d',

  // === 증명서 발급 (documents) ===
  // 14. 4대보험 완납증명서 (비즈니스 서류 검토 및 공식 계약 서류 실사 - 인물 얼굴 아님!)
  'insurance-payment-certificate': 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40',
  // 15. 경력증명서 (책상 위 정갈한 서류철과 만년필 실사)
  'career-certificate': 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c',
  // 16. 무인민원발급기 (디지털 터치스크린 안내 단말기 실사)
  'unmanned-kiosk': 'https://images.unsplash.com/photo-1531403009284-440f080d1e12',
  // 17. 건축물대장 vs 등기부 (원래 들어있던 실사: 아파트 건축물과 서류)
  'building-register-vs-registry': 'https://images.unsplash.com/photo-1744273876148-71718f401231',
  // 18. 인터넷등기소 등기부등본 (원래 들어있던 실사: 서울 고층 아파트 단지 전경)
  'registry-certificate-issue': 'https://images.unsplash.com/photo-1708242152350-4c34d2ee5a4d',

  // === 환불 · 보상 (refund) ===
  // 19. 소비자분쟁해결기준 (원래 들어있던 실사: 저울과 공정 거래)
  'consumer-dispute-standard': 'https://images.unsplash.com/photo-1741851360205-2c2edc13c04e',
  // 20. 기프티콘 환불 (원래 들어있던 실사: 카페 커피 음료)
  'gifticon-refund': 'https://images.unsplash.com/photo-1684377961632-a3e9dc0c0977',
  // 21. 헬스장·필라테스 환불 (원래 들어있던 실사: 헬스장 덤벨과 피트니스)
  'gym-pilates-refund': 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c',
  // 22. 택배분실·파손 배상 (원래 들어있던 실사: 포장된 택배 박스들)
  'parcel-lost-compensation': 'https://images.unsplash.com/photo-1771902875323-9c772bcfc9ea',

  // === 생활정보 뉴스 (news) ===
  // 23. 2026 하반기 달라지는 제도 (데스크 캘린더와 메모장 실사)
  '2026-h2-changes': 'https://images.unsplash.com/photo-1506784365847-bbad939e9335',
  // 24. 동물학대 신고 (공원에서 뛰노는 건강한 반려견 실사)
  'animal-abuse-report': 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b',
  // 25. 펫로스 극복 (따뜻한 반려견과 함께하는 휴식 실사)
  'pet-loss-grief-recovery': 'https://images.unsplash.com/photo-1543466835-00a7907e9de1',
  // 26. 추석 연휴 병원·약국 (원래 들어있던 실사: 약국 약품 진열)
  'chuseok-hospital-pharmacy': 'https://images.unsplash.com/photo-1708758308011-ed8f5e3b4ca3',
  // 27. 민방위 교육 (원래 들어있던 실사: 훈련/스마트폰 안내)
  'civil-defense-training-2026': 'https://images.unsplash.com/photo-1722074764794-3bd97ff3047c',

  // === 패밀리 허브 (sites) ===
  // 28. 팁스피디아 패밀리 사이트 (노트북 디지털 웹사이트 허브 실사)
  'tipspedia-network-sites': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
};

async function testDownload() {
  console.log('실사 사진 28편 다운로드 및 검증 시작...');
  for (const [slug, url] of Object.entries(PHOTO_MAP)) {
    const res = await fetch(`${url}?w=600&auto=format&fit=crop&q=80`);
    if (!res.ok) {
      console.error(`❌ 에러 (${res.status}): ${slug} -> ${url}`);
    } else {
      const buf = Buffer.from(await res.arrayBuffer());
      fs.writeFileSync(path.join(testDir, `${slug}.jpg`), buf);
      console.log(`✓ 다운로드 성공 (${Math.round(buf.length/1024)}KB): ${slug}.jpg`);
    }
  }
}

testDownload().catch(console.error);
