// Başak: Sele'nin "annesi" (kullanıcının isteğiyle oyunda). Kanepede sol kola ve yastığa yaslanmış,
// bacakları uzatılmış, sağ elinde roze şarap, TV izliyor. Stilize ama pürüzsüz model (meshkit):
// tek parça gövde (atlet ve şort dokuyla boyanır), kol ve bacaklar, yontulmuş kafa, küt saç, gözlük.
// Sele yaklaşınca başını ona çevirir, göz kırpar, patiyle dokununca sol eliyle onu sever.
// Gerçek bir kişi: fotoğraf gerçekliğine yaklaştırma; görünüş değişikliklerini kullanıcıya sor.
(function () {
  const KG = window.KG = window.KG || {};
  const V = (x, y, z) => new BABYLON.Vector3(x, y, z);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  KG.createBasak = function (scene, world) {
    const D = KG.draw, C3 = BABYLON.Color3;
    // ---------- Malzemeler ----------
    function skinMat(name, tex) {
      const m = new BABYLON.StandardMaterial(name, scene);
      if (tex) m.diffuseTexture = tex; else m.diffuseColor = C3.FromHexString('#f6d9c8');
      m.specularColor = new C3(0.16, 0.14, 0.13); m.specularPower = 24;
      // Ten sıcak ve yumuşak görünsün: hafif iç ışıma + kenarlarda pembemsi parıltı
      m.emissiveColor = new C3(0.15, 0.1, 0.085);
      m.emissiveFresnelParameters = new BABYLON.FresnelParameters();
      m.emissiveFresnelParameters.leftColor = new C3(0.2, 0.09, 0.07); m.emissiveFresnelParameters.rightColor = C3.Black();
      m.emissiveFresnelParameters.power = 2.2;
      return m;
    }
    function mat(n, hex, o) {
      o = o || {};
      const m = new BABYLON.StandardMaterial(n, scene);
      m.diffuseColor = C3.FromHexString(hex);
      const s = o.spec != null ? o.spec : 0.05;
      m.specularColor = new C3(s, s, s); m.specularPower = o.power || 32;
      if (o.alpha != null) m.alpha = o.alpha;
      if (o.emissive) m.emissiveColor = C3.FromHexString(o.emissive);
      if (o.tex) m.diffuseTexture = o.tex;
      if (o.twoSided) m.backFaceCulling = false;
      return m;
    }
    const hairN = KG.normalTex(scene, 't_hairN', 256, 256, D.furStrands, 1.8);
    hairN.uScale = 4; hairN.vScale = 2; hairN.level = 0.7;
    const M = {
      skin: skinMat('h_skin'),
      torso: skinMat('h_torso', KG.canvasTex(scene, 't_basakTorso', 512, 512, D.basakTorso)),
      face: skinMat('h_face', KG.canvasTex(scene, 't_basakFace', 1024, 512, D.basakFace)),
      shorts: mat('h_shorts', '#232327'),
      hair: mat('h_hair', '#ffffff', { tex: KG.canvasTex(scene, 't_hair', 256, 256, D.hairDark), spec: 0.3, power: 28 }),
      eye: mat('h_eye', '#ffffff', { tex: KG.canvasTex(scene, 't_humanEye', 128, 128, D.humanEye), spec: 0.8, power: 200, emissive: '#2a2624' }),
      lash: mat('h_lash', '#1a100c'),
      frame: mat('h_frame', '#f0e4c6', { spec: 0.7, power: 64, alpha: 0.85, emissive: '#3a3424' }),
      lens: mat('h_lens', '#dfeaf0', { alpha: 0.1, spec: 0.9, power: 128, twoSided: true }),
      gold: mat('h_gold', '#d8b45a', { spec: 0.8, power: 64 }),
      glass: mat('h_glass', '#e4eef2', { alpha: 0.28, spec: 0.9, power: 128, twoSided: true }),
      wine: mat('h_wine', '#eda380', { alpha: 0.8, spec: 0.5, emissive: '#3a2014' }),
      pillow: mat('h_pillow', '#ffffff', { tex: KG.canvasTex(scene, 't_weave', 128, 128, D.weave) }),
    };
    M.hair.bumpTexture = hairN;
    M.pillow.diffuseTexture.uScale = 3; M.pillow.diffuseTexture.vScale = 3;

    const meshes = [];
    const build = (fn, name, material, parent) => {
      const k = new KG.MeshKit(); fn(k);
      const m = k.build(name, scene, { material });
      if (parent) m.parent = parent;
      meshes.push(m); return m;
    };
    const node = (name, parent, p) => { const n = new BABYLON.TransformNode(name, scene); if (parent) n.parent = parent; n.position.set(p[0], p[1], p[2]); return n; };

    // ---------- Gövde ----------
    // Kalça Pv'de; omurga S yönünde (dikeyden ~53° geriye yatık), F göğsün baktığı yön.
    const Pv = [0.33, 0.575, 1.42], Sx = -0.8, Sy = 0.6, Fx = 0.6, Fy = 0.8;
    const T = (s, f, z) => [Pv[0] + Sx * s + Fx * (f || 0), Pv[1] + Sy * s + Fy * (f || 0), Pv[2] + (z || 0)];
    const S0 = -0.07, S1 = 0.62, tv = s => (s - S0) / (S1 - S0);
    const nb = T(0.52);
    // [omurga boyunca s, yarı genişlik, ön yarıçap, arka yarıçap]
    const tr = [[-0.07, 0.09, 0.05, 0.05], [-0.02, 0.165, 0.09, 0.095], [0.05, 0.175, 0.1, 0.1], [0.13, 0.155, 0.095, 0.09], [0.21, 0.135, 0.088, 0.082],
      [0.29, 0.145, 0.1, 0.085], [0.355, 0.15, 0.122, 0.088], [0.41, 0.155, 0.1, 0.086], [0.455, 0.16, 0.078, 0.08], [0.49, 0.1, 0.06, 0.065], [0.52, 0.056, 0.05, 0.052]]
      .map(r => ({ p: T(r[0]), rx: r[1], ryT: r[2], ryB: r[3], v: tv(r[0]) }));
    tr.push({ p: [nb[0] - 0.012, nb[1] + 0.05, nb[2]], rx: 0.047, ry: 0.047, v: tv(0.57) });
    tr.push({ p: [nb[0] - 0.03, nb[1] + 0.105, nb[2]], rx: 0.045, ry: 0.045, v: 1 });
    build(k => k.loft(tr, { seg: 28, sub: 3, side: [0, 0, 1], u0: 0.5, u1: 1.5 }), 'basakTorso', M.torso);

    // Bacaklar: kanepe boyunca uzanmış, bilekler üst üste; ayak parmakları yukarı bakıyor
    const hipX = Pv[0] + 0.03;
    const legs = [
      { hip: [hipX, 0.575, 1.335], knee: [hipX + 0.42, 0.57, 1.34], ank: [hipX + 0.82, 0.556, 1.415], toe: [0.2, 0.95, 0.24] },
      { hip: [hipX, 0.575, 1.505], knee: [hipX + 0.43, 0.552, 1.5], ank: [hipX + 0.83, 0.496, 1.4], toe: [0.26, 0.94, -0.22] },
    ];
    for (const L of legs) {
      const th = [[-0.12, 0.06], [0, 0.088], [0.3, 0.086], [0.6, 0.076], [0.88, 0.062]];
      const rings = th.map(e => ({ p: mix(L.hip, L.knee, e[0]), rx: e[1], ry: e[1] * 0.92 }));
      rings.push({ p: L.knee, rx: 0.056, ry: 0.054 });
      [[0.14, 0.053], [0.34, 0.058], [0.6, 0.05], [0.85, 0.038], [1, 0.034]].forEach(e => rings.push({ p: mix(L.knee, L.ank, e[0]), rx: e[1], ry: e[1] }));
      build(k => k.loft(rings, { seg: 16, sub: 3, side: [0, 0, 1] }), 'basakLeg', M.skin);
      build(k => k.loft([[-0.14, 0.06], [0, 0.093], [0.16, 0.092], [0.27, 0.09]].map(e => ({ p: mix(L.hip, L.knee, e[0]), rx: e[1], ry: e[1] * 0.93 })), { seg: 16, sub: 2, side: [0, 0, 1], capEnd: false }), 'basakShortLeg', M.shorts);
      const f = nrm(L.toe), at = d => add(L.ank, [f[0] * d, f[1] * d, f[2] * d]);
      build(k => k.loft([{ p: at(-0.04), rx: 0.026, ry: 0.028 }, { p: at(0), rx: 0.032, ry: 0.036 }, { p: at(0.055), rx: 0.035, ry: 0.03 },
        { p: at(0.115), rx: 0.042, ry: 0.022 }, { p: at(0.165), rx: 0.04, ry: 0.016 }, { p: at(0.195), rx: 0.022, ry: 0.01 }], { seg: 12, sub: 2, side: [0, 0, 1] }), 'basakFoot', M.skin);
    }

    // Sırtını dayadığı yastık
    const pc = T(0.33, -0.175);
    build(k => k.blob(d => [pc[0] + Sx * d.y * 0.27 + Fx * d.z * 0.09, pc[1] + Sy * d.y * 0.27 + Fy * d.z * 0.09, pc[2] + d.x * 0.29], { seg: 16, rows: 10 }), 'basakPillow', M.pillow);

    // Kolye
    const chain = BABYLON.MeshBuilder.CreateTorus('basakChain', { diameter: 0.125, thickness: 0.003, tessellation: 28 }, scene);
    const cp = T(0.485, 0.012); chain.position.set(cp[0], cp[1], cp[2]); chain.rotation.z = 0.927 + 0.35; chain.material = M.gold; chain.isPickable = false; meshes.push(chain);
    const sp = T(0.425, 0.1);
    build(k => k.blob(d => [sp[0] + d.x * 0.004, sp[1] + d.y * 0.008, sp[2] + d.z * 0.008], { seg: 8, rows: 6 }), 'basakStar', M.gold);

    // ---------- Kollar ----------
    const armRings = (a, b, list) => list.map(e => ({ p: mix(a, b, e[0]), rx: e[1], ry: e[1] }));
    const UP = [[-0.1, 0.038], [0, 0.052], [0.3, 0.046], [0.7, 0.04], [1, 0.036]], FORE = [[0, 0.036], [0.2, 0.038], [0.6, 0.031], [1, 0.025]];
    // El: yerel +z parmak yönü, +y elin sırtı. curl: parmakların kıvrımı.
    function hand(k, curl, sgn) {
      k.blob(d => [d.x * 0.04, d.y * 0.014, 0.045 + d.z * 0.05], { seg: 12, rows: 8 });
      const fx = [-0.027, -0.009, 0.009, 0.027], fl = [0.058, 0.07, 0.074, 0.064];
      for (let i = 0; i < 4; i++) {
        const L = fl[i] / 3, x = fx[i] * sgn; let y = 0, z = 0.088, a = curl * 0.6;
        const rings = [{ p: [x, 0, z - 0.012], rx: 0.0085, ry: 0.0085 }];
        for (let j = 0; j < 3; j++) { y -= Math.sin(a) * L; z += Math.cos(a) * L; rings.push({ p: [x, y, z], rx: 0.008 - j * 0.0008, ry: 0.008 - j * 0.0008 }); a += curl; }
        k.loft(rings, { seg: 8, sub: 2 });
      }
      const tx = 0.036 * sgn;
      k.loft([{ p: [tx * 0.8, -0.004, 0.03], rx: 0.011, ry: 0.011 }, { p: [tx * 1.35, -0.01 - curl * 0.012, 0.062], rx: 0.0095, ry: 0.0095 },
        { p: [tx * (1.5 - curl * 0.5), -0.016 - curl * 0.03, 0.092], rx: 0.008, ry: 0.008 }], { seg: 8, sub: 2 });
    }
    // Ön kol + el tek parça olur ve dirsek düğümüne bağlanır (sevme hareketi dirsekten)
    function forearm(name, E, W, fdir, dorsal, curl, sgn) {
      const el = node(name, null, E);
      const fa = build(k => k.loft(armRings(E, W, FORE), { seg: 12, sub: 2 }), name + 'Fore', M.skin);
      const hm = build(k => hand(k, curl, sgn), name + 'Hand', M.skin);
      const z = V(fdir[0], fdir[1], fdir[2]).normalize();
      let y = V(dorsal[0], dorsal[1], dorsal[2]); y = y.subtract(z.scale(BABYLON.Vector3.Dot(y, z))).normalize();
      hm.rotationQuaternion = BABYLON.Quaternion.RotationQuaternionFromAxis(BABYLON.Vector3.Cross(y, z), y, z);
      hm.position.set(W[0], W[1], W[2]);
      meshes.splice(meshes.indexOf(fa), 1); meshes.splice(meshes.indexOf(hm), 1);
      const m = BABYLON.Mesh.MergeMeshes([fa, hm], true, true);
      m.material = M.skin; m.isPickable = false; m.setParent(el); meshes.push(m);
      return el;
    }
    const Rs = T(0.445, 0, -0.168), Ls = T(0.445, 0, 0.168);
    const Re = add(Rs, [0.06, -0.26, -0.05]), Rw = add(Re, [0.183, 0.146, -0.061]);
    const Le = add(Ls, [0.153, -0.229, 0.031]), Lw = [Pv[0] + 0.05, 0.69, 1.5];
    build(k => k.loft(armRings(Rs, Re, UP), { seg: 14, sub: 2 }), 'basakArmR', M.skin);
    build(k => k.loft(armRings(Ls, Le, UP), { seg: 14, sub: 2 }), 'basakArmL', M.skin);
    const rf = nrm([0.85, 0.35, -0.25]);
    const rEl = forearm('basakRE', Re, Rw, rf, [0, -0.5, -0.86], 1.0, 1);
    const lEl = forearm('basakLE', Le, Lw, [0.95, -0.05, -0.3], [0, 1, 0], 0.28, -1);

    // Şarap kadehi (roze): sağ elin içinde, dik durur
    const gp = [Rw[0] + rf[0] * 0.055, Rw[1] + rf[1] * 0.055 - 0.05, Rw[2] + rf[2] * 0.055 + 0.02];
    const lathe = (name, pts, material) => {
      const m = BABYLON.MeshBuilder.CreateLathe(name, { shape: pts.map(p => V(p[0], p[1], 0)), tessellation: 22, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
      m.position.set(gp[0], gp[1], gp[2]); m.material = material; m.isPickable = false; m.setParent(rEl); meshes.push(m); return m;
    };
    lathe('basakGlass', [[0.034, 0], [0.033, 0.003], [0.006, 0.008], [0.004, 0.02], [0.004, 0.085], [0.012, 0.095], [0.036, 0.12], [0.044, 0.155], [0.041, 0.19], [0.034, 0.215]], M.glass);
    lathe('basakWine', [[0, 0.097], [0.011, 0.097], [0.034, 0.12], [0.04, 0.138], [0, 0.138]], M.wine);

    // ---------- Kafa (boyun üstündeki düğümde; yerel +z yüzün baktığı yön) ----------
    const Np = [nb[0] - 0.03, nb[1] + 0.095, nb[2]];
    const head = node('basakHead', null, Np);
    head.scaling.setAll(1.06);
    const HC = [0, 0.082, 0.012], HA = 0.074, HB = 0.108, HCz = 0.092;
    const hb = [
      [[0, -0.1, 1], 0.017, 0.11], [[0, 0.1, 1], 0.006, 0.1],                     // burun ve burun kemeri
      [[0.36, 0.1, 0.93], -0.006, 0.14], [[-0.36, 0.1, 0.93], -0.006, 0.14],     // göz çukurları
      [[0.62, -0.12, 0.77], 0.004, 0.25], [[-0.62, -0.12, 0.77], 0.004, 0.25],   // elmacık kemikleri
      [[0, -0.43, 0.9], 0.004, 0.13], [[0, -0.82, 0.57], 0.008, 0.25],            // dudak çıkıntısı, çene
    ].map(b => [nrm(b[0]), b[1], b[2]]);
    function hsurf(d) {
      const a = HA * (d[1] < 0 ? 1 - 0.28 * Math.pow(-d[1], 1.3) : 1), c = HCz * (d[2] > 0 ? 0.95 : 1);
      let r = 1 / Math.sqrt((d[0] / a) ** 2 + (d[1] / HB) ** 2 + (d[2] / c) ** 2);
      for (const b of hb) {
        const ang = Math.acos(KG.clamp(d[0] * b[0][0] + d[1] * b[0][1] + d[2] * b[0][2], -1, 1));
        r += b[1] * Math.exp(-((ang / b[2]) ** 2));
      }
      return [HC[0] + d[0] * r, HC[1] + d[1] * r, HC[2] + d[2] * r];
    }
    build(k => k.blob(d => hsurf([d.x, d.y, d.z]), { seg: 36, rows: 24 }), 'basakSkull', M.face, head);

    // Saç: kısa küt kesim, yana taranmış kâkül. Yüz bölgesinde kafatasının içine çekilir (saç çizgisi oluşur).
    build(k => k.blob(d => {
      const r = 1 / Math.sqrt((d.x / 0.087) ** 2 + (d.y / 0.121) ** 2 + (d.z / 0.103) ** 2);
      let x = d.x * r, y = d.y * r, z = d.z * r;
      if (d.y < 0) { const side = sm(0.45, -0.1, d.z); y *= 1 + 0.3 * side; x *= 1 + 0.12 * side * -d.y; z *= 1 + 0.06 * side * -d.y; }
      const phi = Math.atan2(Math.abs(d.x), d.z), phi0 = 1.0 + 0.3 * sm(-0.1, -0.5, d.y), line = 0.6 + 0.28 * d.x;
      const cut = sm(phi0 + 0.12, phi0 - 0.08, phi) * sm(line + 0.08, line - 0.06, d.y);
      const kk = 1 - 0.32 * cut;
      z += 0.01 * sm(0.25, 0.6, d.y) * sm(0.2, 0.7, d.z); // kâkül kabarıklığı
      return [HC[0] + x * kk, HC[1] + y * kk, HC[2] + z * kk];
    }, { seg: 36, rows: 22 }), 'basakHair', M.hair, head);

    // Gözler: göz küresi + ten rengi üst/alt kapak + kapağın altından görünen koyu kirpik çizgisi
    const eyes = [];
    let glassZ = 0, eyeY = 0;
    for (const s of [-1, 1]) {
      const ed = nrm([0.36 * s, 0.1, 0.93]), ef = nrm([0.12 * s, 0, 1]), p = hsurf(ed);
      const e = node('basakEye', head, [p[0] - ef[0] * 0.0085, p[1] - ef[1] * 0.0085, p[2] - ef[2] * 0.0085]);
      e.rotation.y = Math.atan2(ef[0], ef[2]);
      glassZ = p[2] + 0.016; eyeY = p[1];
      build(k => k.cap(0.0125, 1.2, { seg: 20, rows: 6 }), 'basakEyeball', M.eye, e);
      const up = node('lidU', e, [0, 0, 0]), lo = node('lidL', e, [0, 0, 0]), la = node('lash', e, [0, 0, 0]);
      build(k => k.cap(0.0139, Math.PI / 2, { axis: 'y', seg: 18, rows: 6 }), 'basakLidU', M.skin, up);
      build(k => k.cap(0.0139, Math.PI / 2, { axis: 'y', seg: 18, rows: 6 }), 'basakLidL', M.skin, lo);
      build(k => k.cap(0.0134, Math.PI / 2, { axis: 'y', seg: 18, rows: 6 }), 'basakLash', M.lash, la);
      eyes.push({ up, lo, la });
    }
    const setLids = open => { // 1 açık, 0 kapalı
      const tu = -0.5 + 1.02 * open, tl = -0.1 + 0.55 * open;
      for (const e of eyes) { e.up.rotation.x = -tu; e.la.rotation.x = -(tu - 0.13); e.lo.rotation.x = Math.PI + tl; }
    };
    setLids(1);

    // Gözlük: açık altın, hafif "kedi gözü" çerçeve
    const gl = [];
    const pw = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
    for (const s of [-1, 1]) {
      const cx = 0.035 * s, cy = eyeY + 0.002, path = [];
      for (let i = 0; i <= 32; i++) {
        const t = i / 32 * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t);
        path.push(V(cx + s * 0.031 * pw(c, 0.77), cy + 0.025 * pw(sn, 0.77) + 0.014 * Math.max(0, c) * Math.max(0, sn), glassZ - 0.006 * Math.max(0, c)));
      }
      gl.push(BABYLON.MeshBuilder.CreateTube('rim', { path, radius: 0.002, tessellation: 8, cap: BABYLON.Mesh.NO_CAP }, scene));
      gl.push(BABYLON.MeshBuilder.CreateTube('temple', { path: [V(cx + s * 0.031, cy + 0.008, glassZ - 0.006), V(0.079 * s, cy + 0.004, glassZ - 0.06), V(0.08 * s, cy - 0.004, glassZ - 0.115)], radius: 0.0017, tessellation: 6 }, scene));
      const lens = BABYLON.MeshBuilder.CreateDisc('lens', { radius: 1, tessellation: 24 }, scene);
      lens.scaling.set(0.031, 0.026, 1); lens.position.set(cx, cy + 0.002, glassZ - 0.002); lens.material = M.lens; lens.parent = head; lens.isPickable = false; meshes.push(lens);
    }
    gl.push(BABYLON.MeshBuilder.CreateTube('bridge', { path: [V(-0.006, eyeY + 0.006, glassZ), V(0, eyeY + 0.01, glassZ + 0.002), V(0.006, eyeY + 0.006, glassZ)], radius: 0.002, tessellation: 6 }, scene));
    const frame = BABYLON.Mesh.MergeMeshes(gl, true, true);
    frame.material = M.frame; frame.parent = head; frame.isPickable = false; meshes.push(frame);

    // Hareketsiz parçaları (gövde, bacaklar, üst kollar, yastık…) malzemeye göre birleştir
    const groups = new Map();
    meshes.filter(m => !m.parent).forEach(m => { const key = m.material.name; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(m); });
    const merged = [];
    groups.forEach((list, key) => {
      const mm = list.length > 1 ? BABYLON.Mesh.MergeMeshes(list, true, true) : list[0];
      mm.material = list.length > 1 ? scene.getMaterialByName(key) : mm.material; mm.isPickable = false; merged.push(mm);
    });
    for (let i = meshes.length - 1; i >= 0; i--) if (!meshes[i].parent) meshes.splice(i, 1);
    meshes.push(...merged);

    // Çarpışma: gövde (üstüne zıplanmaz) + kucak: uyluklar ve baldırlar (zıplanabilir)
    world.addBox(-0.24, 0.46, 1.2, 0.36, 1.05, 1.66, { jump: false, name: 'basak' });
    world.addBox(0.36, 0.46, 1.26, 0.8, 0.665, 1.58, { jump: true, name: 'basakLap' });
    world.addBox(0.8, 0.46, 1.28, 1.24, 0.6, 1.56, { jump: true, name: 'basakShins' });
    const lap = { x0: 0.36, x1: 1.24, z0: 1.26, z1: 1.58, y0: 0.55, y1: 0.72 };

    // ---------- Canlandırma ----------
    const headC = V(Np[0], Np[1] + 0.08, Np[2]), tv2 = V(3.1, 1.0, -0.2), bodyYaw = Math.PI / 2;
    let yaw = bodyYaw, pitch = 0, t = 0, petT = 0, pw2 = 0, blinkT = 2, blink = 0, lidNow = 1;
    function update(dt, cat) {
      t += dt;
      const k = r => Math.min(1, dt * r);
      // Sele 3 m'den yakınsa ona bakar, değilse TV'ye
      const cp2 = V(cat.pos.x, cat.pos.y + 0.15, cat.pos.z);
      const tgt = BABYLON.Vector3.Distance(cp2, headC) < 3.2 ? cp2 : tv2, d = tgt.subtract(headC);
      const wy = bodyYaw + KG.clamp(KG.angDiff(Math.atan2(d.x, d.z), bodyYaw), -1.25, 1.25);
      yaw += KG.angDiff(wy, yaw) * k(3);
      pitch += (KG.clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.45, 0.6) - pitch) * k(3);
      head.rotation.set(pitch, yaw, 0.1);
      // Göz kırpma
      blinkT -= dt;
      if (blinkT <= 0) { blink = 0.14; blinkT = 2.5 + Math.random() * 3.5; }
      if (blink > 0) blink -= dt;
      lidNow += ((blink > 0 ? 0 : 1) - lidNow) * k(26); setLids(lidNow);
      // Sevme: sol ön kol kalkar, ileri geri okşar. Kadeh hafifçe sallanır.
      if (petT > 0) petT -= dt;
      pw2 += ((petT > 0 ? 1 : 0) - pw2) * k(6);
      lEl.rotation.z = pw2 * 0.22; lEl.rotation.y = pw2 * Math.sin(t * 7) * 0.2;
      rEl.rotation.z = Math.sin(t * 0.5) * 0.025;
    }
    return { meshes, update, lap, head: headC, center: V(0.5, 0.6, 1.42), pet(sec) { petT = Math.max(petT, sec || 2.2); } };
  };
})();
