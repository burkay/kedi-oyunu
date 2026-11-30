// Girdi: klavye + fare (PC) ve sanal joystick + butonlar (telefon/tablet).
(function () {
  const KG = window.KG = window.KG || {};

  KG.createInput = function (canvas) {
    const s = { mx: 0, my: 0, run: false, jump: false, swat: false, meow: false, lookX: 0, lookY: 0, zoom: 0, lastLook: 0 };
    const keys = Object.create(null);
    const tm = { x: 0, y: 0, active: false };

    window.addEventListener('keydown', e => {
      keys[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      if (e.code === 'Space') s.jump = true;
      if (e.code === 'KeyE' || e.code === 'KeyF') s.swat = true;
      if (e.code === 'KeyM') s.meow = true;
    });
    window.addEventListener('keyup', e => { keys[e.code] = false; });
    window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

    // Kamera: fareyle veya parmakla tuval üzerinde sürükleme
    const drags = new Map();
    canvas.addEventListener('pointerdown', e => {
      drags.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
    });
    canvas.addEventListener('pointermove', e => {
      const d = drags.get(e.pointerId); if (!d) return;
      const k = e.pointerType === 'mouse' ? 1 : 1.5;
      s.lookX += (e.clientX - d.x) * k; s.lookY += (e.clientY - d.y) * k;
      d.x = e.clientX; d.y = e.clientY; s.lastLook = performance.now();
    });
    const up = e => drags.delete(e.pointerId);
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { s.zoom += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());

    // Yüzen joystick: sol tarafta nereye dokunulursa orada açılır
    const zone = document.getElementById('joyZone'), base = document.getElementById('joyBase'), knob = document.getElementById('joyKnob');
    let jid = null, cx = 0, cy = 0; const R = 50;
    const setKnob = (dx, dy) => { knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; };
    function upd(e) {
      let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      setKnob(dx, dy); tm.x = dx / R; tm.y = -dy / R;
    }
    zone.addEventListener('pointerdown', e => {
      if (jid !== null) return;
      jid = e.pointerId; try { zone.setPointerCapture(jid); } catch (_) { }
      cx = e.clientX; cy = e.clientY; base.style.left = cx + 'px'; base.style.top = cy + 'px';
      base.classList.add('on'); tm.active = true; upd(e); e.preventDefault();
    });
    zone.addEventListener('pointermove', e => { if (e.pointerId === jid) upd(e); });
    const jend = e => {
      if (e.pointerId !== jid) return;
      jid = null; tm.active = false; tm.x = tm.y = 0; setKnob(0, 0);
      base.classList.remove('on'); base.style.left = ''; base.style.top = '';
    };
    zone.addEventListener('pointerup', jend); zone.addEventListener('pointercancel', jend);

    function btn(id, fn) {
      const b = document.getElementById(id);
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('pressed'); fn(); });
      const off = () => b.classList.remove('pressed');
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    }
    btn('btnJump', () => { s.jump = true; });
    btn('btnSwat', () => { s.swat = true; });
    btn('btnMeow', () => { s.meow = true; });

    s.poll = function () {
      let x = 0, y = 0;
      if (keys.KeyW || keys.ArrowUp) y += 1;
      if (keys.KeyS || keys.ArrowDown) y -= 1;
      if (keys.KeyA || keys.ArrowLeft) x -= 1;
      if (keys.KeyD || keys.ArrowRight) x += 1;
      let run = !!(keys.ShiftLeft || keys.ShiftRight);
      if (tm.active) {
        x = tm.x; y = tm.y;
        const m = Math.hypot(x, y);
        run = m > 0.9;
        if (m < 0.12) { x = 0; y = 0; }
      }
      const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
      s.mx = x; s.my = y; s.run = run;
    };
    s.consume = function () { s.jump = s.swat = s.meow = false; s.lookX = s.lookY = 0; s.zoom = 0; };
    return s;
  };
})();
