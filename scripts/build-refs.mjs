// Huấn luyện bộ nhận diện từ ảnh mẫu -> html/assets/ai/model.json. Chạy: npm run build:refs
// MobileNet (không đổi) + ridge regression cân bằng theo lớp. In kèm độ chính xác khi giấu từng ảnh ra khỏi bộ dạy.
import fs from 'node:fs';
import path from 'node:path';
import { loadModel, embedFile } from './lib-embed.mjs';
import { listRefs } from './refs-manifest.mjs';

const LAMBDA = 0.1;   // độ "thận trọng": lớn hơn = ít nhận sai nhưng hay nói chưa nhận ra
const THRESHOLD = 0.5; // điểm tối thiểu để khẳng định
const NEAR_DUP = 0.88; // ảnh giống nhau hơn mức này coi là cùng một cú chụp, không tính khi đo

const dot = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };

// Giải A·X = B (khử Gauss có chọn phần tử trụ)
const solve = (A, B) => {
  const n = A.length, m = B[0].length;
  A = A.map(r => r.slice()); B = B.map(r => r.slice());
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]];
    for (let j = i + 1; j < n; j++) {
      const f = A[j][i] / A[i][i];
      if (!f) continue;
      for (let k = i; k < n; k++) A[j][k] -= f * A[i][k];
      for (let k = 0; k < m; k++) B[j][k] -= f * B[i][k];
    }
  }
  for (let i = n - 1; i >= 0; i--) for (let k = 0; k < m; k++) {
    let s = B[i][k];
    for (let j = i + 1; j < n; j++) s -= A[i][j] * B[j][k];
    B[i][k] = s / A[i][i];
  }
  return B;
};

const refs = listRefs();
await loadModel();
for (const r of refs) r.v = await embedFile(r.file);
const codes = [...new Set(refs.map(r => r.code))];
const K = refs.map(a => refs.map(b => dot(a.v, b.v)));

const train = idx => {
  const count = {};
  for (const i of idx) count[refs[i].code] = (count[refs[i].code] || 0) + 1;
  return solve(
    idx.map((a, x) => idx.map((b, y) => K[a][b] + (x === y ? (LAMBDA * count[refs[a].code]) / 10 : 0))),
    idx.map(i => codes.map(c => (refs[i].code === c ? 1 : 0))),
  );
};

// Đo độ chính xác: mỗi ảnh được chấm bởi bộ nhận diện chưa từng thấy nó (và ảnh gần trùng)
const all = refs.map((_, i) => i);
const table = Object.fromEntries(codes.map(c => [c, { anh: 0, dung: 0, 'chưa nhận ra': 0, sai: 0 }]));
for (const q of all) {
  const idx = all.filter(i => i !== q && K[q][i] < NEAR_DUP);
  const alpha = train(idx);
  const score = codes.map((_, k) => idx.reduce((s, i, j) => s + alpha[j][k] * K[q][i], 0));
  const best = score.indexOf(Math.max(...score));
  const guess = codes[best] === 'KHAC' || score[best] < THRESHOLD ? null : codes[best];
  const row = table[refs[q].code];
  row.anh++;
  if (refs[q].code === 'KHAC') row[guess ? 'sai' : 'dung']++;
  else row[guess === refs[q].code ? 'dung' : guess ? 'sai' : 'chưa nhận ra']++;
}
console.table(table);

const alpha = train(all);
const dim = refs[0].v.length;
const weights = codes.map((_, k) => {
  const w = new Float32Array(dim);
  refs.forEach((r, i) => { for (let d = 0; d < dim; d++) w[d] += alpha[i][k] * r.v[d]; });
  return Buffer.from(w.buffer).toString('base64');
});
const out = path.resolve(import.meta.dirname, '../html/assets/ai/model.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ dim, threshold: THRESHOLD, images: refs.length, codes, weights }));
console.log(`Đã ghi ${out} (${Math.round(fs.statSync(out).size / 1024)} KB, ${refs.length} ảnh)`);
