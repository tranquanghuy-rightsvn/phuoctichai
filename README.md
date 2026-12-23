# Phước Tích AI Heritage – Hương Xưa Làng Cổ

Website tĩnh (HTML/CSS/JS thuần) trong thư mục `html/`, cộng một Cloudflare Worker nhỏ (`worker/`) cho trợ lý ảo (Claude Haiku) và nhận diện ảnh (Claude Sonnet).

## Chạy thử
Mỗi trang là một thư mục có `index.html`, nên URL có dạng `/tour/`, `/nha-ruong/` (có dấu `/` ở cuối) trên mọi hosting tĩnh, không cần cấu hình thêm. Không mở trực tiếp bằng file://:

```bash
npm install
cp .dev.vars.example .dev.vars   # điền ANTHROPIC_API_KEY (file này không lên git)
npm run dev                      # mở địa chỉ hiện ra trong terminal
```

Không có khóa API thì mọi trang vẫn chạy; trợ lý ảo dùng câu trả lời soạn sẵn, nhận diện ảnh dùng bộ dự phòng trên trình duyệt.

Đường dẫn ảnh/CSS/JS bắt đầu bằng `/assets/`, nên trang cần đặt ở **gốc tên miền** (ví dụ `huongxuaphuoctich.vn/`, không phải `tenmien.vn/thu-muc-con/`).
Camera điện thoại và "Vị trí của tôi" chỉ chạy trên **https** (hoặc localhost).

## Deploy (Cloudflare Workers)
```bash
npx wrangler login
npm run deploy
npx wrangler secret put ANTHROPIC_API_KEY   # dán khóa khi được hỏi, chỉ cần làm một lần
```
Nên đặt hạn mức chi tiêu cho khóa trong Claude Console. Mỗi IP bị giới hạn 10 câu hỏi và 6 ảnh mỗi phút (`wrangler.jsonc`).

## Các trang
| File | Nội dung |
|---|---|
| index/ | Trang chủ tổng quan |
| gioi-thieu/ | Lịch sử làng |
| ai-nhan-dien/ | Nhận diện di tích bằng ảnh (Claude Sonnet; dự phòng TensorFlow.js trên trình duyệt) |
| ho-so-di-san/ | Danh mục hồ sơ |
| nha-ruong / dinh-lang / mieu-cay-thi / chua-phuoc-buu / gom-phuoc-tich / lo-gom-ngo-xom (thư mục) | 6 hồ sơ chi tiết |
| ban-do-so/ | Bản đồ số + lộ trình |
| tro-ly-ai/ | Trợ lý ảo |

## Cập nhật dữ liệu
Toàn bộ dữ liệu di sản nằm ở `html/assets/js/data.js`:
- **GPS**: điền `gps: [16.xxxxxx, 107.xxxxxx]` cho từng di tích (đang `null` → hiện "Đang đo thực địa").
- **Video**: clip .mp4 + ảnh bìa .webp cùng tên trong `html/assets/video/`, điền `video: '/assets/video/ten.mp4'` (`null` → hiện khung "Đang cập nhật"). Clip tổng quan dùng ở trang Giới thiệu.
- **Ảnh**: thêm file `.webp` vào `html/assets/img/` theo quy ước `PT-XX-001_NN.webp` rồi tăng số trong `gallery`.
- Vị trí ghim trên sơ đồ: `map: { x, y }` tính theo % ảnh `so-do-tham-quan.webp`.

## Trợ lý ảo
- Tư liệu lấy từ nội dung các trang trong `html/` và mảng `KB` trong `html/assets/js/chat.js`. Sửa nội dung xong chạy `npm run build` (lệnh deploy tự chạy).
- Cách trả lời, câu từ chối câu hỏi không liên quan: `worker/prompt.js`. Mô hình và giới hạn: `worker/index.js`.

## Dạy AI nhận diện ảnh
Ảnh của khách được gửi tới `/api/vision` (`worker/vision.js`), Claude Sonnet so với tối đa 4 ảnh mẫu mỗi nhóm. Khi API lỗi hoặc hết lượt, trang tự dùng bộ nhận diện nhỏ trên trình duyệt.

1. Bỏ ảnh chụp thực tế vào `ai-refs/<MÃ>/` (`PT-NR`, `PT-DL`, `PT-MT`, `PT-CC`, `PT-GM`, `PT-LG`; `KHAC` là ảnh không phải di tích).
2. Chạy `npm run build:refs`: lệnh in độ chính xác và ghi `worker/vision-refs.json` (ảnh mẫu cho Claude) và `html/assets/ai/model.json` (bộ dự phòng).

Nên có khoảng 50 ảnh mỗi nhóm, chụp nhiều góc, nhiều thời điểm. Chùa Phước Bửu mới có 2 ảnh nên cần bổ sung trước.
