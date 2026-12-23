/* AI Scanner: MobileNet (TensorFlow.js) chạy trên trình duyệt + bộ phân loại huấn luyện từ ảnh của làng (/assets/ai/model.json).
   Dạy thêm: bỏ ảnh vào ai-refs/<MÃ>/ rồi chạy `npm run build:refs`. */
(() => {
  const $ = s => document.querySelector(s);
  const vf = $('#viewfinder'), vfImg = $('#vf-img'), vfVideo = $('#vf-video'), vfLabel = $('#vf-label'), vfEmpty = $('#vf-empty');
  const status = $('#status'), result = $('#result');
  const MODEL_URL = '/assets/ai/model.json';
  let net, clf, ready, stream;

  const setStatus = t => (status.textContent = t);
  const loadImg = src => new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src; });

  const embed = el => tf.tidy(() => {
    const e = net.infer(el, true).flatten();
    return e.div(e.norm()).dataSync().slice();
  });

  const init = async () => {
    if (!window.tf || !window.mobilenet) throw new Error('Không tải được thư viện TensorFlow.js (kiểm tra kết nối mạng).');
    setStatus('Đang chuẩn bị bộ nhận diện của làng…');
    const [m, res] = await Promise.all([mobilenet.load({ version: 2, alpha: 1.0 }), fetch(MODEL_URL)]);
    if (!res.ok) throw new Error('Không tải được bộ nhận diện của làng. Hãy tải lại trang.');
    const data = await res.json();
    const decode = b64 => new Float32Array(Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer);
    net = m;
    clf = { threshold: data.threshold, classes: data.codes.map((code, i) => ({ code, h: window.byCode(code), w: decode(data.weights[i]) })) };
    setStatus('Đã sẵn sàng. Hãy chọn một bức ảnh.');
  };
  ready = init().catch(e => {
    setStatus(location.protocol === 'file:'
      ? 'Tính năng này cần mở trang qua máy chủ web (http/https), không mở trực tiếp file. Xem README.'
      : e.message);
    throw e;
  });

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

  const scan = async el => {
    result.hidden = true;
    vf.classList.add('scanning');
    const t0 = performance.now();
    try { await ready; } catch { vf.classList.remove('scanning'); return; }
    await new Promise(r => setTimeout(r, Math.max(0, 1400 - (performance.now() - t0))));
    const ranked = classify(el), top = ranked[0];
    vf.classList.remove('scanning');
    const known = top.h && top.s >= clf.threshold;
    const word = s => s >= .75 ? 'Rất giống' : s >= .55 ? 'Khá giống' : 'Hơi giống';
    const others = ranked.filter(a => a.h && a !== top && a.s >= .2).slice(0, 2);
    const maybe = ranked[0].h ? ranked.filter(a => a.h && a.s >= .2).slice(0, 2) : [];
    const links = list => list.map(a => `<a href="${a.h.slug}">${a.h.short}</a>`).join(', ');
    vfLabel.innerHTML = known ? `${top.h.name}<br><small>${word(top.s)}</small>` : 'Chưa nhận ra';
    vfLabel.style.display = 'block';
    result.innerHTML = known ? `
      <span class="code-badge">${top.h.code}</span>
      <h3>${top.h.name}</h3>
      <p class="match">${word(top.s)} với ảnh tư liệu của làng</p>
      <p style="font-size:.95rem">${top.h.ai}</p>
      <a class="btn btn-primary" href="${top.h.slug}">Đọc hồ sơ di tích</a>
      ${others.length ? `<p class="alts">Cũng có nét giống: ${links(others)}</p>` : ''}`
      : `<h3>Chưa nhận ra di tích nào</h3>
      <p style="font-size:.95rem">Ảnh chưa giống với các di tích trong tư liệu của làng. Hãy chụp rõ toàn cảnh công trình hoặc hiện vật gốm, đủ sáng và thử lại.</p>
      ${maybe.length ? `<p class="alts">Có thể là: ${links(maybe)}</p>` : ''}`;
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
