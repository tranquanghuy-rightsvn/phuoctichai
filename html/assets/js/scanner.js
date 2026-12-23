/* Nhận diện ảnh: gửi ảnh đã thu nhỏ cho Claude qua /api/vision (PT_LOOK trong main.js).
   Khi API lỗi hoặc hết lượt: MobileNet (TensorFlow.js) chạy ngay trên trình duyệt + bộ phân loại từ ảnh của làng (/assets/ai/model.json).
   Dạy thêm: bỏ ảnh vào ai-refs/<MÃ>/ rồi chạy `npm run build:refs`. */
(() => {
  const $ = s => document.querySelector(s);
  const vf = $('#viewfinder'), vfImg = $('#vf-img'), vfVideo = $('#vf-video'), vfLabel = $('#vf-label'), vfEmpty = $('#vf-empty');
  const status = $('#status'), result = $('#result');
  const MODEL_URL = '/assets/ai/model.json';
  const LIBS = ['https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js', 'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js'];
  let net, clf, ready, stream, turn = 0;

  const setStatus = t => (status.textContent = t);
  const loadImg = src => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src; });

  const embed = el => tf.tidy(() => {
    const e = net.infer(el, true).flatten();
    return e.div(e.norm()).dataSync().slice();
  });

  const loadScript = src => new Promise((ok, err) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => err(new Error('Không tải được bộ nhận diện dự phòng (kiểm tra kết nối mạng).')); document.head.append(s); });

  // Bộ dự phòng nặng vài MB nên chỉ tải khi cần
  const init = async () => {
    setStatus('Đang tải bộ nhận diện dự phòng…');
    for (const src of LIBS) await loadScript(src);
    const [m, res] = await Promise.all([mobilenet.load({ version: 2, alpha: 1.0 }), fetch(MODEL_URL)]);
    if (!res.ok) throw new Error('Không tải được bộ nhận diện của làng. Hãy tải lại trang.');
    const data = await res.json();
    const decode = b64 => new Float32Array(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer);
    net = m;
    clf = { threshold: data.threshold, classes: data.codes.map((code, i) => ({ code, h: window.byCode(code), w: decode(data.weights[i]) })) };
  };
  setStatus('Đã sẵn sàng. Hãy chọn một bức ảnh.');

  // Điểm mỗi nhóm; nhóm không có hồ sơ (KHAC) nghĩa là "không phải di tích"
  const classify = el => {
    const q = embed(el);
    return clf.classes.map(({ h, w }) => {
      let s = 0; for (let i = 0; i < q.length; i++) s += q[i] * w[i];
      return { h, s };
    }).sort((a, b) => b.s - a.s);
  };

  const show = (src, isVideo) => {
    vfEmpty.hidden = true; vfLabel.style.display = 'none';
    vfImg.hidden = isVideo; vfVideo.hidden = !isVideo;
    if (!isVideo) vfImg.src = src;
  };

  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // Mỗi cách trả về { h: hồ sơ hoặc null, note: dòng giải thích, maybe: hồ sơ có nét giống }
  const byClaude = async el => {
    const r = await window.PT_LOOK(el);
    return { h: r.code ? window.byCode(r.code) : null, note: r.reason, maybe: [] };
  };
  const byBrowser = async el => {
    ready ??= init();
    try { await ready; } catch (e) { ready = null; throw e; }
    const ranked = classify(el), top = ranked[0];
    const known = top.h && top.s >= clf.threshold;
    const word = top.s >= .75 ? 'Rất giống' : top.s >= .55 ? 'Khá giống' : 'Hơi giống';
    const alike = ranked.filter(a => a.h && a.s >= .2 && !(known && a === top)).slice(0, 2).map(a => a.h);
    return { h: known ? top.h : null, note: known ? `${word} với ảnh tư liệu của làng` : 'Ảnh chưa giống với các di tích trong tư liệu của làng.', maybe: known || top.h ? alike : [] };
  };

  const scan = async el => {
    const mine = ++turn; // khách chọn ảnh khác thì bỏ kết quả cũ
    result.hidden = true;
    vf.classList.add('scanning');
    setStatus('Đang xem ảnh…');
    let r, local = false;
    try {
      r = await byClaude(el);
    } catch {
      if (mine !== turn) return;
      local = true;
      try { r = await byBrowser(el); } catch (e) {
        if (mine !== turn) return;
        vf.classList.remove('scanning');
        setStatus(e.message);
        return;
      }
    }
    if (mine !== turn) return;
    vf.classList.remove('scanning');
    setStatus(local ? 'Kết quả từ bộ nhận diện dự phòng trên máy bạn, có thể kém chính xác hơn.' : 'Xong. Bạn có thể chọn ảnh khác.');
    const links = r.maybe.map(h => `<a href="${h.slug}">${h.short}</a>`).join(', ');
    vfLabel.innerHTML = r.h ? r.h.name : 'Chưa nhận ra';
    vfLabel.style.display = 'block';
    result.innerHTML = r.h ? `
      <span class="code-badge">${r.h.code}</span>
      <h3>${r.h.name}</h3>
      <p class="match">${esc(r.note)}</p>
      <p style="font-size:.95rem">${r.h.ai}</p>
      <a class="btn btn-primary" href="${r.h.slug}">Đọc hồ sơ di tích</a>
      ${links ? `<p class="alts">Cũng có nét giống: ${links}</p>` : ''}`
      : `<h3>Chưa nhận ra di tích nào</h3>
      <p style="font-size:.95rem">${esc(r.note)}</p>
      <p style="font-size:.95rem">Hãy chụp rõ toàn cảnh công trình hoặc hiện vật gốm, đủ sáng và thử lại.</p>
      ${links ? `<p class="alts">Có thể là: ${links}</p>` : ''}`;
    result.hidden = false;
    if (innerWidth < 900) result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  // Ảnh mẫu thử nhanh
  const quick = $('#quick');
  const samples = [
    ['PT-NR', 'Nhà rường'], ['PT-DL', 'Đình làng'], ['PT-MT', 'Cây thị'], ['PT-GM', 'Chum gốm'], ['PT-LG', 'Lò gốm'],
  ].map(([c, label]) => ({ src: window.byCode(c).quick, label }));
  quick.innerHTML = samples.map((s, i) => `<button type="button" data-i="${i}" aria-label="Thử ảnh mẫu ${s.label}"><img src="${s.src}" alt=""><span>${s.label}</span></button>`).join('');
  quick.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    quick.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    stopCam();
    const s = samples[b.dataset.i];
    show(s.src);
    scan(await loadImg(s.src));
  });

  // Tải ảnh lên / kéo thả
  const file = $('#file'), drop = $('#drop');
  const handleFile = async f => {
    if (!f || !/^image\/(jpeg|png|webp)$/.test(f.type)) { setStatus('Chỉ hỗ trợ ảnh JPG, PNG, WebP.'); return; }
    stopCam();
    const url = URL.createObjectURL(f);
    show(url);
    scan(await loadImg(url));
  };
  file.addEventListener('change', () => handleFile(file.files[0]));
  ['dragover', 'dragenter'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('drag'); }));
  drop.addEventListener('drop', e => handleFile(e.dataTransfer.files[0]));

  // Camera trực tiếp
  const camBtn = $('#cam'), snapBtn = $('#snap');
  function stopCam() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; snapBtn.disabled = true; camBtn.textContent = 'Mở camera';
  }
  camBtn.addEventListener('click', async () => {
    if (stream) { stopCam(); return; }
    if (!navigator.mediaDevices?.getUserMedia) { setStatus('Trình duyệt không hỗ trợ camera – hãy dùng nút tải ảnh / chụp ảnh.'); return; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
      vfVideo.srcObject = stream; await vfVideo.play();
      show(null, true); snapBtn.disabled = false; camBtn.textContent = 'Tắt camera';
    } catch { setStatus('Không mở được camera (chưa cấp quyền hoặc trang không chạy trên https).'); }
  });
  snapBtn.addEventListener('click', () => {
    const c = document.createElement('canvas');
    c.width = vfVideo.videoWidth; c.height = vfVideo.videoHeight;
    c.getContext('2d').drawImage(vfVideo, 0, 0);
    stopCam();
    show(c.toDataURL('image/jpeg', 0.9));
    scan(c);
  });
})();
