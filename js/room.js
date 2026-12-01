// Daire: salon + mutfak tezgâhı + pencere önü köşe (1. foto), gri mutfak + giriş + koridor ağzı (2. foto).
// Birimler metre. x: sağa (TV duvarı +x), z: ileri (yuvarlak cumba penceresi +z), y: yukarı.
// Kamera başlangıçta odanın arkasından (z = -3) pencereye doğru bakar, fotoğraftaki açı gibi.
(function () {
  const KG = window.KG = window.KG || {};
  const H = 2.7;        // tavan yüksekliği
  const WIN_TOP = 2.3;  // pencere üst kasası

  KG.buildApartment = function (scene, world) {
    const D = KG.draw;
    const tex = (n, w, h, f, o) => KG.canvasTex(scene, n, w, h, f, o);
    const T = {
      wood: tex('t_wood', 1024, 1024, D.wood),
      fabric: tex('t_fabric', 256, 256, D.fabric),
      knit: tex('t_knit', 256, 256, D.knit),
      folds: tex('t_folds', 256, 16, D.folds),
      zebra: tex('t_zebra', 16, 256, D.zebra, { alpha: true }),
      view: tex('t_view', 2048, 1024, D.view),
      palm: tex('t_palm', 256, 384, D.palm),
      agave: tex('t_agave', 256, 320, D.agave),
      sea: tex('t_sea', 256, 320, D.sea),
      wicker: tex('t_wicker', 256, 256, D.wicker),
    };
    T.fabric.uScale = T.fabric.vScale = 3;
    T.knitRug = tex('t_knitRug', 256, 256, D.knit);
    T.knitRug.uScale = 9; T.knitRug.vScale = 12;

    function mat(name, hex, o) {
      o = o || {};
      const m = new BABYLON.StandardMaterial(name, scene);
      m.diffuseColor = BABYLON.Color3.FromHexString(hex);
      const s = o.spec != null ? o.spec : 0.03;
      m.specularColor = new BABYLON.Color3(s, s, s);
      m.specularPower = o.power || 32;
      if (o.tex) m.diffuseTexture = o.tex;
      if (o.alpha != null) m.alpha = o.alpha;
      if (o.emissive) m.emissiveColor = BABYLON.Color3.FromHexString(o.emissive);
      if (o.twoSided) m.backFaceCulling = false;
      if (o.alphaTex) m.useAlphaFromDiffuseTexture = true;
      m.maxSimultaneousLights = 4;
      return m;
    }
    const M = {
      wall: mat('m_wall', '#ece6dc'),
      ceil: mat('m_ceil', '#f3f0ea', { twoSided: true }),
      floor: mat('m_floor', '#ffffff', { tex: T.wood, spec: 0.12, power: 48, twoSided: true }),
      frame: mat('m_frame', '#f5f5f2', { spec: 0.15 }),
      glass: mat('m_glass', '#cfe0e6', { alpha: 0.1, spec: 0.7, power: 128 }),
      curtain: mat('m_curtain', '#46474c', { tex: T.folds }),
      sheer: mat('m_sheer', '#ffffff', { tex: T.folds, alpha: 0.5, twoSided: true, emissive: '#3a3a3a' }),
      blind: mat('m_blind', '#ffffff', { tex: T.zebra, twoSided: true, alphaTex: true }),
      sofa: mat('m_sofa', '#d8d4cd', { tex: T.fabric }),
      chaise: mat('m_chaise', '#6c6d72', { tex: T.fabric }),
      throwW: mat('m_throw', '#f1ede4', { tex: T.knit }),
      knitG: mat('m_knitg', '#dfe2cc', { tex: T.knit }),
      black: mat('m_black', '#1e1e20', { spec: 0.2 }),
      black2: mat('m_black2', '#1e1e20', { spec: 0.2, twoSided: true }),
      metal: mat('m_metal', '#9a9a9a', { spec: 0.6, power: 64 }),
      oak: mat('m_oak', '#ffffff', { tex: T.wood, spec: 0.1 }),
      cabinet: mat('m_cab', '#ebe9e3', { spec: 0.06 }),
      cabinet2: mat('m_cab2', '#dedbd4'),
      sbGrey: mat('m_sbgrey', '#56595e', { spec: 0.08 }),
      screen: mat('m_screen', '#0c0c0e', { spec: 0.6, power: 96 }),
      speaker: mat('m_spk', '#f4f4f2', { spec: 0.12 }),
      woofer: mat('m_woof', '#2b2b2d'),
      sisal: mat('m_sisal', '#cdb27f', { tex: T.fabric }),
      plush: mat('m_plush', '#dccab0', { tex: T.fabric }),
      pink: mat('m_pink', '#f0a5c0', { tex: T.fabric }),
      cardboard: mat('m_card', '#c7a274'),
      rugCream: mat('m_rugc', '#ece6da', { tex: T.knitRug }),
      rugGrey: mat('m_rugg', '#9c9c99', { tex: T.knitRug }),
      plant: mat('m_plant', '#3f7a3c', { spec: 0.15 }),
      plant2: mat('m_plant2', '#5c9a4a', { spec: 0.15 }),
      potWhite: mat('m_pot', '#f1efe9'),
      terracotta: mat('m_terra', '#b86f4c'),
      flower: mat('m_flower', '#e86a8a'),
      blueKnit: mat('m_blue', '#7d93b5', { tex: T.knit }),
      roseGold: mat('m_rose', '#d9a89a', { spec: 0.5, power: 64 }),
      water: mat('m_water', '#8fc3dc', { spec: 0.8, power: 96, alpha: 0.85 }),
      door: mat('m_door', '#f3f2ee', { spec: 0.05 }),
      paper: mat('m_paper', '#f7f7f5'),
      red: mat('m_red', '#d23a2f', { spec: 0.3 }),
      skin: mat('m_skin', '#f1c9a5'),
      bulb: mat('m_bulb', '#fff6dc', { emissive: '#fff0c8' }),
      radiator: mat('m_rad', '#f6f6f4', { spec: 0.2 }),
      printPalm: mat('m_ppalm', '#ffffff', { tex: T.palm }),
      printAgave: mat('m_pagave', '#ffffff', { tex: T.agave }),
      printSea: mat('m_psea', '#ffffff', { tex: T.sea }),
      wicker: mat('m_wicker', '#ffffff', { tex: T.wicker }),
      bottle: mat('m_bottle', '#cfe6f3', { alpha: 0.55, spec: 0.8, power: 96 }),
      blueCap: mat('m_cap', '#2156b8', { spec: 0.3 }),
      mug: mat('m_mug', '#f3efe7', { spec: 0.3 }),
      // 2. foto: gri parlak mutfak, beyaz tezgâh, mavi cam panel, inox
      kGrey: mat('m_kgrey', '#b4b7ba', { spec: 0.55, power: 80 }),
      kGrey2: mat('m_kgrey2', '#a7aaad', { spec: 0.55, power: 80 }),
      kTop: mat('m_ktop', '#f2f2f0', { spec: 0.35, power: 64 }),
      splash: mat('m_splash', '#4d7385', { spec: 0.9, power: 128 }),
      steel: mat('m_steel', '#c3c6c9', { spec: 0.8, power: 96 }),
      hob: mat('m_hob', '#141517', { spec: 0.9, power: 128 }),
      doorGrey: mat('m_doorg', '#8e9297', { spec: 0.1 }),
      jamb: mat('m_jamb', '#a5a9ad', { spec: 0.1 }),
      wallDim: mat('m_walldim', '#a9a49c'),
      mirror: mat('m_mirror', '#59636a', { spec: 0.9, power: 128 }),
      orange: mat('m_orange', '#f08a1c', { spec: 0.25 }),
      slipper: mat('m_slipper', '#f2a43a'),
      oil: mat('m_oil', '#d9a521', { alpha: 0.75, spec: 0.8, power: 96 }),
      glassCl: mat('m_glasscl', '#e4eef2', { alpha: 0.35, spec: 0.9, power: 128 }),
      redBottle: mat('m_redb', '#c8232c', { spec: 0.45, power: 64 }),
      magnet1: mat('m_mag1', '#d8453a'), magnet2: mat('m_mag2', '#3a6fd8'), magnet3: mat('m_mag3', '#f2c230'),
      woodBowl: mat('m_bowl', '#b98a52', { spec: 0.15 }),
    };

    // ---------- yardımcılar ----------
    const statics = [];
    function reg(m, o) {
      o = o || {};
      m.isPickable = !!o.cam;
      if (o.cam) m.metadata = { camBlock: true };
      statics.push({ mesh: m, cam: !!o.cam, cast: o.cast !== false });
      return m;
    }
    // min/max köşeleriyle eksen hizalı kutu. collide:true ise çarpışma kutusu da ekler.
    const dbgBoxes = [];
    function box(n, x0, y0, z0, x1, y1, z1, mt, o) {
      o = o || {};
      dbgBoxes.push([n, x0, y0, z0, x1, y1, z1, mt.name]);
      const m = BABYLON.MeshBuilder.CreateBox(n, { width: x1 - x0, height: y1 - y0, depth: z1 - z0 }, scene);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      m.material = mt;
      if (o.collide) world.addBox(x0, y0, z0, x1, y1, z1, { jump: o.jump !== false, name: n });
      return reg(m, o);
    }
    function col(x0, y0, z0, x1, y1, z1, jump, n) { world.addBox(x0, y0, z0, x1, y1, z1, { jump: jump !== false, name: n || '' }); }
    function cyl(n, x, y0, z, d, h, mt, o) {
      o = o || {};
      const dt = o.dt != null ? o.dt : d, db = o.db != null ? o.db : d;
      const m = BABYLON.MeshBuilder.CreateCylinder(n, { diameterTop: dt, diameterBottom: db, height: h, tessellation: o.tess || 20, cap: o.cap != null ? o.cap : BABYLON.Mesh.CAP_ALL }, scene);
      m.position.set(x, y0 + h / 2, z);
      m.material = mt;
      if (o.collide) { const r = Math.max(dt, db) / 2; world.addBox(x - r, y0, z - r, x + r, y0 + h, z + r, { jump: o.jump !== false, name: n }); }
      return reg(m, o);
    }
    function ell(n, x, y, z, sx, sy, sz, mt, o) {
      o = o || {};
      const m = BABYLON.MeshBuilder.CreateSphere(n, { diameter: 1, segments: o.seg || 10 }, scene);
      m.position.set(x, y, z); m.scaling.set(sx, sy, sz); m.material = mt;
      return reg(m, o);
    }
    function plane(n, w, h, x, y, z, rotY, mt, o) {
      const m = BABYLON.MeshBuilder.CreatePlane(n, { width: w, height: h }, scene);
      m.position.set(x, y, z); m.rotation.y = rotY; m.material = mt;
      return reg(m, o);
    }
    function disc(n, r, x, y, z, rotY, mt, o) {
      const m = BABYLON.MeshBuilder.CreateDisc(n, { radius: r, tessellation: 32 }, scene);
      m.position.set(x, y, z); m.rotation.y = rotY; m.material = mt;
      return reg(m, o);
    }
    function along(ax, az, bx, bz) {
      const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz);
      return { L, ux: dx / L, uz: dz / L, nx: -dz / L, nz: dx / L, rot: -Math.atan2(dz, dx) };
    }
    function obox(n, cx, cz, y0, y1, len, depth, rot, mt, o) {
      const m = BABYLON.MeshBuilder.CreateBox(n, { width: len, height: y1 - y0, depth }, scene);
      m.position.set(cx, (y0 + y1) / 2, cz); m.rotation.y = rot; m.material = mt;
      return reg(m, o);
    }
    // Düz bir zemin/tavan çokgeni (dışbükey parçalar)
    function polyMesh(name, polys, y, down, mt, uvS) {
      const pos = [], nrm = [], uv = [], idx = [];
      polys.forEach(pts => {
        const base = pos.length / 3;
        pts.forEach(p => { pos.push(p[0], y, p[1]); nrm.push(0, down ? -1 : 1, 0); uv.push(p[1] / uvS, p[0] / uvS); });
        for (let i = 1; i < pts.length - 1; i++) idx.push(base, base + i, base + i + 1);
      });
      const m = new BABYLON.Mesh(name, scene), vd = new BABYLON.VertexData();
      vd.positions = pos; vd.normals = nrm; vd.uvs = uv; vd.indices = idx; vd.applyToMesh(m);
      m.material = mt;
      return m;
    }

    const CAM = { cam: true }; // kamerayı durduran büyük mobilyalar

    // ---------- duvarlar ----------
    function wallBox(ax, az, bx, bz, y0, y1, th, mt) {
      const g = along(ax, az, bx, bz);
      return obox('wall', (ax + bx) / 2 - g.nx * th / 2, (az + bz) / 2 - g.nz * th / 2, y0, y1, g.L, th, g.rot, mt || M.wall, { cam: true });
    }
    function windowPiece(ax, az, bx, bz, o) {
      o = o || {};
      const g = along(ax, az, bx, bz), cx = (ax + bx) / 2, cz = (az + bz) / 2;
      obox('glass', cx, cz, 0.05, WIN_TOP - 0.05, g.L, 0.012, g.rot, M.glass, { cam: true, cast: false });
      obox('wf', cx, cz, 0, 0.06, g.L, 0.12, g.rot, M.frame);
      obox('wf', cx, cz, WIN_TOP - 0.06, WIN_TOP, g.L, 0.12, g.rot, M.frame);
      obox('wf', cx, cz, 0.76, 0.81, g.L, 0.08, g.rot, M.frame);
      const mull = (f, w) => { if (w) obox('wm', ax + (bx - ax) * f, az + (bz - az) * f, 0, WIN_TOP, w, 0.12, g.rot, M.frame); };
      mull(0, o.mA == null ? 0.07 : o.mA); mull(1, o.mB == null ? 0.07 : o.mB);
      (o.inner || []).forEach(f => mull(f, 0.05));
      wallBox(ax, az, bx, bz, WIN_TOP, H, 0.2);
    }
    // Duvar çizgisi: çarpışma parçası + görsel duvar, isteğe bağlı pencereler [f0, f1, ayarlar]
    // Yön kuralı: içerisi çizginin solunda kalır (sol normal = (-dz, dx)).
    function wallLine(ax, az, bx, bz, wins, mt) {
      world.addSeg(ax, az, bx, bz);
      const P = f => [ax + (bx - ax) * f, az + (bz - az) * f];
      let cur = 0;
      (wins || []).forEach(w => {
        if (w[0] > cur) { const a = P(cur), b = P(w[0]); wallBox(a[0], a[1], b[0], b[1], 0, H, 0.2); }
        const a = P(w[0]), b = P(w[1]); windowPiece(a[0], a[1], b[0], b[1], w[2]);
        cur = w[1];
      });
      if (cur < 1) { const a = P(cur), b = P(1); wallBox(a[0], a[1], b[0], b[1], 0, H, 0.2, mt); }
    }

    // Yuvarlak cumba: (3.4, 2.2) -> (-0.4, 2.2), en derin noktası z = 3.2
    const AC = { x: 1.5, z: 0.895, R: 2.305 };
    const th0 = Math.atan2(2.2 - AC.z, 3.4 - AC.x), th1 = Math.PI - th0, NS = 12, dth = (th1 - th0) / NS;
    const arcPt = (t, inset) => [AC.x + (AC.R - (inset || 0)) * Math.cos(t), AC.z + (AC.R - (inset || 0)) * Math.sin(t)];
    const arcPts = []; for (let i = 0; i <= NS; i++) arcPts.push(arcPt(th0 + i * dth));

    // zemin ve tavan
    const polys = [
      [[-4.6, -3.5], [3.4, -3.5], [3.4, 1.6], [-4.6, 1.6]],
      [[-4.6, 1.6], [-2.4, 1.6], [-2.4, 2.6], [-4.6, 2.6]],
      [[-0.4, 1.6], [3.4, 1.6], [3.4, 2.2], [-0.4, 2.2]],
      arcPts,
      [[-0.9, -5.0], [0.0, -5.0], [0.0, -3.5], [-0.9, -3.5]], // koridor ağzı (yatak odalarına)
    ];
    reg(polyMesh('floor', polys, 0, false, M.floor, 1.44), { cast: false });
    reg(polyMesh('ceiling', polys, H, true, M.ceil, 1), { cam: true });
    // Çatı levhası (içeriden görünmez, yalnızca gölge düşürür): tavanla duvar üstlerinin birleştiği
    // kılcal aralıktan güneş sızıp duvarlarda ince beyaz çizgiler oluşturuyordu.
    box('roof', -5.3, H + 0.02, -5.5, 4.0, H + 0.3, 3.7, M.wall);

    // Arka duvar: giriş kapısı, aynalı dolap ve koridor ağzı (x -0.9..0 arası açık)
    wallLine(-4.6, -3.5, -0.9, -3.5);
    wallLine(0.0, -3.5, 3.4, -3.5);
    // Koridor yan duvarları arka duvarın kalınlığının (0.2) arkasından başlar: uçları arka duvarla aynı
    // düzlemde üst üste binerse iki yüzey titreşir (z-fighting). Çarpışma çizgileri yine -3.5'ten başlar.
    world.addSeg(-0.9, -3.5, -0.9, -5.0); wallBox(-0.9, -3.7, -0.9, -5.0, 0, H, 0.2, M.wallDim);
    wallLine(-0.9, -5.0, 0.0, -5.0, null, M.wallDim);
    world.addSeg(0.0, -5.0, 0.0, -3.5); wallBox(0.0, -5.0, 0.0, -3.7, 0, H, 0.2, M.wallDim);
    wallLine(3.4, -3.5, 3.4, 2.2);    // TV duvarı
    for (let i = 0; i < NS; i++) {
      const a = arcPts[i], b = arcPts[i + 1];
      if (i >= 1 && i <= 10) {
        const big = 0.09, thin = 0.025;
        wallLine(a[0], a[1], b[0], b[1], [[0, 1, { mA: (i === 1 || i === 6) ? big : thin, mB: (i === 5 || i === 10) ? big : thin }]]);
      } else wallLine(a[0], a[1], b[0], b[1]);
    }
    // Tezgâhın arkasındaki tablolu duvar çıkıntısı
    world.addSeg(-0.4, 2.2, -0.4, 1.6); world.addSeg(-0.4, 1.6, -2.4, 1.6); world.addSeg(-2.4, 1.6, -2.4, 2.6);
    box('partition', -2.4, 0, 1.6, -0.4, H, 2.62, M.wall, { cam: true });
    // Mutfak köşesi pencereleri (stor perdeli) ve kolon
    wallLine(-2.4, 2.6, -4.6, 2.6, [[0.068, 0.727, { inner: [0.5] }]]);
    wallLine(-4.6, 2.6, -4.6, -3.5, [[0.107, 0.492, { inner: [0.5] }]]);
    cyl('column', -4.3, 0, 2.3, 0.5, H, M.wall, { cam: true });
    col(-4.55, 0, 2.05, -4.05, H, 2.55, false, 'column');

    // Cumba asma tavanı (iki kademe) ve perdeler
    function arcBand(t0, t1, inset, y0, y1, depth, mt, o) {
      const n = Math.max(1, Math.ceil((t1 - t0) / 0.09));
      for (let i = 0; i < n; i++) {
        const a = arcPt(t0 + (t1 - t0) * i / n, inset), b = arcPt(t0 + (t1 - t0) * (i + 1) / n, inset), g = along(a[0], a[1], b[0], b[1]);
        obox('band', (a[0] + b[0]) / 2 + g.nx * depth / 2, (a[1] + b[1]) / 2 + g.nz * depth / 2, y0, y1, g.L + 0.01, depth, g.rot, mt, o);
      }
    }
    arcBand(th0, th1, 0, 2.38, H, 0.26, M.wall, { cam: true });
    arcBand(th0, th1, 0.26, 2.52, H, 0.24, M.wall, { cam: true });
    arcBand(th0 + 0.01, th0 + 0.26, 0.12, 0.02, 2.36, 0.07, M.curtain);          // sağ koyu perde
    arcBand(th1 - 0.27, th1 - 0.01, 0.12, 0.02, 2.36, 0.07, M.curtain);          // sol koyu perde
    arcBand(1.62, th1 - 0.27, 0.1, 0.03, 2.36, 0.015, M.sheer, { cast: false }); // tül (sol pencere)
    arcBand(th0 + 0.26, th0 + 0.38, 0.1, 0.03, 2.36, 0.015, M.sheer, { cast: false });

    // Stor perdeler (yarıya kadar inik)
    box('blind1', -4.0, 1.0, 2.5, -2.55, 2.27, 2.515, M.blind, { cast: false });
    box('blindBar1', -4.0, 0.98, 2.49, -2.55, 1.01, 2.52, M.frame);
    box('blind2', -4.515, 1.0, -0.4, -4.5, 2.27, 1.95, M.blind, { cast: false });
    box('blindBar2', -4.52, 0.98, -0.4, -4.49, 1.01, 1.95, M.frame);

    // Kalorifer (pencerenin solunda, dikey)
    box('radiator', -0.4, 0.3, 1.8, -0.32, 1.75, 2.05, M.radiator);

    // ---------- Giriş (2. foto): gri dış kapı, aynalı gömme dolap, koridor ağzı ----------
    box('door', -3.85, 0, -3.5, -2.95, 2.15, -3.46, M.doorGrey);
    box('doorTrimL', -3.92, 0, -3.5, -3.85, 2.22, -3.47, M.jamb);
    box('doorTrimR', -2.95, 0, -3.5, -2.88, 2.22, -3.47, M.jamb);
    box('doorTrimT', -3.92, 2.15, -3.5, -2.88, 2.22, -3.47, M.jamb);
    box('handle', -3.08, 1.0, -3.46, -2.98, 1.02, -3.42, M.metal);
    box('lockPlate', -3.07, 0.92, -3.46, -3.03, 1.1, -3.455, M.metal);
    disc('peephole', 0.012, -3.4, 1.52, -3.458, Math.PI, M.black, { cast: false });
    // Aynalı sürgülü dolap (iki kanat). Yüksek kalitede gerçek yansıma (main.js), düşükte koyu parlak.
    box('wardFrame', -2.8, 0, -3.5, -1.3, 2.4, -3.47, M.jamb);
    const mirror = plane('mirror', 1.42, 2.3, -2.05, 1.19, -3.466, Math.PI, M.mirror, { cast: false });
    box('wardSeam', -2.065, 0.04, -3.47, -2.035, 2.36, -3.455, M.jamb);
    box('wardRail', -2.8, 0, -3.47, -1.3, 0.04, -3.44, M.jamb);
    // Anahtar paneli ve termostat
    box('switch', -1.17, 0.95, -3.5, -1.09, 1.4, -3.49, M.frame);
    box('thermo', 0.55, 1.4, -3.5, 0.67, 1.52, -3.485, M.frame);
    // Koridor ağzı: gri kasa, içeri açılmış kapı, sonunda kapalı kapı (ileride yatak odaları)
    box('corTrimL', -0.97, 0, -3.52, -0.885, 2.17, -3.45, M.jamb);
    box('corTrimR', -0.015, 0, -3.52, 0.07, 2.17, -3.45, M.jamb);
    box('corTrimT', -0.97, 2.085, -3.52, 0.07, 2.17, -3.45, M.jamb);
    box('corDoorOpen', -0.89, 0, -4.35, -0.85, 2.165, -3.55, M.doorGrey, { collide: true, jump: false }); // üstü lentoya kadar: aradan ışık çizgisi sızmasın
    box('corDoorEnd', -0.75, 0, -4.995, -0.15, 2.05, -4.96, M.door);
    box('corDoorEndH', -0.28, 0.98, -4.96, -0.2, 1.0, -4.93, M.metal);
    box('corLintel', -0.9, 2.17, -3.7, 0.0, H, -3.5, M.wall, { cam: true });
    // Yerde: turuncu terlikler, fener
    ell('slipperL', -2.3, 0.02, -3.2, 0.11, 0.04, 0.27, M.slipper);
    ell('slipperR', -2.15, 0.02, -3.18, 0.11, 0.04, 0.27, M.slipper);
    box('lanternBase', 2.62, 0, -3.25, 2.8, 0.03, -3.07, M.black);
    box('lanternBody', 2.64, 0.03, -3.23, 2.78, 0.36, -3.09, M.glass);
    box('lanternTop', 2.6, 0.36, -3.27, 2.82, 0.4, -3.05, M.black);
    col(2.62, 0, -3.25, 2.8, 0.4, -3.07, false, 'lantern');

    // ---------- Gri mutfak (2. foto): sol duvar boyunca, girişten pencereye ----------
    // Duvar çıkıntısı (kapı ile mutfak arası beyaz kolon)
    box('pier', -4.6, 0, -3.5, -3.95, H, -3.15, M.wall, { cam: true });
    col(-4.6, 0, -3.5, -3.95, H, -3.15, false, 'pier');
    // Alt dolaplar + beyaz tezgâh
    box('kPlinth', -4.55, 0, -3.15, -4.05, 0.1, -1.15, M.sbGrey);
    box('kBody', -4.6, 0.1, -3.15, -4.02, 0.88, -1.15, M.kGrey, CAM);
    box('kTop', -4.62, 0.88, -3.15, -3.98, 0.92, -1.15, M.kTop, CAM);
    col(-4.62, 0, -3.15, -3.98, 0.92, -1.15, true, 'kitchen');
    // Ankastre fırın (inox çerçeve, siyah cam, tutamak, havlu)
    box('ovenFrame', -4.02, 0.12, -3.1, -3.995, 0.84, -2.55, M.steel);
    box('ovenGlass', -3.996, 0.2, -3.04, -3.99, 0.62, -2.61, M.hob);
    box('ovenPanel', -3.996, 0.67, -3.06, -3.99, 0.8, -2.59, M.hob);
    box('ovenHandle', -3.985, 0.63, -3.05, -3.965, 0.65, -2.6, M.steel);
    box('towel', -3.97, 0.38, -2.98, -3.955, 0.64, -2.8, M.paper);
    [-2.98, -2.67].forEach(z => { cyl('knob', -3.985, 0.72, z, 0.035, 0.02, M.steel, { tess: 10 }).rotation.z = Math.PI / 2; });
    // Bulaşık makinesi ve evye dolabı kapakları
    box('dwPanel', -4.02, 0.12, -2.53, -3.99, 0.86, -1.97, M.kGrey2);
    box('sinkPanel', -4.02, 0.12, -1.95, -3.99, 0.86, -1.17, M.kGrey2);
    // Ocak ve üstündeki çaydanlık
    box('hob', -4.5, 0.92, -3.05, -4.06, 0.926, -2.5, M.hob);
    cyl('kettle2', -4.3, 0.926, -2.84, 0.2, 0.17, M.steel, { dt: 0.12, collide: true, jump: false });
    cyl('kettleLid', -4.3, 1.096, -2.84, 0.06, 0.03, M.black);
    box('kettleHandle', -4.31, 1.11, -2.92, -4.29, 1.16, -2.76, M.black);
    // Köşede kaşıklık
    cyl('uHolder', -4.5, 0.92, -3.06, 0.1, 0.16, M.woodBowl, { collide: true, jump: false });
    for (let i = 0; i < 5; i++) cyl('utensil', -4.52 + (i % 3) * 0.02, 1.0, -3.08 + (i % 2) * 0.03, 0.012, 0.26, i % 2 ? M.black : M.steel, { tess: 6 });
    // Meyve kâsesi (portakallar), French press, kavanoz
    cyl('bowl', -4.32, 0.92, -2.3, 0.26, 0.07, M.woodBowl, { db: 0.14, collide: true, jump: false });
    [[-4.36, -2.33], [-4.27, -2.27], [-4.31, -2.24]].forEach(p => ell('orange', p[0], 1.0, p[1], 0.07, 0.07, 0.07, M.orange));
    cyl('press', -4.48, 0.92, -2.05, 0.09, 0.2, M.glassCl, { collide: true, jump: false });
    cyl('pressLid', -4.48, 1.12, -2.05, 0.095, 0.02, M.steel);
    cyl('jar1', -4.5, 0.92, -1.92, 0.08, 0.14, M.glassCl);
    // Evye ve kuğu boyunlu batarya
    box('sink', -4.48, 0.921, -1.85, -4.12, 0.925, -1.38, M.steel);
    box('sinkIn', -4.45, 0.923, -1.82, -4.15, 0.927, -1.41, M.screen);
    cyl('faucetStem', -4.53, 0.92, -1.62, 0.035, 0.38, M.steel, { collide: true, jump: false });
    cyl('faucetArm', -4.43, 1.28, -1.62, 0.03, 0.2, M.steel).rotation.z = Math.PI / 2;
    cyl('faucetSpout', -4.34, 1.2, -1.62, 0.028, 0.1, M.steel);
    cyl('soap', -4.53, 0.92, -1.3, 0.06, 0.15, M.cardboard, { collide: true, jump: false });
    // Mavi cam panel, priz, üst dolaplar
    box('splash', -4.6, 0.92, -3.15, -4.585, 1.6, -1.15, M.splash, { cast: false });
    box('socket', -4.585, 1.3, -2.45, -4.58, 1.38, -2.3, M.frame);
    box('uppers', -4.6, 1.6, -3.15, -4.27, 2.62, -1.15, M.kGrey, CAM);
    box('soffit', -4.6, 2.62, -3.15, -4.2, H, -1.15, M.wall);
    [-2.48, -1.82].forEach(z => box('upSeam', -4.272, 1.6, z - 0.006, -4.268, 2.62, z + 0.006, M.jamb));
    // Buzdolabı (inox, alt dondurucu, mıknatıslar). Üstü zıplanabilir.
    box('fridge', -4.6, 0, -1.15, -3.92, 1.85, -0.45, M.steel, { cam: true });
    box('fridgeSeam', -3.92, 1.1, -1.14, -3.915, 1.115, -0.46, M.black);
    box('fridgeH1', -3.915, 1.2, -1.08, -3.895, 1.65, -1.05, M.steel);
    box('fridgeH2', -3.915, 0.7, -1.08, -3.895, 1.0, -1.05, M.steel);
    [[1.55, -0.6, 'magnet1'], [1.45, -0.75, 'magnet2'], [1.32, -0.62, 'magnet3'], [1.7, -0.85, 'magnet3'], [1.25, -0.9, 'magnet1'],
     [1.62, -0.72, 'paper'], [1.38, -0.88, 'paper'], [0.85, -0.7, 'magnet2']]
      .forEach(m => box('magnet', -3.918, m[0], m[1] - 0.03, -3.912, m[0] + 0.06, m[1] + 0.03, M[m[2]], { cast: false }));
    col(-4.6, 0, -1.15, -3.92, 1.85, -0.45, true, 'fridge');

    // ---------- Kanepe (açık gri) + koyu gri şezlong ----------
    box('sofaBase', -0.1, 0.1, 1.1, 1.9, 0.32, 1.97, M.sofa, CAM);
    box('seatL', -0.08, 0.3, 1.12, 0.92, 0.46, 1.74, M.sofa);
    box('seatR', 0.94, 0.3, 1.12, 1.88, 0.46, 1.74, M.sofa);
    box('sofaBack', -0.1, 0.32, 1.74, 1.9, 0.66, 1.97, M.sofa, CAM);
    box('armL', -0.24, 0.1, 1.1, -0.1, 0.6, 1.97, M.sofa, CAM);
    ell('backCushL', 0.42, 0.66, 1.85, 0.96, 0.3, 0.2, M.sofa);
    ell('backCushR', 1.42, 0.66, 1.85, 0.96, 0.3, 0.2, M.sofa);
    ell('pillow1', 0.28, 0.6, 1.66, 0.38, 0.32, 0.13, M.sofa);
    ell('pillow2', 1.05, 0.6, 1.66, 0.38, 0.32, 0.13, M.sofa);
    ell('pillow3', 1.6, 0.58, 1.62, 0.34, 0.3, 0.13, M.sofa);
    box('throwTop', -0.1, 0.46, 1.1, 0.86, 0.485, 1.74, M.throwW);
    box('throwFront', -0.1, 0.12, 1.085, 0.86, 0.485, 1.1, M.throwW);
    // Laptop sağ minderin ucunda (sol tarafta Başak yatıyor)
    box('laptop', 1.5, 0.46, 1.3, 1.82, 0.472, 1.52, M.roseGold);
    const lid = box('laptopLid', 1.5, 0.472, 1.515, 1.82, 0.68, 1.523, M.roseGold); lid.rotation.x = -0.25;
    [[-0.05, 1.15], [1.85, 1.15], [-0.05, 1.92], [1.85, 1.92]].forEach(p => cyl('sofaLeg', p[0], 0, p[1], 0.025, 0.1, M.metal));
    col(-0.24, 0, 1.1, 1.9, 0.47, 1.74, true, 'sofaSeat');
    col(-0.24, 0, 1.74, 1.9, 0.82, 1.97, true, 'sofaBack');
    col(-0.24, 0, 1.1, -0.1, 0.6, 1.74, false, 'sofaArm');

    box('chaiseBase', 1.9, 0.1, 0.45, 2.68, 0.3, 1.97, M.chaise, CAM);
    box('chaiseCush', 1.9, 0.3, 0.45, 2.68, 0.43, 1.97, M.chaise);
    box('chaiseThrow', 1.88, 0.43, 1.0, 2.7, 0.45, 1.8, M.knitG);
    box('chaiseThrowSide', 2.68, 0.2, 1.0, 2.7, 0.45, 1.8, M.knitG);
    [[1.95, 0.5], [2.63, 0.5]].forEach(p => cyl('chaiseLeg', p[0], 0, p[1], 0.025, 0.1, M.metal));
    col(1.9, 0, 0.45, 2.7, 0.45, 1.97, true, 'chaise');

    // Sehpa (siyah metal, alt raflı)
    box('ctTop', 0.95, 0.42, 0.45, 1.5, 0.45, 0.95, M.black);
    box('ctShelf', 0.97, 0.13, 0.47, 1.48, 0.15, 0.93, M.black);
    [[0.96, 0.46], [1.49, 0.46], [0.96, 0.94], [1.49, 0.94]].forEach(p => box('ctLeg', p[0] - 0.01, 0, p[1] - 0.01, p[0] + 0.01, 0.42, p[1] + 0.01, M.black));
    col(0.95, 0.42, 0.45, 1.5, 0.45, 0.95, true, 'coffeeTable');
    col(0.95, 0, 0.45, 1.5, 0.15, 0.95, false, 'coffeeShelf');

    // Halılar
    box('rugCream', 0.55, 0, -1.8, 2.95, 0.008, 1.2, M.rugCream, { cast: false });
    box('rugGrey', -3.45, 0, -3.1, -1.85, 0.008, -0.75, M.rugGrey, { cast: false }); // mutfağın önünde (2. foto)

    // Ahşap tabure
    cyl('stoolTop', 2.2, 0.42, 2.6, 0.36, 0.03, M.oak, { collide: true });
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; cyl('stoolLeg', 2.2 + Math.cos(a) * 0.12, 0, 2.6 + Math.sin(a) * 0.12, 0.03, 0.42, M.oak); }

    // ---------- Kedi ağacı ----------
    box('ctBase', 2.6, 0, 1.75, 3.12, 0.05, 2.27, M.plush, { collide: true });
    box('ctHouse', 2.76, 0.05, 1.88, 3.12, 0.44, 2.24, M.plush, { collide: true, cam: true });
    disc('ctHole', 0.08, 2.755, 0.24, 2.06, Math.PI / 2, M.black);
    cyl('ctPost1', 2.94, 0.44, 2.06, 0.1, 0.92, M.sisal);
    cyl('ctPost2', 2.72, 0.05, 1.85, 0.1, 0.78, M.sisal);
    box('ctMid', 2.54, 0.83, 1.68, 2.9, 0.87, 2.0, M.plush, { collide: true });
    box('ctTopP', 2.76, 1.36, 1.88, 3.12, 1.4, 2.24, M.plush, { collide: true });
    // İpli top: sallanır (main.js'te KG.Pendulum). Hareketli olduğu için birleştirilen statik parçalara girmez.
    const toyPivot = new BABYLON.TransformNode('ctToy', scene); toyPivot.position.set(2.8, 1.36, 1.95);
    const tStr = BABYLON.MeshBuilder.CreateCylinder('ctString', { diameter: 0.006, height: 0.24, tessellation: 6 }, scene);
    tStr.parent = toyPivot; tStr.position.y = -0.12; tStr.material = M.black; tStr.isPickable = false;
    const tBall = BABYLON.MeshBuilder.CreateSphere('ctBall', { diameter: 0.06, segments: 10 }, scene);
    tBall.parent = toyPivot; tBall.position.y = -0.26; tBall.material = M.pink; tBall.isPickable = false;

    // Katlanır sandalyeler + pembe minder + kedi kutusu
    box('chairSeat', 3.0, 0.42, 1.25, 3.38, 0.45, 1.75, M.sbGrey);
    box('chairBack', 3.33, 0.45, 1.28, 3.37, 0.95, 1.72, M.sbGrey);
    [[3.02, 1.27], [3.02, 1.73]].forEach(p => box('chairLeg', p[0], 0, p[1] - 0.01, p[0] + 0.02, 0.42, p[1] + 0.01, M.metal));
    box('chairCush', 3.02, 0.45, 1.28, 3.32, 0.51, 1.72, M.pink);
    col(3.0, 0, 1.25, 3.38, 0.51, 1.75, true, 'chairs');
    box('catBox', 3.05, 0.51, 1.32, 3.3, 0.76, 1.68, M.cardboard, { collide: true });

    // ---------- TV ünitesi (gri kapaklı, ahşap gövde) ----------
    box('sbBody', 2.95, 0.02, -2.3, 3.4, 0.6, 1.1, M.oak, CAM);
    box('sbPlinth', 2.97, 0, -2.28, 3.4, 0.02, 1.08, M.black);
    for (let i = 0; i < 4; i++) { const z0 = -2.3 + i * 0.85; box('sbDoor', 2.935, 0.06, z0 + 0.01, 2.952, 0.56, z0 + 0.84, M.sbGrey); }
    col(2.935, 0, -2.3, 3.4, 0.6, 1.1, true, 'tvUnit');
    box('tvStand', 3.1, 0.6, -0.4, 3.32, 0.615, 0.0, M.black);
    box('tvNeck', 3.2, 0.615, -0.24, 3.24, 0.72, -0.16, M.black);
    box('tvPanel', 3.13, 0.7, -0.84, 3.19, 1.42, 0.44, M.black, { collide: true, jump: false });
    plane('tvScreen', 1.25, 0.69, 3.128, 1.06, -0.2, Math.PI / 2, M.screen, { cast: false });
    [[0.62, 0.84], [-1.36, -1.14]].forEach(z => {
      box('speaker', 3.02, 0.6, z[0], 3.24, 0.9, z[1], M.speaker, { collide: true });
      const zc = (z[0] + z[1]) / 2;
      disc('woofer', 0.055, 3.017, 0.71, zc, Math.PI / 2, M.woofer, { cast: false });
      disc('tweeter', 0.02, 3.017, 0.83, zc, Math.PI / 2, M.woofer, { cast: false });
    });
    box('router', 3.1, 0.6, -1.85, 3.3, 0.63, -1.6, M.black);

    // ---------- Mutfak tezgâhı (beyaz kapaklar, meşe tezgâh) ----------
    box('counter', -2.35, 0.06, 0.98, -0.65, 0.9, 1.6, M.cabinet, CAM);
    box('plinth', -2.33, 0, 1.0, -0.67, 0.06, 1.58, M.cabinet2);
    box('worktop', -2.38, 0.9, 0.95, -0.62, 0.93, 1.6, M.oak, CAM);
    for (let i = 0; i < 3; i++) {
      const x0 = -2.33 + i * 0.553 + 0.008;
      box('cabDoor', x0, 0.1, 0.965, x0 + 0.537, 0.87, 0.98, M.cabinet);
      box('cabPanel', x0 + 0.06, 0.17, 0.958, x0 + 0.477, 0.8, 0.965, M.cabinet2);
    }
    col(-2.38, 0, 0.95, -0.62, 0.93, 1.6, true, 'counter');
    box('microwave', -2.32, 0.93, 1.14, -1.86, 1.2, 1.52, M.black, { collide: true, cam: true });
    box('mwDoor', -2.28, 0.96, 1.135, -1.98, 1.17, 1.14, M.screen);
    box('coffeeMaker', -1.66, 0.93, 1.3, -1.48, 1.27, 1.52, M.black, { collide: true, jump: false });
    cyl('carafe', -1.57, 0.95, 1.26, 0.1, 0.12, M.screen);
    cyl('kettle', -0.82, 0.93, 1.42, 0.15, 0.2, M.black, { collide: true, jump: false });
    box('papers', -1.45, 0.93, 1.0, -1.2, 0.945, 1.2, M.paper);
    box('smallBox', -1.95, 0.93, 0.99, -1.7, 0.99, 1.11, M.paper);

    // Tablolar ve hasır tabak (tezgâh arkasındaki duvar, z = 1.6)
    box('canvasPalm', -2.06, 1.41, 1.572, -1.49, 2.28, 1.6, M.frame);
    plane('printPalm', 0.55, 0.85, -1.775, 1.845, 1.571, 0, M.printPalm, { cast: false });
    box('canvasAgave', -1.12, 1.76, 1.572, -0.78, 2.18, 1.6, M.frame);
    plane('printAgave', 0.32, 0.4, -0.95, 1.97, 1.571, 0, M.printAgave, { cast: false });
    box('canvasSea', -1.1, 1.3, 1.572, -0.8, 1.66, 1.6, M.frame);
    plane('printSea', 0.28, 0.34, -0.95, 1.48, 1.571, 0, M.printSea, { cast: false });
    disc('wickerPlate', 0.17, -2.1, 1.32, 1.585, 0, M.wicker, { cast: false });

    // Sarkıt lamba ve ray spotlar
    cyl('pendCord', -3.3, 2.1, 0.85, 0.008, 0.6, M.black, { cast: false });
    cyl('pendShade', -3.3, 1.86, 0.85, 0.34, 0.26, M.black2, { dt: 0.1, db: 0.34, cap: BABYLON.Mesh.NO_CAP });
    ell('bulb', -3.3, 1.9, 0.85, 0.08, 0.08, 0.08, M.bulb, { cast: false });
    box('track', 1.2, 2.665, -0.36, 2.8, 2.7, -0.32, M.black);
    [1.5, 2.0, 2.5].forEach((x, i) => {
      cyl('spotStem', x, 2.58, -0.34, 0.015, 0.09, M.black, { cast: false });
      const s = cyl('spot', x, 2.46, -0.34, 0.075, 0.14, M.black);
      s.rotation.z = -0.5 + i * 0.25; s.rotation.x = 0.35;
    });

    // ---------- Mutfak köşesi: çekmeceli katlanır masa, bitkiler ----------
    box('drawerBody', -3.75, 0, 0.55, -3.25, 0.72, 1.05, M.oak, CAM);
    box('drawerGap1', -3.74, 0.24, 0.545, -3.26, 0.25, 0.55, M.black);
    box('drawerGap2', -3.74, 0.48, 0.545, -3.26, 0.49, 0.55, M.black);
    box('nookTop', -4.05, 0.72, 0.5, -2.95, 0.75, 1.1, M.cabinet);
    box('nookLegL', -4.04, 0, 0.78, -4.0, 0.72, 0.82, M.cabinet);
    box('nookLegR', -3.0, 0, 0.78, -2.96, 0.72, 0.82, M.cabinet);
    col(-3.75, 0, 0.55, -3.25, 0.72, 1.05, true, 'drawers');
    col(-4.05, 0.72, 0.5, -2.95, 0.75, 1.1, true, 'nookTable');
    box('blanketPile', -3.95, 0.75, 0.6, -3.5, 0.84, 1.0, M.blueKnit);
    ell('blanketTop', -3.72, 0.84, 0.8, 0.45, 0.08, 0.4, M.blueKnit);
    col(-3.95, 0.75, 0.6, -3.5, 0.87, 1.0, true, 'blanket');
    cyl('pot1', -3.15, 0.75, 0.85, 0.16, 0.14, M.potWhite, { collide: true, jump: false });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2, l = ell('leaf', -3.15 + Math.cos(a) * 0.08, 1.0 + (i % 3) * 0.05, 0.85 + Math.sin(a) * 0.08, 0.07, 0.2, 0.025, i % 2 ? M.plant : M.plant2);
      l.rotation.y = -a; l.rotation.z = 0.5;
    }
    cyl('pot2', -3.0, 0.75, 0.6, 0.12, 0.1, M.terracotta);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      ell('gerLeaf', -3.0 + Math.cos(a) * 0.05, 0.89, 0.6 + Math.sin(a) * 0.05, 0.08, 0.03, 0.08, M.plant2);
      ell('gerFlower', -3.0 + Math.cos(a + 0.5) * 0.04, 0.95 + (i % 2) * 0.03, 0.6 + Math.sin(a + 0.5) * 0.04, 0.035, 0.035, 0.035, M.flower);
    }

    // Kedi su çeşmesi (tezgâhın önünde, yerde)
    cyl('fountain', -2.65, 0, 0.55, 0.24, 0.12, M.potWhite, { dt: 0.2 });
    cyl('fWater', -2.65, 0.12, 0.55, 0.19, 0.006, M.water, { cast: false });
    ell('fDome', -2.65, 0.13, 0.55, 0.08, 0.05, 0.08, M.potWhite);
    col(-2.77, 0, 0.43, -2.53, 0.14, 0.67, false, 'fountain');

    // ---------- Manzara: dairenin etrafında büyük bir silindir ----------
    const sky = BABYLON.MeshBuilder.CreateCylinder('view', { diameter: 90, height: 120, tessellation: 48, cap: BABYLON.Mesh.NO_CAP, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
    sky.position.set(0.5, 10, 0);
    const sm = new BABYLON.StandardMaterial('m_view', scene);
    sm.emissiveTexture = T.view; sm.diffuseColor = BABYLON.Color3.Black(); sm.specularColor = BABYLON.Color3.Black();
    sm.disableLighting = true; T.view.uScale = 2;
    sky.material = sm; sky.isPickable = false;

    // ---------- Devrilebilen eşyalar ----------
    const pushables = [];
    const C = (n, d, h, y, mt, o) => {
      o = o || {};
      const m = BABYLON.MeshBuilder.CreateCylinder(n, { diameterTop: o.dt != null ? o.dt : d, diameterBottom: o.db != null ? o.db : d, height: h, tessellation: o.tess || 14 }, scene);
      m.position.y = y; m.material = mt; return m;
    };
    const Bx = (n, w, h, d, y, mt) => { const m = BABYLON.MeshBuilder.CreateBox(n, { width: w, height: h, depth: d }, scene); m.position.y = y; m.material = mt; return m; };
    const Sp = (n, d, x, y, z, mt) => { const m = BABYLON.MeshBuilder.CreateSphere(n, { diameter: d, segments: 8 }, scene); m.position.set(x, y, z); m.material = mt; return m; };
    function pushable(name, kind, x, y0, z, dims, build) {
      const node = new BABYLON.TransformNode('p_' + name, scene), half = dims.h / 2;
      node.position.set(x, y0 + half, z);
      const meshes = build();
      meshes.forEach(m => { m.parent = node; m.isPickable = false; });
      pushables.push({
        name, kind, node, meshes, r: dims.r, half, lieHalf: dims.lie != null ? dims.lie : dims.r,
        vx: 0, vy: 0, vz: 0, grounded: true, sleep: true, upright: kind === 'cyl', counted: false,
        spin: 0, knocked: false, fallTop: y0, clink: !!dims.clink, homeY: y0,
        mass: dims.mass || 1, bounce: dims.bounce, noTask: !!dims.noTask,
        task: dims.task || 'Yere düşür: ' + name, msg: dims.msg || `Tak! ${name} yerde.`, floorItem: y0 < 0.01
      });
    }
    pushable('Su şişesi', 'cyl', 1.33, 0.45, 0.78, { r: 0.036, h: 0.27, clink: true }, () => [
      C('bBody', 0.07, 0.2, -0.035, M.bottle), C('bLabel', 0.072, 0.05, -0.02, M.blueCap),
      C('bNeck', 0.03, 0.04, 0.085, M.bottle, { db: 0.07 }), C('bCap', 0.032, 0.025, 0.12, M.blueCap)]);
    pushable('Kumanda', 'box', 1.1, 0.45, 0.62, { r: 0.085, h: 0.02 }, () => [
      Bx('remote', 0.045, 0.02, 0.17, 0, M.black), Bx('remoteBtn', 0.02, 0.004, 0.02, 0.011, M.red)]);
    pushable('Telefon', 'box', 1.25, 0.45, 0.86, { r: 0.08, h: 0.009 }, () => [
      Bx('phone', 0.075, 0.009, 0.15, 0, M.black), Bx('phoneScr', 0.068, 0.002, 0.14, 0.005, M.screen)]);
    pushable('Kupa', 'cyl', -1.2, 0.93, 1.22, { r: 0.045, h: 0.1, clink: true }, () => {
      const handle = BABYLON.MeshBuilder.CreateTorus('mugHandle', { diameter: 0.05, thickness: 0.01, tessellation: 12 }, scene);
      handle.rotation.x = Math.PI / 2; handle.position.x = 0.048; handle.material = M.mug;
      return [C('mug', 0.09, 0.1, 0, M.mug), handle];
    });
    pushable('Kâğıt havlu', 'roll', -1.0, 0.93, 1.15, { r: 0.11, h: 0.12 }, () => {
      const roll = C('towel', 0.12, 0.22, 0, M.paper, { tess: 18 }); roll.rotation.z = Math.PI / 2;
      const core = C('towelCore', 0.04, 0.222, 0, M.cardboard); core.rotation.z = Math.PI / 2;
      return [roll, core];
    });
    pushable('Kamera', 'cyl', -1.38, 0.93, 1.45, { r: 0.04, h: 0.11 }, () => [
      C('camBase', 0.07, 0.04, -0.035, M.mug), Sp('camHead', 0.075, 0, 0.018, 0, M.mug), Sp('camLens', 0.03, 0, 0.02, -0.03, M.black)]);
    pushable('Oyuncak figür', 'cyl', 3.2, 0.6, -2.05, { r: 0.03, h: 0.1 }, () => [
      C('figBody', 0.05, 0.06, -0.02, M.red), Sp('figHead', 0.045, 0, 0.028, 0, M.skin), C('figHat', 0.05, 0.012, 0.045, M.red)]);

    // Mutfak ve giriş (2. foto)
    pushable('Zeytinyağı', 'cyl', -4.36, 0.92, -3.03, { r: 0.035, h: 0.24, clink: true }, () => [
      C('oilBody', 0.065, 0.18, -0.03, M.oil), C('oilNeck', 0.025, 0.05, 0.085, M.oil, { db: 0.06 }), C('oilCap', 0.028, 0.02, 0.11, M.black)]);
    pushable('Portakal', 'ball', -4.12, 0.92, -2.18, { r: 0.037, h: 0.074, bounce: 0.35 }, () => [Sp('orangeP', 0.074, 0, 0, 0, M.orange), Sp('orangeStem', 0.012, 0, 0.036, 0, M.plant)]);
    pushable('Su bardağı', 'cyl', -4.2, 0.92, -1.98, { r: 0.035, h: 0.1, clink: true }, () => [C('tumbler', 0.07, 0.1, 0, M.glassCl, { db: 0.06 })]);
    pushable('Şarap kadehi', 'cyl', -4.2, 0.92, -1.3, { r: 0.04, h: 0.2, clink: true }, () => [
      C('wgFoot', 0.065, 0.006, -0.097, M.glassCl), C('wgStem', 0.008, 0.09, -0.05, M.glassCl), C('wgBowl', 0.08, 0.1, 0.05, M.glassCl, { db: 0.05 })]);
    pushable('Kırmızı matara', 'cyl', 0.3, 0, -3.3, { r: 0.04, h: 0.26, clink: true, task: 'Devir: Kırmızı matara', msg: 'Tangır! Matara devrildi.' }, () => [
      C('rbBody', 0.08, 0.2, -0.03, M.redBottle), C('rbNeck', 0.04, 0.04, 0.09, M.redBottle, { db: 0.075 }), C('rbCap', 0.042, 0.025, 0.12, M.steel)]);
    pushable('Su bidonu', 'cyl', -3.72, 0, -0.62, { r: 0.09, h: 0.34, mass: 4, bounce: 0.1, task: 'Devir: Su bidonu', msg: 'Güm! Su bidonu devrildi.' }, () => [
      C('jugBody', 0.18, 0.27, -0.035, M.bottle), C('jugLabel', 0.182, 0.07, -0.05, M.blueCap), C('jugNeck', 0.05, 0.05, 0.12, M.bottle, { db: 0.12 }),
      C('jugCap', 0.055, 0.025, 0.155, M.orange)]);

    // Oyun topu: yerde, vurunca yuvarlanır ve seker (görev değil, oyuncak)
    pushable('Oyun topu', 'ball', 2.45, 0, 0.1, { r: 0.035, h: 0.07, bounce: 0.6, noTask: true }, () => [
      Sp('toyBall', 0.07, 0, 0, 0, M.pink), Sp('toyDot', 0.022, 0.027, 0.012, 0, M.blueCap), Sp('toyDot', 0.022, -0.02, -0.018, 0.016, M.blueCap), Sp('toyDot', 0.022, 0, 0.014, -0.028, M.blueCap)]);

    // ---------- Statik parçaları malzemeye göre birleştir (daha az çizim çağrısı) ----------
    const groups = new Map();
    statics.forEach(s => {
      const key = s.mesh.material.uniqueId + '|' + (s.cam ? 1 : 0) + '|' + (s.cast ? 1 : 0);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(s);
    });
    const merged = [];
    groups.forEach(list => {
      const mesh = list.length === 1 ? list[0].mesh : BABYLON.Mesh.MergeMeshes(list.map(s => s.mesh), true, true);
      mesh.isPickable = list[0].cam;
      mesh.metadata = list[0].cam ? { camBlock: true } : null;
      mesh.freezeWorldMatrix();
      merged.push({ mesh, cast: list[0].cast });
    });

    return { boxes: dbgBoxes, mats: M, toy: { pivot: toyPivot, len: 0.26, meshes: [tStr, tBall] }, statics: merged, pushables, fountain: { x: -2.65, z: 0.55 }, sky, mirror: { mesh: mirror, mat: M.mirror, z: -3.466, x0: -2.76, x1: -1.34 } };
  };
})();
