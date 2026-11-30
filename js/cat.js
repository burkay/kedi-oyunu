// Tekir kedi: basit şekillerden (küre, kapsül, koni) yapılmış, kodla canlandırılmış model.
// İleride Blender'dan gelen gerçek bir modelle değiştirilebilir; update() arayüzü aynı kalır.
(function () {
  const KG = window.KG = window.KG || {};
  const V = (x, y, z) => new BABYLON.Vector3(x, y, z);
  const lerp = (a, b, t) => a + (b - a) * t;

  KG.createCat = function (scene, tabbyTex) {
    function mat(n, hex, o) {
      o = o || {};
      const m = new BABYLON.StandardMaterial(n, scene);
      m.diffuseColor = BABYLON.Color3.FromHexString(hex);
      const s = o.spec != null ? o.spec : 0.04;
      m.specularColor = new BABYLON.Color3(s, s, s);
      if (o.power) m.specularPower = o.power;
      if (o.emissive) m.emissiveColor = BABYLON.Color3.FromHexString(o.emissive);
      if (o.tex) m.diffuseTexture = o.tex;
      return m;
    }
    // Çizgili doku sadece gövdede (kürenin kutupları göğüs/kalçanın içinde kalır),
    // diğer parçalar düz kürk: yoksa kutuplarda "hedef tahtası" deseni çıkıyor.
    const stripe = mat('catStripe', '#ffffff', { tex: tabbyTex });
    const fur = mat('catFur', '#ffffff', { tex: KG.canvasTex(scene, 't_furPlain', 128, 128, KG.draw.furPlain) });
    const furDark = mat('catFurDark', '#5a4c3f');
    const whiteM = mat('catWhite', '#efe8dc');
    const pinkM = mat('catPink', '#d68d93');
    const eyeM = mat('catEye', '#b5c23a', { spec: 0.9, power: 128, emissive: '#2c3408' });
    const darkM = mat('catDark', '#0d0d0d', { spec: 0.6, power: 96 });

    const root = new BABYLON.TransformNode('cat', scene);
    // Pivot kalçada: oturunca gövde kalçanın etrafında döner
    const pivot = new BABYLON.TransformNode('catPivot', scene);
    pivot.parent = root; pivot.position.set(0, 0.2, -0.13);
    const meshes = [];
    const P = (x, y, z) => V(x, y - 0.2, z + 0.13); // gövde koordinatı -> pivot koordinatı

    function sph(n, parent, pos, sc, m, seg) {
      const s = BABYLON.MeshBuilder.CreateSphere(n, { diameter: 1, segments: seg || 10 }, scene);
      s.parent = parent; s.position.copyFrom(pos); s.scaling.copyFrom(sc); s.material = m; s.isPickable = false;
      meshes.push(s); return s;
    }

    // Gövde (küre x ekseninde 90° döndürüldü ki çizgiler gövdenin etrafında halka olsun)
    const body = sph('cBody', pivot, P(0, 0.2, 0), V(0.15, 0.42, 0.165), stripe, 16);
    body.rotation.x = Math.PI / 2;
    sph('cChest', pivot, P(0, 0.205, 0.12), V(0.16, 0.17, 0.17), fur);
    sph('cHips', pivot, P(0, 0.21, -0.12), V(0.165, 0.17, 0.17), fur);
    sph('cChestW', pivot, P(0, 0.16, 0.175), V(0.1, 0.12, 0.07), whiteM);
    sph('cNeck', pivot, P(0, 0.265, 0.18), V(0.1, 0.11, 0.1), fur);

    // Kafa
    const head = new BABYLON.TransformNode('cHead', scene);
    head.parent = pivot; head.position.copyFrom(P(0, 0.32, 0.225));
    sph('cSkull', head, V(0, 0, 0), V(0.13, 0.115, 0.12), fur, 16);
    for (const s of [-1, 0, 1]) { // alında tekir çizgileri
      const st = sph('cBrow', head, V(0.016 * s, 0.045, 0.03), V(0.008, 0.012, 0.045), furDark, 6);
      st.rotation.x = -0.9;
    }
    sph('cCheeks', head, V(0, -0.022, 0.018), V(0.135, 0.075, 0.1), fur);
    sph('cMuzL', head, V(-0.014, -0.03, 0.055), V(0.04, 0.035, 0.035), whiteM);
    sph('cMuzR', head, V(0.014, -0.03, 0.055), V(0.04, 0.035, 0.035), whiteM);
    sph('cChin', head, V(0, -0.047, 0.045), V(0.03, 0.02, 0.025), whiteM);
    sph('cNose', head, V(0, -0.012, 0.072), V(0.018, 0.012, 0.012), pinkM);
    for (const s of [-1, 1]) {
      sph('cEye', head, V(0.031 * s, 0.012, 0.05), V(0.03, 0.03, 0.022), eyeM);
      sph('cPupil', head, V(0.031 * s, 0.012, 0.061), V(0.008, 0.024, 0.006), darkM, 8);
      const ear = BABYLON.MeshBuilder.CreateCylinder('cEar', { diameterTop: 0, diameterBottom: 0.06, height: 0.065, tessellation: 4 }, scene);
      ear.parent = head; ear.position.set(0.042 * s, 0.058, -0.008); ear.rotation.z = -0.32 * s; ear.scaling.z = 0.5;
      ear.material = fur; ear.isPickable = false; meshes.push(ear);
      const inner = BABYLON.MeshBuilder.CreateCylinder('cEarIn', { diameterTop: 0, diameterBottom: 0.038, height: 0.045, tessellation: 4 }, scene);
      inner.parent = head; inner.position.set(0.042 * s, 0.052, 0.0); inner.rotation.z = -0.32 * s; inner.scaling.z = 0.4;
      inner.material = pinkM; inner.isPickable = false;
    }
    const lines = [];
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) lines.push([V(0.022 * s, -0.03, 0.068), V(0.12 * s, -0.02 + k * 0.015, 0.05 + k * 0.004)]);
    const whisk = BABYLON.MeshBuilder.CreateLineSystem('cWhisk', { lines }, scene);
    whisk.color = new BABYLON.Color3(0.95, 0.95, 0.92); whisk.alpha = 0.6; whisk.parent = head; whisk.isPickable = false;

    // Bacaklar (omuz/kalça noktasından dönerler)
    function leg(n, x, z, back) {
      const node = new BABYLON.TransformNode(n, scene);
      node.parent = pivot; node.position.copyFrom(P(x, 0.19, z));
      const cap = BABYLON.MeshBuilder.CreateCapsule(n + 'c', { radius: back ? 0.027 : 0.024, height: 0.2, tessellation: 8, subdivisions: 1 }, scene);
      cap.parent = node; cap.position.y = -0.09; cap.material = fur; cap.isPickable = false; meshes.push(cap);
      sph(n + 'p', node, V(0, -0.183, 0.012), V(0.045, 0.028, 0.058), whiteM, 8);
      if (back) sph(n + 't', node, V(0, -0.02, -0.012), V(0.075, 0.12, 0.1), fur);
      return node;
    }
    const legs = { fl: leg('lFL', -0.045, 0.135, false), fr: leg('lFR', 0.045, 0.135, false), bl: leg('lBL', -0.05, -0.14, true), br: leg('lBR', 0.05, -0.14, true) };

    // Kuyruk: 10 halkalı zincir
    const tail = [];
    let parent = pivot;
    for (let i = 0; i < 10; i++) {
      const nd = new BABYLON.TransformNode('tail' + i, scene);
      nd.parent = parent; nd.position.copyFrom(i === 0 ? P(0, 0.235, -0.3) : V(0, 0, -0.036));
      const d = 0.042 - i * 0.0013;
      const seg = BABYLON.MeshBuilder.CreateCapsule('tailS' + i, { radius: d / 2, height: 0.058, tessellation: 8, subdivisions: 1 }, scene);
      seg.parent = nd; seg.position.z = -0.018; seg.rotation.x = Math.PI / 2;
      seg.material = (i % 2 || i === 9) ? furDark : fur; seg.isPickable = false; meshes.push(seg);
      tail.push(nd); parent = nd;
    }

    let phase = 0, t = 0, walkW = 0, sit = 0, air = 0, dk = 0;
    function update(dt, st) {
      t += dt;
      const k = r => Math.min(1, dt * r);
      walkW += ((st.speed > 0.06 ? 1 : 0) - walkW) * k(8);
      air += ((st.airborne ? 1 : 0) - air) * k(14);
      sit += ((st.idle > 2.2 ? 1 : 0) - sit) * k(3);
      dk += ((st.drinkT > 0 ? 1 : 0) - dk) * k(6);
      const mw = st.meowT > 0 ? Math.sin(Math.PI * Math.min(1, (0.8 - st.meowT) / 0.8)) : 0;
      const sw = st.swatT > 0 ? Math.sin(Math.PI * Math.min(1, (0.35 - st.swatT) / 0.35)) : 0;
      const run = KG.clamp((st.speed - 1.6) / 1.3, 0, 1);

      // Yürürken çapraz bacaklar birlikte (tırıs), koşarken ön ve arka çiftler birlikte (dörtnal)
      phase += dt * st.speed * 11;
      const amp = (0.5 + 0.3 * run) * walkW, s0 = Math.sin(phase), s1 = -s0;
      let fl = s0 * amp, bl = s1 * amp, fr = lerp(s1, s0, run) * amp, br = lerp(s0, s1, run) * amp;
      fl = lerp(fl, -0.9, air); fr = lerp(fr, -0.8, air); bl = lerp(bl, 0.85, air); br = lerp(br, 0.75, air);
      fl += 0.5 * sit; fr += 0.5 * sit; bl -= 0.8 * sit; br -= 0.8 * sit;
      fr = lerp(fr, -1.55, sw); // pati
      legs.fl.rotation.x = fl; legs.fr.rotation.x = fr; legs.bl.rotation.x = bl; legs.br.rotation.x = br;

      pivot.rotation.x = -0.5 * sit + 0.22 * dk;
      pivot.position.y = 0.2 - 0.11 * sit - 0.03 * dk + Math.abs(Math.sin(phase)) * 0.012 * walkW;
      head.rotation.x = 0.55 * dk - 0.35 * mw + 0.35 * sit;
      head.rotation.y = Math.sin(t * 0.6) * 0.35 * sit + Math.sin(t * 1.7) * 0.05;
      head.rotation.z = Math.sin(t * 0.4) * 0.08 * sit;
      body.scaling.z = 0.165 * (1 + 0.025 * Math.sin(t * 3.2)); // nefes

      for (let i = 0; i < tail.length; i++) {
        const nd = tail[i];
        nd.rotation.x = i === 0
          ? lerp(lerp(0.35, 1.15, walkW), 0.2, air) * (1 - sit) + 0.45 * sit
          : lerp(lerp(-0.1, i < 6 ? 0.05 : -0.26, walkW), 0.02, air) * (1 - sit) + 0.03 * sit;
        nd.rotation.y = Math.sin(t * 2.1 - i * 0.5) * 0.12 * (1 - sit) * (1 - 0.5 * walkW) + 0.26 * sit * (i > 0 ? 1 : 0);
      }
      const L = st.land || 0;
      root.scaling.set(1 + 0.08 * L, 1 - 0.18 * L, 1 + 0.08 * L);
    }

    return { root, meshes, update };
  };
})();
