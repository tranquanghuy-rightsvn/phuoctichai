// Ảnh mẫu dạy AI nhận diện = ảnh trên site (liệt kê dưới đây) + mọi ảnh trong ai-refs/<MÃ>/.
// Thêm ảnh: bỏ file .jpg/.png/.webp vào ai-refs/<MÃ>/ rồi chạy `npm run build:refs`.
// KHAC = ảnh KHÔNG phải di tích (sông, món ăn, lễ hội...), để AI biết trả lời "chưa nhận ra".
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const img = name => path.join(root, 'html/assets/img', `${name}.webp`);
const num = (code, nums) => nums.map(n => img(`${code}-001_${String(n).padStart(2, '0')}`));

const SITE = {
  // PT-NR-001_18 (lối đi trong ngõ) không dùng: không thấy rõ nhà
  'PT-NR': num('PT-NR', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23]),
  // PT-DL-001_04 không dùng: trông giống nhà rường, khác ngôi đình trong video - cần làng xác nhận
  'PT-DL': [...num('PT-DL', [1, 2, 3]), img('web-dinh-lang-cong'), img('web-dap-xe-qua-dinh')],
  'PT-MT': num('PT-MT', [1, 2, 4, 5, 6, 7, 8]),
  'PT-CC': num('PT-CC', [1, 2]),
  'PT-GM': [...num('PT-GM', [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26]),
    ...['web-gom-moc', 'web-nghe-nhan-gom', 'web-tour-em-be-chum', 'web-tre-em-nan-gom', 'web-tour-khach-ban-xoay', 'web-tour-hoc-sinh-gom'].map(img)],
  'PT-LG': [...num('PT-GM', [6, 7, 18, 27]), img('web-xe-dap-nha-tranh'), img('ben-nuoc-1'), img('ben-nuoc-2')],
  KHAC: ['PT-VH_01', 'PT-VH_02', 'PT-VH_03', 'web-am-thuc-lang', 'web-cau-o-lau', 'web-duong-ven-song', 'web-flycam-khuc-song', 'web-le-hoi-ao-dai',
    'web-le-hoi-tren-cao', 'web-tour-banh-phu-the', 'web-tour-com-nieu', 'web-tour-cong-lang', 'web-tour-moc-my-xuyen', 'web-tour-thuyen-o-lau'].map(img),
};

export const listRefs = () => {
  const out = Object.entries(SITE).flatMap(([code, files]) => files.map(file => ({ code, file })));
  const dir = path.join(root, 'ai-refs');
  for (const code of fs.readdirSync(dir).sort()) {
    if (!SITE[code]) continue;
    for (const f of fs.readdirSync(path.join(dir, code)).sort())
      if (/\.(jpe?g|png|webp)$/i.test(f)) out.push({ code, file: path.join(dir, code, f) });
  }
  return out;
};
