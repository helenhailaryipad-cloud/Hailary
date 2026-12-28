'use strict';
// Treasure Gallop (2026-12-28), the second kind of dungeon the player walks through herself. User: "so that they are not the same: there it was Rage; here you simply collect
// chests, small and big ones, first the blue, then golden or another colour, against the clock: the more you collected the better. No super rewards. And at the end a boss."
// She rides her own mount over a meadow (finger = where to ride): 15 s blue chests, 15 s golden, 15 s violet. A small chest is worth 1 / 2 / 3, a big winged one three times
// that but it flies off again soon. Every chest is hers the moment it opens; what she collected decides how rich the boss's prize is (`marks`, `prize`). The boss is fought
// by the stage engine (stagefight.js, a run with `gl`), always Auto, never lost. The run is used with the first chest; a boss who was not fought yet waits (`boss`).
// Optional save S.gallop {day, used, best, runs, boss: points|null, n}. All numbers are placeholders.
const Gallop = {
  free: 2, secs: 15, worth: [1, 2, 3], bigMul: 3, keep: [4, 5, 5], life: 7, bigLife: 4.6, bigEvery: 4.4, opening: [1.1, 2],
  marks: [20, 40, 60, 78],
  kinds: ['Blue', 'Golden', 'Violet'], gives: ['Crystals', 'Gold', 'Star shards'],
  // the boss's prize by the marks she reached (0 ... 4)
  prize: [{ chest1: 1 }, { chest1: 2 }, { chest1: 2, evoOre: 1 }, { chest2: 1, chest1: 2, evoOre: 1 }, { chest2: 2, evoOre: 2, ascendShard: 1 }],
  day: (now = Date.now()) => Math.floor(now / 864e5),
  state(s, now = Date.now()) { const v = s.gallop ??= { day: 0, used: 0, best: 0, runs: 0, boss: null, n: 0 }, d = this.day(now); if (v.day !== d) { v.day = d; v.used = 0; } return v; },
  total(s) { return this.free + (typeof Patron !== 'undefined' ? Patron.perk(s, 'realmFree') : 0); },
  left(s, now = Date.now()) { const v = s.gallop; return Math.max(0, this.total(s) - (v && v.day === this.day(now) ? v.used : 0)); },
  due(s, now) { return s.gallop?.boss != null || this.left(s, now) > 0; },
  step(p) { return this.marks.filter(m => p >= m).length; },
  // what `p` points of one colour pay at hero level L
  pay(L, k, p) { return k === 0 ? { stone: Math.round(p * (.4 + L / 500)) } : k === 1 ? { gold: Math.round(p * (40 + L * .3)) } : { shard: Math.floor(p * (.12 + L / 4000)) }; },
  valid(v) {
    if (v === undefined) return true; const i = (x, b) => Number.isInteger(x) && x >= 0 && x <= b;
    return !!v && typeof v === 'object' && i(v.day, 1e7) && i(v.used, 99) && i(v.best, 9999) && i(v.runs, 1e7) && (v.boss === null || i(v.boss, 9999)) && i(v.n, 1e7);
  },
  // --- the ride, without pictures: a field of w x h, positions are the feet
  create(w, h, rng = Math.random) { const g = { w, h, t: 0, rng, box: [], sum: [0, 0, 0], cnt: [0, 0, 0], big: 0, next: [0, 0], x: w / 2, y: h * .5, vx: 0, vy: 0, dir: 1, tx: null, ty: null, sp: Math.sqrt(w * h) * .92, B: Math.min(h * .24, w * .35), ev: [] }; return g; },
  length() { return this.secs * 3; },
  phase(t) { return Math.min(2, Math.floor(t / this.secs)); },
  points(g) { return g.sum[0] + g.sum[1] + g.sum[2]; },
  spawn(g, k, big) {
    let best = null, far = -1; const m = g.B * .34;
    for (let i = 0; i < 9; i++) { const x = m + g.rng() * (g.w - 2 * m), y = m + g.rng() * (g.h - m), d = Math.min(Math.hypot(x - g.x, y - g.y) * 1.1, ...g.box.map(b => Math.hypot(x - b.x, (y - b.y) * 1.3))); if (d > far) { far = d; best = [x, y]; } }
    g.box.push({ x: best[0], y: best[1], k, big, at: g.t, out: g.t + (big ? this.bigLife : this.life + g.rng() * 2), open: 0 });
  },
  tick(g, dt) {
    g.t += dt; const L = this.length(), k = this.phase(g.t), live = g.t < L;
    if (live) {
      if (g.k !== k) { g.k = k; g.next = [g.t, g.t + 2.2]; g.ev.push(['phase', k]); }
      if (g.t >= g.next[0] && g.box.filter(b => !b.open && !b.big).length < this.keep[k]) { this.spawn(g, k, false); g.next[0] = g.t + .22; }
      if (g.t >= g.next[1]) { this.spawn(g, k, true); g.next[1] = g.t + this.bigEvery; }
    }
    // she rides where the finger is, quick to start and soft to stop
    let ax = 0, ay = 0; if (g.tx != null) { const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy), v = g.sp * Math.min(1, d / (g.sp * .16)); if (d > 2) { ax = dx / d * v; ay = dy / d * v; } }
    const q = Math.min(1, dt * 9); g.vx += (ax - g.vx) * q; g.vy += (ay - g.vy) * q; g.x = Math.max(0, Math.min(g.w, g.x + g.vx * dt)); g.y = Math.max(0, Math.min(g.h, g.y + g.vy * dt)); if (Math.abs(g.vx) > g.sp * .06) g.dir = g.vx > 0 ? 1 : -1;
    // a chest opens only while she stands by it (`opening` seconds, the turning ring); riding off lets it close again
    let by = null, near = 9e9; if (live) for (const b of g.box) { if (b.open || g.t < b.at + .22 || g.t >= b.out) continue; const d = Math.hypot(b.x - g.x, (b.y - g.y) * 1.25); if (d < g.B * (b.big ? .82 : .68) && d < near) { near = d; by = b; } }
    g.by = by; for (const b of g.box) if (!b.open) { b.p = Math.max(0, (b.p || 0) + (b === by ? dt / this.opening[b.big ? 1 : 0] : -dt * 1.5)); if (b === by) b.out = Math.max(b.out, g.t + .3); if (b.p < 1) continue;
      b.open = g.t; b.pts = this.worth[b.k] * (b.big ? this.bigMul : 1); g.sum[b.k] += b.pts; g.cnt[b.k]++; if (b.big) g.big++; g.ev.push(['open', b]);
    }
    g.box = g.box.filter(b => b.open ? g.t < b.open + .8 : g.t < b.out); if (!live) for (const b of g.box) if (!b.open) b.out = Math.min(b.out, L + .3);
    return !live;
  },
  // where she stops when the finger is on a chest: beside it, on the side she comes from, so that it stays in view
  aim(g, x, y) { let b = null, m = g.B * .6; for (const c of g.box) { if (c.open) continue; const d = Math.hypot(c.x - x, c.y - g.B * .25 - y); if (d < m) { m = d; b = c; } } if (!b) return [x, y]; const o = g.B * (b.big ? .66 : .56), s = b.x - o < 0 ? 1 : b.x + o > g.w ? -1 : b.x > g.x ? -1 : 1; return [Math.max(0, Math.min(g.w, b.x + s * o)), Math.max(0, b.y - g.B * .06)]; },
  // a rider for tests and the economy simulation: `care` 0..1 = how well she chooses and how fast she reacts
  bot(g, dt, care = 1) { g.think = (g.think || 0) - dt; if (g.think > 0) return; g.think = .12 + (1 - care) * .55; const l = g.box.filter(b => !b.open && b.out - g.t > .3).map(b => [b, (care > .6 ? this.worth[b.k] * (b.big ? 3 : 1) : 1) / (Math.hypot(b.x - g.x, b.y - g.y) + g.B)]).sort((a, b) => b[1] - a[1])[0]; if (g.by) return; if (l) [g.tx, g.ty] = this.aim(g, l[0].x, l[0].y - g.B * .25); },
  play(w, h, care, rng) { const g = this.create(w, h, rng); while (!this.tick(g, 1 / 30)) this.bot(g, 1 / 30, care); return g; }
};
globalThis.Gallop = Gallop;

/* GALLOP_UI */
const TGL_COL = ['#7fb4ff', '#ffd46a', '#d79bff'];
let tglG = null, tglFrom = '', tglFig = null, tglKey = '';
function gallopOpen(from) { tglFrom = from || (screen === 'gallop' ? tglFrom : screen); go('gallop'); }
function tglBack() { const f = tglFrom; tglFrom = ''; if (f === 'cityGameplay') { go('cityGameplay'); playSection = 1; cityGameplay(); return; } go(f && !['gallop', 'dungeon', 'title'].includes(f) ? f : 'home'); }
const tglChest = (k, big, open, cls = '') => `<i class="tgl-c ${cls}" style="--c:${(big ? 2 : 0) + (open ? 1 : 0)};--r:${k}" aria-hidden="true"></i>`;
const tglMount = () => currentMount()?.id || chosenMount().id;
function tglVars() { const st = document.documentElement?.style; if (st?.setProperty) { st.setProperty('--tgl-c', `url("${artPath('chh-chests')}")`); st.setProperty('--tgl-bg', `url("${artPath('chh-meadow')}")`); } }
function showGallop() {
  if (tglG?.on) return; tglVars(); tglBuild(); tglG = null;
  const v = Gallop.state(S), left = Gallop.left(S), wait = v.boss != null, st = Gallop.step(wait ? v.boss : v.best);
  $('#main').innerHTML = `<section class="tgl-room"><div class="tgl-top"><button data-back aria-label="Back" onclick="tglBack()">‹</button><h1 class="tgl-name">Treasure Gallop</h1></div>
    <img class="tgl-me" src="${mountedLookPath(tglMount())}" alt="">
    <div class="tgl-card">
      <div class="tgl-kinds">${Gallop.kinds.map((n, k) => `<span>${tglChest(k, true, true)}<b>${n}</b><small>${Gallop.gives[k]}</small></span>`).join('')}</div>
      <p>Ride and open as many as you can. The more you open, the richer the boss's prize.</p>
      <div class="tgl-best"><span>Best ride <b>${v.best}</b></span><span class="tgl-pr">Boss prize ${Gallop.marks.map((_, i) => `<i class="${i < st ? 'on' : ''}"></i>`).join('')}</span><span>Rides left <b>${left}</b></span></div>
      <div class="tgl-acts"><button class="tgl-q" onclick="tglRules()" aria-label="Rules">${denPlain}?</button>${wait ? `<button class="tgl-go" onclick="tglBoss()">${denPlain}Fight the boss</button>` : `<button class="tgl-go" ${left ? '' : 'disabled'} onclick="tglStart()">${denPlain}${left ? 'Ride!' : `New rides in ${tglNext()}`}</button>`}</div>
    </div></section>`;
}
function tglNext() { const m = Math.ceil((864e5 - Date.now() % 864e5) / 6e4); return m >= 60 ? Math.floor(m / 60) + 'h ' + m % 60 + 'm' : m + 'm'; }
function tglRules() { howPop('Treasure Gallop', [[tglChest(0, false, false), 'Hold a finger', 'You ride where it is.'], [tglChest(1, true, false), 'Catch the big ones', 'They count three times and fly off soon.'], [tglChest(2, true, true), 'Then the boss comes', 'More chests, a richer prize.']], `${Gallop.free} rides a day, more with SVIP. Every chest you open is yours.`); }
// --- her on the mount, prepared once per look
function tglBuild() {
  if (typeof scLookKey !== 'function' || typeof document.createElement !== 'function') return; const id = tglMount(), key = scLookKey() + '|' + id; if (key === tglKey) return; tglKey = key; tglFig = null;
  ['chh-chests', 'chh-meadow', 'move-' + id + '-run'].forEach(a => { if (a.startsWith('chh') || MOVE_STEEDS[id]) artBitmap(a); });
  (async () => {
    const has = !!MOVE_STEEDS[id], cv = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 980; return c; }; let still, rider = null, wid = '';
    if (heroPainted()) {
      const A = RIDE_AT.mounts?.[id], R = RIDE_AT[HERO_ART[S.hero.cls].art]?.[saberLook().id]; if (!A || !R) return;
      const [a, b] = await Promise.all([artPath('male-mounts-' + A[0]), artPath(HERO_ART[S.hero.cls].art + '-riders-' + R[0])].map(styleImage)), put = (c, im, n) => c.getContext('2d').drawImage(im, 1024 * (n % 4), 936 * (n >> 2), 1024, 936, 0, 44, 1024, 936);
      still = cv(); put(still, a, A[1]); put(still, b, R[1]); if (has) { rider = cv(); put(rider, b, R[1]); }
    } else { const L = dyedLook(); still = await composeMountedCanvas(L.dress, L.hair, id); if (has) rider = await scRider(L.dress, L.hair); wid = fashionWing()?.id || ''; }
    const wing = wid ? await styleImage(artPath(wid)).catch(() => null) : null; if (key !== tglKey) return;
    tglFig = { id, fig: scFigure(still, 1024, 980, true), body: scShrink(still, 1024, 980, .5), rider: rider && scShrink(rider, 1024, 980, .5), wid, wing: wing && scShrink(wing, wing.naturalWidth, wing.naturalHeight, Math.min(1, 640 / wing.naturalWidth)) };
  })().catch(() => { tglKey = ''; });
}
// --- the ride
function tglStart() {
  if (Gallop.left(S) < 1 || tglG?.on) return; tglVars(); tglBuild();
  $('#main').innerHTML = `<section class="tgl-room ride"><canvas id="tglCv" aria-label="Meadow. Hold a finger where you want to ride."></canvas>
    <div class="tgl-top"><button data-back aria-label="Back" onclick="tglLeave()">‹</button><div class="tgl-hud"><b class="tgl-time" id="tglTime">${Gallop.length()}</b><div class="tgl-bar"><u id="tglBar"></u>${Gallop.marks.map(m => `<i data-m="${m}" style="left:${m / Gallop.marks[3] * 100}%"></i>`).join('')}</div><b class="tgl-sum" id="tglSum">0</b></div></div>
    <div class="tgl-say" id="tglSay" hidden></div></section>`;
  const cv = $('#tglCv'), r = { on: true, cv, c: cv.getContext?.('2d'), got: {}, paid: [{}, {}, {}], fx: [], f: 0, go: 0, saved: 0, wait: 1.1, used: false, t: 0 }; tglG = r; tglSize(r); if (!r.g) return;
  const at = e => { const b = cv.getBoundingClientRect(); [r.g.tx, r.g.ty] = Gallop.aim(r.g, Math.max(0, Math.min(r.g.w, e.clientX - b.left - r.x0)), Math.max(0, Math.min(r.g.h, e.clientY - b.top - r.y0))); }; let id = null;
  cv.onpointerdown = e => { id = e.pointerId; try { cv.setPointerCapture(id); } catch { } at(e); e.preventDefault(); }; cv.onpointermove = e => { if (e.pointerId === id) at(e); }; cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === id) id = null; };
  tglSay(Gallop.kinds[0] + ' chests!', TGL_COL[0]); let last = performance.now();
  const loop = now => { if (tglG !== r || !r.on) return; if (screen !== 'gallop') { tglStop(r); return; } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!$('#modal')?.open) tglStep(r, dt); tglDraw(r); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
const TGL_KEYS = {}; if (typeof document !== 'undefined' && document.addEventListener) for (const [ev, on] of [['keydown', 1], ['keyup', 0]]) document.addEventListener(ev, e => { if (!tglG?.on || !/^Arrow/.test(e.key)) return; TGL_KEYS[e.key] = on; const x = (TGL_KEYS.ArrowRight || 0) - (TGL_KEYS.ArrowLeft || 0), y = (TGL_KEYS.ArrowDown || 0) - (TGL_KEYS.ArrowUp || 0), g = tglG.g; tglG.key = x || y ? [x, y] : null; if (!tglG.key) { g.tx = g.x; g.ty = g.y; } e.preventDefault?.(); });
// the painting covers the room; the lawn of the painting that can be seen is the field
function tglSize(r) {
  const W = r.cv.clientWidth, H = r.cv.clientHeight; if (!W || !H) return; if (r.W === W && r.H === H) return; const old = r.g, q = Math.min(2, window.devicePixelRatio || 1); r.W = W; r.H = H; r.q = q; r.cv.width = W * q; r.cv.height = H * q;
  const k = Math.max(W / 1920, H / 2880), w = 1920 * k, h = 2880 * k, px = (W - w) / 2, py = Math.min(0, Math.max(H - h, -h * .10)), top = Math.max(py + h * .225, 74 + Math.min(H * .19, W * .29)), bot = Math.min(py + h * .885, H - 34), l = Math.max(px + w * .09, 34), rt = Math.min(px + w * .91, W - 34);
  r.x0 = l; r.y0 = top; r.bg = [px, py, w, h]; const g = Gallop.create(rt - l, bot - top); if (old) { const a = g.w / old.w, b = g.h / old.h; Object.assign(old, { w: g.w, h: g.h, sp: g.sp, B: g.B, x: old.x * a, y: old.y * b, tx: null }); old.box.forEach(o => { o.x *= a; o.y *= b; }); } else r.g = g;
  r.cv.style.backgroundSize = `${w}px ${h}px`; r.cv.style.backgroundPosition = `${px}px ${py}px`;
}
function tglSay(text, col) { const el = $('#tglSay'); if (!el) return; el.textContent = text; el.style?.setProperty?.('--k', col || '#ffe3a5'); el.hidden = false; el.classList?.remove('in'); void el.offsetWidth; el.classList?.add('in'); }
function tglStep(r, dt) {
  tglSize(r); const g = r.g; r.t += dt; if (r.wait > 0) { r.wait -= dt; return; } if (r.key) { g.tx = Math.max(0, Math.min(g.w, g.x + r.key[0] * g.B)); g.ty = Math.max(0, Math.min(g.h, g.y + r.key[1] * g.B)); }
  const end = Gallop.tick(g, dt), v = Math.hypot(g.vx, g.vy) / g.sp; r.go += ((v > .1 ? 1 : 0) - r.go) * Math.min(1, dt * 10); r.f = (r.f + dt * (12 + 13 * v)) % 16;
  for (const [n, x] of g.ev.splice(0)) { if (n === 'phase') { if (x) { tglSay(Gallop.kinds[x] + ' chests!', TGL_COL[x]); wowSfx?.('levelup'); } } else tglOpen(r, x); }
  const p = Gallop.points(g), tm = String(Math.max(0, Math.ceil(Gallop.length() - g.t))); const T = $('#tglTime'); if (T.textContent !== tm) { T.textContent = tm; T.classList.toggle('low', +tm <= 5); }
  if (r.shown !== p) { r.shown = p; $('#tglSum').textContent = p; $('#tglBar').style.width = Math.min(100, p / Gallop.marks[3] * 100) + '%'; document.querySelectorAll('.tgl-bar i').forEach(i => i.classList.toggle('on', p >= +i.dataset.m)); }
  if (end && !r.end) { r.end = g.t; g.tx = null; const n = Gallop.step(p); tglSay(n === 4 ? 'All full! The boss is coming!' : 'The boss is coming!', '#ffb38a'); tglKeep(r); } if (r.end && g.t > r.end + 1.7) { r.on = false; tglBoss(r); }
}
function tglOpen(r, b) {
  const v = Gallop.state(S), g = r.g; if (!r.used) { r.used = true; v.used++; v.runs++; if (typeof trailTick === 'function') trailTick('gallop'); artBitmap(stgFoeArt(tglRun(r).gl.boss)); } v.n++;
  const all = Gallop.pay(level(), b.k, g.sum[b.k]), was = r.paid[b.k], add = {}; for (const [k, n] of Object.entries(all)) if (n > (was[k] || 0)) add[k] = n - (was[k] || 0); r.paid[b.k] = all; if (Object.keys(add).length) { if (add.gold) add.gold = Math.round(add.gold * Realms.goldMul()); Realms.give(S, add); r.got = Realms.add(r.got, add); }
  for (let i = 0; i < (b.big ? 12 : 7); i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * (b.big ? 170 : 110); r.fx.push({ x: b.x, y: b.y - g.B * .25, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, t: 0, l: .55 + Math.random() * .3, k: b.k, s: 5 + Math.random() * 5 }); }
  wowSfx?.(b.big ? 'prism' : 'star'); if (r.t - r.saved > 3) tglKeep(r);
}
// kept while she rides: a page that reloads loses the rest of the ride, never the chests or the boss
function tglKeep(r) { r.saved = r.t; const v = Gallop.state(S), p = Gallop.points(r.g); if (!r.used) return; v.boss = p; v.best = Math.max(v.best, p); save(); }
function tglStop(r) { r.on = false; if (r.used) tglKeep(r); if (tglG === r) tglG = null; }
function tglLeave() {
  const r = tglG; if (!r?.on) { tglBack(); return; } if (r.end) return;
  sureAsk('Stop the ride?', r.used ? [['keep', 'The chests you opened are yours, and the boss waits for you.'], ['lose', 'The rest of this ride.']] : [['keep', 'This ride is not used yet.']], 'Stop', () => { tglStop(r); screen = 'gallop'; showGallop(); }, { no: 'Ride on' });
}
// --- pictures
let tglDot = null; function tglGlow() { if (tglDot) return tglDot; const c = tglDot = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), a = x.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(24,34,20,.55)'); a.addColorStop(1, 'rgba(24,34,20,0)'); x.fillStyle = a; x.fillRect(0, 0, 64, 64); return c; }
const tglRing = []; function tglHalo(k) { if (tglRing[k]) return tglRing[k]; const c = tglRing[k] = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), a = x.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, TGL_COL[k] + 'cc'); a.addColorStop(.5, TGL_COL[k] + '55'); a.addColorStop(1, TGL_COL[k] + '00'); x.fillStyle = a; x.fillRect(0, 0, 128, 128); return c; }
function tglDraw(r) {
  const c = r.c, g = r.g; if (!c) return; const D = (y) => .84 + .28 * y / g.h, im = artBitmap('chh-chests'), ok = im?.complete && im.naturalWidth; c.setTransform(r.q, 0, 0, r.q, 0, 0); c.clearRect(0, 0, r.W, r.H); c.imageSmoothingQuality = 'high';
  const ring = (b, front) => { if (!b.open && b.p > 0) tglHoop(c, r.x0 + b.x, r.y0 + b.y, g.B * (b.big ? .66 : .3) * D(b.y), Math.min(1, b.p), r.t, front); }; g.box.forEach(b => ring(b, false));
  const list = g.box.map(b => [b.y, () => chest(b)]); list.push([g.y, () => tglHero(c, r, r.x0 + g.x, r.y0 + g.y, g.B * D(g.y))]); list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); g.box.forEach(word);
  function word(b) { if (!b.open) return; const o = (g.t - b.open) / .8, x = r.x0 + b.x, y = r.y0 + b.y, h = g.B * (b.big ? .74 : .55); c.globalAlpha = Math.min(1, (1 - o) * 2.5); const f = Math.max(20, g.B * (b.big ? .26 : .2)); c.font = `800 ${Math.round(f)}px WonderRound,Arial,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = f * .24; c.strokeStyle = '#3d2a48'; const ty = y - h - 6 - o * g.B * .35; c.strokeText('+' + b.pts, x, ty); c.fillStyle = '#fffbe8'; c.fillText('+' + b.pts, x, ty); } c.globalAlpha = 1;
  function chest(b) {
    const x = r.x0 + b.x, y = r.y0 + b.y, z = D(b.y), a = g.t - b.at, h = g.B * (b.big ? .74 : .55) * z, w = h * 360 / 330, fall = Math.max(0, 1 - a / .3), o = b.open ? (g.t - b.open) / .8 : 0, end = b.out - g.t, fly = b.big && !b.open && end < .7 ? 1 - end / .7 : 0, blink = !b.open && !b.big && end < 1.6 ? .55 + .45 * Math.cos(end * 14) : 1;
    const land = a > .3 && a < .5 ? Math.sin((a - .3) / .2 * Math.PI) * .12 : 0, wait = b.open ? 0 : Math.min(1, b.p || 0), pop = b.open ? 1 + .25 * Math.sin(Math.min(1, o * 2.4) * Math.PI) : 1 + .14 * wait, al = (b.open ? Math.min(1, (1 - o) * 2.2) : 1) * blink * (1 - fly);
    c.globalAlpha = .9 * (1 - fall) * al; c.drawImage(tglGlow(), x - w * .52, y - h * .16, w * 1.04, h * .3); c.globalAlpha = al * (b.open ? 1 : Math.min(1, (b.big ? .85 : .5) + wait)); c.drawImage(tglHalo(b.k), x - w * .75, y - h * .95, w * 1.5, w * 1.1);
    if (!ok) return; c.globalAlpha = al * Math.min(1, a / .12); c.save(); c.translate(x, y - fall * fall * g.B * 1.6 - fly * fly * g.B * 2.2 + 3); c.scale(pop * (1 + land), pop * (1 - land)); if (b.p > 0 && !b.open) c.rotate(Math.sin(r.t * 34) * .035 * b.p); c.drawImage(im, 360 * ((b.big ? 2 : 0) + (b.open ? 1 : 0)), 330 * b.k, 360, 330, -w / 2, -h, w, h); if (wait) { c.globalAlpha = al * wait; const sw = w * (b.big ? .86 : .5), sh = sw * .3; c.drawImage(tglSeam(), -sw / 2, -h * (b.big ? .47 : .3) - sh / 2, sw, sh); } c.restore(); ring(b, true);
    c.globalAlpha = 1;
  }
  const dt = Math.min(.05, r.t - (r.dt || r.t)); r.dt = r.t; for (const p of r.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; const q = p.t / p.l; if (q >= 1) continue; c.globalAlpha = 1 - q * q; c.fillStyle = TGL_COL[p.k]; const x = r.x0 + p.x, y = r.y0 + p.y, s = p.s * (1 - q * .4); c.beginPath(); c.moveTo(x, y - s * 1.4); c.lineTo(x + s, y); c.lineTo(x, y + s * 1.4); c.lineTo(x - s, y); c.fill(); } r.fx = r.fx.filter(p => p.t < p.l); c.globalAlpha = 1;
}
// The moment of opening: a violet ring lies on the grass AROUND the chest and fills while she stands by it, a small star runs ahead of it (x, y = the chest's foot, h = the height of the drawn chest, p = 0 ... 1; front = the half before the chest)
const TGL_HOOP = '#8f5fd6';
function tglHoop(c, x, y, h, p, t, front) {
  const T = Math.PI / 2, RX = h, RY = h * .37, cy = y - h * .12, q = T + p * Math.PI * 2, sx = x + Math.cos(q) * RX, sy = cy + Math.sin(q) * RY;
  const el = (k, w, col) => { c.beginPath(); c.ellipse(x, cy, RX, RY, 0, T, T + k * Math.PI * 2); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  c.save(); c.lineCap = 'round'; c.save(); c.beginPath(); c.rect(x - h * 2, front ? cy - 1 : cy - h, h * 4, h + 1); c.clip(); el(1, h * .04, '#efe6cf'); el(p, h * .085, '#fff'); el(p, h * .055, TGL_HOOP); c.restore();
  if (sy >= cy === front) tglStar(c, sx, sy, h * .38, t * 3); c.restore();
}
function tglStar(c, x, y, H, a) { const i = window.__star; if (!i) return; c.save(); c.translate(x, y); c.rotate(a); c.drawImage(i, -H / 2, -H / 2 * i.height / i.width, H, H * i.height / i.width); c.restore(); }
let tglSeamPic; function tglSeam() { if (tglSeamPic) return tglSeamPic; const v = document.createElement('canvas'); v.width = 256; v.height = 96; const c = v.getContext('2d'); c.setTransform(1, 0, 0, .375, 0, 0); const g = c.createRadialGradient(128, 128, 4, 128, 128, 126); g.addColorStop(0, 'rgba(255,252,225,1)'); g.addColorStop(.35, 'rgba(255,238,160,.75)'); g.addColorStop(1, 'rgba(255,225,120,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return tglSeamPic = v; }
// She on her mount (the same measures as on the home screen, live.js scMount): painted gallop where the mount has one, else the still picture rocks along.
function tglHero(c, r, x, y, H) {
  const f = tglFig, g = r.g; c.globalAlpha = .95; c.drawImage(tglGlow(), x - H * .5, y - H * .1, H, H * .2); c.globalAlpha = 1; if (!f) return;
  const pic = (im, M, X, Y, W, Hh, s) => { c.setTransform(r.q * M[0], r.q * M[3], r.q * M[1], r.q * M[4], r.q * M[2], r.q * M[5]); s ? c.drawImage(im, ...s, X, Y, W, Hh) : c.drawImage(im, X, Y, W, Hh); };
  const wings = M => { if (!f.wing) return; const F = RIDE_WING_FIT[/^w[0-3]$/.test(f.wid) ? 'starter' : 'wing'], h = F[2] * 980, w = h * f.wing.width / f.wing.height, X = F[0] * 1024, Y = F[1] * 980, ry = (wingFlap(f.wid) || .58) * h, b = .5 - .5 * Math.cos(r.t * (4 + 5 * r.go)), an = -(.05 + .13 * r.go) * b, n = 1 - .1 * b;
    for (const s of [-1, 1]) pic(f.wing, scMul(M, scAt(X, Y + ry, n, 1, an * -s)), s < 0 ? -w / 2 : 0, -ry, w / 2, h, [s < 0 ? 0 : f.wing.width / 2, 0, f.wing.width / 2, f.wing.height]); };
  const st = MOVE_STEEDS[f.id]?.run, T = st && artBitmap('move-' + f.id + '-run'), K = H / (f.fig[2] * 980), dir = g.dir;
  if (T?.complete && T.naturalWidth && f.rider && r.go > .4) {
    const [cw, ch, sx, base, scl, seat, fr] = st, k = K / scl, i = Math.floor(r.f) % 16, j = (i + 1) % 16, q = r.f % 1, an = (fr[i][0] * (1 - q) + fr[j][0] * q) * Math.PI / 180, at = -(sx + (f.fig[0] * 980 - seat[0]) * scl) * k, low = Math.max(0, 226 - fr[i][1]) * .5, G = scMul(scAt(x, y, dir, 1), [k, 0, at, 0, k, (low - base) * k]), R = scMul(G, scMul(scAt(sx, fr[i][1], scl, scl, an), [1, 0, -seat[0], 0, 1, -seat[1]])), kx = T.naturalWidth / 4, ky = T.naturalHeight / 4;
    wings(R); pic(T, G, 0, 0, cw, ch, [kx * (i % 4), ky * (i >> 2), kx, ky]); pic(f.rider, R, 0, 0, 1024, 980);
  } else {
    const P = scMul(scAt(x, y, dir, 1), [K, 0, -f.fig[0] * 980 * K, 0, K, -(f.fig[1] + f.fig[2]) * 980 * K]), s = Math.sin(r.t * 11), Q = scMul(P, scMul(scAt(f.fig[0] * 980, 700, 1, 1, r.go * s * .045), [1, 0, -f.fig[0] * 980, 0, 1, -700 - r.go * Math.abs(s) * 40])); wings(Q); pic(f.body, Q, 0, 0, 1024, 980);
  }
  c.setTransform(r.q, 0, 0, r.q, 0, 0);
}
// --- the boss (stagefight.js): every ride another one
function tglRun(r) { const v = Gallop.state(S), l = DUNGEONS.filter(d => !WonderGear.bossTryout(d.id)), b = l[(v.runs * 7 + 3) % l.length]; return { gl: { pts: v.boss || 0, boss: b.id, got: r?.got || {}, cnt: r?.g ? [...r.g.cnt] : null }, row: 0, secs: [0, 0, 9.5], t0: STG_START }; }
function tglBoss(r) {
  if (S.gallop?.boss == null) { tglG = null; showGallop(); return; } const run = tglRun(r); artBitmap(stgFoeArt(run.gl.boss)); artBitmap('chh-meadow'); tglG = null;
  stopGame(); screen = 'dungeon'; document.body.dataset.screen = screen; nav(); $('#main').scrollTop = 0; startBattle('stage', 'stage', run);
}
function tglPay(run) { const v = Gallop.state(S), n = Gallop.step(run.gl.pts), items = { ...Gallop.prize[n] }; v.boss = null; Realms.give(S, { items }); save(); wallet?.(); return { n, items }; }
function tglShow(run, pay) {
  openScreen('gallop'); if (!pay) return; const left = Gallop.left(S), all = Realms.add(run.gl.got, { items: pay.items }), c = run.gl.cnt;
  resultShow({ win: true, title: 'Well ridden!', kicker: c ? `${c[0] + c[1] + c[2]} chests · ${run.gl.pts} points` : `${run.gl.pts} points`, stars: Math.max(1, Math.min(3, pay.n)), body: `<div class="tgl-pr res">Boss prize ${Gallop.marks.map((_, i) => `<i class="${i < pay.n ? 'on' : ''}"></i>`).join('')}</div><div class="bag-gains">${rlGains(all)}</div>`, buttons: [...(left ? [[`Ride again · ${left} left`, 'gold', 'resultClose();tglStart()']] : []), ['Collect', left ? 'violet' : 'gold', '']] });
}
