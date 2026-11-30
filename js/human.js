// Başak: Sele'nin "annesi". Kanepenin sol koluna yaslanmış, bacakları uzatılmış, elinde roze şarap,
// TV izliyor. Stilize (gerçekçi değil) basit şekillerden yapılır. Sele yaklaşınca başını ona çevirir,
// patiyle dokununca onu sever (sol el okşar). Bacakları (kucağı) zıplanabilir bir yüzey.
(function () {
  const KG = window.KG = window.KG || {};
  const V = (x, y, z) => new BABYLON.Vector3(x, y, z);

  KG.createBasak = function (scene, world) {
    function mat(n, hex, o) {
      o = o || {};
      const m = new BABYLON.StandardMaterial(n, scene);
      m.diffuseColor = BABYLON.Color3.FromHexString(hex);
      const s = o.spec != null ? o.spec : 0.05;
      m.specularColor = new BABYLON.Color3(s, s, s); m.specularPower = o.power || 32;
      if (o.alpha != null) m.alpha = o.alpha;
      if (o.emissive) m.emissiveColor = BABYLON.Color3.FromHexString(o.emissive);
      return m;
    }
    const M = {
      skin: mat('h_skin', '#f2d2bc', { spec: 0.12 }),
      tank: mat('h_tank', '#f7a48a'),
      shorts: mat('h_shorts', '#2a2a2e'),
      hair: mat('h_hair', '#2a1c16', { spec: 0.2, power: 24 }),
      lips: mat('h_lips', '#c98282', { spec: 0.25 }),
      white: mat('h_eyeW', '#f2eee8'),
      iris: mat('h_iris', '#3b2a20', { spec: 0.6, power: 96 }),
      frame: mat('h_frame', '#e6d39c', { spec: 0.6, power: 64 }),
      lens: mat('h_lens', '#dfeaf0', { alpha: 0.12, spec: 0.9, power: 128 }),
      gold: mat('h_gold', '#d8b45a', { spec: 0.8, power: 64 }),
      glass: mat('h_glass', '#e4eef2', { alpha: 0.3, spec: 0.9, power: 128 }),
      wine: mat('h_wine', '#e9a27c', { alpha: 0.75, spec: 0.5 }),
    };
    const meshes = [];
    const add = m => { m.isPickable = false; meshes.push(m); return m; };
    const node = (n, parent, pos) => { const t = new BABYLON.TransformNode(n, scene); if (parent) t.parent = parent; t.position.copyFrom(pos); return t; };
    function ell(parent, pos, sc, mt, rotZ) {
      const m = add(BABYLON.MeshBuilder.CreateSphere('h', { diameter: 1, segments: 14 }, scene));
      if (parent) m.parent = parent; m.position.copyFrom(pos); m.scaling.copyFrom(sc); m.material = mt;
      if (rotZ) m.rotation.z = rotZ;
      return m;
    }
    // a -> b arasında kapsül (koordinatlar parent'ın yerel uzayında; parent döndürülmemiş olmalı)
    const UP = V(0, 1, 0);
    function limb(parent, a, b, r, mt) {
      const d = b.subtract(a), L = d.length();
      const m = add(BABYLON.MeshBuilder.CreateCapsule('h', { radius: r, height: L + 2 * r, tessellation: 12, subdivisions: 1 }, scene));
      if (parent) m.parent = parent;
      m.position.copyFrom(a.add(b).scale(0.5));
      m.rotationQuaternion = new BABYLON.Quaternion();
      BABYLON.Quaternion.FromUnitVectorsToRef(UP, d.normalize(), m.rotationQuaternion);
      m.material = mt;
      return m;
    }

    // Gövde ekseni: kalçadan sırta, kanepenin sol koluna doğru 55° geriye yatık
    const th = 0.96, S = V(-Math.sin(th), Math.cos(th), 0), F = V(Math.cos(th), Math.sin(th), 0);
    const Hp = V(0.22, 0.58, 1.42);
    const pt = (s, f, z) => Hp.add(S.scale(s)).add(F.scale(f)).add(V(0, 0, z || 0));

    const torso = [];
    torso.push(ell(null, pt(0, 0), V(0.21, 0.22, 0.35), M.shorts, th));          // kalça (şort)
    torso.push(ell(null, pt(0.2, 0), V(0.19, 0.3, 0.31), M.tank, th));           // karın (atlet)
    torso.push(ell(null, pt(0.33, 0.025), V(0.19, 0.2, 0.32), M.tank, th));      // göğüs
    ell(null, pt(0.45, 0.01), V(0.1, 0.08, 0.34), M.skin, th);                    // omuzlar
    for (const z of [-0.1, 0.1]) ell(null, pt(0.44, 0.02, z), V(0.06, 0.03, 0.025), M.tank, th); // askılar
    const N0 = pt(0.47, 0.02);
    const headC = V(-0.17, 1.03, 1.42);
    limb(null, N0, headC.add(V(0, -0.08, 0)), 0.045, M.skin);                     // boyun
    const neck = add(BABYLON.MeshBuilder.CreateTorus('h', { diameter: 0.11, thickness: 0.004, tessellation: 24 }, scene));
    neck.position.copyFrom(N0.add(F.scale(0.01))); neck.rotation.z = th * 0.7; neck.material = M.gold;
    ell(null, N0.add(F.scale(0.07)).add(S.scale(-0.05)), V(0.014, 0.014, 0.006), M.gold); // yıldız kolye ucu

    // Kafa: yerel ileri +z. Kısa koyu kâkül/küt saç, açık altın çerçeveli gözlük.
    const head = node('basakHead', null, headC);
    ell(head, V(0, 0, 0), V(0.15, 0.19, 0.17), M.skin);
    ell(head, V(0, -0.06, 0.025), V(0.12, 0.1, 0.12), M.skin);
    ell(head, V(0, -0.012, 0.083), V(0.024, 0.04, 0.028), M.skin);
    ell(head, V(0, -0.058, 0.074), V(0.042, 0.014, 0.018), M.lips);
    for (const s of [-1, 1]) {
      ell(head, V(0.033 * s, 0.012, 0.07), V(0.026, 0.013, 0.01), M.white);
      ell(head, V(0.033 * s, 0.012, 0.0745), V(0.012, 0.012, 0.006), M.iris);
      ell(head, V(0.034 * s, 0.04, 0.074), V(0.035, 0.007, 0.008), M.hair, -0.1 * s);
      const ring = add(BABYLON.MeshBuilder.CreateTorus('h', { diameter: 0.052, thickness: 0.0055, tessellation: 24 }, scene));
      ring.parent = head; ring.position.set(0.034 * s, 0.012, 0.087); ring.rotation.x = Math.PI / 2; ring.material = M.frame;
      const lens = add(BABYLON.MeshBuilder.CreateDisc('h', { radius: 0.025, tessellation: 20 }, scene));
      lens.parent = head; lens.position.set(0.034 * s, 0.012, 0.087); lens.rotation.y = Math.PI; lens.material = M.lens;
      const temple = add(BABYLON.MeshBuilder.CreateBox('h', { width: 0.004, height: 0.005, depth: 0.09 }, scene));
      temple.parent = head; temple.position.set(0.068 * s, 0.016, 0.042); temple.material = M.frame;
      ell(head, V(0.068 * s, -0.035, -0.01), V(0.055, 0.16, 0.15), M.hair);   // yan saçlar (küt)
    }
    ell(head, V(0, 0.016, 0.088), V(0.02, 0.005, 0.005), M.frame);              // gözlük köprüsü
    ell(head, V(0, 0.03, -0.012), V(0.168, 0.2, 0.19), M.hair);                 // saç
    ell(head, V(0, -0.02, -0.05), V(0.15, 0.17, 0.12), M.hair);
    ell(head, V(-0.015, 0.072, 0.055), V(0.16, 0.055, 0.07), M.hair, 0.35);      // yana taranmış kâkül

    // Sağ kol (önde): elinde roze şarap kadehi
    const RS = pt(0.42, 0, -0.17), rArm = node('basakRArm', null, RS);
    const RE = V(0.02, 0.63, 1.16).subtract(RS), RH = V(0.12, 0.84, 1.1).subtract(RS);
    limb(rArm, V(0, 0, 0), RE, 0.038, M.skin); limb(rArm, RE, RH, 0.032, M.skin);
    ell(rArm, RH, V(0.05, 0.06, 0.04), M.skin);
    limb(rArm, RH.add(V(0, -0.04, 0)), RH.add(V(0, 0.07, 0)), 0.004, M.glass);
    ell(rArm, RH.add(V(0, 0.115, 0)), V(0.09, 0.1, 0.09), M.glass);
    ell(rArm, RH.add(V(0, 0.09, 0)), V(0.075, 0.035, 0.075), M.wine);
    // Sol kol (arkada): eli kucağında; Sele'yi severken okşar
    const LS = pt(0.42, 0, 0.17), lArm = node('basakLArm', null, LS);
    const LE = V(0.05, 0.62, 1.62).subtract(LS), LH = V(0.3, 0.64, 1.55).subtract(LS);
    limb(lArm, V(0, 0, 0), LE, 0.038, M.skin); limb(lArm, LE, LH, 0.032, M.skin);
    ell(lArm, LH, V(0.08, 0.035, 0.05), M.skin);

    // Bacaklar: kanepe boyunca uzatılmış, dizler hafif kalkık
    [[1.34, 0.585, 1.35, 1.33], [1.5, 0.575, 1.49, 1.47]].forEach(([hz, ky, kz, az]) => {
      const hip = V(0.24, 0.55, hz), knee = V(0.64, ky, kz), ank = V(1.03, 0.52, az);
      limb(null, hip, knee, 0.07, M.skin);
      limb(null, hip, hip.add(knee.subtract(hip).scale(0.3)), 0.076, M.shorts);
      limb(null, knee, ank, 0.048, M.skin);
      ell(null, ank.add(V(0.05, 0.01, 0)), V(0.1, 0.055, 0.065), M.skin);
    });

    // Çarpışma: gövde (üstüne zıplanmaz) + kucak/bacaklar (zıplanabilir)
    world.addBox(-0.24, 0.46, 1.2, 0.32, 0.95, 1.66, { jump: false, name: 'basak' });
    world.addBox(0.32, 0.46, 1.26, 1.12, 0.6, 1.58, { jump: true, name: 'basakLap' });

    // Hareketsiz parçaları (gövde, bacaklar, boyun) malzemeye göre birleştir: ~70 yerine birkaç çizim çağrısı
    const groups = new Map();
    meshes.filter(m => !m.parent).forEach(m => { const k = m.material.name; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); });
    const merged = [];
    groups.forEach(list => {
      const mm = list.length > 1 ? BABYLON.Mesh.MergeMeshes(list, true, true) : list[0];
      mm.isPickable = false; merged.push(mm);
    });
    for (let i = meshes.length - 1; i >= 0; i--) if (!meshes[i].parent) meshes.splice(i, 1);
    meshes.push(...merged);

    const lap = { x0: 0.32, x1: 1.12, z0: 1.26, z1: 1.58, y: 0.6 };
    const tv = V(3.1, 1.0, -0.2);
    let yaw = 0, pitch = 0, t = 0, petT = 0;
    const bodyYaw = Math.PI / 2; // gövdenin baktığı yön: +x (TV)
    function update(dt, cat) {
      t += dt;
      // Sele 3 m'den yakınsa ona bakar, değilse TV'ye
      const cp = V(cat.pos.x, cat.pos.y + 0.15, cat.pos.z);
      const near = BABYLON.Vector3.Distance(cp, headC) < 3.2;
      const tgt = near ? cp : tv, d = tgt.subtract(headC);
      let wy = Math.atan2(d.x, d.z), wp = -Math.atan2(d.y, Math.hypot(d.x, d.z));
      wy = bodyYaw + KG.clamp(KG.angDiff(wy, bodyYaw), -1.3, 1.3);
      yaw += KG.angDiff(wy, yaw) * Math.min(1, dt * 3);
      pitch += (KG.clamp(wp, -0.5, 0.6) - pitch) * Math.min(1, dt * 3);
      head.rotation.set(pitch, yaw, 0.22);
      // Okşama
      if (petT > 0) petT -= dt;
      const pw = petT > 0 ? 1 : 0;
      lArm.rotation.z = pw * (0.1 + Math.sin(t * 7) * 0.12);
      rArm.rotation.z = Math.sin(t * 0.5) * 0.03; // kadeh hafifçe sallanır
    }
    return {
      meshes, update, lap, center: V(0.45, 0.6, 1.42),
      pet(sec) { petT = Math.max(petT, sec || 2.2); },
    };
  };
})();
