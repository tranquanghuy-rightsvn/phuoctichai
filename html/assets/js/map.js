/* Bản đồ số: sơ đồ minh họa làng cổ + ghim di sản, phóng to / thu nhỏ / kéo, đồng bộ hai chiều với danh sách. */
(() => {
  const frame = document.getElementById('map'), stage = frame.querySelector('.map-stage');
  const popup = frame.querySelector('.popup'), legend = document.getElementById('legend');
  const pins = window.HERITAGE.filter(h => h.map);
  const S = window.MAP_START, K = window.MAP_METERS_PER_PCT;
  let z = 1, tx = 0, ty = 0;

  const pinSvg = c => `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 1C8.2 1 1 8 1 16.7 1 28.5 17 43 17 43s16-14.5 16-26.3C33 8 25.8 1 17 1z" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="17" cy="16" r="6" fill="#fff"/></svg>`;
  stage.insertAdjacentHTML('beforeend',
    `<button class="pin" style="left:${S.x}%;top:${S.y}%" data-start aria-label="${S.label}">${pinSvg('#2b2b2b')}<span class="pl">Cổng làng</span></button>` +
    pins.map(h => `<button class="pin${h.map.approx ? ' approx' : ''}" style="left:${h.map.x}%;top:${h.map.y}%" data-code="${h.code}" aria-label="${h.name}">${pinSvg(h.color)}<span class="pl">${h.code}</span></button>`).join(''));
  legend.innerHTML = pins.map(h => `<li><button type="button" data-code="${h.code}"><span class="dot" style="background:${h.color}"></span><span><b>${h.short}</b><br><small style="color:var(--muted)">${h.code} · ${h.map.label}</small></span></button></li>`).join('');

  const apply = () => {
    const w = frame.clientWidth;
    tx = Math.min(0, Math.max(w - w * z, tx)); ty = Math.min(0, Math.max(w - w * z, ty));
    stage.style.transform = `translate(${tx}px,${ty}px) scale(${z})`;
    stage.querySelectorAll('.pin').forEach(p => (p.style.transform = `translate(-50%,-100%) scale(${1 / z})`));
  };
  const zoomAt = (nz, cx, cy) => {
    nz = Math.min(4, Math.max(1, nz));
    tx = cx - (cx - tx) * (nz / z); ty = cy - (cy - ty) * (nz / z); z = nz; apply();
  };
  const center = () => frame.clientWidth / 2;
  const focus = h => {
    const w = frame.clientWidth; z = Math.max(z, 2);
    tx = w / 2 - (h.map.x / 100) * w * z; ty = w / 2 - (h.map.y / 100) * w * z; apply();
  };

  const open = code => {
    const h = window.byCode(code);
    stage.querySelectorAll('.pin').forEach(p => p.classList.toggle('on', p.dataset.code === code));
    const m = Math.hypot(h.map.x - S.x, h.map.y - S.y) * K;
    const gps = h.gps ? `${h.gps[0].toFixed(6)}° N, ${h.gps[1].toFixed(6)}° E` : '<span class="pending">Đang đo thực địa</span>';
    const dir = h.gps ? `https://www.google.com/maps/dir/?api=1&destination=${h.gps[0]},${h.gps[1]}&travelmode=walking`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.short + ' làng cổ Phước Tích Huế')}`;
    popup.innerHTML = `<button class="x" aria-label="Đóng">×</button>
      <h3>${h.name} (${h.code})</h3>
      <dl><div><dt>Vị trí: </dt><dd>${h.map.label}</dd></div>
      <div><dt>Tọa độ GPS: </dt><dd>${gps}</dd></div>
      <div><dt>Khoảng cách ước tính: </dt><dd>cách cổng làng ~${Math.round(m / 10) * 10}m (khoảng ${Math.max(1, Math.round(m / 85))} phút đi bộ)</dd></div></dl>
      ${h.map.approx ? '<p class="pending" style="margin-bottom:10px">Vị trí ghim đang chờ xác nhận thực địa</p>' : ''}
      <div class="acts"><a class="btn btn-primary btn-sm" href="${h.slug}">Xem hồ sơ di sản</a><a class="btn btn-ghost btn-sm" href="${dir}" target="_blank" rel="noopener">🧭 Chỉ đường GPS</a></div>`;
    popup.classList.add('open');
    popup.querySelector('.x').onclick = () => { popup.classList.remove('open'); stage.querySelectorAll('.pin').forEach(p => p.classList.remove('on')); };
    focus(h);
  };

  stage.addEventListener('click', e => { const p = e.target.closest('.pin[data-code]'); if (p && !moved) open(p.dataset.code); });
  legend.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { open(b.dataset.code); frame.scrollIntoView({ behavior: 'smooth', block: 'center' }); } });

  frame.querySelector('[data-zoom="in"]').onclick = () => zoomAt(z * 1.5, center(), center());
  frame.querySelector('[data-zoom="out"]').onclick = () => zoomAt(z / 1.5, center(), center());
  frame.querySelector('[data-zoom="reset"]').onclick = () => { z = 1; tx = ty = 0; apply(); };
  frame.addEventListener('wheel', e => {
    if (!e.ctrlKey && z === 1 && e.deltaY > 0) return; // để trang cuộn bình thường khi chưa phóng to
    e.preventDefault();
    const r = frame.getBoundingClientRect();
    zoomAt(z * (e.deltaY < 0 ? 1.2 : 1 / 1.2), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  // Kéo (chuột + cảm ứng), chụm 2 ngón để phóng to
  const pts = new Map(); let moved = false, last, pinch;
  frame.addEventListener('pointerdown', e => {
    if (e.target.closest('.popup,.map-ctrl')) return;
    pts.set(e.pointerId, e); moved = false; last = { x: e.clientX, y: e.clientY };
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z }; }
  });
  addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, e);
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()], r = frame.getBoundingClientRect();
      zoomAt(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, (a.clientX + b.clientX) / 2 - r.left, (a.clientY + b.clientY) / 2 - r.top);
      moved = true; return;
    }
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) { moved = true; frame.classList.add('dragging'); }
    tx += dx; ty += dy; last = { x: e.clientX, y: e.clientY }; apply();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { frame.classList.remove('dragging'); setTimeout(() => (moved = false), 0); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('resize', apply);

  // Vị trí của tôi
  frame.querySelector('[data-me]').onclick = () => {
    const out = document.getElementById('me-out');
    if (!navigator.geolocation) { out.textContent = 'Thiết bị không hỗ trợ định vị.'; return; }
    out.textContent = '⏳ Đang lấy vị trí…';
    navigator.geolocation.getCurrentPosition(
      p => { const { latitude: a, longitude: b, accuracy } = p.coords;
        out.innerHTML = `Vị trí của bạn: <b>${a.toFixed(6)}° N, ${b.toFixed(6)}° E</b> (sai số ~${Math.round(accuracy)}m). <a href="https://www.google.com/maps/dir/?api=1&origin=${a},${b}&destination=${encodeURIComponent('Làng cổ Phước Tích Huế')}" target="_blank" rel="noopener">Chỉ đường tới làng ➔</a>`; },
      () => { out.textContent = 'Không lấy được vị trí (chưa cấp quyền hoặc trang không chạy trên https).'; },
      { enableHighAccuracy: true, timeout: 10000 });
  };

  const q = new URLSearchParams(location.search).get('pin');
  if (q && window.byCode(q)) open(q);
})();
