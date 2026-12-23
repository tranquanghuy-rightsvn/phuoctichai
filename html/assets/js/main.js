/* Header, footer, menu, gallery/lightbox, QR, video — dùng chung mọi trang */
(() => {
  const page = location.pathname.replace(/(index)?\.html$/, '').replace(/\/?$/, '/');
  const H = window.HERITAGE || [];
  const cur = href => (href === page ? ' aria-current="page"' : '');
  const isHeritagePage = page === '/ho-so-di-san/' || H.some(h => h.slug === page);

  const I = {
    burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8V6.5c0-.8.2-1.5 1.5-1.5H17V2h-2.6C11.6 2 11 3.9 11 6.1V8H9v3h2v11h3V11h2.4l.6-3z"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
  };
  window.ICONS = I;
  const G = window.VILLAGE_GPS || [16.63806, 107.31028];
  const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${G[0]},${G[1]}`;

  const header = document.getElementById('site-header');
  if (header) {
    header.className = 'site-header';
    header.innerHTML = `
    <a class="skip" href="#main">Bỏ qua điều hướng</a>
    <div class="wrap nav">
      <a class="brand" href="/" aria-label="Trang chủ Phước Tích AI Heritage">
        <img src="/assets/logo.webp" alt="" width="64" height="64">
        <span><b>Phước Tích AI Heritage</b><small>Di sản Phước Tích AI</small></span>
      </a>
      <button class="burger" aria-label="Mở menu" aria-expanded="false" aria-controls="menu">${I.burger}</button>
      <ul class="menu" id="menu">
        <li><a href="/"${cur('/')}>Trang chủ</a></li>
        <li><a href="/gioi-thieu/"${cur('/gioi-thieu/')}>Làng xưa</a></li>
        <li class="has-dd">
          <a href="/ho-so-di-san/"${isHeritagePage ? ' aria-current="page"' : ''}>Di tích</a>
          <ul class="dd">${H.map(h => `<li><a href="${h.slug}"${cur(h.slug)}><span class="dot" style="background:${h.color}"></span>${h.short}</a></li>`).join('')}</ul>
        </li>
        <li><a href="/ban-do-so/"${cur('/ban-do-so/')}>Bản đồ số</a></li>
        <li><a href="/tour/"${cur('/tour/')}>Tour</a></li>
        <li><a href="/ai-nhan-dien/"${cur('/ai-nhan-dien/')}>Nhận diện AI</a></li>
        <li><a href="/tro-ly-ai/"${cur('/tro-ly-ai/')}>Trợ lý AI</a></li>
        <li class="nav-cta"><a class="btn btn-primary btn-sm" href="${dirUrl}" target="_blank" rel="noopener">${I.route}Đường về làng</a></li>
      </ul>
    </div>`;
    const burger = header.querySelector('.burger'), menu = header.querySelector('.menu');
    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
      burger.innerHTML = open ? I.close : I.burger;
    });
  }

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML = `
    <div class="wrap">
      <div class="foot-grid">
        <div>
          <div class="foot-brand"><img src="/assets/logo-tron.webp" alt="" width="64" height="64"><b>Phước Tích<br>AI Heritage</b></div>
          <p>Ngôi làng gốm hơn 500 năm tuổi trong khúc uốn sông Ô Lâu. Di tích Kiến trúc Nghệ thuật cấp Quốc gia từ năm 2009.</p>
        </div>
        <div><h4>Đi dạo trong làng</h4><ul>
          <li><a href="/gioi-thieu/">Chuyện làng xưa</a></li>
          <li><a href="/ban-do-so/">Bản đồ số & lộ trình</a></li>
          <li><a href="/tour/">Tour tham quan</a></li>
          <li><a href="/ai-nhan-dien/">Nhận diện AI</a></li>
          <li><a href="/tro-ly-ai/">Trợ lý AI</a></li>
        </ul></div>
        <div><h4>Di tích</h4><ul>${H.map(h => `<li><a href="${h.slug}">${h.short}</a></li>`).join('')}</ul></div>
        <div><h4>Liên hệ</h4><ul class="contact">
          <li>${I.route}<span>Làng cổ Phước Tích, phường Phong Dinh, thành phố Huế</span></li>
          <li>${I.phone}<a href="tel:+84326470591">032.647.0591</a></li>
          <li>${I.mail}<a href="mailto:langcophuoctich2013@gmail.com">langcophuoctich2013@gmail.com</a></li>
          <li>${I.clock}<a href="/tour/#dat-tour">Đặt tour tham quan</a></li>
          <li>${I.fb}<a href="https://www.facebook.com/search/top?q=l%C3%A0ng%20c%E1%BB%95%20Ph%C6%B0%E1%BB%9Bc%20T%C3%ADch" target="_blank" rel="noopener">Làng cổ Phước Tích</a></li>
        </ul></div>
      </div>
      <div class="copy"><span>© ${new Date().getFullYear()} Phước Tích AI Heritage.</span><span>Ảnh: nhóm dự án, cộng đồng làng và báo chí (dùng cho bản trình diễn).</span></div>
    </div>`;
  }

  // Nút trợ lý AI nổi – con dấu làng góc phải, có trên mọi trang (trừ trang Trợ lý AI)
  if (page !== '/tro-ly-ai/') {
    const fab = document.createElement('button');
    fab.className = 'fab'; fab.type = 'button';
    fab.setAttribute('aria-expanded', 'false'); fab.setAttribute('aria-controls', 'chat-pop');
    fab.innerHTML = '<span class="fab-tip">Hỏi trợ lý AI</span><span class="fab-seal"><img src="/assets/logo-tron.webp" alt=""></span><span class="sr-only">Mở trợ lý AI</span>';
    const pop = document.createElement('div');
    pop.className = 'chat-pop'; pop.id = 'chat-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Trợ lý AI');
    pop.innerHTML = '<div data-chat="4" data-close></div>';
    document.body.append(pop, fab);
    const toggle = open => {
      pop.classList.toggle('open', open); fab.classList.toggle('open', open);
      document.body.classList.toggle('chat-open', open);
      fab.setAttribute('aria-expanded', open);
      if (open) setTimeout(() => pop.querySelector('input')?.focus(), 50); else fab.focus();
    };
    fab.onclick = () => toggle(!pop.classList.contains('open'));
    pop.addEventListener('click', e => { if (e.target.closest('.chat-head .x')) toggle(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && pop.classList.contains('open')) toggle(false); });
    document.querySelectorAll('[data-open-chat]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toggle(true); }));
  }

  // Back to top
  const top = document.createElement('button');
  top.className = 'to-top'; top.setAttribute('aria-label', 'Lên đầu trang'); top.innerHTML = I.up;
  top.onclick = () => scrollTo({ top: 0 });
  document.body.appendChild(top);
  addEventListener('scroll', () => { top.classList.toggle('show', scrollY > 600); document.body.classList.toggle('scrolled', scrollY > 400); }, { passive: true });

  // Reveal on scroll
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => (io ? io.observe(el) : el.classList.add('in')));

  // Gallery + lightbox: <div class="gallery" data-gallery="PT-NR"></div>
  let lb, lbList = [], lbIdx = 0;
  const lbShow = i => {
    lbIdx = (i + lbList.length) % lbList.length;
    lb.querySelector('img').src = lbList[lbIdx].src;
    lb.querySelector('img').alt = lbList[lbIdx].alt;
    lb.querySelector('.lb-count').textContent = `${lbIdx + 1} / ${lbList.length}`;
  };
  const openLb = (list, i) => {
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = '<img alt=""><button class="lb-close" aria-label="Đóng">' + I.close + '</button><button class="lb-prev" aria-label="Ảnh trước">‹</button><button class="lb-next" aria-label="Ảnh sau">›</button><div class="lb-count"></div>';
      document.body.appendChild(lb);
      lb.querySelector('.lb-close').onclick = () => lb.classList.remove('open');
      lb.querySelector('.lb-prev').onclick = () => lbShow(lbIdx - 1);
      lb.querySelector('.lb-next').onclick = () => lbShow(lbIdx + 1);
      lb.onclick = e => { if (e.target === lb) lb.classList.remove('open'); };
      addEventListener('keydown', e => {
        if (!lb.classList.contains('open')) return;
        if (e.key === 'Escape') lb.classList.remove('open');
        if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
        if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
      });
    }
    lbList = list; lb.classList.add('open'); lbShow(i); lb.querySelector('.lb-close').focus();
  };
  document.querySelectorAll('[data-gallery]').forEach(g => {
    const h = window.byCode(g.dataset.gallery);
    if (!h) return;
    const limit = +g.dataset.limit || h.gallery.length;
    const list = h.gallery.map((src, i) => ({ src, alt: `${h.name} – ảnh ${i + 1}` }));
    g.innerHTML = list.slice(0, limit).map((p, i) => `<button type="button" data-i="${i}" aria-label="Phóng to ${p.alt}"><img src="${p.src}" alt="${p.alt}" loading="lazy"></button>`).join('');
    g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openLb(list, +b.dataset.i); });
  });

  // QR code (qrcode-generator) trỏ tới URL trang hiện tại
  document.querySelectorAll('[data-qr]').forEach(el => {
    if (typeof qrcode !== 'function') { el.innerHTML = '<span class="pending">Không tải được thư viện QR</span>'; return; }
    const q = qrcode(0, 'M'); q.addData(location.href.split('#')[0]); q.make();
    el.innerHTML = q.createSvgTag({ scalable: true, margin: 2 });
    el.insertAdjacentHTML('afterend', `<p style="font-size:.8rem;color:var(--muted);text-align:center;margin:8px 0 0">Mã QR định danh ${el.dataset.qr} – quét để mở trang này</p>`);
  });

  // Video thuyết minh: clip .mp4 của nhóm dự án (h.video trong data.js, hoặc data-src)
  document.querySelectorAll('[data-video]').forEach(el => {
    const h = window.byCode(el.dataset.video) || {};
    const src = el.dataset.src || h.video;
    const title = el.dataset.title || h.name;
    if (!src) {
      el.style.backgroundImage = `url('${el.dataset.poster || h.cover}')`;
      el.innerHTML = `<div><b>Video thuyết minh: ${title}</b><br><span class="pending">Đang cập nhật</span></div>`;
      return;
    }
    el.innerHTML = `<video controls playsinline preload="none" poster="${src.replace(/\.mp4$/, '.webp')}" title="Video thuyết minh ${title}"><source src="${src}" type="video/mp4"></video>`;
  });

  // GPS: điền h.gps = [lat, lng] trong data.js
  document.querySelectorAll('[data-gps]').forEach(el => {
    const h = window.byCode(el.dataset.gps);
    el.innerHTML = h.gps
      ? `${h.gps[0].toFixed(6)}° N, ${h.gps[1].toFixed(6)}° E`
      : '<span class="pending">Đang đo thực địa</span>';
  });
  document.querySelectorAll('[data-directions]').forEach(a => {
    const h = window.byCode(a.dataset.directions);
    a.href = h.gps
      ? `https://www.google.com/maps/dir/?api=1&destination=${h.gps[0]},${h.gps[1]}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.short + ' làng cổ Phước Tích Huế')}`;
    a.target = '_blank'; a.rel = 'noopener';
  });
})();

/* Gửi ảnh (img, canvas) cho Claude nhận diện: thu nhỏ còn 768px rồi gọi /api/vision.
   Trả về { code, description, reason }; lỗi có e.status (429 = hết lượt trong phút này). */
window.PT_LOOK = async el => {
  const w = el.naturalWidth || el.width, h = el.naturalHeight || el.height, k = Math.min(1, 768 / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(el, 0, 0, c.width, c.height);
  const res = await fetch('/api/vision', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ image: c.toDataURL('image/jpeg', 0.82).split(',')[1] }),
    signal: AbortSignal.timeout(40000),
  });
  if (!res.ok) throw Object.assign(new Error(`vision ${res.status}`), { status: res.status });
  return res.json();
};
