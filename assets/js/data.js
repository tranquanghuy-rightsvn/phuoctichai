/* Dữ liệu di sản dùng chung cho mọi trang.
   Khi có tọa độ GPS đo thực địa / link YouTube: điền vào gps & video bên dưới, các trang tự cập nhật. */
const IMG = 'assets/img/';
const range = (code, nums) => nums.map(n => `${IMG}${code}_${String(n).padStart(2, '0')}.webp`);
const n = (a, b, skip = []) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(x => !skip.includes(x));

window.HERITAGE = [
  {
    code: 'PT-NR', id: 'PT-NR-001', slug: 'nha-ruong.html', name: 'Nhà rường cổ Phước Tích', short: 'Nhà rường cổ',
    icon: '🏠', color: '#7a4a2a',
    cover: `${IMG}PT-NR-001_20.webp`,
    summary: 'Quần thể hơn 27 ngôi nhà rường có niên đại từ 100–200 năm, kết cấu mộng gỗ không dùng đinh, chạm trổ hoa văn tinh xảo và hài hòa với kiến trúc vườn – ngõ sinh thái.',
    en: 'A complex of over 27 traditional nhà rường (wooden-frame houses) dating back 100 to 200 years, featuring nail-free mortise-and-tenon joinery, intricate carvings, and seamless harmony with the surrounding eco-gardens and village lanes.',
    ai: 'Nhận ra nhờ hệ khung gỗ chạm khắc tinh xảo, mái lợp ngói liệt truyền thống và bố cục 3 gian 2 chái đặc trưng vùng Ô Lâu.',
    gallery: range('PT-NR-001', n(1, 22)),
    refs: range('PT-NR-001', [1, 2, 6, 11, 14, 15, 19, 20, 22, 7, 13]),
    quick: `${IMG}PT-NR-001_17.webp`,
    map: { x: 54.9, y: 60.6, label: 'Cụm nhà rường R09–R11' },
    gps: [16.63716, 107.31134], video: 'https://www.youtube.com/watch?v=Id_cRHvweRU',
  },
  {
    code: 'PT-DL', id: 'PT-DL-001', slug: 'dinh-lang.html', name: 'Đình làng Phước Tích', short: 'Đình làng',
    icon: '⛩️', color: '#b3262c',
    cover: `${IMG}PT-DL-001_01.webp`,
    summary: 'Trung tâm sinh hoạt văn hóa – tín ngưỡng của cộng đồng dân cư từ buổi đầu lập làng (năm 1470), lưu giữ nhiều sắc phong và kiến trúc cung đình thu nhỏ.',
    en: "The cultural and religious hub of the local community since the village's founding in 1470, preserving numerous royal decrees (sắc phong) and miniature imperial palace architecture.",
    ai: 'Nhận ra nhờ bình phong đắp nổi, cặp cột trụ biểu và mái đình uốn cong trang trí đắp sành sứ – đặc trưng kiến trúc đình làng xứ Huế.',
    gallery: [`${IMG}web-dinh-lang-cong.webp`, `${IMG}web-dap-xe-qua-dinh.webp`, ...range('PT-DL-001', n(1, 4))],
    refs: range('PT-DL-001', [1, 2, 3]),
    quick: `${IMG}PT-DL-001_04.webp`,
    map: { x: 43.7, y: 47.1, label: 'D04 – bên hồ Hà Trì' },
    gps: [16.63877, 107.30995], video: 'https://www.youtube.com/watch?v=X5W1pKhc_ME',
  },
  {
    code: 'PT-MT', id: 'PT-MT-001', slug: 'mieu-cay-thi.html', name: 'Miếu cổ & Cây thị di sản', short: 'Miếu Cây Thị',
    icon: '🌳', color: '#1f9c8a',
    cover: `${IMG}PT-MT-001_02.webp`,
    summary: 'Cụm di tích tâm linh gắn liền với cây thị cổ thụ hơn 500 năm tuổi (được công nhận Cây Di sản Việt Nam), chứng nhân lịch sử qua nhiều biến cố của vùng đất Phong Dinh.',
    en: 'A spiritual relic complex associated with an ancient persimmon tree (cây thị) over 500 years old (recognized as a Vietnam Heritage Tree), standing as a historical witness through many vicissitudes of the Phong Dinh land.',
    ai: 'Nhận ra nhờ thân cây cổ thụ sần sùi với tán rộng bao trùm một ngôi miếu nhỏ tường rêu phong – tổ hợp thị giác đặc trưng của Miếu Cây Thị.',
    gallery: range('PT-MT-001', n(1, 8, [3])),
    refs: range('PT-MT-001', [1, 2, 5, 6, 8]),
    quick: `${IMG}PT-MT-001_04.webp`,
    // shortcut: sơ đồ gốc không đánh số D05, vị trí ghim là ước lượng — cập nhật khi có tọa độ thực địa
    map: { x: 46.5, y: 63.5, label: 'D05 – vị trí ước lượng', approx: true },
    gps: [16.63682, 107.31030], video: 'https://www.youtube.com/watch?v=bWzINzsoPrM',
  },
  {
    code: 'PT-CC', id: 'PT-CC-001', slug: 'chua-phuoc-buu.html', name: 'Chùa cổ Phước Tích (Chùa Phước Bửu)', short: 'Chùa Phước Bửu',
    icon: '🛕', color: '#d9a520',
    cover: `${IMG}web-chua-phuoc-buu-cong.webp`,
    summary: 'Không gian văn hóa Phật giáo thanh tịnh bên sông Ô Lâu, kết hợp hài hòa giữa kiến trúc chùa cổ miền Trung và cảnh quan sinh thái làng quê.',
    en: 'A serene Buddhist cultural space beside the O Lau River, harmoniously blending traditional Central Vietnamese ancient pagoda architecture with the rural ecological landscape.',
    ai: 'Nhận ra nhờ cổng tam quan và mái ngói liệt trầm mặc giữa khuôn viên nhiều cây xanh – đặc trưng chùa làng truyền thống miền Trung.',
    gallery: [`${IMG}web-chua-phuoc-buu-cong.webp`, ...range('PT-CC-001', n(1, 2))],
    refs: range('PT-CC-001', [1, 2]),
    quick: null,
    map: { x: 31.3, y: 39.1, label: 'D01 – phía Tây Bắc' },
    gps: [16.63972, 107.30841], video: 'https://www.youtube.com/watch?v=GkQYsbU_DM8',
  },
  {
    code: 'PT-GM', id: 'PT-GM-001', slug: 'gom-phuoc-tich.html', name: 'Gốm Phước Tích', short: 'Gốm Phước Tích',
    icon: '🏺', color: '#c8662f',
    cover: `${IMG}PT-GM-001_17.webp`,
    summary: 'Dòng gốm đất nung nổi tiếng với độ bền chắc, giữ nhiệt tốt, từng được tuyển chọn dâng tiến vào Nội phủ triều Nguyễn; phục dựng từ lò nung thủ công truyền thống.',
    en: "A line of terracotta pottery renowned for its durability and superior heat retention, once selected as royal tribute for the Nguyen Dynasty's Imperial Household (Nội phủ), and revived through traditional wood-fired kilns.",
    ai: 'Nhận ra nhờ xương gốm sành không men, sắc nâu sẫm bóng tự nhiên và dáng chum – vại – om đặc trưng kỹ thuật nung củi Phước Tích.',
    gallery: [...range('PT-GM-001', n(1, 27)), `${IMG}web-nghe-nhan-gom.webp`, `${IMG}web-gom-moc.webp`, `${IMG}web-tre-em-nan-gom.webp`],
    refs: range('PT-GM-001', [3, 4, 8, 14, 17, 21, 22, 26, 2, 9]),
    quick: `${IMG}PT-GM-001_12.webp`,
    map: { x: 56, y: 72.2, label: 'D06 – Lò gốm ven sông' },
    gps: [16.63578, 107.31147], video: 'https://www.youtube.com/watch?v=YUnYqPJxK4I',
  },
  {
    code: 'PT-LG', id: 'PT-LG-001', slug: 'lo-gom-ngo-xom.html', name: 'Lò gốm cổ & Không gian làng', short: 'Lò gốm & Ngõ xóm',
    icon: '🔥', color: '#5b6b3a', extended: true,
    cover: `${IMG}PT-GM-001_06.webp`,
    summary: 'Lò sấp (lò cóc) truyền thống, bến nước cổ bên sông Ô Lâu, ngõ xóm rợp bóng cây và những sinh hoạt văn hóa cộng đồng làm nên “hồn” làng cổ.',
    en: 'The traditional “toad” kiln, ancient river wharves on the O Lau, shady village lanes and community festivals that form the soul of the old village.',
    ai: 'Nhận ra nhờ mái tranh hình chữ A che lò sấp và khung lò gạch đất nung – đặc trưng lò gốm cổ Phước Tích.',
    gallery: [`${IMG}PT-GM-001_06.webp`, `${IMG}PT-GM-001_27.webp`, `${IMG}PT-GM-001_07.webp`, `${IMG}PT-GM-001_18.webp`, `${IMG}ben-nuoc-1.webp`, `${IMG}ben-nuoc-2.webp`, `${IMG}web-xe-dap-nha-tranh.webp`, `${IMG}web-duong-ven-song.webp`, `${IMG}web-am-thuc-lang.webp`, ...range('PT-VH', n(1, 3)), `${IMG}PT-NR-001_18.webp`],
    refs: [], quick: null, map: null, gps: [16.63590, 107.31160], video: 'https://www.youtube.com/watch?v=IWU6aZh93XQ',
  },
];

// shortcut: tọa độ tính từ sơ đồ + 1 mốc Google Maps (Chùa Phước Bửu), sai số ~30m; thay bằng đo GPS thực địa khi có.
window.VILLAGE_GPS = [16.63806, 107.31028];
window.MAP_START = { x: 22.3, y: 62.9, label: 'Cổng làng & Nhà đón tiếp' };
// shortcut: thang đo hiệu chỉnh theo số liệu tài liệu (Đình làng cách cổng ~350m), thay bằng GPS thực khi có
window.MAP_METERS_PER_PCT = 13.2;
window.byCode = code => window.HERITAGE.find(h => h.code === code);
