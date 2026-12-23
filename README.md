# Phước Tích AI Heritage – Hương Xưa Làng Cổ

Website tĩnh (HTML/CSS/JS thuần, không cần build), toàn bộ nằm trong thư mục `html/`.

## Chạy thử
Mỗi trang là một thư mục có `index.html`, nên URL có dạng `/tour/`, `/nha-ruong/` (có dấu `/` ở cuối) trên mọi hosting tĩnh, không cần cấu hình thêm. Không mở trực tiếp bằng file://:

```bash
cd html
python3 -m http.server 8765
# mở http://localhost:8765
```

Đường dẫn ảnh/CSS/JS bắt đầu bằng `/assets/`, nên trang cần đặt ở **gốc tên miền** (ví dụ `huongxuaphuoctich.vn/`, không phải `tenmien.vn/thu-muc-con/`).
Camera điện thoại và "Vị trí của tôi" chỉ chạy trên **https** (hoặc localhost). Có thể deploy lên GitHub Pages / Netlify / Vercel bằng cách upload nội dung thư mục `html/` (đặt thư mục gốc/output là `html`).

## Các trang
| File | Nội dung |
|---|---|
| index/ | Trang chủ tổng quan |
| gioi-thieu/ | Lịch sử làng |
| ai-nhan-dien/ | AI Scanner (TensorFlow.js MobileNet, chạy trên trình duyệt) |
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

Câu trả lời của trợ lý ảo: `html/assets/js/chat.js` (mảng `KB`, từ khóa không dấu).
