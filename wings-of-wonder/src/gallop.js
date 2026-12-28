'use strict';
// Treasure Gallop (2026-12-28), the second kind of dungeon the player walks through herself. User: "so that they are not the same: there it was Rage; here you simply collect
// chests, small and big ones, first the blue, then golden or another colour, against the clock: the more you collected the better. No super rewards. And at the end a boss."
// She rides her own mount over a meadow (finger = where to ride): a minute, first blue chests, then golden, then violet (`ends`). Few chests, each worth the wait (user: "22 are too many"). She stops beside a chest and a violet ring on the grass fills
// around it, then it opens and pays at once (`loot`): a small one a little of its colour, a big winged one three times that much and an item.
// The boss (stage engine, stagefight.js, a run with `gl`, always Auto, never lost) gives nothing himself: when he falls ONE LAST CHEST stands on the meadow and she opens it
// the same way. A boss not fought yet and a last chest not opened yet wait (`boss`, `last`). The run is used with the first chest.
// Optional save S.gallop {day, used, top: most chests in a ride, runs, boss: null | n = he waits, last?: 1 = the last chest waits, n}. All numbers are placeholders.
const Gallop = {
  free: 2, ends: [16, 38, 60], keep: [3, 3, 3], life: 15, bigLife: 13, bigEvery: 11, stars: [4, 7],
  // seconds she stands by a chest until it opens, [small, big] by colour, and the last one (user: blue about 4 s, golden 8 to 10)
  opening: [[4, 5], [8, 10], [6, 7]], lastOpening: 5,
  kinds: ['Blue', 'Golden', 'Violet'], gives: ['Crystals', 'Gold', 'Star shards'],
  // what a big chest holds besides, by colour, and what the last one holds
  item: [{ petTreat: 5 }, { evoOre: 2 }, { awakenCore: 2 }], lastItem: { chest2: 1, ascendShard: 1 },
  day: (now = Date.now()) => Math.floor(now / 864e5),
  state(s, now = Date.now()) { const v = s.gallop ??= { day: 0, used: 0, top: 0, runs: 0, boss: null, n: 0 }, d = this.day(now); if (v.top === undefined) v.top = 0; delete v.best; if (v.day !== d) { v.day = d; v.used = 0; } return v; },
  total(s) { return this.free + (typeof Patron !== 'undefined' ? Patron.perk(s, 'realmFree') : 0); },
  left(s, now = Date.now()) { const v = s.gallop; return Math.max(0, this.total(s) - (v && v.day === this.day(now) ? v.used : 0)); },
  due(s, now) { return this.waits(s) || this.left(s, now) > 0; },
  waits(s) { return s.gallop?.last ? 'chest' : s.gallop?.boss != null ? 'boss' : ''; },
  // what one chest holds at hero level L (big: 0 small, 1 big, 2 the last one)
  loot(L, k, big) {
    const stone = 3 + L / 90, gold = 65 + L * .4, shard = 3.6 + L / 165; if (big === 2) return { stone: Math.round(stone * 3), gold: Math.round(gold * 2) * 10, shard: Math.floor(shard * 2), items: { ...this.lastItem } };
    const m = big ? 2.5 : 1, o = k === 0 ? { stone: Math.round(stone * m) } : k === 1 ? { gold: Math.round(gold * m) * 10 } : { shard: Math.floor(shard * m) }; if (big) o.items = { ...this.item[k] }; return o;
  },
  valid(v) {
    if (v === undefined) return true; const i = (x, b) => Number.isInteger(x) && x >= 0 && x <= b;
    return !!v && typeof v === 'object' && i(v.day, 1e7) && i(v.used, 99) && (v.best === undefined || i(v.best, 9999)) && (v.top === undefined || i(v.top, 9999)) && (v.last === undefined || v.last === 1) && i(v.runs, 1e7) && (v.boss === null || i(v.boss, 9999)) && i(v.n, 1e7);
  },
  // --- the ride, without pictures: a field of w x h, positions are the feet
  create(w, h, rng = Math.random) { const g = { w, h, t: 0, rng, box: [], cnt: [0, 0, 0], big: 0, next: [0, 0], x: w / 2, y: h * .5, vx: 0, vy: 0, dir: 1, tx: null, ty: null, sp: Math.sqrt(w * h) * .92, B: Math.min(h * .24, w * .35), ev: [] }; return g; },
  // the meadow after the boss: nothing but the last chest, no clock
  after(w, h) { const g = this.create(w, h); g.last = true; g.k = 2; g.x = w * .16; g.y = h * .62; g.box = [{ x: w * .6, y: h * .56, k: 1, big: true, last: true, at: 0, out: Infinity, open: 0 }]; return g; },
  length() { return this.ends[2]; },
  phase(t) { return t < this.ends[0] ? 0 : t < this.ends[1] ? 1 : 2; },
  count(g) { return g.cnt[0] + g.cnt[1] + g.cnt[2]; },
  spawn(g, k, big) {
    let best = null, far = -1; const m = g.B * .34;
    for (let i = 0; i < 9; i++) { const x = m + g.rng() * (g.w - 2 * m), y = m + g.rng() * (g.h - m), d = Math.min(Math.hypot(x - g.x, y - g.y) * 1.1, ...g.box.map(b => Math.hypot(x - b.x, (y - b.y) * 1.3))); if (d > far) { far = d; best = [x, y]; } }
    g.box.push({ x: best[0], y: best[1], k, big, at: g.t, out: g.t + (big ? this.bigLife : this.life + g.rng() * 2), open: 0 });
  },
  tick(g, dt) {
    g.t += dt; const L = this.length(), k = this.phase(g.t), live = g.last || g.t < L;
    if (live && !g.last) {
      if (g.k !== k) { g.k = k; g.next = [g.t, g.t + 2.2]; for (const b of g.box) if (!b.open && b !== g.by) b.out = Math.min(b.out, g.t + 2.5); g.ev.push(['phase', k]); }
      if (g.t >= g.next[0] && g.box.filter(b => !b.open && !b.big).length < this.keep[k]) { this.spawn(g, k, false); g.next[0] = g.t + .22; }
      if (g.t >= g.next[1]) { this.spawn(g, k, true); g.next[1] = g.t + this.bigEvery; }
    }
    // she rides where the finger is, quick to start and soft to stop
    let ax = 0, ay = 0; if (g.tx != null) { const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy), v = g.sp * Math.min(1, d / (g.sp * .16)); if (d > 2) { ax = dx / d * v; ay = dy / d * v; } }
    const q = Math.min(1, dt * 9); g.vx += (ax - g.vx) * q; g.vy += (ay - g.vy) * q; g.x = Math.max(0, Math.min(g.w, g.x + g.vx * dt)); g.y = Math.max(0, Math.min(g.h, g.y + g.vy * dt)); if (Math.abs(g.vx) > g.sp * .06) g.dir = g.vx > 0 ? 1 : -1;
    // a chest opens only while she stands by it (`opening` seconds, the turning ring); riding off lets it close again, slowly
    let by = null, near = 9e9; if (live) for (const b of g.box) { if (b.open || g.t < b.at + .22 || g.t >= b.out) continue; const d = Math.hypot(b.x - g.x, (b.y - g.y) * 1.25); if (d < g.B * (b.big ? .82 : .68) && d < near) { near = d; by = b; } }
    g.by = by; for (const b of g.box) if (!b.open) { b.p = Math.max(0, (b.p || 0) + (b === by ? dt / (b.last ? this.lastOpening : this.opening[b.k][b.big ? 1 : 0]) : -dt * .3)); if (b === by) b.out = Math.max(b.out, g.t + .3); if (b.p < 1) continue;
      b.open = g.t; g.cnt[b.k]++; if (b.big) g.big++; g.ev.push(['open', b]);
    }
    g.box = g.box.filter(b => b.open ? g.t < b.open + .8 : g.t < b.out); if (!live) for (const b of g.box) if (!b.open) b.out = Math.min(b.out, L + .3);
    return !live;
  },
  // where she stops when the finger is on a chest: beside it, on the side she comes from, so that it stays in view
  aim(g, x, y) { let b = null, m = g.B * .6; for (const c of g.box) { if (c.open) continue; const d = Math.hypot(c.x - x, c.y - g.B * .25 - y); if (d < m) { m = d; b = c; } } if (!b) return [x, y]; const o = g.B * (b.big ? .66 : .56), s = b.x - o < 0 ? 1 : b.x + o > g.w ? -1 : b.x > g.x ? -1 : 1; return [Math.max(0, Math.min(g.w, b.x + s * o)), Math.max(0, b.y - g.B * .06)]; },
  // a rider for tests and the economy simulation: `care` 0..1 = how well she chooses and how fast she reacts
  bot(g, dt, care = 1) { g.think = (g.think || 0) - dt; if (g.think > 0) return; g.think = .12 + (1 - care) * .55; const l = g.box.filter(b => !b.open && b.out - g.t > .3).map(b => [b, (care > .6 && b.big ? 3 : 1) / (Math.hypot(b.x - g.x, b.y - g.y) + g.B)]).sort((a, b) => b[1] - a[1])[0]; if (g.by) return; if (l) [g.tx, g.ty] = this.aim(g, l[0].x, l[0].y - g.B * .25); },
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
  const v = Gallop.state(S), left = Gallop.left(S), wait = Gallop.waits(S);
  $('#main').innerHTML = `<section class="tgl-room"><div class="tgl-top"><button data-back aria-label="Back" onclick="tglBack()">‹</button><h1 class="tgl-name">Treasure Gallop</h1></div>
    <img class="tgl-me" src="${mountedLookPath(tglMount())}" alt="">
    <div class="tgl-card">
      <div class="tgl-kinds">${Gallop.kinds.map((n, k) => `<span>${tglChest(k, true, true)}<b>${n}</b><small>${Gallop.gives[k]}</small></span>`).join('')}</div>
      <p>Stop beside a chest until its ring is full. Big ones hold an item too.</p>
      <div class="tgl-best"><span>Best ride <b>${v.top}</b>${v.top === 1 ? ' chest' : ' chests'}</span><span>Rides left <b>${left}</b></span></div>
      <div class="tgl-acts"><button class="tgl-q" onclick="tglRules()" aria-label="Rules">${denPlain}?</button>${wait ? `<button class="tgl-go" onclick="${wait === 'boss' ? 'tglBoss()' : 'tglLast()'}">${denPlain}${wait === 'boss' ? 'Fight the boss' : 'The last chest'}</button>` : `<button class="tgl-go" ${left ? '' : 'disabled'} onclick="tglStart()">${denPlain}${left ? 'Ride!' : `New rides in ${tglNext()}`}</button>`}</div>
    </div></section>`;
}
function tglNext() { const m = Math.ceil((864e5 - Date.now() % 864e5) / 6e4); return m >= 60 ? Math.floor(m / 60) + 'h ' + m % 60 + 'm' : m + 'm'; }
function tglRules() { howPop('Treasure Gallop', [[tglChest(0, false, false), 'Hold a finger', 'You ride where it is.'], [tglChest(1, true, false), 'Stop beside a chest', 'It opens when its ring is full.'], [tglChest(2, true, true), 'Beat the boss', 'He leaves one last big chest.']], `${Gallop.free} rides a day, more with SVIP. Golden chests take the longest.`); }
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
function tglStart() { if (Gallop.left(S) > 0 && !Gallop.waits(S)) tglRide(null); }
function tglLast(run) { if (S.gallop?.last) tglRide(run || { gl: { got: {}, cnt: null } }); }
// after = the finished boss run: only the last chest is there
function tglRide(after) {
  if (tglG?.on) return; tglVars(); tglBuild();
  $('#main').innerHTML = `<section class="tgl-room ride"><canvas id="tglCv" aria-label="Meadow. Hold a finger where you want to ride."></canvas>
    <div class="tgl-top"><button data-back aria-label="Back" onclick="tglLeave()">‹</button><div class="tgl-hud">${after ? '' : `<b class="tgl-time" id="tglTime">${Gallop.length()}</b>`}${TGL_HUD.map(([k, i]) => `<span>${uiIcon(i)}<b id="tgl-${k}">${tglN(after?.gl.got[k] || 0)}</b></span>`).join('')}</div></div>
    <div class="tgl-say" id="tglSay" hidden></div></section>`;
  const cv = $('#tglCv'), r = { on: true, cv, c: cv.getContext?.('2d'), after, got: after ? { ...after.gl.got } : {}, fx: [], f: 0, go: 0, saved: 0, wait: after ? .5 : 1.1, used: false, t: 0 }; tglG = r; tglSize(r); if (!r.g) return;
  const at = e => { const b = cv.getBoundingClientRect(); [r.g.tx, r.g.ty] = Gallop.aim(r.g, Math.max(0, Math.min(r.g.w, e.clientX - b.left - r.x0)), Math.max(0, Math.min(r.g.h, e.clientY - b.top - r.y0))); }; let id = null;
  cv.onpointerdown = e => { id = e.pointerId; try { cv.setPointerCapture(id); } catch { } at(e); e.preventDefault(); }; cv.onpointermove = e => { if (e.pointerId === id) at(e); }; cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === id) id = null; };
  if (after) tglSay('One last chest!', TGL_COL[1]); else tglSay(Gallop.kinds[0] + ' chests!', TGL_COL[0]); let last = performance.now();
  const loop = now => { if (tglG !== r || !r.on) return; if (screen !== 'gallop') { tglStop(r); return; } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!$('#modal')?.open) tglStep(r, dt); tglDraw(r); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
const TGL_KEYS = {}; if (typeof document !== 'undefined' && document.addEventListener) for (const [ev, on] of [['keydown', 1], ['keyup', 0]]) document.addEventListener(ev, e => { if (!tglG?.on || !/^Arrow/.test(e.key)) return; TGL_KEYS[e.key] = on; const x = (TGL_KEYS.ArrowRight || 0) - (TGL_KEYS.ArrowLeft || 0), y = (TGL_KEYS.ArrowDown || 0) - (TGL_KEYS.ArrowUp || 0), g = tglG.g; tglG.key = x || y ? [x, y] : null; if (!tglG.key) { g.tx = g.x; g.ty = g.y; } e.preventDefault?.(); });
// the painting covers the room; the lawn of the painting that can be seen is the field
function tglSize(r) {
  const W = r.cv.clientWidth, H = r.cv.clientHeight; if (!W || !H) return; if (r.W === W && r.H === H) return; const old = r.g, q = Math.min(2, window.devicePixelRatio || 1); r.W = W; r.H = H; r.q = q; r.cv.width = W * q; r.cv.height = H * q;
  const k = Math.max(W / 1920, H / 2880), w = 1920 * k, h = 2880 * k, px = (W - w) / 2, py = Math.min(0, Math.max(H - h, -h * .10)), top = Math.max(py + h * .225, 74 + Math.min(H * .19, W * .29)), bot = Math.min(py + h * .885, H - 34), l = Math.max(px + w * .09, 34), rt = Math.min(px + w * .91, W - 34);
  r.x0 = l; r.y0 = top; r.bg = [px, py, w, h]; const g = r.after ? Gallop.after(rt - l, bot - top) : Gallop.create(rt - l, bot - top); if (old) { const a = g.w / old.w, b = g.h / old.h; Object.assign(old, { w: g.w, h: g.h, sp: g.sp, B: g.B, x: old.x * a, y: old.y * b, tx: null }); old.box.forEach(o => { o.x *= a; o.y *= b; }); } else r.g = g;
  r.cv.style.backgroundSize = `${w}px ${h}px`; r.cv.style.backgroundPosition = `${px}px ${py}px`;
}
function tglSay(text, col) { const el = $('#tglSay'); if (!el) return; el.textContent = text; el.style?.setProperty?.('--k', col || '#ffe3a5'); el.hidden = false; el.classList?.remove('in'); void el.offsetWidth; el.classList?.add('in'); }
function tglStep(r, dt) {
  tglSize(r); const g = r.g; r.t += dt; if (r.wait > 0) { r.wait -= dt; return; } if (r.key) { g.tx = Math.max(0, Math.min(g.w, g.x + r.key[0] * g.B)); g.ty = Math.max(0, Math.min(g.h, g.y + r.key[1] * g.B)); }
  const end = Gallop.tick(g, dt), v = Math.hypot(g.vx, g.vy) / g.sp; r.go += ((v > .1 ? 1 : 0) - r.go) * Math.min(1, dt * 10); r.f = (r.f + dt * (12 + 13 * v)) % 16;
  for (const [n, x] of g.ev.splice(0)) { if (n === 'phase') { if (x) { tglSay(Gallop.kinds[x] + ' chests!', TGL_COL[x]); wowSfx?.('levelup'); } } else tglOpen(r, x); }
  if (g.last) { if (!g.box.length && !r.end) r.end = g.t; if (r.end && g.t > r.end + .5) { r.on = false; tglShow(r); } return; }
  const tm = String(Math.max(0, Math.ceil(Gallop.length() - g.t))), T = $('#tglTime'); if (T.textContent !== tm) { T.textContent = tm; T.classList.toggle('low', +tm <= 5); }
  if (end && !r.end) { r.end = g.t; g.tx = null; if (r.used) { tglSay('The boss is coming!', '#ffb38a'); tglKeep(r); } else tglSay('No chest this time', '#ffb38a'); } if (r.end && g.t > r.end + 1.7) { r.on = false; if (r.used) tglBoss(r); else { tglG = null; showGallop(); } }
}
function tglOpen(r, b) {
  const v = Gallop.state(S), g = r.g; if (!r.used && !g.last) { r.used = true; v.used++; v.runs++; if (typeof trailTick === 'function') trailTick('gallop'); artBitmap(stgFoeArt(tglRun(r).gl.boss)); } v.n++;
  const add = Gallop.loot(level(), b.k, b.last ? 2 : b.big ? 1 : 0); if (add.gold) add.gold = Math.round(add.gold * Realms.goldMul()); Realms.give(S, add); r.got = Realms.add(r.got, add); if (b.last) { delete v.last; save(); wallet?.(); }
  tglPop(r, b, add); for (const [k] of TGL_HUD) if (add[k]) { const el = $('#tgl-' + k); if (el) el.textContent = tglN(r.got[k]); }
  for (let i = 0; i < (b.big ? 12 : 7); i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * (b.big ? 170 : 110); r.fx.push({ x: b.x, y: b.y - g.B * .25, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, t: 0, l: .55 + Math.random() * .3, k: b.k, s: 5 + Math.random() * 5 }); }
  wowSfx?.(b.big ? 'prism' : 'star'); if (r.t - r.saved > 3) tglKeep(r);
}
// What came out of the chest rises over it: the real things, not points.
const TGL_HUD = [['stone', 'enhance'], ['gold', 'gold'], ['shard', 'star']], tglN = n => n >= 1e4 ? (n / 1e3).toFixed(n < 1e5 ? 1 : 0) + 'K' : fmt(n);
function tglPop(r, b, add) {
  const box = document.querySelector('.tgl-room.ride'); if (!box?.append) return; bagArtVars(); const el = document.createElement('div'); el.className = 'tgl-pop' + (b.big ? ' big' : '') + (b.last ? ' last' : ''); el.innerHTML = rlLines(add).map(x => `<span>${x.icon}<b>+${fmt(x.n)}</b></span>`).join('');
  el.style.left = Math.max(70, Math.min(r.W - 70, r.x0 + b.x)) + 'px'; el.style.top = Math.max(150, r.y0 + b.y - r.g.B * (b.big ? .74 : .36)) + 'px'; box.append(el); setTimeout(() => el.remove(), 1500);
}
// kept while she rides: a page that reloads loses the rest of the ride, never the chests or the boss
function tglKeep(r) { r.saved = r.t; const v = Gallop.state(S); if (!r.used) return; v.boss = 1; v.top = Math.max(v.top, Gallop.count(r.g)); save(); }
function tglStop(r) { r.on = false; if (r.used) tglKeep(r); if (tglG === r) tglG = null; }
function tglLeave() {
  const r = tglG; if (!r?.on) { tglBack(); return; } if (r.end) return; if (r.after) { if (r.g.box[0]?.open) return; tglStop(r); screen = 'gallop'; showGallop(); return; }
  sureAsk('Stop the ride?', r.used ? [['keep', 'The chests you opened are yours, and the boss waits for you.'], ['lose', 'The rest of this ride.']] : [['keep', 'This ride is not used yet.']], 'Stop', () => { tglStop(r); screen = 'gallop'; showGallop(); }, { no: 'Ride on' });
}
// --- pictures
let tglDot = null; function tglGlow() { if (tglDot) return tglDot; const c = tglDot = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), a = x.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(24,34,20,.55)'); a.addColorStop(1, 'rgba(24,34,20,0)'); x.fillStyle = a; x.fillRect(0, 0, 64, 64); return c; }
const tglRing = []; function tglHalo(k) { if (tglRing[k]) return tglRing[k]; const c = tglRing[k] = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), a = x.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, TGL_COL[k] + 'cc'); a.addColorStop(.5, TGL_COL[k] + '55'); a.addColorStop(1, TGL_COL[k] + '00'); x.fillStyle = a; x.fillRect(0, 0, 128, 128); return c; }
const TGL_H = b => b.last ? .92 : b.big ? .74 : .55;   // height of a chest's cell, in shares of her size
function tglDraw(r) {
  const c = r.c, g = r.g; if (!c) return; const D = (y) => .84 + .28 * y / g.h, im = artBitmap('chh-chests'), ok = im?.complete && im.naturalWidth; c.setTransform(r.q, 0, 0, r.q, 0, 0); c.clearRect(0, 0, r.W, r.H); c.imageSmoothingQuality = 'high';
  const ring = (b, front) => { if (!b.open && b.p > 0) tglHoop(c, r.x0 + b.x, r.y0 + b.y, g.B * (b.big ? TGL_H(b) * .9 : .3) * D(b.y), Math.min(1, b.p), r.t, front); }; g.box.forEach(b => ring(b, false));
  const list = g.box.map(b => [b === g.by || b.open ? Math.max(b.y, g.y + 1) : b.y, () => chest(b)]); list.push([g.y, () => tglHero(c, r, r.x0 + g.x, r.y0 + g.y, g.B * D(g.y))]); list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  function chest(b) {
    const x = r.x0 + b.x, y = r.y0 + b.y, z = D(b.y), a = g.t - b.at, h = g.B * TGL_H(b) * z, w = h * 360 / 330, fall = Math.max(0, 1 - a / .3), o = b.open ? (g.t - b.open) / .8 : 0, end = b.out - g.t, fly = b.big && !b.open && end < .7 ? 1 - end / .7 : 0, blink = !b.open && !b.big && end < 1.6 ? .55 + .45 * Math.cos(end * 14) : 1;
    const land = a > .3 && a < .5 ? Math.sin((a - .3) / .2 * Math.PI) * .12 : 0, wait = b.open ? 0 : Math.min(1, b.p || 0), pop = b.open ? 1 + .25 * Math.sin(Math.min(1, o * 2.4) * Math.PI) : 1 + .14 * wait, al = (b.open ? Math.min(1, (1 - o) * 2.2) : 1) * blink * (1 - fly);
    c.globalAlpha = .9 * (1 - fall) * al; c.drawImage(tglGlow(), x - w * .52, y - h * .16, w * 1.04, h * .3); c.globalAlpha = al * (b.open ? 1 : Math.min(1, (b.big ? .85 : .5) + wait)); c.drawImage(tglHalo(b.k), x - w * .75, y - h * .95, w * 1.5, w * 1.1);
    if (!ok) return; c.globalAlpha = al * Math.min(1, a / .12); c.save(); c.translate(x, y - fall * fall * g.B * 1.6 - fly * fly * g.B * 2.2 + 3); c.scale(pop * (1 + land), pop * (1 - land)); if (b.p > 0 && !b.open) c.rotate(Math.sin(r.t * 34) * .035 * b.p * b.p); c.drawImage(im, 360 * ((b.big ? 2 : 0) + (b.open ? 1 : 0)), 330 * b.k, 360, 330, -w / 2, -h, w, h); if (wait) { c.globalAlpha = al * wait; const sw = w * (b.big ? .86 : .5), sh = sw * .3; c.drawImage(tglSeam(), -sw / 2, -h * (b.big ? .47 : .3) - sh / 2, sw, sh); } c.restore(); ring(b, true);
    c.globalAlpha = 1;
  }
  const dt = Math.min(.05, r.t - (r.dt || r.t)); r.dt = r.t; for (const p of r.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; const q = p.t / p.l; if (q >= 1) continue; c.globalAlpha = 1 - q * q; c.fillStyle = TGL_COL[p.k]; const x = r.x0 + p.x, y = r.y0 + p.y, s = p.s * (1 - q * .4); c.beginPath(); c.moveTo(x, y - s * 1.4); c.lineTo(x + s, y); c.lineTo(x, y + s * 1.4); c.lineTo(x - s, y); c.fill(); } r.fx = r.fx.filter(p => p.t < p.l); c.globalAlpha = 1;
}
// The moment of opening: a violet ring lies on the grass AROUND the chest and fills while she stands by it, a small star runs ahead of it (x, y = the chest's foot, h = the height of the drawn chest, p = 0 ... 1; front = the half before the chest)
// the golden star of the ring (scripts/build-chest-art.py writes it from art-source/realms/chh-open.webp)
const TGL_STAR = 'data:image/webp;base64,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';
const TGL_HOOP = '#8f5fd6';
function tglHoop(c, x, y, h, p, t, front) {
  const T = Math.PI / 2, RX = h, RY = h * .37, cy = y - h * .12, q = T + p * Math.PI * 2;
  const el = (k, w, col) => { c.beginPath(); c.ellipse(x, cy, RX, RY, 0, T, T + k * Math.PI * 2); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  c.save(); c.lineCap = 'round'; c.save(); c.beginPath(); c.rect(x - h * 2, front ? cy - 1 : cy - h, h * 4, h + 1); c.clip(); const w = Math.max(3.8, h * .055); el(1, w * .75, '#efe6cf'); el(p, w * 1.55, '#fff'); el(p, w, TGL_HOOP); c.restore();
  // the star is always in view: on the far side it hops over the lid instead of hiding behind the chest
  if (front) { const at = (k, out) => { const u = Math.sin(k); return [x + Math.cos(k) * (RX + out), cy + u * (RY + out * .6) + (u < 0 ? u * h * .3 : 0)]; }; tglStar(c, ...at(q, 0), Math.max(30, h * .33), t, (back, out) => at(q - Math.min(back, p * Math.PI * 2), out)); } c.restore();
}
const tglStarPic = typeof Image === 'function' ? Object.assign(new Image(), { src: TGL_STAR }) : null;
// It must stand out from the grass: a white-golden light that breathes, two turning beams, a white rim, sparks that fall behind on the ring.
let tglShinePic; function tglShine() {
  if (tglShinePic) return tglShinePic; const v = document.createElement('canvas'); v.width = v.height = 160; const c = v.getContext('2d'), g = c.createRadialGradient(80, 80, 0, 80, 80, 80);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.34, 'rgba(255,253,235,.95)'); g.addColorStop(.6, 'rgba(255,240,170,.5)'); g.addColorStop(1, 'rgba(255,232,140,0)'); c.fillStyle = g; c.fillRect(0, 0, 160, 160); return tglShinePic = v;
}
let tglRimPic; function tglRim(i) {   // the star with a white rim, painted once
  if (tglRimPic) return tglRimPic; const n = 152, v = document.createElement('canvas'), w = document.createElement('canvas'); v.width = v.height = w.width = w.height = n; const c = v.getContext('2d'), d = w.getContext('2d');
  d.drawImage(i, 14, 14, 124, 124); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#fff'; d.fillRect(0, 0, n, n); for (let k = 0; k < 16; k++) c.drawImage(w, Math.cos(k * .3927) * 7, Math.sin(k * .3927) * 7); c.drawImage(i, 14, 14, 124, 124); return tglRimPic = v;
}
function tglSpark(c, x, y, s) { c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); }
function tglStar(c, x, y, H, t, at) {   // at(back, out) = a point of the ring behind the star
  const i = tglStarPic; if (!i?.naturalWidth) return; const br = .5 + .5 * Math.sin(t * 5.2), L = H * (1.75 + .35 * br);
  c.save(); for (let k = 0; k < 11; k++) { const f = (t * .8 + k / 11) % 1, [sx, sy] = at(.1 + f * .8, ((k * 37 % 10) / 10 - .35) * H * .75), s = H * .36 * (1 - f) * (.65 + .35 * Math.sin(t * 13 + k * 2.1)); if (s < .7) continue; c.globalAlpha = 1 - f * f; c.fillStyle = '#7a45c9'; tglSpark(c, sx, sy, s * 1.45); c.fillStyle = k % 3 ? '#fff' : '#ffe27a'; tglSpark(c, sx, sy, s); }
  c.globalAlpha = 1; c.drawImage(tglShine(), x - L / 2, y - L / 2, L, L); c.translate(x, y); c.save(); c.rotate(t * .9); c.fillStyle = 'rgba(255,255,255,.95)'; const q = H * (.95 + .3 * br); c.scale(1, .16); tglSpark(c, 0, 0, q); c.restore(); c.save(); c.rotate(t * .9 + Math.PI / 2); c.fillStyle = 'rgba(255,255,255,.95)'; c.scale(1, .16); tglSpark(c, 0, 0, q); c.restore();
  c.rotate(t * 1.6); const z = H * (1.16 + .1 * br); c.drawImage(tglRim(i), -z / 2, -z / 2, z, z); c.restore();
}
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
function tglRun(r) { const v = Gallop.state(S), l = DUNGEONS.filter(d => !WonderGear.bossTryout(d.id)), b = l[(v.runs * 7 + 3) % l.length]; return { gl: { boss: b.id, got: r?.got || {}, cnt: r?.g ? [...r.g.cnt] : null }, row: 0, secs: [0, 0, 9.5], t0: STG_START }; }
function tglBoss(r) {
  if (S.gallop?.boss == null) { tglG = null; showGallop(); return; } const run = tglRun(r); artBitmap(stgFoeArt(run.gl.boss)); artBitmap('chh-meadow'); tglG = null;
  stopGame(); screen = 'dungeon'; document.body.dataset.screen = screen; nav(); $('#main').scrollTop = 0; startBattle('stage', 'stage', run);
}
function tglPay() { const v = Gallop.state(S); v.boss = null; v.last = 1; save(); return { last: true }; }   // he falls: his chest stands on the meadow
function tglShow(r) {
  tglG = null; openScreen('gallop'); const left = Gallop.left(S), c = r.after.gl.cnt, n = c ? c[0] + c[1] + c[2] : 0;
  resultShow({ win: true, title: 'Well ridden!', kicker: n ? `${n + 1} chests opened` : 'The last chest', stars: n ? 1 + Gallop.stars.filter(m => n >= m).length : 3, body: `<div class="bag-gains">${rlGains(r.got)}</div>`, buttons: [...(left ? [[`Ride again · ${left} left`, 'gold', 'resultClose();tglStart()']] : []), ['Collect', left ? 'violet' : 'gold', '']] });
}
