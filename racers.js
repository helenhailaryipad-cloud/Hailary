// Rainbow Racers (2026-12-17, user: "for the boys, a toy car track: he chooses a little car and drives on it; Emilio and
// Eric love the tracks"). Our own toy cars on an orange toy track high in the clouds, with loops, jump ramps and boost
// pads. Hold Boost to speed up, let go to roll; hills slow the car, slopes speed it up; a loop never stops a car (it is
// helped round), the jumps fly by themselves. Golden stars along the way, a checkered finish. Nothing to lose; best
// times per track and device (localStorage `wow-racers`). Play together (family.js): two cars on one iPad, the screen split
// in two, each player holds their own Boost button. Rules in `Racers` (pure, tested in scripts/test.mjs); screen `racers` below
// the UI marker. Art: race-cars (8 cars, side view, bottoms aligned), race-cover; the sky is glide-bg, stars glide-sprites.
const Racers = {
  step: 6,                       // world px between track points
  start: 120,                    // the car starts this far along, so all four wheels stand on the track (2026-12-18)
  g: 900, gAir: 820, jumpMin: 820, jumpMax: 1000, rampMul: 1.35, gas: 760, drag: .3, coast: 70, boostV: 1250, vMax: 860, slowDown: 600, loopMin: 560,   // above vMax (boost, a slope) the car eases back down
  thUp: 1.5, thDown: 4,          // Boost is a throttle that opens over ~0.7 s (gradual acceleration, user 2026-12-18), closes fast
  push: 2600, pushT: .55,
  // Longer races (2026-12-18, user: "it lasts 10-15 s; make it 1-2 minutes and more interesting"): tracks of 40-52k px (about 60-90 s), three
  // zones per style with checkpoint arches between them, three rival cars, a Turbo meter filled by stars, a progress bar.
  jumpEvery: 2200, loopEvery: 3600,
  turboStars: 20, turboT: 2.6, turboV: 1.05,   // 20 stars fill the Turbo; Turbo pushes for 2.4 s up to boostV x 1.25
  rivals: [{ n: 'Zoomy', skill: .9 }, { n: 'Sparky', skill: .94 }, { n: 'Puffin', skill: .98 }],        // a boost pad pushes hard for pushT seconds instead of setting the speed at once
  cars: ['Flame Racer', 'Bolt Blue', 'Little Dragon', 'Rainbow Horn', 'Big Wheels', 'Star Rocket', 'Tiger Dash', 'Cloud Puff'],
  // Three track STYLES; every race builds a new track of the chosen style from a random seed (2026-12-18, user: "all three
  // tracks are the same; different colours, different jumps, different every time"). Weights of the parts, their sizes,
  // the track's colours (edge, body, top line, stands; rainbow = the body runs through the colours) and a sky tint.
  tracks: [
    { id: 'cloud', name: 'Cloud Loop', tag: 'Easy', len: 46000, zones: ['Sunrise Clouds', 'Lemon Sky', 'Candy Sunset'], tint: ['rgba(255,220,150,.10)', 'rgba(255,245,140,.14)', 'rgba(255,160,190,.18)'], col: ['#c4520e', '#ff8c1a', '#ffd27a', 'rgba(150,120,200,.45)'], sky: null,
      w: { hill: 3, slope: 2, jump: 2, loop: 1.4, boost: 1.4, wave: 1.2, flat: 1 }, hill: [40, 75], slope: [80, 150], jumpL: [240, 300], jumpH: [50, 65], loopR: [140, 160], dbl: 0 },
    { id: 'rainbow', name: 'Rainbow Run', tag: 'Medium', len: 46000, zones: ['Pink Meadow', 'Rainbow Valley', 'Starry Sky'], tint: ['rgba(255,170,215,.14)', 'rgba(170,220,255,.16)', 'rgba(70,60,150,.30)'], col: ['#ffffff', 'rainbow', '#ffffff', 'rgba(230,140,200,.45)'], sky: 'rgba(255,170,215,.16)',
      w: { hill: 2, slope: 2, jump: 3, loop: 2, boost: 1.5, wave: 1.5, flat: .6 }, hill: [55, 90], slope: [110, 200], jumpL: [300, 380], jumpH: [60, 80], loopR: [150, 180], dbl: .25 },
    { id: 'dragon', name: 'Dragon Drop', tag: 'Big jumps', len: 52000, zones: ['Ember Cliffs', 'Dragon Peaks', 'Golden Hoard'], tint: ['rgba(255,205,160,.13)', 'rgba(255,120,80,.16)', 'rgba(255,215,90,.20)'], col: ['#6a1a2a', '#e0452a', '#ffc94a', 'rgba(170,80,60,.45)'], sky: 'rgba(255,205,160,.13)',
      w: { hill: 1.5, slope: 2.5, jump: 3.5, loop: 2, boost: 1.6, wave: .8, flat: .5 }, hill: [50, 80], slope: [180, 320], jumpL: [380, 470], jumpH: [80, 105], loopR: [160, 200], dbl: .45 }
  ],
  rand(seed) { let a = seed >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  // A random track of style ti: parts until about `len` px of x; always a flat start, a flat after every loop / jump,
  // climbs only while the track is not already high, a boost before every big climb.
  gen(ti, seed) {
    const S = this.tracks[ti], r = this.rand(seed), R = ([a, b]) => Math.round(a + (b - a) * r()), parts = [['flat', 380], ['boost', 170], ['flat', 240]];
    let x = 790, y = 0, last = '', jumps = 0, loops = 0;
    const w = Object.entries(S.w), sum = w.reduce((t, [, v]) => t + v, 0);
    const pick = () => { let q = r() * sum; for (const [k, v] of w) if ((q -= v) < 0) return k; return 'flat'; };
    while (x < S.len) {
      let k = pick(); if (k === last && k !== 'hill') k = 'hill';
      if (k !== 'jump' && last !== 'jump' && jumps < Math.floor(x / this.jumpEvery)) k = 'jump';   // a jump at least every jumpEvery px
      else if (k !== 'loop' && last !== 'loop' && loops < Math.floor(x / this.loopEvery)) k = 'loop';   // and a loop every loopEvery px
      if (k === 'flat') { const L = R([200, 360]); parts.push(['flat', L]); x += L; }
      else if (k === 'boost') { parts.push(['boost', 170]); x += 170; }
      else if (k === 'hill') { const L = R([320, 460]); parts.push(['hill', L, R(S.hill)]); x += L; }
      else if (k === 'wave') { const n = 2 + Math.floor(r() * 3), h = Math.round(S.hill[0] * .6); for (let i = 0; i < n; i++) parts.push(['hill', 260, h]); x += n * 260; }
      else if (k === 'slope') { const L = R([380, 600]); let dy = R(S.slope); if (y > 350 || (y > -250 && r() < .45)) dy = -Math.min(dy, 200); if (dy < 0) { parts.push(['boost', 170]); x += 170; }
        parts.push(['slope', L, dy]); y += dy; x += L; parts.push(['flat', 200]); x += 200; }
      else if (k === 'loop') { loops++; parts.push(['loop', R(S.loopR)]); x += 80; if (r() < S.dbl) { parts.push(['loop', R(S.loopR)]); x += 80; } const L = R([220, 320]); parts.push(['flat', L]); x += L; }
      else if (k === 'jump') { if (S.jumpH[0] > 70 && y < 250 && r() < .6) { const dy = R([160, 260]); parts.push(['slope', 460, dy]); y += dy; x += 460; }
        jumps++; const L = R(S.jumpL); parts.push(['jump', L, R(S.jumpH)]); x += L + 360; const F = R([220, 300]); parts.push(['flat', F]); x += F; }
      last = k;
    }
    parts.push(['flat', 260], ['boost', 170], ['flat', 360], ['finish'], ['flat', 900]);
    return { ...S, seed, parts };
  },
  // Par = the time of a plain held Boost (no upgrades), +8 %, rounded to .5 s.
  par(trk) { const c = this.car(trk); let n = 0; while (!c.fin && n < 60 * 300) { c.hold = true; this.update(trk, c, 1 / 60); n++; } return Math.ceil((c.fin || 240) * 1.08 * 2) / 2; },
  // Garage (2026-12-18, user: "upgrades for the cars with stars or points: faster wheels and so on; different paints from a plain one").
  // Every car has its own levels 0-5; the stars collected in races are the garage's money (localStorage wow-racers.bank).
  ups: [
    { id: 'engine', name: 'Turbo Engine', ico: 'engine', text: 'Higher top speed', fx: 'vMax', per: .06 },
    { id: 'wheels', name: 'Sticky Wheels', ico: 'wheel', text: 'Speeds up faster', fx: 'gas', per: .12 },
    { id: 'boost', name: 'Rocket Boost', ico: 'rocket', text: 'Boost pads push harder', fx: 'boostV', per: .06 },
    { id: 'spring', name: 'Super Springs', ico: 'spring', text: 'Jumps fly higher', fx: 'jump', per: .06 }
  ],
  upMax: 5, upCost: [120, 240, 420, 660, 960],   // x6 since races got 6x longer (2026-12-18)
  paints: [
    { id: 'classic', name: 'Classic', cost: 0 }, { id: 'sky', name: 'Sky Blue', cost: 180, hue: 205 }, { id: 'mint', name: 'Mint', cost: 180, hue: 150 },
    { id: 'sun', name: 'Sunny', cost: 240, hue: 50 }, { id: 'candy', name: 'Candy Pink', cost: 240, hue: 325 }, { id: 'grape', name: 'Grape', cost: 300, hue: 275 },
    { id: 'gold', name: 'Gold', cost: 600, hue: 44, gold: true }, { id: 'rainbow', name: 'Rainbow', cost: 900, rainbow: true }
  ],
  garage(b = this.best()) { const g = b.gar && typeof b.gar === 'object' ? b.gar : {}; return g; },
  carUp(n, b = this.best()) { const g = this.garage(b)[n] || {}; return { lv: this.ups.map(u => Math.max(0, Math.min(this.upMax, g[u.id] | 0))), paint: this.paints.some(p => p.id === g.paint) ? g.paint : 'classic', own: Array.isArray(g.own) ? g.own : [] }; },
  // what the levels do to a car: multipliers of top speed, acceleration, boost and jump launch
  mods(n, b) { const u = this.carUp(n, b), m = {}; this.ups.forEach((x, i) => { m[x.fx] = 1 + x.per * u.lv[i]; }); return m; },
  buyUp(n, k) { const b = this.best(), u = this.carUp(n, b), i = this.ups.findIndex(x => x.id === k); if (i < 0 || u.lv[i] >= this.upMax) return false; const cost = this.upCost[u.lv[i]];
    if ((b.bank | 0) < cost) return false; const g = { ...this.garage(b) }; g[n] = { ...(g[n] || {}), [k]: u.lv[i] + 1 }; this.saveBest({ gar: g, bank: (b.bank | 0) - cost }); return true; },
  buyPaint(n, id) { const b = this.best(), u = this.carUp(n, b), p = this.paints.find(x => x.id === id); if (!p) return false; const g = { ...this.garage(b) }, own = p.cost === 0 || u.own.includes(id);
    if (!own) { if ((b.bank | 0) < p.cost) return false; g[n] = { ...(g[n] || {}), own: [...u.own, id], paint: id }; this.saveBest({ gar: g, bank: (b.bank | 0) - p.cost }); return true; }
    g[n] = { ...(g[n] || {}), paint: id }; this.saveBest({ gar: g }); return true; },
  // Builds the track: points {x, y, a (direction, radians, y down), air, boost, loop}, stars (point indexes), finish index.
  build(t) {
    const P = [], st = this.step; let x = 0, y = 0;
    const add = (nx, ny, f = {}) => { P.push({ x: nx, y: ny, air: !!f.air, boost: !!f.boost, loop: !!f.loop }); x = nx; y = ny; };
    const stars = []; let finish = 0; add(0, 0);
    for (const [k, a, b] of t.parts) {
      const x0 = x, y0 = y;
      if (k === 'flat' || k === 'boost') { const n = Math.ceil(a / st); for (let i = 1; i <= n; i++) add(x0 + a * i / n, y0, { boost: k === 'boost' }); }
      else if (k === 'slope') { const n = Math.ceil(Math.hypot(a, b) / st); for (let i = 1; i <= n; i++) { const q = i / n; add(x0 + a * q, y0 + b * (1 - Math.cos(Math.PI * q)) / 2); } }
      else if (k === 'hill') { const n = Math.ceil((a + 2 * b) / st); for (let i = 1; i <= n; i++) { const q = i / n; add(x0 + a * q, y0 - b * Math.sin(Math.PI * q)); } }
      else if (k === 'loop') { const R = a, W = 80, n = Math.ceil(2 * Math.PI * R / st); for (let i = 1; i <= n; i++) { const q = i / n * 2 * Math.PI; add(x0 + R * Math.sin(q) + W * q / (2 * Math.PI), y0 - R + R * Math.cos(q), { loop: true }); } stars.push(P.length - 1 - Math.round(n / 2)); }
      else if (k === 'jump') {   // ramp up (y = y0 - h q²), fly a parabola back to y0, land on a short ramp that flattens
        const Lr = 190, h = b * this.rampMul, n1 = Math.ceil(Lr / st); for (let i = 1; i <= n1; i++) { const q = i / n1; add(x0 + Lr * q, y0 - h * q * q); }
        const xa = x, ya = y, m0 = -2 * h / Lr, L = a, kk = (y0 - ya - m0 * L) / (L * L), n2 = Math.ceil(L / st);
        for (let i = 1; i <= n2; i++) { const u = L * i / n2; add(xa + u, ya + m0 * u + kk * u * u, { air: i < n2 }); }
        stars.push(P.length - 1 - Math.round(n2 / 2));
        const mL = m0 + 2 * kk * L, Ll = 170, xl = x, yl = y, n3 = Math.ceil(Ll / st); for (let i = 1; i <= n3; i++) { const u = Ll * i / n3; add(xl + u, yl + mL * u - mL * u * u / (2 * Ll)); }
      } else if (k === 'finish') finish = P.length - 1;
    }
    for (let i = 0; i < P.length; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 1)]; P[i].a = Math.atan2(q.y - p.y, q.x - p.x); }
    // stars on the plain parts every ~240 px (not on loops / air, not near the finish)
    for (let i = 40; i < finish - 20; i += 40) if (!P[i].loop && !P[i].air && !P.slice(i - 6, i + 6).some(p => p.loop)) stars.push(i);
    stars.sort((a, b) => a - b);
    // two checkpoint arches split the track into three zones (on plain track near 1/3 and 2/3)
    const cps = [1, 2].map(q => { let i = Math.round(finish * q / 3); while (i < finish - 50 && (P[i].loop || P[i].air || P.slice(i - 20, i + 20).some(p => p.loop || p.air))) i += 10; return i; });
    return { pts: P, stars, finish, cps, zones: t.zones || [], tint: t.tint || [], len: P.length * st, col: t.col, sky: t.sky, id: t.id, name: t.name };
  },
  car(trk, m = {}, s = this.start) { return { s, v: 0, th: 0, push: 0, turbo: 0, nitro: 0, cp: 0, hold: false, t: 0, fin: 0, got: new Set(), air: false, fly: null, m }; },
  // Turbo: once the meter is full (turboStars stars), a tap pushes the car hard for turboT seconds.
  turboGo(c) { if (c.nitro < 1 || c.fin || c.turbo > 0) return false; c.nitro = 0; c.turbo = this.turboT; return true; },
  // Rival cars hold Boost all the way; a small rubber band keeps the race close (faster when far behind the player, slower when far ahead),
  // and each one fires a Turbo now and then.
  rivalTick(trk, ai, lead, dt) { ai.hold = true; const gap = (lead - ai.s) / 6000, f = ai.skill * (1 + Math.max(-.1, Math.min(.15, gap * .25)));
    ai.m = { vMax: f, gas: f, boostV: f, jump: 1 }; ai.nt = (ai.nt ?? 8 + ai.skill * 10) - dt; if (ai.nt <= 0 && !ai.air && !ai.fin) { ai.turbo = this.turboT * .8; ai.nt = 20 + 12 * ((ai.s * 7.13) % 1); } },
  place(cars, me) { return 1 + cars.filter(o => o !== me && (o.fin ? (!me.fin || o.fin < me.fin) : (!me.fin && o.s > me.s))).length; },
  // Where a car is drawn: on the track, or in free flight off a jump ramp (fly = {x, y, vx, vy, rot, spin}).
  pos(trk, c) { if (c.fly) return { x: c.fly.x, y: c.fly.y, a: c.fly.rot, air: true }; return this.at(trk, c.s); },
  // Off a ramp the car flies for real (2026-12-17, user: "on a ramp I should fly higher into the sky, turning around with physics"):
  // launch speed jumpMin..jumpMax along the ramp's last angle, gravity gAir (never so strong it falls short of the landing),
  // a back flip when the flight is long, it lands on the first ground (not a loop) under it after the gap.
  launch(trk, c) {
    const P = trk.pts, i = Math.floor(c.s / this.step); let k = i; while (k > 0 && P[k].air) k--; let j0 = i; while (j0 < P.length - 1 && P[j0].air) j0++;
    const jm = c.m?.jump || 1, a = P[k].a, v = Math.max(this.jumpMin * jm, Math.min(this.jumpMax * jm, c.v)), x = P[k].x, y = P[k].y, vx = v * Math.cos(a), vy = v * Math.sin(a);
    const dx = Math.max(1, P[j0].x - x), dy = P[j0].y - y, tt = dx / Math.max(60, vx), gMax = 2 * (dy - vy * tt) / (tt * tt);
    // never fly over the next loop: land at least 80 px before it
    let jl = j0; while (jl < P.length - 1 && !P[jl].loop && jl - j0 < 900) jl++; let gMin = 0;
    if (P[jl].loop) { const t2 = Math.max(.05, (P[jl].x - 80 - x) / Math.max(60, vx)), dy2 = P[jl].y - y; gMin = 2 * (dy2 - vy * t2) / (t2 * t2); }
    const ga = Math.max(200, Math.min(gMax * .97, Math.max(gMin, this.gAir)));
    const T = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * ga * dy))) / ga, flips = T > 1.9 ? 2 : T > 1.05 ? 1 : 0;
    c.fly = { x, y, vx, vy, ga, rot: a, spin: (P[j0].a - 2 * Math.PI * flips - a) / Math.max(.3, T), j0, flips };
  },
  at(trk, s) { const P = trk.pts, f = Math.max(0, Math.min(P.length - 1.001, s / this.step)), i = Math.floor(f), q = f - i, a = P[i], b = P[i + 1];
    let da = b.a - a.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, a: a.a + da * q, air: a.air, boost: a.boost || b.boost, loop: a.loop, i }; },
  // One physics step. Returns events [{e:'star'|'boost'|'finish'|'land'|'jump', i}].
  update(trk, c, dt) {
    const ev = [], p = this.at(trk, c.s), end = (trk.pts.length - 2) * this.step;
    if (c.done) return ev;
    c.t += dt;
    if (c.fly) { const f = c.fly, P = trk.pts; f.vy += f.ga * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.spin * dt;
      for (const i of this.near(trk, f.j0 - 120, f.j0 + 10)) if (!c.got.has(i) && P[i].air && Math.abs(P[i].x - f.x) < 50) { c.got.add(i); c.nitro = Math.min(1, c.nitro + 1 / this.turboStars); ev.push({ e: 'star', i }); }
      let j = f.j0; while (j < P.length - 2 && (P[j].x < f.x || P[j].loop || P[j].air)) j++;
      if (f.vy > 0 && (f.y >= P[j].y - 1 || f.y > P[f.j0].y + 3000)) { const a = P[j].a, sp = f.vx * Math.cos(a) + f.vy * Math.sin(a);
        for (const s of this.near(trk, f.j0 - 40, j)) if (!c.got.has(s) && s > f.j0 - 40 && s <= j) { c.got.add(s); c.nitro = Math.min(1, c.nitro + 1 / this.turboStars); ev.push({ e: 'star', i: s }); }
        c.s = j * this.step; c.v = Math.max(350, Math.min(this.boostV * (c.m?.boostV || 1), sp)); c.fly = null; c.air = false; ev.push({ e: 'land', flips: f.flips }); }
      if (!c.fin && c.s / this.step >= trk.finish) { c.fin = c.t; ev.push({ e: 'finish' }); }
      return ev; }
    if (p.air) { ev.push({ e: 'jump' }); c.air = true; this.launch(trk, c); return ev; }
    else { c.air = false;
      const hold = c.hold && !c.fin, m = c.m || {}, vMax = this.vMax * (m.vMax || 1), boostV = this.boostV * (m.boostV || 1);
      c.th = hold ? Math.min(1, c.th + this.thUp * (m.gas || 1) * dt) : Math.max(0, c.th - this.thDown * dt);
      if (p.boost && c.push <= 0 && c.v < boostV * .9) { ev.push({ e: 'boost' }); c.push = this.pushT; }
      const tb = c.turbo > 0, pushing = (c.push > 0 && c.v < boostV) || (tb && c.v < boostV * this.turboV); c.push = Math.max(0, c.push - dt); c.turbo = Math.max(0, c.turbo - dt);
      c.v += (this.gas * (m.gas || 1) * c.th + (pushing ? this.push * (m.boostV || 1) * (tb ? 1.2 : 1) : 0) - this.drag * c.v - (hold ? 0 : this.coast) + this.g * Math.sin(p.a)) * dt;
      if (p.loop && c.v < this.loopMin) c.v = this.loopMin;
      if (c.fin && !p.loop) c.v = Math.max(0, c.v - 900 * dt);
      if (c.v > vMax && !pushing) c.v = Math.max(vMax, c.v - this.slowDown * dt);
      c.v = Math.max(0, Math.min(boostV * (tb ? this.turboV + .05 : 1.25), c.v)); }
    c.s = Math.min(end, c.s + c.v * dt);
    const idx = c.s / this.step;
    for (const i of this.near(trk, idx - 9, idx + 9)) if (!c.got.has(i) && Math.abs(i - idx) < 9) { c.got.add(i); c.nitro = Math.min(1, c.nitro + 1 / this.turboStars); ev.push({ e: 'star', i }); }
    if (trk.cps && c.cp < trk.cps.length && idx >= trk.cps[c.cp]) { c.cp++; ev.push({ e: 'cp', n: c.cp }); }
    if (!c.fin && idx >= trk.finish) { c.fin = c.t; ev.push({ e: 'finish' }); }
    if (c.fin && (c.v <= 1 || c.s >= end)) c.done = true;
    return ev;
  },
  // stars of the track within [a, b] (point indices; trk.stars is sorted), found by binary search
  near(trk, a, b) { const S = trk.stars; let lo = 0, hi = S.length; while (lo < hi) { const m = lo + hi >> 1; if (S[m] < a) lo = m + 1; else hi = m; } const out = []; for (let i = lo; i < S.length && S[i] <= b; i++) out.push(S[i]); return out; },
  stars(time, got, all, par) { return 1 + (got >= all * .6 ? 1 : 0) + (time <= par ? 1 : 0); },
  placeStars(place) { return place === 1 ? 3 : place === 2 ? 2 : 1; },
  best() { try { const v = JSON.parse(localStorage.getItem('wow-racers') || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } },
  saveBest(patch) { try { localStorage.setItem('wow-racers', JSON.stringify({ ...this.best(), ...patch })); } catch {} }
};
if (typeof module !== 'undefined') module.exports = { Racers };

// RACERS_UI
let rc = null, rcRaf = 0, rcLast = 0, rcFx = [], rcBgX = 0;
const RC_VIEW = 1000;   // world px across the screen
const RC_BACK = .78, RC_BACK_UP = 120;   // the rivals' back lane: scale about the player's car and lift (world px)
// Exhaust of every car in its picture cell [x, y] (0..1): a small chrome pipe is drawn there and the flame leaves its tip (the rocket car
// uses its own nozzle); before, the flame came out of the air behind the car.
const RC_PIPE = [[.1, .7], [.1, .7], [.08, .71], [.07, .71], [.1, .63], [.06, .58], [.1, .72], [.08, .71]];
function rcCar(n, cls = '') { return `<i class="rc-car ${cls}" style="--a:url('${artPath('race-cars')}');--x:${n % 4};--y:${n >> 2}"></i>`; }
function showRacers() {
  const b = Racers.best(), car = b.car | 0, tr = Math.min(Racers.tracks.length - 1, b.track | 0);
  $('#main').innerHTML = `<section class="rc-room rc-lobby" style="--rc-bg:url('${artPath('glide-bg')}')">
    <button class="rc-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <h1 class="rc-title">Rainbow Racers</h1>
    <div class="rc-card"><p class="rc-h">Choose your car <span class="rc-bank">${wico('star')} ${b.bank | 0}</span></p>
      <div class="rc-cars">${Racers.cars.map((n, i) => `<button class="rc-pick ${i === car ? 'on' : ''}" onclick="rcPickCar(${i})">${denPlain}${rcCarImg(i)}<small>${n}</small></button>`).join('')}</div>
      <button class="rc-garbtn" onclick="rcGarage()">${denPlain}${wico('wrench')} <b>Garage</b><small>Upgrades and paint for ${Racers.cars[car]}</small></button>
      <p class="rc-h">Choose a track <small class="rc-note">a new track every race</small></p>
      <div class="rc-tracks">${Racers.tracks.map((t, i) => `<button class="rc-trk t${i} ${i === tr ? 'on' : ''}" onclick="rcPickTrack(${i})">${denPlain}<i class="rc-sw" style="${rcSwatch(t)}"></i><b>${t.name}</b><small>${t.tag}</small></button>`).join('')}</div>
      <button class="rc-gold" onclick="racersStart()">${denPlain}${wico('flag')} Race!</button></div>
    ${typeof familyBar === 'function' ? `<div class="fam-bar"><button class="fam-duo" onclick="familyDuoPop('racers')">${denPlain}<i>${wico('friends')}</i><span><b>Play together</b><small>Two cars side by side, one iPad</small></span></button></div>` : ''}
  </section>`;
}
function rcSwatch(t) { const [e, b, top] = t.col; return b === 'rainbow' ? 'background:linear-gradient(90deg,#ff5a5a,#ffb23a,#ffe94a,#5ad46a,#4aa8ff,#a86aff);box-shadow:0 0 0 3px #fff' : `background:linear-gradient(${top},${b} 40%,${e})`; }
// a car picture in its paint (canvas copy, see rcPaintCanvas), as an <img> for the lobby / garage
let rcImgWait = 0;
function rcCarImg(n, paint) { const id = paint || Racers.carUp(n).paint; if (id === 'classic') return rcCar(n); const cv = rcPaintCanvas(n, id);
  if (!cv) { if (!rcImgWait) rcImgWait = setTimeout(() => { rcImgWait = 0; if (screen === 'racers' && rcImg('race-cars')) $('.rc-garage') ? rcGarage() : $('.rcmini') ? racersDuo() : $('.rc-lobby') && !rc && showRacers(); }, 500); return rcCar(n); }
  return `<img class="rc-car" alt="" src="${cv.dataUrl || (cv.dataUrl = cv.toDataURL())}">`; }
// Paint = recolour the car's painted body (saturated, not dark pixels) in pixels; iPad Safari has no ctx.filter. Cached.
const rcPaintCache = {};
function rcPaintCanvas(n, id) {
  const key = n + ':' + id; if (rcPaintCache[key]) return rcPaintCache[key];
  const img = rcImg('race-cars'); if (!img) return null;
  const cw = img.naturalWidth / 4, ch = img.naturalHeight / 2, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
  const x = cv.getContext('2d'); x.drawImage(img, (n % 4) * cw, (n >> 2) * ch, cw, ch, 0, 0, cw, ch);
  const p = Racers.paints.find(q => q.id === id); if (p && p.cost) {
    const d = x.getImageData(0, 0, cw, ch), a = d.data;
    for (let i = 0; i < a.length; i += 4) { if (a[i + 3] < 10) continue; const r = a[i] / 255, g = a[i + 1] / 255, bl = a[i + 2] / 255, mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), l = (mx + mn) / 2, sat = mx === mn ? 0 : (mx - mn) / (1 - Math.abs(2 * l - 1));
      if (sat < .38 || l < .16 || l > .93) continue;   // tyres, windows' white shine, black lines stay
      let h0 = 0; if (mx === r) h0 = ((g - bl) / (mx - mn)) % 6; else if (mx === g) h0 = (bl - r) / (mx - mn) + 2; else h0 = (r - g) / (mx - mn) + 4; h0 *= 60; if (h0 < 0) h0 += 360;
      if (h0 > 185 && h0 < 225 && l > .55) continue;   // the light blue windows keep their colour
      const H = p.rainbow ? (i / 4 % cw) / cw * 330 : p.hue, S2 = p.gold ? Math.min(1, sat * .8) : Math.min(1, sat * 1.02), L2 = p.gold ? Math.min(.86, l * 1.08 + .04) : l;
      const C = (1 - Math.abs(2 * L2 - 1)) * S2, X = C * (1 - Math.abs((H / 60) % 2 - 1)), m = L2 - C / 2, k = Math.floor(H / 60) % 6, rgb = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][k];
      a[i] = (rgb[0] + m) * 255; a[i + 1] = (rgb[1] + m) * 255; a[i + 2] = (rgb[2] + m) * 255; }
    x.putImageData(d, 0, 0);
    if (p.gold) { const gr = x.createLinearGradient(0, ch * .4, cw, ch * .9); gr.addColorStop(0, '#fff8'); gr.addColorStop(.35, '#fff0'); gr.addColorStop(.5, '#fff6'); gr.addColorStop(.65, '#fff0'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = gr; x.fillRect(0, 0, cw, ch); }
  }
  return rcPaintCache[key] = cv;
}
// Garage: four upgrades with five levels each and eight paints, paid with the stars collected in races.
function rcGarage() {
  const b = Racers.best(), n = b.car | 0, u = Racers.carUp(n, b), m = Racers.mods(n, b), bank = b.bank | 0;
  $('#main').innerHTML = `<section class="rc-room rc-lobby rc-garage" style="--rc-bg:url('${artPath('glide-bg')}')">
    <button class="rc-back" data-back onclick="showRacers()" aria-label="Back">‹</button>
    <h1 class="rc-title">Garage</h1>
    <div class="rc-card"><div class="rc-ghead"><div class="rc-gbig">${rcCarImg(n)}</div><div><b class="rc-gname">${Racers.cars[n]}</b><span class="rc-bank big">${wico('star')} ${bank}</span><small class="rc-note">Collect stars in races to upgrade</small></div></div>
      <div class="rc-ups">${Racers.ups.map((x, i) => { const lv = u.lv[i], max = lv >= Racers.upMax, cost = Racers.upCost[lv];
        return `<div class="rc-up"><i>${wico(x.ico)}</i><span><b>${x.name}</b><small>${x.text}</small><em>${Array.from({ length: Racers.upMax }, (_, j) => `<i class="${j < lv ? 'on' : ''}"></i>`).join('')}</em></span>
          <button class="rc-buy" ${max || bank < cost ? 'disabled' : ''} onclick="rcBuyUp('${x.id}')">${denPlain}${max ? 'Max' : wico('star') + ' ' + cost}</button></div>`; }).join('')}</div>
      <p class="rc-h">Paint</p>
      <div class="rc-paints">${Racers.paints.map(p => { const own = !p.cost || u.own.includes(p.id), on = u.paint === p.id;
        return `<button class="rc-paint ${on ? 'on' : ''} ${own ? '' : 'lock'}" ${!own && bank < p.cost ? 'disabled' : ''} onclick="rcBuyPaint('${p.id}')">${denPlain}${rcCarImg(n, p.id)}<small>${p.name}</small><em>${on ? '✓' : own ? '' : wico('star') + ' ' + p.cost}</em></button>`; }).join('')}</div>
    </div></section>`;
}
function rcBuyUp(k) { const n = Racers.best().car | 0; if (Racers.buyUp(n, k)) { if (typeof wowSfx === 'function') wowSfx('levelup'); rcGarage(); } }
function rcBuyPaint(id) { const n = Racers.best().car | 0; if (Racers.buyPaint(n, id)) { if (typeof wowSfx === 'function') wowSfx('coin'); rcGarage(); } }
function rcPickCar(i) { Racers.saveBest({ car: i }); if (typeof wowSfx === 'function') wowSfx('tap'); showRacers(); }
function rcPickTrack(i) { Racers.saveBest({ track: i }); if (typeof wowSfx === 'function') wowSfx('tap'); showRacers(); }
function rcTime(t) { return (t || 0).toFixed(1) + ' s'; }
// Play together: both players choose a car, then race on a split screen.
function racersDuo() {
  famEnsure('racers'); const b = Racers.best(), c = famDuo.cars || [b.car | 0, ((b.car | 0) + 3) % 8]; famDuo.cars = c;
  $('#main').innerHTML = `<section class="rc-room rc-lobby" style="--rc-bg:url('${artPath('glide-bg')}')">
    <button class="rc-back" data-back onclick="famDuo=null;showRacers()" aria-label="Back">‹</button><h1 class="rc-title">Choose your cars</h1>
    <div class="rc-card">${[0, 1].map(p => `<p class="rc-h p${p}">${familyEsc(famDuo.names[p])}</p><div class="rc-cars rcmini">${Racers.cars.map((n, i) => `<button class="rc-pick p${p} ${i === c[p] ? 'on' : ''}" onclick="famDuo.cars[${p}]=${i};racersDuo()">${denPlain}${rcCarImg(i)}</button>`).join('')}</div>`).join('')}
      <button class="rc-gold" onclick="racersStart(true)">${denPlain}${wico('flag')} Race!</button></div></section>`;
}
function racersStart(duo = false) {
  if (typeof resultClose === 'function') resultClose();
  const b = Racers.best(), ti = Math.min(Racers.tracks.length - 1, b.track | 0), seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, trk = Racers.build(Racers.gen(ti, seed));
  const cars = duo && famDuo ? famDuo.cars : [b.car | 0];
  trk.par = Racers.par(trk);
  rc = { duo: !!(duo && famDuo), ti, trk, cars: cars.map(n => ({ ...Racers.car(trk, Racers.mods(n, b)), n, paint: Racers.carUp(n, b).paint, cam: null })), go: 0, over: false, zone: 0 };
  // three rival cars in a solo race, each a different car than the player's, starting a little behind
  rc.ai = rc.duo ? [] : Racers.rivals.map((r, j) => { const others = [0, 1, 2, 3, 4, 5, 6, 7].filter(x => x !== cars[0]); return { ...Racers.car(trk, {}, Racers.start - 25 - 25 * j), n: others[(j * 3 + cars[0]) % others.length], name: r.n, skill: r.skill, paint: 'classic', ai: true }; });
  screenChangedAt = Date.now();
  const pedal = i => `<button class="rc-pedal p${i}" data-p="${i}">${denPlain}<svg class="rc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3-1-3 0-6 1-9.5z" fill="#fff5d6"/><path d="M12 11c.6 2 2.4 3 2.4 5a2.4 2.4 0 0 1-4.8 0c0-1.2.8-2 1.4-2.6.2 1 .6 1.4 1 1.4-.4-1.6-.4-2.6 0-3.8z" fill="#ffb02e"/></svg><b>Boost</b><small class="rc-hold">hold</small>${rc.duo ? `<small>${familyEsc(famDuo.names[i])}</small>` : ''}</button>`;
  $('#main').innerHTML = `<section class="rc-room rc-play ${rc.duo ? 'duo' : ''}">
    <canvas id="rcCanvas"></canvas>
    <div class="rc-hud"><button class="rc-back" data-back onclick="racersQuit()" aria-label="Back">‹</button>${rc.duo ? '' : `<span class="rc-pill rc-place" id="rcPlace">4th</span><span class="rc-pill" id="rcTime">0.0 s</span><span class="rc-pill" >${wico('star')} <b id="rcStars">0</b></span>`}</div>
    <div class="rc-prog" id="rcProg">${trk.cps.map(i => `<i class="rc-cp" style="left:${(i / trk.finish * 100).toFixed(1)}%"></i>`).join('')}<b class="rc-flag">${wico('flag')}</b>${(rc.duo ? rc.cars : [...rc.ai, ...rc.cars]).map((c, j) => `<span class="rc-dot ${c.ai ? 'ai' : 'me p' + (rc.duo ? j : 0)}" data-d="${j}"></span>`).join('')}</div>
    <p class="rc-zone out" id="rcZone"><small>Zone 1</small><b>${trk.zones[0] || ''}</b></p>
    ${rc.duo ? `<span class="rc-name n0">${familyEsc(famDuo.names[0])}</span><span class="rc-name n1">${familyEsc(famDuo.names[1])}</span>` : ''}
    <p class="rc-hint" id="rcHint">${rc.duo ? 'Get ready · hold your Boost at GO!' : 'Get ready · hold Boost at GO!'}</p>
    <div class="rc-lights" id="rcLights" aria-hidden="true"><span class="rc-lamps"><i></i><i></i><i></i></span><b id="rcGo"></b></div>
    <div class="rc-pedals">${rc.duo ? pedal(0) + pedal(1) : `<button class="rc-turbo" id="rcTurbo" disabled onclick="rcTurbo()">${denPlain}<i class="rc-tfill" id="rcTfill"></i><svg class="rc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 3.5c3-1 5.5-1 6-.5s.5 3-.5 6l-6.5 6.5-5-5z" fill="#fff"/><circle cx="15.6" cy="8.4" r="1.7" fill="#c2185b"/><path d="M8.5 10.5 5 11l-2.5 3 4.5.5M13.5 15.5 13 19l-3 2.5-.5-4.5" fill="#ffd54a"/><path d="M7 14c-2 1-3 4-3 6 2 0 5-1 6-3z" fill="#ff8a1a"/></svg><b>Turbo</b><small id="rcTcount">0/${Racers.turboStars}</small></button>` + pedal(0)}</div>
  </section>`;
  ['glide-bg', 'glide-sprites', 'race-cars'].forEach(artBitmap);
  // every finger counts on its own (two players hold at once); in a solo race a hold anywhere on the track drives too
  const down = e => { if (e.target.closest('.rc-turbo')) return; const btn = e.target.closest('.rc-pedal'), i = btn ? +btn.dataset.p : rc.duo ? -1 : 0; if (i < 0) return; e.preventDefault(); rcHold.set(e.pointerId, i); btn?.classList.add('on'); rcHoldSync(); };
  const up = e => { if (!rcHold.has(e.pointerId)) return; rcHold.delete(e.pointerId); rcHoldSync(); };
  const room = $('.rc-play'); room.addEventListener('pointerdown', down); room.addEventListener('pointerup', up); room.addEventListener('pointercancel', up); room.addEventListener('pointerleave', up);
  document.addEventListener('keydown', rcKey); document.addEventListener('keyup', rcKey);
  rc.goAt = performance.now() + RC_COUNT * 1000; rc.lamp = -1;
  rcHold.clear(); rcFx = []; rcLast = performance.now(); cancelAnimationFrame(rcRaf); rcRaf = requestAnimationFrame(rcFrame);
}
const rcHold = new Map();
// Race start (2026-12-19, user: "3, 2, 1, GO like the traffic lights, otherwise everybody starts and I am not even ready"): three red lamps
// light one a second, then all turn green with GO!; nobody moves before it, holding Boost meanwhile only revs the engine.
const RC_COUNT = 3;
function rcLights(now) {
  const L = $('#rcLights'); if (!L || !rc) return; const t = RC_COUNT - (rc.goAt - now) / 1000, n = t < 0 ? -1 : Math.min(RC_COUNT, Math.floor(t));
  if (n === rc.lamp) { if (t > RC_COUNT + .9 && !L.classList.contains('out')) L.classList.add('out'); return; }
  rc.lamp = n; L.querySelectorAll('.rc-lamps i').forEach((e, j) => { e.className = n >= RC_COUNT ? 'g' : j <= n ? 'r' : ''; });
  const go = $('#rcGo'); if (go) go.textContent = n >= RC_COUNT ? 'GO!' : n >= 0 ? String(RC_COUNT - n) : '';
  L.classList.toggle('go', n >= RC_COUNT); if (go) { go.classList.remove('pop'); void go.offsetWidth; go.classList.add('pop'); }
  if (typeof wowSfx === 'function' && n >= 0) wowSfx(n >= RC_COUNT ? 'levelup' : 'tap');
  if (n >= RC_COUNT) { const z = $('#rcZone'); if (z && !rc.zt) rc.zt = setTimeout(() => { z.classList.remove('out'); rc.zt = setTimeout(() => z.classList.add('out'), 2600); }, 1000); const h = $('#rcHint'); if (h) { h.textContent = rc.duo ? 'Hold your Boost button!' : 'Hold Boost to drive!'; if (rc.cars.some(c => c.hold)) h.hidden = true; } }
}
function rcHoldSync() { if (!rc) return; rc.cars.forEach((c, i) => { c.hold = c.auto || [...rcHold.values()].includes(i) || !!rc.keys?.[i]; document.querySelector(`.rc-pedal.p${i}`)?.classList.toggle('on', c.hold); }); if (rc.cars.some(c => c.hold) && performance.now() >= (rc.goAt || 0)) { const h = $('#rcHint'); if (h) h.hidden = true; } }
function rcTurbo() { const c = rc?.cars[0]; if (c && Racers.turboGo(c)) { rcFx.push({ k: 'word', x: Racers.pos(rc.trk, c).x + 40, y: Racers.pos(rc.trk, c).y - 140, t: 0, text: 'TURBO!', c: '#ffd0f4', car: 0, big: true }); if (typeof wowSfx === 'function') wowSfx('zap'); } }
function rcOrd(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
function rcKey(e) { if (!rc) { document.removeEventListener('keydown', rcKey); document.removeEventListener('keyup', rcKey); return; } const m = { Space: 0, ArrowRight: 0, ArrowUp: 0, KeyW: 1, KeyD: 1 }; if (!(e.code in m)) return; e.preventDefault(); rc.keys = rc.keys || {}; rc.keys[rc.duo ? m[e.code] : 0] = e.type === 'keydown'; rcHoldSync(); }
function racersQuit() { racersStop(); go('racers'); }
function racersStop() { cancelAnimationFrame(rcRaf); rcRaf = 0; rc = null; rcHold.clear(); }
function rcFrame(now) {
  const cv = $('#rcCanvas'); if (!cv || !rc) { rcRaf = 0; return; }
  let dt = Math.min(.05, (now - rcLast) / 1000); rcLast = now; if (document.hidden || $('#modal')?.open) dt = 0;
  const trk = rc.trk;
  // Play together: once one car is home, the other drives itself home after 8 s (so a round always ends)
  const first = Math.min(...rc.cars.map(c => c.fin || Infinity)); if (rc.duo && first < Infinity) rc.cars.forEach(c => { if (!c.fin && c.t - first > 8) c.hold = c.auto = true; });
  const lead = Math.max(...rc.cars.map(c => c.s));
  rcLights(now); const wait = now < rc.goAt; rc.cars.forEach(c => { c.rev = Math.max(0, Math.min(1, (c.rev || 0) + (wait && c.hold ? 2.4 : -3) * dt)); });
  for (let k = 0; k < 4 && dt && !wait; k++) { rc.cars.forEach((c, i) => { for (const e of Racers.update(trk, c, dt / 4)) rcEvent(c, i, e); }); rc.ai.forEach(a => { Racers.rivalTick(trk, a, lead, dt / 4); Racers.update(trk, a, dt / 4); }); }
  rcDraw(cv, now, dt);
  if (!rc.duo) { const t = $('#rcTime'), s = $('#rcStars'), c = rc.cars[0], pl = $('#rcPlace'), tb = $('#rcTurbo'); if (t) t.textContent = rcTime(c.fin || c.t); if (s && s.textContent !== String(c.got.size)) s.textContent = c.got.size;
    if (pl) { const n = Racers.place([c, ...rc.ai], c); pl.textContent = rcOrd(n); pl.dataset.n = n; }
    if (tb) { const full = c.nitro >= 1 && !c.fin; tb.disabled = !full; tb.classList.toggle('full', full); tb.classList.toggle('run', c.turbo > 0); tb.style.setProperty('--p', ((c.turbo > 0 ? c.turbo / Racers.turboT : c.nitro) * 100).toFixed(1) + '%'); const tc = $('#rcTcount'); if (tc) tc.textContent = c.turbo > 0 ? 'GO!' : full ? 'Tap!' : `${Math.round(c.nitro * Racers.turboStars)}/${Racers.turboStars}`; } }
  const all = rc.duo ? rc.cars : [...rc.ai, ...rc.cars]; document.querySelectorAll('#rcProg .rc-dot').forEach(d => { const c = all[+d.dataset.d]; if (c) d.style.left = Math.min(100, c.s / Racers.step / trk.finish * 100).toFixed(2) + '%'; });
  if (!rc.over && rc.cars.every(c => c.fin) && rc.cars.every(c => c.done)) { rc.over = true; setTimeout(rcEnd, 400); }
  rcRaf = requestAnimationFrame(rcFrame);
}
function rcEvent(c, i, e) {
  const p = Racers.pos(rc.trk, c);
  if (e.e === 'star') { rcFx.push({ k: 'spark', x: p.x, y: p.y - 60, t: 0, c: '#ffe27a', car: i }); if (typeof wowSfx === 'function') wowSfx('coin'); }
  if (e.e === 'boost') { rcFx.push({ k: 'word', x: p.x, y: p.y - 110, t: 0, text: 'Boost!', c: '#fff3b0', car: i }); if (typeof wowSfx === 'function') wowSfx('zap'); }
  if (e.e === 'jump') rcFx.push({ k: 'word', x: p.x + 60, y: p.y - 130, t: 0, text: ['Wheee!', 'Jump!', 'Fly!'][Math.floor(Math.random() * 3)], c: '#bfe8ff', car: i });
  if (e.e === 'land') { rcFx.push({ k: 'dust', x: p.x, y: p.y, t: 0, car: i }); if (e.flips) rcFx.push({ k: 'word', x: p.x, y: p.y - 140, t: 0, text: e.flips > 1 ? 'Double flip!' : 'Flip!', c: '#ffd0f0', car: i, big: e.flips > 1 }); if (typeof wowSfx === 'function') wowSfx('hit'); }
  if (e.e === 'cp') { rcFx.push({ k: 'word', x: p.x, y: p.y - 160, t: 0, text: 'Checkpoint!', c: '#c8ffb0', car: i, big: true }); if (typeof wowSfx === 'function') wowSfx('reward');
    if (i === 0 || !rc.duo) { rc.zone = e.n; const z = $('#rcZone'); if (z) { z.innerHTML = `<small>Zone ${e.n + 1}</small><b>${rc.trk.zones[e.n] || ''}</b>`; z.classList.remove('out'); clearTimeout(rc.zt); rc.zt = setTimeout(() => z.classList.add('out'), 2600); } } }
  if (e.e === 'finish') { rcFx.push({ k: 'word', x: p.x, y: p.y - 150, t: 0, text: rc.duo ? (rc.cars.filter(o => o.fin).length === 1 ? '1st!' : '2nd!') : 'Finish!', c: '#fff3b0', car: i, big: true }); if (typeof wowSfx === 'function') wowSfx('win'); }
}
function rcImg(id) { const i = artBitmap(id); return i?.complete && i.naturalWidth ? i : null; }
function rcDraw(cv, now, dt) {
  const box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(box.width * dpr), ph = Math.round(box.height * dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#bfe2ff'; c.fillRect(0, 0, pw, ph);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  const views = rc.duo ? [[0, 0, pw, ph / 2], [0, ph / 2, pw, ph / 2]] : [[0, 0, pw, ph]];
  views.forEach((v, i) => rcView(c, v, i, now, dt));
  if (rc.duo) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fffdf6'; c.fillRect(0, ph / 2 - 3 * dpr, pw, 6 * dpr); }
}
function rcView(c, [vx, vy, vw, vh], i, now, dt) {
  const trk = rc.trk, car = rc.cars[i], p = Racers.pos(trk, car), W = RC_VIEW * (vw < vh * .8 ? .72 : 1) /* a phone held upright sees a shorter, bigger piece of the track */, k = vw / W, H = vh / k, T = now / 1000;
  const tx = p.x - W * .3, ty = p.y - H * .58;
  car.cam = car.cam ? { x: car.cam.x + (tx - car.cam.x) * Math.min(1, dt * 6), y: car.cam.y + (ty - car.cam.y) * Math.min(1, dt * 3) } : { x: tx, y: ty };
  const cx = car.cam.x, cy = car.cam.y;
  c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip();
  // sky, a slow parallax of the glide painting, every second copy mirrored
  const bg = rcImg('glide-bg'); if (bg) { const bh = vh * 1.15, bw = bh * bg.naturalWidth / bg.naturalHeight, off = ((cx * k * .2) % (bw * 2) + bw * 2) % (bw * 2), oy = vy - vh * .08 - Math.max(-vh * .07, Math.min(vh * .07, cy * k * .05));
    for (let j = -1; j < Math.ceil(vw / bw) + 2; j++) { const x = vx + j * bw - off; c.save(); if (j % 2) { c.translate(x + bw, oy); c.scale(-1, 1); c.drawImage(bg, 0, 0, bw, bh); } else c.drawImage(bg, x, oy, bw, bh); c.restore(); } }
  if (trk.sky) { c.fillStyle = trk.sky; c.fillRect(vx, vy, vw, vh); }
  // the sky changes colour from zone to zone (blended across the checkpoint)
  if (trk.tint?.length) { const idx = p.x, cpx = trk.cps.map(j => trk.pts[j].x); let z = 0; while (z < cpx.length && idx > cpx[z]) z++;
    c.fillStyle = trk.tint[z] || trk.tint[0]; c.fillRect(vx, vy, vw, vh);
    if (z < cpx.length) { const near = 1 - Math.min(1, (cpx[z] - idx) / 1500); if (near > 0) { c.globalAlpha = near; c.fillStyle = trk.tint[z + 1] || trk.tint[z]; c.fillRect(vx, vy, vw, vh); c.globalAlpha = 1; } } }
  c.translate(vx, vy); c.scale(k, k); c.translate(-cx, -cy);
  const P = trk.pts, st = Racers.step; let i0 = 0, i1 = P.length - 1;   // first / last point inside the view (a point's index is NOT x / step)
  while (i0 < i1 && P[i0].x < cx - 500) i0++; while (i1 > i0 && P[i1].x > cx + W + 500) i1--;
  // stands under the track
  c.strokeStyle = trk.col?.[3] || 'rgba(150,120,200,.45)'; c.lineWidth = 10;
  for (let j = i0; j <= i1; j += 1) { const q = P[j]; if (q.loop || q.air || Math.round(q.x) % 260 > st) continue; c.beginPath(); c.moveTo(q.x, q.y + 14); c.lineTo(q.x, cy + H + 50); c.stroke(); }
  // Rivals on a back lane (2026-12-19, user: "the racers all overlap each other; parallax: the others not on my track, a little further,
  // the colours slightly faded so I am in front"): a fainter copy of the track behind ours, scaled RC_BACK about the player's car and lifted,
  // with the rivals on it a little smaller and paler; it scrolls slower, like a real far lane.
  if (rc.ai.length) { c.save(); c.translate(p.x, p.y - RC_BACK_UP); c.scale(RC_BACK, RC_BACK); c.translate(-p.x, -p.y);
    const span = (W / RC_BACK) * .7; let b0 = 0, b1 = P.length - 1; while (b0 < b1 && P[b0].x < p.x - span - 400) b0++; while (b1 > b0 && P[b1].x > p.x + span + 400) b1--;
    const bs = (w, cl, a) => { c.globalAlpha = a; c.strokeStyle = cl; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); let pen = false;
      for (let j = b0; j <= b1; j++) { const q = P[j]; if (q.air) { pen = false; continue; } if (pen) c.lineTo(q.x, q.y); else { c.moveTo(q.x, q.y); pen = true; } } c.stroke(); };
    const bc = trk.col || ['#c4520e', '#ff8c1a', '#ffd27a'];
    bs(30, '#ffffff', .55); bs(22, bc[1] === 'rainbow' ? '#d8b8ff' : bc[1], .38); bs(5, '#ffffff', .6); c.globalAlpha = 1;
    rc.ai.forEach((o, j) => { rcDrawCar(c, o, .72, T, .9); const q = Racers.pos(trk, o), ny = q.y - 112 - j * 34; c.globalAlpha = .9; c.font = '800 26px Arial,Helvetica,sans-serif'; c.textAlign = 'center'; c.lineWidth = 7; c.strokeStyle = '#ffffffd0'; c.strokeText(o.name, q.x, ny); c.fillStyle = '#4a3a6a'; c.fillText(o.name, q.x, ny); c.globalAlpha = 1; });
    c.restore(); }
  // the track: dark edge, orange body, light top, broken where the cars fly
  const stroke = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); let pen = false;
    for (let j = i0; j <= i1; j++) { const q = P[j]; if (q.air) { pen = false; continue; } const x = q.x - Math.sin(q.a), y = q.y + Math.cos(q.a); if (pen) c.lineTo(x, y); else { c.moveTo(x, y); pen = true; } } c.stroke(); };
  const col = trk.col || ['#c4520e', '#ff8c1a', '#ffd27a'];
  stroke(30, col[0] === '#ffffff' ? '#e8d8f4' : col[0]);
  if (col[1] === 'rainbow') {   // Rainbow Run: the body runs through the colours, a band every 90 px
    const hues = ['#ff5a5a', '#ffa23a', '#ffe14a', '#5ad46a', '#4aa8ff', '#a86aff'];
    for (let j = i0; j < i1; j++) { const q = P[j], q2 = P[j + 1]; if (q.air || q2.air) continue; c.strokeStyle = hues[Math.floor((q.x + (q.loop ? j * 2 : 0)) / 90) % 6]; c.lineWidth = 22; c.lineCap = 'butt';
      c.beginPath(); c.moveTo(q.x - Math.sin(q.a), q.y + Math.cos(q.a)); c.lineTo(q2.x - Math.sin(q2.a), q2.y + Math.cos(q2.a)); c.stroke(); }
  } else stroke(22, col[1]);
  stroke(5, col[2]);
  // boost pads: bright chevrons
  for (let j = i0; j <= i1; j += 6) { const q = P[j]; if (!q.boost) continue; c.save(); c.translate(q.x, q.y + 2); c.rotate(q.a); c.globalAlpha = .55 + .45 * Math.sin(T * 10 - j * .4); c.fillStyle = '#fff36a';
    c.beginPath(); c.moveTo(-8, -9); c.lineTo(4, 0); c.lineTo(-8, 9); c.lineTo(-2, 9); c.lineTo(10, 0); c.lineTo(-2, -9); c.closePath(); c.fill(); c.restore(); }
  // finish arch
  const F = P[trk.finish]; if (F && F.x > cx - 200 && F.x < cx + W + 200) { c.fillStyle = '#fffdf6'; c.fillRect(F.x - 70, F.y - 200, 10, 200); c.fillRect(F.x + 60, F.y - 200, 10, 200);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 13; q++) { c.fillStyle = (r + q) % 2 ? '#2a2a3a' : '#ffffff'; c.fillRect(F.x - 70 + q * 10.8, F.y - 230 + r * 12, 10.8, 12); } }
  // checkpoint arches: green-white bands on two posts with a glowing ring
  for (const j of trk.cps || []) { const G = P[j]; if (!G || G.x < cx - 200 || G.x > cx + W + 200) continue; c.fillStyle = '#fffdf6'; c.fillRect(G.x - 70, G.y - 210, 10, 210); c.fillRect(G.x + 60, G.y - 210, 10, 210);
    for (let q = 0; q < 13; q++) { c.fillStyle = q % 2 ? '#5ad46a' : '#ffffff'; c.fillRect(G.x - 70 + q * 10.8, G.y - 234, 10.8, 22); }
    c.strokeStyle = 'rgba(160,255,160,.6)'; c.lineWidth = 6; c.beginPath(); c.ellipse(G.x, G.y - 110, 52, 96, 0, 0, 7); c.stroke(); }
  // stars not collected by this car
  const sp = rcImg('glide-sprites');
  if (sp) for (const j of trk.stars) { if (car.got.has(j)) continue; const q = P[j]; if (q.x < cx - 100 || q.x > cx + W + 100) continue; const nx = Math.sin(q.a), ny = -Math.cos(q.a), bob = Math.sin(T * 3 + j) * 5, cw = sp.naturalWidth / 4, ch = sp.naturalHeight / 2;
    c.drawImage(sp, 3 * cw, 0, cw, ch, q.x + nx * 70 - 26, q.y + ny * 70 - 26 + bob, 52, 52); }
  // the other car (faint) and this car
  rc.cars.forEach((o, j) => { if (j !== i) rcDrawCar(c, o, .45, T); }); rcDrawCar(c, car, 1, T);
  // effects of this view
  rcFx = rcFx.filter(f => (f.t += (dt || .016) / rc.cars.length) < (f.k === 'word' ? 1 : .6));
  for (const f of rcFx) { if (f.car !== i) continue; const q = f.t / .6; c.save();
    if (f.k === 'spark') { c.globalAlpha = 1 - q; c.fillStyle = f.c; for (let j = 0; j < 8; j++) { const a = j * .785, d = 12 + q * 60; c.beginPath(); c.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 8 * (1 - q), 0, 7); c.fill(); } }
    if (f.k === 'dust') { c.globalAlpha = .7 * (1 - q); c.fillStyle = '#fffaf0'; for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(f.x - 40 + j * 16, f.y - 8 - q * 20, 14 * (1 - q * .5), 0, 7); c.fill(); } }
    if (f.k === 'word') { const a = f.t > .7 ? 1 - (f.t - .7) / .3 : 1; c.globalAlpha = a; c.font = `900 ${f.big ? 70 : 46}px Georgia,serif`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#5b3a7a'; c.strokeText(f.text, f.x, f.y - f.t * 60); c.fillStyle = f.c; c.fillText(f.text, f.x, f.y - f.t * 60); }
    c.restore(); }
  c.restore();
}
function rcDrawCar(c, car, alpha, T, scale = 1) {
  const img = rcImg('race-cars'), p = Racers.pos(rc.trk, car), w = 150 * scale; if (!img) return;
  const cw = img.naturalWidth / 4, ch = img.naturalHeight / 2, h = w * ch / cw, bump = car.air ? 0 : Math.sin(T * 30) * Math.min(2, car.v / 400);
  c.save(); c.globalAlpha = alpha; c.translate(p.x, p.y); c.rotate(p.a); c.translate(0, -10 + bump);
  // Boost flame from the exhaust (2026-12-18, user: "when I press Boost, boost fire behind it"): grows with the throttle, bigger and
  // bluer on a boost pad, flickers; drawn with gradients and 'lighter' (no ctx.filter on the iPad).
  const fire = Math.max(car.th || 0, (car.rev || 0) * .55, car.push > 0 || car.turbo > 0 ? 1.4 : 0) * (car.fin ? 0 : 1);
  const [pu, pv] = RC_PIPE[car.n] || RC_PIPE[0], px = -w / 2 + pu * w, py = -h + pv * h, tip = px - w * (car.n === 5 ? .01 : .045);
  if (car.n !== 5) { const g = c.createLinearGradient(0, py - h * .045, 0, py + h * .045); g.addColorStop(0, '#f4f6fa'); g.addColorStop(.5, '#9aa6b8'); g.addColorStop(1, '#5a6476');
    c.fillStyle = g; c.beginPath(); c.roundRect ? c.roundRect(tip, py - h * .04, w * .1, h * .08, h * .03) : c.rect(tip, py - h * .04, w * .1, h * .08); c.fill();
    c.fillStyle = '#3a4250'; c.beginPath(); c.ellipse(tip + 1, py, w * .012, h * .034, 0, 0, 7); c.fill(); }
  if (fire > .03) rcFlame(c, tip, py, fire * (car.turbo > 0 ? 1.3 : 1), car.push > 0 || car.turbo > 0, T, alpha, w / 150);
  if (car.v > 900 && alpha === 1) { c.globalAlpha = .5; c.strokeStyle = '#ffffff'; c.lineWidth = 4; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-w * .55 - j * 8, -18 - j * 14); c.lineTo(-w * .55 - 60 - j * 20, -18 - j * 14); c.stroke(); } c.globalAlpha = alpha; }
  const pc = car.paint && car.paint !== 'classic' ? rcPaintCanvas(car.n, car.paint) : null;
  if (pc) c.drawImage(pc, -w / 2, -h, w, h); else c.drawImage(img, (car.n % 4) * cw, (car.n >> 2) * ch, cw, ch, -w / 2, -h, w, h);
  c.restore();
}
function rcFlame(c, x, y, f, pad, T, alpha, sc = 1) {
  const L = (34 + 60 * Math.min(1.4, f)) * (1 + .12 * Math.sin(T * 47) + .08 * Math.sin(T * 83)), R = 6 + 5 * Math.min(1.4, f);
  c.save(); c.translate(x, y); c.scale(sc, sc);
  // hot glow right at the pipe's mouth, so the flame clearly comes out of it
  const gl = c.createRadialGradient(0, 0, 0, 0, 0, R * 2.2); gl.addColorStop(0, pad ? '#e8f6ffee' : '#fff6c8ee'); gl.addColorStop(.5, pad ? '#7fc8ff88' : '#ffae3a88'); gl.addColorStop(1, '#ff7a0000');
  c.globalAlpha = alpha; c.fillStyle = gl; c.beginPath(); c.arc(0, 0, R * 2.2, 0, 7); c.fill();
  const layers = pad ? [['#ff3ad0', 1, .8], ['#ffa0ee', .72, .9], ['#ffffff', .4, 1]] : [['#ff3a10', 1, .9], ['#ff9a1a', .74, .95], ['#fff1a0', .42, 1]];
  // a cone that starts at the pipe's width and opens a little, then tapers to a flickering tip
  for (const [col, s, a] of layers) { const l = L * s, r = R * (.55 + s * .45), g = c.createLinearGradient(0, 0, -l, 0); g.addColorStop(0, col); g.addColorStop(.6, col + 'cc'); g.addColorStop(1, col + '00');
    c.globalAlpha = a * alpha; c.fillStyle = g; c.beginPath(); c.moveTo(1, -r * .7); c.quadraticCurveTo(-l * .35, -r * 1.35, -l, Math.sin(T * 31 + s * 3) * r * .35); c.quadraticCurveTo(-l * .35, r * 1.35, 1, r * .7); c.closePath(); c.fill(); }
  // a few sparks flying back
  c.globalAlpha = .8 * alpha; c.fillStyle = pad ? '#cfefff' : '#ffd36a';
  for (let j = 0; j < 4; j++) { const q = (T * 3.3 + j * .25) % 1; c.beginPath(); c.arc(-L * (.5 + q * .9), Math.sin(j * 7.3 + T * 9) * R, 2.6 * (1 - q), 0, 7); c.fill(); }
  c.restore();
}
function rcEnd() {
  if (!rc) return; const trk = rc.trk, t = Racers.tracks[rc.ti], got = rc.cars.reduce((n, c) => n + c.got.size, 0);
  Racers.saveBest({ bank: Math.min(99999, (Racers.best().bank | 0) + got) });   // every star collected goes to the garage
  if (rc.duo && famDuo) { const times = rc.cars.map(c => c.fin); const cars = rc.cars.map(c => c.n); racersStop();
    familyEnd(times, t.name, { low: true, fmt: rcTime, again: 'racersStart(true)' }); famDuo.cars = cars; return; }
  const c = rc.cars[0], time = +c.fin.toFixed(1), place = Racers.place([c, ...rc.ai], c), bonus = [0, 15, 8, 4, 0][place] || 0;
  if (bonus) Racers.saveBest({ bank: Math.min(99999, (Racers.best().bank | 0) + bonus) });
  racersStop();
  resultShow({ win: place <= 3, title: place === 1 ? 'You won!' : rcOrd(place) + ' place!', kicker: t.name, stars: Racers.placeStars(place),
    body: `<div class="rc-res"><span>${wico('flag')} <b>${rcOrd(place)}</b></span><span>${wico('time')} <b>${rcTime(time)}</b></span><span>${wico('star')} <b>+${c.got.size + bonus}</b></span></div>`,
    buttons: [['Race again', 'gold', 'racersStart()'], ['Garage', 'violet', "go('racers');rcGarage()"]] });
}
