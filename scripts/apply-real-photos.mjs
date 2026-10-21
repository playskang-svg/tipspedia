import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.resolve(rootDir, 'public/images/posts');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// 30편 전체 주제별 1:1 완벽 매칭 고품질 실사 사진 정의
export const PHOTO_DATA = {
  // === 주식 (stock) ===
  'short-selling-meaning': {
    url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3',
    alt: '주식 시장 하락 캔들스틱 차트 실사',
    credit: 'Unsplash (Maxim Hopman)',
  },
  'dividend-stock-meaning': {
    url: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e',
    alt: '동전과 저축 새싹으로 나타낸 배당 투자 결실 실사',
    credit: 'Unsplash (Micheile Henderson)',
  },
  'etf-meaning': {
    url: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f',
    alt: '다양한 지수와 주식 차트 분석 모니터 화면 실사',
    credit: 'Unsplash (Nicholas Cappello)',
  },
  'preferred-stock-meaning': {
    url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44',
    alt: '기업 재무제표와 투자 보고서 분석 실사',
    credit: 'Unsplash (Austin Distel)',
  },
  'rights-issue-meaning': {
    url: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7',
    alt: '노트북으로 확인하는 유상증자 및 주식 시장 거래 실사',
    credit: 'Unsplash (Rubaitul Azad)',
  },

  // === 숨은돈찾기 (money) ===
  'card-point-cash': {
    url: 'https://images.unsplash.com/photo-1646992914433-de93d0d06c98',
    alt: '다양한 신용카드와 포인트 현금화 실사',
    credit: 'Unsplash (CardMapr.nl)',
  },
  'dormant-account-search': {
    url: 'https://images.unsplash.com/photo-1559526324-593bc073d938',
    alt: '돼지저금통과 잠든 동전을 모으는 휴면 계좌 실사',
    credit: 'Unsplash (Fabian Blank)',
  },
  'hidden-insurance-money': {
    url: 'https://images.unsplash.com/photo-1563986768609-322da13575f3',
    alt: '스마트폰 모바일 뱅킹으로 숨은 보험금 조회 실사',
    credit: 'Unsplash (freestocks)',
  },
  'health-insurance-refund': {
    url: 'https://images.unsplash.com/photo-1625980344922-a4df108b2bd0',
    alt: '병원비 영수증과 계산기로 정산하는 환급금 실사',
    credit: 'Unsplash (Towfiqu barbhuiya)',
  },
  'unclaimed-tax-refund': {
    localFile: path.resolve(rootDir, '../bizhelp/assets/images/topic-tax-invoice.jpg'),
    alt: '국세청 홈택스 세무 서류 및 세금 계산서 실사',
    credit: '비즈헬프 세무 아카이브',
  },

  // === 보이스피싱 (phishing) ===
  'smishing-clicked': {
    url: 'https://images.unsplash.com/photo-1778466401664-145d10ea6e49',
    alt: '스마트폰 화면에 수신된 의심스러운 문자 메시지 실사',
    credit: 'Unsplash',
  },
  'phone-identity-theft-block': {
    url: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3',
    alt: '사이버 보안 자물쇠와 키보드로 개인정보 명의도용 차단 실사',
    credit: 'Unsplash (FlyD)',
  },
  'voice-phishing-cases': {
    url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b',
    alt: '스마트폰 사이버 보안 및 사기 예방 모니터링 실사',
    credit: 'Unsplash (Dan Nelson)',
  },
  'voice-phishing-payment-stop': {
    url: 'https://images.unsplash.com/photo-1706534267290-281a6647d56d',
    alt: '금융기관 ATM 단말기 및 긴급 지급정지 실사',
    credit: 'Unsplash',
  },

  // === 증명서 발급 (documents) ===
  'insurance-payment-certificate': {
    url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40',
    alt: '사무실 책상에서 4대보험 완납증명 서류를 검토하는 실사',
    credit: 'Unsplash (Scott Graham)',
  },
  'career-certificate': {
    url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c',
    alt: '정갈한 서류철과 펜으로 작성된 경력증명서 실사',
    credit: 'Unsplash (Kelly Sikkema)',
  },
  'unmanned-kiosk': {
    url: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12',
    alt: '공공기관 디지털 무인민원발급기 터치스크린 실사',
    credit: 'Unsplash (Luke Chesser)',
  },
  'building-register-vs-registry': {
    url: 'https://images.unsplash.com/photo-1744273876148-71718f401231',
    alt: '아파트 건축물과 권리분석 서류 대조 실사',
    credit: 'Unsplash',
  },
  'registry-certificate-issue': {
    url: 'https://images.unsplash.com/photo-1708242152350-4c34d2ee5a4d',
    alt: '인터넷등기소 등기부등본 확인 아파트 단지 전경 실사',
    credit: 'Unsplash',
  },

  // === 환불 · 보상 (refund) ===
  'consumer-dispute-standard': {
    url: 'https://images.unsplash.com/photo-1741851360205-2c2edc13c04e',
    alt: '공정한 소비자 분쟁 해결과 법적 기준을 상징하는 실사',
    credit: 'Unsplash',
  },
  'gifticon-refund': {
    url: 'https://images.unsplash.com/photo-1684377961632-a3e9dc0c0977',
    alt: '카페 커피 음료와 모바일 모바일쿠폰 환불 실사',
    credit: 'Unsplash',
  },
  'gym-pilates-refund': {
    url: 'https://images.unsplash.com/photo-1638536532686-d610adfc8e5c',
    alt: '피트니스 헬스장 덤벨과 운동 기구 중도 해지 환불 실사',
    credit: 'Unsplash',
  },
  'online-shopping-withdrawal': {
    url: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73',
    alt: '스마트폰 온라인 쇼핑 결제 및 반품 청약철회 실사',
    credit: 'Unsplash (Blake Wisz)',
  },
  'parcel-lost-compensation': {
    url: 'https://images.unsplash.com/photo-1771902875323-9c772bcfc9ea',
    alt: '문 앞 배송된 택배 박스와 분실 보상 실사',
    credit: 'Unsplash',
  },

  // === 생활정보 뉴스 (news) ===
  '2026-h2-changes': {
    url: 'https://images.unsplash.com/photo-1506784365847-bbad939e9335',
    alt: '2026년 하반기 정책과 제도를 메모하는 데스크 달력 실사',
    credit: 'Unsplash (Curtis MacNewton)',
  },
  'animal-abuse-report': {
    url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b',
    alt: '공원에서 건강하고 활기차게 뛰노는 반려견 실사',
    credit: 'Unsplash (Alvan Nee)',
  },
  'pet-loss-grief-recovery': {
    url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1',
    alt: '따뜻한 온기를 나누며 휴식하는 반려견과 펫로스 극복 실사',
    credit: 'Unsplash (Marek Szturc)',
  },
  'chuseok-hospital-pharmacy': {
    url: 'https://images.unsplash.com/photo-1708758308011-ed8f5e3b4ca3',
    alt: '명절 연휴 당번 약국과 의약품 진열대 실사',
    credit: 'Unsplash',
  },
  'civil-defense-training-2026': {
    url: 'https://images.unsplash.com/photo-1722074764794-3bd97ff3047c',
    alt: '2026 민방위 사이버 교육 이수 및 모바일 통지서 실사',
    credit: 'Unsplash',
  },

  // === 패밀리 허브 (sites) ===
  'tipspedia-network-sites': {
    url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
    alt: '노트북 화면 속 팁스피디아 패밀리 정보 웹사이트 실사',
    credit: 'Unsplash (Carlos Muza)',
  },
};

async function processImages() {
  console.log('🚀 30편 전체 실사 사진 처리 및 WebP 최적화 시작...');

  for (const [slug, data] of Object.entries(PHOTO_DATA)) {
    const targetPath = path.join(outDir, `${slug}.webp`);
    try {
      let inputBuffer;
      if (data.localFile && fs.existsSync(data.localFile)) {
        inputBuffer = fs.readFileSync(data.localFile);
        console.log(`📁 로컬 파일 사용: ${slug} <- ${data.localFile}`);
      } else if (data.url) {
        // Unsplash 고해상도 원본 가져오기 (너비 1200px)
        const fetchUrl = `${data.url}?w=1200&auto=format&fit=crop&q=80`;
        const res = await fetch(fetchUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        inputBuffer = Buffer.from(await res.arrayBuffer());
      } else {
        throw new Error('No valid source');
      }

      // sharp로 800x533 (3:2 비율) WebP 압축 (용량 30~60KB 수준, 웹성능 100점 극대화)
      await sharp(inputBuffer)
        .resize(800, 533, { fit: 'cover', position: 'center' })
        .webp({ quality: 80, effort: 6 })
        .toFile(targetPath);

      const stat = fs.statSync(targetPath);
      console.log(`✅ [${slug}] 변환 완료: ${Math.round(stat.size / 1024)}KB -> ${targetPath}`);
    } catch (err) {
      console.error(`❌ [${slug}] 처리 실패:`, err.message);
    }
  }

  console.log('\n📝 마크다운 프론트매터 업데이트 시작...');
  const dirs = ['documents', 'money', 'news', 'phishing', 'refund', 'sites', 'stock'];
  let updatedCount = 0;

  for (const dir of dirs) {
    const dirPath = path.join(rootDir, 'content', dir);
    if (!fs.existsSync(dirPath)) continue;

    const files = fs.readdirSync(dirPath);
    for (const file of files) {
      if (!file.endsWith('.md')) continue;
      const slug = file.replace('.md', '');
      const photoInfo = PHOTO_DATA[slug];
      if (!photoInfo) {
        console.warn(`⚠️ 정의되지 않은 slug: ${slug}`);
        continue;
      }

      const filePath = path.join(dirPath, file);
      let content = fs.readFileSync(filePath, 'utf8');

      // frontmatter 정규식 치환
      // image: ...
      const newImagePath = `/images/posts/${slug}.webp`;
      content = content.replace(/image:\s*.+/g, `image: ${newImagePath}`);

      // imageAlt: ...
      if (/imageAlt:\s*.+/.test(content)) {
        content = content.replace(/imageAlt:\s*.+/g, `imageAlt: ${photoInfo.alt}`);
      } else {
        content = content.replace(/(image:\s*.+)/, `$1\nimageAlt: ${photoInfo.alt}`);
      }

      // imageCredit: ...
      if (/imageCredit:\s*.+/.test(content)) {
        content = content.replace(/imageCredit:\s*.+/g, `imageCredit: ${photoInfo.credit}`);
      } else {
        content = content.replace(/(imageAlt:\s*.+)/, `$1\nimageCredit: ${photoInfo.credit}`);
      }

      // imageCreditUrl: ...
      const creditUrl = photoInfo.url ?? 'https://tipspedia.kr';
      if (/imageCreditUrl:\s*.+/.test(content)) {
        content = content.replace(/imageCreditUrl:\s*.+/g, `imageCreditUrl: ${creditUrl}`);
      } else {
        content = content.replace(/(imageCredit:\s*.+)/, `$1\nimageCreditUrl: ${creditUrl}`);
      }

      fs.writeFileSync(filePath, content, 'utf8');
      updatedCount++;
      console.log(`✓ [${dir}/${file}] 프론트매터 업데이트 완료`);
    }
  }

  console.log(`\n🎉 총 ${updatedCount}개 포스트 실사 사진 적용 및 프론트매터 업데이트 완료!`);
}

processImages().catch(console.error);
