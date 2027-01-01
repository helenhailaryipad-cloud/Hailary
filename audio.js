'use strict';
// Sound and music (2026-12-16, Settings "Sound"; the game had no audio at all). Everything is synthesized with Web Audio,
// no sound files: short effects (tap, hit, crit, pet zap, hurt, reward, pull, level up, win, lose) and a calm ambient music loop
// (five place themes: calm, battle, nature, play, magic; see `themes` / `place`). Volumes 0-100 live in the device settings
// (`WowSettings` keys `sound`, `music`). The context starts on the first touch (iPad rule), stops while the page is hidden or
// power saving is on. Hooks wrap existing game functions once all scripts have loaded (`wowAudioHook`).
const WowAudio = {
  ctx: null, fx: null, mus: null, out: null, last: {}, musicOn: false, cur: null, timer: 0,
  gap: { tap: 60, hit: 110, crit: 150, zap: 220, hurt: 180, reward: 250, coin: 120, pull: 300, levelup: 800, win: 800, lose: 800, open: 120 },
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
  // one key of the piano at home (midi number); the background music waits while she plays (ydTuneStop brings it back)
  piano(m, vol) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.vol('sound')) return; const f = 440 * 2 ** ((m - 69) / 12);
    try { this.mus.gain.setTargetAtTime(0, this.ctx.currentTime, .25); this.tone(f, 1.5, { vol, type: 'triangle' }); this.tone(f * 2, .7, { vol: vol * .28 }); this.tone(f * 4, .16, { vol: vol * .1 }); } catch { /* audio is never worth a crash */ }
  },
  // ---- effects ----
  sfx(name) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.vol('sound')) return;
    const now = Date.now(); if (now - (this.last[name] || 0) < (this.gap[name] || 60)) return; this.last[name] = now;
    try { (this.kit[name] || (() => {})).call(this); } catch { /* audio is never worth a crash */ }
  },
  kit: {
    tap() { this.tone(1150, .05, { vol: .07, to: 800 }); },
    open() { this.tone(660, .09, { vol: .06, type: 'triangle', to: 990 }); },
    hit() { this.noise(.07, { f: 1700, q: 1.2, vol: .11 }); this.tone(190, .09, { vol: .11, to: 85 }); },
    crit() { this.noise(.1, { f: 2400, q: .9, vol: .2 }); this.tone(220, .12, { vol: .2, to: 80 }); this.tone(1400, .16, { vol: .07, type: 'triangle', to: 2100, at: .02 }); },
    // the hammer of the Forge: a soft blow, then the metal rings
    forge() { this.noise(.05, { f: 3200, q: 1.1, vol: .12, at: .17 }); this.tone(240, .1, { vol: .14, to: 110, at: .17 }); this.tone(1760, .5, { vol: .07, type: 'triangle', at: .18 }); this.tone(2637, .4, { vol: .035, type: 'triangle', at: .19 }); },
    zap() { this.tone(1600, .08, { vol: .03, type: 'triangle', to: 900 }); },
    hurt() { this.tone(150, .16, { vol: .17, to: 62 }); this.noise(.12, { filter: 'lowpass', f: 600, vol: .1 }); },
    coin() { this.tone(1976, .08, { vol: .07, type: 'triangle' }); this.tone(2637, .16, { vol: .06, type: 'triangle', at: .07 }); },
    reward() { this.notes([1047, 1319, 1568], .075, { vol: .07, type: 'triangle', dur: .22 }); },
    pull() { this.noise(.45, { f: 400, fTo: 4200, q: 1.4, vol: .07 }); this.notes([784, 1047, 1319, 1568, 2093], .06, { vol: .06, type: 'triangle', at: .3, dur: .35 }); },
    levelup() { this.notes([523, 659, 784, 1047, 1319], .08, { vol: .09, type: 'triangle', dur: .3 }); this.notes([2093, 2637, 3136], .05, { vol: .035, at: .42, dur: .4 }); },
    win() { this.notes([523, 659, 784], .11, { vol: .1, type: 'triangle', dur: .22 }); this.tone(1047, .7, { vol: .1, type: 'triangle', at: .33, a: .02 }); this.tone(523, .7, { vol: .06, at: .33, a: .02 }); this.notes([2093, 2637], .06, { vol: .03, at: .45, dur: .5 }); },
    pour() { this.noise(.5, { f: 900, fTo: 300, q: .8, vol: .05 }); this.tone(520, .08, { vol: .04, type: 'triangle', to: 780, at: .35 }); },
    flap() { this.noise(.12, { f: 700, fTo: 1600, q: .7, vol: .05 }); },
    pick() { this.tone(1865, .06, { vol: .05, type: 'triangle', to: 2489 }); this.tone(3322, .09, { vol: .025, type: 'triangle', at: .04 }); },
    quake() { this.noise(.55, { filter: 'lowpass', f: 420, fTo: 90, vol: .22 }); this.tone(70, .5, { vol: .16, to: 38 }); this.noise(.12, { f: 2200, q: .8, vol: .08 }); },
    stomp() { this.tone(110, .28, { vol: .26, to: 40 }); this.noise(.2, { filter: 'lowpass', f: 500, fTo: 120, vol: .16 }); },
    pass() { this.tone(1320, .06, { vol: .045, type: 'triangle', to: 1760 }); },
    star() { this.tone(1568, .05, { vol: .08, type: 'triangle', to: 2349 }); this.tone(3136, .12, { vol: .04, type: 'triangle', at: .04 }); },
    prism() { this.notes([1319, 1760, 2093, 2637], .045, { vol: .07, type: 'triangle', dur: .18 }); },
    pop() { this.noise(.16, { f: 1200, fTo: 300, q: .9, vol: .2 }); this.tone(520, .14, { vol: .14, to: 140 }); this.tone(1800, .08, { vol: .05, type: 'triangle', to: 900, at: .02 }); },
    lose() { this.notes([392, 330, 262], .2, { vol: .08, dur: .4 }); this.tone(196, .8, { vol: .05, at: .6, a: .05 }); },
  },
  // ---- music: one theme per place (2026-12-16, user: "on fishing another tune starts at once, the dungeons have battle music, it
  // keeps changing"). Themes: calm (home and rooms), battle (fights, wars), nature (fishing, garden, pool, map), play (mini games),
  // magic (Star Rites, summons, shops, fashion). A theme change cross-fades over about a second (old notes fade on their own gain).
  N: { A2: 110, Bb2: 116.5, C3: 130.8, D3: 146.8, E3: 164.8, F3: 174.6, G3: 196, A3: 220, Bb3: 233.1, C4: 261.6, D4: 293.7, E4: 329.6,
    F4: 349.2, G4: 392, A4: 440, Bb4: 466.2, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880, C6: 1046.5, D6: 1174.7, E6: 1318.5 },
  themes: {
    calm: { beat: .5, per: 8, chords: [['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'C4', 'E4'], ['G3', 'B3', 'D4']], scale: ['A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'],
      pad: ['triangle', .05, 900], lead: ['sine', .045, 1.1, .7, .25] },
    battle: { beat: .2, per: 16, chords: [['D3', 'A3', 'D4'], ['Bb2', 'F3', 'Bb3'], ['C3', 'G3', 'C4'], ['A2', 'E3', 'A3']], scale: ['D5', 'E5', 'F5', 'G5', 'A5', 'C6', 'D6'],
      pad: ['sawtooth', .04, 650], lead: ['square', .035, .22, .45, .12], bass: [1, 0, 1, 1, 0, 1, 1, 0], drums: true },
    nature: { beat: .6, per: 8, chords: [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']], scale: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'],
      pad: ['sine', .045, 700], lead: ['flute', .05, 1.4, .4, .08], bell: true },
    play: { beat: .26, per: 8, chords: [['C4', 'E4', 'G4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4']], scale: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'],
      pad: ['triangle', .05, 1200], lead: ['triangle', .08, .2, .8, .5], bass: [1, 0, 0, 0, 1, 0, 0, 0], hat: true },
    magic: { beat: .4, per: 8, chords: [['F3', 'A3', 'C4', 'E4'], ['E3', 'G3', 'B3', 'D4'], ['D3', 'F3', 'A3', 'C4'], ['C3', 'E3', 'G3', 'B3']], scale: [],
      pad: ['triangle', .04, 1500], arp: true },
  },
  // which theme a screen plays
  place: {
    battle: ['dungeon', 'gallop', 'cloudWar', 'cityContest', 'isleArena', 'siege', 'realms', 'cityHunting', 'titans'],
    nature: ['skyflight', 'fishing', 'cards', 'garden', 'gathering', 'yard', 'walk', 'sewing', 'museum', 'treasure', 'worldMap', 'pier', 'cityExplore'],
    play: ['games', 'bakery', 'racers', 'pairs', 'cascade', 'merge', 'jungle', 'burrow', 'blocks', 'petal', 'glide', 'dash', 'glass', 'party', 'defense', 'defenseLobby', 'vale'],
    magic: ['rites', 'citySummon', 'wishwell', 'topup', 'festTop', 'shop', 'eliteSale', 'wingAtelier', 'citySupreme', 'patron', 'huntHall', 'bossWheel', 'fashion', 'pact', 'vow', 'titles', 'grace'],
  },
  restful: { calm: 1, nature: 1, magic: 1 }, playS: 150, restS: 90,
  themeFor(screenId) { for (const k in this.place) if (this.place[k].includes(screenId)) return k; return 'calm'; },
  hz(n) { return this.N[n] || (n === 'B3' ? 246.9 : n === 'B2' ? 123.5 : 440); },
  musicCheck() {
    const want = !!this.ctx && this.vol('music') > 0 && !this.quiet();
    if (want && !this.musicOn) {
      this.musicOn = true; this.cur = null;
      if (!this.echo) { const c = this.ctx, d = c.createDelay(1); d.delayTime.value = .42; const fb = c.createGain(); fb.gain.value = .35; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.mus); this.echo = d; }
      this.timer = setInterval(() => this.musicTick(), 200); this.musicTick();
    } else if (!want && this.musicOn) { this.musicOn = false; clearInterval(this.timer); this.timer = 0; if (this.cur) { this.fadeOut(this.cur); this.cur = null; } }
  },
  fadeOut(run) { const t = this.ctx.currentTime; run.g.gain.cancelScheduledValues(t); run.g.gain.setTargetAtTime(0, t, .35); setTimeout(() => { try { run.g.disconnect(); } catch { /* */ } }, 4000); },
  startTheme(name) {
    const c = this.ctx, g = c.createGain(), t = c.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(1, t + .25, .45); g.connect(this.mus);
    if (this.cur) this.fadeOut(this.cur);
    this.cur = { name, th: this.themes[name], g, step: 0, next: t + .3, t0: t };
  },
  musicTick() {
    if (!this.ctx || !this.musicOn) return;
    if (this.quiet()) { this.musicCheck(); if (this.ctx.state === 'running') this.ctx.suspend().catch(() => {}); return; }
    const scr = (typeof document !== 'undefined' && document.body && document.body.dataset.screen) || 'home', want = this.themeFor(scr);
    if (!this.cur || this.cur.name !== want) this.startTheme(want);
    const c = this.ctx, run = this.cur, th = run.th;
    // calm themes breathe: about 2.5 min of music, then 1.5 min of quiet, so the tune does not wear on the ear
    if (run.rest) { if (c.currentTime >= run.rest) this.startTheme(want); return; }
    if (this.restful[want] && c.currentTime - run.t0 > this.playS) { const g = run.g.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 1.2); run.rest = t + this.restS; return; }
    if (run.next < c.currentTime) run.next = c.currentTime + .05;
    while (run.next < c.currentTime + 1) { this.playStep(run, th, run.step, run.next); run.step++; run.next += th.beat; }
  },
  playStep(run, th, i, t) {
    const per = th.per, ch = th.chords[Math.floor(i / per) % th.chords.length].map(n => this.hz(n)), pos = i % per, beat = th.beat;
    const seed = Math.sin(i * 12.9898 + th.beat * 7) * 43758.5453, r = seed - Math.floor(seed);
    if (pos === 0) ch.forEach((f, k) => this.pad(run, th, f, t, beat * per, k));
    if (th.bass && th.bass[pos % th.bass.length]) this.bass(run, th, ch[0] / 2, t, beat * .9);
    if (th.drums) { if (pos % 8 === 0 || pos % 8 === 6) this.kick(run, t); if (pos % 8 === 4) this.snare(run, t); if (pos % 2 === 1) this.hat(run, t, .012); }
    if (th.hat && pos % 2 === 1) this.hat(run, t, .008);
    if (th.lead) { const [, , , on, off] = th.lead; if (pos % 2 === 0 ? r < on : r < off) this.lead(run, th, this.hz(th.scale[Math.floor(r * 997) % th.scale.length]), t); }
    if (th.bell && pos % 8 === 5 && r < .5) this.bellNote(run, this.hz(['C6', 'E6', 'G5'][Math.floor(r * 3)]), t);
    if (th.arp) { const up = ch.concat(ch.map(f => f * 2)), n = up[pos % up.length] * 2; this.chime(run, n, t); }
  },
  voice(run, type, f, t, dur, vol, cut, a = .01, echo = false) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); let out = o;
    if (type === 'flute') { o.type = 'sine'; const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 5.2; lg.gain.value = f * .006; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t + dur + .1); }
    else o.type = type;
    o.frequency.value = f;
    if (cut) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cut; o.connect(lp); out = lp; }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    out.connect(g); g.connect(run.g); if (echo && this.echo) g.connect(this.echo); o.start(t); o.stop(t + dur + .1);
  },
  pad(run, th, f, t, dur, k) {
    const c = this.ctx, [type, vol, cut] = th.pad, g = c.createGain(), o = c.createOscillator(), lp = c.createBiquadFilter();
    o.type = type; o.frequency.value = f; o.detune.value = (k - 1) * 6; lp.type = 'lowpass'; lp.frequency.value = cut;
    const att = Math.min(1.4, dur / 4);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - .8)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .5);
    o.connect(lp); lp.connect(g); g.connect(run.g); o.start(t); o.stop(t + dur + .6);
  },
  lead(run, th, f, t) { const [type, vol, dur] = th.lead; this.voice(run, type, f, t, dur, vol, type === 'square' ? 1800 : 0, type === 'flute' ? .08 : .01, true); },
  bass(run, th, f, t, dur) { this.voice(run, th.drums ? 'sawtooth' : 'triangle', f, t, dur, th.drums ? .085 : .09, th.drums ? 420 : 0, .01); },
  bellNote(run, f, t) { this.voice(run, 'triangle', f, t, 2.2, .025, 0, .005, true); this.voice(run, 'sine', f * 2.01, t, 1.2, .01, 0, .005); },
  chime(run, f, t) { this.voice(run, 'sine', f, t, .9, .028, 0, .005, true); this.voice(run, 'triangle', f * 2, t, .35, .008, 0, .005); },
  kick(run, t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .005); g.gain.exponentialRampToValueAtTime(0.0001, t + .22);
    o.connect(g); g.connect(run.g); o.start(t); o.stop(t + .25);
  },
  noiseBuf() { if (!this.nb) { const c = this.ctx, n = c.sampleRate * .3 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.nb = b; } return this.nb; },
  snare(run, t) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .8;
    g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .16);
    s.connect(f); f.connect(g); g.connect(run.g); s.start(t); s.stop(t + .2);
  },
  hat(run, t, vol) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf(); f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + .05);
    s.connect(f); f.connect(g); g.connect(run.g); s.start(t); s.stop(t + .07);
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
