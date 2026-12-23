// Chọn tối đa 4 ảnh mẫu mỗi nhóm, thu nhỏ -> worker/vision-refs.json để Claude so ảnh của khách. Chạy: npm run build:refs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { listRefs } from './refs-manifest.mjs';

const PER_GROUP = 4;
const groups = Map.groupBy(listRefs().filter(r => r.code !== 'KHAC'), r => r.code);
const refs = {};
for (const [code, list] of groups) {
  const n = Math.min(PER_GROUP, list.length);
  // lấy cách đều để có cả ảnh trên site lẫn khung hình video
  const picked = Array.from({ length: n }, (_, i) => list[Math.floor((i + 0.5) * list.length / n)].file);
  refs[code] = await Promise.all(picked.map(async f => (await sharp(f).rotate().flatten({ background: '#fff' })
    .resize(512, 512, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer()).toString('base64')));
}
const out = path.resolve(import.meta.dirname, '../worker/vision-refs.json');
fs.writeFileSync(out, JSON.stringify(refs));
console.log(`worker/vision-refs.json: ${Object.entries(refs).map(([c, l]) => `${c} ${l.length}`).join(', ')} ảnh, ${Math.round(fs.statSync(out).size / 1024)} KB`);
