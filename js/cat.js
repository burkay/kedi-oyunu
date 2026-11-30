// Sele: ince yapılı dişi siyah kedi. Amber gözler (dikey yarık göz bebeği), büyük kulaklar
// (içi pembemsi), uzun beyaz bıyıklar, göğüste küçük beyaz leke. Basit şekillerden yapılır,
// kodla canlandırılır. İleride Blender'dan gelen gerçek bir modelle değiştirilebilir; update() arayüzü aynı kalır.
(function () {
  const KG = window.KG = window.KG || {};
  const V = (x, y, z) => new BABYLON.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t;

  KG.createCat = function (scene, furTex) {
    function mat(n, hex, o) {
      o = o || {};
      const m = new BABYLON.StandardMaterial(n, scene);
      m.diffuseColor = BABYLON.Color3.FromHexString(hex);
      const s = o.spec != null ? o.spec : 0.04;
      m.specularColor = new BABYLON.Color3(s, s, s);
      if (o.power) m.specularPower = o.power;
      if (o.emissive) m.emissiveColor = BABYLON.Color3.FromHexString(o.emissive);
      if (o.tex) m.diffuseTexture = o.tex;
      if (o.alpha != null) m.alpha = o.alpha;
      return m;
    }
    // Siyah kürk: hafif parlak + kenarlarda soluk parıltı (fresnel). Fotoğraflardaki gibi
    // ışık kenarlardan kayar; yoksa siyah kedi koyu zeminde düz bir siluete döner.
    const fur = mat('catFur', '#ffffff', { tex: furTex, spec: 0.22, power: 20 });
    fur.emissiveColor = new BABYLON.Color3(0.02, 0.018, 0.02);
    fur.emissiveFresnelParameters = new BABYLON.FresnelParameters();
    fur.emissiveFresnelParameters.leftColor = new BABYLON.Color3(0.16, 0.15, 0.17);
    fur.emissiveFresnelParameters.rightColor = BABYLON.Color3.Black();
    fur.emissiveFresnelParameters.power = 2.2; fur.emissiveFresnelParameters.bias = 0.05;
    const whiteM = mat('catWhite', '#cfcac4');
    const noseM = mat('catNose', '#262022', { spec: 0.45, power: 60 });
    const earIn = mat('catEarIn', '#4e3437', { spec: 0.08 });
    const mouthM = mat('catMouth', '#b0646c', { spec: 0.3 });
    const socketM = mat('catSocket', '#0b0909', { spec: 0.2 });
    const irisM = mat('catIris', '#ffffff', { tex: KG.canvasTex(scene, 't_catEye', 128, 128, KG.draw.catEye), emissive: '#3a2a08' });
    const corneaM = mat('catCornea', '#000000', { spec: 1, power: 300, alpha: 0.22 });

    const root = new BABYLON.TransformNode('cat', scene);
    // Pivot kalçada: oturunca gövde kalçanın etrafında döner
    const pivot = new BABYLON.TransformNode('catPivot', scene);
    pivot.parent = root; pivot.position.set(0, 0.2, -0.13);
    const meshes = [];
    const P = (x, y, z) => V(x, y - 0.2, z + 0.13); // gövde koordinatı -> pivot koordinatı
    const node = (n, parent, pos) => { const t = new BABYLON.TransformNode(n, scene); t.parent = parent; t.position.copyFrom(pos); return t; };

    function sph(n, parent, pos, sc, m, seg) {
      const s = BABYLON.MeshBuilder.CreateSphere(n, { diameter: 1, segments: seg || 12 }, scene);
      s.parent = parent; s.position.copyFrom(pos); s.scaling.copyFrom(sc); s.material = m; s.isPickable = false;
      meshes.push(s); return s;
    }

    // ---------- Gövde: ince, beli hafif içe kıvrık ----------
    const body = sph('cBody', pivot, P(0, 0.19, 0), V(0.118, 0.138, 0.4), fur, 18);
    sph('cChest', pivot, P(0, 0.198, 0.115), V(0.122, 0.148, 0.16), fur, 14);
    sph('cHips', pivot, P(0, 0.205, -0.125), V(0.13, 0.148, 0.16), fur, 14);
    // Boyun: göğüsten kafaya yumuşak geçiş (ayrı top gibi görünmesin)
    const neck = sph('cNeck', pivot, P(0, 0.25, 0.195), V(0.092, 0.125, 0.115), fur, 14);
    neck.rotation.x = -0.75;
    sph('cNeck2', pivot, P(0, 0.285, 0.215), V(0.08, 0.09, 0.09), fur, 12);
    sph('cChestW', pivot, P(0, 0.205, 0.19), V(0.016, 0.022, 0.012), whiteM, 8); // küçük beyaz tutam

    // ---------- Kafa: küçük, elmacık kemikleri belirgin, kısa burun ----------
    const head = node('cHead', pivot, P(0, 0.312, 0.245));
    sph('cSkull', head, V(0, 0, 0), V(0.1, 0.088, 0.094), fur, 20);
    sph('cCheeks', head, V(0, -0.018, 0.012), V(0.108, 0.062, 0.078), fur, 14);
    sph('cBridge', head, V(0, -0.004, 0.042), V(0.024, 0.022, 0.03), fur, 10);
    for (const s of [-1, 1]) sph('cPad', head, V(0.011 * s, -0.027, 0.045), V(0.029, 0.025, 0.028), fur, 10);
    sph('cNose', head, V(0, -0.013, 0.0555), V(0.016, 0.011, 0.01), noseM, 10);
    sph('cMouthIn', head, V(0, -0.031, 0.03), V(0.018, 0.01, 0.022), mouthM, 8); // ağız içi: yalnızca çene açılınca görünür
    const jaw = node('cJaw', head, V(0, -0.034, 0.028));
    sph('cJawM', jaw, V(0, -0.006, 0.012), V(0.026, 0.013, 0.03), fur, 10);

    // Gözler: koyu yuva + amber iris (yarık göz bebeği) + parlak kornea. Göz kırpma: grup y ölçeği.
    const eyes = [];
    for (const s of [-1, 1]) {
      const e = node('cEye', head, V(0.022 * s, 0.008, 0.04));
      e.rotation.y = 0.32 * s; e.rotation.z = -0.15 * s; // hafif dışa ve yukarı: badem göz
      sph('cSocket', e, V(0, 0, 0), V(0.025, 0.02, 0.015), socketM, 12);
      const iris = BABYLON.MeshBuilder.CreateDisc('cIris', { radius: 0.0106, tessellation: 24 }, scene);
      iris.parent = e; iris.position.z = 0.0071; iris.scaling.y = 0.88; iris.rotation.y = Math.PI; iris.material = irisM; iris.isPickable = false; meshes.push(iris);
      sph('cCornea', e, V(0, 0, 0.005), V(0.023, 0.019, 0.011), corneaM, 12);
      eyes.push(e);
    }
    // Kulaklar: büyük, ince, içi pembemsi
    const ears = [];
    for (const s of [-1, 1]) {
      const e = node('cEar', head, V(0.032 * s, 0.026, -0.004)); // taban kafatasının içine gömülü: arada boşluk kalmasın
      e.rotation.z = -0.42 * s; e.rotation.y = -0.25 * s;
      const out = BABYLON.MeshBuilder.CreateCylinder('cEarO', { diameterTop: 0, diameterBottom: 0.072, height: 0.064, tessellation: 4 }, scene);
      out.parent = e; out.position.y = 0.03; out.rotation.y = Math.PI / 4; out.scaling.z = 0.42; out.material = fur; out.isPickable = false; meshes.push(out);
      const inn = BABYLON.MeshBuilder.CreateCylinder('cEarI', { diameterTop: 0, diameterBottom: 0.052, height: 0.05, tessellation: 4 }, scene);
      inn.parent = e; inn.position.set(0, 0.028, 0.008); inn.rotation.y = Math.PI / 4; inn.scaling.z = 0.3; inn.material = earIn; inn.isPickable = false;
      ears.push(e);
    }
    // Bıyıklar: yanaklardan 5'er uzun beyaz kıl + gözlerin üstünde 2'şer
    const lines = [];
    for (const s of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const a = V(0.022 * s, -0.028 + k * 0.002, 0.052), dy = (k - 2) * 0.018;
        lines.push([a, V(0.085 * s, -0.025 + dy * 0.6, 0.06), V(0.15 * s, -0.035 + dy, 0.035)]);
      }
      for (let k = 0; k < 2; k++) lines.push([V(0.022 * s, 0.026, 0.042), V(0.055 * s, 0.04 + k * 0.008, 0.05 + k * 0.006)]);
    }
    const whisk = BABYLON.MeshBuilder.CreateLineSystem('cWhisk', { lines }, scene);
    whisk.color = new BABYLON.Color3(0.96, 0.96, 0.94); whisk.alpha = 0.75; whisk.parent = head; whisk.isPickable = false;

    // ---------- Bacaklar: uzun ve ince (omuz/kalça noktasından dönerler) ----------
    function leg(n, x, z, back) {
      const nd = node(n, pivot, P(x, 0.19, z));
      const cap = BABYLON.MeshBuilder.CreateCapsule(n + 'c', { radius: back ? 0.021 : 0.019, height: 0.2, tessellation: 10, subdivisions: 1 }, scene);
      cap.parent = nd; cap.position.y = -0.09; cap.material = fur; cap.isPickable = false; meshes.push(cap);
      sph(n + 'p', nd, V(0, -0.184, 0.01), V(0.036, 0.022, 0.046), fur, 10);
      if (back) sph(n + 't', nd, V(0, -0.03, -0.008), V(0.064, 0.125, 0.095), fur);
      else sph(n + 'u', nd, V(0, -0.025, 0), V(0.05, 0.09, 0.06), fur);
      return nd;
    }
    const legs = { fl: leg('lFL', -0.04, 0.13, false), fr: leg('lFR', 0.04, 0.13, false), bl: leg('lBL', -0.045, -0.14, true), br: leg('lBR', 0.045, -0.14, true) };

    // ---------- Kuyruk: uzun, ince, uca doğru sivrilen 12 halkalı zincir ----------
    const tail = [], NT = 12;
    let parent = pivot;
    for (let i = 0; i < NT; i++) {
      const nd = node('tail' + i, parent, i === 0 ? P(0, 0.225, -0.24) : V(0, 0, -0.029));
      const r = 0.017 - i * 0.0006;
      const seg = BABYLON.MeshBuilder.CreateCapsule('tailS' + i, { radius: r, height: 0.046, tessellation: 10, subdivisions: 1 }, scene);
      seg.parent = nd; seg.position.z = -0.015; seg.rotation.x = Math.PI / 2;
      seg.material = fur; seg.isPickable = false; meshes.push(seg);
      tail.push(nd); parent = nd;
    }
    const TK = 10 / NT; // eski 10 halkalı ayarları aynı toplam kıvrıma ölçekler

    let phase = 0, t = 0, walkW = 0, sit = 0, lie = 0, air = 0, dk = 0, blinkT = 2 + Math.random() * 3, blink = 0, earT = 3;
    function update(dt, st) {
      t += dt;
      const k = r => Math.min(1, dt * r);
      walkW += ((st.speed > 0.06 ? 1 : 0) - walkW) * k(8);
      air += ((st.airborne ? 1 : 0) - air) * k(14);
      sit += ((st.idle > 2.2 ? 1 : 0) - sit) * k(3);
      lie += ((st.idle > 9 ? 1 : 0) - lie) * k(1.5); // uzun süre beklerse "somun" gibi yatar
      dk += ((st.drinkT > 0 ? 1 : 0) - dk) * k(6);
      const sitW = sit * (1 - lie);
      const mw = st.meowT > 0 ? Math.sin(Math.PI * Math.min(1, (0.8 - st.meowT) / 0.8)) : 0;
      const sw = st.swatT > 0 ? Math.sin(Math.PI * Math.min(1, (0.35 - st.swatT) / 0.35)) : 0;
      const run = KG.clamp((st.speed - 1.6) / 1.3, 0, 1);

      // Yürürken çapraz bacaklar birlikte (tırıs), koşarken ön ve arka çiftler birlikte (dörtnal)
      phase += dt * st.speed * 11;
      const amp = (0.5 + 0.3 * run) * walkW, s0 = Math.sin(phase), s1 = -s0;
      let fl = s0 * amp, bl = s1 * amp, fr = lerp(s1, s0, run) * amp, br = lerp(s0, s1, run) * amp;
      fl = lerp(fl, -0.9, air); fr = lerp(fr, -0.8, air); bl = lerp(bl, 0.85, air); br = lerp(br, 0.75, air);
      fl += 0.5 * sitW; fr += 0.5 * sitW; bl -= 0.8 * sitW; br -= 0.8 * sitW;
      fl += 1.45 * lie; fr += 1.45 * lie; bl -= 1.35 * lie; br -= 1.35 * lie; // patiler göğsün altına
      fr = lerp(fr, -1.55, sw); // pati
      legs.fl.rotation.x = fl; legs.fr.rotation.x = fr; legs.bl.rotation.x = bl; legs.br.rotation.x = br;

      pivot.rotation.x = -0.5 * sitW + 0.22 * dk;
      pivot.position.y = 0.2 - 0.11 * sitW - 0.105 * lie - 0.03 * dk + Math.abs(Math.sin(phase)) * 0.012 * walkW;
      head.rotation.x = 0.55 * dk - 0.35 * mw + 0.35 * sitW + 0.1 * lie;
      head.rotation.y = Math.sin(t * 0.6) * 0.35 * sitW + Math.sin(t * 0.35) * 0.25 * lie + Math.sin(t * 1.7) * 0.05;
      head.rotation.z = Math.sin(t * 0.4) * 0.08 * sitW;
      jaw.rotation.x = 0.55 * mw; // miyavlarken ağız açılır
      body.scaling.y = 0.138 * (1 + 0.025 * Math.sin(t * 3.2)); // nefes

      // Göz kırpma; yatarken gözler yarı kapalı (uykulu)
      blinkT -= dt;
      if (blinkT <= 0) { blink = 0.14; blinkT = 2.5 + Math.random() * 4; }
      if (blink > 0) blink -= dt;
      const lid = blink > 0 ? 0.12 : 1 - 0.55 * lie;
      for (const e of eyes) e.scaling.y += (lid - e.scaling.y) * k(30);
      // Kulak seğirmesi
      earT -= dt;
      const tw = earT < 0 && earT > -0.15 ? 0.35 : 0;
      if (earT < -0.15) earT = 2 + Math.random() * 5;
      ears[0].rotation.x = -0.15 * mw; ears[1].rotation.x = -0.15 * mw - tw;

      for (let i = 0; i < tail.length; i++) {
        const nd = tail[i];
        nd.rotation.x = i === 0
          ? lerp(lerp(0.35, 1.15, walkW), 0.2, air) * (1 - sit) + 0.45 * sitW + 0.25 * lie
          : (lerp(lerp(-0.1, i < 7 ? 0.05 : -0.26, walkW), 0.02, air) * (1 - sit) + 0.03 * sit) * TK;
        nd.rotation.y = (Math.sin(t * 2.1 - i * 0.5) * 0.12 * (1 - sit) * (1 - 0.5 * walkW) + 0.26 * sit * (i > 0 ? 1 : 0)) * TK
          + 0.12 * lie * (i > 0 ? 1 : 0);
      }
      const L = st.land || 0;
      root.scaling.set(1 + 0.08 * L, 1 - 0.18 * L, 1 + 0.08 * L);
    }

    return { root, meshes, update };
  };
})();
