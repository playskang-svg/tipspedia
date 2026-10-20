import fs from 'node:fs';
const html = fs.readFileSync('dist/index.html', 'utf8');
const cards = html.match(/<article class="directory-card">[\s\S]*?<\/article>/g) || [];
console.log('총 카드 수:', cards.length);
for (const [i, card] of cards.entries()) {
  const titleMatch = card.match(/<h3>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/);
  const imgMatch = card.match(/<img[^>]+src="([^">]+)"/);
  const title = titleMatch ? titleMatch[1].trim() : '무제';
  const src = imgMatch ? imgMatch[1] : '이미지 없음';
  console.log(`[BEST ${i+1}] ${title} -> ${src}`);
}

