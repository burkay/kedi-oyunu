// Basit, öngörülebilir oyun fiziği:
// - Mobilyalar eksen hizalı kutular (AABB). Üstlerine çıkılabilir.
// - Duvarlar 2B çizgi parçaları (yukarıdan bakınca), tavana kadar.
// - Kedi yukarıdan bakınca bir daire, yandan bakınca bir yükseklik.
// Babylon'un fizik motorunu kullanmıyoruz: telefonda hafif kalsın ve
// kedinin zıplama hissini tamamen biz kontrol edelim diye.
(function () {
  const KG = window.KG = window.KG || {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  KG.clamp = clamp;
  KG.angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

  function circleRect(x, z, r, b) {
    const qx = clamp(x, b.minX, b.maxX), qz = clamp(z, b.minZ, b.maxZ), dx = x - qx, dz = z - qz;
    return dx * dx + dz * dz < r * r;
  }
  function pointIn(x, z, b, m) { m = m || 0; return x >= b.minX - m && x <= b.maxX + m && z >= b.minZ - m && z <= b.maxZ + m; }

  function pushSeg(p, r, s) {
    const ex = s.bx - s.ax, ez = s.bz - s.az, L2 = ex * ex + ez * ez;
    const t = clamp(((p.x - s.ax) * ex + (p.z - s.az) * ez) / L2, 0, 1);
    const qx = s.ax + ex * t, qz = s.az + ez * t, dx = p.x - qx, dz = p.z - qz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) return false;
    const L = Math.sqrt(L2), nx = -ez / L, nz = ex / L; // odanın içine bakan normal
    if (t > 0 && t < 1 && dx * nx + dz * nz < 0) { p.x = qx + nx * r; p.z = qz + nz * r; }
    else if (d2 > 1e-10) { const d = Math.sqrt(d2); p.x = qx + dx / d * r; p.z = qz + dz / d * r; }
    else { p.x = qx + nx * r; p.z = qz + nz * r; }
    return true;
  }
  function segInter(ax, az, bx, bz, cx, cz, dx, dz) {
    const d1 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx);
    const d2 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
    const d3 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
    const d4 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
  }

  class World {
    constructor() { this.boxes = []; this.segs = []; }
    addBox(x0, y0, z0, x1, y1, z1, o) {
      o = o || {};
      const b = {
        minX: Math.min(x0, x1), maxX: Math.max(x0, x1), minY: Math.min(y0, y1), maxY: Math.max(y0, y1),
        minZ: Math.min(z0, z1), maxZ: Math.max(z0, z1), jump: o.jump !== false, name: o.name || ''
      };
      this.boxes.push(b); return b;
    }
    addSeg(ax, az, bx, bz) { this.segs.push({ ax, az, bx, bz }); }
    // Ayakların altındaki en yüksek yüzey (adım yüksekliği kadar yukarısı dahil)
    groundAt(x, z, r, feetY, step) {
      let g = 0;
      for (const b of this.boxes) {
        if (b.maxY > feetY + step + 1e-4 || b.maxY <= g) continue;
        if (circleRect(x, z, r, b)) g = b.maxY;
      }
      return g;
    }
    ceilingAt(x, z, r, headY) {
      let c = Infinity;
      for (const b of this.boxes) {
        if (b.minY < headY - 1e-3 || b.minY >= c) continue;
        if (circleRect(x, z, r, b)) c = b.minY;
      }
      return c;
    }
    // Daireyi kutulardan ve duvarlardan dışarı it
    pushOut(p, r, feetY, h, step) {
      let hit = false;
      for (let it = 0; it < 2; it++) {
        for (const b of this.boxes) {
          if (b.maxY <= feetY + step + 1e-4 || b.minY >= feetY + h) continue;
          const qx = clamp(p.x, b.minX, b.maxX), qz = clamp(p.z, b.minZ, b.maxZ);
          const dx = p.x - qx, dz = p.z - qz, d2 = dx * dx + dz * dz;
          if (d2 >= r * r) continue;
          hit = true;
          if (d2 > 1e-10) { const d = Math.sqrt(d2); p.x = qx + dx / d * r; p.z = qz + dz / d * r; }
          else {
            const l = p.x - b.minX, rr = b.maxX - p.x, n = p.z - b.minZ, f = b.maxZ - p.z, m = Math.min(l, rr, n, f);
            if (m === l) p.x = b.minX - r; else if (m === rr) p.x = b.maxX + r; else if (m === n) p.z = b.minZ - r; else p.z = b.maxZ + r;
          }
        }
        for (const s of this.segs) if (pushSeg(p, r, s)) hit = true;
      }
      return hit;
    }
    // (x,z) noktasında, top yüksekliğinden h kadar yukarısı boş mu?
    clearAt(x, z, r, top, h, self) {
      for (const b of this.boxes) {
        if (b === self || b.maxY <= top + 0.02 || b.minY >= top + h) continue;
        if (circleRect(x, z, r, b)) return false;
      }
      return true;
    }
    // (x,z) çevresinde r'den yakın duvar var mı?
    nearWall(x, z, r) {
      for (const s of this.segs) {
        const ex = s.bx - s.ax, ez = s.bz - s.az, l2 = ex * ex + ez * ez || 1;
        const t = clamp(((x - s.ax) * ex + (z - s.az) * ez) / l2, 0, 1);
        const qx = s.ax + ex * t - x, qz = s.az + ez * t - z;
        if (qx * qx + qz * qz < r * r) return true;
      }
      return false;
    }
    lineBlocked(ax, az, bx, bz) {
      for (const s of this.segs) if (segInter(ax, az, bx, bz, s.ax, s.az, s.bx, s.bz)) return true;
      return false;
    }
  }
  KG.World = World;

  // ---------- Zıplama yayı ----------
  KG.makeJump = function (x0, y0, z0, x1, y1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0);
    const peak = Math.max(y0, y1) + 0.14 + 0.07 * d;
    return { x0, y0, z0, x1, y1, z1, c: 2 * peak - (y0 + y1) / 2, T: 0.3 + 0.11 * d + 0.07 * Math.abs(y1 - y0), t: 0 };
  };
  KG.jumpArc = function (j, s) {
    const e = s * s * (3 - 2 * s) * 0.35 + s * 0.65; // hafif yumuşatma
    return {
      x: j.x0 + (j.x1 - j.x0) * e, z: j.z0 + (j.z1 - j.z0) * e,
      y: (1 - s) * (1 - s) * j.y0 + 2 * s * (1 - s) * j.c + s * s * j.y1
    };
  };
  function arcClear(world, j, target) {
    for (let i = 1; i <= 6; i++) {
      const p = KG.jumpArc(j, 0.08 + i * 0.12);
      for (const b of world.boxes) {
        if (b === target) continue;
        if (p.y < b.maxY - 0.01 && p.y + 0.15 > b.minY && pointIn(p.x, p.z, b, 0.06)) return false;
      }
    }
    return true;
  }

  // ---------- Akıllı zıplama: bakılan yöndeki en uygun yüzeyi bul ----------
  KG.findJumpTarget = function (world, x, y, z, dx, dz) {
    let best = null, bs = 1e9;
    for (const b of world.boxes) {
      if (!b.jump) continue;
      const top = b.maxY, dh = top - y;
      if (dh > 1.65 || dh < -1.9) continue;
      const sx = b.maxX - b.minX, sz = b.maxZ - b.minZ;
      if (sx < 0.16 || sz < 0.16) continue;
      if (Math.abs(dh) < 0.03 && pointIn(x, z, b, 0.02)) continue; // zaten üstündeyiz
      const mx = Math.min(0.13, sx * 0.35), mz = Math.min(0.13, sz * 0.35);
      const ix0 = b.minX + mx, ix1 = b.maxX - mx, iz0 = b.minZ + mz, iz1 = b.maxZ - mz;
      const cands = [[clamp(x + dx * 0.45, ix0, ix1), clamp(z + dz * 0.45, iz0, iz1)], [(ix0 + ix1) / 2, (iz0 + iz1) / 2]];
      if (sx > 0.6 || sz > 0.6) for (const f of [0.25, 0.75])
        cands.push([ix0 + (ix1 - ix0) * (sx > sz ? f : 0.5), iz0 + (iz1 - iz0) * (sx > sz ? 0.5 : f)]);
      for (const c of cands) {
        const vx = c[0] - x, vz = c[1] - z, d = Math.hypot(vx, vz);
        if (d < 0.22) continue;
        if (Math.abs(dh) < 0.13 && d < 0.6) continue; // yürüyerek gidilebilir
        if (d > (dh > 0 ? 2.0 - dh * 0.45 : 2.2)) continue;
        const cos = (vx * dx + vz * dz) / d;
        if (cos < 0.6) continue;
        const sc = d + (1 - cos) * 2.5 + (dh < -0.05 ? 0.35 : 0);
        if (sc >= bs) continue;
        if (!world.clearAt(c[0], c[1], 0.1, top, 0.3, b)) continue;
        if (world.lineBlocked(x, z, c[0], c[1])) continue;
        if (!arcClear(world, KG.makeJump(x, y, z, c[0], top, c[1]), b)) continue;
        bs = sc; best = { x: c[0], y: top, z: c[1], box: b };
      }
    }
    return best;
  };

  // ---------- Kedi kontrolcüsü ----------
  KG.CatController = class {
    constructor(world, x, z) {
      this.world = world; this.pos = new BABYLON.Vector3(x, 0, z);
      this.vx = 0; this.vz = 0; this.vy = 0; this.yaw = 0;
      this.r = 0.15; this.h = 0.3; this.step = 0.12;
      this.grounded = true; this.jump = null; this.target = null; this._tt = 0;
      this.idle = 0; this.speed = 0; this.swatT = 0; this.meowT = 0; this.drinkT = 0; this.land = 0;
      this.events = [];
    }
    update(dt, inp, camYaw) {
      const W = this.world, ev = this.events; ev.length = 0;
      const fx = Math.sin(camYaw), fz = Math.cos(camYaw);
      let mx = fz * inp.mx + fx * inp.my, mz = -fx * inp.mx + fz * inp.my; // kameraya göre
      let mag = Math.min(1, Math.hypot(inp.mx, inp.my));
      this.swatT = Math.max(0, this.swatT - dt); this.meowT = Math.max(0, this.meowT - dt);
      this.drinkT = Math.max(0, this.drinkT - dt); this.land = Math.max(0, this.land - dt * 4);
      const busy = this.drinkT > 0;
      if (busy) { mx = mz = 0; mag = 0; }
      if (inp.meow) { this.meowT = 0.8; ev.push('meow'); this.idle = 0; }

      if (this.jump) {
        const j = this.jump; j.t += dt;
        const s = Math.min(1, j.t / j.T), p = KG.jumpArc(j, s);
        this.pos.set(p.x, p.y, p.z);
        this.jumpS = s;
        if (s >= 1) {
          this.jump = null; this.grounded = true; this.vy = 0; this.land = 0.8;
          this.vx = (j.x1 - j.x0) / j.T * 0.2; this.vz = (j.z1 - j.z0) / j.T * 0.2;
          ev.push('land');
        }
        this.speed = 0; this.idle = 0;
        return;
      }

      if (inp.swat && this.grounded && !busy) { this.swatT = 0.35; ev.push('swat'); this.idle = 0; }

      const hasDir = mag > 0.15;
      const dX = hasDir ? mx / mag : Math.sin(this.yaw), dZ = hasDir ? mz / mag : Math.cos(this.yaw);
      this._tt -= dt;
      if (!this.grounded) this.target = null;
      else if (this._tt <= 0) { this._tt = 0.08; this.target = KG.findJumpTarget(W, this.pos.x, this.pos.y, this.pos.z, dX, dZ); }

      if (inp.jump && this.grounded && !busy) {
        this.idle = 0;
        if (this.target) {
          const t = this.target;
          this.jump = KG.makeJump(this.pos.x, this.pos.y, this.pos.z, t.x, t.y, t.z);
          this.yaw = Math.atan2(t.x - this.pos.x, t.z - this.pos.z);
          this.grounded = false; this.target = null; this.jumpS = 0;
          ev.push('jump');
          return;
        }
        this.vy = 3.4; this.grounded = false; ev.push('hop');
      }

      const maxSp = inp.run ? 3.1 : 1.45;
      const k = Math.min(1, (this.grounded ? 14 : 4) * dt);
      this.vx += (mx * maxSp - this.vx) * k; this.vz += (mz * maxSp - this.vz) * k;
      if (this.swatT > 0 || busy) { this.vx *= 0.8; this.vz *= 0.8; }
      const sp = Math.hypot(this.vx, this.vz); this.speed = sp;
      if (sp > 0.08) this.yaw += KG.angDiff(Math.atan2(this.vx, this.vz), this.yaw) * Math.min(1, dt * 10);

      const p = { x: this.pos.x + this.vx * dt, z: this.pos.z + this.vz * dt };
      W.pushOut(p, this.r, this.pos.y, this.h, this.step);
      this.pos.x = p.x; this.pos.z = p.z;

      this.vy -= 22 * dt;
      let ny = this.pos.y + this.vy * dt;
      if (this.vy > 0) {
        const c = W.ceilingAt(this.pos.x, this.pos.z, this.r * 0.8, this.pos.y + this.h);
        if (ny + this.h > c) { ny = c - this.h; this.vy = 0; }
      }
      const g = W.groundAt(this.pos.x, this.pos.z, this.r * 0.55, this.pos.y, this.step);
      if (ny <= g) {
        if (!this.grounded && this.vy < -2.5) { this.land = Math.min(1, -this.vy / 6); ev.push('land'); }
        ny = g; this.vy = 0; this.grounded = true;
      } else this.grounded = false;
      this.pos.y = ny;

      if (sp < 0.05 && this.grounded && this.swatT <= 0 && this.meowT <= 0 && !busy) this.idle += dt; else this.idle = 0;

      // Güvenlik: bir şekilde dünyanın dışına düşerse başa al
      if (!isFinite(this.pos.x) || this.pos.y < -1) { this.pos.set(0.45, 0, -1.3); this.vx = this.vz = this.vy = 0; }
    }
    startDrink() { this.drinkT = 2.2; this.idle = 0; }
  };

  // ---------- Devrilebilen eşyalar ----------
  KG.updatePushables = function (world, list, dt, onLand) {
    for (const p of list) {
      if (p.pullT > 0) p.pullT -= dt;
      if (p.sleep) continue;
      const n = p.node.position, bottom = n.y - p.half;
      p.vy -= 20 * dt;
      const q = { x: n.x + p.vx * dt, z: n.z + p.vz * dt };
      // Hızlı eşya ince duvarı tek karede geçmesin (önceden duvarın arkasına, daire dışına düşebiliyordu)
      if (world.lineBlocked(n.x, n.z, q.x, q.z)) { q.x = n.x; q.z = n.z; p.vx *= -0.2; p.vz *= -0.2; }
      world.pushOut(q, p.r, bottom, p.half * 2, 0.02);
      if (world.lineBlocked(n.x, n.z, q.x, q.z)) { q.x = n.x; q.z = n.z; }
      let ny = bottom + p.vy * dt;
      const g = world.groundAt(q.x, q.z, p.r * 0.4, bottom, 0.02);
      if (ny <= g) {
        if (!p.grounded) {
          const fall = p.fallTop - g;
          if (p.knocked || fall > 0.12) {
            if (p.kind === 'cyl' && p.upright) { p.upright = false; p.half = p.lieHalf; p.node.rotation.set(0, Math.random() * Math.PI * 2, Math.PI / 2); }
            else { p.node.rotation.x = 0; p.node.rotation.z = p.kind === 'cyl' ? Math.PI / 2 : 0; }
          }
          onLand(p, fall, g);
          p.knocked = false;
        }
        ny = g; p.vy = 0; p.grounded = true;
        const f = Math.exp(-4.5 * dt); p.vx *= f; p.vz *= f;
        if (Math.hypot(p.vx, p.vz) < 0.03) { p.vx = p.vz = 0; p.sleep = true; }
      } else {
        if (p.grounded) { p.fallTop = bottom; p.grounded = false; }
        p.node.rotation.x += p.spin * dt;
      }
      n.set(q.x, ny + p.half, q.z);
    }
  };

  // Kedi yürürken eşyaya çarparsa iter
  KG.catPush = function (cat, list) {
    for (const p of list) {
      const n = p.node.position, pb = n.y - p.half, pt = n.y + p.half;
      if (pb > cat.pos.y + cat.h - 0.02 || pt < cat.pos.y + 0.03) continue;
      const dx = n.x - cat.pos.x, dz = n.z - cat.pos.z, d = Math.hypot(dx, dz), min = cat.r * 0.85 + p.r;
      if (d < min && d > 1e-4) {
        const nx = dx / d, nz = dz / d;
        n.x = cat.pos.x + nx * min; n.z = cat.pos.z + nz * min;
        if (p.pullT > 0) { p.vx = p.vz = 0; continue; } // patiyle çekilen eşyayı geri itme, önünde dursun
        const sp = Math.max(0.5, cat.vx * nx + cat.vz * nz);
        p.vx = nx * sp * 1.1; p.vz = nz * sp * 1.1; p.sleep = false;
      }
    }
  };

  // Pati: önündeki en yakın eşyaya vur
  KG.catSwat = function (cat, list, world) {
    const fx = Math.sin(cat.yaw), fz = Math.cos(cat.yaw);
    let best = null, bd = 1e9;
    for (const p of list) {
      const n = p.node.position, dx = n.x - cat.pos.x, dz = n.z - cat.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.5 + p.r) continue;
      const dy = (n.y - p.half) - cat.pos.y;
      if (dy < -0.15 || dy > 0.45) continue;
      if ((dx * fx + dz * fz) / Math.max(d, 1e-3) < 0.35) continue;
      if (d < bd) { bd = d; best = p; }
    }
    if (!best) return null;
    const n = best.node.position;
    const d = Math.hypot(n.x - cat.pos.x, n.z - cat.pos.z) || 1;
    const ox = (n.x - cat.pos.x) / d, oz = (n.z - cat.pos.z) / d; // kediden eşyaya
    // Eşya çoğunlukla kedinin baktığı yöne gider: oyuncu nişan alabilsin
    let ax = ox * 0.3 + fx * 0.7, az = oz * 0.3 + fz * 0.7; const L = Math.hypot(ax, az) || 1; ax /= L; az /= L;
    // O yön duvar/eşyaya çarpıyorsa yakın açıları dene. Hepsi kapalıysa (ör. kahve makinesinin
    // arkasına sıkışmış) kedi eşyayı patisiyle kendine doğru çeker; yoksa eşya oyunda kilitlenir.
    const bottom = n.y - best.half, h = best.half * 2;
    const pathFree = (dx, dz) => {
      for (let k = 1; k <= 4; k++) {
        const x = n.x + dx * 0.08 * k, z = n.z + dz * 0.08 * k;
        if (world.lineBlocked(n.x, n.z, x, z)) return false;
        // biraz küçük yarıçap: dibe dayanmış eşya, dokunduğu yüzeyi "engel" saymasın
        if (!world.clearAt(x, z, best.r * 0.7, bottom, h) || world.nearWall(x, z, best.r * 0.7)) return false;
      }
      return true;
    };
    const rot = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
    let dir = null, pull = false;
    for (const a of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5]) {
      const [dx, dz] = rot(ax, az, a);
      if (pathFree(dx, dz)) { dir = [dx, dz]; break; }
    }
    if (!dir) { // kendine çek: kediye doğru ya da yana kayarak açığa çıkar
      pull = true;
      for (const a of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.0, -2.0]) {
        const [dx, dz] = rot(-ox, -oz, a);
        if (pathFree(dx, dz)) { dir = [dx, dz]; break; }
      }
      if (!dir) dir = [-ox, -oz];
    }
    const sp = pull ? 1.3 : 3.0;
    best.vx = dir[0] * sp; best.vz = dir[1] * sp; best.vy = pull ? 0.4 : 1.2; best.pulled = pull;
    best.pullT = pull ? 0.8 : 0;
    best.spin = (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 5);
    best.sleep = false; best.knocked = true;
    if (best.grounded) { best.fallTop = n.y - best.half; best.grounded = false; }
    return best;
  };
})();
