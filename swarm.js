// Skyling Rush (2026-12-18, owner: "a crowd runs forward, the finger opens the way; spinning traps and spikes; neutral little people join;
// x3 or -10 gates; a castle at the end; upgrades when you die; costumes"): our own crowd runner. Skylings (small round winged sky
// sprites) run up a floating causeway on their own; one finger steers the crowd left and right. Gates add, multiply, take away or
// halve the crowd; lost skylings join when the crowd runs through them; spinning beams, saws, axes, spike plates, rolling logs,
// narrow bridges and crumbling tiles pop members that touch them; gloomling crowds fight one for one; the front of the crowd shoots
// light bolts at barrels, logs and gloomlings. At the end a castle falls if the crowd outnumbers its defenders. Coins (the game's own,
// kept in S.swarm) buy upgrades and costumes. Rules in `Swarm` (pure, no DOM, tested in scripts/test.mjs); UI below SWARM_UI.
// All numbers are placeholders.
const Swarm = {
  HW: 220,                 // half width of the causeway (world units)
  speed: 230,              // forward speed, units a second
  spacing: 18, R: 7,       // member spacing and hit radius
  bodyMax: 120,            // bodies simulated and drawn; the count above it is kept true (reserve)
  countMax: 999,
  steerRate: 7, lag: .35,  // the crowd centre follows the finger; members trail a little behind a turn
  spring: 1.3,
  clashSlow: .25, clashRate: 1.1,
  shotSpeed: 720,          // bolts fly visibly (units a second) and home in on their target
  volMax: 8, aimSide: 300, // bolts a volley at most; how far to the side the front still aims
  coinBarrel: 3, coinLog: 2,
  castleK(n) { return Math.min(1.5, .35 + .032 * (n - 1)); },       // defenders = ideal crowd x this
  levelSecs(n) { return Math.min(120, 58 + 2 * (n - 1)); },
  mults: [1, 1.2, 1.4, 1.6, 1.8, 2, 2.5, 3, 3.5, 4, 5],          // bonus staircase after a capture
  // Upgrades: id, name, base cost, what a level does (now -> next shown in the lobby)
  ups: [
    { id: 'crowd', name: 'Starting crowd', base: 40, icon: 0, fx: l => 10 + 2 * l, txt: v => v + ' skylings' },
    { id: 'shield', name: 'Shield', base: 45, icon: 1, fx: l => 2 * l, txt: v => v ? 'absorbs ' + v : 'none' },
    { id: 'attack', name: 'Attack', base: 45, icon: 2, fx: l => 1 + .1 * l, txt: v => '×' + v.toFixed(1) + ' in clashes' },
    { id: 'power', name: 'Shot power', base: 35, icon: 3, fx: l => 1 + .5 * l, txt: v => v.toFixed(1) + ' a bolt' },
    { id: 'range', name: 'Shot range', base: 30, icon: 4, fx: l => 420 + 24 * l, txt: v => v + ' range' },
    { id: 'rate', name: 'Fire rate', base: 40, icon: 5, fx: l => .42 / (1 + .08 * l), txt: v => (1 / v).toFixed(1) + ' volleys / s' },
    { id: 'coin', name: 'Coin bonus', base: 50, icon: 6, fx: l => 1 + .1 * l, txt: v => '+' + Math.round((v - 1) * 100) + '% coins' }],
  upMax: 20,
  upCost(id, lv) { const u = this.ups.find(x => x.id === id); return u && lv < this.upMax ? Math.round(u.base * Math.pow(1.38, lv) / 5) * 5 : Infinity; },
  // Costumes (cosmetic): hat = cell of swarm-hats (-1 none), tint = [hue, saturation x, lightness x] for the blue body (null = classic)
  costumes: [
    { id: 'classic', name: 'Classic', cost: 0, hat: -1, tint: null },
    { id: 'flower', name: 'Flower Crown', cost: 150, hat: 0, tint: [335, .8, 1.04] },
    { id: 'knight', name: 'Little Knight', cost: 300, hat: 1, tint: [215, .3, .98] },
    { id: 'wizard', name: 'Star Wizard', cost: 400, hat: 2, tint: [270, .9, 1] },
    { id: 'pirate', name: 'Sky Pirate', cost: 400, hat: 3, tint: [18, .65, 1.02] },
    { id: 'bunny', name: 'Bunny Hood', cost: 500, hat: 4, tint: [340, .35, 1.1] },
    { id: 'frost', name: 'Frost Sprite', cost: 700, hat: 5, tint: [188, .9, 1.08] },
    { id: 'golden', name: 'Golden', cost: 1500, hat: 6, tint: [44, 1.15, 1.02] },
    { id: 'merry', name: 'Merry Scarf', cost: 250, hat: 7, tint: null }],
  // Worlds (2026-12-29): every `worldEvery` levels the next one, then round again; each has its own road, castle and one surprise of its own (`own`).
  // garden = the old road; jelly = a jelly pad in front of a gap throws everybody over; wave = the sea washes in from one side, crabs walk across;
  // fork = a tree divides the road: coins on one way, a spring mushroom and lost skylings on the other; ice = the crowd slides, snowballs roll down;
  // vent = three fire vents in a row burn one after another.
  worldEvery: 3,
  worlds: [{ id: 'garden', name: 'Flower Road' }, { id: 'sweet', name: 'Sweet Land', own: ['jelly'] }, { id: 'sea', name: 'Warm Sea', own: ['wave', 'crab'] },
    { id: 'night', name: 'Lantern Forest', own: ['fork'] }, { id: 'frost', name: 'Snowy Peaks', own: ['ice'] }, { id: 'ember', name: 'Dragon Mountain', own: ['vent'] }],
  worldOf(n) { return Math.floor((Math.max(1, n | 0) - 1) / this.worldEvery) % this.worlds.length; },
  worldLv(i) { return i * this.worldEvery + 1; },                 // the level a world opens at
  worldOpen(v, i) { return (v && v.lv || 0) + 1 >= this.worldLv(i); },
  state(v) { v = v || {}; return { lv: v.lv || 0, coins: v.coins || 0, up: Object.assign({ crowd: 0, shield: 0, attack: 0, power: 0, range: 0, rate: 0, coin: 0 }, v.up || {}), own: v.own || ['classic'], wear: v.wear || 'classic', runs: v.runs || 0, tut: v.tut || 0 }; },
  buyUp(v, id) { const lv = v.up[id] || 0, c = this.upCost(id, lv); if (!(c <= v.coins)) return false; v.coins -= c; v.up[id] = lv + 1; return true; },
  buyCos(v, id) { const c = this.costumes.find(x => x.id === id); if (!c || v.own.includes(id) || v.coins < c.cost) return false; v.coins -= c.cost; v.own.push(id); v.wear = id; return true; },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object') return false;
    const ints = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
    if (!ints(v.lv, 100000) || !ints(v.coins, 1e12) || !ints(v.runs, 1e9) || !(v.tut === undefined || ints(v.tut, 9))) return false;
    if (!v.up || typeof v.up !== 'object' || !Object.entries(v.up).every(([k, n]) => this.ups.some(u => u.id === k) && ints(n, this.upMax))) return false;
    if (!Array.isArray(v.own) || v.own.length > this.costumes.length || new Set(v.own).size !== v.own.length || !v.own.every(id => this.costumes.some(c => c.id === id)) || !v.own.includes('classic')) return false;
    return v.own.includes(v.wear);
  },
  hyp(a, b) { return Math.sqrt(a * a + b * b); },     // Math.hypot is slow in V8 (hot loops)
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
  gateApply(count, g) { const v = g.v; return Math.max(0, Math.min(this.countMax, g.op === '+' ? count + v : g.op === 'x' ? count * v : g.op === '-' ? count - v : Math.floor(count / v))); },
  gateText(g) { return (g.op === 'x' ? '×' : g.op === '/' ? '÷' : g.op === '-' ? '−' : g.op) + g.v; },
  gateGood(g) { return g.op === '+' || g.op === 'x'; },
  // A level from its number (same every time): items along the causeway, two checkpoints, a castle. `ideal` = what a good run keeps
  // with no upgrades (best gate each time, rough losses); the castle's defenders are a share of it that grows with the level.
  level(n, w) {
    n = Math.max(1, n | 0); if (!this.worlds[w]) w = this.worldOf(n); const own = this.worlds[w].own; const r = this.rng(n * 7919 + 13), L = Math.round(this.speed * this.levelSecs(n)), HW = this.HW;
    const items = [], pick = a => a[Math.floor(r() * a.length)], rr = (a, b) => a + r() * (b - a);
    let y = 900, ideal = 10, beat = 0, lastHaz = '';
    const kinds = ['spin', 'spike'].concat(n >= 2 ? ['saw'] : [], n >= 3 ? ['bridge'] : [], n >= 4 ? ['axe', 'crumble'] : [], n >= 5 ? ['log'] : []);
    const gate = () => {
      const good = () => { const xOk = ideal < 150 ? .32 : ideal < 400 ? .15 : 0; if (r() < xOk) return { op: 'x', v: n >= 3 && r() < .25 ? 3 : 2 }; return { op: '+', v: Math.round(4 + r() * 6 + n * .6 + ideal * .12) }; };
      const bad = () => r() < .3 && ideal > 12 ? { op: '/', v: 2 } : { op: '-', v: Math.max(2, Math.round(3 + r() * 5 + n * .5 + ideal * .15)) };
      let a = good(), b = r() < .6 ? bad() : good(); if (r() < .5) [a, b] = [b, a];
      if (b.op === a.op && b.v === a.v) b = { op: '+', v: a.v + 3 };
      const mv = n >= 6 && r() < .35 ? rr(50, 110) : 0;
      items.push({ k: 'gate', y, a, b, mv, sp: rr(.8, 1.4), ph: r() * 6 });
      ideal = Math.max(this.gateApply(ideal, a), this.gateApply(ideal, b)); return 260;
    };
    const neut = () => { const c = Math.round(3 + r() * 5 + n * .4); items.push({ k: 'neut', x: rr(-HW + 50, HW - 50), y, n: c, r: 16 + Math.sqrt(c) * 6 }); ideal = Math.min(this.countMax, ideal + c); return 220; };
    const coins = () => { const x = rr(-HW + 40, HW - 40); for (let i = 0; i < 5; i++) items.push({ k: 'coin', x, y: y + i * 40, v: 1 }); return 260; };
    const barrels = () => { const hp = 6 + 2 * n, lanes = [-140, 0, 140], free = Math.floor(r() * 3);
      lanes.forEach((x, i) => { if (i !== free && r() < .8) items.push({ k: 'barrel', x: x + rr(-15, 15), y: y + rr(-20, 20), hp, hp0: hp, r: 26 }); }); return 280; };
    const foe = () => { const e = Math.max(3, Math.min(400, Math.round(Math.min(ideal * (.2 + .008 * n), ideal - 4)))); if (ideal - e < 3) return neut();
      items.push({ k: 'foe', x: rr(-HW + 70, HW - 70), y, n: e, hp: e, r: 14 + Math.sqrt(e) * 6.5 }); ideal -= e; return 300; };
    let hazN = 0; const special = k => {
      if (k === 'jelly') { const hw = Math.max(74, 112 - n * 1.5); items.push({ k, y, y1: y + 230, x: rr(-HW + hw + 10, HW - hw - 10), hw }); if (ideal > 40) ideal *= .93; return 430; }
      if (k === 'wave') { items.push({ k, y, h: 190, side: r() < .5 ? -1 : 1, per: 4.4, ph: r() * 4.4, reach: 2 * HW * .62 }); ideal *= .92; return 340; }
      if (k === 'crab') { const sp = .75 + .012 * n, ph = r() * 6; items.push({ k: 'saw', art: 'crab', y, A: HW - 45, r: 26, sp, ph }, { k: 'saw', art: 'crab', y: y + 150, A: HW - 45, r: 26, sp: -sp, ph: ph + 1.6 }); ideal *= .92; return 360; }
      if (k === 'fork') { const s = r() < .5 ? -1 : 1, c = Math.round(5 + r() * 5 + n * .6), lane = s * 146; items.push({ k, y, y1: y + 520, hw: 66 });
        for (let i = 0; i < 8; i++) items.push({ k: 'coin', x: -lane, y: y + 70 + i * 52, v: 1 });
        items.push({ k: 'spring', x: lane, y: y + 90, y1: y + 300, hw: 74 }, { k: 'spike', x: lane, y: y + 215, w: 128, h: 100, per: 2.4, ph: r() * 2.4 }, { k: 'neut', x: lane, y: y + 410, n: c, r: 16 + Math.sqrt(c) * 6 });
        ideal = Math.min(this.countMax, ideal + c); return 680; }
      if (k === 'ice') { items.push({ k, y, y1: y + 520 }); const a = rr(-HW + 60, -20), b = rr(20, HW - 60); for (const [x, d] of r() < .5 ? [[a, 0], [b, 260]] : [[b, 0], [a, 260]]) items.push({ k: 'log', art: 'ball', x, y: y + 520 + d, y0: y + 520 + d, w: 84, hp: 5 + n, hp0: 5 + n, v: 150, on: 0 });
        for (let i = 0; i < 4; i++) items.push({ k: 'coin', x: rr(-HW + 50, HW - 50), y: y + 80 + i * 110, v: 1 }); ideal *= .95; return 700; }
      const rows = n < 9 ? 1 : 2, d = r() < .5 ? 1 : -1; for (let i = 0; i < rows; i++) for (let j = -1; j <= 1; j++) items.push({ k: 'vent', x: j * 142, y: y + i * 210, r: 50, per: 3.3, ph: (d * j + 1) * 1.1 + i * 1.65 }); ideal *= .92; return 230 + rows * 170;
    };
    const haz = () => {
      if (own && hazN++ % 2 === 0) return special(own[(hazN >> 1) % own.length]);   // every other hazard is the world's own
      let k = pick(kinds); if (k === lastHaz && kinds.length > 1) k = pick(kinds); lastHaz = k;
      if (k === 'spin') { const len = Math.min(112, 70 + n * 2 + r() * 25), x = (r() < .5 ? -1 : 1) * Math.max(len - 20, rr(0, 70)); items.push({ k, x, y: y + len, len, w: (r() < .5 ? -1 : 1) * Math.min(2.6, 1.2 + .05 * n + r() * .4), ph: r() * 6, art: n >= 3 && r() < .5 ? 'hammer' : 'beam' }); ideal *= .93; return 260 + 2 * len; }
      if (k === 'spike') { const w = rr(120, 165), x = (r() < .5 ? -1 : 1) * (HW - w / 2 - rr(0, 30)); items.push({ k, x, y, w, h: 110, per: 2.4, ph: r() * 2.4 }); if (n >= 3 && r() < .5) items.push({ k, x: -Math.sign(x) * (HW - 55), y: y + 170, w: 110, h: 100, per: 2.4, ph: r() * 2.4 }); ideal *= .92; return 330; }
      if (k === 'saw') { items.push({ k, y, A: HW - 50, r: 34, sp: (r() < .5 ? -1 : 1) * (1 + .02 * n), ph: r() * 6 }); ideal *= .88; return 240; }
      if (k === 'axe') { items.push({ k, y, A: HW - 105, r: 34, sp: 1.6 + .02 * n, ph: r() * 6 }); ideal *= .86; return 240; }
      if (k === 'log') { const x = r() < .5 ? -HW / 2 : HW / 2; items.push({ k, x, y: y + 300, y0: y + 300, w: HW - 10, hp: 4 + n, hp0: 4 + n, v: 170, on: 0 }); ideal *= .96; return 380; }
      if (k === 'bridge') { const len = rr(380, 560), bx = rr(-60, 60), hw = Math.max(55, 95 - n * 1.5); items.push({ k, y, y1: y + len, x: bx, hw }); if (ideal > 40) ideal *= .9; return len + 140; }
      // crumble: 5 columns x 4 rows; one cracked tile a row (more rows on later levels), never on the safe column of the row
      const rows = n < 10 ? 4 : 5, cols = 5, cw = 2 * HW / cols, rh = 92, bad = []; let safe = Math.floor(r() * cols);
      for (let i = 0; i < rows; i++) { const s2 = Math.max(0, Math.min(cols - 1, safe + (r() < .5 ? -1 : 1))); const keep = new Set([safe, s2]);
        const opts = [...Array(cols).keys()].filter(c => !keep.has(c)); for (let j = 0; j < 1 && opts.length; j++) bad.push([i, opts.splice(Math.floor(r() * opts.length), 1)[0]]); safe = s2; }
      items.push({ k: 'crumble', y, y1: y + rows * rh, cw, rh, cols, bad }); ideal *= .92; return rows * rh + 160;
    };
    const plan = n === 1 ? ['gate', 'neut', 'coins', 'haz', 'gate', 'barrels', 'neut', 'haz'] : [];
    const cp = [Math.round(L / 3), Math.round(2 * L / 3)];
    while (y < L - 700) {
      if (cp.length && y > cp[0]) { items.push({ k: 'cp', y }); cp.shift(); y += 140; continue; }
      let t = plan[beat];
      if (!t) t = beat % 3 === 0 ? 'gate' : pick(['haz', 'haz', 'neut', 'coins', 'barrels'].concat(n >= 2 && beat > 3 ? ['foe', 'foe'] : n === 1 && beat > 10 ? ['foe'] : []));
      y += ({ gate, neut, coins, barrels, foe, haz })[t]() + 160; beat++;
    }
    items.sort((a, b) => a.y - b.y);
    const def = Math.max(5, Math.min(Math.round(this.countMax * .8), Math.ceil(ideal * this.castleK(n))));
    return { n, w, L, items, def, ideal: Math.round(ideal) };
  },
  create(n, v, seed = 1, w) {
    v = this.state(v); const lvl = this.level(n, w), u = id => this.ups.find(x => x.id === id).fx(v.up[id] || 0);
    const g = { n, lvl, L: lvl.L, def: lvl.def, y: 0, cx: 0, tx: 0, t: 0, count: u('crowd'), bodies: [], shield: u('shield'), shieldMax: u('shield'),
      atk: u('attack'), dmg: u('power'), range: u('range'), rate: u('rate'), coinMul: u('coin'), fireT: .5, bolts: [], coins: 0, started: false,
      over: false, won: false, clash: null, acc: 0, w: lvl.w, vx: 0, seed: seed >>> 0 || 1, recruited: 0, lost: 0, kills: 0, gates: 0 };
    this.sync(g, 0, 0); return g;
  },
  rand(g) { g.seed = (Math.imul(g.seed ^ (g.seed >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return (g.seed >>> 8) / 16777216; },
  crowdR(g) { return Math.min(this.HW, .55 * this.spacing * Math.sqrt(g.bodies.length) + 6); },
  // bodies = min(count, bodyMax); new bodies appear around (sx, sy) relative to the crowd centre
  sync(g, sx = 0, sy = -10, out) {
    const want = Math.min(g.count, this.bodyMax);
    while (g.bodies.length > want) { const b = g.bodies.splice(Math.floor(this.rand(g) * g.bodies.length), 1)[0]; if (out) out.push({ e: 'pop', x: g.cx + b.rx, y: g.y + b.ry }); }
    while (g.bodies.length < want) { const a = this.rand(g) * 6.283, d = this.rand(g) * 22; g.bodies.push({ rx: sx + Math.cos(a) * d, ry: sy + Math.sin(a) * d, ph: this.rand(g) * 4, safe: 0 }); }
  },
  // one member dies (hazard, fall, barrel, clash); the shield takes hazard deaths first
  hurt(g, i, kind, out) {
    const b = g.bodies[i], x = g.cx + b.rx, y = g.y + b.ry;
    if (b.safe > 0) return false;
    if (g.shield > 0 && kind !== 'barrel' && kind !== 'clash') { g.shield--; b.safe = .6; b.rx *= .6; out.push({ e: 'block', x, y }); return false; }
    // a body stands for count / bodies members (more than one in a crowd above bodyMax), so losses stay true to what is seen
    g.wAcc = (g.wAcc || 0) + g.count / g.bodies.length; const loss = Math.max(1, Math.floor(g.wAcc)); g.wAcc = Math.max(0, g.wAcc - loss);
    g.count = Math.max(0, g.count - loss); g.lost += loss; out.push({ e: kind === 'fall' ? 'fall' : kind === 'wash' ? 'wash' : 'pop', x, y, burn: kind === 'burn' });
    g.bodies.splice(i, 1); if (!g.bodies.length) g.count = 0;
    return true;
  },
  segDist(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Swarm.hyp(px - ax - t * dx, py - ay - t * dy); },
  sawX(it, t) { return it.A * Math.sin(t * it.sp + it.ph); },
  spikeUp(it, t) { const p = ((t + it.ph) % it.per + it.per) % it.per; return p < it.per * .45; },
  spikeWarn(it, t) { const p = ((t + it.ph) % it.per + it.per) % it.per; return p > it.per - .5; },
  // how far a wave reaches now (0 = away, 1 = full): foam first, then it runs in, stays, and draws back
  waveIn(it, t) { const p = (((t + it.ph) % it.per) + it.per) % it.per / it.per; return p < .14 ? p / .14 * .12 : p < .4 ? .12 + .88 * Math.sin((p - .14) / .26 * Math.PI / 2) : p < .54 ? 1 : p < .84 ? Math.cos((p - .54) / .3 * Math.PI / 2) : 0; },
  waveHit(it, x, y, t) { const q = Math.abs(y - it.y) / (it.h / 2); if (q >= 1) return false; const d = it.side < 0 ? x + this.HW : this.HW - x; return d < this.waveIn(it, t) * it.reach * Math.sqrt(1 - q * q) - 14; },
  ventPh(it, t) { return ((t + it.ph) % it.per + it.per) % it.per; },
  ventOn(it, t) { return this.ventPh(it, t) < 1.1; },
  ventWarn(it, t) { return this.ventPh(it, t) > it.per - .7; },
  tileState(it, row, gy) { const ty = it.y + row * it.rh; return gy < ty - 330 ? 0 : gy < ty - 210 ? 1 : 2; },  // 0 whole, 1 shaking, 2 fallen (cracked tiles only)
  gateDiv(it, t) { return it.mv ? it.mv * Math.sin(t * it.sp + it.ph) : 0; },
  // which side of a gate pair the x is on ('a' left, 'b' right)
  gateSide(it, x, t) { return x < this.gateDiv(it, t) ? 'a' : 'b'; },
  // shootable things ahead inside the range, nearest first; bolts already on their way (`pend`) are counted so a volley spreads out
  aimAll(g) {
    const out = []; if (!(g.range > 0)) return out;   // range 0 = no shooting (tests)
    for (const it of g.lvl.items) {
      if (it.y < g.y - 20) continue; if (it.y > g.y + g.range) break;
      if ((it.k === 'barrel' || it.k === 'log') && it.hp > 0 && Math.abs(it.x - g.cx) < (it.k === 'log' ? it.w / 2 + this.aimSide : this.aimSide)) out.push(it);
      else if (it.k === 'foe' && it.n > 0 && Math.abs(it.x - g.cx) < this.aimSide + 40) out.push(it);
    }
    return out;
  },
  aim(g) { return this.aimAll(g)[0] || null; },
  aimY(tg) { return tg.k === 'barrel' ? 22 : tg.k === 'foe' ? 16 : 0; },   // bolts meet the picture's middle, not its feet
  alive(tg) { return tg && (tg.k === 'foe' ? tg.n > 0 : tg.hp > 0); },
  // One step of dt seconds (call with dt <= 1/30). Returns events [{e, x, y, ...}].
  step(g, dt) {
    const out = []; if (g.over || !g.started) return out;
    g.t += dt; const HW = this.HW, items = g.lvl.items;
    const clash = g.clash && g.clash.n > 0 ? g.clash : (g.clash = null);
    const prevY = g.y; g.y += this.speed * dt * (clash ? this.clashSlow : 1);
    g.tx = Math.max(-HW + 10, Math.min(HW - 10, g.tx));
    let ice = null, fork = null; for (const it of items) { if (it.y > g.y + 60) break; if (it.k === 'ice' && g.y > it.y && g.y < it.y1) ice = it; else if (it.k === 'fork' && g.y > it.y - 50 && g.y < it.y1 + 20) fork = it; }
    if (fork) { const s = fork.go || (fork.go = g.cx < 0 ? -1 : 1), m = fork.hw + 22; g.tx = s < 0 ? Math.min(-m, g.tx) : Math.max(m, g.tx); }   // the tree: whoever has chosen a way stays on it
    let dx; if (ice) { g.vx += ((g.tx - g.cx) * 9 - g.vx * 2.2) * dt; dx = Math.max(-HW + 10 - g.cx, Math.min(HW - 10 - g.cx, g.vx * dt)); }   // ice: they slide on and swing over
    else { dx = (g.tx - g.cx) * Math.min(1, this.steerRate * dt); g.vx = dx / dt; } g.cx += dx;
    const B = g.bodies, sp = this.spacing, cr = this.crowdR(g);
    for (const b of B) { b.rx -= dx * this.lag; b.ph += dt * 9; if (b.safe > 0) b.safe -= dt; }
    // formation: spring to the centre (looser front to back) + no overlap (spatial grid)
    let bridge = null; for (const it of items) { if ((it.k === 'bridge' || it.k === 'jelly') && g.y > it.y - 140 && g.y < it.y1 + 40 && Math.abs(g.cx - it.x) < it.hw + 40) { bridge = it; break; } if (it.y > g.y + 200) break; }
    for (const b of B) { b.rx -= b.rx * this.spring * dt; b.ry -= b.ry * this.spring * .75 * dt;
      if (bridge) { const wx = g.cx + b.rx - bridge.x; if (Math.abs(wx) > bridge.hw * .55) b.rx -= (wx - Math.sign(wx) * bridge.hw * .55) * 4 * dt; }
      if (fork) { const wx = g.cx + b.rx, wy = g.y + b.ry, m = fork.hw + 10; if (wy > fork.y - 40 && wy < fork.y1 + 10) { const s = wy < fork.y + 10 ? (wx < 0 ? -1 : 1) : fork.go, e = wx * s; if (e < m) b.rx += s * Math.min(m - e, 420 * dt); else if (e > HW - 4) b.rx -= s * (e - HW + 4); } }
      if (b.air && g.y + b.ry >= b.air[1]) b.air = null; }
    // skylings step off cracked tiles that start to shake (they flow around the holes); the ones still on a tile when it falls are lost
    const holes = [];
    for (const it of items) { if (it.y > g.y + cr + 120) break; if (it.k !== 'crumble' || it.y1 < g.y - cr - 20) continue;
      for (const [rw, c] of it.bad) if (this.tileState(it, rw, g.y)) holes.push([-HW + c * it.cw, -HW + (c + 1) * it.cw, it.y + rw * it.rh - 60, it.y + (rw + 1) * it.rh + 6]); }
    if (holes.length) for (const b of B) { const wx = g.cx + b.rx, wy = g.y + b.ry;
      for (const [x0, x1, y0, y1] of holes) if (wy > y0 && wy < y1 && wx > x0 - 3 && wx < x1 + 3) { let e = wx - x0 < x1 - wx ? x0 - 6 : x1 + 6; if (Math.abs(e) > HW - 8) e = e < 0 ? x1 + 6 : x0 - 6; b.rx += Math.sign(e - wx) * Math.min(Math.abs(e - wx), 320 * dt); } }
    // no overlap: a fixed bucket grid (typed arrays, reused) around the crowd centre
    const G = 64, hG = 32, head = this._head || (this._head = new Int32Array(G * G)), next = this._next && this._next.length >= B.length ? this._next : (this._next = new Int32Array(this.bodyMax + 64));
    head.fill(-1); const cOf = v => { const c = Math.floor(v / sp) + hG; return c < 0 ? 0 : c >= G ? G - 1 : c; };
    for (let i = 0; i < B.length; i++) { const c = cOf(B[i].rx) * G + cOf(B[i].ry); next[i] = head[c]; head[c] = i; }
    for (let i = 0; i < B.length; i++) { const b = B[i], cx = cOf(b.rx), cy = cOf(b.ry);
      for (let ox = cx > 0 ? -1 : 0; ox <= (cx < G - 1 ? 1 : 0); ox++) for (let oy = cy > 0 ? -1 : 0; oy <= (cy < G - 1 ? 1 : 0); oy++) {
        for (let j = head[(cx + ox) * G + cy + oy]; j >= 0; j = next[j]) { if (j <= i) continue; const c = B[j]; let ddx = c.rx - b.rx, ddy = c.ry - b.ry; const d2 = ddx * ddx + ddy * ddy;
          if (d2 >= sp * sp) continue; let d = Math.sqrt(d2); if (d < .01) { ddx = this.rand(g) - .5; ddy = this.rand(g) - .5; d = Math.sqrt(ddx * ddx + ddy * ddy) || 1; }
          const o = (sp - d) / d * .5; b.rx -= ddx * o; b.ry -= ddy * o; c.rx += ddx * o; c.ry += ddy * o; } } }
    // things around the crowd
    const lo = g.y - cr - 60, hi = g.y + cr + 420;
    for (const it of items) {
      if (it.y > hi && it.k !== 'log') break;
      if ((it.y1 || it.y) < lo - 200 && it.k !== 'log') continue;
      if (it.k === 'gate' && !it.done && g.y >= it.y) {
        it.done = this.gateSide(it, g.cx, g.t); const gt = it[it.done], before = g.count; g.count = this.gateApply(g.count, gt); g.gates++;
        out.push({ e: 'gate', x: g.cx, y: it.y, text: this.gateText(gt), good: this.gateGood(gt), d: g.count - before, it });
        this.sync(g, 0, -cr * .6, out);
      } else if (it.k === 'neut' && !it.done && Swarm.hyp(it.x - g.cx, it.y - g.y) < cr + it.r) {
        it.done = 1; g.count = Math.min(this.countMax, g.count + it.n); g.recruited += it.n; out.push({ e: 'recruit', x: it.x, y: it.y, n: it.n, r: it.r }); this.sync(g, it.x - g.cx, it.y - g.y);
      } else if (it.k === 'coin' && !it.done && Math.abs(it.x - g.cx) < cr + 12 && Math.abs(it.y - g.y) < cr) {
        it.done = 1; g.coins += it.v; out.push({ e: 'coin', x: it.x, y: it.y });
      } else if (it.k === 'cp' && !it.done && g.y >= it.y) {
        it.done = 1; g.shield = Math.max(g.shield, g.shieldMax); out.push({ e: 'cp', x: g.cx, y: it.y });
      } else if (it.k === 'foe' && it.n > 0) {
        if (g.y > it.y - 460) it.y -= 55 * dt;
        if (!g.clash && Swarm.hyp(it.x - g.cx, it.y - g.y) < cr + it.r + 6) { g.clash = it; out.push({ e: 'clashStart', x: it.x, y: it.y }); }
      } else if (it.k === 'log' && it.hp > 0) {
        if (!it.on && g.y > it.y0 - 650) it.on = 1;
        if (it.on) it.y -= it.v * dt;
      }
    }
    // clash: one for one, attack makes each of ours worth more
    if (g.clash) { const f = g.clash; f.x += (g.cx - f.x) * Math.min(1, 2 * dt); f.y += (g.y + cr * .5 - f.y) * Math.min(1, 1.5 * dt);
      g.acc += Math.max(10, Math.min(90, (g.count + f.n) * this.clashRate)) * dt;
      while (g.acc >= 1 && f.n > 0 && g.count > 0) { g.acc--; let bi = 0, bd = 1e9; B.forEach((b, i) => { const d = Swarm.hyp(g.cx + b.rx - f.x, g.y + b.ry - f.y); if (d < bd) { bd = d; bi = i; } });
        const w = g.count / Math.max(1, B.length); g.count--; g.lost++; if (B.length && (g.count < B.length || this.rand(g) < 1 / w)) { const b = B[bi]; out.push({ e: 'pop', x: g.cx + b.rx, y: g.y + b.ry }); B.splice(bi, 1); } f.hp -= g.atk; g.kills += Math.min(f.n, Math.ceil(g.atk)); f.n = Math.max(0, Math.ceil(f.hp - 1e-9)); out.push({ e: 'clash', x: (f.x + g.cx) / 2, y: f.y - f.r * .4 }); }
      if (f.n <= 0) { out.push({ e: 'foeDown', x: f.x, y: f.y }); g.clash = null; g.acc = 0; } }
    // hazards on each member
    const act = items.filter(it => (it.k === 'spin' || it.k === 'saw' || it.k === 'axe' || it.k === 'spike' || it.k === 'barrel' || it.k === 'log' || it.k === 'bridge' || it.k === 'crumble' || it.k === 'jelly' || it.k === 'spring' || it.k === 'wave' || it.k === 'vent') && (it.y1 || it.y) > lo - 150 && it.y < hi && !(it.hp !== undefined && it.hp <= 0));
    for (let i = B.length - 1; i >= 0; i--) {
      const b = B[i]; if (!b || b.safe > 0 || b.air) continue; const x = g.cx + b.rx, y = g.y + b.ry; let kind = '';
      for (const it of act) {
        if (it.k === 'spin') { if (Math.abs(y - it.y) > it.len + 12 || Math.abs(x - it.x) > it.len + 12) continue; const a = it.ph + it.w * g.t, c = Math.cos(a) * it.len, s = Math.sin(a) * it.len;
          if (this.segDist(x, y, it.x - c, it.y - s, it.x + c, it.y + s) < 11 + this.R) { kind = 'hit'; break; } }
        else if (it.k === 'saw' || it.k === 'axe') { if (Math.abs(y - it.y) < it.r + this.R && Math.abs(x - this.sawX(it, g.t)) < it.r + this.R) { kind = 'hit'; break; } }
        else if (it.k === 'spike') { if (this.spikeUp(it, g.t) && Math.abs(x - it.x) < it.w / 2 && Math.abs(y - it.y) < it.h / 2) { kind = 'hit'; break; } }
        else if (it.k === 'barrel') { if (Swarm.hyp(x - it.x, y - it.y) < it.r + this.R) { kind = 'barrel'; it.hp--; if (it.hp <= 0) { g.coins += this.coinBarrel; out.push({ e: 'barrel', x: it.x, y: it.y, coins: this.coinBarrel }); } break; } }
        else if (it.k === 'jelly' || it.k === 'spring') { const pad = it.k === 'jelly'; if (y > it.y - (pad ? 46 : 26) && y < it.y + (pad ? 2 : 26) && Math.abs(x - it.x) < it.hw + 6) { b.air = [y, it.y1 + 14, pad ? 92 : 80]; if (!it.sq || g.t - it.sq > .25) { it.sq = g.t; out.push({ e: 'boing', x: it.x, y: it.y, k: it.k }); } break; } if (pad && y > it.y && y < it.y1) { kind = 'fall'; break; } }
        else if (it.k === 'wave') { if (this.waveHit(it, x, y, g.t)) { kind = 'wash'; break; } }
        else if (it.k === 'vent') { if (this.ventOn(it, g.t) && Swarm.hyp(x - it.x, y - it.y) < it.r) { kind = 'burn'; break; } }
        else if (it.art === 'ball') { if (it.on && Swarm.hyp(x - it.x, y - it.y) < 40) { kind = 'hit'; break; } }
        else if (it.k === 'log') { if (it.on && Math.abs(y - it.y) < 20 && Math.abs(x - it.x) < it.w / 2) { kind = 'hit'; break; } }
        else if (it.k === 'bridge') { if (y > it.y && y < it.y1 && Math.abs(x - it.x) > it.hw) { kind = 'fall'; break; } }
        else if (it.k === 'crumble') { if (y < it.y || y > it.y1) continue; const row = Math.floor((y - it.y) / it.rh), col = Math.floor((x + HW) / it.cw);
          if (it.bad.some(([rw, c]) => rw === row && c === col) && this.tileState(it, row, g.y) === 2) { kind = 'fall'; break; } }
      }
      if (!kind && Math.abs(x) > HW + 4 && !(bridge && y > bridge.y && y < bridge.y1)) kind = 'fall';
      if (kind) this.hurt(g, i, kind, out);
    }
    // a big crowd refills its drawn bodies at the front once nothing dangerous is near
    if (!act.length && !g.clash && B.length < Math.min(g.count, this.bodyMax)) for (let k = 0; k < 3 && B.length < Math.min(g.count, this.bodyMax); k++) B.push({ rx: (this.rand(g) - .5) * cr, ry: cr * .7 + this.rand(g) * 10, ph: this.rand(g) * 4, safe: .2 });
    // shooting: the front skylings fire a volley; each bolt picks the nearest target that is not already covered by bolts in flight
    g.fireT -= dt;
    if (g.fireT <= 0) { const tgs = this.aimAll(g); if (tgs.length) { g.fireT = g.rate; const vol = Math.min(this.volMax, 3 + Math.floor(g.count / 20));
      const front = B.length ? B.map((b, i) => i).sort((p, q) => B[q].ry - B[p].ry).slice(0, vol) : [];
      for (let k = 0; k < vol; k++) { let tg = tgs.find(t => (t.pend || 0) < t.hp) || tgs[0]; tg.pend = (tg.pend || 0) + g.dmg;
        const fb = B[front[k % Math.max(1, front.length)]], x = fb ? g.cx + fb.rx : g.cx + (k - (vol - 1) / 2) * 16, y = fb ? g.y + fb.ry + 14 : g.y + cr * .6;
        g.bolts.push({ x, y, ox: x - g.cx, vx: 0, vy: 1, tg, life: 1.6, d: .001 + k * .04 }); } } else g.fireT = .05; }
    for (const bo of g.bolts) { if (bo.d > 0) { bo.d -= dt; bo.x = g.cx + bo.ox; bo.y += this.speed * dt; if (bo.d <= 0) out.push({ e: 'shoot', x: bo.x, y: bo.y }); else continue; } bo.life -= dt; let tg = bo.tg;
      if (!this.alive(tg)) { tg = bo.tg = this.aimAll(g).find(t => this.alive(t)) || null; }
      if (!tg) { bo.x += bo.vx * this.shotSpeed * dt; bo.y += bo.vy * this.shotSpeed * dt; bo.life -= dt * 2; continue; }
      const tx = tg.x, ty = tg.y + this.aimY(tg), d = Swarm.hyp(tx - bo.x, ty - bo.y), st = this.shotSpeed * dt;
      if (d <= st + 12) { bo.life = 0; tg.pend = Math.max(0, (tg.pend || 0) - g.dmg); out.push({ e: 'hitBolt', x: tx, y: ty, k: tg.k, dmg: g.dmg, it: tg });
        if (tg.k === 'foe') { tg.hp -= g.dmg; tg.hitT = g.t; const was = tg.n; tg.n = Math.max(0, Math.ceil(tg.hp - 1e-9)); g.kills += was - tg.n; if (was > tg.n) out.push({ e: 'foeHit', x: tx, y: ty, n: was - tg.n }); if (tg.n <= 0) { out.push({ e: 'foeDown', x: tx, y: ty }); if (g.clash === tg) g.clash = null; } }
        else { tg.hp -= g.dmg; tg.hitT = g.t; if (tg.hp <= 0) { const c = tg.k === 'log' ? this.coinLog : this.coinBarrel; g.coins += c; out.push({ e: tg.k === 'log' ? 'logDown' : 'barrel', x: tg.x, y: tg.y, coins: c, shot: 1 }); } } }
      else { bo.vx = (tx - bo.x) / d; bo.vy = (ty - bo.y) / d; bo.x += bo.vx * st; bo.y += bo.vy * st; } }
    g.bolts = g.bolts.filter(b => b.life > 0);
    if (g.count <= 0) { g.count = 0; g.bodies.length = 0; g.over = true; g.won = false; out.push({ e: 'out' }); }
    else if (g.y >= g.L) { g.y = g.L; g.over = true; g.res = this.finish(g); g.won = g.res.won; out.push({ e: 'castle' }); }
    return out;
  },
  // the castle: march in, one for one with the defenders; stars by the margin; the bonus staircase multiplies the coins
  finish(g) {
    const left = g.count - g.def, won = left > 0, stepN = Math.max(1, Math.ceil(g.def * .08)), steps = won ? Math.min(10, Math.floor(left / stepN)) : 0, mult = this.mults[steps];
    const stars = !won ? 0 : left >= g.def * .6 ? 3 : left >= g.def * .25 ? 2 : 1;
    const base = won ? (8 + g.n * 2 + left * .1) * mult : 0, coins = Math.round((g.coins + base) * g.coinMul);
    return { won, left: Math.max(0, left), steps, mult, stars, coins, points: won ? Math.round(left * (10 + g.n) * mult) : 0 };
  },
  failCoins(g) { return Math.round((g.coins + Math.floor(Math.min(1, g.y / g.L) * (10 + 2 * g.n))) * g.coinMul); },   // a lost run still pays for the way it came
  // a simple pilot (tests and balance): the better gate, around hazards, through lost skylings and coins
  bot(g) {
    const HW = this.HW, cr = this.crowdR(g), t = g.t; let gateT = null;
    for (const it of g.lvl.items) { if (it.y < g.y - 10) continue; if (it.y > g.y + 650) break; if (it.k === 'gate' && !it.done) { gateT = it; break; } }
    const side = gateT ? (this.gateApply(g.count, gateT.a) >= this.gateApply(g.count, gateT.b) ? 'a' : 'b') : null;
    const xs = [], ss = [];
    for (let x = -HW + Math.min(cr * .5, 60); x <= HW - Math.min(cr * .5, 60); x += 12) {
      let s = Math.abs(x - g.cx) * .004;
      if (gateT) { const tt = Math.max(0, (gateT.y - g.y) / this.speed), d = this.gateDiv(gateT, t + tt), mid = side === 'a' ? (-HW + d) / 2 : (HW + d) / 2; if (gateT.y - g.y < 420) s += Math.abs(x - mid) * .06; }
      for (const it of g.lvl.items) {
        if ((it.y1 || it.y) < g.y - cr) continue; if (it.y > g.y + 430 && it.k !== 'log') break;
        const tt = Math.max(0, (it.y - g.y) / this.speed);
        if (it.k === 'spin' && Math.abs(x - it.x) < it.len + cr * .75 + 12) s += 10;
        else if ((it.k === 'saw' || it.k === 'axe') && it.y > g.y - cr && Math.abs(x - this.sawX(it, t + tt)) < cr * .7 + 46) s += 4;
        else if (it.k === 'spike' && Math.abs(x - it.x) < it.w / 2 + cr * .6) s += 6;
        else if (it.k === 'log' && it.hp > 0 && it.y < g.y + 600 && it.y > g.y - 30 && Math.abs(x - it.x) < it.w / 2 + cr * .5) s += 8;
        else if (it.k === 'barrel' && it.hp > 0 && Math.abs(x - it.x) < it.r + cr * .7) s += 3 + it.hp / 8;
        else if (it.k === 'bridge' && g.y > it.y - 260 && Math.abs(x - it.x) > Math.max(4, it.hw - cr * .4)) s += 20 + Math.abs(x - it.x) * .05;
        else if (it.k === 'crumble' && it.y1 > g.y - 40) { for (const [rw, c] of it.bad) { const ty = it.y + rw * it.rh; if (ty + it.rh > g.y - cr && ty < g.y + 380 && Math.abs(x - (-HW + (c + .5) * it.cw)) < it.cw / 2 + cr * .55) s += 6; } }
        else if (it.k === 'jelly' && g.y > it.y - 300 && g.y < it.y1 && Math.abs(x - it.x) > Math.max(4, it.hw - cr * .4)) s += 20 + Math.abs(x - it.x) * .05;
        else if (it.k === 'wave' && it.y > g.y - 130) { for (const q of [-.35, 0, .35]) if (this.waveHit(it, x + it.side * cr * .7, it.y, t + tt + q)) s += 5; }
        else if (it.k === 'vent' && it.y > g.y - 60 && Math.abs(x - it.x) < it.r + cr * .6) { for (const q of [-.3, 0, .3]) if (this.ventOn(it, t + tt + q)) s += 4; }
        else if (it.k === 'neut' && !it.done && Math.abs(x - it.x) < it.r + cr * .5) s -= 3;
        else if (it.k === 'coin' && !it.done && Math.abs(x - it.x) < cr + 10) s -= .5;
        else if (it.k === 'foe' && it.n > 0 && Math.abs(x - it.x) < it.r + cr) s += it.n / g.atk > g.count * .6 ? 6 : -1;
      }
      xs.push(x); ss.push(s);
    }
    // the way there counts too: crossing a hole or a spinning beam on the way costs almost as much as standing in it
    let best = g.cx, bestS = 1e9;
    xs.forEach((x, i) => { let w = 0; xs.forEach((x2, j) => { if ((x2 - g.cx) * (x2 - x) <= 0 && j !== i) w = Math.max(w, ss[j]); }); const c = ss[i] + .7 * w; if (c < bestS) { bestS = c; best = x; } });
    return best;
  },
  // plays a whole level with the pilot; returns the end state (tests)
  play(n, v, seed = 7, dt = 1 / 40, w) { const g = this.create(n, v, seed, w); g.started = true; let k = 0; while (!g.over && k < 200 / dt) { if (k % 2 === 0) g.tx = this.bot(g); this.step(g, dt); k++; } return g; }
};
if (typeof module !== 'undefined') module.exports = { Swarm };

// SWARM_UI
let swG = null, swRaf = 0, swLast = 0, swFx = [], swPtr = null, swTab = 'worlds', swEnd = null, swHintAt = 0;
const SW_VIEW = 560;            // world units across the screen
const SW_CROWD_Y = .74;         // the crowd's place down the screen
const SW_BODY = 42;             // a skyling drawn this tall (world units)
const SW_PATH = { garden: 500, sweet: 536, sea: 540, night: 536, frost: 532, ember: 512 };   // how wide each road picture is laid (world units; 440 are playable, the rest is its rim)
// planks of the narrow bridge and the broken edge of a road, per world: [side beam, plank, plank, post, rope, earth]
const SW_WOOD = { garden: ['#8a5a34', '#c48a55', '#b67b48', '#6a4024', '#e8d2a8', '#9a7556'], sweet: ['#a8683a', '#edc07a', '#e2ad62', '#d8607c', '#fff3e0', '#c98a56'], sea: ['#7a5c40', '#d2b48c', '#c4a47a', '#5c4630', '#f0e2c4', '#a88a64'],
  night: ['#4a3828', '#94704c', '#866342', '#3a2a1c', '#e8c878', '#4c4a44'], frost: ['#6a6a80', '#b9a894', '#aa9884', '#8fb4d8', '#ffffff', '#9fb6d2'], ember: ['#3c2a26', '#8a5c48', '#7a4e3c', '#c8863c', '#e8b468', '#4a3834'] };
const SW_MARCH = 2.1, SW_CAPTURE = 1.4, SW_STAIRS = 1.6;   // castle march, capture, bonus staircase (seconds)
const SW_ART = ['swarm-run', 'swarm-foes', 'swarm-hazards', 'swarm-hats', 'swarm-icons', 'swarm-props'];
function swWorldId(w) { return Swarm.worlds[w] ? Swarm.worlds[w].id : 'garden'; }
function swWorldArt(w, what) { const id = swWorldId(w); return id === 'garden' ? 'swarm-' + (what === 'won' ? 'castle-won' : what) : 'swarm-' + id + '-' + what; }   // what: path | sky | castle | won
function swWorldList(w) { return ['path', 'sky', 'castle', 'won'].map(x => swWorldArt(w, x)).concat(swWorldId(w) === 'night' ? ['swarm-tree'] : swWorldId(w) === 'sea' ? ['swarm-wave'] : []); }
// which world to run in: the journey (the level's own world) or the one she has chosen in the lobby (kept on this device)
function swChoice(v) { let c = -1; try { c = parseInt(localStorage.getItem('wow-sw-world') ?? '-1', 10); } catch (e) { } return Swarm.worlds[c] && Swarm.worldOpen(v, c) ? c : -1; }
function swWorldNow(v, n) { const c = swChoice(v); return c < 0 ? Swarm.worldOf(n) : c; }
function swWorldPick(i) { const v = swarmState(); if (i >= 0 && !Swarm.worldOpen(v, i)) { toast(`${Swarm.worlds[i].name} opens at level ${Swarm.worldLv(i)}`); return; } try { localStorage.setItem('wow-sw-world', String(i)); } catch (e) { } showSwarm(); }
function swarmState() { const v = Swarm.state(S.swarm); S.swarm = v; return v; }
function swArt(id) { const i = typeof artBitmap === 'function' ? artBitmap(id) : null; return i && i.complete && i.naturalWidth ? i : null; }
function swWhenReady(ids, cb) { let left = 0; ids.forEach(id => { const i = artBitmap(id); if (i && !(i.complete && i.naturalWidth)) { left++; i.addEventListener('load', () => { if (--left === 0) cb(); }, { once: true }); } }); return left === 0; }
function swIcon(n, cls = '') { return `<i class="sw2-ic ${cls}" style="--sx:${n % 4};--sy:${n >> 2};--sw2-ic:url('${artPath('swarm-icons')}')" aria-hidden="true"></i>`; }
const SW_CACHE = new Map();
// bounding boxes of the pieces of an atlas (alpha > 40), so a picture can be drawn without its empty margin
function swBoxes(id, cols, rows) {
  const k = 'box:' + id; if (SW_CACHE.has(k)) return SW_CACHE.get(k); const im = swArt(id); if (!im) return null;
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const cw = c.width / cols, ch = c.height / rows, out = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const d = x.getImageData(q * cw, r * ch, cw, ch).data; let x0 = cw, y0 = ch, x1 = 0, y1 = 0;
    for (let yy = 0; yy < ch; yy += 2) for (let xx = 0; xx < cw; xx += 2) if (d[(yy * cw + xx) * 4 + 3] > 40) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    out.push({ x: q * cw + x0, y: r * ch + y0, w: Math.max(1, x1 - x0 + 2), h: Math.max(1, y1 - y0 + 2), cw, ch, top: y0 }); }
  SW_CACHE.set(k, out); return out;
}
function swOutline(cv, col, w) {   // a light rim so the dark gloomlings read on the stones
  const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; const x = o.getContext('2d');
  for (let a = 0; a < 8; a++) x.drawImage(cv, Math.cos(a * .785) * w, Math.sin(a * .785) * w); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, o.width, o.height);
  x.globalCompositeOperation = 'source-over'; x.drawImage(cv, 0, 0); const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(o, 0, 0);
}
function swTint(cv, t) {   // recolour the blue body only: the cloud belly, the white wings and the gold tuft keep their colours
  if (!t) return; const x = cv.getContext('2d'), im = x.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dd = mx - mn;
    if (dd < .1 || mx !== b) continue; const s = dd / (1 - Math.abs(2 * l - 1) || 1); let h = 60 * (((r - g) / dd) + 4); if (h < 170 || h > 255) continue;
    const ns = Math.min(1, s * t[1]), nl = Math.min(.97, l * t[2]), C = (1 - Math.abs(2 * nl - 1)) * ns, H = t[0] / 60, X = C * (1 - Math.abs(H % 2 - 1)), m = nl - C / 2;
    const [a, bb, c] = H < 1 ? [C, X, 0] : H < 2 ? [X, C, 0] : H < 3 ? [0, C, X] : H < 4 ? [0, X, C] : H < 5 ? [X, 0, C] : [C, 0, X];
    d[i] = (a + m) * 255; d[i + 1] = (bb + m) * 255; d[i + 2] = (c + m) * 255; }
  x.putImageData(im, 0, 0);
}
// sprite frames at px pixels square: 'run' 8 frames of our skylings in a costume (0-3 run from behind, 4-7 front), 'foe' 4 march frames, 'neut' 4 lost skylings
function swFrames(kind, cos, px) {
  px = Math.max(8, Math.round(px)); const key = kind + ':' + cos + ':' + px; if (SW_CACHE.has(key)) return SW_CACHE.get(key);
  const im = swArt(kind === 'run' ? 'swarm-run' : 'swarm-foes'); if (!im) return null; const cell = im.naturalWidth / 4, out = [];
  const c = Swarm.costumes.find(x => x.id === cos) || Swarm.costumes[0], hats = c.hat >= 0 && kind === 'run' ? swArt('swarm-hats') : null, hb = hats ? swBoxes('swarm-hats', 4, 2) : null, rb = kind === 'run' ? swBoxes('swarm-run', 4, 2) : null;
  if (c.hat >= 0 && kind === 'run' && (!hats || !hb || !rb)) return null;
  const idx = kind === 'run' ? [0, 1, 2, 3, 4, 5, 6, 7] : kind === 'foe' ? [0, 1, 2, 3] : [4, 5, 6, 7];
  for (const i of idx) { const cv = document.createElement('canvas'); cv.width = cv.height = px; const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(im, (i % 4) * cell, (i >> 2) * cell, cell, cell, 0, 0, px, px);
    if (kind === 'run') swTint(cv, c.tint);
    if (kind === 'foe') swOutline(cv, 'rgba(255,236,246,.95)', Math.max(1.5, px / 40));
    if (hb) { const h = hb[c.hat], f = px / cell, top = (rb[i].y - (i >> 2) * cell) * f, w = px * (c.hat === 7 ? .5 : .56), hh = w * h.h / h.w;
      const y = c.hat === 7 ? top + px * .28 : top + px * (c.hat === 4 ? .17 : .1) - hh * .62; x.drawImage(hats, h.x, h.y, h.w, h.h, px / 2 - w / 2, y, w, hh); }
    out.push(cv); }
  SW_CACHE.set(key, out); return out;
}
function swCostumeUrl(cos, frame = 4, px = 140) { const k = 'url:' + cos + ':' + frame + ':' + px; if (SW_CACHE.has(k)) return SW_CACHE.get(k); const f = swFrames('run', cos, px); if (!f) return ''; const u = f[frame].toDataURL('image/png'); SW_CACHE.set(k, u); return u; }
function swarmLobby(tab) { if (tab) swTab = tab; if (screen === 'swarm') showSwarm(); else go('swarm'); }
function showSwarm() {
  swarmStop(); const v = swarmState(), n = v.lv + 1, W = swWorldNow(v, n), lvl = Swarm.level(n, W), left = typeof runsLeft === 'function' ? runsLeft('swarm') : 2;
  const ready = swWhenReady(['swarm-run', 'swarm-hats', 'swarm-icons'], () => { if (screen === 'swarm' && !swG) showSwarm(); });
  const cos = Swarm.costumes.find(c => c.id === v.wear), can = Swarm.ups.some(u => Swarm.upCost(u.id, v.up[u.id]) <= v.coins);
  const crowd = ready ? [5, 4, 6, 4, 7].map((f, i) => `<img class="sw2-mini m${i}" src="${swCostumeUrl(v.wear, f)}" alt="">`).join('') : '';
  const tabs = [['worlds', 'Worlds'], ['how', 'Rules'], ['up', 'Upgrades'], ['cos', 'Costumes']].map(([id, t]) => `<button class="sw2-tab${swTab === id ? ' on' : ''}" onclick="swarmLobby('${id}')">${denPlain}${t}${id === 'up' && can ? '<i class="sw2-dot"></i>' : ''}</button>`).join('');
  $('#main').innerHTML = `<section class="sw2-room sw2-lobby" style="--sw2-bg:url('${artPath(swWorldArt(W, 'sky'))}')">
    <button class="sw2-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <span class="sw2-wallet">${swIcon(7)}<b>${fmt(v.coins)}</b></span>
    <div class="sw2-card"><div class="sw2-coverbox"><img class="sw2-cover" src="${artPath('swarm-cover')}" alt=""></div>
      <h1>Skyling Rush</h1>
      <p class="sw2-where">${Swarm.worlds[W].name}</p>
      <div class="sw2-next"><span class="sw2-lvl">Level <b>${n}</b></span><span class="sw2-castle"><img src="${artPath(swWorldArt(W, 'castle'))}" alt="">Castle holds <b>${fmt(lvl.def)}</b></span></div>
      <div class="sw2-crowd">${crowd}</div>
      <button class="sw2-gold sw2-play" onclick="swarmStart()">${denPlain}${left ? 'Play level ' + n : 'Practice level ' + n}</button>
      <p class="sw2-stats"><span>Best level <b>${v.lv}</b></span><span>Rewarded runs <b>${left}/${typeof RUN_DAILY === 'number' ? RUN_DAILY : 2}</b></span><span>${cos.name}</span></p></div>
    <div class="sw2-tabs">${tabs}</div>
    <div class="sw2-panel">${swTab === 'worlds' ? swWorldPanel(v, n) : swTab === 'up' ? swUpPanel(v) : swTab === 'cos' ? swCosPanel(v, ready) : swHowPanel(ready)}</div>
  </section>`;
}
function swWorldPanel(v, n) {
  const c = swChoice(v), own = Swarm.worldOf(n), pic = i => `<i class="sw2-wpic" style="--wx:${i % 3};--wy:${i / 3 | 0};--sw2-cards:url('${artPath('swarm-cards')}')"></i>`;
  return `<div class="sw2-worlds"><button class="sw2-w road${c < 0 ? ' on' : ''}" onclick="swWorldPick(-1)">${denPlain}<b>Journey</b><small>A new world every ${Swarm.worldEvery} levels · now ${Swarm.worlds[own].name}</small></button>${Swarm.worlds.map((w, i) => { const open = Swarm.worldOpen(v, i);
    return `<button class="sw2-w${c === i ? ' on' : ''}${open ? '' : ' shut'}" onclick="swWorldPick(${i})">${denPlain}${pic(i)}<b>${w.name}</b>${open ? '' : `<em>${wico('lock')}Level ${Swarm.worldLv(i)}</em>`}</button>`; }).join('')}</div>`;
}
function swHowPanel(ready) {
  const run = ready ? swCostumeUrl(swarmState().wear, 0) : '';
  return `<ol class="sw2-how">
    <li><span class="sw2-pic">${run ? `<img src="${run}" alt="">` : ''}<em>👆</em></span><b>Drag to steer</b><small>Your skylings run on their own. Slide one finger left and right.</small></li>
    <li><span class="sw2-pic"><i class="sw2-gate g">×2</i><i class="sw2-gate r">−5</i></span><b>Grow the crowd</b><small>Pick the blue gates and run through lost skylings. Dodge traps; your crowd shoots barrels.</small></li>
    <li><span class="sw2-pic"><img src="${artPath('swarm-castle')}" alt=""></span><b>Take the castle</b><small>Arrive with more skylings than its defenders. Coins buy upgrades and costumes.</small></li></ol>`;
}
function swUpPanel(v) {
  return `<div class="sw2-ups">${Swarm.ups.map(u => { const lv = v.up[u.id] || 0, max = lv >= Swarm.upMax, c = Swarm.upCost(u.id, lv), ok = c <= v.coins;
    return `<div class="sw2-up">${swIcon(u.icon, 'big')}<div class="sw2-upt"><b>${u.name}</b><small>Lv ${lv}/${Swarm.upMax} · ${u.txt(u.fx(lv))}${max ? '' : ` → <em>${u.txt(u.fx(lv + 1))}</em>`}</small></div>
      <button class="sw2-buy${ok && !max ? '' : ' off'}" onclick="swUpBuy('${u.id}')"${max ? ' disabled' : ''}>${denPlain}${max ? 'Max' : swIcon(7) + fmt(c)}</button></div>`; }).join('')}</div>`;
}
function swCosPanel(v, ready) {
  return `<div class="sw2-cos">${Swarm.costumes.map(c => { const own = v.own.includes(c.id), wear = v.wear === c.id, ok = v.coins >= c.cost;
    return `<button class="sw2-cosb${wear ? ' wear' : ''}${!own && !ok ? ' off' : ''}" onclick="swCos('${c.id}')">${denPlain}<span class="sw2-cpic">${ready ? `<img src="${swCostumeUrl(c.id, 4)}" alt="">` : ''}</span><b>${c.name}</b><small>${wear ? 'Wearing' : own ? 'Wear' : swIcon(7) + fmt(c.cost)}</small></button>`; }).join('')}</div>`;
}
function swUpBuy(id) { const v = swarmState(), u = Swarm.ups.find(x => x.id === id); if (!Swarm.buyUp(v, id)) { toast(Swarm.upCost(id, v.up[id]) === Infinity ? u.name + ' is at the top level' : 'Not enough coins: play a run to earn more'); return; } save(); showSwarm(); }
function swCos(id) { const v = swarmState(), c = Swarm.costumes.find(x => x.id === id); if (v.own.includes(id)) { v.wear = id; save(); showSwarm(); return; } if (!Swarm.buyCos(v, id)) { toast('Not enough coins for ' + c.name); return; } save(); showSwarm(); }
function swarmStart(n) {
  if (typeof resultClose === 'function') resultClose(); swarmStop();
  const v = swarmState(); n = n || v.lv + 1; const W = swWorldNow(v, n); swG = Swarm.create(n, v, (Date.now() ^ 0x2c1b3c6d) >>> 0, W); swFx = []; swEnd = null; swCheer = null; swCnt = { v: -1, t: -9, up: true }; swShake = 0; swPtr = null; swLast = performance.now(); screenChangedAt = Date.now();
  SW_ART.concat(swWorldList(W)).forEach(id => artBitmap(id));
  $('#main').innerHTML = `<section class="sw2-room sw2-play" id="swRoom">
    <canvas id="swCanvas"></canvas>
    <div class="sw2-top"><button class="sw2-back" data-back onclick="swarmPause()" aria-label="Pause">‹</button>
      <div class="sw2-prog"><b>Level ${n}</b><i><s id="swBar"></s></i><img src="${artPath(swWorldArt(W, 'castle'))}" alt=""></div>
      <span class="sw2-wallet sw2-run">${swIcon(7)}<b id="swCoins">0</b></span>
      <button class="sw2-pause" onclick="swarmPause()" aria-label="Pause">${denPlain}<i></i><i></i></button></div>
    <p class="sw2-hint" id="swHint">Hold and drag to steer</p>
  </section>`;
  const room = $('#swRoom');
  room.addEventListener('pointerdown', swDown); room.addEventListener('pointermove', swMove); room.addEventListener('pointerup', swUp); room.addEventListener('pointercancel', swUp);
  document.addEventListener('keydown', swKey); document.addEventListener('keyup', swKey);
  cancelAnimationFrame(swRaf); swRaf = requestAnimationFrame(swFrame);
}
function swK() { const cv = $('#swCanvas'); return cv ? cv.clientWidth / SW_VIEW : 1; }
function swDown(e) { if (!swG || e.target.closest('button')) return; e.preventDefault(); if (!swG.started && !swG.over) { swG.started = true; } swPtr = { id: e.pointerId, x0: e.clientX, t0: swG.tx }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} }
function swMove(e) { if (!swG || !swPtr || e.pointerId !== swPtr.id) return; swG.tx = Math.max(-Swarm.HW + 10, Math.min(Swarm.HW - 10, swPtr.t0 + (e.clientX - swPtr.x0) / swK() * 1.15)); }
function swUp(e) { if (swPtr && e.pointerId === swPtr.id) swPtr = null; }
function swKey(e) { if (!swG) { document.removeEventListener('keydown', swKey); document.removeEventListener('keyup', swKey); return; } const k = e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowRight' ? 1 : 0; if (!k) return; e.preventDefault(); if (e.type === 'keydown') { swG.started = true; swG.key = k; } else if (swG.key === k) swG.key = 0; }
function swarmStop() { cancelAnimationFrame(swRaf); swRaf = 0; swG = null; swPtr = null; document.removeEventListener('keydown', swKey); document.removeEventListener('keyup', swKey); }
function swarmPause() {
  if (!swG || swG.over) { swarmStop(); go('swarm'); return; } const g = swG; g.paused = true;
  popup(`<div class="sw2-pop"><h2>Paused</h2><p>Level ${g.n} · ${fmt(g.count)} skylings</p><div class="sw2-acts"><button class="sw2-gold" onclick="$('#modal').close();swG&&(swG.paused=false)">${denPlain}Resume</button><button class="sw2-lilac" onclick="$('#modal').close();swarmStart(${g.n})">${denPlain}Restart</button><button class="sw2-lilac" onclick="$('#modal').close();swarmStop();go('swarm')">${denPlain}Lobby</button></div></div>`);
  $('#modal')?.classList?.add('sw2-mpop'); $('#modal')?.addEventListener('close', () => { if (swG === g) g.paused = false; }, { once: true });
}
// UI clock (stops while paused), a gate cheer, the count pill's pop, dust, per-body ids, a short shake
let swClk = 0, swCheer = null, swCnt = { v: -1, t: -9, up: true }, swDustT = 0, swBid = 0, swShake = 0, swWalletAt = null;
function swHash(n) { n = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); n ^= n >>> 13; n = Math.imul(n, 0xc2b2ae35); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
function swFrame(now) {
  const cv = $('#swCanvas'), g = swG; if (!cv || !g || screen !== 'swarm') { swarmStop(); return; }
  let dt = Math.min(.05, (now - swLast) / 1000); swLast = now;
  if (document.hidden || g.paused || $('#modal')?.open) dt = 0;
  if (g.key) g.tx = Math.max(-Swarm.HW + 10, Math.min(Swarm.HW - 10, g.tx + g.key * 420 * dt));
  if (dt && !g.over) { let left = dt; while (left > 1e-4) { const s = Math.min(1 / 50, left); left -= s; for (const e of Swarm.step(g, s)) swEvent(g, e); if (g.over) break; } }
  if (dt) { swClk += dt; swShake = Math.max(0, swShake - dt); for (const f of swFx) f.t += dt; swFx = swFx.filter(f => f.t < (f.life || .6) + (f.d || 0)); swDustTick(g, dt); }
  if (g.over && !swEnd) swEndStart(g, now);
  if (swEnd && dt) swEnd.t += dt;
  swDraw(cv, g, now / 1000);
  if (now - swHintAt > 250) { swHintAt = now; swHud(g); }
  if (swEnd && swEnd.t >= swEnd.dur && !swEnd.shown) { swEnd.shown = true; swResult(g); }
  swRaf = requestAnimationFrame(swFrame);
}
function swDustTick(g, dt) {   // little dust puffs kicked up behind the running crowd
  if (!g.started || g.over || !g.bodies.length) return; swDustT -= dt; if (swDustT > 0) return; swDustT = g.clash ? .12 : .05;
  const B = g.bodies, b = B[Math.floor(Math.random() * B.length)]; if (b.ry > 6) return;
  swFx.push({ k: 'dust', x: g.cx + b.rx + (Math.random() - .5) * 10, y: g.y + b.ry - 6, t: 0, life: .6, s: .7 + Math.random() * .7 });
  if (swFx.length > 420) swFx.splice(0, swFx.length - 420);
}
function swNudge(g, x, y) { for (const b of g.bodies) if (Math.abs(g.cx + b.rx - x) < 44 && Math.abs(g.y + b.ry - y) < 44) b.wob = swClk; }
function swDebris(e, piece) {   // a broken barrel or log: pieces of its own picture fly up and out, bounce down and fade
  const n = piece === 6 ? 9 : 8;
  for (let j = 0; j < n; j++) { const a = j / n * 6.283 + Math.random() * .6, sp = 80 + Math.random() * 130;
    swFx.push({ k: 'shard', x: e.x + (Math.random() - .5) * (piece === 5 ? 120 : 20), y: e.y + (piece === 6 ? 20 : 0), t: 0, life: .9, piece, cell: j % 9, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .75, vz: 230 + Math.random() * 180, rot: Math.random() * 6, vr: (Math.random() - .5) * 16 }); }
}
function swCoinFly(x, y, n) { for (let j = 0; j < Math.min(5, n); j++) swFx.push({ k: 'coinfly', x: x + (Math.random() - .5) * 26, y: y + 20 + Math.random() * 16, t: 0, life: .75, d: j * .07 }); }
function swDmg(e) {   // one number a target: quick hits add up and the number pops again
  const old = swFx.find(f => f.k === 'dmg' && f.it === e.it && f.t < .32);
  if (old) { old.v += e.dmg; old.t = Math.min(old.t, .06); old.pop = swClk; return; }
  swFx.push({ k: 'dmg', x: e.x + (Math.random() < .5 ? -1 : 1) * (26 + Math.random() * 14), y: e.y + 44, t: 0, life: .75, v: e.dmg, it: e.it, pop: swClk });
}
function swEvent(g, e) {
  const fx = (k, o) => swFx.push(Object.assign({ k, x: e.x, y: e.y, t: 0 }, o)), R = Math.random;
  if (e.e === 'pop') { fx('pop', { life: .5, c: '#9fd6ff' }); swNudge(g, e.x, e.y); }
  else if (e.e === 'fall') fx('fall', { life: .75 });
  else if (e.e === 'wash') { fx('poof', { life: .7, c: [225, 246, 255], small: 1 }); swNudge(g, e.x, e.y); }
  else if (e.e === 'boing') { fx('ring', { life: .5, c: e.k === 'jelly' ? '#ff9ab0' : '#ffd0a0', r: 60 }); if (typeof wowSfx === 'function') wowSfx('flap'); }
  else if (e.e === 'block') { fx('ring', { life: .45, c: '#8fd8ff' }); swNudge(g, e.x, e.y); }
  else if (e.e === 'gate') { fx('word', { life: 1.1, text: e.text, c: e.good ? '#ffffff' : '#ffd0d6', big: 1, y: e.y + 40, x: e.x }); if (e.it) e.it.flash = swClk; swCheer = { t: swClk, good: e.good };
    fx('burst', { life: .7, c: e.good ? '#bfe6ff' : '#ffc2cc', y: e.y + 10 }); }
  else if (e.e === 'recruit') { fx('spark', { life: .7, c: '#fff3b0' }); fx('ring', { life: .5, c: '#fff3b0', r: e.r }); fx('word', { life: .9, text: '+' + e.n, c: '#fff6c0', y: e.y + 30 }); }
  else if (e.e === 'coin') { fx('word', { life: .6, text: '+1', c: '#ffe27a', small: 1 }); swCoinFly(e.x, e.y - 20, 1); }
  else if (e.e === 'barrel' || e.e === 'logDown') { swDebris(e, e.e === 'barrel' ? 6 : 5); fx('poof', { life: .55, c: [214, 190, 150], small: 1 }); fx('word', { life: .9, text: '+' + e.coins, c: '#ffe27a', y: e.y + 40 }); swCoinFly(e.x, e.y, e.coins); if (e.shot) swShake = Math.max(swShake, .12); }
  else if (e.e === 'clash') { if (R() < .5) fx('clash', { life: .35 }); if (R() < .35) fx('poof', { life: .5, small: 1, x: e.x + (R() - .5) * 40, y: e.y + 10 + R() * 20 }); }
  else if (e.e === 'foeHit') { fx('poof', { life: .5, small: 1 }); if (R() < .7) fx('tumble', { life: .75, vx: (R() - .5) * 220, vz: 200 + R() * 120, rot: (R() - .5) * 14 }); }
  else if (e.e === 'foeDown') { fx('poof', { life: .85 }); fx('spark', { life: .7, c: '#efd2ff' }); swShake = Math.max(swShake, .1); }
  else if (e.e === 'hitBolt') { fx('impact', { life: .3, c: e.k === 'foe' ? [255, 196, 238] : [255, 236, 170] }); if (e.it) swDmg(e); }
  else if (e.e === 'shoot') fx('muzzle', { life: .14, rx: e.x - g.cx, ry: e.y - g.y });
  else if (e.e === 'cp') { fx('word', { life: 1.4, text: g.shieldMax ? 'Checkpoint · shield full' : 'Checkpoint', c: '#dff6ff', y: e.y + 60 }); fx('burst', { life: .8, c: '#fff2b8', y: e.y }); }
}
function swEndStart(g, now) {
  const v = swarmState(), won = g.won, res = won ? g.res : null, coins = won ? res.coins : Swarm.failCoins(g), paid = typeof runTake === 'function' ? runTake('swarm') : false;
  v.coins = Math.min(1e12, v.coins + coins); v.runs++; if (won) v.lv = Math.max(v.lv, g.n);
  const prize = won ? { gold: Math.min(2500, 300 + 60 * g.n), xp: Math.min(220, 25 + 5 * g.n), pearls: 20 + 10 * res.stars } : { gold: Math.round(Math.min(800, 50 + 10 * g.n) * Math.min(1, g.y / g.L)), xp: Math.min(60, 8 + g.n), pearls: 0 };
  let got = null; if (paid) got = gain(prize.gold, prize.pearls, prize.xp); else save();
  if (typeof trailTick === 'function') trailTick('swarm');
  const atCastle = g.y >= g.L;
  swEnd = { t: 0, won, res, coins, paid, got, atCastle, n0: g.count, dur: atCastle ? SW_MARCH + (won ? SW_CAPTURE + (res.steps ? SW_STAIRS : 0) : .9) : 1.4, fw: [] };
}
function swHud(g) {
  const b = $('#swBar'); if (b) b.style.width = Math.min(100, g.y / g.L * 100).toFixed(1) + '%';
  const c = $('#swCoins'); if (c && c.textContent !== fmt(g.coins)) { c.textContent = fmt(g.coins); const w = c.parentNode; w.classList.remove('bump'); void w.offsetWidth; w.classList.add('bump'); }
  const h = $('#swHint'); if (h) { const t = swHintText(g); if (h.textContent !== t) h.textContent = t; h.hidden = !t; h.style.opacity = t && swHintCovers(g, h) ? '0' : ''; }
}
// the hint steps aside while a gate, hazard or crowd on the road passes under it
function swHintCovers(g, h) {
  const cv = $('#swCanvas'); if (!cv) return false; const cb = cv.getBoundingClientRect(), hb = h.getBoundingClientRect(); if (!cb.width) return false;
  const k = cb.width / SW_VIEW, cy = Math.min(g.y, g.L), sy = y => cb.top + cb.height * SW_CROWD_Y - (y - cy) * k, t0 = hb.top - 8, t1 = hb.bottom + 8;
  for (const it of g.lvl.items) { if (it.k === 'coin' || it.done || (it.y1 && it.y1 - it.y > 200)) continue; /* long stretches (tiles, bridges) keep their hint */ const far = sy((it.y1 || it.y) + 90), near = sy(it.y - 30); if (near < t0) break; if (far < t1 && near > t0) return true; }
  return false;
}
function swHintText(g) {
  if (swEnd) return '';
  if (!g.started) return g.n === 1 ? 'Hold and drag left and right to steer' : 'Drag to start';
  if (g.L - g.y < 700) return `Capture the castle: you need more than ${fmt(g.def)}`;
  let it = null; for (const x of g.lvl.items) { if ((x.y1 || x.y) < g.y - 40 || x.done || x.k === 'coin' || x.k === 'cp' || x.k === 'spring' || (x.hp !== undefined && x.hp <= 0) || (x.k === 'foe' && x.n <= 0)) continue; if (x.y > g.y + 640) break; it = x; break; }
  if (!it) return '';
  if (it.k === 'gate') { const a = Swarm.gateApply(g.count, it.a), b = Swarm.gateApply(g.count, it.b); return `Pick the ${a >= b ? 'left' : 'right'} gate: ${fmt(Math.max(a, b))} skylings`; }
  return { neut: 'Run through the lost skylings: they join you', spin: 'Steer around the spinning beam', saw: it.art === 'crab' ? 'Crabs cross the road: let them pass' : 'Let the saw pass, then go', axe: 'Let the axe swing by, then go', spike: 'Spikes pop up: pass when they are down',
    barrel: 'Your skylings shoot barrels: or go around', log: it.art === 'ball' ? 'Snowballs roll down: shoot or dodge' : 'A log rolls in: shoot it or dodge', jelly: 'Jump on the jelly!', wave: 'A wave comes in: keep to the dry side', fork: 'Pick your way: coins or friends', ice: 'Slippery ice: steer gently', vent: 'Pass where no fire burns', bridge: 'Line up with the narrow bridge', crumble: 'Keep off the cracked tiles',
    foe: it.n / g.atk >= g.count ? 'Too many gloomlings: go around them' : 'Gloomlings fight one for one: you are bigger' }[it.k] || '';
}
function swDraw(cv, g, T) {
  const box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = box.width, H = box.height;
  const pw = Math.round(W * dpr), ph = Math.round(H * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.imageSmoothingQuality = 'high';
  if (swShake > 0) { const a = swShake * 26; c.translate((Math.random() - .5) * a, (Math.random() - .5) * a); }
  const k = W / SW_VIEW, cy = Math.min(g.y, g.L), sx = x => W / 2 + x * k, sy = y => H * SW_CROWD_Y - (y - cy) * k, top = cy + H * SW_CROWD_Y / k + 60, bot = cy - H * (1 - SW_CROWD_Y) / k - 60;
  const wl = $('#swCoins'); if (wl) { const r = wl.getBoundingClientRect(); swWalletAt = [r.left - box.left + r.width * .2, r.top - box.top + r.height / 2]; }
  // sky: a slower layer; the picture tiles top to bottom by itself (never mirrored)
  const wid = swWorldId(g.w), wood = SW_WOOD[wid], sky = swArt(swWorldArt(g.w, 'sky')); c.fillStyle = '#bfe2ff'; c.fillRect(-20, -20, W + 40, H + 40);
  const skyPaint = () => { if (!sky) { c.fillStyle = '#bfe2ff'; c.fillRect(0, 0, W, H); return; } const sw = W + 40, shh = sw * sky.naturalHeight / sky.naturalWidth, off = (cy * k * .35) % shh;
    for (let i = -1; i * shh - off < H + shh; i++) c.drawImage(sky, -20, H - (i + 1) * shh + off, sw, shh); };
  skyPaint();
  // the causeway, without the bridge gaps (the path picture tiles by itself: its stones stay lit from above)
  const path = swArt(swWorldArt(g.w, 'path')), items = g.lvl.items, bridges = items.filter(it => (it.k === 'bridge' || it.k === 'jelly') && it.y1 > bot && it.y < top);
  if (path) { const pwW = SW_PATH[wid], ptH = pwW * path.naturalHeight / path.naturalWidth; c.save(); c.beginPath(); c.rect(sx(-pwW / 2) - 2, sy(Math.min(top, g.L + 260)), pwW * k + 4, (Math.min(top, g.L + 260) - Math.max(bot, -400)) * k);
    for (const b of bridges) { c.rect(sx(pwW / 2) + 2, sy(b.y1), -pwW * k - 4, (b.y1 - b.y) * k); } c.clip('evenodd');
    for (let i = Math.floor(Math.max(bot, -400) / ptH); i * ptH < Math.min(top, g.L + 260); i++) c.drawImage(path, sx(-pwW / 2), sy((i + 1) * ptH), pwW * k, ptH * k + .5);
    c.restore();
    for (const b of bridges) { const x0 = sx(-pwW / 2), w = pwW * k, ye = sy(b.y1); const gr = c.createLinearGradient(0, ye, 0, ye + 18 * k); gr.addColorStop(0, wood[5]); gr.addColorStop(1, wood[5] + '00'); c.fillStyle = gr; c.fillRect(x0, ye, w, 18 * k);
      c.fillStyle = 'rgba(70,50,40,.35)'; c.fillRect(x0, sy(b.y) - 3, w, 3); } }
  const hz = swArt('swarm-hazards'), hb = hz ? swBoxes('swarm-hazards', 4, 2) : null;
  const piece = (n, x, y, w, h, rot = 0, a = 1) => { if (!hb) return; const b = hb[n]; c.save(); c.globalAlpha = a; c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(hz, b.x, b.y, b.w, b.h, -w / 2, -h / 2, w, h); c.restore(); };
  const pr = swArt('swarm-props'), pb = pr ? swBoxes('swarm-props', 4, 2) : null;   // jelly, crab, crab, mushroom, snowball, vent, flame, dragon
  const prop = (n, x, y, w, rot = 0, a = 1, sq = 1) => { if (!pb) return; const b = pb[n], h = w * b.h / b.w; c.save(); c.globalAlpha = a; c.translate(x, y); if (rot) c.rotate(rot); if (sq !== 1) c.scale(2 - sq, sq); c.drawImage(pr, b.x, b.y, b.w, b.h, -w / 2, -h / 2, w, h); c.restore(); };
  const squash = it => { const q = g.t - (it.sq || -9); return q < .5 ? 1 - Math.cos(q * 22) * .22 * (1 - q * 2) : 1; };
  const shadow = (x, y, rx, ry, a = .18) => { c.fillStyle = `rgba(50,40,80,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
  // floor layer
  for (const it of items) {
    if ((it.y1 || it.y) < bot - 150 || it.y > top + 150) continue;
    if (it.k === 'bridge') { const x0 = sx(it.x - it.hw - 8), x1 = sx(it.x + it.hw + 8), y0 = sy(it.y1 + 10), y1 = sy(it.y - 10);
      c.fillStyle = wood[0]; c.fillRect(x0, y0, x1 - x0, y1 - y0); for (let y = it.y - 10; y < it.y1 + 10; y += 22) { c.fillStyle = (Math.floor(y / 22) & 1) ? wood[1] : wood[2]; c.fillRect(x0 + 4, sy(y + 18), x1 - x0 - 8, 16 * k); }
      c.fillStyle = wood[3]; for (let y = it.y; y < it.y1 + 1; y += 90) { c.beginPath(); c.arc(x0, sy(y), 5 * k, 0, 7); c.arc(x1, sy(y), 5 * k, 0, 7); c.fill(); }
      c.strokeStyle = wood[4]; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0, y1); c.moveTo(x1, y0); c.lineTo(x1, y1); c.stroke(); }
    else if (it.k === 'crumble') { const rows = Math.round((it.y1 - it.y) / it.rh);
      c.strokeStyle = 'rgba(120,100,80,.35)'; c.lineWidth = 2; for (let r = 0; r < rows; r++) for (let q = 0; q < it.cols; q++) c.strokeRect(sx(-Swarm.HW + q * it.cw), sy(it.y + (r + 1) * it.rh), it.cw * k, it.rh * k);
      for (const [r, q] of it.bad) { const st = Swarm.tileState(it, r, g.y), x0 = -Swarm.HW + q * it.cw, y0 = it.y + r * it.rh, jit = st === 1 ? Math.sin(T * 60 + q) * 2 : 0;
        if (st < 2) { c.fillStyle = st ? 'rgba(160,120,90,.5)' : 'rgba(150,120,95,.32)'; c.fillRect(sx(x0) + jit, sy(y0 + it.rh), it.cw * k, it.rh * k); c.strokeStyle = '#5a3e2c'; c.lineWidth = 2.2; c.beginPath();
          c.moveTo(sx(x0 + it.cw * .2) + jit, sy(y0 + it.rh * .8)); c.lineTo(sx(x0 + it.cw * .45) + jit, sy(y0 + it.rh * .5)); c.lineTo(sx(x0 + it.cw * .35) + jit, sy(y0 + it.rh * .3)); c.lineTo(sx(x0 + it.cw * .7) + jit, sy(y0 + it.rh * .15));
          c.moveTo(sx(x0 + it.cw * .45) + jit, sy(y0 + it.rh * .5)); c.lineTo(sx(x0 + it.cw * .8) + jit, sy(y0 + it.rh * .6)); c.stroke(); }
        else { c.save(); c.beginPath(); c.rect(sx(x0), sy(y0 + it.rh), it.cw * k, it.rh * k); c.clip(); skyPaint(); c.fillStyle = 'rgba(70,110,170,.18)'; c.fillRect(sx(x0), sy(y0 + it.rh), it.cw * k, it.rh * k);
          const gr = c.createLinearGradient(0, sy(y0 + it.rh), 0, sy(y0 + it.rh) + 18); gr.addColorStop(0, 'rgba(60,40,30,.55)'); gr.addColorStop(1, 'rgba(60,40,30,0)'); c.fillStyle = gr; c.fillRect(sx(x0), sy(y0 + it.rh), it.cw * k, 18); c.restore();
          c.strokeStyle = '#7a5a40'; c.lineWidth = 2.5; c.setLineDash([7, 4]); c.strokeRect(sx(x0) + 1, sy(y0 + it.rh) + 1, it.cw * k - 2, it.rh * k - 2); c.setLineDash([]); } } }
    else if (it.k === 'jelly') { prop(0, sx(it.x), sy(it.y - 30), (2 * it.hw + 40) * k, 0, 1, squash(it)); }
    else if (it.k === 'ice') { const x0 = sx(-Swarm.HW + 26), w = (2 * Swarm.HW - 52) * k, y0 = sy(it.y1), h = (it.y1 - it.y) * k, gr = c.createLinearGradient(x0, y0, x0 + w, y0 + h); gr.addColorStop(0, 'rgba(150,205,240,.62)'); gr.addColorStop(.45, 'rgba(205,234,252,.55)'); gr.addColorStop(.55, 'rgba(240,250,255,.8)'); gr.addColorStop(.65, 'rgba(190,226,248,.55)'); gr.addColorStop(1, 'rgba(140,196,236,.62)');
      c.fillStyle = gr; c.beginPath(); c.roundRect(x0, y0, w, h, 46 * k); c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4 * k; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3 * k; c.lineCap = 'round'; c.beginPath(); for (let q = 0; q < 6; q++) { const xx = x0 + w * (.14 + .13 * q), yy = y0 + h * (.1 + ((q * 37) % 70) / 100); c.moveTo(xx, yy); c.lineTo(xx + 34 * k, yy - 30 * k); } c.stroke(); }
    else if (it.k === 'vent') { const on = Swarm.ventOn(it, g.t), warn = !on && Swarm.ventWarn(it, g.t); if (on || warn) { const rr = it.r * (on ? 1.7 : 1.25) * k, gr = c.createRadialGradient(sx(it.x), sy(it.y), 0, sx(it.x), sy(it.y), rr); gr.addColorStop(0, `rgba(255,190,80,${on ? .8 : .35 + .3 * Math.sin(T * 26)})`); gr.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = gr; c.beginPath(); c.arc(sx(it.x), sy(it.y), rr, 0, 7); c.fill(); }
      prop(5, sx(it.x) + (warn ? Math.sin(T * 70) * 2 * k : 0), sy(it.y), it.r * 2.1 * k); }
    else if (it.k === 'wave') { const wv = swArt('swarm-wave'), a = Swarm.waveIn(it, g.t); if (wv && a > .01) { const w = (it.reach + 90) * k, h = it.h * 1.22 * k; c.save(); c.translate(sx(it.side * (Swarm.HW + 66)), sy(it.y)); c.scale(-it.side, 1); c.globalAlpha = Math.min(1, a * 3) * .95; c.drawImage(wv, (66 + it.reach * a) * k - w, -h / 2, w, h); c.restore(); } }
    else if (it.k === 'spike') { const up = Swarm.spikeUp(it, g.t), warn = !up && Swarm.spikeWarn(it, g.t);
      piece(2, sx(it.x), sy(it.y), it.w * k, it.h * k); if (up) piece(3, sx(it.x), sy(it.y), it.w * k, it.h * k); else if (warn && Math.floor(T * 10) % 2) piece(3, sx(it.x), sy(it.y), it.w * k, it.h * k, 0, .35); }
    else if (it.art === 'crab') { }
    else if (it.k === 'saw' || it.k === 'axe') { c.fillStyle = 'rgba(90,70,60,.28)'; const r = 12 * k; c.beginPath(); c.roundRect(sx(-it.A - it.r), sy(it.y) - r / 2, (2 * it.A + 2 * it.r) * k, r, r / 2); c.fill(); }
    else if (it.k === 'cp') { const a = it.done ? .35 : 1; c.save(); c.globalAlpha = a; const gr = c.createLinearGradient(sx(-Swarm.HW), 0, sx(Swarm.HW), 0); gr.addColorStop(0, 'rgba(255,240,170,0)'); gr.addColorStop(.5, 'rgba(255,240,170,.9)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = gr; c.fillRect(sx(-Swarm.HW), sy(it.y) - 4, 2 * Swarm.HW * k, 8); c.restore(); }
    else if (it.k === 'coin' && !it.done) { const ic = swArt('swarm-icons'); if (ic) { const s = 26 * k, sc = Math.abs(Math.cos(T * 4 + it.y * .01)), cw = ic.naturalWidth / 4, hov = Math.sin(T * 3 + it.y * .02) * 3 * k; shadow(sx(it.x), sy(it.y) + 8 * k, 9 * k * (.6 + .4 * sc), 3 * k, .14); c.drawImage(ic, 3 * cw, cw, cw, cw, sx(it.x) - s * sc / 2, sy(it.y) - s / 2 - hov, s * sc, s); } }
  }
  // finish line at the castle
  if (g.L - 40 < top && g.L - 40 > bot) { for (let q = 0; q < 22; q++) for (let r = 0; r < 2; r++) { c.fillStyle = (q + r) & 1 ? '#fff' : '#5a3a8a'; c.fillRect(sx(-Swarm.HW + q * 20), sy(g.L - 40 + (r + 1) * 10), 20 * k, 10 * k); } }
  // dust on the ground, under everything that stands
  for (const f of swFx) if (f.k === 'dust') { const q = f.t / f.life, r = (5 + q * 13) * f.s * k; c.fillStyle = `rgba(236,222,196,${.45 * (1 - q)})`; c.beginPath(); c.arc(sx(f.x), sy(f.y - q * 10), r, 0, 7); c.fill(); }
  // spinning beams, saws, axes, logs (low things over the floor)
  for (const it of items) {
    if (it.y < bot - 150 || it.y > top + 150) continue;
    if (it.k === 'spin') { const a = it.ph + it.w * g.t; c.save(); c.translate(sx(it.x), sy(it.y)); c.fillStyle = 'rgba(40,30,60,.18)'; c.beginPath(); c.arc(4, 6, it.len * k, 0, 7); c.fill(); c.restore();
      if (it.art === 'hammer') { for (const s of [0, Math.PI]) { const aa = -(a + s); piece(7, sx(it.x) + Math.cos(aa) * it.len * k * .5, sy(it.y) + Math.sin(aa) * it.len * k * .5, it.len * k * 1.05, it.len * k * .52, aa); } piece(0, sx(it.x), sy(it.y), 34 * k, 34 * k * .2, -a); c.fillStyle = '#d8a83e'; c.beginPath(); c.arc(sx(it.x), sy(it.y), 13 * k, 0, 7); c.fill(); }
      else piece(0, sx(it.x), sy(it.y), it.len * 2 * k, 34 * k, -a); }
    else if (it.art === 'crab') { const x = sx(Swarm.sawX(it, g.t)); shadow(x, sy(it.y) + 18 * k, 32 * k, 9 * k, .2); prop(1 + (Math.floor(T * 5 + it.ph) & 1), x, sy(it.y) - 6 * k - Math.abs(Math.sin(T * 8 + it.ph)) * 4 * k, 84 * k); }
    else if (it.k === 'saw') { const x = sx(Swarm.sawX(it, g.t)); shadow(x + 3 * k, sy(it.y) + 6 * k, it.r * 1.1 * k, it.r * .45 * k, .2); piece(1, x, sy(it.y), it.r * 2.5 * k, it.r * 2.5 * k, T * 9 * Math.sign(it.sp)); }
    else if (it.k === 'axe') { const x = Swarm.sawX(it, g.t); shadow(sx(x), sy(it.y) + 8 * k, it.r * 1.2 * k, it.r * .4 * k, .2); }
    else if (it.k === 'log' && it.hp > 0) { const hit = g.t - (it.hitT || -9) < .14, bob = it.on ? Math.abs(Math.sin(T * 14)) * 3 * k : 0, jx = hit ? Math.sin(T * 90) * 3 * k : 0;
      if (it.art === 'ball') { shadow(sx(it.x) + 6 * k, sy(it.y) + 34 * k, 40 * k, 14 * k, .22); prop(4, sx(it.x) + jx, sy(it.y) - bob, 96 * k * (hit ? 1.06 : 1), it.on ? -T * 3 : 0); swNum(c, it.hp, sx(it.x) + jx, sy(it.y) - bob, 20 * k, '#fff'); continue; }
      shadow(sx(it.x), sy(it.y) + 18 * k, it.w * .48 * k, 9 * k, .2); piece(5, sx(it.x) + jx, sy(it.y) - bob, it.w * k * (hit ? 1.03 : 1), 52 * k * (hit ? 1.06 : 1)); swNum(c, it.hp, sx(it.x) + jx, sy(it.y) - 2 - bob, 18 * k, '#fff'); }
  }
  // soft shadows under our skylings (one path, so it costs little)
  const B = g.bodies, mid = swEnd && swEnd.atCastle ? Math.min(1, swEnd.t / SW_MARCH) : 0, S2 = SW_BODY * k;
  if (B.length && !mid) { c.fillStyle = 'rgba(50,40,90,.13)'; c.beginPath(); for (const b of B) { const x = sx(g.cx + b.rx), y = sy(g.y + b.ry) - S2 * .04, w = 10 * k * (b.sz || 1); c.moveTo(x + w, y); c.ellipse(x, y, w, w * .38, 0, 0, 7); } c.fill(); }
  // standing things, farthest first: barrels, groups, gates, castle and our crowd
  const draw = [];
  for (const it of items) { if (it.y < bot - 80 || it.y > top + 220) continue; if ((it.k === 'barrel' && it.hp > 0) || it.k === 'spring' || it.k === 'vent' && Swarm.ventOn(it, g.t) || it.k === 'neut' && !it.done || it.k === 'foe' && it.n > 0 || it.k === 'gate') draw.push([it.y, 1, it]); }
  if (g.L + 140 < top + 900) draw.push([g.L + 150, 2, null]);
  const fr = swFrames('run', swarmState().wear, SW_BODY * k * dpr * 1.12);
  if (fr) for (let i = 0; i < B.length; i++) { const b = B[i]; let x = g.cx + b.rx, y = g.y + b.ry, a = 1;
    if (mid) { const p = Math.min(1, mid * 1.4 - (i / B.length) * .4); if (p > 0) { x += (0 - x) * p; y += (g.L + 70 - y) * p; a = p > .85 ? (1 - p) / .15 : 1; } }
    if (a > .02) draw.push([y, 0, b, x, a, i]); }
  draw.sort((p, q) => q[0] - p[0]);
  const foeF = swFrames('foe', '', SW_BODY * k * dpr * 1.1), neuF = swFrames('neut', '', SW_BODY * k * dpr * 1.1);
  for (const d of draw) {
    if (d[1] === 0) { swBody(c, g, d[2], d[5], sx(d[3]), sy(d[0]), d[4], S2, fr, T); continue; }
    if (d[1] === 2) { swCastle(c, g, sx, sy, k, T); continue; }
    const it = d[2];
    if (it.k === 'spring') { shadow(sx(it.x), sy(it.y) + 6 * k, 58 * k, 20 * k, .22); prop(3, sx(it.x), sy(it.y) - 26 * k, 128 * k, 0, 1, squash(it)); }
    else if (it.k === 'vent') { const p = Swarm.ventPh(it, g.t), a = Math.min(1, p * 8, (1.1 - p) * 6), h = 150 * k * (.8 + .2 * Math.sin(T * 17 + it.x)) * a; if (pb && h > 4) { const b = pb[6], w = 70 * k * (1 + .08 * Math.sin(T * 23)); c.save(); c.globalAlpha = Math.min(1, a * 1.4); c.drawImage(pr, b.x, b.y, b.w, b.h, sx(it.x) - w / 2, sy(it.y) + 6 * k - h, w, h); c.restore(); } }
    else if (it.k === 'barrel') { const hit = g.t - (it.hitT || -9) < .14, jx = hit ? Math.sin(T * 90) * 3 * k : 0, sc = hit ? 1.07 : 1;
      shadow(sx(it.x), sy(it.y) + 2 * k, 26 * k, 8 * k, .22); piece(6, sx(it.x) + jx, sy(it.y) - 22 * k * sc, 56 * k * (2 - sc), 62 * k * sc);
      if (hit) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35; piece(6, sx(it.x) + jx, sy(it.y) - 22 * k * sc, 56 * k * (2 - sc), 62 * k * sc); c.restore(); }
      swNum(c, it.hp, sx(it.x) + jx, sy(it.y) - 24 * k, 20 * k, '#fff'); }
    else if (it.k === 'neut' && neuF) { const m = Math.min(it.n, 14), near = it.y - g.y < 300; shadow(sx(it.x), sy(it.y) + 2 * k, it.r * k, it.r * .45 * k, .14);
      for (let i = m - 1; i >= 0; i--) { const a = i * 2.4, r = 9.5 * Math.sqrt(i), sz = .88 + .24 * swHash(i * 13 + 5), hop = near ? Math.abs(Math.sin(T * 7 + i * 1.7)) * 9 * k : Math.abs(Math.sin(T * 2 + i)) * 2 * k;
        const f = neuF[near ? (i % 2 ? 1 : 3) : (i + Math.floor(T * 1.2)) % 3 ? 0 : 2], S = S2 * sz; c.drawImage(f, sx(it.x + Math.cos(a) * r) - S / 2, sy(it.y + Math.sin(a) * r * .7) - S * .96 - hop, S, S); }
      swPill(c, '+' + it.n, sx(it.x), sy(it.y) - S2 * 1.15 - Math.sqrt(m) * 4 * k, '#fffbe8', '#4a6a2a', k); }
    else if (it.k === 'foe' && foeF) { const m = Math.min(it.n, 32), hit = g.t - (it.hitT || -9) < .12; shadow(sx(it.x), sy(it.y) + 4 * k, it.r * 1.05 * k, it.r * .5 * k, .2);
      for (let i = m - 1; i >= 0; i--) { const a = i * 2.4, r = 11 * Math.sqrt(i), sz = .86 + .28 * swHash(i * 31 + 7), fi = (Math.floor(T * 8 * (.85 + .3 * swHash(i))) + i) % 4, bob = Math.abs(Math.sin(T * 10 + i * 1.3)) * 2 * k, jx = hit && i < 6 ? Math.sin(T * 80 + i) * 2.5 * k : 0, S = S2 * sz;
        c.drawImage(foeF[fi], sx(it.x + Math.cos(a) * r) - S / 2 + jx, sy(it.y + Math.sin(a) * r * .7) - S * .96 - bob, S, S); }
      swPill(c, fmt(it.n), sx(it.x), sy(it.y) - S2 * 1.15 - Math.sqrt(m) * 5.5 * k, '#ffe8ee', '#8a2a4a', k); }
    else if (it.k === 'gate') swGate(c, g, it, sx, sy, k, T);
  }
  // the tree that divides the road stands over the crowd's edges
  for (const it of items) { if (it.k !== 'fork' || it.y1 < bot - 100 || it.y > top + 60) continue; const tr = swArt('swarm-tree'); if (!tr) continue; const h = (it.y1 - it.y + 20) * k, w = (2 * it.hw + 14) * k; c.fillStyle = 'rgba(20,20,40,.25)'; c.beginPath(); c.roundRect(sx(0) - w / 2 + 5 * k, sy(it.y1 + 10) + 8 * k, w, h, w / 2); c.fill(); c.drawImage(tr, sx(0) - w / 2, sy(it.y1 + 10), w, h); }
  // overhead: a swinging axe hangs from a beam across the causeway, its chain from the pivot to the handle (it swings over the crowd)
  for (const it of items) { if (it.k !== 'axe' || it.y < bot - 260 || it.y > top + 100) continue;
    const x = Swarm.sawX(it, g.t), px = sx(0), py = sy(it.y + 170), bx = sx(x), by = sy(it.y) - 22 * k, dx = px - bx, dy = py - by, rot = Math.atan2(dx, -dy), len = Math.hypot(dx, dy);
    c.save(); c.fillStyle = 'rgba(50,40,80,.16)'; c.fillRect(sx(-Swarm.HW - 6), py + 10 * k, (2 * Swarm.HW + 12) * k, 10 * k);
    const gr = c.createLinearGradient(0, py - 8 * k, 0, py + 8 * k); gr.addColorStop(0, '#c48a55'); gr.addColorStop(1, '#7a4a28'); c.fillStyle = gr; c.beginPath(); c.roundRect(sx(-Swarm.HW - 10), py - 8 * k, (2 * Swarm.HW + 20) * k, 16 * k, 6 * k); c.fill();
    c.fillStyle = '#d8a83e'; for (const q of [-Swarm.HW - 4, Swarm.HW + 4]) { c.beginPath(); c.arc(sx(q), py, 10 * k, 0, 7); c.fill(); }
    c.strokeStyle = '#8a8fa0'; c.lineWidth = 4 * k; c.setLineDash([6 * k, 3 * k]); c.beginPath(); c.moveTo(px, py); c.lineTo(bx + dx / len * it.r * 1.6 * k, by + dy / len * it.r * 1.6 * k); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#f0c860'; c.beginPath(); c.arc(px, py, 7 * k, 0, 7); c.fill(); c.restore();
    piece(4, bx, by, it.r * 3.1 * k, it.r * 3.6 * k, rot); }
  // bolts: a glowing streak with a bright head, homing in on the target
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const bo of g.bolts) { if (bo.d > 0) continue; const x = sx(bo.x), y = sy(bo.y), dx = bo.vx, dy = -bo.vy, L = 34 * k, tx = x - dx * L, ty = y - dy * L;
    const gr = c.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, 'rgba(255,190,90,0)'); gr.addColorStop(1, 'rgba(255,226,140,.9)'); c.strokeStyle = gr; c.lineWidth = 7 * k; c.beginPath(); c.moveTo(tx, ty); c.lineTo(x, y); c.stroke();
    c.strokeStyle = 'rgba(255,255,240,.95)'; c.lineWidth = 2.4 * k; c.beginPath(); c.moveTo(x - dx * L * .5, y - dy * L * .5); c.lineTo(x, y); c.stroke();
    const hg = c.createRadialGradient(x, y, 0, x, y, 11 * k); hg.addColorStop(0, 'rgba(255,255,255,1)'); hg.addColorStop(.35, 'rgba(255,230,150,.85)'); hg.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = hg; c.beginPath(); c.arc(x, y, 11 * k, 0, 7); c.fill(); }
  c.restore();
  // shield ring and the count bubble (it pops when the crowd grows)
  if (B.length && !swEnd) { const r = Swarm.crowdR(g), x = sx(g.cx), y = sy(g.y) - 10 * k;
    if (g.shield > 0) { c.save(); c.globalAlpha = .5; c.strokeStyle = '#9fe0ff'; c.lineWidth = 3; c.fillStyle = 'rgba(170,225,255,.12)'; c.beginPath(); c.ellipse(x, y, (r + 16) * k, (r + 12) * k * .8, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
    if (g.count !== swCnt.v) { swCnt = { v: g.count, t: swCnt.v < 0 ? -9 : swClk, up: g.count > swCnt.v }; }
    const age = swClk - swCnt.t, pop = age < .3 ? (swCnt.up ? .28 : .1) * (1 - age / .3) : 0;
    let maxY = -1e9; for (const b of B) maxY = Math.max(maxY, b.ry); const by = sy(g.y + maxY) - S2 * 1.2;
    swPill(c, fmt(g.count) + (g.shield > 0 ? '  🛡' + g.shield : ''), x, by, '#ffffff', age < .45 ? (swCnt.up ? '#1f7a3a' : '#b02a4a') : '#2a4a8a', k * (1 + pop), true); }
  swDrawFx(c, g, sx, sy, k, T, fr, hz, hb);
  if (swEnd) swDrawEnd(c, g, W, H, k, T, sx, sy);
}
// one skyling: its own size and stride, a running bob, a hop when it joins (squash on landing), a cheer at a good gate, a wobble when hit
function swBody(c, g, b, i, x, y, alpha, S2, fr, T) {
  if (b.sz === undefined) { const h = ++swBid; b.sz = .88 + .24 * swHash(h); b.sp = .82 + .36 * swHash(h * 7 + 3); b.hop = g.started && g.t > .25 ? swClk + swHash(h * 3) * .08 : -9; }
  const run = g.started && !g.over, k = S2 / SW_BODY, ph = b.ph * b.sp;
  let fi = run ? Math.floor(ph) % 4 : 0, lift = run ? Math.abs(Math.sin(ph * Math.PI / 2)) * 3.2 : Math.abs(Math.sin(T * 2.4 + i)) * 1.2, sqx = 1, sqy = 1, rot = 0;
  if (run) { const land = 1 - Math.abs(Math.sin(ph * Math.PI / 2)); sqx = 1 + land * .05; sqy = 1 - land * .05; }
  if (b.air) { const q = Math.max(0, Math.min(1, (g.y + b.ry - b.air[0]) / (b.air[1] - b.air[0]))); lift += Math.sin(q * Math.PI) * b.air[2]; rot += Math.sin(q * Math.PI * 2) * .35 * (i & 1 ? 1 : -1); fi = 1; }   // thrown by the jelly or a mushroom
  const ha = swClk - b.hop; if (ha >= 0 && ha < .56) { if (ha < .44) { const p = ha / .44; lift += Math.sin(p * Math.PI) * 30; sqy = 1 + Math.sin(p * Math.PI) * .08; sqx = 1 - Math.sin(p * Math.PI) * .05; } else { const q = 1 - (ha - .44) / .12; sqx = 1 + .2 * q; sqy = 1 - .18 * q; } }
  if (swCheer) { const ca = swClk - swCheer.t - (i % 11) * .03; if (ca > 0 && ca < .5) { const p = ca / .5; if (swCheer.good) { lift += Math.sin(p * Math.PI) * 15; rot += Math.sin(p * Math.PI * 2 + i) * .1; } else rot += Math.sin(ca * 34 + i) * .22 * (1 - p); } }
  const wa = swClk - (b.wob || -9); if (wa < .35) rot += Math.sin(wa * 42) * .32 * (1 - wa / .35);
  const S = S2 * b.sz; c.save(); c.globalAlpha = alpha * (b.safe > 0 && g.shield >= 0 && Math.floor(T * 20) % 2 ? .55 : 1);
  c.translate(x, y - lift * k); if (rot) c.rotate(rot); c.scale(sqx, sqy); c.drawImage(fr[fi], -S / 2, -S * .96, S, S); c.restore();
}
function swNum(c, n, x, y, size, col) { c.save(); c.font = `900 ${Math.round(size)}px Arial,Helvetica,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = Math.max(3, size / 5); c.strokeStyle = '#3a2a1a'; c.strokeText(fmt(Math.ceil(n)), x, y); c.fillStyle = col; c.fillText(fmt(Math.ceil(n)), x, y); c.restore(); }
function swPill(c, text, x, y, bg, fg, k, big) { c.save(); const fs = Math.max(12, Math.round((big ? 19 : 15) * k)); c.font = `900 ${fs}px Arial,Helvetica,sans-serif`; const w = c.measureText(text).width + fs * 1.1, h = fs * 1.5;
  c.fillStyle = bg; c.shadowColor = 'rgba(40,40,90,.25)'; c.shadowBlur = 6; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.shadowBlur = 0; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + 1); c.restore(); }
function swGate(c, g, it, sx, sy, k, T) {
  const HW = Swarm.HW, d = Swarm.gateDiv(it, g.t), base = sy(it.y), h = 70 * k, sides = [['a', -HW, d], ['b', d, HW]], fa = it.flash !== undefined ? (swClk - it.flash) / .55 : 9;
  for (const [s, x0, x1] of sides) { const gt = it[s], good = Swarm.gateGood(gt), chosen = it.done === s, a = it.done ? (chosen ? .25 : .15) : 1;
    c.save(); c.globalAlpha = a; const gr = c.createLinearGradient(0, base - h, 0, base); if (good) { gr.addColorStop(0, 'rgba(150,215,255,.78)'); gr.addColorStop(1, 'rgba(70,150,255,.52)'); } else { gr.addColorStop(0, 'rgba(255,180,190,.78)'); gr.addColorStop(1, 'rgba(240,80,110,.52)'); }
    c.fillStyle = gr; c.beginPath(); c.roundRect(sx(x0) + 6 * k, base - h, (x1 - x0 - 12) * k, h, 10 * k); c.fill(); c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 3 * k; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(sx(x0) + 10 * k, base - h + 4 * k, (x1 - x0 - 20) * k, h * .3, 7 * k); c.fill();
    c.font = `900 ${Math.round(34 * k)}px Arial,Helvetica,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5 * k; c.strokeStyle = good ? '#1f4f9a' : '#9a1f3f'; const t = Swarm.gateText(gt);
    c.strokeText(t, sx((x0 + x1) / 2), base - h / 2); c.fillStyle = '#fff'; c.fillText(t, sx((x0 + x1) / 2), base - h / 2); c.restore();
    if (chosen && fa < 1) { const q = fa, e = q * 18 * k; c.save(); c.globalAlpha = (1 - q) * .85; c.fillStyle = good ? 'rgba(230,246,255,1)' : 'rgba(255,225,232,1)'; c.beginPath(); c.roundRect(sx(x0) + 6 * k, base - h, (x1 - x0 - 12) * k, h, 10 * k); c.fill();
      c.globalAlpha = 1 - q; c.strokeStyle = good ? '#bfe6ff' : '#ffb3c0'; c.lineWidth = 4 * k * (1 - q) + 1; c.beginPath(); c.roundRect(sx(x0) + 6 * k - e, base - h - e, (x1 - x0 - 12) * k + 2 * e, h + 2 * e, 10 * k + e); c.stroke(); c.restore(); } }
  for (const x of [-HW, d, HW]) { const px = sx(x); c.save(); c.globalAlpha = it.done ? .4 : 1; const gr = c.createLinearGradient(px - 7 * k, 0, px + 7 * k, 0); gr.addColorStop(0, '#d9a94a'); gr.addColorStop(.5, '#fff3c0'); gr.addColorStop(1, '#c08a30'); c.fillStyle = gr; c.beginPath(); c.roundRect(px - 7 * k, base - h - 14 * k, 14 * k, h + 18 * k, 7 * k); c.fill();
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(px, base - h - 14 * k, 6 * k, 0, 7); c.fill(); c.restore(); }
}
function swCastle(c, g, sx, sy, k, T) {
  const won = swEnd && swEnd.won && swEnd.t > SW_MARCH, im = swArt(swWorldArt(g.w, won ? 'won' : 'castle')) || swArt(swWorldArt(g.w, 'castle')); if (!im) return;
  const w = 520 * k, h = w * im.naturalHeight / im.naturalWidth, gx = sx(0), gy = sy(g.L + 70);   // the gate at L + 70; it sits at 77% down the picture
  c.drawImage(im, gx - w / 2, gy - h * .77, w, h);
  let def = g.def; if (swEnd && swEnd.atCastle) def = Math.max(0, g.def - Math.round(Math.min(swEnd.n0, g.def) * Math.min(1, swEnd.t / SW_MARCH)));
  if (!won) swPill(c, '🛡 ' + fmt(def), gx, gy - h * .52, '#ffe2ea', '#8a2a4a', k, true);
}
function swDrawFx(c, g, sx, sy, k, T, fr, hz, hb) {
  const foeF = swFrames('foe', '', SW_BODY * k * (Math.min(2, window.devicePixelRatio || 1)) * 1.1);
  for (const f of swFx) { if (f.k === 'dust') continue; const tt = f.t - (f.d || 0); if (tt < 0) continue; const q = tt / (f.life || .6), x = sx(f.x), y = sy(f.y); c.save();
    if (f.k === 'pop') { c.globalAlpha = 1 - q; c.strokeStyle = '#ffffff'; c.lineWidth = 3 * (1 - q) + 1; c.beginPath(); c.arc(x, y - 10 * k, (6 + q * 16) * k, 0, 7); c.stroke(); c.fillStyle = f.c; for (let j = 0; j < 6; j++) { const a = j * 1.05 + f.x, d = (6 + q * 24) * k; c.beginPath(); c.arc(x + Math.cos(a) * d, y - 10 * k + Math.sin(a) * d - q * 8 * k, 3.2 * k * (1 - q), 0, 7); c.fill(); } }
    else if (f.k === 'fall' && fr) { const s = SW_BODY * k * (1 - q * .8); c.globalAlpha = 1 - q; c.translate(x, y + q * 24 * k); c.rotate(q * 4); c.drawImage(fr[0], -s / 2, -s / 2, s, s); }
    else if (f.k === 'ring') { c.globalAlpha = 1 - q; c.strokeStyle = f.c; c.lineWidth = 4 * (1 - q) + 1; c.beginPath(); c.ellipse(x, y - 10 * k, ((f.r || 10) + q * 26) * k, ((f.r || 10) + q * 26) * k * .8, 0, 0, 7); c.stroke(); }
    else if (f.k === 'spark' || f.k === 'clash') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - q; c.fillStyle = f.k === 'clash' ? '#ffb070' : f.c;
      for (let j = 0; j < 10; j++) { const a = j * .628 + f.y * .01, d = (8 + q * (f.k === 'clash' ? 18 : 38)) * k; swStar(c, x + Math.cos(a) * d, y - 12 * k + Math.sin(a) * d, 4.2 * k * (1 - q * .7), a); } }
    else if (f.k === 'burst') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - q) * (1 - q) * .45; const w = Swarm.HW * k * (.45 + q * .45); const gr = c.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, f.c); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.ellipse(x, y, w, w * .35, 0, 0, 7); c.fill(); }
    else if (f.k === 'poof') { const col = f.c || [150, 110, 190], n = f.small ? 5 : 9, rr = f.small ? 12 : 22; for (let j = 0; j < n; j++) { const a = j / n * 6.283 + f.y * .02, d = (f.small ? 6 : 10 + q * 30) * k * (1 + q), r = (rr * (.6 + .4 * ((j * 7) % 5) / 4)) * k * (.5 + q * .8);
        c.globalAlpha = (1 - q) * .75; const px = x + Math.cos(a) * d, py = y - 14 * k + Math.sin(a) * d * .7 - q * 16 * k; const gr = c.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, `rgba(${col[0] + 60},${col[1] + 60},${col[2] + 50},.95)`); gr.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`); c.fillStyle = gr; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); } }
    else if (f.k === 'tumble' && foeF) { const z = Math.max(0, f.vz * tt - 520 * tt * tt), s = SW_BODY * k * .8 * (1 - q * .4); c.globalAlpha = q > .6 ? (1 - q) / .4 : 1; c.translate(sx(f.x + f.vx * tt), y - z * k - 10 * k); c.rotate(f.rot * tt); c.drawImage(foeF[0], -s / 2, -s / 2, s, s); }
    else if (f.k === 'shard' && hb) { const z = Math.max(0, f.vz * tt - 640 * tt * tt), b = hb[f.piece], cw = b.w / 3, ch = b.h / 3, col = f.cell % 3, row = Math.floor(f.cell / 3), [w, h] = f.piece === 6 ? [20, 22] : [30, 17];
      c.globalAlpha = q > .7 ? (1 - q) / .3 : 1; const wx = f.x + f.vx * Math.min(tt, .55), wy = f.y + f.vy * Math.min(tt, .55); c.fillStyle = 'rgba(50,40,70,.16)'; c.beginPath(); c.ellipse(sx(wx), sy(wy), w * .5 * k, w * .2 * k, 0, 0, 7); c.fill();
      c.translate(sx(wx), sy(wy) - z * k); c.rotate(f.rot + f.vr * Math.min(tt, .6)); c.drawImage(hz, b.x + col * cw, b.y + row * ch, cw, ch, -w * k / 2, -h * k / 2, w * k, h * k); }
    else if (f.k === 'impact') { const [r0, g0, b0] = f.c; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - q; const R = (6 + q * 22) * k;
      const gr = c.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.4, `rgba(${r0},${g0},${b0},.7)`); gr.addColorStop(1, `rgba(${r0},${g0},${b0},0)`); c.fillStyle = gr; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
      c.strokeStyle = `rgba(${r0},${g0},${b0},.9)`; c.lineWidth = 2.2 * k; c.lineCap = 'round'; c.beginPath(); for (let j = 0; j < 6; j++) { const a = j * 1.047 + f.x * .1, d0 = (5 + q * 14) * k, d1 = (12 + q * 24) * k; c.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); c.lineTo(x + Math.cos(a) * d1, y + Math.sin(a) * d1); } c.stroke(); }
    else if (f.k === 'muzzle') { const mx = sx(g.cx + f.rx), my = sy(g.y + f.ry); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - q; c.fillStyle = '#fff4c8'; swStar(c, mx, my, (9 + q * 6) * k, q * 2); c.fillStyle = 'rgba(255,210,120,.5)'; c.beginPath(); c.arc(mx, my, 8 * k * (1 + q), 0, 7); c.fill(); }
    else if (f.k === 'coinfly' && swWalletAt) { const ic = swArt('swarm-icons'); if (ic) { const e = 1 - Math.pow(1 - q, 2.2), x0 = x, y0 = y - 18 * k, [x1, y1] = swWalletAt, px = x0 + (x1 - x0) * e, py = y0 + (y1 - y0) * e - Math.sin(q * Math.PI) * 60 * k, s = 22 * k * (1 - q * .35), cw = ic.naturalWidth / 4;
        c.globalAlpha = q > .85 ? (1 - q) / .15 : 1; c.drawImage(ic, 3 * cw, cw, cw, cw, px - s / 2, py - s / 2, s, s); } }
    else if (f.k === 'dmg') { const pa = swClk - f.pop, sc = 1 + Math.max(0, .12 - pa) * 4, fs = Math.round(19 * k * sc), yy = y - q * 30 * k, txt = '-' + (Math.round(f.v * 10) / 10); c.globalAlpha = q > .65 ? (1 - q) / .35 : 1;
      c.font = `900 ${fs}px Arial,Helvetica,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = Math.max(3, fs / 5); c.strokeStyle = '#5a2a1a'; c.strokeText(txt, x, yy); c.fillStyle = '#fff2b0'; c.fillText(txt, x, yy); }
    else if (f.k === 'word') { const a = q > .7 ? (1 - q) / .3 : Math.min(1, q * 8); c.globalAlpha = a; const fs = Math.round((f.big ? 44 : f.small ? 18 : 26) * k * (f.big ? (1 + Math.max(0, .25 - q) * 1.6) : (1 + Math.max(0, .12 - q) * 2))); c.font = `900 ${fs}px Arial,Helvetica,sans-serif`; c.textAlign = 'center';
      c.lineWidth = Math.max(3, fs / 6); c.strokeStyle = '#3a2a6a'; c.lineJoin = 'round'; const yy = y - q * 40 * k; c.strokeText(f.text, x, yy); c.fillStyle = f.c; c.fillText(f.text, x, yy); }
    c.restore(); }
}
function swStar(c, x, y, r, a) { c.beginPath(); for (let j = 0; j < 8; j++) { const rr = j & 1 ? r * .38 : r, aa = a + j * Math.PI / 4; c.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } c.closePath(); c.fill(); }
function swDrawEnd(c, g, W, H, k, T, sx, sy) {
  const e = swEnd, t = e.t;
  if (!e.atCastle) { const a = Math.min(1, t * 3); swBanner(c, W, H * .4, 'Out of skylings!', '#ff8aa0', a, k); return; }
  if (e.won && t > SW_MARCH) { const tt = t - SW_MARCH;   // fireworks over the castle
    if (e.fw.length < 14 && Math.random() < .25) e.fw.push({ x: (Math.random() - .5) * 360, y: g.L + 260 + Math.random() * 220, t0: tt, c: ['#ffd36a', '#9fe0ff', '#ff9ad0', '#b9ffb0', '#d8b6ff'][e.fw.length % 5] });
    c.save(); c.globalCompositeOperation = 'lighter'; for (const f of e.fw) { const q = (tt - f.t0) / 1.1; if (q < 0 || q > 1) continue; c.globalAlpha = 1 - q; c.fillStyle = f.c; for (let j = 0; j < 14; j++) { const a = j * .449, d = q * 70 * k; c.beginPath(); c.arc(sx(f.x) + Math.cos(a) * d, sy(f.y) + Math.sin(a) * d + q * q * 30 * k, 3.4 * k, 0, 7); c.fill(); } } c.restore();
    swBanner(c, W, H * .2, 'Castle captured!', '#fff3b0', Math.min(1, tt * 3), k);
    if (e.res.steps && tt > SW_CAPTURE) { const st = Math.min(e.res.steps, Math.floor((tt - SW_CAPTURE) / SW_STAIRS * 14)), x0 = W / 2 - 5 * 30 * k;
      for (let i = 1; i <= 10; i++) { const on = i <= st, bx = x0 + (i - 1) * 30 * k, bh = (18 + i * 6) * k, by = H * .36; c.fillStyle = on ? `hsl(${40 + i * 25},85%,70%)` : 'rgba(255,255,255,.45)'; c.beginPath(); c.roundRect(bx, by - bh, 27 * k, bh, 5 * k); c.fill();
        c.font = `900 ${Math.round(10 * k)}px Arial`; c.textAlign = 'center'; c.fillStyle = on ? '#3a2a1a' : '#7a7a9a'; c.fillText('×' + Swarm.mults[i], bx + 13.5 * k, by - 4 * k); }
      swBanner(c, W, H * .44, 'Bonus ×' + Swarm.mults[st], '#ffe27a', 1, k * .7); } }
  else if (!e.won && t > SW_MARCH) swBanner(c, W, H * .3, 'The castle held!', '#ff9aaa', Math.min(1, (t - SW_MARCH) * 3), k);
}
function swBanner(c, W, y, text, col, a, k) { c.save(); c.globalAlpha = a; const fs = Math.round(42 * k); c.font = `900 ${fs}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(text).width + fs * 1.6;
  c.fillStyle = 'rgba(255,253,246,.92)'; c.beginPath(); c.roundRect(W / 2 - w / 2, y - fs * .8, w, fs * 1.6, fs * .8); c.fill(); c.strokeStyle = '#e9cf8a'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#5a3a8a'; c.fillText(text, W / 2, y + 2); c.restore(); }
function swResult(g) {
  const e = swEnd, tile = (icon, v, name, hue, i) => `<span class="wr-prize" style="--rarity:${hue};--d:${1.2 + i * .15}s">${icon}<b>${v}</b><small>${name}</small></span>`, tiles = [tile(swIcon(7), '+' + fmt(e.coins), 'Coins', '#ffcf5a', 0)];
  if (e.paid && e.got) { tiles.push(tile(uiIcon('gold'), '+' + fmt(e.got.gold), 'Gold', '#ffcf5a', 1), tile(uiIcon('exp'), '+' + xpFmt(e.got.xp), 'XP', '#8fd0ff', 2)); if (e.got.pearls) tiles.push(tile(uiIcon('pearl'), '+' + fmt(e.got.pearls), 'Moon Pearls', '#9fd6ff', 3)); }
  const body = `<div class="wr-prizes">${tiles.join('')}</div>${e.paid ? '' : (typeof PRACTICE_NOTE === 'string' ? PRACTICE_NOTE : '')}`;
  if (e.won) resultShow({ win: true, title: 'Castle captured!', kicker: `Level ${g.n} · ${fmt(e.res.left)} skylings left${e.res.steps ? ' · bonus ×' + e.res.mult : ''}`, stars: e.res.stars, score: e.res.points, label: 'Points', body,
    buttons: [['Next level', 'gold', 'swarmStart()'], ['Lobby', 'violet', "swarmLobby('how')"]] });
  else resultShow({ win: false, title: e.atCastle ? 'The castle held' : 'Out of skylings', kicker: `Level ${g.n} · ${Math.round(Math.min(1, g.y / g.L) * 100)}% of the way${e.atCastle ? ' · it had ' + fmt(g.def) : ''}`, body: body + '<p class="wr-line">Upgrades make your crowd stronger.</p>',
    buttons: [['Upgrades', 'gold', "swarmLobby('up')"], ['Try again', 'violet', 'swarmStart(' + g.n + ')']] });
}
