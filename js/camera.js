// Üçüncü şahıs takip kamerası: kedinin arkasında durur, duvara girmez.
(function () {
  const KG = window.KG = window.KG || {};

  KG.FollowCam = class {
    constructor(scene) {
      this.scene = scene;
      this.cam = new BABYLON.UniversalCamera('cam', new BABYLON.Vector3(0.5, 1, -3), scene);
      this.cam.minZ = 0.03; this.cam.maxZ = 300; this.cam.fov = 1.0;
      this.cam.inputs.clear();
      this.yaw = 0; this.pitch = 0.32; this.dist = 1.5; this.cur = 1.5;
      this.target = null;
      this.ray = new BABYLON.Ray(BABYLON.Vector3.Zero(), new BABYLON.Vector3(0, 0, 1), 1);
      this.pred = m => !!(m.metadata && m.metadata.camBlock);
    }
    update(dt, cat, inp) {
      const C = KG.clamp;
      this.yaw += inp.lookX * 0.006;
      this.pitch = C(this.pitch + inp.lookY * 0.0045, -0.1, 1.3);
      this.dist = C(this.dist + inp.zoom * 0.18, 0.6, 3.2);
      // Kedi yürürken ve oyuncu kamerayı çevirmiyorken kamera yavaşça arkasına geçer
      if (cat.speed > 0.3 && !cat.jump && performance.now() - inp.lastLook > 1500)
        this.yaw += KG.angDiff(cat.yaw, this.yaw) * Math.min(1, dt * 0.8);

      const want = new BABYLON.Vector3(cat.pos.x, cat.pos.y + 0.3, cat.pos.z);
      if (!this.target) this.target = want.clone();
      else BABYLON.Vector3.LerpToRef(this.target, want, 1 - Math.exp(-dt * 10), this.target);

      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
      const dir = new BABYLON.Vector3(-Math.sin(this.yaw) * cp, sp, -Math.cos(this.yaw) * cp);
      let d = this.dist;
      this.ray.origin.copyFrom(this.target); this.ray.direction.copyFrom(dir); this.ray.length = d + 0.25;
      const hit = this.scene.pickWithRay(this.ray, this.pred, false);
      if (hit && hit.hit) d = Math.max(0.22, Math.min(d, hit.distance - 0.2));
      this.cur = d < this.cur ? d : this.cur + (d - this.cur) * Math.min(1, dt * 3);

      const p = this.target.add(dir.scale(this.cur));
      p.y = C(p.y, 0.06, 2.62);
      this.cam.position.copyFrom(p);
      this.cam.setTarget(this.target);
    }
  };
})();
