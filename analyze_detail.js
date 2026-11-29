import fs from 'fs';

const html = fs.readFileSync('aurora_page.html', 'utf-8');

// 1. Tìm tất cả các URL ảnh từ ladicdn.com
const ladicdnRegex = /(https:\/\/w\.ladicdn\.com\/[^\s"'<>\)]+)/gi;
const allLadiUrls = new Set();
let m;
while ((m = ladicdnRegex.exec(html)) !== null) {
  allLadiUrls.add(m[1]);
}
console.log('=== TẤT CẢ TÀI NGUYÊN LADICDN (' + allLadiUrls.size + ' tệp) ===');
for (const u of allLadiUrls) {
  console.log(u);
}

// 2. Tìm tất cả các đoạn text hiển thị
console.log('\n=== CÁC ĐOẠN TEXT CHÍNH TRÊN THIỆP ===');
const textRegex = /<(?:p|span|h[1-6]|div|a)[^>]*class="[^"]*(?:widget-element|ladi-headline|ladi-paragraph|ladi-button)[^"]*"[^>]*>([\s\S]*?)<\/(?:p|span|h[1-6]|div|a)>/gi;
const texts = [];
while ((m = textRegex.exec(html)) !== null) {
  const clean = m[1].replace(/<[^>]+>/g, '').trim();
  if (clean && clean.length > 1 && !texts.includes(clean)) {
    texts.push(clean);
  }
}
for (const t of texts) {
  console.log('-', t);
}
