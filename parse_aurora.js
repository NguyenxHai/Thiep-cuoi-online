import fs from 'fs';

const html = fs.readFileSync('aurora_page.html', 'utf-8');

// 1. Tiêu đề
const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
console.log('=== TIÊU ĐỀ ===');
console.log(titleMatch ? titleMatch[1] : 'Không có');

// 2. Nhạc nền (MP3 / Audio)
console.log('\n=== ÂM NHẠC ===');
const mp3s = [];
const mp3Regex = /(https?:\/\/[^\s"'<>]+\.mp3[^\s"'<>]*)/gi;
let m;
while ((m = mp3Regex.exec(html)) !== null) {
  mp3s.push(m[1]);
}
console.log('MP3 URLs:', [...new Set(mp3s)]);

// 3. Phông chữ
console.log('\n=== PHÔNG CHỮ ===');
const fontRegex = /(https?:\/\/(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^\s"'<>]+)/gi;
const fonts = [];
while ((m = fontRegex.exec(html)) !== null) {
  fonts.push(m[1]);
}
console.log('Fonts:', [...new Set(fonts)]);

// Font-family inline
const fontFamilyRegex = /font-family\s*:\s*([^;}"']+)/gi;
const families = [];
while ((m = fontFamilyRegex.exec(html)) !== null) {
  families.push(m[1].trim());
}
console.log('Inline font-families:', [...new Set(families)].slice(0, 15));

// 4. Stylesheets & Scripts
console.log('\n=== CSS LIÊN KẾT ===');
const cssRegex = /<link[^>]*rel=["']stylesheet["'][^>]*href=["']([^"']+)["']/gi;
const css = [];
while ((m = cssRegex.exec(html)) !== null) {
  css.push(m[1]);
}
console.log('CSS:', [...new Set(css)]);

// 5. Hình ảnh
console.log('\n=== HÌNH ẢNH ===');
const imgRegex = /<img[^>]*src=["']([^"']+)["']/gi;
const imgs = [];
while ((m = imgRegex.exec(html)) !== null) {
  imgs.push(m[1]);
}
console.log('Total img tags:', imgs.length);
console.log('Images list (first 25):', [...new Set(imgs)].slice(0, 25));

// 6. Background images
const bgRegex = /url\(["']?([^"')]+)["']?\)/gi;
const bgs = [];
while ((m = bgRegex.exec(html)) !== null) {
  bgs.push(m[1]);
}
console.log('\n=== BACKGROUND IMAGES ===');
console.log('Background URLs (first 20):', [...new Set(bgs)].slice(0, 20));
