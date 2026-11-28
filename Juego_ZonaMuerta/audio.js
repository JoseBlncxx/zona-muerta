'use strict';
/* =========================================================
   ZONA MUERTA - EFECTOS DE SONIDO EXTRA Y MÚSICA DINÁMICA
   Todo se genera con código (Web Audio), sin archivos de audio.
   ========================================================= */
Object.assign(Sfx, {
  lastCoin: 0, lastFlame: 0, lastArmor: 0, lastWood: 0, rain: null,
  applyVolumes() {
    if (!this.ctx) return;
    this.master.gain.value = settings.vol * settings.sfx * .7;
    if (Music.gain) Music.gain.gain.value = settings.vol * settings.music * .35;
  },
  vomit(pan, vol) {
    if (!this.ok() || vol < .03) return; const t = this.ctx.currentTime, o = this.out(vol, pan);
    this.nz(o, t, .45, 'lowpass', 700, 6, 1.1);
    const osc = this.ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.setValueAtTime(170, t); osc.frequency.exponentialRampToValueAtTime(60, t + .4);
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 22; const lg = this.ctx.createGain(); lg.gain.value = 40; lfo.connect(lg); lg.connect(osc.frequency);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(.45, t); g.gain.exponentialRampToValueAtTime(.001, t + .45);
    osc.connect(g); g.connect(o); osc.start(t); lfo.start(t); osc.stop(t + .5); lfo.stop(t + .5);
  },
  bark(pan, vol) { if (!this.ok() || vol < .03) return; const t = this.ctx.currentTime, o = this.out(vol, pan); for (let i = 0; i < 2; i++) { const s = t + i * .17; this.tone(o, s, .11, 'square', rand(380, 470), 170, .35); this.nz(o, s, .09, 'bandpass', 900, 2, .9); } },
  coin() { if (!this.ok()) return; const t = this.ctx.currentTime; if (t - this.lastCoin < .05) return; this.lastCoin = t; const o = this.out(.3); this.tone(o, t, .07, 'square', 1320, 0, .25); this.tone(o, t + .06, .16, 'square', 1760, 0, .25); },
  buy() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.4); [990, 1320, 1760, 2640].forEach((f, i) => this.tone(o, t + i * .06, .14, 'square', f, 0, .2)); },
  explode(vol) { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(1.3 * (vol || 1)); this.nz(o, t, .9, 'lowpass', 900, .7, 1.4); this.tone(o, t, .6, 'sine', 90, 25, 1.3); this.nz(o, t, .12, 'highpass', 2500, 1, .6); },
  launch() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.8); this.tone(o, t, .15, 'sine', 220, 70, .9); this.nz(o, t, .12, 'lowpass', 1200, 1, .6); },
  laser() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.35); this.tone(o, t, .08, 'sawtooth', 1800, 500, .3); },
  flame() { if (!this.ok()) return; const t = this.ctx.currentTime; if (t - this.lastFlame < .07) return; this.lastFlame = t; this.nz(this.out(.5), t, .15, 'bandpass', rand(400, 700), .8, .9); },
  allyShot(pan, vol) { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.45 * (vol || 1), pan); this.nz(o, t, .1, 'bandpass', 1900, .8, 1); this.tone(o, t, .06, 'sine', 160, 50, .5); },
  armor() { if (!this.ok()) return; const t = this.ctx.currentTime; if (t - this.lastArmor < .15) return; this.lastArmor = t; const o = this.out(.6); this.nz(o, t, .12, 'bandpass', 3200, 6, 1); this.tone(o, t, .2, 'triangle', 950, 700, .3); },
  adren() { if (!this.ok()) return; this.tone(this.out(.6), this.ctx.currentTime, .6, 'sawtooth', 200, 900, .2); this.heart(); },
  charge(pan, vol) { if (!this.ok()) return; this.groan(pan, Math.min(1.4, vol * 1.5), true); this.nz(this.out(vol, pan), this.ctx.currentTime, .5, 'lowpass', 300, 2, 1); },
  bossIntro() { if (!this.ok()) return; this.groan(0, 1.5, true); const t = this.ctx.currentTime, o = this.out(1); for (let i = 0; i < 4; i++) this.tone(o, t + i * .35, .3, 'sine', 70, 35, 1); },
  swish() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.6); this.nz(o, t, .18, 'bandpass', 2500, 1.5, 1); this.tone(o, t, .12, 'sine', 600, 200, .15); },
  shriek(pan, vol) {
    if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(Math.min(1.3, vol * 1.3), pan);
    const osc = this.ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.setValueAtTime(700, t); osc.frequency.linearRampToValueAtTime(1300, t + .3); osc.frequency.linearRampToValueAtTime(500, t + 1);
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 30; const lg = this.ctx.createGain(); lg.gain.value = 90; lfo.connect(lg); lg.connect(osc.frequency);
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.5, t + .1); g.gain.exponentialRampToValueAtTime(.001, t + 1.1);
    osc.connect(f); f.connect(g); g.connect(o); osc.start(t); lfo.start(t); osc.stop(t + 1.2); lfo.stop(t + 1.2);
  },
  beep(pan, vol) { if (!this.ok()) return; this.tone(this.out(vol, pan), this.ctx.currentTime, .07, 'square', 1500, 0, .3); },
  thunder() { if (!this.ok()) return; const t = this.ctx.currentTime + rand(.1, .6), o = this.out(1.2); this.nz(o, t, 2.2, 'lowpass', 220, .5, 1.5); this.nz(o, t, .3, 'lowpass', 1200, .5, .7); },
  wood() { if (!this.ok()) return; const t = this.ctx.currentTime; if (t - this.lastWood < .1) return; this.lastWood = t; const o = this.out(.7); this.nz(o, t, .25, 'bandpass', 700, 3, 1.2); this.tone(o, t, .15, 'square', 140, 60, .2); },
  unlock() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.6); this.click(t, 2400, .7); this.click(t + .12, 1600, .7); this.tone(o, t + .2, .3, 'triangle', 300, 150, .4); },
  chest() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.5); [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(o, t + i * .07, .3, 'triangle', f, 0, .5)); },
  achievement() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.5); [784, 988, 1175, 1568].forEach((f, i) => this.tone(o, t + i * .09, .35, 'square', f, 0, .18)); },
  levelUp() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.5); [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(o, t + i * .08, .25, 'triangle', f, 0, .5)); },
  rescue() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.5); [660, 880].forEach((f, i) => this.tone(o, t + i * .1, .25, 'sine', f, 0, .6)); },
  startRain(level) { // lluvia continua
    this.stopRain(); if (!this.ctx) return;
    const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = .4;
    const g = this.ctx.createGain(); g.gain.value = .12 * level; s.connect(f); f.connect(g); g.connect(this.master); s.start();
    this.rain = { s, g };
  },
  stopRain() { if (this.rain) { try { this.rain.s.stop(); } catch (e) { } this.rain = null; } },
});

/* ---------- música de fondo: tranquila al explorar, intensa con jefes y hordas ---------- */
const Music = {
  gain: null, nextT: 0, step: 0, intensity: 0, target: 0, timer: null, filter: null,
  start() {
    if (!Sfx.ctx || this.timer) return;
    const c = Sfx.ctx;
    this.gain = c.createGain(); this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 2200;
    this.filter.connect(this.gain); this.gain.connect(c.destination); Sfx.applyVolumes();
    this.nextT = c.currentTime + .1;
    this.timer = setInterval(() => this.tick(), 90);
  },
  setIntensity(x) { this.target = clamp(x, 0, 1); },
  tick() {
    const c = Sfx.ctx; if (!c || c.state !== 'running') return;
    this.intensity += (this.target - this.intensity) * .05;
    this.gain.gain.value = Sfx.muted ? 0 : settings.vol * settings.music * .35;
    if (Sfx.muted || settings.music <= 0) { this.nextT = c.currentTime + .1; return; }
    while (this.nextT < c.currentTime + .3) { this.play(this.step, this.nextT); this.nextT += 60 / (84 + this.intensity * 56) / 2; this.step++; }
  },
  play(s, t) {
    const c = Sfx.ctx, I = this.intensity, bar = (s >> 3) % 4, st = s % 8;
    const prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [52, 56, 59]]; // La menor, Fa, Do, Mi
    const hz = n => 440 * Math.pow(2, (n - 69) / 12), ch = prog[bar], dur = 60 / (84 + I * 56) / 2;
    const env = (node, a, d, v) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); node.connect(g); g.connect(this.filter); return g; };
    const osc = (type, f, a, d, v) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; env(o, a, d, v); o.start(t); o.stop(t + a + d + .05); };
    if (st === 0) ch.forEach(n => osc('triangle', hz(n), .4, dur * 8, .05)); // acordes suaves
    if (st === 0 || st === 3 || st === 6) osc('sine', hz(ch[0] - 24), .01, dur * 2.5, .28); // bajo
    if (I > .35) { // percusión cuando hay acción
      if (st === 0 || st === 4) { const o = c.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + .15); env(o, .005, .18, .5 * I); o.start(t); o.stop(t + .25); }
      if (st === 2 || st === 6) { const n = c.createBufferSource(); n.buffer = Sfx.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; n.connect(f); env(f, .002, .12, .25 * I); n.start(t, Math.random()); n.stop(t + .15); }
      if (st % 2 === 1) { const n = c.createBufferSource(); n.buffer = Sfx.noise; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; n.connect(f); env(f, .001, .04, .12 * I); n.start(t, Math.random()); n.stop(t + .06); }
    }
    if (I > .6) osc('square', hz(ch[st % 3] + 12 + (st > 3 ? 12 : 0)), .005, dur * .9, .04 * I); // arpegio tenso
  },
};

/* ---------- voz propia para cada tipo de zombi ---------- */
const VOICES = {
  normal: { f: [72, 105], dur: [.9, 1.3], wave: 'sawtooth', lp: 550, lfo: [5, 9], depth: .1, slide: .6 },
  runner: { f: [150, 210], dur: [.35, .55], wave: 'sawtooth', lp: 1500, lfo: [12, 18], depth: .15, slide: 1.4, noise: .6 },
  tank: { f: [36, 48], dur: [1.6, 2.1], wave: 'sawtooth', lp: 300, lfo: [3, 5], depth: .08, slide: .7 },
  spitter: { f: [80, 110], dur: [.8, 1.1], wave: 'sawtooth', lp: 650, lfo: [20, 26], depth: .35, slide: .8 },
  bomber: { f: [55, 70], dur: [.9, 1.2], wave: 'triangle', lp: 400, lfo: [14, 18], depth: .3, slide: 1, hiss: .5 },
  screamer: { f: [380, 520], dur: [.6, .9], wave: 'sawtooth', lp: 2200, lfo: [25, 30], depth: .08, slide: 1.3 },
  armored: { f: [58, 78], dur: [1, 1.3], wave: 'square', lp: 420, lfo: [6, 8], depth: .07, slide: .7, metal: true },
  golden: { f: [95, 125], dur: [1.1, 1.4], wave: 'sawtooth', lp: 800, lfo: [6, 9], depth: .12, slide: .7, echo: true },
};
Object.assign(Sfx, {
  engineNode: null,
  voice(cfg, pan, vol, pitch) {
    if (!this.ok() || vol < .03) return; const c = this.ctx, t = c.currentTime, o = this.out(Math.min(1.5, vol), pan);
    const base = rand(cfg.f[0], cfg.f[1]) * (pitch || 1), dur = rand(cfg.dur[0], cfg.dur[1]);
    const play = (t0, gainMul) => {
      const lp = c.createBiquadFilter(); lp.type = cfg.metal ? 'bandpass' : 'lowpass'; lp.frequency.value = cfg.metal ? 900 : cfg.lp; lp.Q.value = cfg.metal ? 6 : 3; lp.connect(o);
      const osc = c.createOscillator(); osc.type = cfg.wave;
      osc.frequency.setValueAtTime(base, t0); osc.frequency.linearRampToValueAtTime(base * rand(.85, 1.35), t0 + dur * .4); osc.frequency.linearRampToValueAtTime(base * cfg.slide, t0 + dur);
      const lfo = c.createOscillator(); lfo.frequency.value = rand(cfg.lfo[0], cfg.lfo[1]); const lg = c.createGain(); lg.gain.value = base * cfg.depth; lfo.connect(lg); lg.connect(osc.frequency);
      const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.6 * gainMul, t0 + .12); g.gain.exponentialRampToValueAtTime(.001, t0 + dur);
      osc.connect(g); g.connect(lp); osc.start(t0); lfo.start(t0); osc.stop(t0 + dur + .1); lfo.stop(t0 + dur + .1);
    };
    play(t, 1); if (cfg.echo) { play(t + .18, .4); play(t + .36, .15); }
    if (cfg.noise) this.nz(o, t, dur * .8, 'bandpass', 2500, 1, cfg.noise);
    if (cfg.hiss) this.nz(o, t, dur, 'highpass', 4000, 1, cfg.hiss);
  },
  zvoice(z, pan, vol) {
    if (z.t.dog) return this.bark(pan, vol);
    if (z.t.fly) return this.caw(pan, vol);
    if (z.type === 'boss') return this.roar(pan, vol, z.t.voice || 1);
    this.voice(z.golden ? VOICES.golden : (VOICES[z.type] || VOICES.normal), pan, vol);
  },
  roar(pan, vol, pitch) { // rugido de jefe: grave, largo y con distorsión
    if (!this.ok()) return; const c = this.ctx, t = c.currentTime, o = this.out(Math.min(1.6, vol * 1.4), pan);
    for (const mul of [1, 1.5, 2.02]) {
      const osc = c.createOscillator(); osc.type = 'sawtooth'; const f0 = 55 * pitch * mul;
      osc.frequency.setValueAtTime(f0 * .8, t); osc.frequency.linearRampToValueAtTime(f0 * 1.25, t + .5); osc.frequency.linearRampToValueAtTime(f0 * .6, t + 1.8);
      const lfo = c.createOscillator(); lfo.frequency.value = 11; const lg = c.createGain(); lg.gain.value = f0 * .12; lfo.connect(lg); lg.connect(osc.frequency);
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 4;
      const g = c.createGain(); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.45 / mul, t + .25); g.gain.exponentialRampToValueAtTime(.001, t + 2);
      osc.connect(f); f.connect(g); g.connect(o); osc.start(t); lfo.start(t); osc.stop(t + 2.1); lfo.stop(t + 2.1);
    }
    this.nz(o, t, 1.6, 'lowpass', 500, 1, .8);
  },
  caw(pan, vol) { if (!this.ok() || vol < .03) return; const t = this.ctx.currentTime, o = this.out(vol * .7, pan); for (let i = 0; i < 2; i++) { const s = t + i * .2; this.tone(o, s, .15, 'square', rand(850, 1000), 520, .25); this.nz(o, s, .12, 'bandpass', 1400, 3, .5); } },
  slam() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(1.5); this.tone(o, t, .7, 'sine', 70, 22, 1.4); this.nz(o, t, .9, 'lowpass', 400, .7, 1.4); this.nz(o, t, .2, 'bandpass', 1500, 1, .6); },
  siren() {
    if (!this.ok()) return; const c = this.ctx, t = c.currentTime, o = this.out(.45), osc = c.createOscillator(); osc.type = 'sawtooth';
    for (let i = 0; i < 4; i++) { osc.frequency.setValueAtTime(500, t + i * .8); osc.frequency.linearRampToValueAtTime(900, t + i * .8 + .4); osc.frequency.linearRampToValueAtTime(500, t + i * .8 + .8); }
    const g = c.createGain(); g.gain.setValueAtTime(.25, t); g.gain.setValueAtTime(.25, t + 3); g.gain.exponentialRampToValueAtTime(.001, t + 3.3);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; osc.connect(f); f.connect(g); g.connect(o); osc.start(t); osc.stop(t + 3.4);
  },
  plane() {
    if (!this.ok()) return; const c = this.ctx, t = c.currentTime, o = this.out(.6), s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.linearRampToValueAtTime(900, t + 1.5); f.frequency.linearRampToValueAtTime(200, t + 3.5);
    const g = c.createGain(); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.9, t + 1.5); g.gain.linearRampToValueAtTime(.001, t + 3.5);
    s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + 3.6);
  },
  freeze() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.6); [2400, 3000, 3600].forEach((f, i) => this.tone(o, t + i * .05, .4, 'triangle', f, f * .7, .2)); this.nz(o, t, .5, 'highpass', 5000, 1, .5); },
  smoke() { if (!this.ok()) return; this.nz(this.out(.6), this.ctx.currentTime, 1.4, 'bandpass', 1200, .5, .7); },
  whoosh() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.8); this.nz(o, t, .8, 'lowpass', 900, 1, 1.2); this.tone(o, t, .5, 'sawtooth', 120, 60, .2); },
  zap(pan, vol) { if (!this.ok() || vol < .05) return; const t = this.ctx.currentTime, o = this.out(vol * .5, pan); this.nz(o, t, .12, 'highpass', 3000, 1, 1); this.tone(o, t, .1, 'square', 1800, 300, .2); },
  crash() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.8); this.nz(o, t, .3, 'bandpass', 600, 1, 1.2); this.tone(o, t, .2, 'square', 200, 60, .3); },
  clunk() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.7); this.tone(o, t, .15, 'square', 300, 120, .3); this.nz(o, t, .1, 'lowpass', 900, 2, .8); },
  meow() { if (!this.ok()) return; this.tone(this.out(.35), this.ctx.currentTime, .45, 'triangle', 700, 520, .5); },
  hoot() { if (!this.ok()) return; const t = this.ctx.currentTime, o = this.out(.4); this.tone(o, t, .25, 'sine', 420, 380, .6); this.tone(o, t + .35, .4, 'sine', 400, 340, .6); },
  engine(on, k) { // motor continuo del vehículo
    if (!this.ctx) return;
    if (on && !this.engineNode) { const c = this.ctx, osc = c.createOscillator(); osc.type = 'sawtooth'; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; const g = c.createGain(); g.gain.value = 0; osc.connect(f); f.connect(g); g.connect(this.master); osc.start(); this.engineNode = { osc, g }; }
    if (!on && this.engineNode) { try { this.engineNode.osc.stop(); } catch (e) { } this.engineNode = null; return; }
    if (this.engineNode) { this.engineNode.osc.frequency.value = 40 + k * 90; this.engineNode.g.gain.value = this.muted ? 0 : .07 + k * .08; }
  },
});
