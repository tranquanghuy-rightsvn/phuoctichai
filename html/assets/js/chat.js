/* Trợ lý ảo Phước Tích: hỏi Claude qua /api/chat (worker/index.js), trả lời theo tư liệu của làng.
   Khi API lỗi hoặc chưa cấu hình, dùng kho câu trả lời soạn sẵn KB bên dưới (so khớp từ khóa).
   Sửa KB xong chạy `npm run build` để chatbot học theo. */
(() => {
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
  const KB = [
    { k: ['lich su lang', 'lich su', 'thanh lap', 'lap lang', 'nam nao', 'ai lap', 'khai canh', 'hoang minh hung', 'nguon goc', 'boi ai', '1470', 'le thanh tong'], src: 'Lịch sử làng cổ',
      a: '<p>Làng cổ Phước Tích được thành lập vào <b>năm 1470</b>, dưới triều vua <b>Lê Thánh Tông</b>.</p><p>Người khai canh là ngài thủy tổ <b>Hoàng Minh Hùng</b> (gốc ở Nghệ An), cùng các dòng họ tiên phong đến khai khẩn, lập nghiệp bên dòng sông Ô Lâu. Nghề gốm cũng ra đời gần như song hành với buổi đầu lập làng.</p>' },
    { k: ['ten goi', 'ten lang', 'phuc giang', 'hoang giang', 'doi ten', 'y nghia ten', 'tai sao goi'], src: 'Lịch sử làng cổ',
      a: '<p>Tên làng thay đổi qua ba thời kỳ:</p><ul><li><b>Phúc Giang</b> – tên ban đầu, nghĩa là “vùng đất phúc bên dòng sông”.</li><li><b>Hoàng Giang</b> – đổi tên dưới thời chúa Nguyễn.</li><li><b>Phước Tích</b> – chính thức từ triều vua Gia Long, hàm ý mong con cháu đời sau luôn <i>tích tụ phúc đức</i>, bình an và thịnh vượng.</li></ul>' },
    { k: ['lang o dau', 'lang nam o dau', 'phuoc tich o dau', 'dia phuong nao', 'tinh nao', 'xa nao', 'huyen nao', 'phuong nao', 'thanh pho nao', 'vung nao', 'mien nao', 'vi tri', 'dia chi', 'thuy bao', 'song o lau', 'dia the', 'phong dinh', 'phong hoa', 'phong dien', 'bao xa', 'cach hue', 'duong di', 'di the nao', 'cach di', 'den lang'], src: 'Lịch sử làng cổ',
      a: '<p>Làng nằm bên dòng <b>sông Ô Lâu</b> hiền hòa, nay thuộc <b>phường Phong Dinh, thành phố Huế</b> (trước đây là xã Phong Hòa, huyện Phong Điền, tỉnh Thừa Thiên Huế), cách trung tâm Huế khoảng 40 km về phía Bắc theo Quốc lộ 1A.</p><p>Làng có địa thế <b>“thủy bao”</b> – sông bao bọc ba mặt – tạo nên không gian biệt lập, yên bình. Bạn có thể xem vị trí các điểm trên <a href="/ban-do-so/">Bản đồ số</a>.</p>' },
    { k: ['di tich quoc gia', 'cong nhan', 'xep hang', '2009', 'duong lam', 'cap quoc gia', 'danh hieu'], src: 'Hồ sơ Nhà rường PT-NR-001',
      a: '<p>Năm <b>2009</b>, làng cổ Phước Tích được Bộ Văn hóa, Thể thao và Du lịch xếp hạng <b>Di tích Kiến trúc Nghệ thuật cấp Quốc gia</b>.</p><p>Đây là ngôi làng cổ <b>thứ hai tại Việt Nam</b> (sau Đường Lâm – Hà Nội) được công nhận danh hiệu này, nhờ bảo tồn gần như nguyên vẹn kiến trúc nhà rường truyền thống cùng cảnh quan làng quê bên sông.</p>' },
    { k: ['tien cung', 'tien vua', 'trieu nguyen', 'vi sao gom', 'tai sao gom', 'dang vua', 'noi phu', 'ngu thien', 'nau com'], src: 'Hồ sơ Gốm PT-GM-001',
      a: '<p>Gốm Phước Tích được triều Nguyễn tuyển chọn làm vật phẩm tiến cung (thế kỷ XIX) vì:</p><ul><li><b>Gốm sành không men đanh chắc</b>, gõ vang như chuông, không rò rỉ nước.</li><li><b>Giữ nhiệt cực tốt</b>, giúp thức ăn giữ trọn hương vị nguyên bản và lâu thiu.</li><li><b>An toàn cho sức khỏe</b> vì làm hoàn toàn từ đất sét tự nhiên ven sông Ô Lâu.</li></ul><p>Nổi bật nhất là chiếc <b>om đất nung dùng để nấu cơm ngự thiện</b> dâng vua hằng ngày tại Đại Nội. <a href="/gom-phuoc-tich/">Xem hồ sơ Gốm →</a></p>' },
    { k: ['ky thuat', 'lam gom', 'dat set', 'lo sap', 'lo coc', 'nung', 'khong men', 'củi', 'dac trung gom', 'mau gom', 'quy trinh'], src: 'Hồ sơ Gốm PT-GM-001',
      a: '<p>Đặc trưng kỹ thuật gốm Phước Tích:</p><ul><li><b>Nguyên liệu:</b> đất sét dẻo mịn khai thác ở vùng trũng dọc sông Ô Lâu.</li><li><b>Lò nung:</b> lò sấp (lò cóc) đốt bằng củi rừng ở nhiệt độ cao, liên tục nhiều ngày đêm.</li><li><b>Thành phẩm:</b> không tráng men nhưng có độ bóng tự nhiên, màu nâu sẫm, đỏ gạch, đỏ tím hoặc xám tro; gõ vào vang đanh như chuông.</li></ul>' },
    { k: ['san pham', 'do gom', 'om', 'niêu', 'chum', 'vại', 'binh voi', 'am sac thuoc', 'ghè', 'mua gom', 'loai gom'], src: 'Hồ sơ Gốm PT-GM-001',
      a: '<p>Dòng sản phẩm tiêu biểu chủ yếu là đồ gia dụng và đồ thờ tự: <b>om, niêu, nồi, ấm sắc thuốc, chum, vại, ghè, bình vôi, đèn dầu…</b></p><p>Hiện nay làng vẫn duy trì các lò gốm phục dựng và khu <b>trải nghiệm làm gốm</b> để du khách tự tay nặn sản phẩm.</p>' },
    { k: ['lich su gom', 'nghe gom', 'bao nhieu nam', 'mai mot', 'phuc dung', 'phuc hung', 'gom phuoc tich'], src: 'Hồ sơ Gốm PT-GM-001',
      a: '<p>Nghề gốm Phước Tích có lịch sử <b>hơn 500 năm</b>:</p><ul><li><b>Khởi nguồn (cuối thế kỷ XV):</b> ra đời khoảng năm 1470 cùng buổi đầu lập làng.</li><li><b>Hoàng kim (thế kỷ XIX):</b> được chọn tiến cung triều Nguyễn, giao thương khắp xứ Thuận Hóa – Phú Xuân.</li><li><b>Bảo tồn (thế kỷ XX – nay):</b> sau giai đoạn mai một vì đồ gia dụng công nghiệp, các nghệ nhân cùng chính quyền đã phục dựng lò nung thủ công gắn với du lịch và giáo dục di sản.</li></ul>' },
    { k: ['nha ruong', 'khac biet', 'diem gi', 'dac sac', 'doc dao'], src: 'Hồ sơ Nhà rường PT-NR-001',
      a: '<p>Nhà rường cổ Phước Tích khác biệt ở 4 điểm:</p><ul><li><b>Khung gỗ không dùng đinh:</b> toàn bộ ghép bằng mộng và chốt gỗ (mộng thắt, mộng én), đàn hồi tốt trước bão, dễ tháo lắp khi tu sửa.</li><li><b>Mái ngói liệt 2–3 lớp:</b> tạo đệm khí cách nhiệt – mát mùa hè, ấm mùa đông.</li><li><b>Bố cục 3 gian 2 chái</b> theo nguyên tắc “trong tôn ngoài ti”.</li><li><b>Không tường rào:</b> ranh giới giữa các nhà là hàng chè tàu cắt tỉa vuông vức.</li></ul><p><a href="/nha-ruong/">Xem hồ sơ Nhà rường →</a></p>' },
    { k: ['bao nhieu nha', 'so luong', '27', 'nien dai', 'tho moc', 'my xuyen', 'luong thanh hien'], src: 'Hồ sơ Nhà rường PT-NR-001',
      a: '<p>Làng hiện còn lưu giữ <b>27 ngôi nhà rường cổ</b> có niên đại từ <b>100 đến hơn 200 năm</b>, hình thành rực rỡ nhất từ thế kỷ XVIII đến đầu thế kỷ XX.</p><p>Nhờ kinh tế nghề gốm phát đạt, các gia tộc mời thợ mộc tài hoa – đặc biệt từ <b>làng Mỹ Xuyên</b> kế cận – về dựng nhà. Tiêu biểu là nhà rường ông Lương Thanh Hiền.</p>' },
    { k: ['khung gỗ', 'go mit', 'kien kien', 'mộng', 'khong dung dinh', 'cot keo', 'chong ruong', 'gia thu', 'loai go'], src: 'Kiến trúc nhà rường',
      a: '<p>Bộ khung (cột, kèo, xuyên, trính, đòn tay) làm chủ yếu từ <b>gỗ mít</b> hoặc <b>gỗ kiền kiền</b> – dẻo dai, chịu lực tốt, kháng mối mọt tự nhiên.</p><p>Kết cấu vì kèo <b>chồng rường – giả thủ</b>, ghép nối hoàn toàn bằng mộng và chốt gỗ, <b>không dùng đinh sắt</b>.</p>' },
    { k: ['mái', 'ngoi liet', 'lop ngoi', 'cach nhiet', 'do doc', 'bo noc'], src: 'Kiến trúc nhà rường',
      a: '<p>Mái nhà rường dốc lớn, chảy xuôi về bốn phía giúp thoát nước mưa nhanh và giảm áp lực gió bão.</p><p>Mái lợp <b>ngói liệt</b> – ngói đất nung mỏng, chữ nhật dẹt, không gờ móc – xếp chồng <b>2–3 lớp</b> trên rui mè gỗ, tạo đệm không khí cách nhiệt. Bờ nóc, bờ quyết đắp nổi rồng, phượng, hoa lá hoặc chữ Thọ.</p>' },
    { k: ['3 gian', 'ba gian', 'hai chai', '2 chai', 'bo cuc', 'mat bang', 'gian giua', 'trong ton ngoai ti', 'phong ngu'], src: 'Kiến trúc nhà rường',
      a: '<p>Kiểu nhà phổ biến nhất là <b>3 gian 2 chái</b>, chia công năng theo nguyên tắc “trong tôn ngoài ti”:</p><ul><li><b>Gian giữa:</b> trang nghiêm nhất, đặt bàn thờ tổ tiên, phía trước kê phản gỗ tiếp khách quý.</li><li><b>Hai gian bên:</b> tiếp khách thường, sinh hoạt chung, kê sập gụ, trường kỷ.</li><li><b>Hai chái (Đông – Tây):</b> ngăn bằng vách gỗ, làm phòng ngủ và nơi cất giữ lương thực, tài sản.</li></ul>' },
    { k: ['cửa', 'ban khoa'], src: 'Kiến trúc nhà rường',
      a: '<p>Mặt tiền nhà rường dùng hệ <b>cửa “bàn khoa”</b> – cửa gỗ ghép có thể tháo rời từng cánh hoặc mở toàn bộ để đón gió, ánh sáng từ khu vườn, xóa nhòa ranh giới giữa nội thất và thiên nhiên.</p>' },
    { k: ['che tau', 'hang rao', 'tuong rao', 'ngo xom', 'canh quan'], src: 'Kiến trúc nhà rường',
      a: '<p>Điểm độc đáo nhất của Phước Tích là <b>không có tường rào bê tông</b>. Ranh giới giữa các nhà là những <b>hàng chè tàu</b> cắt tỉa vuông vức, xanh mướt nối dài khắp ngõ xóm.</p>' },
    { k: ['phong thuy', 'huong nha', 'binh phong', 'be can', 'minh duong', 'vườn', 'thanh tra'], src: 'Kiến trúc nhà rường',
      a: '<ul><li><b>Hướng nhà:</b> chủ yếu Nam hoặc Đông Nam, nhìn ra sông Ô Lâu để đón gió mát, tránh nắng Tây và gió mùa Đông Bắc.</li><li><b>Bình phong:</b> đắp nổi tứ linh, cuốn thư hoặc chữ Thọ, có vai trò “tàng phong tụ khí”.</li><li><b>Bể cạn:</b> hòn non bộ thu nhỏ trước bình phong, tượng trưng yếu tố Thủy, mang sinh khí.</li><li><b>Vườn:</b> thanh trà, mít, cau, trầu không… vừa tạo bóng mát vừa là sinh kế.</li></ul>' },
    { k: ['đình', 'dinh lang', 'thanh hoang', 'ky yen', 'le hoi', 'sac phong'], src: 'Hồ sơ Đình làng PT-DL-001',
      a: '<p><b>Đình làng Phước Tích</b> được xây dựng từ buổi đầu lập làng (1470) bởi ngài thủy tổ Hoàng Minh Hùng, trùng tu nhiều lần dưới triều Nguyễn.</p><p>Đình thờ Thành hoàng bổn xứ và các vị tiền hiền, là nơi tổ chức <b>lễ hội Kỳ Yên</b>. Kiến trúc nổi bật: bình phong đắp long mã, cặp trụ biểu có nghê chầu, mái cong trang trí <i>lưỡng long triều nguyệt</i> đắp sành sứ. <a href="/dinh-lang/">Xem hồ sơ →</a></p>' },
    { k: ['cay thi', 'miếu', 'cay di san', '500 nam', 'khang chien', 'nuoi giau', 'cach mang'], src: 'Hồ sơ Miếu Cây Thị PT-MT-001',
      a: '<p><b>Miếu Cây Thị</b> gắn với cây thị cổ thụ <b>hơn 500 năm tuổi</b>, được Hội Bảo vệ Thiên nhiên và Môi trường Việt Nam công nhận là <b>Cây Di sản Việt Nam</b>.</p><p>Trong kháng chiến chống Pháp và chống Mỹ, hốc cây từng là nơi <b>nuôi giấu cán bộ cách mạng</b>. Bộ rễ sần sùi ôm trọn ngôi miếu nhỏ rêu phong tạo nên hình ảnh không thể nhầm lẫn. <a href="/mieu-cay-thi/">Xem hồ sơ →</a></p>' },
    { k: ['chùa', 'phuoc buu', 'phat giao', 'tam quan'], src: 'Hồ sơ Chùa PT-CC-001',
      a: '<p><b>Chùa Phước Bửu</b> là ngôi cổ tự lâu đời, phục vụ đời sống tâm linh Phật giáo của dân làng từ hàng trăm năm nay.</p><p>Chùa nổi bật với <b>cổng tam quan</b> rêu phong, chính điện mái ngói liệt trầm mặc, hệ khung gỗ mộc mạc cùng tượng thờ, hoành phi câu đối cổ. <a href="/chua-phuoc-buu/">Xem hồ sơ →</a></p>' },
    { k: ['60 phut', '1 gio', 'mot gio', 'lo trinh', 'tham quan', 'goi y', 'di dau', 'hanh trinh', 'nen di'], src: 'Sơ đồ điểm tham quan',
      a: '<p>Lộ trình <b>5 điểm di sản trong ~60 phút</b> (đi bộ, khép kín):</p><ul><li><b>0′ – Cổng làng & Nhà đón tiếp:</b> qua cầu sông Ô Lâu, nhận thông tin chung.</li><li><b>10′ – Cụm nhà rường ven sông:</b> R05 (Lương Thanh Bạch), R06 (Lê Thị Hoa).</li><li><b>20′ – Lò gốm D06:</b> xem lò sấp, quy trình làm gốm, trải nghiệm nặn gốm.</li><li><b>35′ – Trung tâm làng:</b> nhà rường R09–R11, ghé Miếu Cây Thị.</li><li><b>45′ – Đình làng D04</b> bên hồ Hà Trì, rồi <b>Chùa Phước Bửu D01</b> phía Tây Bắc.</li><li><b>60′ – Trở về cổng</b> theo trục đường bờ Tây.</li></ul><p>Xem trên <a href="/ban-do-so/#lo-trinh">Bản đồ số</a>.</p>' },
    { k: ['ma dinh danh', 'ma pt', 'pt-', 'qr', 'ma qr'], src: 'Hệ thống mã định danh',
      a: '<p>Mỗi di sản có một mã định danh thống nhất:</p><ul><li><b>PT-NR-001</b> – Nhà rường cổ</li><li><b>PT-DL-001</b> – Đình làng</li><li><b>PT-MT-001</b> – Miếu Cây Thị</li><li><b>PT-CC-001</b> – Chùa Phước Bửu</li><li><b>PT-GM-001</b> – Gốm Phước Tích</li></ul><p>Mã QR trên mỗi trang hồ sơ trỏ thẳng tới trang đó.</p>' },
    { k: ['tri tue nhan tao', 'nhan dien', 'quet', 'camera', 'hoat dong the nao', 'cong nghe'], src: 'Về hệ thống',
      a: '<p>Trang <a href="/ai-nhan-dien/">Nhận diện AI</a> giúp bạn biết mình đang đứng trước di tích nào – ảnh được gửi tới AI Claude của Anthropic để nhận diện, website không lưu lại ảnh.</p><p>Bạn chỉ cần hướng camera vào công trình hoặc hiện vật gốm (hay tải ảnh lên), hệ thống đối chiếu với ảnh tư liệu của làng và gợi ý hồ sơ di tích phù hợp. Bạn cũng có thể gửi ảnh ngay trong khung chat.</p>' },
    { k: ['xin chao', 'chao', 'hello', 'hi ban'], src: null,
      a: '<p>Xin chào! Bạn muốn tìm hiểu về <b>kiến trúc nhà rường</b>, <b>gốm tiến cung</b>, <b>lịch sử làng</b> hay cần <b>lộ trình tham quan</b>?</p>' },
    { k: ['cam on', 'thank'], src: null, a: '<p>Rất vui được đồng hành cùng bạn khám phá Phước Tích! 🌿</p>' },
    { k: ['tour', 'chuong trinh tham quan', 'gia tour', 'bao nhieu tien', 'gia ve', 've vao', 'chi phi', 'nua ngay', 'mot ngay', '2 ngay', 'hai ngay', 'nghi dem', 'o lai'], src: 'Tờ rơi chương trình tham quan của làng',
      a: '<p>Làng có 3 tour cho du khách, giá mỗi khách giảm khi đoàn đông:</p><ul><li><b>Nửa ngày – Cảm nhận làng di sản</b> (2 giờ): 690.000 đ (1 khách) đến 240.000 đ (từ 16 khách).</li><li><b>Một ngày – Cùng vào bếp với người dân</b> (6 giờ): 1.210.000 đ đến 250.000 đ.</li><li><b>2 ngày 1 đêm – Khám phá làng di sản</b>: 2.030.000 đ đến 489.000 đ.</li></ul><p>Tour nào cũng được mượn xe đạp miễn phí và tặng một món gốm. <a href="/tour/">Xem lịch trình và bảng giá</a></p>' },
    { k: ['hoc sinh', 'nha truong', 'truong hoc', 've nguon', 'ngoai khoa', 'tre em', 'cap 1', 'cap 2', 'cap 3', 'hoc tap'], src: 'Tờ rơi tour học tập về nguồn',
      a: '<p>Có 5 chương trình học tập về nguồn một ngày (8:00–16:00) cho học sinh cấp 1, 2, 3:</p><ul><li>01 – Di tích Chăm Pa và làm bánh Phu Thê: 85.000 đ</li><li>02 – Làm thợ gốm: 95.000 đ</li><li>03 – Bịt mắt nấu cơm niêu: 78.000 đ</li><li>04 – Nghề gốm và bịt mắt đập om: 119.000 đ</li><li>05 – Nhà rường và bịt mắt bắt vịt: 130.000 đ</li></ul><p>Giá tính cho mỗi học sinh, có bữa trưa do các chị phụ nữ làng nấu. <a href="/tour/#hoc-sinh">Xem lịch từng chương trình</a></p>' },
    { k: ['lien he', 'so dien thoai', 'sdt', 'hotline', 'email', 'dat tour', 'dat cho', 'goi dien', 'dang ky'], src: 'Tờ rơi chương trình tham quan của làng',
      a: '<p>Bạn liên hệ làng cổ Phước Tích qua:</p><ul><li>Điện thoại: <a href="tel:+84326470591">032.647.0591</a></li><li>Email: <a href="mailto:langcophuoctich2013@gmail.com">langcophuoctich2013@gmail.com</a></li></ul><p>Các tour đều đón khách tại Nhà đón tiếp khách du lịch gần cổng làng. Đoàn học sinh nên đặt trước ít nhất một tuần.</p>' },
    { k: ['trai nghiem', 'lam banh', 'phu the', 'banh uot', 'bit mat', 'nau com nieu', 'dap om', 'bat vit', 'di thuyen', 'xe dap', 'nau an', 'di cho', 'tro choi', 'my xuyen', 'trong cay'], src: 'Tờ rơi chương trình tham quan của làng',
      a: '<p>Ở Phước Tích bạn có thể:</p><ul><li>Nặn gốm cùng thợ làng bên lò gốm</li><li>Đi chợ quê và nấu cơm cùng người dân</li><li>Làm bánh Phu Thê, bánh ướt</li><li>Đi thuyền trên sông Ô Lâu, đạp xe sang làng mộc Mỹ Xuyên</li><li>Chơi trò dân gian: bịt mắt nấu cơm niêu, đập om, bắt vịt, kéo co</li><li>Trồng cây xanh lưu niệm</li></ul><p>Các trải nghiệm này nằm trong <a href="/tour/">các tour của làng</a>.</p>' },
    { k: ['bo suu tap', 'le trong dien', 'suu tap gom', 'gom co', 'trung bay'], src: 'Tờ rơi chương trình tham quan của làng',
      a: '<p>Bộ sưu tập gốm của <b>ông Lê Trọng Diễn</b> lưu giữ đồ gốm Phước Tích từ xưa đến nay. Đây là điểm dừng trong hầu hết các tour, trước khi khách sang lò gốm tự tay làm gốm. <a href="/gom-phuoc-tich/">Hồ sơ gốm Phước Tích</a></p>' },
  ];
  window.PT_CHAT_KB = KB; // dùng cho scripts/build-knowledge.mjs

  const answer = q => {
    const clean = x => ` ${x.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ')} `;
    const raw = clean(q), plain = clean(norm(q));
    const typedPlain = raw === plain; // khách gõ không dấu
    // từ khóa có dấu (chùa, cửa, mái…) phải khớp đúng dấu, để "chưa", "của", "mai" không khớp nhầm
    const hit = kw => (kw === norm(kw) || typedPlain ? plain.includes(` ${norm(kw)} `) : raw.includes(` ${kw} `));
    let best = null, score = 0;
    for (const e of KB) {
      const s = e.k.reduce((acc, kw) => acc + (hit(kw) ? kw.split(' ').length + 1 : 0), 0);
      if (s > score) { score = s; best = e; }
    }
    return best || { a: '<p>Trợ lý AI đang tạm gián đoạn nên mình chưa trả lời được câu này. Bạn thử hỏi lại sau ít phút, hoặc gọi làng qua số <a href="tel:+84326470591">032.647.0591</a> nhé.</p>', src: null };
  };
  window.PT_CHAT_ANSWER = answer; // dùng cho kiểm thử

  const SUGGEST = [
    'Vì sao gốm Phước Tích được chọn tiến cung triều Nguyễn?',
    'Nhà rường cổ Phước Tích có điểm gì khác biệt?',
    'Làng cổ Phước Tích được thành lập vào năm nào, bởi ai?',
    'Gợi ý cho mình lộ trình tham quan 5 điểm di sản trong 60 phút.',
    'Tên làng thay đổi qua các thời kỳ thế nào?',
    'Cây thị di sản bao nhiêu tuổi?',
    'Làng có những tour nào, giá bao nhiêu?',
    'Có chương trình cho học sinh không?',
  ];
  const WELCOME = 'Chào bạn ghé làng! Mình trả lời dựa trên tư liệu về làng cổ Phước Tích – ngôi làng hơn 500 năm tuổi bên dòng Ô Lâu. Bạn muốn tìm hiểu về kiến trúc nhà rường, bí quyết làm gốm tiến cung hay lịch sử hình thành làng cổ?';

  document.querySelectorAll('[data-chat]').forEach(root => {
    const count = +root.dataset.chat || 4;
    root.className = 'chat';
    root.innerHTML = `
      <div class="chat-head"><img src="/assets/logo-tron.webp" alt=""><div><b>Trợ lý AI</b><small>Trả lời từ tư liệu làng, có thể có sai sót</small></div>${root.dataset.close !== undefined ? '<button type="button" class="x" data-close aria-label="Đóng trợ lý AI"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' : ''}</div>
      <div class="chat-log" aria-live="polite"></div>
      <form class="chat-form"><input type="file" accept="image/jpeg,image/png,image/webp" hidden>
        <button type="button" class="pic" aria-label="Gửi ảnh để hỏi" title="Gửi ảnh để hỏi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></button>
        <label class="sr-only" for="q-${count}">Câu hỏi</label>
        <input class="q" id="q-${count}" autocomplete="off" maxlength="300" placeholder="Bạn muốn hỏi gì về làng?">
        <button aria-label="Gửi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></form>`;
    const log = root.querySelector('.chat-log'), input = root.querySelector('.q'), file = root.querySelector('[type=file]');
    const add = (html, me, src) => {
      const m = document.createElement('div');
      m.className = 'msg' + (me ? ' me' : '');
      m.innerHTML = `<div class="av">${me ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>' : '<img src="/assets/logo-tron.webp" alt="">'}</div><div class="bubble">${html}${src ? `<span class="src">Nguồn: ${src}</span>` : ''}</div>`;
      log.appendChild(m); log.scrollTop = log.scrollHeight;
      return m;
    };
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // Chỉ hiển thị **đậm**, danh sách "- " và liên kết nội bộ; mọi thứ khác đã được esc()
    const inline = t => esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\[([^\]]+)\]\((\/(?!\/)[\w\-/#]*)\)/g, '<a href="$2">$1</a>');
    const format = t => {
      let out = '', list = false;
      for (const line of t.split('\n').map(l => l.trim()).filter(Boolean)) {
        const item = /^[-*•]\s+(.*)/.exec(line);
        if (!!item !== list) { out += item ? '<ul>' : '</ul>'; list = !!item; }
        out += item ? `<li>${inline(item[1])}</li>` : `<p>${inline(line)}</p>`;
      }
      return out + (list ? '</ul>' : '');
    };

    const history = [];
    let busy = false;
    // photo: ảnh khách gửi. /api/vision nhận diện trước, rồi trợ lý trả lời dựa trên kết quả đó và tư liệu
    const ask = async (q, photo) => {
      q = q.trim(); if (!q || busy) return;
      busy = true;
      const mine = add(`<p>${esc(q)}</p>`, true);
      let sent = q, known = '';
      const typing = add('<span class="typing"><span></span><span></span><span></span></span>');
      let text = '', bubble;
      if (photo) {
        try {
          const img = new Image();
          img.src = URL.createObjectURL(photo);
          img.alt = 'Ảnh bạn gửi'; img.className = 'shot';
          await img.decode();
          mine.querySelector('.bubble').prepend(img);
          log.scrollTop = log.scrollHeight;
          const r = await window.PT_LOOK(img);
          known = r.code ? window.byCode(r.code).name : '';
          sent = `[Ảnh khách gửi. Nhận diện: ${known || 'chưa nhận ra'}. Trong ảnh: ${r.description}] ${q}`;
        } catch (e) {
          typing.remove();
          add(e.status === 429
            ? '<p>Bạn gửi ảnh hơi nhanh, chờ khoảng một phút rồi gửi lại giúp mình nhé.</p>'
            : '<p>Mình chưa xem được ảnh này. Bạn thử ảnh khác (JPG, PNG, WebP) hoặc dùng trang <a href="/ai-nhan-dien/">Nhận diện AI</a> nhé.</p>');
          busy = false;
          return;
        }
      }
      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ messages: [...history.slice(-8), { role: 'user', content: sent }] }),
        });
        if (res.status === 429) {
          typing.remove();
          add('<p>Bạn hỏi hơi nhanh, chờ khoảng một phút rồi hỏi tiếp giúp mình nhé.</p>');
          return;
        }
        if (!res.ok || !res.headers.get('content-type')?.startsWith('text/plain')) throw new Error(`chat ${res.status}`);
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += value;
          if (!bubble) { typing.remove(); bubble = add('').querySelector('.bubble'); }
          bubble.innerHTML = format(text);
          log.scrollTop = log.scrollHeight;
        }
        if (!text.trim()) throw new Error('empty');
        history.push({ role: 'user', content: sent }, { role: 'assistant', content: text.trim().slice(0, 4000) });
      } catch {
        typing.remove();
        if (bubble) bubble.insertAdjacentHTML('beforeend', '<p><i>Câu trả lời bị ngắt giữa chừng, bạn hỏi lại giúp mình nhé.</i></p>');
        else { const r = answer(`${known} ${q}`); add(r.a, false, r.src); }
      } finally {
        busy = false;
      }
    };
    add(`<p>${WELCOME}</p>`);
    // nằm trong vùng tin nhắn để cuộn theo hội thoại, không chiếm chỗ của câu trả lời
    log.insertAdjacentHTML('beforeend', `<div class="chips">${SUGGEST.slice(0, count).map(s => `<button type="button">${s}</button>`).join('')}</div>`);
    log.scrollTop = 0;
    root.querySelector('.chips').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') ask(e.target.textContent); });
    root.querySelector('.pic').addEventListener('click', () => { if (!busy) file.click(); });
    file.addEventListener('change', () => {
      const f = file.files[0];
      file.value = '';
      if (!f || busy) return;
      ask(input.value || 'Đây là gì?', f);
      input.value = '';
    });
    root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); if (busy) return; ask(input.value); input.value = ''; });
  });
})();
