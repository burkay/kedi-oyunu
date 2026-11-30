// Sesler Web Audio ile sentezleniyor (ses dosyası yok).
// iOS'ta ses ancak kullanıcı dokununca başlayabilir: init() "Başla" butonundan çağrılır.
(function () {
  const KG = window.KG = window.KG || {};

  KG.Audio = {
    ctx: null, master: null, noise: null,
    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.9; this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 2, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
      this.ambience();
    },
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    _noise() { const s = this.ctx.createBufferSource(); s.buffer = this.noise; return s; },
    _env(g, t, peak, attack, decay) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    },
    // Uzaktan gelen şehir uğultusu
    ambience() {
      const c = this.ctx, s = this._noise(); s.loop = true;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
      const g = c.createGain(); g.gain.value = 0.03;
      s.connect(f); f.connect(g); g.connect(this.master); s.start();
    },
    meow() {
      const c = this.ctx; if (!c) return;
      const t = c.currentTime, p = 0.9 + Math.random() * 0.25;
      const o = c.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(380 * p, t);
      o.frequency.linearRampToValueAtTime(720 * p, t + 0.16);
      o.frequency.linearRampToValueAtTime(820 * p, t + 0.3);
      o.frequency.exponentialRampToValueAtTime(420 * p, t + 0.7);
      const lfo = c.createOscillator(); lfo.frequency.value = 7;
      const lg = c.createGain(); lg.gain.value = 12; lfo.connect(lg); lg.connect(o.frequency);
      // "mi-yaav": ağız açılıp kapanıyormuş gibi formant süpürmesi
      const f1 = c.createBiquadFilter(); f1.type = 'bandpass'; f1.Q.value = 4;
      f1.frequency.setValueAtTime(700, t); f1.frequency.linearRampToValueAtTime(1800, t + 0.2); f1.frequency.linearRampToValueAtTime(900, t + 0.7);
      const f2 = c.createBiquadFilter(); f2.type = 'bandpass'; f2.Q.value = 6;
      f2.frequency.setValueAtTime(2600, t); f2.frequency.linearRampToValueAtTime(1200, t + 0.7);
      const f2g = c.createGain(); f2g.gain.value = 0.5;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55, t + 0.06);
      g.gain.setValueAtTime(0.55, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
      o.connect(f1); o.connect(f2); f2.connect(f2g); f1.connect(g); f2g.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + 0.8); lfo.start(t); lfo.stop(t + 0.8);
    },
    thud(v) {
      const c = this.ctx; if (!c) return;
      const t = c.currentTime, s = this._noise();
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500 + v * 600;
      const g = c.createGain(); this._env(g, t, 0.2 + 0.5 * v, 0.005, 0.17);
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + 0.2);
      const o = c.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.15);
      const og = c.createGain(); this._env(og, t, 0.05 + 0.3 * v, 0.004, 0.15);
      o.connect(og); og.connect(this.master); o.start(t); o.stop(t + 0.17);
    },
    clink(v) {
      const c = this.ctx; if (!c) return;
      const t = c.currentTime;
      [1850, 2710, 3920].forEach((fq, i) => {
        const o = c.createOscillator(); o.frequency.value = fq * (0.95 + Math.random() * 0.1);
        const g = c.createGain(); this._env(g, t, (0.12 + 0.18 * v) / (i + 1), 0.004, 0.35 + 0.2 * v);
        o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.6);
      });
      this.thud(v * 0.5);
    },
    pat() { this.thud(0.06); },
    // Mırlama: alçak gürültü, saniyede ~26 kez açılıp kapanan ses (nefes alıp verir gibi iki dalga)
    purr(sec) {
      const c = this.ctx; if (!c) return;
      const t = c.currentTime, d = sec || 2.2, s = this._noise(); s.loop = true;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260;
      const am = c.createGain(); am.gain.value = 0.5;
      const lfo = c.createOscillator(); lfo.frequency.value = 26;
      const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < Math.ceil(d / 1.1); i++) {
        const t0 = t + i * 1.1;
        g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.35); g.gain.exponentialRampToValueAtTime(0.15, t0 + 1.05);
      }
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.2);
      s.connect(f); f.connect(am); am.connect(g); g.connect(this.master);
      s.start(t, Math.random()); s.stop(t + d + 0.3); lfo.start(t); lfo.stop(t + d + 0.3);
    },
    lap() {
      const c = this.ctx; if (!c) return;
      for (let i = 0; i < 7; i++) {
        const t = c.currentTime + 0.15 + i * 0.26, s = this._noise();
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400 + Math.random() * 400; f.Q.value = 5;
        const g = c.createGain(); this._env(g, t, 0.25, 0.01, 0.06);
        s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + 0.08);
      }
    },
    swish() {
      const c = this.ctx; if (!c) return;
      const t = c.currentTime, s = this._noise();
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2;
      f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2500, t + 0.15);
      const g = c.createGain(); this._env(g, t, 0.12, 0.03, 0.14);
      s.connect(f); f.connect(g); g.connect(this.master); s.start(t, Math.random()); s.stop(t + 0.2);
    },
  };
})();
