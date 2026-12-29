// Glass Friends (2026-12-29, user about an advert for a colour sorting game: "Emilio would like such a mini game too", "you can put it
// into the mini games, but with our own ideas"). Only the thought of pouring colours is taken; the rest is ours: a glass baby animal
// with wings sleeps on a pedestal. Glass flowers full of nectar bend on their stems and pour into each other ("perhaps no bottles at all?",
// she chose the flowers of three pictures); a flower that holds only one colour is emptied by a hummingbird, which carries it to the animal.
// Every other three levels fireflies sit in golden lanterns instead and fly from one to the other ("fireflies are good too, one can also change").
// Golden wings with four big feathers are the third look ("you can add the wings too"). From level 19 on it gets harder ("something more difficult for him"):
// mist = lower colours show only when they come to the top (`g.h[i]` = how many are still hidden), and levels with a single empty flower.
// When the animal is full to the brim it wakes up and flies away. 24 friends; the woken ones stand in "Friends".
// Nothing can be lost: no clock, one step back as often as wanted, a hint, one more flower per level (the code still says vase for a flower).
// Rules in `GlassFriends` (pure, tested in scripts/test.mjs); screen below the GLASS_UI marker. Placeholders.
const GlassFriends = {
  cap: 4,
  friends: ['Dragonling', 'Fox', 'Whale', 'Unicorn', 'Owl', 'Bunny', 'Kitten', 'Turtle', 'Penguin', 'Elephant', 'Hedgehog', 'Seahorse',
    'Bear', 'Fawn', 'Frog', 'Octopus', 'Lion', 'Squirrel', 'Otter', 'Koala', 'Dolphin', 'Swan', 'Panda', 'Phoenix'],
  // red, sky blue, yellow, green, violet, orange, pink, night blue, cream: told apart at a glance
  colours: ['#d8363f', '#46a6ea', '#f9c92f', '#54aa38', '#8a4cc6', '#f08222', '#f27fae', '#2c3f94', '#fbeed2'],
  hash(n, salt) { let h = 2166136261 ^ salt; h = Math.imul(h ^ n, 16777619); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
  // Level n: how many colours (= how many full vases), empty vases, the friend; kind of the look = 0 flowers, 1 fireflies in lanterns, 2 feathers in wings (fly = one of the two that hang
  // and fly over); vase = which of its three shapes (the slim tulip where there are many flowers); mist = hidden colours
  looks: [0, 1, 2, 0, 1, 0, 2, 1],
  level(n) {
    const k = n <= 1 ? 2 : n <= 3 ? 3 : n <= 6 ? 4 : n <= 11 ? 5 : n <= 18 ? 6 : n <= 27 ? 7 : n <= 39 ? 8 : 9, b = Math.floor((n - 1) / 3), kind = b < 8 ? this.looks[b] : b % 3;
    // from 19 on every three levels: a quiet one (later with mist), one with a single empty flower, one with mist (later both)
    const late = n > 18, w = (n - 19) % 3, t = Math.floor((n - 19) / 3), mist = late && (w === 2 || w === 0 && t > 1 || w === 1 && t > 4), tight = late ? w === 1 || w === 2 && t > 3 : n > 8 && n % 5 === 0;
    return { n, k, empty: n <= 1 || tight ? 1 : 2, mist, tight, friend: (n - 1) % this.friends.length, kind, fly: kind > 0, vase: kind || k <= 6 ? Math.floor((n - 1) / 6) % 3 : 0 };
  },
  run(s) { const c = s[s.length - 1]; let n = 0; while (n < s.length && s[s.length - 1 - n] === c) n++; return n; },
  full(s) { return s.length === this.cap && this.run(s) === this.cap; },
  // how many layers go over from vase a into vase b (0 = not possible)
  fits(v, a, b) {
    const A = v[a], B = v[b]; if (a === b || !A || B === undefined || B.length >= this.cap || (B && B[B.length - 1] !== A[A.length - 1])) return 0;
    return Math.min(this.run(A), this.cap - B.length);
  },
  // the same, without moves that change nothing (one colour into an empty vase)
  useful(v, a, b) { const n = this.fits(v, a, b); return n && !(v[b] === '' && this.run(v[a]) === v[a].length) ? n : 0; },
  pour(v, a, b) { const n = this.fits(v, a, b); if (!n) return null; const w = v.slice(), c = w[a].slice(-1); w[a] = w[a].slice(0, -n); w[b] += c.repeat(n); const full = this.full(w[b]); if (full) w[b] = ''; return { v: w, n, c: +c, full }; },
  // Shortest-ish way to the end: best-first search. Returns [[a, b], ...], [] when done, null when there is none (or none found).
  solve(v, limit = 6000) {
    const key = w => w.slice().sort().join('|'), left = w => w.reduce((t, s) => { for (let i = 0; i < s.length; i++) if (!i || s[i] !== s[i - 1]) t++; return t; }, 0);
    const heap = [], push = o => { let i = heap.push(o) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p].p <= o.p) break; heap[i] = heap[p]; heap[i = p] = o; } };
    const pop = () => { const top = heap[0], o = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].p < heap[c].p) c++; if (heap[c].p >= o.p) break; heap[i] = heap[c]; i = c; } heap[i] = o; } return top; };
    const seen = new Set([key(v)]); push({ v, d: 0, p: 0, up: null, m: null });
    for (let k = 0; heap.length && k < limit; k++) {
      const o = pop(); if (o.v.every(s => !s)) { const way = []; for (let q = o; q.m; q = q.up) way.unshift(q.m); return way; }
      let blank = false;
      for (let a = 0; a < o.v.length; a++) { blank = false; for (let b = 0; b < o.v.length; b++) {
        if (o.v[b] === '') { if (blank) continue; blank = true; }
        if (!this.useful(o.v, a, b)) continue;
        const r = this.pour(o.v, a, b), id = key(r.v); if (seen.has(id)) continue; seen.add(id);
        push({ v: r.v, d: o.d + 1, p: o.d + 1 + 2.2 * left(r.v), up: o, m: [a, b] });
      } }
    }
    return null;
  },
  // The vases of level n: always the same for everybody, never a finished vase at the start, always solvable.
  deal(n) {
    const L = this.level(n);
    for (let t = 0; t < 200; t++) {
      const all = []; for (let c = 0; c < L.k; c++) for (let i = 0; i < this.cap; i++) all.push(c);
      // which colours: the first levels take the clearest ones
      const pal = [...Array(this.colours.length).keys()]; if (n > 3) pal.sort((a, b) => this.hash(n, a + 31) - this.hash(n, b + 31));
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(this.hash(n * 97 + t, i + 501) * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      const v = Array.from({ length: L.k }, (_, i) => all.slice(i * this.cap, (i + 1) * this.cap).map(c => pal[c]).join(''));
      if (v.some(s => this.full(s)) || v.filter(s => this.run(s) > 2).length) continue;
      const w = [...v, ...Array(L.empty).fill('')], way = this.solve(w); if (way && way.length >= L.k) return w;
    }
    return null;
  },
  create(n) { const v = this.deal(n); return { n, v, h: v.map(s => this.level(n).mist ? s.length - this.run(s) : 0), f: [], x: 0, hist: [] }; },
  // what comes to the top is seen and stays seen, also after a step back
  look(g) { g.h = g.v.map((s, i) => Math.max(0, Math.min(g.h?.[i] || 0, s.length - this.run(s)))); },
  won(g) { return g.f.length === this.level(g.n).k; },
  move(g, a, b) {
    const r = this.pour(g.v, a, b); if (!r) return null;
    g.hist.push([g.v, g.f.length]); if (g.hist.length > 200) g.hist.shift(); g.v = r.v; if (r.full) g.f.push(r.c); this.look(g); return r;
  },
  undo(g) { const h = g.hist.pop(); if (!h) return false; g.v = h[0].length < g.v.length ? [...h[0], ...Array(g.v.length - h[0].length).fill('')] : h[0]; g.f.length = h[1]; this.look(g); return true; },
  more(g) { if (g.x) return false; g.x = 1; g.v = [...g.v, '']; this.look(g); return true; },
  hint(g) {
    const id = g.v.join('|'); if (g.plan && g.plan.id === id && g.plan.way.length) return g.plan.way[0];
    const way = this.solve(g.v, 12000); g.plan = { id, way: way || [] }; return way && way[0] || null;
  },
  // after the hinted move the rest of the way stays the plan, so hints never walk in a circle
  follow(g, a, b) { const w = g.plan?.way; if (w && w[0] && w[0][0] === a && w[0][1] === b) g.plan = { id: g.v.join('|'), way: w.slice(1) }; },
  stuck(g) { return !this.won(g) && !g.v.some((_, a) => g.v.some((_, b) => this.useful(g.v, a, b))); },
  reward(n) { return { gold: Math.min(1500, 200 + 20 * n), xp: Math.min(150, 20 + 2 * n), items: n % 10 === 0 ? ['chest2'] : n % 5 === 0 ? ['chest1'] : [] }; },
  woken(v) { return Math.min(this.friends.length, v?.lv || 0); },
  // S.glass {lv: levels done, run?: the level being played {n, v, f, x, h?: hidden ones}}; a run that no longer fits its level is left out by showGlass, the levels done stay
  runOk(r) {
    if (r === undefined) return true; const L = r && Number.isInteger(r.n) && r.n >= 1 && r.n <= 100001 && this.level(r.n);
    if (!L || r.h !== undefined && !(Array.isArray(r.h) && r.h.length === r.v?.length && r.h.every(x => Number.isInteger(x) && x >= 0 && x < 4)) || !Array.isArray(r.v) || (r.x !== 0 && r.x !== 1) || r.v.length !== L.k + L.empty + r.x || !Array.isArray(r.f) || r.f.length > L.k || new Set(r.f).size !== r.f.length || r.f.some(c => !Number.isInteger(c) || c < 0 || c > 8)) return false;
    if (!r.v.every(s => typeof s === 'string' && /^[0-8]{0,4}$/.test(s))) return false;
    const n = {}; for (const c of r.v.join('')) n[c] = (n[c] || 0) + 1;
    return Object.values(n).every(x => x === this.cap) && Object.keys(n).length + r.f.length === L.k && r.f.every(c => !n[c]);
  },
  valid(v) { return v === undefined || !!v && typeof v === 'object' && Number.isSafeInteger(v.lv) && v.lv >= 0 && v.lv <= 100000 && (v.run === undefined || !!v.run && typeof v.run === 'object' && JSON.stringify(v.run).length < 400); }
};
if (typeof module !== 'undefined') module.exports = { GlassFriends };

/* GLASS_UI */
// sizes of the pictures (scripts/build-glass-art.py prints them): f = glass box w, h and where the living one lies over it;
// v = flower cell and per kind [lip x, lip y, inside top, inside bottom, width], all in shares of the cell; bird = cell and the tip of its beak
const GFR_META = {f:[[674,769,-.114,-.021,1.116,1.04],[738,743,-.051,-.039,1.046,1.083],[783,698,-.018,.001,1.063,1.054],[776,746,-.036,-.087,1.03,1.123],[710,723,-.131,-.083,1.185,1.108],[643,822,-.137,-.06,1.128,1.073],[730,804,-.07,-.016,1.099,1.061],[698,727,-.093,-.006,1.112,1.062],[722,739,-.1,-.012,1.107,1.06],[740,800,-.07,-.049,1.095,1.076],[742,748,-.125,-.079,1.158,1.108],[646,837,-.065,-.045,1.121,1.068],[670,727,-.125,-.054,1.169,1.066],[683,733,-.117,-.057,1.1,1.085],[660,646,-.124,-.04,1.164,1.071],[712,658,-.087,-.111,1.108,1.128],[702,762,-.138,-.102,1.168,1.101],[746,730,-.105,-.107,1.122,1.11],[641,738,-.147,-.033,1.226,1.118],[716,760,-.151,-.036,1.194,1.118],[678,721,-.136,-.029,1.168,1.133],[637,740,-.151,-.055,1.182,1.126],[696,765,-.149,-.047,1.204,1.124],[772,788,-.113,-.06,1.165,1.129]],v:{w:887,h:1042,k:[[.852,.063,.014,.875,.709],[.994,.119,.028,.873,.986],[.993,.187,.022,.875,.986]]},bird:[1089,891,.815,.723],box:[2742,508],leaves:[1007,360],pedestal:[837,553],lamp:[556,1225],shelf:[2655,416],wing:[501,853,[[[0.337,0.811],[0.4,0.663],[0.463,0.506],[0.504,0.353]],[[0.431,0.804],[0.407,0.66],[0.429,0.515],[0.546,0.345]],[[0.341,0.815],[0.384,0.67],[0.448,0.516],[0.512,0.348]]]]};
const GFR_COL = [...GlassFriends.colours, '#81789f'];      // the last one = a colour that still hides in the mist
const GFR_FILL = [.19, .25, .3], GFR_LOW = [.045, .035, .045], GFR_STEM = .24;       // where the full vase's surface stands, and how far above the glass floor counting begins (shares of the cell); the stem under the flower
const GFR_POT = ['flower', 'lantern', 'wing'];
let gfr = null, gfrArtOk = false;
const gfrSnd = k => { if (typeof WowAudio !== 'undefined') WowAudio.sfx(k); };
const gfrMix = (hex, to, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), a = p(hex), b = p(to); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`; };
const gfrEase = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
function gfrState() { if (!GlassFriends.valid(S.glass) || !S.glass) S.glass = { lv: 0 }; return S.glass; }
function gfrKeep() { const v = gfrState(), g = gfr?.g; if (!g) return; if (GlassFriends.won(g) || !g.hist.length && !g.x) delete v.run; else v.run = { n: g.n, v: g.v.slice(), f: g.f.slice(), x: g.x, ...(g.h.some(h => h) ? { h: g.h.slice() } : {}) }; save(); }
function gfrStop() { if (!gfr) return; cancelAnimationFrame(gfr.raf); gfr.ro?.disconnect(); gfr = null; }
function gfrIds(n) { const L = GlassFriends.level(n); return [...(L.kind === 2 ? ['glass-wings', 'glass-shelf'] : L.fly ? ['glass-flies', 'glass-lanterns', 'glass-shelf'] : ['glass-flowers', 'glass-box', 'glass-leaves', 'glass-bird']), 'glass-pedestal', 'glass-rope', 'glass-bg-wide', 'glass-bg-tall', 'tut-hand', 'glass-f' + (L.friend + 1), 'glass-a' + (L.friend + 1)]; }

function showGlass() {
  const v = gfrState(); gfrStop(); gfrArtOk = false; if (typeof vowArtVars === 'function') vowArtVars();
  document.documentElement.style.setProperty('--gfrs', `url('${artPath('glass-signs')}')`); document.documentElement.style.setProperty('--gfrf', `url('${artPath('glass-small')}')`);
  const n = v.run?.n === v.lv + 1 ? v.run.n : v.lv + 1, g = GlassFriends.create(n);
  if (v.run && v.run.n === n && GlassFriends.runOk(v.run)) { g.v = v.run.v.slice(); g.f = v.run.f.slice(); g.x = v.run.x; g.h = v.run.h ? v.run.h.slice() : g.v.map(() => 0); GlassFriends.look(g); }
  gfr = { g, sel: -1, an: [], wait: [], fx: [], t: 0, last: 0, fill: g.f.map(c => ({ c, u: 1 })), end: 0, hint: null, drop: performance.now() };
  $('#main').innerHTML = `<section class="gfr-room"><canvas id="gfrC"></canvas>
    <button data-back onclick="go('games')" aria-label="Back">‹</button>
    <div class="gfr-top"><button class="fst-s" onclick="gfrFriends()">${denPlain}<b id="gfrN"></b></button><h2 id="gfrL"></h2></div>
    <p class="gfr-say" id="gfrSay"></p>
    <div class="gfr-tools">${[['gfrUndo()', 'Step back'], ['gfrHint()', 'Hint'], ['gfrMore()', 'New ' + GFR_POT[GlassFriends.level(n).kind]]].map(([f, t], i) => `<button class="gfr-t t${i}" id="gfrT${i}" onclick="${f}">${denPlain}<i style="background-position:${(i === 2 ? 2 + GlassFriends.level(n).kind : i) / 4 * 100}% 0"></i><span>${t}</span></button>`).join('')}</div>
    <div class="gfr-end" id="gfrEnd"></div></section>`;
  const cv = $('#gfrC'); cv.addEventListener('pointerdown', gfrTap);
  gfr.ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { if (gfr) { gfrLayout(); gfrRun(); } }); gfr.ro?.observe(cv);
  gfrText(); const me = gfr; gfrLoad(gfrIds(n)).then(() => { if (gfr !== me) return; gfrArtOk = true; gfr.drop = performance.now(); gfrLayout(); gfrRun(); gfrLoad(gfrIds(n + 1)); });
}
function gfrLoad(ids) { return Promise.all(ids.map(id => { const im = artBitmap(id); return !im || im.complete ? 0 : new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }); })); }
function gfrText() {
  const g = gfr.g, v = gfrState(), L = $('#gfrL'), Q = GlassFriends.level(g.n), pot = GFR_POT[Q.kind]; if (!L) return;
  L.textContent = 'Level ' + g.n; $('#gfrN').textContent = `Friends ${GlassFriends.woken(v)} / ${GlassFriends.friends.length}`;
  $('#gfrT0').classList.toggle('off', !g.hist.length); $('#gfrT2').classList.toggle('off', !!g.x);
  const stuck = !gfr.an.length && !gfr.wait.length && GlassFriends.stuck(g), name = GlassFriends.friends[GlassFriends.level(g.n).friend];
  $('#gfrT0').classList.toggle('call', stuck); $('#gfrT2').classList.toggle('call', stuck && !g.x);
  $('#gfrSay').textContent = gfr.end ? '' : stuck ? (g.x ? 'Nothing fits here: take a step back' : `Nothing fits: take a new ${pot} or a step back`) : g.n === 1 ? (g.f.length ? 'One more colour!' : 'Tap a flower, then the flower to pour into') : g.n <= 3 && !g.f.length ? `Fill the ${name} and it wakes up` : g.f.length || g.n > 33 ? '' : Q.mist ? 'Hidden colours show when they are on top' : Q.tight ? `Only one empty ${pot}: think ahead` : '';
}

// ---- layout: everything in device pixels; the still part (garden, ropes, flower boxes, pedestal) is painted once
function gfrLayout() {
  const cv = $('#gfrC'); if (!cv || !gfr) return; const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  const d = Math.min(2, devicePixelRatio || 1), W = cv.width = Math.round(w * d), H = cv.height = Math.round(h * d), wide = w / h > 1.02, small = w < 560, g = gfr.g, L = GlassFriends.level(g.n), M = GFR_META;
  const N = g.v.length, fly = L.fly, vm = L.kind === 2 ? [0, 0, 0, 0, .92] : fly ? [0, 0, 0, 0, [.9, .76, 1][L.vase]] : M.v.k[L.vase], asp = L.kind === 2 ? M.wing[0] / M.wing[1] : fly ? .455 : M.v.w / M.v.h, air = fly ? 1.32 : 1.5, foot = fly ? .08 : .26, top = (small ? 96 : 84) * d, tools = (small ? 84 : 104) * d;
  let ped, zone;
  if (wide) { const pw = Math.min(W * .27, H * .46); ped = { w: pw, h: pw * M.pedestal[1] / M.pedestal[0], cx: W * .185, by: H * .975 }; zone = { x0: W * .365, x1: W * .985, y0: top, y1: H - tools }; }
  else { const pw = Math.min(W * .44, H * .2); ped = { w: pw, h: pw * M.pedestal[1] / M.pedestal[0], cx: small ? W * .31 : W * .36, by: H * .985 }; zone = { x0: W * .02, x1: W * .98, y0: top, y1: H * (small ? .63 : .59) }; }
  let best = null;
  for (let r = 1; r <= 4; r++) { const c = Math.ceil(N / r), vh = Math.min(H * (wide ? (fly ? .46 : .36) : (fly ? .28 : .25)), (zone.y1 - zone.y0) / (r * air + .2), (zone.x1 - zone.x0) / c / (vm[4] * asp * 1.13)); if (!best || vh > best.vh * 1.04) best = { r, c, vh }; }
  const vh = best.vh, vw = vh * asp, real = vw * vm[4], pitch = Math.min((zone.x1 - zone.x0) / best.c, real * 1.5), rowH = Math.min((zone.y1 - zone.y0 - vh * .2) / best.r, vh * 1.8);
  const y00 = zone.y0 + vh * .2 + Math.max(0, (zone.y1 - zone.y0 - vh * .2 - rowH * best.r) * .55), pos = [], rows = [];
  for (let r = 0, i = 0; r < best.r; r++) { const c = Math.floor(N / best.r) + (r >= best.r - N % best.r ? 1 : 0), y = y00 + rowH * (r + 1) - vh * foot, mid = (zone.x0 + zone.x1) / 2; rows.push({ y, x0: mid - pitch * c / 2, x1: mid + pitch * c / 2 }); for (let k = 0; k < c; k++, i++) pos[i] = { x: mid + (k - (c - 1) / 2) * pitch, y }; }
  // the friend
  const fm = M.f[L.friend], pt = ped.by - ped.h * .9, room = wide ? { w: W * .31, h: pt - top * .95 } : { w: W * (small ? .56 : .5), h: pt - zone.y1 - vh * .12 }, k = Math.min(room.w / fm[0], room.h / fm[1]), fw = fm[0] * k, fh = fm[1] * k;
  const fr = { x: ped.cx - fw / 2, y: pt - fh, w: fw, h: fh };
  Object.assign(gfr, { d, W, H, wide, pos, rows, vh, vw, pitch, ped, fr, shape: L.vase, vm, L });
  if (!gfrArtOk) return;
  gfr.still = gfrStill(); gfr.bare = null; gfrVases(); gfrFriend(); gfr.cache = [];
}
function gfrCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; }
function gfrStill(bare) {
  const { W, H, wide, rows, ped, vh, d } = gfr, [c, x] = gfrCanvas(W, H), bg = artBitmap(wide ? 'glass-bg-wide' : 'glass-bg-tall'), k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), bw = bg.naturalWidth * k, bh = bg.naturalHeight * k;
  x.drawImage(bg, (W - bw) / 2, H - bh, bw, bh);
  const wx0 = Math.min(...rows.map(r => r.x0)), wx1 = Math.max(...rows.map(r => r.x1)), sh = artBitmap('glass-box'), rope = artBitmap('glass-rope'), hS = vh * .4, sc = hS / GFR_META.box[1], up = hS * .27, ew = 430 * sc, rw = Math.max(8 * d, 150 * sc), foot = hS * .72;
  let prev = [-20, -20];
  if (!bare) gfr.L.fly ? gfrBeams(x, wx0, wx1) : rows.forEach(r => {
    const L = Math.max(-ew * .2, wx0 - ew * .35), R = Math.min(W + ew * .2, wx1 + ew * .35), y = r.y - up, sides = [Math.max(rw * .7, L + ew * .5), Math.min(W - rw * .7, R - ew * .5)], part = (sx, sw, dx, dw, flip) => { x.save(); x.translate(dx + (flip ? dw : 0), y); if (flip) x.scale(-1, 1); x.drawImage(sh, sx, 0, sw, GFR_META.box[1], -.5, 0, dw + 1, hS); x.restore(); };
    sides.forEach((rx, s) => { const seg = rw * 900 / 163; x.save(); x.beginPath(); x.rect(rx - rw, prev[s], rw * 2, y + hS * .4 - prev[s]); x.clip(); for (let yy = prev[s]; yy < y + hS * .4; yy += seg) x.drawImage(rope, 0, 120, 163, 900, rx - rw / 2, yy, rw, seg + 1); x.restore(); });
    prev = [y + foot * .98, y + foot * .98];
    // the ornament in the middle, moss and wood between it and the ends: laid in turned pieces, never stretched much
    const mid = 690 * sc, mx = (L + R) / 2, len = mx - mid / 2 - L - ew, k = Math.max(1, Math.round(len / (600 * sc))), w = len / k;
    for (let i = 0; i < k; i++) { part(430, 600, L + ew + i * w, w, i % 2 === 1); part(1720, 592, mx + mid / 2 + i * w, w, i % 2 === 1); }
    part(1030, 690, mx - mid / 2, mid); part(0, 430, L, ew); part(2312, 430, R - ew, ew);
  });
  x.drawImage(artBitmap('glass-pedestal'), ped.cx - ped.w / 2, ped.by - ped.h, ped.w, ped.h);
  return c;
}
// one kind of flower at screen size: glass, inside, and grains of its room to find where a tilted surface stands
function gfrVases() {
  if (gfr.L.kind === 2) {
    const im = artBitmap('glass-wings'), W = im.naturalWidth / 3, H = im.naturalHeight / 5, w = gfr.cw = Math.round(gfr.vh * GFR_META.wing[0] / GFR_META.wing[1]), h = gfr.ch = Math.round(gfr.vh), cell = (c, i) => c.drawImage(im, gfr.shape * W, i * H, W, H, 0, 0, w, h);
    gfrRimMake(c => { for (let i = 0; i < 5; i++) cell(c, i); }); gfr.dye = [];
    // each of the four feathers in every colour: 128 of the grey picture is the pure colour, darker goes to violet, lighter to white
    for (let i = 0; i < 4; i++) { const [m, mx] = gfrCanvas(w, h); cell(mx, i + 1); const src = mx.getImageData(0, 0, w, h); gfr.dye[i] = GFR_COL.map(hex => { const p = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)), o = [46, 14, 62], d = mx.createImageData(w, h), a = src.data, b = d.data; for (let q = 0; q < a.length; q += 4) { if (!a[q + 3]) continue; const v = a[q] / 128; for (let k = 0; k < 3; k++) b[q + k] = v < 1 ? o[k] + (p[k] - o[k]) * Math.min(1, v * .9 + .1) : p[k] + (255 - p[k]) * (v - 1) * .8; b[q + 3] = a[q + 3]; } const [c, cx] = gfrCanvas(w, h); cx.putImageData(d, 0, 0); return c; }); }
    return;
  }
  if (gfr.L.fly) { const lm = artBitmap('glass-lanterns'), lw = lm.naturalWidth / 3; gfr.ch = Math.round(gfr.vh); gfr.cw = Math.round(gfr.ch * GFR_META.lamp[0] / GFR_META.lamp[1]); gfrRimMake((c, w, h) => c.drawImage(lm, gfr.shape * lw, 0, lw, lm.naturalHeight, 0, 0, w, h)); return; }
  const im = artBitmap('glass-flowers'), cw = im.naturalWidth / 3, ch = im.naturalHeight / 2, s = gfr.shape, w = Math.round(gfr.vw), h = Math.round(gfr.vh);
  const [o, ox] = gfrCanvas(w, h), [m, mx] = gfrCanvas(w, h); ox.drawImage(im, s * cw, 0, cw, ch, 0, 0, w, h); mx.drawImage(im, s * cw, ch, cw, ch, 0, 0, w, h);
  const [t, tx] = gfrCanvas(w, h); Object.assign(gfr, { ovl: o, msk: m, tmp: t, tx, cw: w, ch: h }); gfrRimMake(c => { c.drawImage(o, 0, 0); c.drawImage(m, 0, 0); });
  if (gfr.grain?.s !== s || gfr.grain?.h !== h) {
    const gw = 40, gh = 60, [q, qx] = gfrCanvas(gw, gh); qx.drawImage(im, s * cw, ch, cw, ch, 0, 0, gw, gh); const a = qx.getImageData(0, 0, gw, gh).data, P = [], top = GFR_FILL[s], bot = gfr.vm[3] - GFR_LOW[s];
    for (let y = 0; y < gh; y++) { const row = []; for (let x = 0; x < gw; x++) if (a[(y * gw + x) * 4 + 3] > 120) row.push(x); for (const x of row) P.push([((x + .5) / gw - .5) * w, ((y + .5) / gh - .5) * h, (y + .5) / gh > bot ? 0 : 1 / row.length / gh / (bot - top) * 4]); }
    gfr.grain = { s, h, P, tilt: [] }; const lip = gfrLip();
    // the tilt at which `u` layers just reach the lip
    for (let i = 0; i <= 16; i++) { const u = Math.max(.05, i / 4); let lo = .2, hi = 1.95; for (let k = 0; k < 11; k++) { const a1 = (lo + hi) / 2; if (gfrLevels([u], a1)[0] <= lip[0] * Math.sin(a1) + lip[1] * Math.cos(a1)) hi = a1; else lo = a1; } gfr.grain.tilt[i] = hi; }
  }
}
// the light along the outline of the chosen one: white close to the glass, golden around it
function gfrRimMake(paint) {
  const w = gfr.cw, h = gfr.ch, R = Math.ceil(gfr.vh * .045), W = w + R * 2, H = h + R * 2, [m, mx] = gfrCanvas(w, h), [c, x] = gfrCanvas(W, H); for (let i = 0; i < 8; i++) paint(mx, w, h);
  for (const [k, col] of [[1, 'rgba(255,205,84,.85)'], [.52, '#fffdf0']]) { const [t, tx] = gfrCanvas(W, H); for (let i = 0; i < 24; i++) tx.drawImage(m, R + Math.cos(i * Math.PI / 12) * R * k, R + Math.sin(i * Math.PI / 12) * R * k); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, W, H); x.drawImage(t, 0, 0); }
  x.globalCompositeOperation = 'destination-out'; x.drawImage(m, R, R); gfr.rim = c;
}
function gfrRim(x, px, py, ang, sc, k) { const c = gfr.rim; if (!c) return; x.save(); x.globalAlpha *= k; x.translate(px, py); if (ang) x.rotate(ang); x.drawImage(c, -c.width * sc / 2, -c.height * sc / 2, c.width * sc, c.height * sc); x.restore(); }
function gfrLip() { return [(gfr.vm[0] - .5) * gfr.cw, (gfr.vm[1] - .5) * gfr.ch]; }
function gfrTilt(u) { const T = gfr.grain.tilt, i = Math.max(0, Math.min(15.999, u * 4)), k = Math.floor(i); return T[k] + (T[k + 1] - T[k]) * (i - k); }
// world height (from the vase's middle) of the surface over each amount in `us` (layers, rising), when the vase leans by `ang`
function gfrLevels(us, ang) {
  if (Math.abs(ang) < .002) { const top = GFR_FILL[gfr.shape], bot = gfr.vm[3] - GFR_LOW[gfr.shape]; return us.map(u => (bot - (bot - top) * u / 4 - .5) * gfr.ch); }
  const s = Math.sin(ang), c = Math.cos(ang), A = gfr.grain.P.map(p => [p[0] * s + p[1] * c, p[2]]).sort((a, b) => b[0] - a[0]), out = []; let i = 0, sum = 0;
  for (const u of us) { while (i < A.length && sum + A[i][1] < u) sum += A[i++][1]; out.push(i < A.length ? A[i][0] : A[A.length - 1][0]); }
  return out;
}
// colour bands with a rounded front edge; the top one shows its surface
function gfrBands(x, bands, w, h) {
  for (let i = bands.length - 1; i >= 0; i--) { const b = bands[i], col = GFR_COL[b.c], ry = b.ry;
    if (i === bands.length - 1) { x.fillStyle = gfrMix(col, '#ffffff', .34); x.beginPath(); x.ellipse(b.cx || 0, b.y, b.rx, ry, 0, 0, 7); x.fill(); }
    x.fillStyle = col; x.beginPath(); x.moveTo(-w, b.y); x.lineTo((b.cx || 0) - b.rx, b.y); x.ellipse(b.cx || 0, b.y, b.rx, ry, 0, Math.PI, 0, true); x.lineTo(w, b.y); x.lineTo(w, h); x.lineTo(-w, h); x.fill();
    x.strokeStyle = gfrMix(col, '#ffffff', .42); x.lineWidth = Math.max(1, h * .004); x.beginPath(); x.ellipse(b.cx || 0, b.y, b.rx, ry, 0, Math.PI * .96, Math.PI * .04, true); x.stroke(); }
}
function gfrShade(x, w, h) { x.globalCompositeOperation = 'source-atop'; const l = x.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(40,15,60,.30)'); l.addColorStop(.2, 'rgba(255,255,255,.10)'); l.addColorStop(.45, 'rgba(255,255,255,.05)'); l.addColorStop(.78, 'rgba(40,15,60,.06)'); l.addColorStop(1, 'rgba(40,15,60,.34)'); x.fillStyle = l; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }
// a vase with its layers [[colour, amount], ...] into gfr.tmp
function gfrVase(x, layers, ang) {
  const w = gfr.cw, h = gfr.ch; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, w, h); const on = []; for (const l of layers) if (l[1] > .01) { const p = on[on.length - 1]; if (p && p[0] === l[0]) p[1] += l[1]; else on.push([l[0], l[1]]); }
  if (on.length) {
    let u = 0; const lv = gfrLevels(on.map(l => u += l[1]), ang), rx = w * .5 * (1 + Math.abs(Math.sin(ang)) * .6);
    x.setTransform(1, 0, 0, 1, w / 2, h / 2); x.rotate(-ang); gfrBands(x, on.map((l, i) => ({ c: l[0], y: lv[i], rx, ry: w * .045 * Math.abs(Math.cos(ang)) + 1 })), w * 2, h * 2);
    x.setTransform(1, 0, 0, 1, 0, 0); gfrShade(x, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(gfr.msk, 0, 0); x.globalCompositeOperation = 'source-over';
  } else { x.fillStyle = 'rgba(235,240,255,.13)'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(gfr.msk, 0, 0); x.globalCompositeOperation = 'source-over'; }
  x.drawImage(gfr.ovl, 0, 0);
}
// the layers of one as they are seen: colours in the mist are not told
const gfrSeen = i => gfr.show[i].map((l, k) => k < (gfr.g.h[i] || 0) && k < gfr.show[i].length - 1 ? [9, l[1]] : l);
function gfrAsk(x, px, py, r) { x.save(); x.font = `800 ${Math.round(r)}px Georgia,serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = r * .2; x.strokeStyle = 'rgba(62,42,92,.75)'; x.strokeText('?', px, py); x.fillStyle = '#fff3d6'; x.fillText('?', px, py); x.restore(); }
function gfrRest(i) { const seen = gfrSeen(i), id = seen.map(l => l[0]).join('') + '|' + seen.length; let c = gfr.cache[i]; if (!c || c.id !== id) { if (!c) { const [cv, x] = gfrCanvas(gfr.cw, gfr.ch); c = gfr.cache[i] = { cv, x }; } gfrVase(c.x, seen, 0); const y = gfrLevels([0, 1, 2, 3, 4], 0); seen.forEach((l, k) => { if (l[0] === 9) gfrAsk(c.x, gfr.cw / 2, gfr.ch / 2 + (y[k] + y[k + 1]) / 2, Math.abs(y[1] - y[0]) * .82); }); c.id = id; } return c.cv; }
function gfrPut(x, cv, px, py, ang, sc = 1) { x.save(); x.translate(px, py); if (ang) x.rotate(ang); x.drawImage(cv, -gfr.cw * sc / 2, -gfr.ch * sc / 2, gfr.cw * sc, gfr.ch * sc); x.restore(); }
const gfrHome = i => gfr.L.fly ? [gfr.pos[i].x, gfr.pos[i].y - gfr.ch / 2] : [gfr.pos[i].x, gfr.pos[i].y - gfr.vh * GFR_STEM - gfr.ch / 2 + gfr.ch * .03];
// where the stem holds a flower that stands at (px, py) and leans by `ang`
function gfrHold(px, py, ang, sc = 1) { const r = gfr.ch * .47 * sc; return [px - Math.sin(ang) * r, py + Math.cos(ang) * r]; }
function gfrStem(x, i, p) {
  const G = gfr, b = G.pos[i], [ex, ey] = gfrHold(p.px, p.py, p.ang, p.sc), dist = Math.hypot(ex - b.x, ey - b.y), L = Math.max(G.vh * .12, dist * .55), w = G.vh * .058 * Math.min(1, p.sc + .2), s = Math.sin(p.ang), c = Math.cos(p.ang), turn = (i % 2 ? 1 : -1) * G.vh * .05;
  const path = o => { x.beginPath(); x.moveTo(b.x + o, b.y + G.vh * .05); x.bezierCurveTo(b.x + turn + o, b.y - L, ex - s * L + o, ey + c * L, ex + o, ey); };
  x.lineCap = 'round'; x.strokeStyle = '#4c7420'; x.lineWidth = w * 1.18; path(0); x.stroke(); x.strokeStyle = '#7ba834'; x.lineWidth = w * .86; path(0); x.stroke(); x.strokeStyle = '#c6de7a'; x.lineWidth = w * .24; path(-w * .2); x.stroke();
}
function gfrLeaves(x, i, k = 1) { const G = gfr, im = artBitmap('glass-leaves'), w = Math.min(G.vh * .74, G.pitch * .98) * k, h = w * GFR_META.leaves[1] / GFR_META.leaves[0], b = G.pos[i]; x.drawImage(im, b.x - w / 2, b.y + G.vh * .05 - h, w, h); }
// the hummingbird with the tip of its beak at (tx, ty); f = 1 looks to the right, -1 to the left
function gfrBird(x, tx, ty, f, lean, now) {
  const im = artBitmap('glass-bird'), m = GFR_META.bird, cw = im.naturalWidth / 4, w = Math.max(gfr.vh * 1.08, 92 * gfr.d), h = w * m[1] / m[0], k = [0, 1, 2, 3, 2, 1][Math.floor(now / 34) % 6];
  x.save(); x.translate(tx, ty); x.scale(f, 1); x.rotate(lean); x.drawImage(im, k * cw, 0, cw, im.naturalHeight, -m[2] * w, -m[3] * h, w, h); x.restore();
}
function gfrDrop(x, px, py, r, c) {
  if (r < 1) return; const col = GFR_COL[c], g = x.createRadialGradient(px - r * .3, py - r * .35, r * .1, px, py, r * 1.05); g.addColorStop(0, gfrMix(col, '#ffffff', .55)); g.addColorStop(.45, col); g.addColorStop(1, gfrMix(col, '#2a1040', .28));
  x.fillStyle = g; x.beginPath(); x.moveTo(px, py - r * 1.5); x.bezierCurveTo(px + r * .35, py - r * .95, px + r, py - r * .55, px + r, py); x.arc(px, py, r, 0, Math.PI); x.bezierCurveTo(px - r, py - r * .55, px - r * .35, py - r * .95, px, py - r * 1.5); x.fill();
  x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.ellipse(px - r * .38, py - r * .3, r * .17, r * .28, .5, 0, 7); x.fill();
}

// ---- the friend
function gfrFriend() {
  const im = artBitmap('glass-f' + (gfr.L.friend + 1)), w = Math.round(gfr.fr.w), h = Math.round(gfr.fr.h), cw = im.naturalWidth / 2, [o, ox] = gfrCanvas(w, h), [m, mx] = gfrCanvas(w, h), [t, tx] = gfrCanvas(w, h);
  ox.drawImage(im, 0, 0, cw, im.naturalHeight, 0, 0, w, h); mx.drawImage(im, cw, 0, cw, im.naturalHeight, 0, 0, w, h);
  const a = mx.getImageData(0, 0, w, h).data; let sx = 0, n = 0; for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) if (a[(y * w + x) * 4 + 3] > 120) { sx += x; n++; } const cx = Math.round(sx / n); let ty = 0; while (ty < h && a[(ty * w + cx) * 4 + 3] < 120) ty++;
  gfr.friend = { o, m, t, tx, cx, ty, id: '' };
}
function gfrFriendDraw(x) {
  const F = gfr.friend, w = F.o.width, h = F.o.height, id = gfr.fill.map(l => l.c + ':' + l.u.toFixed(3)).join();
  if (F.id !== id || !F.id) { F.id = id || '-'; const t = F.tx; t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, w, h); t.fillStyle = 'rgba(235,240,255,.16)'; t.fillRect(0, 0, w, h);
    let u = 0; const one = h * 1.02 / gfr.L.k, bands = gfr.fill.filter(l => l.u > .01).map(l => ({ c: l.c, y: h - (u += l.u) * one, cx: w / 2, rx: w * .6, ry: Math.min(h * .014, one * .2) })); F.sy = h - u * one;
    if (bands.length) { t.save(); t.beginPath(); t.rect(0, 0, w, h); t.clip(); gfrBands(t, bands, w * 2, h * 2); t.restore(); gfrShade(t, w, h); }
    t.globalCompositeOperation = 'destination-in'; t.drawImage(F.m, 0, 0); t.globalCompositeOperation = 'source-over'; t.drawImage(F.o, 0, 0); }
  x.drawImage(F.t, gfr.fr.x, gfr.fr.y);
}

// ---- playing
// Touch (2026-12-29, user: "sometimes I press and it is chosen, sometimes not"): the nearest flower takes the tap, also one beside it; no tap ever waits: the rules move at
// once, only the picture of a move whose flowers are still busy follows later (`wait`); a second tap by accident does not let go again (GFR_TWICE ms).
const GFR_TWICE = 300;
function gfrAt(px, py) {
  const G = gfr, up = G.vh * (G.L.fly ? 1 : .97 + GFR_STEM); let best = -1, near = 1.9;
  G.pos.forEach((p, i) => { const dx = Math.abs(px - p.x) / (G.pitch / 2), out = Math.max(0, p.y - up - py, py - p.y - G.vh * .08) / (G.vh * .3), d = Math.hypot(dx, out); if (out < 1.3 && d < near) { near = d; best = i; } });
  return best;
}
function gfrTap(e) {
  if (!gfr || !gfrArtOk || !gfr.pos || gfr.end) return; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(), i = gfrAt((e.clientX - r.left) * gfr.d, (e.clientY - r.top) * gfr.d);
  if (i < 0) { if (gfr.sel >= 0) { gfr.sel = -1; gfrRun(); } return; }
  gfrPick(i);
}
function gfrBusy(i) { return gfr.an.some(a => a.k !== 'no' && (a.a === i || a.b === i)); }
function gfrShow() { return gfr.show ||= gfr.g.v.map(s => [...s].map(c => [+c, 1])); }
function gfrPick(i) {
  const g = gfr.g, s = gfr.sel, now = performance.now(), no = i => gfr.an.push({ k: 'no', a: -1, i, t: now, len: 260 }), take = i => { gfr.sel = i; gfr.selAt = now; gfrSnd('tap'); };
  if (s < 0) { if (g.v[i]) take(i); else no(i); return gfrRun(); }
  if (s === i) { if (now - gfr.selAt < GFR_TWICE) return; gfr.sel = -1; gfrSnd('tap'); return gfrRun(); }
  if (!GlassFriends.fits(g.v, s, i)) { no(s); if (g.v[i]) take(i); return gfrRun(); }
  gfrShow(); const from = g.v[s].length, to = g.v[i].length, m = GlassFriends.move(g, s, i); GlassFriends.follow(g, s, i); gfr.sel = -1; gfr.hint = null;
  const [ax] = gfrHome(s), [bx] = gfrHome(i), dir = Math.abs(ax - bx) < gfr.pitch * .6 ? (bx > gfr.W * (gfr.wide ? .67 : .5) ? 1 : -1) : bx > ax ? 1 : -1;
  gfr.wait.push({ k: 'pour', a: s, b: i, c: m.c, n: m.n, from, to, full: m.full, ...(gfr.L.fly ? { len: GFR_FLY[0] + GFR_FLY[1] * (m.n - 1) } : { dir, go: 260, len: 520 + 190 * m.n + 260, pour: 260 + 190 * m.n }) });
  gfrStart(now); gfrText(); gfrKeep(); gfrRun();
}
// starts every waiting move whose two flowers are free, in the order they were made
function gfrStart(now) {
  const held = new Set(); gfr.wait = gfr.wait.filter(a => { const ok = ![a.a, a.b].some(i => held.has(i) || gfrBusy(i)); if (ok) { a.t = now; gfr.an.push(a); if (gfr.L.fly) gfrSnd('flap'); } else { held.add(a.a); held.add(a.b); } return !ok; });
}
// everything that still moves is done at once (step back, a new flower)
function gfrSettle() { gfr.an = []; gfr.wait = []; gfr.sel = -1; gfr.hint = null; gfr.fill = gfr.g.f.map(c => ({ c, u: 1 })); gfr.show = null; }
function gfrUndo() { if (!gfr || gfr.end || GlassFriends.won(gfr.g) || !GlassFriends.undo(gfr.g)) return; gfrSettle(); gfrSnd('flap'); gfrText(); gfrKeep(); gfrRun(); }
function gfrMore() { if (!gfr || gfr.end || GlassFriends.won(gfr.g) || !GlassFriends.more(gfr.g)) return; gfrSettle(); gfrSnd('star'); gfrLayout(); gfrText(); gfrKeep(); gfrRun(); const [x, y] = gfrHome(gfr.g.v.length - 1); gfrStars(x, y, 16, gfr.vw * .5); }
function gfrHint() {
  if (!gfr || gfr.end || GlassFriends.won(gfr.g)) return; const h = GlassFriends.hint(gfr.g); gfr.sel = -1;
  if (h) { gfr.hint = { m: h, t: performance.now() }; gfrSnd('tap'); gfrRun(); } else { $('#gfrSay').textContent = gfr.g.x ? 'No way on from here: take a step back' : `Take a new ${GFR_POT[gfr.L.kind]} or a step back`; $('#gfrT0').classList.toggle('call', !!gfr.g.hist.length); $('#gfrT2').classList.toggle('call', !gfr.g.x); }
}
function gfrStars(x, y, n, r) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = (.5 + Math.random()) * r * 2.2; gfr.fx.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - r, t: 0, life: .5 + Math.random() * .6, s: r * (.08 + Math.random() * .12), c: ['#fff6c8', '#ffd766', '#ffffff', '#ffb8dc', '#bfe6ff'][i % 5] }); } }

// ---- one picture
function gfrRun() { if (gfr && !gfr.raf) { gfr.last = performance.now(); gfr.raf = requestAnimationFrame(gfrFrame); } }
function gfrFrame(now) {
  if (!gfr) return; const cv = $('#gfrC'); if (!cv) return gfrStop(); gfr.raf = 0; if (!gfrArtOk || !gfr.still) return;
  const G = gfr, g = G.g, x = cv.getContext('2d'), dt = Math.min(.05, (now - G.last) / 1000); G.last = now; let live = false;
  gfrShow(); if (G.sel >= 0 && now - G.selAt < 170) live = true;       // `now` may lie before the tap: without this the light of a chosen one sometimes never came
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(G.still, 0, 0);
  if (G.end) { if (!G.bare) G.bare = gfrStill(true); x.globalAlpha = Math.min(1, G.end.t / .6); x.drawImage(G.bare, 0, 0); x.globalAlpha = 1; }
  // finished movements first, so what follows starts in this picture
  for (const a of G.an.slice()) if (now - a.t >= a.len) { G.an.splice(G.an.indexOf(a), 1); gfrDone(a, now); }
  if (G.wait.length) gfrStart(now);
  if (!G.end || G.end.t < .55) gfrFriendDraw(x); 
  if (G.L.fly) live = gfrLamps(x, now) || live;
  // first where every flower stands now, then all stems, then leaves and flowers
  else if (!G.end || G.end.t < .6) {
    const at = []; if (G.end) x.globalAlpha = Math.max(0, 1 - G.end.t / .6);
    for (let i = 0; i < G.show.length; i++) {
      let [px, py] = gfrHome(i), ang = 0, sc = 1; const di = (now - G.drop) / 1000 - i * .055;
      if (di < .5) { live = true; const q = Math.max(0, di / .5); sc = q ? gfrEase(q) * (1 + .12 * Math.sin(q * Math.PI)) : 0; py += (G.pos[i].y - py) * (1 - sc); }
      const L = G.sel === i ? gfrEase((now - G.selAt) / 140) : 0, p = G.an.find(a => a.k === 'pour' && a.a === i); if (p) { at[i] = p.at = gfrPourAt(p, now); p.at.L = L; continue; }
      const no = G.an.find(a => a.k === 'no' && a.i === i); if (no) { ang = Math.sin((now - no.t) / 26) * .07 * (1 - (now - no.t) / no.len); px += Math.sin(ang) * G.vh * .5; }
      const up = gfrBusy(i) ? 0 : L; at[i] = { px, py: py - up * G.vh * .1, ang, sc: sc * (1 + .06 * up), L };
    }
    at.forEach(p => { if (p.L) gfrGlow(x, p.px, p.py, G.vh * .85, p.L); }); for (const a of G.an) if (a.k === 'feed') { const [hx, hy] = gfrHome(a.b); gfrGlow(x, hx, hy, G.vh * .8, Math.max(0, Math.min(1, 1.6 - (now - a.t) / 600))); }
    at.forEach((p, i) => { if (p.sc > .02) gfrStem(x, i, p); }); at.forEach((p, i) => { if (p.sc > .02) gfrLeaves(x, i, Math.min(1, p.sc)); if (p.L) gfrRim(x, p.px, p.py, p.ang, p.sc, p.L); });
    at.forEach((p, i) => {
      if (p.sc <= .02 || G.an.some(a => a.k === 'pour' && (a.a === i || a.b === i) || a.k === 'feed' && a.b === i)) return; const { px, py } = p;
      gfrPut(x, gfrRest(i), px, py, p.ang, p.sc);
    }); x.globalAlpha = 1;
  }
  for (const a of G.an) { live = true; if (a.k === 'pour') (G.L.fly ? gfrFlyOver : gfrPourDraw)(x, a, now); } for (const a of G.an) if (a.k === 'feed') (G.L.fly ? gfrFlyHome : gfrFeedDraw)(x, a, now);
  if (G.hint) { live = true; gfrHand(x, now); } else if (g.n === 1 && !g.f.length && !G.an.length && !G.end) { live = true; const h = now - G.drop > 1200 && GlassFriends.hint(g); if (h) { G.hintIdle = { m: G.sel >= 0 ? [G.sel, h[0] === G.sel ? h[1] : -1] : h, t: G.drop }; gfrHand(x, now, G.hintIdle); } }
  if (G.end) { live = true; gfrWake(x, dt, now); }
  G.away = (G.away || []).filter(b => now - b.t < 1100); for (const b of G.away) { live = true; const q = (now - b.t) / 1100, u = q * q; gfrBird(x, b.x + b.f * G.W * .55 * (q * .3 + u * .7), b.y - G.H * .9 * (q * .35 + u * .65), b.f, -.35 * Math.min(1, q * 3), now); }
  for (const p of G.fx) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += G.vh * 1.3 * dt; const k = 1 - p.t / p.life; if (k > 0) gfrStar(x, p.x, p.y, p.s * (.4 + k), p.c, k); } G.fx = G.fx.filter(p => p.t < p.life); if (G.fx.length) live = true;
  if ((live || G.an.length) && !G.raf) G.raf = requestAnimationFrame(gfrFrame);
}
function gfrStar(x, px, py, r, c, a) { x.globalAlpha = Math.min(1, a * 1.6); x.fillStyle = c; x.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, s = i % 2 ? r * .34 : r * 1.5; x[i ? 'lineTo' : 'moveTo'](px + Math.cos(q) * s, py + Math.sin(q) * s); } x.fill(); x.globalAlpha = 1; }
function gfrStream(x, x0, y0, mx, y1, w, c, now) {
  const col = GFR_COL[c], wob = Math.sin(now / 45) * w * .1, path = () => { x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(mx + wob * .3, y0 - w * .1, mx + wob, y0 + Math.abs(mx - x0) + w); x.lineTo(mx - wob * .5, y1); };
  x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = gfrMix(col, '#2a1040', .16); x.lineWidth = w; path(); x.stroke(); x.strokeStyle = col; x.lineWidth = w * .82; path(); x.stroke(); x.strokeStyle = gfrMix(col, '#ffffff', .5); x.lineWidth = w * .2; x.save(); x.translate(-w * .16, 0); path(); x.stroke(); x.restore();
}
// a flower bends over its neighbour: where it stands and leans now
function gfrPourAt(a, now) {
  const G = gfr, t = now - a.t, [hx, hy] = gfrHome(a.a), [bx, by] = gfrHome(a.b), lip = gfrLip(), done = Math.max(0, Math.min(1, (t - a.go) / a.pour)), gone = a.n * done;
  const tx = bx - a.dir * G.cw * .05, ty = by - G.ch / 2 - G.vh * .05, end = t - a.go - a.pour;
  const ang = (t < a.go ? gfrTilt(a.from) * gfrEase(t / a.go) : end < 0 ? gfrTilt(a.from - gone) : gfrTilt(a.from - a.n) * (1 - gfrEase(end / 260))) * a.dir, s = Math.sin(ang), c = Math.cos(ang), lx = lip[0] * a.dir, k = t < a.go ? gfrEase(t / a.go) : end < 0 ? 1 : 1 - gfrEase(end / 260);
  return { px: hx + (tx - (lx * c - lip[1] * s) - hx) * k, py: hy - G.vh * .1 * (t < a.go ? 1 - k : 0) + (ty - (lx * s + lip[1] * c) - hy) * k, ang, sc: 1, tx, ty, gone, t };
}
function gfrPourDraw(x, a, now) {
  const G = gfr, { px, py, ang, tx, ty, gone, t } = a.at || gfrPourAt(a, now), [bx, by] = gfrHome(a.b), src = gfrSeen(a.a), dst = gfrSeen(a.b);
  // the target with its rising surface
  const got = dst.slice(0, a.to); if (gone > .01) got.push([a.c, gone]); gfrVase(G.tx, got, 0); gfrPut(x, G.tmp, bx, by, 0);
  if (t > a.go * .92 && t < a.go + a.pour) { const surf = by + gfrLevels([Math.max(.02, a.to + gone)], 0)[0], w = G.cw * .1 * Math.min(1, (a.go + a.pour - t) / 90 + .15);
    gfrStream(x, tx, ty, bx, surf, w, a.c, now); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = Math.max(1, G.d); for (let i = 0; i < 2; i++) { const q = (now / 520 + i * .5) % 1; x.globalAlpha = 1 - q; x.beginPath(); x.ellipse(bx, surf, G.cw * (.06 + .2 * q), G.cw * (.012 + .035 * q), 0, 0, 7); x.stroke(); } x.globalAlpha = .55; gfrPut(x, G.ovl, bx, by, 0); x.globalAlpha = 1; }
  if (!a.snd && t > a.go) { a.snd = 1; gfrSnd('pour'); }
  let left = a.from - gone; const lay = []; for (const l of src) { const u = Math.min(l[1], left); if (u > .01) lay.push([l[0], u]); left -= u; if (left <= .01) break; }
  gfrVase(G.tx, lay, ang); gfrPut(x, G.tmp, px, py, ang);
}
// a flower of one colour: the hummingbird comes, drinks it up into one big drop, carries the drop to the friend and lets it run in
const GFR_FEED = [380, 940, 1480, 2060];
function gfrFeedDraw(x, a, now) {
  const G = gfr, t = now - a.t, [T1, T2, T3, T4] = GFR_FEED, [hx, hy] = gfrHome(a.b), F = G.friend, f = G.fr.x + F.cx < hx ? -1 : 1, R = G.vh * .2, sip = Math.max(0, Math.min(1, (t - T1) / (T2 - T1))), run = Math.max(0, Math.min(1, (t - T3) / (T4 - T3)));
  const sx = hx, sy = hy - G.ch / 2 - G.vh * .1, mx = G.fr.x + F.cx, my = Math.max(G.vh * .85, G.fr.y + F.ty - R * 2.6), bob = Math.sin(now / 95) * G.vh * .012;
  if (!a.s1) { a.s1 = 1; gfrSnd('star'); gfrStars(hx, hy, 14, G.vw * .5); }
  gfrVase(G.tx, sip < 1 ? [[a.c, 4 * (1 - sip)]] : [], 0); gfrPut(x, G.tmp, hx, hy, 0);
  let bx = sx, by = sy, lean = 0;
  if (t < T1) { const q = 1 - gfrEase(t / T1); bx = sx - f * G.W * .3 * q; by = sy - (sy + G.vh) * q * q; lean = .3 * q; }
  else if (t >= T2) { const q = gfrEase((t - T2) / (T3 - T2)); bx = sx + (mx - sx) * q; by = sy + (my - sy) * q - Math.sin(q * Math.PI) * G.vh * (G.wide ? .45 : .15); lean = Math.sin(q * Math.PI) * .16; }
  by += bob; const r = R * Math.cbrt(t < T3 ? sip : 1 - run);
  if (t > T1 && t < T2) { gfrStream(x, bx, by + r * 1.6, bx, hy + gfrLevels([Math.max(.05, 4 * (1 - sip))], 0)[0], G.cw * .05, a.c, now); x.globalAlpha = .55; gfrPut(x, G.ovl, hx, hy, 0); x.globalAlpha = 1; }
  if (t >= T3) { let l = G.fill.find(l => l.c === a.c); if (!l) G.fill.push(l = { c: a.c, u: 0 }); l.u = run; if (!a.s2) { a.s2 = 1; gfrSnd('pour'); } gfrStillFriend(x); gfrStream(x, bx, by + r * 1.7, mx, G.fr.y + Math.min(F.o.height * .97, F.sy + 3), G.cw * .1 * Math.min(1, (T4 - t) / 90 + .15), a.c, now); x.globalAlpha = .7; x.drawImage(F.o, G.fr.x, G.fr.y); x.globalAlpha = 1; }
  gfrDrop(x, bx, by + r * 1.2, r, a.c); gfrBird(x, bx, by, f, lean, now); a.bird = { x: bx, y: by, f };
}

// ---- fireflies in lanterns: how long one flies over, the pause to the next one, the same for the way to the friend
const GFR_FLY = [470, 115, 860, 170], GFR_SLOT = [.905, .183];      // floor of a lantern and the height of one place, in shares of it
function gfrBeams(x, wx0, wx1) {
  const { W, rows, vh, d } = gfr, ch = Math.round(vh), sh = artBitmap('glass-shelf'), rope = artBitmap('glass-rope'), hS = vh * .23, sc = hS / 416, ew = 600 * sc, rw = Math.max(8 * d, 130 * sc), mid = 500 * sc; let prev = -20;
  for (const r of rows) {
    const L = Math.max(-ew * .2, wx0 - ew * .4), R = Math.min(W + ew * .2, wx1 + ew * .4), y = r.y - ch - hS * .5, mx = (L + R) / 2, seg = rw * 900 / 163;
    for (const rx of [Math.max(rw * .7, L + ew * .42), Math.min(W - rw * .7, R - ew * .42)]) { x.save(); x.beginPath(); x.rect(rx - rw, prev, rw * 2, y + hS * .3 - prev); x.clip(); for (let yy = prev; yy < y + hS * .3; yy += seg) x.drawImage(rope, 0, 120, 163, 900, rx - rw / 2, yy, rw, seg + 1); x.restore(); }
    x.drawImage(sh, 600, 0, 480, 416, L + ew - 1, y, mx - mid / 2 - L - ew + 2, hS); x.drawImage(sh, 1575, 0, 480, 416, mx + mid / 2 - 1, y, R - ew - mx - mid / 2 + 2, hS);
    x.drawImage(sh, 1078, 0, 500, 416, mx - mid / 2, y, mid, hS); x.drawImage(sh, 0, 0, 600, 416, L, y, ew, hS); x.drawImage(sh, 2055, 0, 600, 416, R - ew, y, ew, hS); prev = y + hS * .4;
  }
}
const gfrBall = () => gfr.vh * (gfr.L.kind === 2 ? .15 : GFR_SLOT[1] * .97), gfrBeat = (now, k = 0) => Math.floor(now / 75 + k) % 2;
function gfrMisty() { if (gfr.mist) return gfr.mist; const im = artBitmap('glass-flies'), w = im.naturalWidth / 9, h = im.naturalHeight / 2, [c, x] = gfrCanvas(w, h); x.drawImage(im, w * 8, 0, w, h, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#978cb8'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in'; x.drawImage(im, w * 8, 0, w, h, 0, 0, w, h); return gfr.mist = c; }
function gfrFly(x, c, px, py, up, rot = 0, sc = 1, k = 1) {
  if (gfr.L.kind === 2) { const [sx, sy] = GFR_META.wing[2][gfr.shape][k], w = gfr.cw, h = gfr.ch; x.save(); x.translate(px, py); if (rot) x.rotate(rot); if (sc !== 1) x.scale(sc, sc); x.drawImage(gfr.dye[k][c], -sx * w, -sy * h); if (c === 9) gfrAsk(x, 0, 0, h * .1); x.restore(); return; }
  if (c === 9) { const m = gfrMisty(), D = gfrBall() * sc; x.drawImage(m, px - D, py - D * .99, D * 2, D * 1.8); return gfrAsk(x, px, py - D * .02, D * .6); }
  const im = artBitmap('glass-flies'), w = im.naturalWidth / 9, h = im.naturalHeight / 2, D = gfrBall() * sc; x.save(); x.translate(px, py); if (rot) x.rotate(rot); x.drawImage(im, c * w, up ? h : 0, w, h, -D, -D * .99, D * 2, D * 1.8); x.restore(); }
function gfrSlot(i, k) { const p = gfr.pos[i]; if (gfr.L.kind === 2) { const [sx, sy] = GFR_META.wing[2][gfr.shape][k]; return [p.x + (sx - .5) * gfr.cw, p.y - gfr.ch + sy * gfr.ch]; } return [p.x, p.y - gfr.ch + gfr.ch * (GFR_SLOT[0] - GFR_SLOT[1] * (k + .5))]; }
function gfrGlow(x, px, py, r, k) { const a = x.globalAlpha, gl = x.createRadialGradient(px, py, r * .1, px, py, r); gl.addColorStop(0, 'rgba(255,238,170,.85)'); gl.addColorStop(1, 'rgba(255,225,140,0)'); x.globalAlpha = a * k; x.fillStyle = gl; x.fillRect(px - r, py - r, r * 2, r * 2); x.globalAlpha = a; }
function gfrLamps(x, now) {
  const G = gfr, wing = G.L.kind === 2, im = artBitmap(wing ? 'glass-wings' : 'glass-lanterns'), M = wing ? GFR_META.wing : GFR_META.lamp, cw = im.naturalWidth / 3, h = G.ch, w = h * M[0] / M[1]; let live = false; if (G.end && G.end.t >= .6) return live; if (G.end) x.globalAlpha = Math.max(0, 1 - G.end.t / .6);
  const lit = i => { const f = G.an.find(a => a.k === 'feed' && a.b === i); return f ? Math.max(0, 1 - (now - f.t) / 700) : G.sel === i ? gfrEase((now - G.selAt) / 140) : 0; };
  for (let i = 0; i < G.show.length; i++) { const k = lit(i); if (k > 0) gfrGlow(x, G.pos[i].x, G.pos[i].y - h * .46, h * .8, k); }
  for (let i = 0; i < G.show.length; i++) {
    const p = G.pos[i]; let y = p.y - h, ang = 0; const di = (now - G.drop) / 1000 - i * .055;
    if (di < 1.1) { live = true; if (di <= 0) continue; const q = Math.min(1, di / .45); y -= G.H * .5 * (1 - q) * (1 - q); ang = Math.sin(di * 9) * .07 * Math.max(0, 1 - di / 1.1); }
    const no = G.an.find(a => a.k === 'no' && a.i === i); if (no) ang = Math.sin((now - no.t) / 30) * .08 * (1 - (now - no.t) / no.len);
    const out = G.an.find(a => a.k === 'pour' && a.a === i), feed = G.an.find(a => a.k === 'feed' && a.b === i), L = G.sel === i ? gfrEase((now - G.selAt) / 140) : 0; if (L) live = true;
    x.save(); x.translate(p.x, y); if (ang) x.rotate(ang); if (L) { const z = 1 + .06 * L; x.scale(z, z); gfrRim(x, 0, h / 2, 0, 1, L); } x.drawImage(im, G.shape * cw, 0, cw, im.naturalHeight / (wing ? 5 : 1), -w / 2, 0, w, h);
    const s = gfrSeen(i), stay = feed ? 0 : s.length - (out ? out.n : 0), run = L && stay ? GlassFriends.run(s.slice(0, stay).map(l => l[0]).join('')) : 0, feather = wing && GFR_META.wing[2][G.shape];
    for (let k = 0; k < stay; k++) { const top = k >= stay - run; if (wing) gfrFly(x, s[k][0], (feather[k][0] - .5) * w - (top ? L * w * .04 : 0), feather[k][1] * h - (top ? L * h * .012 : 0), 0, top ? L * (.09 + .05 * Math.sin(now / 130 + k)) : 0, 1, k); else gfrFly(x, s[k][0], 0, h * (GFR_SLOT[0] - GFR_SLOT[1] * (k + .5)) - (top ? L * h * (.03 + .012 * Math.sin(now / 90)) : 0), top && L && gfrBeat(now, k)); }
    x.restore();
  }
  x.globalAlpha = 1; return live;
}
// one point of a way that leaves over the top of a lantern and comes down over the other end
function gfrWay(q, a, b, ya, yb) { const p = 1 - q, w = [p * p * p, 3 * p * p * q, 3 * p * q * q, q * q * q]; return [w[0] * a[0] + w[1] * (a[0] + (b[0] - a[0]) * .12) + w[2] * (b[0] - (b[0] - a[0]) * .12) + w[3] * b[0], w[0] * a[1] + w[1] * ya + w[2] * yb + w[3] * b[1]]; }
function gfrTrail(px, py, c) { if (Math.random() < .55) gfr.fx.push({ x: px + (Math.random() - .5) * gfrBall() * .7, y: py + (Math.random() - .5) * gfrBall() * .7, vx: 0, vy: -gfr.vh * .5, t: 0, life: .45, s: gfrBall() * .1, c: gfrMix(GFR_COL[c], '#ffffff', .6) }); }
function gfrFlyOver(x, a, now) {
  const t = now - a.t, top = i => gfr.pos[i].y - gfr.ch * 1.3, G2 = gfr.L.kind === 2;
  for (let j = 0; j < a.n; j++) {
    const q = Math.max(0, Math.min(1, (t - j * GFR_FLY[1]) / GFR_FLY[0])), e = gfrEase(q), A = gfrSlot(a.a, a.from - 1 - j), B = gfrSlot(a.b, a.to + j), [px, py] = gfrWay(e, A, B, top(a.a), top(a.b)); if (q > 0 && q < 1) gfrTrail(px, py, a.c);
    gfrFly(x, a.c, px, py, q < 1 && gfrBeat(now, j), Math.sign(B[0] - A[0]) * (G2 ? .5 : .3) * Math.sin(q * Math.PI) + (G2 ? .22 * Math.sin(q * 9) * Math.sin(q * Math.PI) : 0), 1, q < .5 ? a.from - 1 - j : a.to + j);
  }
}
// four of one colour leave together and turn into light inside the friend
function gfrFlyHome(x, a, now) {
  const G = gfr, t = now - a.t, F = G.friend, mx = G.fr.x + F.cx, D = gfrBall(), [T, P] = GFR_FLY.slice(2);
  if (!a.s1) { a.s1 = 1; gfrSnd('star'); const [hx, hy] = gfrHome(a.b); gfrStars(hx, hy, 14, G.vh * .3); }
  const u = gfrEase((t - T * .82) / (P * 3 + T * .18)); if (u > 0) { let l = G.fill.find(l => l.c === a.c); if (!l) G.fill.push(l = { c: a.c, u: 0 }); l.u = u; if (!a.s2) { a.s2 = 1; gfrSnd('pour'); } gfrStillFriend(x); }
  for (let j = 0; j < 4; j++) {
    const q = Math.max(0, Math.min(1, (t - j * P) / T)); if (q >= 1) continue; const e = gfrEase(q), A = gfrSlot(a.b, 3 - j), B = [mx, G.fr.y + Math.min(F.o.height * .8, Math.max(F.ty + D, F.sy))], [px, py] = gfrWay(e, A, B, G.pos[a.b].y - G.ch * 1.3, Math.max(D, G.fr.y + F.ty - G.vh * .5)), k = Math.max(0, (q - .82) / .18);
    if (q > 0) gfrTrail(px, py, a.c); if (k) { const r = D * (1.2 + k), gl = x.createRadialGradient(px, py, 0, px, py, r); gl.addColorStop(0, '#fffbe0'); gl.addColorStop(1, 'rgba(255,240,180,0)'); x.globalAlpha = Math.sin(k * Math.PI) * .9; x.fillStyle = gl; x.fillRect(px - r, py - r, r * 2, r * 2); }
    x.globalAlpha = 1 - k; gfrFly(x, a.c, px, py, q > 0 && gfrBeat(now, j), Math.sign(B[0] - A[0]) * .25 * Math.sin(q * Math.PI) + (G.L.kind === 2 ? .25 * Math.sin(q * 11) * q : 0), 1 - k * .5, 3 - j); x.globalAlpha = 1;
  }
}
function gfrStillFriend(x) { const f = gfr.fr; x.drawImage(gfr.still, f.x, f.y, f.w, f.h, f.x, f.y, f.w, f.h); gfrFriendDraw(x); }
function gfrDone(a, now) {
  if (a.k === 'no') return; const G = gfr;
  if (a.k === 'pour') { const s = G.show[a.a], d = G.show[a.b]; s.splice(s.length - a.n, a.n); for (let i = 0; i < a.n; i++) d.push([a.c, 1]); if (a.full) { G.an.push({ k: 'feed', a: -1, b: a.b, c: a.c, t: now, len: G.L.fly ? GFR_FLY[2] + GFR_FLY[3] * 3 : GFR_FEED[3] }); return; } }
  if (a.k === 'feed') { if (a.bird) (G.away ||= []).push({ ...a.bird, t: now }); G.show[a.b] = []; let l = G.fill.find(l => l.c === a.c); if (l) l.u = 1; if (GlassFriends.won(G.g) && !G.an.length && !G.wait.length) return gfrWon(); }
  gfrText();
}
// the glove shows which flower to tap, then where to
function gfrHand(x, now, h = gfr.hint) {
  const im = artBitmap('tut-hand'); if (!im?.naturalWidth || !h) return; const G = gfr, step = G.sel >= 0 ? 1 : 0; if (G.hint && G.sel >= 0 && G.sel !== h.m[0]) { G.hint = null; return; } const i = h.m[step]; if (i < 0 || i === undefined) return;
  const [px, py] = gfrHome(i), w = Math.max(54 * G.d, G.vw * .62), hh = w * im.naturalHeight / im.naturalWidth, b = Math.abs(Math.sin(now / 300)) * w * .14; x.drawImage(im, px + b * .6, py + b, w, hh);
}

// ---- waking up
function gfrWon() {
  const v = gfrState(), g = gfr.g, first = g.n > v.lv, paid = first && (typeof runTake !== 'function' || runTake('glass')), r = GlassFriends.reward(g.n), got = paid ? gain(r.gold, 0, r.xp) : null, items = first ? r.items : [];
  for (const id of items) WonderGear.bagAdd(S, id, 1);
  const neu = first && g.n <= GlassFriends.friends.length; if (first) v.lv = g.n; delete v.run; save(); if (typeof trailTick === 'function') trailTick('glass');
  gfr.end = { t: 0, neu, got, items }; gfr.sel = -1; gfr.hint = null; gfrText(); $('.gfr-room')?.classList.add('done'); gfrRun();
}
function gfrWake(x, dt, now) {
  const E = gfr.end, G = gfr, f = G.fr, m = GFR_META.f[G.L.friend], im = artBitmap('glass-a' + (G.L.friend + 1)); E.t += dt; const t = E.t, cx = f.x + f.w / 2, cy = f.y + f.h / 2;
  if (t < .55) { const k = t / .55; x.globalAlpha = k; const r = f.h * (.5 + k * .4), gl = x.createRadialGradient(cx, cy, 0, cx, cy, r); gl.addColorStop(0, 'rgba(255,255,240,.95)'); gl.addColorStop(1, 'rgba(255,240,180,0)'); x.fillStyle = gl; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.globalAlpha = 1; return; }
  if (!E.s) { E.s = 1; gfrSnd('win'); gfrStars(cx, cy, 46, f.h * .34); }
  // it hops for joy, looks at her, and flies when she goes on
  const q = t - .55, pop = q < .3 ? .86 + .22 * Math.sin(q / .3 * 1.9) : 1.0 + .05 * Math.max(0, 1 - (q - .3) / .3), hop = q < 2 ? Math.abs(Math.sin(q * 4.7)) * f.h * .1 * Math.max(0, 1 - q / 2.1) : 0, br = 1 + Math.sin(now / 460) * .012;
  let dx = 0, dy = -hop, rot = 0, sc = pop;
  if (E.fly) { E.fly += dt; const p = E.fly / 1.25, up = p * p; dx = (G.wide ? G.W * .75 : G.W * .7) * (p * .35 + up * .65); dy = -G.H * 1.05 * (p * .25 + up * .75) + Math.sin(p * 17) * f.h * .05; rot = -.16 * Math.min(1, p * 3) + Math.sin(p * 17) * .05; sc = 1 - p * .35; if (Math.random() < .7) G.fx.push({ x: cx + dx + (Math.random() - .5) * f.w * .4, y: cy + dy + f.h * .2, vx: 0, vy: 0, t: 0, life: .8, s: f.h * .018, c: '#ffe58a' }); if (p >= 1) { E.fly = 0; return gfrNext(); } }
  const gl = x.createRadialGradient(cx, cy, 0, cx, cy, f.h * .8); gl.addColorStop(0, `rgba(255,246,205,${E.fly ? 0 : .55})`); gl.addColorStop(1, 'rgba(255,240,180,0)'); x.fillStyle = gl; x.fillRect(cx - f.h, cy - f.h, f.h * 2, f.h * 2);
  if (im?.naturalWidth) { const w = f.w * m[4], h = f.h * m[5], bx = f.x + f.w * m[2] + w / 2, by = f.y + f.h * m[3] + h; x.save(); x.translate(bx + dx, by + dy); x.rotate(rot); x.scale(sc * (2 - br), sc * br); x.drawImage(im, -w / 2, -h, w, h); x.restore(); }
  if (q < .3) { const r = f.h * (.8 + q * 1.5), fl = x.createRadialGradient(cx, cy, 0, cx, cy, r); fl.addColorStop(0, '#fffdf0'); fl.addColorStop(.45, 'rgba(255,252,232,.85)'); fl.addColorStop(1, 'rgba(255,244,205,0)'); x.globalAlpha = 1 - q / .3; x.fillStyle = fl; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.globalAlpha = 1; }
  if (q > .75 && !E.ui) { E.ui = 1; const n = GlassFriends.friends[G.L.friend], el = $('#gfrEnd'); if (el) { el.innerHTML = `<h1>${n}</h1><p>${E.neu ? 'is awake and your friend now!' : 'came to visit you again!'}</p>${E.got || E.items.length ? `<p class="gfr-got">${E.got ? `<span>${uiIcon('gold')}+${fmt(E.got.gold)}</span><span>+${xpFmt(E.got.xp)} EXP</span>` : ''}${E.items.map(id => `<span>${bagIcon(id)}+1</span>`).join('')}</p>` : ''}<button class="fst-b" onclick="gfrOn()">${denPlain}<b>Next level</b></button>`; el.classList.add('on'); } }
}
function gfrOn() { const E = gfr?.end; if (!E || E.fly) return; E.fly = .001; gfrSnd('flap'); $('#gfrEnd').classList.remove('on'); gfrRun(); }
function gfrNext() { if (typeof screen === 'string' && screen === 'glass') { const old = gfr; gfrLoad(gfrIds(gfrState().lv + 1)).then(() => { if (gfr === old) showGlass(); }); } }

// ---- the friends that woke up
function gfrFriends() {
  if (gfr?.an.length) return; const v = gfrState(), n = GlassFriends.woken(v); gfrStop();
  $('#main').innerHTML = `<section class="gfr-room gfr-book" style="background-image:url('${artPath(innerWidth > innerHeight ? 'glass-bg-wide' : 'glass-bg-tall')}')"><button data-back onclick="showGlass()" aria-label="Back">‹</button>
    <div class="gfr-top"><h2>My friends ${n} / ${GlassFriends.friends.length}</h2></div>
    <div class="gfr-list">${GlassFriends.friends.map((f, i) => `<button class="gfr-c ${i < n ? 'on' : ''}" ${i < n ? `onclick="gfrHello(this)"` : 'disabled'}>${denPlain}<i style="background-position:${(i % 8) / 7 * 100}% ${((i >> 3) + (i < n ? 0 : 3)) / 5 * 100}%"></i><span>${i < n ? f : ''}</span></button>`).join('')}</div></section>`;
}
function gfrHello(b) { gfrSnd('star'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }
