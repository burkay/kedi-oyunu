// Prosedürel (kodla çizilen) dokular. Hiç resim dosyası yüklemiyoruz:
// sayfa hafif kalsın ve telefonda hızlı açılsın diye.
(function () {
  const KG = window.KG = window.KG || {};

  // Tohumlu rastgele sayı üreteci (her açılışta aynı desen çıksın)
  KG.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  KG.canvasTex = function (scene, name, w, h, draw, opt) {
    opt = opt || {};
    const t = new BABYLON.DynamicTexture(name, { width: w, height: h }, scene, opt.mips !== false);
    const ctx = t.getContext();
    draw(ctx, w, h);
    t.update(true);
    t.wrapU = t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
    if (opt.alpha) t.hasAlpha = true;
    t.anisotropicFilteringLevel = opt.aniso || 4;
    return t;
  };

  const D = KG.draw = {};

  // Açık meşe parke (fotoğraftaki zemin)
  D.wood = function (ctx, w, h) {
    const R = KG.rng(11), rows = 8, rh = h / rows;
    ctx.fillStyle = '#cfae84'; ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      let x = -R() * w * 0.6;
      while (x < w) {
        const len = w * (0.45 + R() * 0.5), k = R() * 22 - 11;
        ctx.fillStyle = `rgb(${206 + k | 0},${172 + k * 0.9 | 0},${134 + k * 0.7 | 0})`;
        ctx.fillRect(x, r * rh, len, rh);
        for (let g = 0; g < 18; g++) {
          const y0 = r * rh + 2 + R() * (rh - 4), ph = R() * 6, amp = R() * 2.5;
          ctx.strokeStyle = `rgba(${120 + R() * 30 | 0},${85 + R() * 20 | 0},55,${0.04 + R() * 0.09})`;
          ctx.lineWidth = 0.5 + R() * 1.5;
          ctx.beginPath(); ctx.moveTo(x, y0);
          for (let s = 1; s <= 10; s++) ctx.lineTo(x + len * s / 10, y0 + Math.sin(ph + s * 0.7) * amp);
          ctx.stroke();
        }
        if (R() < 0.5) {
          ctx.fillStyle = 'rgba(120,85,50,0.16)';
          ctx.beginPath(); ctx.ellipse(x + R() * len, r * rh + R() * rh, 6 + R() * 8, 2 + R() * 2, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(95,70,45,0.45)'; ctx.fillRect(x, r * rh, 2, rh);
        x += len;
      }
      ctx.fillStyle = 'rgba(95,70,45,0.5)'; ctx.fillRect(0, r * rh, w, 1.5);
    }
  };

  // Gri tonlu kumaş dokusu (renk malzemede verilir)
  D.fabric = function (ctx, w, h) {
    const img = ctx.createImageData(w, h), R = KG.rng(3);
    for (let i = 0; i < w * h; i++) {
      const x = i % w, y = (i / w) | 0;
      const v = Math.min(255, 228 + R() * 27 - (x % 4 === 0 ? 7 : 0) - (y % 4 === 0 ? 7 : 0));
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };

  // Örgü (battaniye, halı)
  D.knit = function (ctx, w, h) {
    const R = KG.rng(8);
    ctx.fillStyle = '#e6e6e6'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) {
      const v = 212 + R() * 40 | 0;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.beginPath(); ctx.ellipse(x + 3, y + 3, 2.6, 3.2, ((x / 6 + y / 6) % 2 ? 0.5 : -0.5), 0, Math.PI * 2); ctx.fill();
    }
  };

  // Perde kıvrımları (her parçada 2 kıvrım)
  D.folds = function (ctx, w, h) {
    for (let x = 0; x < w; x++) {
      const t = x / w;
      const v = 0.7 + 0.3 * Math.pow(Math.sin(t * Math.PI * 2), 2);
      const c = 255 * v | 0;
      ctx.fillStyle = `rgb(${c},${c},${c})`; ctx.fillRect(x, 0, 1, h);
    }
  };

  // Zebra stor perde: opak ve tül bantlar
  D.zebra = function (ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const n = 12, band = h / n;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(240,233,220,0.97)' : 'rgba(246,242,234,0.38)';
      ctx.fillRect(0, i * band, w, band);
    }
  };

  // Pencere manzarası: bulutlu gökyüzü, uzakta su ve şehir, yakında yüksek bloklar
  D.view = function (ctx, w, h) {
    const R = KG.rng(42), hz = Math.round(h * 0.572);
    let g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, '#a9b3ba'); g.addColorStop(0.65, '#d0d5d7'); g.addColorStop(1, '#e2e4e1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, hz + 2);
    for (let i = 0; i < 60; i++) {
      const x = R() * w, y = hz * (0.25 + R() * 0.7), rx = 60 + R() * 260, ry = 4 + R() * 14;
      ctx.fillStyle = `rgba(255,255,255,${0.04 + R() * 0.07})`;
      for (const o of [-w, 0, w]) { ctx.beginPath(); ctx.ellipse(x + o, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    // uzak tepeler
    ctx.fillStyle = '#a7b0b3'; ctx.beginPath(); ctx.moveTo(0, hz);
    for (let x = 0; x <= w; x += 16) ctx.lineTo(x, hz - 6 - 8 * Math.abs(Math.sin(x / w * Math.PI * 6)) - 4 * Math.sin(x / w * Math.PI * 22));
    ctx.lineTo(w, hz + 4); ctx.lineTo(0, hz + 4); ctx.fill();
    // uzak siluet
    for (let i = 0; i < 260; i++) {
      const x = R() * w, bw = 2 + R() * 7, tall = R() < 0.12, bh = tall ? 14 + R() * 34 : 3 + R() * 10;
      const c = 150 + R() * 25 | 0;
      ctx.fillStyle = `rgb(${c - 8},${c},${c + 6})`; ctx.fillRect(x, hz - bh - 5, bw, bh + 6);
    }
    // su
    const w0 = hz + 1, w1 = hz + Math.round(h * 0.045);
    g = ctx.createLinearGradient(0, w0, 0, w1); g.addColorStop(0, '#b9c4c5'); g.addColorStop(1, '#9fb0b3');
    ctx.fillStyle = g; ctx.fillRect(0, w0, w, w1 - w0);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 120; i++) ctx.fillRect(R() * w, w0 + R() * (w1 - w0), 10 + R() * 40, 1);
    // yakın şehir (yukarıdan aşağı: uzaktan yakına)
    ctx.fillStyle = '#8d978b'; ctx.fillRect(0, w1, w, h - w1);
    let y = w1 + 2;
    while (y < h) {
      const t = (y - w1) / (h - w1), size = 3 + t * t * 90;
      let x = -R() * size * 2;
      while (x < w) {
        const bw = size * (0.7 + R() * 1.3), bh = size * (0.6 + R() * 1.4), pick = R();
        let col;
        if (pick < 0.16) col = `rgb(${80 + R() * 30 | 0},${110 + R() * 30 | 0},${70 + R() * 20 | 0})`;
        else if (pick < 0.62) { const c = 200 + R() * 35 | 0; col = `rgb(${c},${c - 6},${c - 16})`; }
        else if (pick < 0.8) { const c = 150 + R() * 40 | 0; col = `rgb(${c},${c + 2},${c + 6})`; }
        else col = `rgb(${170 + R() * 30 | 0},${120 + R() * 20 | 0},${100 + R() * 20 | 0})`;
        ctx.fillStyle = col; ctx.fillRect(x, y - bh * 0.5, bw, bh);
        if (pick >= 0.16) {
          if (size > 10) {
            ctx.fillStyle = 'rgba(40,50,60,0.28)';
            const rows = Math.floor(bh / (size * 0.18)), cols = Math.floor(bw / (size * 0.2));
            for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < cols; c2++)
              ctx.fillRect(x + c2 * size * 0.2 + size * 0.05, y - bh * 0.5 + r * size * 0.18 + size * 0.05, size * 0.1, size * 0.08);
          }
          ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + bw * 0.7, y - bh * 0.5, bw * 0.3, bh);
        }
        x += bw + R() * size * 0.4;
      }
      y += Math.max(2, size * 0.42);
    }
    // yakındaki yüksek bloklar
    for (let i = 0; i < 7; i++) {
      const x = R() * w, bw = 50 + R() * 90, top = hz - 40 - R() * 130, c = 205 + R() * 25 | 0;
      ctx.fillStyle = `rgb(${c},${c - 4},${c - 10})`; ctx.fillRect(x, top, bw, h - top);
      ctx.fillStyle = 'rgba(60,70,80,0.25)';
      for (let yy = top + 6; yy < h; yy += 14) for (let xx = x + 5; xx < x + bw - 8; xx += 13) ctx.fillRect(xx, yy, 7, 8);
      ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(x + bw * 0.65, top, bw * 0.35, h - top);
    }
    // pus
    g = ctx.createLinearGradient(0, hz - 60, 0, h);
    g.addColorStop(0, 'rgba(225,228,226,0.55)'); g.addColorStop(0.35, 'rgba(225,228,226,0.25)'); g.addColorStop(1, 'rgba(225,228,226,0.05)');
    ctx.fillStyle = g; ctx.fillRect(0, hz - 60, w, h - hz + 60);
  };

  // Duvar tabloları (fotoğraftakilere benzer: palmiye, agav, deniz)
  D.palm = function (ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#bcd3db'); g.addColorStop(1, '#eef1ec');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const R = KG.rng(9);
    [[0.25, 0.30], [0.48, 0.18], [0.62, 0.36], [0.8, 0.28]].forEach(([px, py], i) => {
      const bx = w * (px + (R() - 0.5) * 0.1), tx = w * px + (R() - 0.5) * 40, ty = h * py;
      ctx.strokeStyle = '#4f5d59'; ctx.lineWidth = 4 - i * 0.4;
      ctx.beginPath(); ctx.moveTo(bx, h); ctx.quadraticCurveTo(bx + (tx - bx) * 0.2 + 15, h * 0.6, tx, ty); ctx.stroke();
      for (let f = 0; f < 10; f++) {
        const a = (f / 10) * Math.PI * 2 + R() * 0.3, L = 40 + R() * 25;
        const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.45 + L * 0.35;
        ctx.strokeStyle = '#3e5550'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty - 12 + Math.sin(a) * L * 0.2, ex, ey); ctx.stroke();
        ctx.lineWidth = 1;
        for (let k = 1; k < 8; k++) {
          const s = k / 8, qx = tx + (ex - tx) * s, qy = ty + (ey - ty) * s - 8 * Math.sin(s * Math.PI);
          ctx.beginPath();
          ctx.moveTo(qx, qy); ctx.lineTo(qx + Math.cos(a + 1.3) * 9 * (1 - s * 0.5), qy + 10 * (1 - s * 0.4));
          ctx.moveTo(qx, qy); ctx.lineTo(qx + Math.cos(a - 1.3) * 9 * (1 - s * 0.5), qy + 10 * (1 - s * 0.4));
          ctx.stroke();
        }
      }
    });
  };

  D.agave = function (ctx, w, h) {
    ctx.fillStyle = '#eef0ea'; ctx.fillRect(0, 0, w, h);
    const R = KG.rng(21), bx = w * 0.5, by = h * 0.98;
    for (let i = 0; i < 22; i++) {
      const a = -Math.PI * (0.08 + 0.84 * R()), L = h * (0.35 + R() * 0.5), bw = w * (0.03 + R() * 0.03);
      const tx = bx + Math.cos(a) * L, ty = by + Math.sin(a) * L, nx = -Math.sin(a), ny = Math.cos(a);
      const mx = bx + Math.cos(a) * L * 0.5, my = by + Math.sin(a) * L * 0.5;
      ctx.fillStyle = R() < 0.5 ? '#7aa39c' : '#5d8a84';
      ctx.beginPath(); ctx.moveTo(bx + nx * bw, by + ny * bw);
      ctx.quadraticCurveTo(mx + nx * bw * 1.4, my + ny * bw * 1.4, tx, ty);
      ctx.quadraticCurveTo(mx - nx * bw * 1.4, my - ny * bw * 1.4, bx - nx * bw, by - ny * bw); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    }
  };

  D.sea = function (ctx, w, h) {
    const hz = h * 0.42, sh = h * 0.78;
    let g = ctx.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#cddbe1'); g.addColorStop(1, '#eef1f0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, hz);
    g = ctx.createLinearGradient(0, hz, 0, sh); g.addColorStop(0, '#7e9fae'); g.addColorStop(1, '#a8c3c8');
    ctx.fillStyle = g; ctx.fillRect(0, hz, w, sh - hz);
    const R = KG.rng(4); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
    for (let i = 0; i < 40; i++) { const y = hz + R() * (sh - hz), x = R() * w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 10 + R() * 30, y); ctx.stroke(); }
    ctx.fillStyle = '#ece5d6'; ctx.fillRect(0, sh, w, h - sh);
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.moveTo(0, sh);
    for (let x = 0; x <= w; x += 8) ctx.lineTo(x, sh + 3 + Math.sin(x * 0.08) * 3);
    ctx.lineTo(w, sh); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.62, hz + 18, 14, 4);
    ctx.fillStyle = '#d9543f'; ctx.fillRect(w * 0.62 + 3, hz + 13, 5, 5);
  };

  // Hasır duvar tabağı
  D.wicker = function (ctx, w, h) {
    const cx = w / 2, cy = h / 2;
    ctx.fillStyle = '#c9a46e'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, Math.PI * 2); ctx.fill();
    for (let r = 4; r < w / 2; r += 5) {
      ctx.strokeStyle = (r / 5) % 2 ? 'rgba(120,85,45,0.45)' : 'rgba(240,215,170,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#c44f3a';
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30, 12, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#e7b840'; ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
  };

  // Tekir kürk: halka şeklinde dalgalı çizgiler (x yönünde kesintisiz)
  D.furPlain = function (ctx, w, h) {
    const R = KG.rng(6);
    ctx.fillStyle = '#a3927f'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 12; i++) {
      ctx.fillStyle = R() < 0.5 ? 'rgba(50,42,34,0.12)' : 'rgba(225,212,195,0.12)';
      ctx.fillRect(R() * w, R() * h, 1.5, 3);
    }
  };
  D.tabby = function (ctx, w, h) {
    const R = KG.rng(5);
    D.furPlain(ctx, w, h);
    ctx.strokeStyle = 'rgba(58,47,37,0.62)';
    for (let y = 8; y < h; y += h / 11) {
      ctx.lineWidth = 2.5 + R() * 4;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const yy = y + Math.sin(x / w * Math.PI * 2 * 3 + y) * 4 + Math.sin(x / w * Math.PI * 2 * 7) * 2;
        if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  };

  // Sele'nin siyah kürkü: tam siyah değil, kahve-siyah; açık kıl tüyleri şekli okunur kılar
  D.furBlack = function (ctx, w, h) {
    const R = KG.rng(8);
    ctx.fillStyle = '#1f1b1c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < w * h / 10; i++) {
      ctx.fillStyle = R() < 0.6 ? 'rgba(0,0,0,0.15)' : 'rgba(110,98,96,0.08)';
      ctx.fillRect(R() * w, R() * h, 1, 3);
    }
  };

  // Sele'nin gözü: amber iris (merkezde sarı, kenarda koyu halka), dikey yarık göz bebeği, ışık noktası
  D.catEye = function (ctx, w, h) {
    const cx = w / 2, cy = h / 2, r = w / 2;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, '#f7d65a'); g.addColorStop(0.45, '#e9b231'); g.addColorStop(0.82, '#c7871c'); g.addColorStop(0.93, '#5a3a0c'); g.addColorStop(1, '#1a1206');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const R = KG.rng(11);
    for (let i = 0; i < 90; i++) { // iris lifleri
      const a = R() * Math.PI * 2, r0 = r * (0.15 + R() * 0.2), r1 = r * (0.6 + R() * 0.3);
      ctx.strokeStyle = R() < 0.5 ? 'rgba(120,70,10,0.25)' : 'rgba(255,230,140,0.2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.stroke();
    }
    ctx.fillStyle = '#050403'; ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.075, h * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.16, cy - h * 0.2, w * 0.06, h * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  };

  // Kedinin altındaki yumuşak gölge
  D.blob = function (ctx, w, h) {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.15)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  };
})();
