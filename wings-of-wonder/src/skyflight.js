'use strict';
// Sky Flight (2026-12-31). The user, about running over a map and gathering in another game: "what else could we think of so that there is something to collect ... if it does not work
// for us, we leave it"; then, to the picture of a flight from island to island: "of course, let us try". Not running: she FLIES on the wings she wears through one big sky, several screens
// wide. The finger leads her; let go beside an island and it draws her down (like on home). On every island lie two things that make the hero stronger; she picks them by herself, one after
// another. One old gate stands behind clouds and is on nobody's list: whoever flies there finds a chest; when everything else is picked, the lights lead there, so nobody has to search in vain.
// Every UTC day the islands stand differently and hold something else. No clock, nothing can be lost, what is picked is paid at once; the rest of the day's islands wait until midnight.
// Bellwing, the marble lion of the gate (same day; the user, laughing: "perhaps push some boss in there? what do you say?"): he wakes when she comes, she shoots by herself with her bow in the air,
// may fly round what he throws and is never beaten; when he has gone the chest is free. Once a day; whoever flies off finds him waiting.
// Optional save S.skyfl {d day, p[12] picked bits per island (the last one = the hidden gate), n finds ever, b 1 = Bellwing beaten today}. Rules first, UI below SKYFLIGHT_UI. Placeholders.
const SkyFlight = {
  guard: { name: 'Bellwing', rise: 1.3, up: 178, far: 720, near: 250, shot: .5, need: 17, blow: 2.5, wind: .85, fly: .55, hurt: .13, keep: .3, fade: 1.2 }, W: 4700, H: 2900, cols: 5, rows: 3, kinds: 11, gate: 5, speed: 470, take: 1.15, nestEvery: 3,
  // what can lie there: atlas cell of skf-finds, name, what it pays at hero level L
  finds: {
    crystal: { c: 0, name: 'Crystals', pay: L => ({ stone: Math.round((3 + L / 90) * 1.3) }) }, ore: { c: 1, name: 'Evolution Ore', pay: () => ({ items: { evoOre: 1 } }) },
    feather: { c: 2, name: 'Wing Plumes', pay: L => ({ items: { wingPlume: 2 + Math.floor(L / 300) } }) }, star: { c: 3, name: 'Star shards', pay: L => ({ shard: Math.floor(4 + L / 150) }) },
    coins: { c: 4, name: 'Gold', pay: L => ({ gold: Math.round(52 + L * .33) * 10 }) }, pearl: { c: 5, name: 'Moon Pearls', pay: L => ({ tickets: 40 + Math.round(L / 6) }) },
    basket: { c: 6, name: 'Pet Treats', pay: () => ({ items: { petTreat: 3 } }) }, flame: { c: 7, name: 'Awakening Crystal', pay: () => ({ items: { awakenCore: 1 } }) },
    jade: { c: 8, name: 'Ascension Shard', pay: () => ({ items: { ascendShard: 1 } }) }, egg: { c: 9, name: 'Pet Egg', pay: () => ({ items: { petEgg: 1 } }) },
    chest: { c: 10, name: 'Moon Chest', pay: () => ({ items: { chest2: 1 } }) }, copper: { c: 11, name: 'Badge Ore', pay: () => ({ items: { badgeOre: 2 } }) },
    thread: { c: 2, of: 'sew-items', cols: 4, rows: 2, name: 'Dawn Thread', pay: () => ({ thread: 1 }) }   // about every sixth day (sewing.js)
  },
  lie: ['crystal', 'crystal', 'crystal', 'crystal', 'crystal', 'coins', 'coins', 'coins', 'star', 'star', 'star', 'pearl', 'pearl', 'pearl', 'basket', 'basket', 'ore', 'ore', 'copper', 'flame', 'feather', 'feather'],
  day: (now = Date.now()) => Math.floor(now / 864e5),
  rand(seed) { let a = (seed * 2654435761 + 97531) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  // the sky of one day: 11 islands and the gate, each {k kind, x, y = where she stands, f: [ids], hid}. `wings` = her Wings room is open (else crystals lie there instead of plumes).
  sky(day, wings = true) {
    const r = this.rand(day), mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, n = this.cols * this.rows, mid = n >> 1, corners = [0, this.cols - 1, n - this.cols, n - 1], hid = corners[Math.floor(r() * 4)];
    const cells = [mid, ...mix(Array.from({ length: n }, (_, i) => i).filter(i => i !== mid && i !== hid)).slice(0, this.kinds - 1)], kinds = mix(Array.from({ length: 12 }, (_, i) => i).filter(i => i !== this.gate)), lie = mix(this.lie.map(f => f === 'feather' && !wings ? 'crystal' : f)), cw = this.W / this.cols, ch = this.H / this.rows;
    const at = c => [((c % this.cols) + .5) * cw + (r() - .5) * cw * .26, (Math.floor(c / this.cols) + .56) * ch + (r() - .5) * ch * .30];
    const out = cells.map((c, i) => { const [x, y] = at(c); return { k: kinds[i], x, y, f: [lie[i * 2], lie[i * 2 + 1]], hid: false }; });
    if (day % this.nestEvery === 0) { const nest = out.find(o => o.k === 4); nest.f[1] = 'egg'; }
    if (globalThis.Sewing && day % Sewing.threadEvery === 2) { const o = out[1 + day % (out.length - 1)]; o.f[0] = 'thread'; }
    const [x, y] = at(hid); out.push({ k: this.gate, x, y, f: ['chest', 'jade'], hid: true }); return out;
  },
  wings: s => !globalThis.Unlocks || !!globalThis.WOW_NO_GATE || Unlocks.open(s, 'wings'),
  state(s, now = Date.now()) { const d = this.day(now), v = s.skyfl ??= { d, p: Array(12).fill(0), n: 0 }; if (v.d !== d) { v.d = d; v.p = Array(12).fill(0); delete v.b; } return v; },
  look(s, now = Date.now()) { return s.skyfl && s.skyfl.d === this.day(now) ? s.skyfl.p : Array(12).fill(0); },
  done(s, now) { return this.look(s, now).slice(0, this.kinds).filter(b => b === 3).length; },
  due(s, now) { return this.look(s, now).some(b => b !== 3); },
  pick(s, i, f, L, now = Date.now()) {
    const v = this.state(s, now), id = this.sky(v.d, this.wings(s))[i]?.f[f]; if (!id || v.p[i] >> f & 1) return null; v.p[i] |= 1 << f; v.n++;
    return { id, add: this.finds[id].pay(L) };
  },
  valid(v) { const i = (x, b) => Number.isInteger(x) && x >= 0 && x <= b; return v === undefined || !!v && typeof v === 'object' && i(v.d, 1e7) && Array.isArray(v.p) && v.p.length === 12 && v.p.every(b => i(b, 3)) && i(v.n, 1e9) && (v.b === undefined || v.b === 1); },
  // --- the flight, without pictures. g.hold = where the finger is (world), g.goal = where she goes by herself {x, y, i}, g.on = the island she stands on
  spots: [-94, 94],
  create(isles, p, beaten = false, hit = 100) { const m = isles[0], ok = !!beaten || p[isles.length - 1] > 0, g = { free: ok, hit, foe: null, isles: isles.map((o, i) => ({ ...o, i, p: p[i] || 0, veil: o.hid && !ok ? 1 : 0 })), x: m.x, y: m.y, vx: 0, vy: 0, dir: 1, on: 0, t: 0, hold: null, goal: null, k: null, ev: [] }; return g; },
  left(o) { return o.p !== 3; },
  // the next island with something on it; the hidden one only when nothing else is left (or she has found it already)
  next(g) { let b = null, m = 9e9; for (const o of g.isles) { if (!this.left(o) || o.hid && o.veil > .5 && g.isles.some(q => !q.hid && this.left(q))) continue; const d = Math.hypot(o.x - g.x, o.y - g.y); if (d < m) { m = d; b = o; } } return b; },
  near(g, x, y, r) { let b = null; for (const o of g.isles) { if (o.hid && !g.free) continue; const d = Math.hypot(o.x - x, (o.y - 50 - y) * 1.2); if (d < r) { r = d; b = o; } } return b; },
  lead(g, x, y) { g.hold = { x, y }; g.goal = null; },
  // the finger is gone: a short tap = fly there; after leading her the nearest island draws her down
  free(g, tap) { const h = g.hold; g.hold = null; if (!h) return; const o = tap ? this.near(g, h.x, h.y, 250) : this.near(g, g.x + g.vx * .35, g.y + g.vy * .35, 430); g.goal = o ? { x: o.x, y: o.y, i: o.i } : tap ? { x: h.x, y: h.y, i: -1 } : null; if (o && g.on === o.i) g.goal = null; },
  // --- the lion of the gate: he rises out of the clouds, hovers over his island and sways; everything in points of the sky
  wake(g, o) { const G = this.guard, m = g.hit * G.need; g.foe = { ax: o.x, ay: o.y - G.up, x: o.x, y: o.y - 60, t: 0, hp: m, max: m, cd: .3, n: 0, next: G.rise + 1.2, sh: [], th: null, dead: 0, her: 1 }; if (g.goal) g.goal = null; },
  fight(g, dt, rng = Math.random) {
    const G = this.guard, f = g.foe; f.t += dt; if (f.dead) { f.dead += dt; if (f.dead > G.fade) { g.foe = null; g.free = true; g.ev.push(['open']); const o = g.isles[g.isles.length - 1]; if (!g.hold) g.goal = { x: o.x, y: o.y, i: o.i }; } return; }
    const k = Math.min(1, f.t / G.rise), e = k * k * (3 - 2 * k); f.x = f.ax + Math.sin(f.t * .7) * 90 * e; f.y = f.ay + (1 - e) * 120 + Math.sin(f.t * 1.9) * 10; const dx = g.x - f.x, dy = g.y - 90 - f.y, d = Math.hypot(dx, dy) || 1;
    if (d < G.near && g.on < 0) { const q = (G.near - d) * Math.min(1, dt * 7); g.x += (dx || 1) / d * q; g.y += dy / d * q; } if (d > G.far + 260 || k < 1) { f.th = null; return; }
    if (Math.abs(g.vx) < 60 || !g.hold && !g.goal) g.dir = f.x > g.x ? 1 : -1;
    if (d < G.far && (f.cd -= dt) <= 0 && (f.x > g.x ? 1 : -1) === g.dir) { f.cd = G.shot; g.shotAt = g.t; f.sh.push({ x: g.x + g.dir * 58, y: g.y - 112, t: 0, sp: ++f.n % 5 === 0 }); g.ev.push(['shot']); }
    for (const s of f.sh) if ((s.t += dt) >= .3) { s.end = 1; const crit = !s.sp && rng() < .2, a = Math.round(g.hit * (s.sp ? 2.6 : crit ? 1.7 : 1) * (.88 + rng() * .24)); f.hp = Math.max(0, f.hp - a); g.ev.push(['hit', { a, kind: s.sp ? 'burst' : crit ? 'crit' : '', x: f.x, y: f.y }]); } f.sh = f.sh.filter(s => !s.end);
    if (f.th) { const h = f.th; if ((h.t += dt) >= G.wind + G.fly) { const on = Math.hypot(g.x - h.x, g.y - h.y) < 96, was = f.her; f.th = null; f.next = f.t + G.blow - G.wind; if (on) { f.her = Math.max(G.keep, f.her - G.hurt * (1 + rng() * .4)); g.vx += Math.sign(g.x - f.x || -1) * 150; } g.ev.push(['blow', { x: h.x, y: h.y, on, d: was - f.her }]); } } else if (f.t >= f.next) f.th = { x: g.x, y: g.y, t: 0 };
    if (!f.hp) { f.dead = .001; f.sh = []; f.th = null; g.ev.push(['fell', f]); }
  },
  tick(g, dt) {
    g.t += dt; const S = this.speed; let ax = 0, ay = 0; for (const o of g.isles) if (o.veil > 0) { const was = o.veil; if (o.open || Math.hypot(o.x - g.x, o.y - g.y) < 560) { o.open = 1; o.veil = Math.max(0, o.veil - dt / 1.1); if (was === 1) { g.ev.push(['found', o]); if (!g.free) this.wake(g, o); } } }
    if (g.foe) this.fight(g, dt);
    if (g.on >= 0 && (g.hold || g.goal)) { g.on = -1; g.k = null; g.ev.push(['up']); }
    if (g.on >= 0) {
      const o = g.isles[g.on], f = o.p === 0 ? (g.x > o.x + 10 ? 1 : 0) : o.p === 1 ? 1 : o.p === 2 ? 0 : -1;
      if (f < 0) { g.k = null; const d = o.x - g.x; g.x += Math.sign(d) * Math.min(Math.abs(d), 60 * dt); g.y += (o.y - g.y) * Math.min(1, dt * 6); g.vx = g.vy = 0; return; }
      const fx = o.x + this.spots[f], to = fx + (f ? -86 : 86), d = to - g.x; g.y += (o.y + 8 - g.y) * Math.min(1, dt * 6); g.x += Math.sign(d) * Math.min(Math.abs(d), 190 * dt); g.vx = g.vy = 0; if (Math.abs(d) > 4) { g.dir = d > 0 ? 1 : -1; g.k = null; return; }
      g.dir = f ? 1 : -1; if (!g.k || g.k.f !== f || g.k.i !== g.on) g.k = { i: g.on, f, t: 0 }; if ((g.k.t += dt) >= this.take) { o.p |= 1 << f; g.ev.push(['pick', { i: o.i, f, x: fx, y: o.y }]); g.k = null; if (o.p === 3) g.ev.push(['isle', o]); if (!g.isles.some(q => this.left(q))) g.ev.push(['all']); }
      return;
    }
    const h = g.hold || g.goal; if (h) { const dx = h.x - g.x, dy = h.y - g.y, d = Math.hypot(dx, dy) || 1, v = S * Math.min(1, d / (g.hold ? 150 : 210) + (g.goal ? .06 : 0)); if (d > 5) { ax = dx / d * v; ay = dy / d * v; } if (g.goal && d < 12) { const i = g.goal.i; g.goal = null; if (i >= 0) { g.on = i; g.vx = g.vy = 0; g.ev.push(['land', g.isles[i]]); return; } } }
    const q = Math.min(1, dt * (h ? 5 : 2.2)); g.vx += (ax - g.vx) * q; g.vy += (ay - g.vy) * q; g.x = Math.max(120, Math.min(this.W - 120, g.x + g.vx * dt)); g.y = Math.max(260, Math.min(this.H - 60, g.y + g.vy * dt)); if (Math.abs(g.vx) > 40 && (!g.foe || h)) g.dir = g.vx > 0 ? 1 : -1;
  },
  // somebody who only follows the lights (tests, the economy simulation): seconds for a whole sky
  play(isles, p = Array(12).fill(0), dt = 1 / 30, beaten = false) { const g = this.create(isles, p, beaten); let got = 0; while (g.t < 900) { this.tick(g, dt); for (const [n] of g.ev.splice(0)) if (n === 'pick') got++; if (g.on >= 0 && this.left(g.isles[g.on]) || g.goal) continue; const o = this.next(g); if (!o) break; this.lead(g, o.x, o.y - 50); this.free(g, true); } return { t: g.t, got }; }
};
globalThis.SkyFlight = SkyFlight;

/* SKYFLIGHT_UI */
// where one stands on every painted island: middle x, height, as shares of its cell (skf-isles-a / -b, 3 x 2 cells each)
const SKF_STAND = [[.51, .56], [.48, .57], [.49, .575], [.52, .435], [.47, .46], [.486, .475], [.505, .565], [.49, .545], [.49, .55], [.46, .52], [.48, .465], [.475, .49]], SKF_CELL = 640, SKF_HER = 190;
let skfR = null, skfFrom = '';
function skyFlightOpen(from) { skfFrom = from || (screen === 'skyflight' ? skfFrom : screen); go('skyflight'); }
function skfBack() { const f = skfFrom; skfFrom = ''; skfStop(); go(f && !['skyflight', 'dungeon', 'title'].includes(f) ? f : 'home'); }
function skfStop() { const r = skfR; if (r) { r.on = false; skfR = null; save(); } }
function skfNext() { const m = Math.ceil((864e5 - Date.now() % 864e5) / 6e4); return m >= 60 ? Math.floor(m / 60) + 'h ' + m % 60 + 'm' : m + 'm'; }
function skfRules() { howPop('Sky Flight', [[howPic('tut-hand'), 'Hold a finger', 'She flies where it is.'], [howPic('hi-flight'), 'Let go at an island', 'She lands and picks what lies there.'], [howPic('hi-daily'), 'New islands every day', 'Look behind the clouds too.']], 'No clock: the lights show the next island.'); }
function showSkyFlight() {
  skfStop(); const v = SkyFlight.state(S), isles = SkyFlight.sky(v.d, SkyFlight.wings(S)); ['skf-sky', 'skf-isles-a', 'skf-isles-b', 'skf-finds', 'sew-items', 'skf-clouds', ...(v.b || v.p[11] ? [] : ['skf-guard'])].forEach(a => artBitmap(a));
  $('#main').innerHTML = `<section class="skf-room"><canvas id="skfCv" aria-label="Sky with floating islands. Hold a finger where she should fly."></canvas>
    <button class="skf-n kit-tag" onclick="skfRules()" aria-label="How it works">${denPlain}<img src="${artPath('hi-flight')}" alt=""><b id="skfN">${SkyFlight.done(S)} / ${SkyFlight.kinds}</b></button><div class="skf-top"><button data-back aria-label="Back" onclick="skfBack()">‹</button></div>
    <div class="skf-say" id="skfSay" hidden></div>${v.n ? '' : `<div class="skf-hand" id="skfHand"><img src="${artPath('tut-hand')}" alt=""><b>Hold a finger: she flies there</b></div>`}</section>`;
  const cv = $('#skfCv'), g = SkyFlight.create(isles, v.p, v.b, skfHit()), r = { num: [], her: skfLook(), on: true, cv, c: cv.getContext?.('2d'), g, got: {}, fx: [], fly: [], say: [], q: Math.min(2, globalThis.devicePixelRatio || 1), ms: 16, f: 0, flap: 0, tilt: 0, up: 0, cam: null, day: v.d, led: 0 }; skfR = r;
  skfMotes(r); if (!SkyFlight.due(S)) { r.end = true; skfSay('New islands in ' + skfNext()); }
  const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; let id = null, t0 = 0, p0 = [0, 0];
  cv.onpointerdown = e => { id = e.pointerId; try { cv.setPointerCapture(id); } catch { } r.pt = p0 = at(e); t0 = performance.now(); r.led++; const h = $('#skfHand'); h?.remove?.(); e.preventDefault(); };
  cv.onpointermove = e => { if (e.pointerId === id) r.pt = at(e); };
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId !== id) return; id = null; const p = r.pt || p0; r.pt = null; SkyFlight.free(g, performance.now() - t0 < 280 && Math.hypot(p[0] - p0[0], p[1] - p0[1]) < 16); };
  if (!r.c) return; let last = performance.now();
  const loop = now => { if (skfR !== r || !r.on) return; if (screen !== 'skyflight' || !cv.isConnected) { skfStop(); return; } const raw = now - last, dt = Math.min(.05, raw / 1000); last = now; if (raw < 200) { r.ms += (raw - r.ms) * .04; if (r.ms > 27 && r.q > 1 && g.t > 3) { r.q = Math.max(1, r.q - .35); r.ms = 16; r.W = 0; } } if (!$('#modal')?.open && !r.shown) skfStep(r, dt); skfDraw(r); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
// what one arrow of hers does to the lion (as in Treasure Gallop), and her pictures for the air: the bow alone with the place of its grip, and the shooting pose without wings
function skfHit() { try { const st = WonderGear.stats(S), e = WonderScale.foe(level(), 1, 10), q = { stats: st, enemy: { def: e.def, edef: e.edef } }; return Math.max(1, Math.round((st.attack * heroMitK(q) + heroElem(q)) * .64 * (1 + (st.damageBonus || 0) / 100))); } catch { return 100; } }
function skfLook() {
  const o = { bow: null, aim: null }; if (typeof composeWardrobeCanvas !== 'function' || typeof heroPainted === 'function' && heroPainted() || typeof dyedLook !== 'function') return o;
  const { dress, hair } = dyedLook(), weapon = S.atelier?.weapon || ((S.reinaFashion?.equipped & 4) ? 12 : 13), tag = wardrobeExtrasTag(), plain = Dyes.split(dress)[0];
  Promise.resolve(composeWardrobeCanvas(dress, hair, weapon, '', tag, ['weaponBack', 'weapon'])).then(c => { if (c?.width) o.bow = { c, x: c.width / 2 - 500 + 792, y: c.height - 1600 + 754 }; }).catch(() => { });
  if (typeof SHOOT_META !== 'undefined' && SHOOT_META[plain]) Promise.resolve(globalThis.wowArtLazy?.(['fit-shoot-body', 'fit-shoot-' + plain])).then(() => composeWardrobeCanvas(dress, hair, weapon, '', tag, null, 'shoot')).then(c => { if (c?.width) o.aim = c; }).catch(() => { });
  return o;
}
function skfSay(text) { const el = $('#skfSay'); if (!el) return; el.textContent = text; el.hidden = false; el.classList?.remove('in'); void el.offsetWidth; el.classList?.add('in'); }
// screen px of a world point and back
const skfAt = (r, x, y) => [(x - r.cam[0]) * r.u + r.W / 2, (y - r.cam[1]) * r.u + r.H / 2];
function skfSize(r) { const W = r.cv.clientWidth, H = r.cv.clientHeight; if (!W || !H || r.W === W && r.H === H) return; r.W = W; r.H = H; r.z ??= 1; r.u0 = Math.min(H * .2, W * .36) / SKF_HER; r.u = r.u0 * r.z; r.cv.width = Math.round(W * r.q); r.cv.height = Math.round(H * r.q); const b = $('#skfN')?.parentElement?.getBoundingClientRect?.(), a = r.cv.getBoundingClientRect(); r.aimAt = b ? [b.left - a.left + 26, b.top - a.top + b.height / 2] : [46, H - 40]; }
function skfCam(r, k) { const g = r.g, f = g.foe, two = f && Math.hypot(g.x - f.x, g.y - f.y) < 700, slim = r.W < r.H * 1.15, zz = two && slim ? .84 : 1; r.z += (zz - r.z) * Math.min(1, k * .8); r.u = r.u0 * r.z; const hw = r.W / 2 / r.u, hh = r.H / 2 / r.u, pad = two ? 260 : 0, tx = Math.max(hw - pad, Math.min(SkyFlight.W - hw + pad, two ? f.x + (g.x - f.x) * (slim ? .44 : .6) : g.x + g.vx * .3)), ty = Math.max(hh - pad * .5, Math.min(SkyFlight.H - hh + pad * .5, two ? (f.y + g.y - 40) / 2 : g.y - 70 + g.vy * .22)); if (!r.cam) r.cam = [tx, ty]; r.cam[0] += (tx - r.cam[0]) * k; r.cam[1] += (ty - r.cam[1]) * k; }
function skfStep(r, dt) {
  skfSize(r); if (!r.W) return; const g = r.g; if (!r.cam) skfCam(r, 1);
  if (r.pt) SkyFlight.lead(g, (r.pt[0] - r.W / 2) / r.u + r.cam[0], (r.pt[1] - r.H / 2) / r.u + r.cam[1] + SKF_HER * .4);
  SkyFlight.tick(g, dt); skfCam(r, 1 - Math.exp(-dt * 4.2));
  const v = Math.hypot(g.vx, g.vy) / SkyFlight.speed, air = g.on < 0; r.up += ((air ? 1 : 0) - r.up) * Math.min(1, dt * 6); r.flap += dt * (air ? 6 + 4 * v : 2.2); r.f = (r.f + dt * 13) % 16;
  r.tilt += ((air ? Math.min(1, Math.abs(g.vx) / SkyFlight.speed) * .62 + g.vy / SkyFlight.speed * .16 : 0) - r.tilt) * Math.min(1, dt * 5);
  if (air && v > .25 && Math.random() < dt * 26) r.fx.push({ x: g.x - g.dir * 40 + (Math.random() - .5) * 40, y: g.y - 80 + (Math.random() - .5) * 50, vx: -g.vx * .12, vy: 8, t: 0, l: .8 + Math.random() * .4, s: 3 + Math.random() * 4, c: Math.random() < .5 ? '#fff6cf' : '#e9dcff' });
  for (const [n, x] of g.ev.splice(0)) {
    if (n === 'pick') skfPick(r, x); else if (n === 'land') { wowSfx?.('tap'); for (let i = 0; i < 9; i++) r.fx.push({ x: g.x + (Math.random() - .5) * 90, y: g.y - 4, vx: (Math.random() - .5) * 150, vy: -40 - Math.random() * 60, t: 0, l: .6, s: 4 + Math.random() * 4, c: '#fffbe8' }); }
    else if (n === 'found') { if (!g.foe) skfSay('The hidden gate!'); wowSfx?.('levelup'); }
    else if (n === 'hit') { r.nn = (r.nn || 0) + 1; r.hit = g.t; r.num.push({ text: fmt(x.a), kind: x.kind, x: x.x - (g.x > x.x ? 1 : -1) * (r.nn % 2 ? 150 : 90), y: x.y - 60 + (r.nn % 3) * 62, life: 1.15, row: r.nn % 3 }); if (r.num.length > 3) r.num.shift(); skfBurst(r, x.x, x.y, x.kind ? 9 : 5, '#ffe9a0'); wowSfx?.(x.kind ? 'crit' : 'hit'); }
    else if (n === 'blow') { r.boom = { ...x, t: g.t }; skfBurst(r, x.x, x.y - 60, 9, '#c9a2ff'); if (x.on) { wowSfx?.('hurt'); r.num.push({ text: '−' + fmt(Math.round(WonderGear.stats(S).health * x.d)), kind: 'hurt', x: g.x, y: g.y - 180, life: 1.15, row: 0 }); } }
    else if (n === 'fell') { SkyFlight.state(S).b = 1; save(); r.num = r.num.slice(-1); skfBurst(r, x.x, x.y, 26, '#fff2b8'); wowSfx?.('prism'); }
    else if (n === 'open') { skfSay('The gate is open!'); skfMotes(r); } else if (n === 'isle') { if (typeof trailTick === 'function') trailTick('flight'); const el = $('#skfN'); if (el) el.textContent = `${SkyFlight.done(S)} / ${SkyFlight.kinds}`; skfMotes(r); if (!x.hid && g.isles.every(o => o.hid ? o.p !== 3 && o.veil === 1 : o.p === 3)) skfSay('One place is still hidden'); }
    else if (n === 'all') r.end = g.t;
  }
  for (const p of r.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; } r.fx = r.fx.filter(p => p.t < p.l); for (const p of r.fly) p.t += dt; r.fly = r.fly.filter(p => p.t < 1.5);
  if (r.end > 0 && r.end !== true && g.t > r.end + 1.7) { r.end = true; r.shown = true; save(); resultShow({ win: true, title: 'A whole sky!', kicker: 'Every island visited', stars: null, body: `<div class="bag-gains">${rlGains(r.got)}</div>`, buttons: [['Nice!', 'gold', 'skfBack()']] }); }
}
function skfBurst(r, x, y, n, col) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.28, s = 80 + Math.random() * 190; r.fx.push({ x, y, vx: Math.cos(w) * s, vy: Math.sin(w) * s, t: 0, l: .45 + Math.random() * .35, s: 5 + Math.random() * 6, c: i % 3 ? col : '#ffffff' }); } }
function skfMotes(r) { r.to = SkyFlight.next(r.g); }
function skfPick(r, e) {
  const a = SkyFlight.pick(S, e.i, e.f, level()); if (!a) return; if (a.add.gold) a.add.gold = Math.round(a.add.gold * Realms.goldMul()); if (a.add.thread) Sewing.state(S).t += a.add.thread; const piece = a.id === 'chest' && typeof Sewing !== 'undefined' ? Sewing.piece(S) : null; Realms.give(S, a.add.tickets ? { ...a.add, tickets: a.add.tickets * 5 } : a.add); r.got = Realms.add(r.got, a.add); save();
  const n = a.add.gold || a.add.stone || a.add.shard || a.add.tickets || a.add.thread || Object.values(a.add.items || {})[0]; r.fly.push({ id: a.id, x: e.x, y: e.y, t: 0, n, text: `+${fmt(n)} ${SkyFlight.finds[a.id].name}` });
  if (piece) r.fly.push({ id: a.id, x: e.x + 90, y: e.y - 70, t: -.5, n: 1, text: piece.gown ? `Pattern complete: ${piece.gown.name}!` : `Pattern piece ${piece.n}/${piece.of}`, art: [7, 'sew-items', 4, 2] });
  for (let i = 0; i < 11; i++) { const w = Math.random() * 6.28, s = 60 + Math.random() * 130; r.fx.push({ x: e.x, y: e.y - 40, vx: Math.cos(w) * s, vy: Math.sin(w) * s - 40, t: 0, l: .5 + Math.random() * .3, s: 4 + Math.random() * 5, c: ['#fff2b8', '#ffd76a', '#ffffff'][i % 3] }); } wowSfx?.(['chest', 'egg', 'jade'].includes(a.id) ? 'prism' : 'star');
}
// --- pictures
const skfPic = id => { const i = artBitmap(id); return i && i.complete && i.naturalWidth ? i : null; };
function skfStar(c, x, y, s, a) { c.globalAlpha = a; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, d = i % 2 ? s * .3 : s; c.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } c.closePath(); c.fill(); c.globalAlpha = 1; }
function skfDraw(r) {
  const c = r.c; if (!r.W || !r.cam) { skfSize(r); if (!r.W) return; skfCam(r, 1); } const g = r.g, u = r.u, W = r.W, H = r.H, T = g.t, F = SkyFlight; c.setTransform(r.q, 0, 0, r.q, 0, 0); c.imageSmoothingQuality = 'high';
  const sky = skfPic('skf-sky'); if (sky) { const k = Math.max((W + (F.W * u - W) * .2) / sky.naturalWidth, (H + (F.H * u - H) * .2) / sky.naturalHeight), w = sky.naturalWidth * k, h = sky.naturalHeight * k, fx = Math.max(0, Math.min(1, (r.cam[0] * u - W / 2) / Math.max(1, F.W * u - W))), fy = Math.max(0, Math.min(1, (r.cam[1] * u - H / 2) / Math.max(1, F.H * u - H))); c.drawImage(sky, -(w - W) * fx, -(h - H) * fy, w, h); } else { c.fillStyle = '#9fc0f2'; c.fillRect(0, 0, W, H); }
  const cl = skfPic('skf-clouds'), cloud = (n, x, y, w, a) => { if (!cl || a <= 0) return; const cw = cl.naturalWidth / 2, ch = cl.naturalHeight / 2, h = w * ch / cw; if (x + w / 2 < 0 || x - w / 2 > W || y + h / 2 < 0 || y - h / 2 > H) return; c.globalAlpha = a; c.drawImage(cl, n % 2 * cw, (n >> 1) * ch, cw, ch, x - w / 2, y - h / 2, w, h); c.globalAlpha = 1; };
  // clouds that drift between the sky and the islands
  for (let i = 0; i < 9; i++) { const s = F.rand(i + 7)(), px = ((i * 737 + s * 500 + T * (6 + s * 7)) % (F.W + 900)) - 450, py = 200 + (i * 911 % F.H); cloud(i % 4, (px - r.cam[0]) * u * .78 + W / 2, (py - r.cam[1]) * u * .78 + H / 2, (330 + s * 260) * u, .62); }
  const A = skfPic('skf-isles-a'), B = skfPic('skf-isles-b'), fi = skfPic('skf-finds'), D = SKF_CELL * u;
  for (const o of g.isles.slice().sort((a, b) => a.y - b.y)) {
    const im = o.k < 6 ? A : B, [sx, sy] = skfAt(r, o.x, o.y + (o.i === g.on ? 0 : Math.sin(T * .8 + o.i * 2) * 5)); o.sy = sy; if (!im || sx < -D || sx > W + D || sy < -D * .8 || sy > H + D) continue; const cw = im.naturalWidth / 3, ch = im.naturalHeight / 2, n = o.k % 6, [mx, my] = SKF_STAND[o.k];
    if (o.hid && o.veil === 1) { c.globalAlpha = .0; } c.drawImage(im, n % 3 * cw, Math.floor(n / 3) * ch, cw, ch, sx - D * mx, sy - D * my, D, D); c.globalAlpha = 1;
    for (let f = 0; f < 2; f++) if (!(o.p >> f & 1) && !(o.hid && !g.free)) skfFind(r, fi, o, f, sx, sy, T);
    if (o.veil > 0) { const v = o.veil, out = (1 - v) * 260 * u; for (const [q, dx, dy, w] of [[2, -130, -20, 520], [1, 140, -80, 520], [2, 20, 90, 600], [0, -30, -170, 620], [2, 170, 40, 460]]) cloud(q, sx + dx * u + Math.sign(dx || 1) * out + Math.sin(T * .5 + dx) * 6, sy + dy * u - out * .25, w * u, v); }
  }
  // the lights: from her towards the next island with something on it
  if (r.to && !F.left(r.to)) skfMotes(r); if (T % 1 < .02) skfMotes(r);
  if (r.to && !g.foe && (g.on < 0 || g.isles[g.on].p === 3)) { const dx = r.to.x - g.x, dy = r.to.y - 50 - (g.y - 90), d = Math.hypot(dx, dy); if (d > 260) { c.fillStyle = '#ffe9a0'; for (let i = 0; i < 6; i++) { const s = (i / 6 + T * .22) % 1, q = 130 + s * Math.min(330, d - 230), [x, y] = skfAt(r, g.x + dx / d * q, g.y - 90 + dy / d * q); c.globalAlpha = 1; const a = Math.sin(s * Math.PI); c.fillStyle = '#fff'; c.globalAlpha = a * .3; c.beginPath(); c.arc(x, y, 15 * u, 0, 7); c.fill(); c.globalAlpha = a * .45; c.beginPath(); c.arc(x, y, 9 * u, 0, 7); c.fill(); skfStar(c, x, y, 15 * u, a); c.fillStyle = '#ffcf4d'; skfStar(c, x, y, 9 * u, a); } } }
  c.globalAlpha = 1; if (g.foe) skfFoe(r, c); skfHero(r, c); if (g.foe) skfShots(r, c); for (const p of r.fx) { const [x, y] = skfAt(r, p.x, p.y); c.fillStyle = p.c; skfStar(c, x, y, p.s * u * (1 + p.t), 1 - p.t / p.l); }
  if (r.num.length) { const z = r.W < 560 ? .7 : 1; for (const p of r.num) { p.life -= 1 / 60; if (p.life <= 0) continue; const [x, y] = skfAt(r, p.x, p.y); c.save(); c.translate(x, y); c.scale(z, z); crawlNumber(c, { ...p, x: 0, y: 0 }); c.restore(); } r.num = r.num.filter(p => p.life > 0); }
  // what she picked flies to the counter, its name rises
  for (const p of r.fly) { const [x, y] = skfAt(r, p.x, p.y - 60), e = Math.min(1, p.t / .8), z = 96 * u * (1 - e * .55), q = e * e, X = x + (r.aimAt[0] - x) * q, Y = y - 60 * u * Math.sin(e * 3.14) + (r.aimAt[1] - y) * q, A = skfCell(p.id, p.art); if (p.t < 0) continue; if (A && e < 1) c.drawImage(...A.a, X - z / 2, Y - z / 2, z, z * A.k); 
    const a = Math.min(1, p.t * 6, (1.5 - p.t) * 3), ty = Math.max(96, y - 74 * u - p.t * 34); c.globalAlpha = Math.max(0, a); c.font = `800 ${Math.max(18, 25 * u)}px WonderRound, Arial, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#4a2466'; c.strokeText(p.text, x, ty); c.fillStyle = '#fff3cf'; c.fillText(p.text, x, ty); c.globalAlpha = 1; }
  // a thin near cloud passes below her now and then
  for (let i = 0; i < 4; i++) { const px = ((i * 1370 + T * 16) % (F.W + 1200)) - 600, py = 500 + i * 720; cloud(i % 2 ? 0 : 3, (px - r.cam[0]) * u * 1.25 + W / 2, (py - r.cam[1]) * u * 1.25 + H * .72, 560 * u, .5); }
}
// the picture of a find: a cell of its atlas
function skfCell(id, art) { const f = SkyFlight.finds[id], [n, of, cols, rows] = art || [f.c, f.of || 'skf-finds', f.cols || 4, f.rows || 3], im = skfPic(of); if (!im) return null; const w = im.naturalWidth / cols, h = im.naturalHeight / rows; return { a: [im, n % cols * w, Math.floor(n / cols) * h, w, h], k: h / w }; }
function skfFind(r, fi, o, f, sx, sy, T) {
  if (!fi) return; const c = r.c, u = r.u, g = r.g, n = SkyFlight.finds[o.f[f]].c, k = g.k && g.k.i === o.i && g.k.f === f ? g.k.t / SkyFlight.take : 0, x = sx + SkyFlight.spots[f] * u, y = sy, cw = fi.naturalWidth / 4, ch = fi.naturalHeight / 3, z = 104 * u * (1 + k * .16), h = z * ch / cw, wob = k ? Math.sin(T * 38) * .05 * k : 0;
  if (k) { c.lineWidth = 6 * u; c.strokeStyle = 'rgba(122,84,190,.35)'; c.beginPath(); c.ellipse(x, y, 62 * u, 24 * u, 0, 0, 7); c.stroke(); c.lineCap = 'round'; c.strokeStyle = '#8d5bd8'; c.beginPath(); c.ellipse(x, y, 62 * u, 24 * u, 0, Math.PI / 2, Math.PI / 2 + k * 6.283); c.stroke(); const q = Math.PI / 2 + k * 6.283; c.fillStyle = '#fff'; skfStar(c, x + Math.cos(q) * 62 * u, y + Math.sin(q) * 24 * u, 15 * u, 1); c.fillStyle = '#ffd76a'; skfStar(c, x + Math.cos(q) * 62 * u, y + Math.sin(q) * 24 * u, 11 * u, 1); }
  else { c.fillStyle = 'rgba(40,50,30,.22)'; c.beginPath(); c.ellipse(x, y, 40 * u, 12 * u, 0, 0, 7); c.fill(); }
  c.save(); c.translate(x, y + 6 * u); c.rotate(wob); c.drawImage(fi, n % 4 * cw, (n >> 2) * ch, cw, ch, -z / 2, -h * .93, z, h); c.restore();
  if (!k) { const s = (T * .6 + o.i * .37 + f * .5) % 1; c.fillStyle = '#fff'; skfStar(c, x + Math.cos(o.i * 3 + Math.floor(T * .6 + o.i * .37 + f * .5) * 2.4) * 26 * u, y - 50 * u + Math.sin(o.i + Math.floor(T * .6)) * 18 * u, 13 * u * Math.sin(s * 3.14), Math.sin(s * 3.14)); }
}
// her: the painted flight where her look has one, else the worn look leaning forward; the wings she wears beat about their root
function skfHero(r, c) {
  const g = r.g, u = r.u, h = SKF_HER * u, bob = Math.sin(g.t * 2.4) * 7 * u * r.up, [x, y0] = skfAt(r, g.x, g.y), y = y0 + bob - r.up * 6 * u, wid = fashionWing()?.id || '', wing = wid ? skfPic(wid) : null, up = r.up;
  if (up < .95) { c.fillStyle = `rgba(40,50,30,${.28 * (1 - up)})`; c.beginPath(); c.ellipse(x, y0 + 2 * u, 34 * u, 10 * u, 0, 0, 7); c.fill(); }
  const painted = typeof heroPainted === 'function' && heroPainted() ? skfPic(heroArt('look')) : null, L = !painted && typeof registeredLook === 'function' ? registeredLook() : null, mv = L && typeof MOVE_LOOKS !== 'undefined' && !(typeof Dyes !== 'undefined' && Dyes.worn(S, L.dress)) ? MOVE_LOOKS[L.dress + '/' + L.hair] : '', sheet = mv && Math.abs(g.vx) > 60 && up > .5 ? skfPic('move-' + mv + '-fly') : null;
  c.save();
  if (sheet) {
    const [cw, ch, fx, , dys, fy] = MOVE_META[mv].fly, k = h / 690, i = Math.floor(r.f) % 16, ox = -(fx - 170) * k, oy = -(fy + 520) * k, sw = sheet.naturalWidth / 4, sh = sheet.naturalHeight / 4; c.translate(x, y); c.scale(g.dir, 1);
    if (wing) { const s = h * .98 / Math.max(wing.naturalWidth, wing.naturalHeight * 1.2), b = Math.sin(r.flap), R = [ox + (fx - 104) * k, oy + (fy + 128) * k + dys[i] * k], half = (dx, dy, t, sx) => { c.save(); c.translate(R[0] + dx, R[1] + dy); c.rotate(t); c.scale(s * sx, s); const w = wing.naturalWidth / 2; c.drawImage(wing, 0, 0, w, wing.naturalHeight, -w, -((typeof WING_FLAP !== 'undefined' && WING_FLAP[wid]) || .58) * wing.naturalHeight, w, wing.naturalHeight); c.restore(); }; half(h * .035, -h * .012, .5 + b * .34, .74); half(0, 0, .16 + b * .42, .92 - .1 * b); }
    const H = MOVE_META[mv].fly[6], B = r.her?.bow; if (H && B) { const s = h / 740 / 2; c.save(); c.translate(ox + (H[i][0] + 8) * k, oy + H[i][1] * k); c.rotate(1); c.scale(s, s); c.drawImage(B.c, -B.x, -B.y); c.restore(); }   // the bow she wears is always in her hand
    c.drawImage(sheet, i % 4 * sw, (i >> 2) * sh, sw, sh, ox, oy, cw * k, ch * k); c.restore(); return;
  }
  const war = g.foe && !g.foe.dead && g.t - (g.shotAt ?? -9) < 1.4 && Math.abs(g.vx) < 200;
  if (painted && war && typeof saberDraw === 'function') { c.restore(); saberDraw(c, { clock: g.t, heroShotAt: g.shotAt, crawl: { enemy: { x: g.foe.x }, hero: { x: g.x, y: 0, tx: g.x, ty: 0 } } }, x, y, 450 * h / 740 * 1.05, h * 1.05); return; }
  c.translate(x, y - h * .45); c.scale(g.dir, 1); c.rotate(r.tilt * up * (war ? .3 : 1)); const q = h / 740, w = 500 * q, X = -w / 2, Y = -h * .55 - 40 * q, a = up > .3 ? Math.sin(r.flap) * .3 + .08 : Math.sin(r.flap) * .1;
  if (wing && !painted) { const fw = wing.naturalWidth, fh = wing.naturalHeight, kk = Math.min(720 / fw, 600 / fh), ww = fw * kk * q * 1.12, wh = fh * kk * q * 1.12, wx = X + (-135 + (720 - fw * kk) / 2) * q, wy = Y + Math.max(-98, -115 + (600 - fh * kk) / 2) * q, rf = (typeof WING_FLAP !== 'undefined' && WING_FLAP[wid]) || .58; for (const s of [-1, 1]) { c.save(); c.translate(wx + ww / 2, wy + wh * rf); c.rotate(s < 0 ? a : -a); c.scale(1, 1 - Math.abs(a) * .12); c.drawImage(wing, s < 0 ? 0 : fw / 2, 0, fw / 2, fh, s < 0 ? -ww / 2 - .3 : -.3, -wh * rf, ww / 2 + .6, wh); c.restore(); } }
  if (painted) { const W = h * painted.naturalWidth / painted.naturalHeight; c.drawImage(painted, -W / 2, -h * .55, W, h); }
  else { const b = war && r.her?.aim || (typeof registeredCombatBitmap === 'function' ? registeredCombatBitmap(true) : null), bw = b && (b.naturalWidth || b.width) / 2, bh = b && (b.naturalHeight || b.height) / 2; if (bw) c.drawImage(b, X - (bw - 500) / 2 * q, Y - (bh - 800) * q, bw * q, bh * q); }
  c.restore();
}
// Bellwing: 3 x 2 cells of skf-guard (four beats of the wings, gathering, throwing), every cell hung on the jewel of his breast (SKF_GEM, shares of the cell) so that only the wings move
const SKF_GEM = [[.348, .535], [.344, .531], [.346, .473], [.3625, .483], [.344, .421], [.344, .49]];
function skfFoe(r, c) {
  const f = r.g.foe, u = r.u, im = skfPic('skf-guard'), G = SkyFlight.guard, [x, y] = skfAt(r, f.x, f.y), th = f.th; if (th) { const [tx, ty] = skfAt(r, th.x, th.y - 70), k = Math.min(1, th.t / G.wind); c.globalAlpha = .28 * k; c.fillStyle = '#7a3fc0'; c.beginPath(); c.arc(tx, ty, 96 * u * (.5 + .5 * k), 0, 7); c.fill(); c.globalAlpha = .9 * k; c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }
  if (!im) return; const cw = im.naturalWidth / 3, ch = im.naturalHeight / 2, D = 560 * u, n = th ? th.t < G.wind ? 4 : 5 : [0, 1, 2, 3][Math.floor(f.t * 7) % 4], [mx, my] = SKF_GEM[n], die = f.dead ? Math.min(1, f.dead / G.fade) : 0, a = Math.min(1, f.t / .7) * (1 - Math.max(0, die - .3) / .7), side = r.g.x > f.x ? -1 : 1, go = th && th.t > G.wind ? Math.sin(Math.min(1, (th.t - G.wind) / G.fly) * Math.PI) : 0, s = (1 + die * .14) * (.7 + .3 * Math.min(1, f.t / G.rise));
  c.save(); c.globalAlpha = a; c.translate(x - side * go * 40 * u + (die ? Math.sin(r.g.t * 60) * 5 * (1 - die) : 0), y - die * 40 * u); c.scale(side * s, s); c.drawImage(im, n % 3 * cw, (n > 2 ? 1 : 0) * ch, cw, ch, -D * mx - D * .06, -D * my, D, D);
  const fl = die ? Math.min(1, die * 1.6) : Math.max(0, .5 - (r.g.t - (r.hit ?? -9)) * 4.5); if (fl > .02) { c.globalAlpha = a * fl; const w = tglWhite(im), q = w.width / im.naturalWidth; c.drawImage(w, n % 3 * cw * q, (n > 2 ? 1 : 0) * ch * q, cw * q, ch * q, -D * mx - D * .06, -D * my, D, D); } c.restore(); c.globalAlpha = 1;
  if (!f.dead && f.t > G.rise) { const w = 210 * u, bx = x - w / 2, by = Math.max(60, y - 262 * u), z = Math.max(16, 26 * u); c.font = `800 ${z}px WonderRound, Arial, sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#4a2466'; c.strokeText(G.name, x, by - 8); c.fillStyle = '#fff3cf'; c.fillText(G.name, x, by - 8); r.bar = r.bar == null ? 1 : r.bar + (f.hp / f.max - r.bar) * .14; skfBar(c, bx, by, w, Math.max(8, 12 * u), r.bar, '#d8573c'); }
}
function skfBar(c, x, y, w, h, p, col) { c.fillStyle = '#4a2466'; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, h + 6, h); c.fill(); c.fillStyle = '#e8d9b4'; c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); if (p > .01) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, Math.max(h, w * p), h, h / 2); c.fill(); } }
// what flies: her arrows, his ball of light, the numbers; her own health over her head
function skfShots(r, c) {
  const g = r.g, f = g.foe, u = r.u, G = SkyFlight.guard; for (const s of f.sh) { const k = Math.min(1, s.t / .3), an = Math.atan2(f.y - s.y, f.x - s.x), [x, y] = skfAt(r, s.x + (f.x - s.x) * k, s.y + (f.y - s.y) * k), w = 105 * u; if (s.sp) for (const o of [-1, 1]) drawGoldenArrow(c, x, y + o * 30 * u * (1 - k * .5), w, an - o * .05); drawGoldenArrow(c, x, y, s.sp ? w * 1.25 : w, an); }
  const h = f.th; if (h && h.t > G.wind) { const k = Math.min(1, (h.t - G.wind) / G.fly), sx = f.x + (g.x > f.x ? 1 : -1) * 90, sy = f.y + 20; for (let i = 6; i >= 0; i--) { const j = Math.max(0, k - i * .05), q = 105 * u * (1 - i * .11), [x, y] = skfAt(r, sx + (h.x - sx) * j, sy + (h.y - 70 - sy) * j); c.globalAlpha = i ? .5 - i * .06 : 1; c.drawImage(tglOrb(), x - q / 2, y - q / 2, q, q); } c.globalAlpha = 1; }
  const b = r.boom, k = b ? (g.t - b.t) / .4 : 1; if (k < 1) { const [x, y] = skfAt(r, b.x, b.y - 70); c.globalAlpha = 1 - k; c.lineWidth = 6 * (1 - k) + 1; c.strokeStyle = b.on ? '#ff8a6a' : '#c9a2ff'; c.beginPath(); c.arc(x, y, (40 + 90 * k) * u, 0, 7); c.stroke(); c.globalAlpha = 1; }
  if (!f.dead && f.t > G.rise) { const [x, y] = skfAt(r, g.x, g.y - 222), w = 110 * u; r.hp = r.hp == null ? 1 : r.hp + (f.her - r.hp) * .14; skfBar(c, x - w / 2, y, w, Math.max(6, 8 * u), r.hp, r.hp > .5 ? '#4cc46e' : '#f0a832'); }
}
