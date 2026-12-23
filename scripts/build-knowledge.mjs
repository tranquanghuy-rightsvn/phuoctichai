// Gom tư liệu cho chatbot từ chính nội dung website -> worker/knowledge.json. Chạy: npm run build
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(import.meta.dirname, '..');
const html = path.join(root, 'html');
const PAGES = ['gioi-thieu', 'nha-ruong', 'dinh-lang', 'mieu-cay-thi', 'chua-phuoc-buu', 'gom-phuoc-tich', 'lo-gom-ngo-xom', 'ban-do-so', 'tour'];

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" };
const text = s => s
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<(script|style|svg|button)\b[\s\S]*?<\/\1>/g, '')
  .replace(/<h[1-4][^>]*>/g, '\n## ')
  .replace(/<li[^>]*>/g, '\n- ')
  .replace(/<\/(td|th)>/g, ' | ')
  .replace(/<\/(p|div|h[1-4]|li|tr|ul|ol|section)>|<br\s*\/?>/g, '\n')
  .replace(/<[^>]+>/g, '')
  .replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? m)
  .replace(/[ \t]+/g, ' ')
  .replace(/ *\n\s*/g, '\n')
  .trim();

// data.js và chat.js viết cho trình duyệt: chạy trong sandbox với document rỗng để lấy dữ liệu
const window = {};
const ctx = vm.createContext({ window, document: { querySelectorAll: () => [] } });
for (const f of ['data.js', 'chat.js']) vm.runInContext(fs.readFileSync(path.join(html, 'assets/js', f), 'utf8'), ctx);

const parts = PAGES.map(p => {
  const doc = fs.readFileSync(path.join(html, p, 'index.html'), 'utf8');
  return `<trang url="/${p}/">\n${text(doc.slice(doc.indexOf('<main'), doc.indexOf('</main>')))}\n</trang>`;
});
parts.push(`<hoi_dap_da_kiem_duyet>\n${window.PT_CHAT_KB.filter(e => e.src).map(e => `[${e.src}]\n${text(e.a)}`).join('\n\n')}\n</hoi_dap_da_kiem_duyet>`);

const knowledge = parts.join('\n\n');
fs.writeFileSync(path.join(root, 'worker/knowledge.json'), JSON.stringify({ knowledge }));
console.log(`worker/knowledge.json: ${knowledge.length} ký tự, ${PAGES.length} trang + ${window.PT_CHAT_KB.length} mục hỏi đáp`);
