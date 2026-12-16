'use strict';
// Sound and music (2026-12-16, Settings "Sound"; the game had no audio at all). Everything is synthesized with Web Audio,
// no sound files: short effects (tap, hit, crit, pet zap, hurt, reward, pull, level up, win, lose) and a calm ambient music loop
// (pad chords + a soft plucked pentatonic melody through an echo). Volumes 0-100 live in the device settings
// (`WowSettings` keys `sound`, `music`). The context starts on the first touch (iPad rule), stops while the page is hidden or
// power saving is on. Hooks wrap existing game functions once all scripts have loaded (`wowAudioHook`).
const WowAudio = {
  ctx: null, fx: null, mus: null, out: null, last: {}, musicOn: false, musicNext: 0, musicStep: 0, timer: 0,
  gap: { tap: 60, hit: 85, crit: 120, zap: 140, hurt: 180, reward: 250, coin: 120, pull: 300, levelup: 800, win: 800, lose: 800, open: 120 },
  vol(k) { try { const v = WowSettings.get()[k]; return Math.max(0, Math.min(100, v == null ? 0 : v)) / 100; } catch { return 0; } },
  unlock() {
    if (typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!this.ctx) {
      try { this.ctx = new AC(); } catch { return; }
      const c = this.ctx, comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(c.destination);
      this.out = comp; this.fx = c.createGain(); this.fx.connect(comp); this.mus = c.createGain(); this.mus.connect(comp);
      this.apply();
    }
    if (this.ctx.state === 'suspended' && !this.quiet()) this.ctx.resume().catch(() => {});
    this.musicCheck();
  },
  quiet() { return (typeof document !== 'undefined' && document.hidden) || (typeof setIdleOn !== 'undefined' && setIdleOn); },
  apply() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.fx.gain.setTargetAtTime(this.vol('sound') * .9, t, .05);
    this.mus.gain.setTargetAtTime(this.vol('music') * .5, t, .3);
    this.musicCheck();
  },
  // ---- building blocks ----
  tone(f, dur, o = {}) {
    const c = this.ctx, t = c.currentTime + (o.at || 0), g = c.createGain(), osc = c.createOscillator();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const v = o.vol == null ? .2 : o.vol, a = o.a || .005;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || this.fx); osc.start(t); osc.stop(t + dur + .05);
  },
  noise(dur, o = {}) {
    const c = this.ctx, t = c.currentTime + (o.at || 0), n = Math.max(1, Math.floor(c.sampleRate * dur)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = o.filter || 'bandpass'; f.frequency.setValueAtTime(o.f || 1500, t); if (o.fTo) f.frequency.exponentialRampToValueAtTime(o.fTo, t + dur); f.Q.value = o.q || 1;
    const v = o.vol == null ? .2 : o.vol; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.fx); s.start(t); s.stop(t + dur + .02);
  },
  notes(list, step, o = {}) { list.forEach((f, i) => this.tone(f, o.dur || step * 1.6, Object.assign({}, o, { at: (o.at || 0) + i * step }))); },
  // ---- effects ----
  sfx(name) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.vol('sound')) return;
    const now = Date.now(); if (now - (this.last[name] || 0) < (this.gap[name] || 60)) return; this.last[name] = now;
    try { (this.kit[name] || (() => {})).call(this); } catch { /* audio is never worth a crash */ }
  },
  kit: {
    tap() { this.tone(1150, .05, { vol: .07, to: 800 }); },
    open() { this.tone(660, .09, { vol: .06, type: 'triangle', to: 990 }); },
    hit() { this.noise(.07, { f: 1700, q: 1.2, vol: .16 }); this.tone(190, .09, { vol: .16, to: 85 }); },
    crit() { this.noise(.1, { f: 2400, q: .9, vol: .2 }); this.tone(220, .12, { vol: .2, to: 80 }); this.tone(1400, .16, { vol: .07, type: 'triangle', to: 2100, at: .02 }); },
    zap() { this.tone(1600, .08, { vol: .045, type: 'triangle', to: 900 }); },
    hurt() { this.tone(150, .16, { vol: .17, to: 62 }); this.noise(.12, { filter: 'lowpass', f: 600, vol: .1 }); },
    coin() { this.tone(1976, .08, { vol: .07, type: 'triangle' }); this.tone(2637, .16, { vol: .06, type: 'triangle', at: .07 }); },
    reward() { this.notes([1047, 1319, 1568], .075, { vol: .07, type: 'triangle', dur: .22 }); },
    pull() { this.noise(.45, { f: 400, fTo: 4200, q: 1.4, vol: .07 }); this.notes([784, 1047, 1319, 1568, 2093], .06, { vol: .06, type: 'triangle', at: .3, dur: .35 }); },
    levelup() { this.notes([523, 659, 784, 1047, 1319], .08, { vol: .09, type: 'triangle', dur: .3 }); this.notes([2093, 2637, 3136], .05, { vol: .035, at: .42, dur: .4 }); },
    win() { this.notes([523, 659, 784], .11, { vol: .1, type: 'triangle', dur: .22 }); this.tone(1047, .7, { vol: .1, type: 'triangle', at: .33, a: .02 }); this.tone(523, .7, { vol: .06, at: .33, a: .02 }); this.notes([2093, 2637], .06, { vol: .03, at: .45, dur: .5 }); },
    lose() { this.notes([392, 330, 262], .2, { vol: .08, dur: .4 }); this.tone(196, .8, { vol: .05, at: .6, a: .05 }); },
  },
  // ---- music: Am - F - C - G, 4 s a chord, pad + soft plucks through an echo ----
  chords: [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 261.6, 329.6], [196, 246.9, 293.7]],
  scale: [440, 523.3, 587.3, 659.3, 784, 880, 1046.5],
  musicCheck() {
    const want = !!this.ctx && this.vol('music') > 0 && !this.quiet();
    if (want && !this.musicOn) {
      this.musicOn = true; this.musicNext = this.ctx.currentTime + .2; this.musicStep = 0;
      if (!this.echo) { const c = this.ctx, d = c.createDelay(1); d.delayTime.value = .42; const fb = c.createGain(); fb.gain.value = .35; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.mus); this.echo = d; }
      this.timer = setInterval(() => this.musicTick(), 250);
    } else if (!want && this.musicOn) { this.musicOn = false; clearInterval(this.timer); this.timer = 0; }
  },
  musicTick() {
    if (!this.ctx || !this.musicOn) return;
    if (this.quiet()) { this.musicCheck(); if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); return; }
    const c = this.ctx, beat = .5; // 120 steps of a half second = one loop of 16 s per chord cycle
    while (this.musicNext < c.currentTime + 1.2) {
      const t = this.musicNext, i = this.musicStep, ch = this.chords[Math.floor(i / 8) % 4];
      if (i % 8 === 0) ch.forEach((f, k) => this.pad(f, t, beat * 8, k));
      const seed = Math.sin(i * 12.9898) * 43758.5453, r = seed - Math.floor(seed);
      if (i % 2 === 0 ? r < .7 : r < .25) { const pick = this.scale[Math.floor(r * 997) % this.scale.length]; this.pluck(pick, t); }
      this.musicStep++; this.musicNext += beat;
    }
  },
  pad(f, t, dur, k) {
    const c = this.ctx, g = c.createGain(), o = c.createOscillator(), lp = c.createBiquadFilter();
    o.type = 'triangle'; o.frequency.value = f; o.detune.value = (k - 1) * 6; lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + 1.4); g.gain.setValueAtTime(.05, t + dur - 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .6);
    o.connect(lp); lp.connect(g); g.connect(this.mus); o.start(t); o.stop(t + dur + .7);
  },
  pluck(f, t) {
    const c = this.ctx, g = c.createGain(), o = c.createOscillator();
    o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.045, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(g); g.connect(this.mus); g.connect(this.echo); o.start(t); o.stop(t + 1.2);
  },
};
function wowSfx(name) { WowAudio.sfx(name); }

// Wrap game functions so they make their sound (no edits inside every system).
function wowAudioHook() {
  if (wowAudioHook.done || typeof window === 'undefined') return; wowAudioHook.done = true;
  const wrap = (name, before) => { const f = window[name]; if (typeof f !== 'function') return; window[name] = function () { try { before.apply(this, arguments); } catch { /* */ } return f.apply(this, arguments); }; };
  wrap('resultShow', o => wowSfx(o && o.win ? 'win' : o && o.win === false ? 'lose' : 'reward'));
  wrap('battleDamage', (a, burst, kind) => wowSfx(kind === 'pet' ? 'zap' : burst || kind === 'crit' ? 'crit' : 'hit'));
  wrap('enemyStrike', () => { const g = typeof game !== 'undefined' ? game : null; if (g && !g.ended && !(g.evade > 0)) wowSfx('hurt'); });
  wrap('bagGain', () => wowSfx('reward'));
  wrap('summonShow', () => wowSfx('pull'));
  wrap('ritePull', () => wowSfx('pull'));
  wrap('popup', () => wowSfx('open'));
  const g0 = window.gain;
  if (typeof g0 === 'function') window.gain = function () { let L = 0; try { L = level(); } catch { /* */ } const r = g0.apply(this, arguments); try { if (level() > L) setTimeout(() => wowSfx('levelup'), 250); else if (r && r.gold > 0) wowSfx('coin'); } catch { /* */ } return r; };
  document.addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('button')) wowSfx('tap'); }, true);
}
if (typeof document !== 'undefined' && document.addEventListener && typeof window !== 'undefined') {
  ['pointerdown', 'touchend', 'keydown'].forEach(e => document.addEventListener(e, () => WowAudio.unlock(), true));
  document.addEventListener('visibilitychange', () => { if (!WowAudio.ctx) return; if (document.hidden) { WowAudio.musicCheck(); WowAudio.ctx.suspend().catch(() => {}); } else WowAudio.unlock(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(wowAudioHook, 0)); else setTimeout(wowAudioHook, 0);
}
