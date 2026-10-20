import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(__dirname, '../content');
const desks = ['money', 'refund', 'phishing', 'documents', 'news', 'stock', 'sites'];
const posts = [];

for (const desk of desks) {
  const dir = path.join(base, desk);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.md')) continue;
    const full = path.join(dir, f);
    const content = fs.readFileSync(full, 'utf8');
    const hasImage = /^image:\s*(.+)$/m.test(content);
    const titleMatch = /^title:\s*(.+)$/m.exec(content);
    const title = titleMatch ? titleMatch[1].trim() : f;
    posts.push({ desk, file: f, title, hasImage });
  }
}

console.log('총 글 수:', posts.length);
console.log('이미지 있는 글 수:', posts.filter(p => p.hasImage).length);
console.log('이미지 없는 글 수:', posts.filter(p => !p.hasImage).length);
console.log('\n--- 이미지 없는 글 목록 ---');
for (const p of posts.filter(p => !p.hasImage)) {
  console.log(`[${p.desk}] ${p.file} - ${p.title}`);
}

