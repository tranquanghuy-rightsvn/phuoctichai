# Phước Tích AI Heritage – Hương Xưa Làng Cổ

Website tĩnh (HTML/CSS/JS thuần, không cần build).

## Chạy thử
Trang dùng URL không đuôi `.html` (ví dụ `/tour`, `/nha-ruong`), nên cần máy chủ có hỗ trợ, không mở trực tiếp file://:

```bash
cd website
python3 serve.py
# mở http://localhost:8765
```

Khi đưa lên mạng:
- **Apache / hosting cPanel:** file `.htaccess` đã có sẵn.
- **Vercel:** file `vercel.json` (`cleanUrls`) đã có sẵn.
- **Netlify, GitHub Pages:** tự hỗ trợ, không cần cấu hình.
- **Nginx:** thêm `try_files $uri $uri.html $uri/ =404;` vào khối `location /`.
Camera điện thoại và "Vị trí của tôi" chỉ chạy trên **https** (hoặc localhost). Có thể deploy lên GitHub Pages / Netlify / Vercel bằng cách upload nguyên thư mục.

## Các trang
| File | Nội dung |
|---|---|
| index.html | Trang chủ tổng quan |
| gioi-thieu.html | Lịch sử làng |
| ai-nhan-dien.html | AI Scanner (TensorFlow.js MobileNet, chạy trên trình duyệt) |
| ho-so-di-san.html | Danh mục hồ sơ |
| nha-ruong / dinh-lang / mieu-cay-thi / chua-phuoc-buu / gom-phuoc-tich / lo-gom-ngo-xom .html | 6 hồ sơ chi tiết |
| ban-do-so.html | Bản đồ số + lộ trình |
| tro-ly-ai.html | Trợ lý ảo |

## Cập nhật dữ liệu
Toàn bộ dữ liệu di sản nằm ở `assets/js/data.js`:
- **GPS**: điền `gps: [16.xxxxxx, 107.xxxxxx]` cho từng di tích (đang `null` → hiện "Đang đo thực địa").
- **Video**: điền `video: 'ID_YouTube'` (đang `null` → hiện khung "Đang cập nhật").
- **Ảnh**: thêm file `.webp` vào `assets/img/` theo quy ước `PT-XX-001_NN.webp` rồi tăng số trong `gallery`.
- Vị trí ghim trên sơ đồ: `map: { x, y }` tính theo % ảnh `so-do-tham-quan.webp`.

Câu trả lời của trợ lý ảo: `assets/js/chat.js` (mảng `KB`, từ khóa không dấu).
