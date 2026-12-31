'use strict';
// Sky Contest: Storm Brawl and Shadow Hunt (2026-12-01, user: "Давай" to the two Sky Contest modes that said "Coming
// later"). Own names, rules and art. Both pay contest medals (the Badger’s Armory's currency) and bag items.
// - Storm Brawl: everyone for themselves. Twelve fighters (the hero + 11 AI adventurers, labelled AI) on a floating sky
//   arena; a storm ring closes in stages and hurts whoever stands outside; a Storm Shard now and then gives +35% damage.
//   No respawn: the last one standing wins. Points = kills + place. Two rewarded fights a UTC day, then practice.
// - Shadow Hunt: one shadow boss a UTC week (Monday 00:00), three hunts a UTC day (+2 for prisms), each a 30 s fight.
//   Damage carries over: every level that falls pays a Shadow Cache and the next, tougher level rises at once. Damage
//   milestones for the week, and a weekly ranking against 40 simulated AI hunters, settled (mailed) when the week turns.
// Rules first (pure), UI below BRAWL_UI. All numbers are placeholders.
const Brawl = {
  size: 12, length: 150, step: .5, daily: 2,
  heroPow: 1.15, hp: 600, atk: 10, reach: 9, speed: 11, steal: .25,
  // Storm ring: [time s, radius % of the field]; each shrink takes `shrink` seconds.
  ring: [[0, 46], [30, 37], [60, 28], [90, 19], [120, 10]], shrink: 8, storm: .07,
  surgeEvery: 15, surgeBoost: .35, surgeTime: 12,
  kill: 30, place: [200, 150, 120, 100, 85, 70, 60, 50, 40, 30, 20, 10],
  ranks: [{ to: 1, medals: 40, items: { chest2: 1, wish: 2 } }, { to: 3, medals: 30, items: { chest1: 2, wish: 1 } },
    { to: 6, medals: 22, items: { chest1: 1, exp2: 1 } }, { to: 12, medals: 12, items: { exp1: 2 } }],
  men: ['Kaelen', 'Thorne', 'Orrin', 'Bram', 'Fennick', 'Rowan', 'Darian', 'Perrin', 'Corwin', 'Galen', 'Lorcan', 'Caspian'],
  women: ['Lyra', 'Mirabel', 'Seraphine', 'Elowen', 'Isolde', 'Calla', 'Sylva', 'Wren', 'Maelis', 'Aveline', 'Juno', 'Sela'],
  figs: 8,   // fighter pictures arena-fig-1..8 (odd = men)
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  state(s, now = Date.now()) {
    const v = s.brawl && typeof s.brawl === 'object' ? s.brawl : { day: this.day(now), runs: 0, best: 0, top: 0, wins: 0, kills: 0 };
    if (v.day !== this.day(now)) { v.day = this.day(now); v.runs = 0; }
    return v;
  },
  valid(v) {
    const int = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e9;
    return v === undefined || !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.day)
      && [v.runs, v.best, v.top, v.wins, v.kills].every(int) && v.runs <= this.daily && v.top <= this.size;
  },
  due(s, now = Date.now()) { return this.state(s, now).runs < this.daily; },
  start(s, now = Date.now()) {
    const v = this.state(s, now), paid = v.runs < this.daily;
    if (paid) v.runs++;
    s.brawl = v; return paid;
  },
  radius(t) {
    const r = this.ring;
    for (let k = r.length - 1; k >= 0; k--) {
      if (t < r[k][0]) continue;
      if (k === 0) return r[0][1];
      const from = r[k - 1][1], to = r[k][1], a = Math.min(1, (t - r[k][0]) / this.shrink);
      return from + (to - from) * a;
    }
    return r[0][1];
  },
  nextShrink(t) { const n = this.ring.find(x => x[0] > t); return n ? n[0] - t : null; },
  // A new fight: the hero (index 0) and 11 AI around the ring, facing in.
  // `me` = the hero's stat fighter (Pvp.from(stats())): then every blow is a real stat blow (Pvp.hit) and the AI are stat
  // fighters at .65-1.13 of her power. Without it (old tests, no pvp.js) the plain power model below is used.
  fresh(rng = Math.random, me = null) {
    const P = globalThis.Pvp, stat = !!(me && P), g = { time: 0, over: false, fighters: [], log: [], surge: null, nextSurge: this.surgeEvery, order: null, alive: this.size, stat };
    const used = new Set(), myP = stat ? P.power(me) : 0, lv = stat ? me.level || P.levelOf(myP) : 1, pm = stat ? P.poolMul(lv) : 1;
    g.vs = 100 + lv * .55;   // Speed of an even fighter of that level: a blow every `gap` s
    for (let i = 0; i < this.size; i++) {
      const a = i / this.size * Math.PI * 2 - Math.PI / 2, hero = i === 0, pow = hero ? this.heroPow : .75 + rng() * .55;
      let fig = 1 + Math.floor(rng() * this.figs / 2) * 2 + (i % 2 ? 0 : 1), name = '';   // men and women in turn
      if (!hero) { const list = fig % 2 ? this.men : this.women; do name = list[Math.floor(rng() * list.length)]; while (used.has(name)); used.add(name); }
      const f = { i, hero, name, fig, pow, x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 38, maxhp: Math.round(this.hp * pow), hp: Math.round(this.hp * pow),
        atk: this.atk * pow, kills: 0, dmg: 0, boost: 0, dead: false, place: 0, hit: 0, pop: null, st: { hits: 0, crits: 0, misses: 0, blocked: 0, dealt: 0, skills: 0, big: 0 } };
      if (stat) {
        f.F = hero ? me : P.ai(myP * pow / this.heroPow, Math.floor(rng() * 1e9) + i, name);
        f.maxhp = f.hp = Math.max(1, (f.F.hp + f.F.shield) * pm);
        f.cd = rng() * this.gap; f.n = 0; f.form = 1 - P.luck + rng() * P.luck * 2;
      }
      g.fighters.push(f);
    }
    return g;
  },
  gap: 6.5,   // seconds between blows at Speed 100 (stat mode)
  // One stat blow of f on o (stat mode); returns the damage.
  blowOf(g, f, o, rng) {
    const P = globalThis.Pvp, st = f.st, skill = ++f.n % P.skillEvery === 0;
    const h = P.meleeHit ? P.meleeHit(f, o, g.time, this.gap, rng, skill, f.boost > g.time ? 1 + this.surgeBoost : 1) : P.hit(f.F, o.F, rng, skill);
    const dmg = h.total ?? (h.miss ? 0 : Math.max(1, Math.round(h.dmg * f.form * (f.boost > g.time ? 1 + this.surgeBoost : 1))));
    if (h.miss) st.misses++; else { st.hits++; st.big = Math.max(st.big, h.dmg); if (h.crit) st.crits++; if (skill) st.skills++; }
    st.dealt += dmg;
    if (h.block) o.st.blocked++;
    if (h.stun) o.cd = Math.max(0, o.cd) + h.stun;
    if (h.back) { f.hp = Math.max(1, f.hp - h.back); o.st.dealt += h.back; }
    o.pop = { t: g.time, dmg, miss: h.miss && !h.extra, crit: h.crit, block: h.block, me: f.hero, procs: h.procs };
    const ev = g.ev ||= []; if (ev.push({ a: f.i, o: o.i, dmg, miss: h.miss && !h.extra, crit: h.crit, block: h.block, skill }) > 60) ev.shift();   // for the picture (crowdfight.js)
    return dmg;
  },
  hero(g) { return g.fighters[0]; },
  focus(g, i) { const f = g.fighters[i]; g.order = f && !f.hero && !f.dead ? i : null; },
  // One step of `step` seconds.
  tick(g, rng = Math.random) {
    if (g.over) return g;
    const dt = this.step, R = this.radius(g.time), live = g.fighters.filter(f => !f.dead);
    g.time = Math.round((g.time + dt) * 10) / 10;
    if (!g.surge && g.time >= g.nextSurge) {
      const a = rng() * Math.PI * 2, d = rng() * R * .55;
      g.surge = { x: 50 + Math.cos(a) * d, y: 50 + Math.sin(a) * d }; g.nextSurge = g.time + this.surgeEvery;
    }
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    // fighters keep a little apart so their discs do not pile up
    for (const f of live) {
      if (f.dead) continue;
      const out = Math.hypot(f.x - 50, f.y - 50) > R - 2;
      const foes = live.filter(o => o !== f && !o.dead);
      if (!foes.length) break;
      let goal = null, foe = null;
      if (f.hero && g.order !== null && !g.fighters[g.order].dead) foe = g.fighters[g.order];
      else foe = foes.reduce((a, b) => dist(f, a) <= dist(f, b) ? a : b);
      if (out) goal = { x: 50, y: 50 };
      else if (g.surge && dist(f, g.surge) < dist(f, foe) * .8) goal = g.surge;
      else goal = foe;
      const far = dist(f, goal), stop = goal === foe ? this.reach * .9 : 0;
      if (far > stop) { const m = Math.min(far - stop, this.speed * dt); f.x += (goal.x - f.x) / far * m; f.y += (goal.y - f.y) / far * m; }
      if (g.surge && dist(f, g.surge) < 3) {
        f.boost = g.time + this.surgeTime; g.surge = null;
        g.log.unshift((f.hero ? 'You' : f.name) + ' took the Storm Shard'); g.log.length = Math.min(g.log.length, 6);
      }
      const near = foes.filter(o => dist(f, o) <= this.reach);
      if (g.stat) f.cd = Math.max(0, f.cd - dt);
      if (near.length && (!g.stat || f.cd <= 0)) {
        const o = near.includes(foe) ? foe : near[0];
        let hit;
        if (g.stat) { f.cd += this.gap * g.vs / Math.max(20, f.F.speed); hit = this.blowOf(g, f, o, rng); }
        else hit = Math.round(f.atk * dt * (f.boost > g.time ? 1 + this.surgeBoost : 1) * (.85 + rng() * .3));
        o.hp -= hit; if (hit) o.hit = g.time; f.dmg += hit;
        if (o.hp <= 0) {
          o.hp = 0; o.dead = true; o.place = g.alive--; o.by = f.i; f.kills++; f.hp = Math.min(f.maxhp, f.hp + Math.round(f.maxhp * this.steal));
          if (g.order === o.i) g.order = null;
          g.log.unshift((f.hero ? 'You' : f.name) + ' defeated ' + (o.hero ? 'you' : o.name)); g.log.length = Math.min(g.log.length, 6);
        }
      }
    }
    for (const f of g.fighters) {
      if (f.dead || Math.hypot(f.x - 50, f.y - 50) <= R) continue;
      f.hp -= Math.round(f.maxhp * this.storm * dt);
      if (f.hp <= 0) { f.hp = 0; f.dead = true; f.place = g.alive--; g.log.unshift((f.hero ? 'You were' : f.name + ' was') + ' swept away by the storm'); g.log.length = Math.min(g.log.length, 6); }
    }
    if (g.alive <= 1 || g.time >= this.length || this.hero(g).dead && !this.watch) this.finish(g);
    return g;
  },
  // Places of those still standing: by health left.
  finish(g) {
    g.fighters.filter(f => !f.dead).sort((a, b) => b.hp / b.maxhp - a.hp / a.maxhp).forEach((f, n) => { f.place = n + 1; });
    g.over = true; return g;
  },
  standing(g) { return [...g.fighters].sort((a, b) => (a.place || 99) - (b.place || 99) || b.kills - a.kills); },
  points(f) { return f.kills * this.kill + (this.place[f.place - 1] || 0); },
  prize(place) { return this.ranks.find(r => place <= r.to); },
  settle(s, g, paid, now = Date.now()) {
    if (!g.over || g.settled) return null;
    g.settled = true;
    const v = this.state(s, now), me = this.hero(g), points = this.points(me), prize = paid ? this.prize(me.place) : null;
    v.best = Math.max(v.best, points); v.top = v.top ? Math.min(v.top, me.place) : me.place; v.kills += me.kills;
    if (me.place === 1) v.wins++;
    s.brawl = v;
    if (prize) { addMedals(s, prize.medals); for (const [id, n] of Object.entries(prize.items)) WonderGear.bagAdd(s, id, n); }
    return { place: me.place, kills: me.kills, points, prize };
  },
};
// Brawl ends for her when she falls (the rest is decided by health); `watch` keeps it running in tests if wanted.
Brawl.watch = false;

function addMedals(s, n) { const v = WonderGear.contestState(s); v.medals += n; s.contest = v; }

const Hunt = {
  bosses: [{ id: 'gloomfang', name: 'Gloomfang Chimera', art: 'guardian-t27', col: '#8a6ad8' },
    { id: 'duskclaw', name: 'Duskclaw Scorpion', art: 'guardian-t22', col: '#7a4ad0' },
    { id: 'nightspire', name: 'Nightspire Dragon', art: 'guardian-t31', col: '#6a5ab8' },
    { id: 'twilight', name: 'Twilight Gryphon', art: 'guardian-t26', col: '#5a7ae0' }],
  anchor: Date.UTC(2026, 10, 30),        // a Monday
  daily: 3, buyMax: 2, buyPrice: 30,
  length: 30, pace: 2,                   // seconds a hunt, hits a second
  hpMul: 30, grow: 1.45,                 // level hp = base power x hpMul x grow^(lv-1)
  hitMul: .6, crit: .15, critMul: 2,
  // Damage milestones of the week, in multiples of the week's base power.
  miles: [{ at: 30, medals: 10, items: { exp1: 2 } }, { at: 100, medals: 20, items: { chest1: 1 } }, { at: 250, medals: 30, items: { chest2: 1 } },
    { at: 500, medals: 40, items: { enchantScroll: 1, chest2: 1 } }, { at: 900, medals: 60, items: { chest3: 1 } }],
  ranks: [{ to: 1, medals: 120, items: { chest3: 1, divineSpark: 1 } }, { to: 3, medals: 90, items: { chest2: 2 } }, { to: 10, medals: 60, items: { chest2: 1 } },
    { to: 20, medals: 40, items: { chest1: 2 } }, { to: 41, medals: 20, items: { chest1: 1 } }],
  field: 40, logMax: 10,
  hunters: ['Ashveil', 'Brisa', 'Corvin', 'Delphine', 'Eamon', 'Faylen', 'Garrick', 'Hesper', 'Ivo', 'Jessamy', 'Kestrel', 'Liora', 'Maddox', 'Nerys',
    'Oswin', 'Pella', 'Quill', 'Rhosyn', 'Sorrel', 'Tamsin'],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  week(now = Date.now()) { return Math.floor((now - this.anchor) / (7 * 864e5)); },
  weekEnds(now = Date.now()) { return this.anchor + (this.week(now) + 1) * 7 * 864e5; },
  boss(week) { return this.bosses[((week % 4) + 4) % 4]; },
  levelHp(base, lv) { return Math.round(base * this.hpMul * this.grow ** (lv - 1)); },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  blank(week, base, now) { return { week, base, dmg: 0, lv: 1, hp: 0, day: this.day(now), used: 0, bought: 0, ms: [], best: 0, log: [] }; },
  state(s, now = Date.now()) {
    const v = s.hunt && typeof s.hunt === 'object' ? s.hunt : null;
    if (!v) return null;
    if (v.day !== this.day(now)) { v.day = this.day(now); v.used = 0; v.bought = 0; }
    return v;
  },
  // Opens the week (base power = her power now) and settles the week before; returns the ranking reward due.
  roll(s, power, now = Date.now()) {
    const w = this.week(now); let v = this.state(s, now), due = null;
    if (v && v.week !== w) {
      if (v.dmg > 0) { const rank = this.rankOf(v, v.dmg); due = { week: v.week, rank, dmg: v.dmg, boss: this.boss(v.week).name, prize: this.ranks.find(r => rank <= r.to) }; }
      v = null;
    }
    if (!v) v = this.blank(w, Math.max(100, Math.round(power)), now);
    s.hunt = v;
    if (due) { addMedals(s, due.prize.medals); }
    return { v, due };
  },
  valid(v) {
    const int = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e15;
    return v === undefined || !!v && typeof v === 'object' && !Array.isArray(v) && Number.isSafeInteger(v.week) && [v.base, v.dmg, v.hp, v.best].every(int)
      && Number.isSafeInteger(v.lv) && v.lv >= 1 && v.lv <= 500 && typeof v.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.day)
      && Number.isInteger(v.used) && v.used >= 0 && v.used <= this.daily + this.buyMax && Number.isInteger(v.bought) && v.bought >= 0 && v.bought <= this.buyMax
      && Array.isArray(v.ms) && v.ms.every(n => Number.isInteger(n) && n >= 0 && n < this.miles.length) && new Set(v.ms).size === v.ms.length
      && Array.isArray(v.log) && v.log.length <= this.logMax && v.log.every(x => x && Number.isSafeInteger(x.t) && int(x.dmg) && Number.isInteger(x.lv));
  },
  left(v) { return v ? this.daily + v.bought - v.used : this.daily; },
  due(s, now = Date.now()) { const v = this.state(s, now); return !v || v.week !== this.week(now) || this.left(v) > 0 || this.mileDue(v).length > 0; },
  buy(s, now = Date.now()) {
    const v = this.state(s, now); if (!v || v.bought >= this.buyMax || (s.scales || 0) < this.buyPrice) return false;
    s.scales -= this.buyPrice; v.bought++; return true;
  },
  cache(lv) { return { medals: 8 + 4 * lv, items: { ...(lv % 5 === 0 ? { chest2: 1, enchantScroll: 1 } : lv % 2 ? { chest1: 1 } : { chest1: 1, exp1: 1 }), relicDust: 2 + Math.floor(lv / 5) } }; },
  // One hunt: the hits of a 30 s fight; damage flows through the levels; caches are paid at once.
  hunt(s, power, rng = Math.random, now = Date.now()) {
    const v = this.state(s, now); if (!v || this.left(v) < 1) return null;
    v.used++;
    const hits = [], fell = [], n = this.length * this.pace, startLv = v.lv;
    let total = 0;
    for (let k = 0; k < n; k++) {
      const crit = rng() < this.crit, dmg = Math.round(power * this.hitMul * (.85 + rng() * .3) * (crit ? this.critMul : 1));
      total += dmg; v.hp += dmg;
      let lv = v.lv;
      while (v.hp >= this.levelHp(v.base, v.lv)) { v.hp -= this.levelHp(v.base, v.lv); fell.push(v.lv); v.lv++; }
      hits.push({ t: (k + 1) / this.pace, dmg, crit, lv, fell: v.lv > lv });
    }
    v.dmg += total; v.best = Math.max(v.best, total);
    v.log.unshift({ t: now, dmg: total, lv: v.lv }); v.log.length = Math.min(v.log.length, this.logMax);
    const paid = { medals: 0, items: {} };
    for (const lv of fell) { const c = this.cache(lv); paid.medals += c.medals; for (const [id, k] of Object.entries(c.items)) paid.items[id] = (paid.items[id] || 0) + k; }
    if (paid.medals) addMedals(s, paid.medals);
    for (const [id, k] of Object.entries(paid.items)) WonderGear.bagAdd(s, id, k);
    s.hunt = v;
    return { hits, total, fell, startLv, paid, base: v.base };
  },
  mileDue(v) { return v ? this.miles.map((m, n) => n).filter(n => !v.ms.includes(n) && v.dmg >= this.miles[n].at * v.base) : []; },
  claim(s, n, now = Date.now()) {
    const v = this.state(s, now); if (!v || !this.mileDue(v).includes(n)) return null;
    const m = this.miles[n]; v.ms.push(n); addMedals(s, m.medals);
    for (const [id, k] of Object.entries(m.items)) WonderGear.bagAdd(s, id, k);
    return m;
  },
  // The AI hunters of a week: totals in multiples of the base power, fixed by the week number.
  ai(week, base) {
    const r = this.rng(week * 977 + 31), out = [];
    for (let i = 0; i < this.field; i++) {
      const k = (this.field - i) / this.field;
      out.push({ name: this.hunters[Math.floor(r() * this.hunters.length)] + ' ' + 'ABCDEFGHJKLMNPRSTVW'[Math.floor(r() * 19)] + '.', dmg: Math.round(base * (60 + 1300 * k ** 2.4) * (.9 + r() * .2)), fig: 1 + Math.floor(r() * 8), ai: true });
    }
    return out.sort((a, b) => b.dmg - a.dmg);
  },
  rankOf(v, dmg) { return 1 + this.ai(v.week, v.base).filter(a => a.dmg > dmg).length; },
  board(v) {
    const list = this.ai(v.week, v.base).map(a => ({ ...a })), me = { name: 'me', dmg: v.dmg, me: true };
    list.push(me); return list.sort((a, b) => b.dmg - a.dmg || (a.me ? 1 : 0) - (b.me ? 1 : 0));
  },
};

// ==== BRAWL_UI ==========================================================================================================
let brawlGame = null, brawlPaid = false, brawlTimer = 0, brawlFast = false, huntPlay = null, huntTimer = 0;
const fmtN = n => (typeof fmt === 'function' ? fmt(n) : String(n));
// The painted floor is an ellipse: centre 50.3% / 44.1% of the picture, half-axes 43% x 31% (build-brawl-art.py).
const SB_FLOOR = { x: 50.3, y: 44.1, rx: .86, ry: .62 };
const sbX = x => SB_FLOOR.x + (x - 50) * SB_FLOOR.rx, sbY = y => SB_FLOOR.y + (y - 50) * SB_FLOOR.ry;
function brawlStop() { if (brawlTimer) { clearInterval(brawlTimer); brawlTimer = 0; } if (huntTimer) { clearInterval(huntTimer); huntTimer = 0; } }
function sbFace(f) { return f.hero ? portrait('reina') : `<img class="sb-fig" src="${artPath('arena-face-' + f.fig)}" alt="" draggable="false">`; }
function skPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'sk-pop'); }
function sbPrizes(medals, items) {
  bagArtVars();
  return `<span class="bag-gain" style="--rarity:#ffd86b">${warIcon(3)}<b>×${medals}</b></span>` + warPrizes(items);
}
function brawlRoom() {
  warArtVars(); bagArtVars();
  if (contestPage === 'BrawlFight' && brawlGame) return brawlFightView();
  contestPage = 'Brawl';
  const v = Brawl.state(S), c = WonderGear.contestState(S);
  $('#main').innerHTML = `<section class="satchel sb sb-lobby" style="--sb-bg:url('${artPath('brawl-arena')}')">
  <div class="satchel-top"><strong>Storm Brawl</strong>${sumChip(warIcon(3), c.medals, 'Contest medals')}${sumChip(uiIcon('gold'), S.gold, 'Gold')}</div>
  <div class="sb-hero"><div class="sb-title"><h2>Storm Brawl</h2><p>Twelve fighters · everyone for themselves · the last one standing wins</p></div>
   <button class="maw-help" aria-label="Rules" onclick="brawlRules()">${denPlain}?</button>
   <div class="sb-crowd">${[1, 2, 3, 4, 5, 6].map(n => `<img src="${artPath('arena-fig-' + n)}" alt="" style="--n:${n}">`).join('')}<img class="sb-me" src="${reinaWorldLookPath()}" alt="${esc(heroNm())}" draggable="false"></div></div>
  <div class="sb-stats"><span><small>Rewarded today</small><b>${v.runs} / ${Brawl.daily}</b></span><span><small>Best points</small><b>${fmtN(v.best)}</b></span><span><small>Best place</small><b>${v.top ? 'No.' + v.top : '—'}</b></span><span><small>Wins · kills</small><b>${v.wins} · ${v.kills}</b></span></div>
  <div class="sb-prev"><span><small>No.1 wins</small>${sbPrizes(Brawl.ranks[0].medals, Brawl.ranks[0].items)}</span><button class="sb-rbtn" onclick="brawlRanks()">${denPlain}${warIcon(7)}Ranking<br>Rewards</button></div>
  <div class="sb-enter"><button class="tw-shop" onclick="contestGo('Shop')">${denPlain}${warIcon(3)}Contest<br>Shop</button><button class="den-gold" onclick="brawlEnter()">${denPlain}Enter${v.runs >= Brawl.daily ? '<small>practice</small>' : ''}</button></div>
  <div class="satchel-nav well-nav"><button data-back aria-label="Back" onclick="contestLeave()">‹</button></div></section>`;
}
function brawlRanks() {
  skPop(`<h2>Ranking Rewards</h2><p class="sh-note">Paid for the first ${Brawl.daily} fights of a UTC day</p>${Brawl.ranks.map((r, n) => { const from = n ? Brawl.ranks[n - 1].to + 1 : 1; return `<div class="sb-rank"><b>${from === r.to ? 'No.' + r.to : 'No.' + from + '–' + r.to}</b><span>${sbPrizes(r.medals, r.items)}</span></div>`; }).join('')}`);
}
function brawlRules() {
  const b = Brawl;
  howPop('Storm Brawl', [
    [howPic('brawl-arena', 'cover'), 'Last one standing', 'Twelve fighters, no second lives.'],
    [uiIcon('wind'), 'Stay in the ring', `Outside the storm costs ${Math.round(b.storm * 100)}% health a second.`],
    [uiIcon('burst'), 'Grab Storm Shards', `+${Math.round(b.surgeBoost * 100)}% damage for ${b.surgeTime} s.`]],
    `${b.daily} rewarded fights a day, then practice.`);
}
function brawlEnter() {
  brawlStop(); warStop(); brawlPaid = Brawl.start(S); if (typeof trailTick === 'function') trailTick('contest'); save();
  brawlGame = Brawl.fresh(Math.random, typeof Pvp === 'object' ? Pvp.from(stats(),heroNm(),S) : null); contestPage = 'BrawlFight'; brawlRoom();
  brawlTimer = setInterval(brawlTick, brawlFast ? 250 : 500);
}
function brawlSpeed() { brawlFast = !brawlFast; if (brawlTimer) { clearInterval(brawlTimer); brawlTimer = setInterval(brawlTick, brawlFast ? 250 : 500); } brawlPaint(); }
function brawlFocus(i) { const g = brawlGame; if (!g || g.over) return; if (i < 0) g.order = null; else Brawl.focus(g, i); brawlPaint(); }
function brawlTick() {
  const g = brawlGame;
  if (!g || screen !== 'cityContest' || contestPage !== 'BrawlFight') { brawlStop(); return; }
  if (typeof crwNow !== 'undefined' && crwNow && !crwNow.ready) return;   // the figures are not there yet
  if (typeof document !== 'undefined' && document.hidden) return;
  Brawl.tick(g);
  brawlPaint();
  if (g.over) { brawlStop(); setTimeout(brawlFinish, 1500); }
}
function brawlFightView() {
  const g = brawlGame;
  $('#main').innerHTML = `<section class="crw gfl-room"><div class="ar-duel2 crw-box" style="--abg:url('${artPath('brawl-arena')}')">
   <div class="ar-side me">${arfCard(esc(heroNm()), '<span class="crw-t1"></span>')}</div><div class="ar-side foe">${arfCard('<span class="crw-t2"></span>', '<span class="crw-t3"></span>')}</div><div class="ar-banner"></div>
   <div class="crw-low"><button class="sb-auto" aria-pressed="true" onclick="brawlFocus(-1)">${denPlain}Auto</button><button class="sb-fast" aria-pressed="${brawlFast}" onclick="brawlSpeed()">${denPlain}×2</button></div></div>
   <button data-back aria-label="Leave the fight" onclick="contestLeave()">‹</button></section>`;
  const box = document.querySelector('.crw-box'); if (box?.prepend && document.createElement) brawlScene(box, g);
  brawlPaint();
}
// The arena in the storm: the ring closes, outside it lightning; the Storm Shard is a blue crystal.
function brawlScene(box, g) {
  const M = f => [.503 + (f.x - 50) * .0086, .441 + (f.y - 50) * .0062], near = (f, o) => Math.hypot(f.x - o.x, f.y - o.y); let R = Brawl.radius(0), flash = [], shard = 0;
  crwPlay(box, {
    bg: 'brawl-arena', pw: 1, size: .15, map: M, sim: () => brawlGame || g, aim: () => (brawlGame || g).order,
    who: g.fighters.map(f => ({ i: f.i, hero: f.hero, name: f.hero ? heroNm() : f.name, male: f.fig % 2 === 1 })),
    foeOf: (f, L) => { let b = null, d = Brawl.reach * 1.3; for (const o of L) if (o !== f && !o.dead) { const q = near(f, o) * (o.i === g.order && f.hero ? .5 : 1); if (q < d) { d = q; b = o.i; } } return b; },
    tap: i => i !== null && brawlFocus(i),
    under(c, P, r) { const G = brawlGame || g, [x, y] = P(.503, .441); R += (Brawl.radius(G.time) - R) * .04; const rx = R * .0086 * r.pw, ry = R * .0062 * r.ph;
      c.save(); c.beginPath(); c.rect(0, 0, r.W, r.H); c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, 7, true); c.fillStyle = '#35207a'; c.globalAlpha = .4; c.fill('evenodd'); c.restore();
      if (Math.random() < .05) { const an = Math.random() * 6.28, k = 1.12 + Math.random() * .35, X = x + Math.cos(an) * rx * k, Y = y + Math.sin(an) * ry * k, pts = [[X, Y]]; for (let i = 1; i < 7; i++) pts.push([X + (Math.random() - .5) * 46, Y - i * r.ph * .045]); flash.push({ t: 0, pts }); }
      flash = flash.filter(q => (q.t += 1 / 60) < .28); for (const q of flash) { c.globalAlpha = 1 - q.t / .28; c.lineJoin = 'round'; for (const [w, col] of [[7, '#9a7bff'], [2.5, '#ffffff']]) { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); q.pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); } }
      for (const [w, col, al] of [[9, '#8f6bff', .45], [3, '#efe6ff', .95]]) { c.globalAlpha = al * (.8 + .2 * Math.sin(r.t * 5)); c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; },
    things: (c, P, r) => { const G = brawlGame || g; if (!G.surge) { shard = 0; return []; } shard = Math.min(1, shard + .04); const [x, y] = P(...M(G.surge)), z = r.ph * .035 * shard; return [[y, () => { c.globalAlpha = .9; c.drawImage(arfGlow('#5fd0ff'), x - z * 2, y - z * 3.2, z * 4, z * 4); c.globalAlpha = 1; const Y = y - z * 1.3 - Math.sin(r.t * 3) * z * .15; for (const [pts, col] of [[[[0, -1.3], [.62, -.25], [0, 1.1], [-.62, -.25]], '#4fb8ff'], [[[0, -1.3], [.62, -.25], [0, -.05]], '#d9f5ff'], [[[0, -.05], [0, 1.1], [-.62, -.25]], '#2f86e0']]) { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(x + p[0] * z, Y + p[1] * z) : c.moveTo(x + p[0] * z, Y + p[1] * z)); c.closePath(); c.fill(); } }]]; },
  });
}
function brawlPaint() {
  const g = brawlGame; if (!g || typeof document.querySelectorAll !== 'function') return;
  const q = s => document.querySelector(s), set = (s, t) => { const el = q(s); if (el && el.textContent !== t) el.textContent = t; }, me = Brawl.hero(g), n = Brawl.nextShrink(g.time), bars = document.querySelectorAll('.crw-box .ar-hud i em');
  set('.crw-t2', g.alive + ' left · ' + warClock(Brawl.length - g.time)); set('.crw-t3', n === null ? 'Final ring' : 'Storm in ' + Math.ceil(n) + ' s');
  set('.crw-t1', me.dead ? 'Defeated' : me.kills + (me.kills === 1 ? ' defeat' : ' defeats') + (me.boost > g.time ? ' · Storm power' : ''));
  if (bars[0]) bars[0].style.width = Math.round(Math.max(0, me.hp) / me.maxhp * 100) + '%'; if (bars[1]) bars[1].style.width = Math.round((g.alive - 1) / (Brawl.size - 1) * 100) + '%';
  q('.sb-auto')?.setAttribute('aria-pressed', g.order === null); q('.sb-fast')?.setAttribute('aria-pressed', brawlFast);
}
function brawlFinish() {
  const g = brawlGame; if (!g) return;
  const res = Brawl.settle(S, g, brawlPaid); if (!res) return;
  save();
  const rows = Brawl.standing(g).filter(f => f.place <= 3 || f.hero).map(f => `<div class="${f.hero ? 'me' : ''}"><b>${f.place}</b><span>${f.hero ? esc(heroNm()) : esc(f.name) + ' <small>AI</small>'}</span><em>⚔ ${f.kills}</em></div>`).join('');
  resultShow({ title: res.place === 1 ? 'Last one standing!' : 'Place ' + res.place + ' of ' + Brawl.size, kicker: res.kills + (res.kills === 1 ? ' defeat · ' : ' defeats · ') + (brawlPaid ? 'rewarded fight' : 'practice fight'),
    stars: res.place === 1 ? 3 : res.place <= 3 ? 2 : res.place <= 6 ? 1 : 0, score: res.points, label: 'Points', win: res.place <= 3,
    body: (res.prize ? `<div class="bag-gains">${sbPrizes(res.prize.medals, res.prize.items)}</div>` : '<p>Practice fight: no rewards.</p>') + `<div class="war-board sb-board">${rows}</div>` + brawlReport(g),
    buttons: [['Fight again', 'gold', 'brawlEnter()'], ['Storm Brawl', 'violet', "brawlGame=null;contestGo('Brawl')"]] });
}

// Battle report against whoever defeated her (or the strongest one left standing).
function brawlReport(g) {
  if (!g.stat || typeof pvpReport !== 'function') return '';
  const me = Brawl.hero(g), foe = me.by !== undefined ? g.fighters[me.by] : Brawl.standing(g).find(f => !f.hero);
  return foe ? pvpReport(me.F, foe.F, [me.st, foe.st], (me.by !== undefined ? 'Defeated you: ' : 'Top rival: ') + foe.name, null, 'sb-rep') : '';
}
// ---- Shadow Hunt ----
function huntState() {
  const { v, due } = Hunt.roll(S, stats().power);
  if (due) {
    const items = due.prize.items;
    if (WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Shadow Hunt: No.' + due.rank, from: 'Hunt Master', text: 'The hunt of the ' + due.boss + ' is over. Your damage: ' + fmtN(due.dmg) + ', place No.' + due.rank + '. ' + due.prize.medals + ' contest medals went straight to your pouch.', items });
    save();
  }
  return v;
}
function huntBossArt(b, cls = '') { return `<img class="sh-boss ${cls}" src="${artPath(b.art)}" alt="${esc(b.name)}" draggable="false">`; }
function huntLeft(t) { const s = Math.max(0, Math.floor(t / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm'; }
function huntRoom() {
  warArtVars(); bagArtVars();
  if (contestPage === 'HuntFight' && huntPlay) return huntFightView();
  contestPage = 'Hunt';
  const v = huntState(), b = Hunt.boss(v.week), need = Hunt.levelHp(v.base, v.lv), left = Hunt.left(v), c = WonderGear.contestState(S), due = Hunt.mileDue(v).length, rank = Hunt.rankOf(v, v.dmg);
  $('#main').innerHTML = `<section class="satchel sh sh-lobby" style="--sh-bg:url('${artPath('hunt-lair')}');--tone:${b.col}">
  <div class="satchel-top"><strong>Shadow Hunt</strong>${sumChip(warIcon(3), c.medals, 'Contest medals')}${sumChip(`<img class="sk-prism" src="${artPath('ui-prism')}" alt="">`, S.scales, 'Prisms')}</div>
  <div class="sh-stage"><p class="sh-week">This week's shadow · ends in <b>${huntLeft(Hunt.weekEnds() - Date.now())}</b></p>
   <button class="maw-help" aria-label="Rules" onclick="huntRules()">${denPlain}?</button>
   <div class="sh-side"><button onclick="huntBoard()">${denPlain}${warIcon(7)}<span>Ranking</span></button><button onclick="huntMiles()">${denPlain}${warIcon(3)}<span>Damage<br>Rewards</span>${due ? '<i class="sh-dot"></i>' : ''}</button><button onclick="huntLog()">${denPlain}<b>${wico('report')}</b><span>Hunt<br>Record</span></button></div>
   ${huntBossArt(b)}
   <div class="sh-name"><h2>${esc(b.name)}</h2><span>Lv. ${v.lv}</span></div>
   <div class="sh-bar"><u style="width:${Math.max(0, 100 - v.hp / need * 100)}%"></u><b>${Pvp.short(need - v.hp)} / ${Pvp.short(need)}</b></div></div>
  <div class="sh-stats"><span><small>Your damage</small><b>${fmtN(v.dmg)}</b></span><span><small>Best hunt</small><b>${fmtN(v.best)}</b></span><span><small>Place</small><b>No.${rank}</b></span></div>
  <div class="sh-cache"><small>Each fallen level pays a Shadow Cache:</small>${sbPrizes(Hunt.cache(v.lv).medals, Hunt.cache(v.lv).items)}</div>
  <div class="sh-go"><span class="sh-left">Hunts left <b>${left} / ${Hunt.daily + v.bought}</b><button class="sh-plus" aria-label="Buy a hunt" onclick="huntBuyAsk()">${denPlain}+</button></span>
   <button class="den-gold" onclick="huntGo()" ${left < 1 ? 'disabled' : ''}>${denPlain}Hunt</button></div>
  <div class="satchel-nav well-nav"><button data-back aria-label="Back" onclick="contestLeave()">‹</button></div></section>`;
}
function huntRules() {
  const h = Hunt;
  howPop('Shadow Hunt', [
    [howPic('hunt-lair', 'cover'), 'A shadow a week', `New every Monday. ${h.length} s hunts; damage stays.`],
    [uiIcon('chest'), 'Each level pays', 'A Shadow Cache, then a tougher level.'],
    [uiIcon('ranking'), 'Damage ranks you', `Against ${h.field} AI hunters; mailed weekly.`]],
    `${h.daily} hunts a day, +${h.buyMax} for ${h.buyPrice} prisms each.`);
}
function huntBuyAsk() {
  const v = huntState();
  if (v.bought >= Hunt.buyMax) { toast('No more hunts to buy today.'); return; }
  skPop(`<h2>One more hunt</h2><p>Buy a hunt for <b>${Hunt.buyPrice}</b> prisms? (${v.bought} / ${Hunt.buyMax} bought today)</p><div class="den-actions"><button class="den-gold" onclick="huntBuy()">${denPlain}Buy · ${Hunt.buyPrice} prisms</button></div>`);
}
function huntBuy() { if (!Hunt.buy(S)) { toast('Not enough prisms.'); return; } save(); $('#modal').close(); huntRoom(); toast('+1 hunt'); }
function huntGo() {
  brawlStop(); const v = huntState(), b = Hunt.boss(v.week), lv = v.lv, hp0 = v.hp;
  const r = Hunt.hunt(S, stats().power); if (!r) { toast('No hunts left today.'); return; }
  if (typeof trailTick === 'function') trailTick('contest');
  save();
  huntPlay = { r, b, lv, hp0, base: v.base, at: Date.now(), shown: 0, cur: lv, hp: hp0 };
  contestPage = 'HuntFight'; huntRoom();
  huntTimer = setInterval(huntTick, 100);
}
function huntFightView() {
  const p = huntPlay;
  $('#main').innerHTML = `<section class="satchel sh sh-fight" style="--sh-bg:url('${artPath('hunt-lair')}');--tone:${p.b.col}">
  <div class="sh-ftop"><button class="sh-back" data-back aria-label="Leave the hunt" onclick="huntSkip();contestLeave()">‹</button><div class="sh-name"><h2>${esc(p.b.name)}</h2><span class="sh-lv">Lv. ${p.cur}</span></div><div class="sh-bar"><u></u><b></b></div><span class="sh-clock"></span></div>
  <div class="sh-arena">${huntBossArt(p.b, 'fight')}<img class="sh-me" src="${reinaWorldLookPath()}" alt="${esc(heroNm())}" draggable="false"><div class="sh-pops"></div><div class="sh-banner" hidden></div></div>
  <div class="sh-fbot"><span>Damage <b class="sh-total">0</b></span><button class="sh-skip" onclick="huntSkip()">${denPlain}Skip ››</button></div></section>`;
  huntPaint();
}
function huntPaint() {
  const p = huntPlay; if (!p || typeof document.querySelector !== 'function') return;
  const need = Hunt.levelHp(p.base, p.cur), q = s => document.querySelector(s), u = q('.sh-fight .sh-bar u'), b = q('.sh-fight .sh-bar b');
  if (u) u.style.width = Math.max(0, 100 - p.hp / need * 100) + '%';
  if (b) b.textContent = Pvp.short(Math.max(0, need - p.hp)) + ' / ' + Pvp.short(need);
  const lv = q('.sh-lv'); if (lv) lv.textContent = 'Lv. ' + p.cur;
  const t = q('.sh-total'); if (t) t.textContent = fmtN(p.r.hits.slice(0, p.shown).reduce((a, h) => a + h.dmg, 0));
  const c = q('.sh-clock'); if (c) c.textContent = Math.max(0, Math.ceil(Hunt.length - (Date.now() - p.at) / 1000)) + ' s';
}
function huntTick() {
  const p = huntPlay;
  if (!p || screen !== 'cityContest' || contestPage !== 'HuntFight') { brawlStop(); return; }
  const el = (Date.now() - p.at) / 1000, pops = document.querySelector('.sh-pops');
  while (p.shown < p.r.hits.length && p.r.hits[p.shown].t <= el) {
    const h = p.r.hits[p.shown++];
    p.hp += h.dmg;
    while (p.hp >= Hunt.levelHp(p.base, p.cur)) { p.hp -= Hunt.levelHp(p.base, p.cur); huntBanner('Lv. ' + p.cur + ' has fallen!'); p.cur++; }
    if (pops) {
      const n = document.createElement('i'); n.className = 'sh-pop' + (h.crit ? ' crit' : ''); n.textContent = (h.crit ? 'Crit ' : '') + fmtN(h.dmg);
      n.style.left = (window.innerWidth <= 560 ? 26 + Math.random() * 26 : 38 + Math.random() * 30) + '%'; n.style.top = (22 + Math.random() * 26) + '%'; pops.appendChild(n); setTimeout(() => n.remove(), 1100);
    }
    const boss = document.querySelector('.sh-boss.fight'); if (boss) { boss.classList.remove('hit'); void boss.offsetWidth; boss.classList.add('hit'); }
    const me = document.querySelector('.sh-me'); if (me) { me.classList.remove('shot'); void me.offsetWidth; me.classList.add('shot'); }
  }
  huntPaint();
  if (p.shown >= p.r.hits.length) { brawlStop(); setTimeout(huntFinish, 600); }
}
function huntBanner(text) { const b = document.querySelector?.('.sh-banner'); if (!b) return; b.textContent = text; b.hidden = false; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
function huntSkip() { const p = huntPlay; if (!p) return; brawlStop(); p.shown = p.r.hits.length; huntFinish(); }
function huntFinish() {
  const p = huntPlay; if (!p || p.done) return; p.done = true;
  const r = p.r, v = huntState();
  resultShow({ title: r.fell.length ? (r.fell.length > 1 ? r.fell.length + ' levels fell!' : 'Lv. ' + r.fell[0] + ' fell!') : 'Hunt over', kicker: esc(p.b.name) + ' · now Lv. ' + v.lv,
    score: r.total, label: 'Damage', win: r.fell.length > 0, stars: null,
    body: r.paid.medals ? `<div class="bag-gains">${sbPrizes(r.paid.medals, r.paid.items)}</div>` : `<p>No level fell this time. ${fmtN(Hunt.levelHp(v.base, v.lv) - v.hp)} health left on Lv. ${v.lv}.</p>`,
    buttons: [...(Hunt.left(v) > 0 ? [['Hunt again', 'gold', 'huntGo()']] : []), ['Shadow Hunt', 'violet', "huntPlay=null;contestGo('Hunt')"]] });
}
function huntBoard() {
  const v = huntState(), list = Hunt.board(v);
  const row = (a, n) => `<div class="${a.me ? 'me' : ''}"><b>${n + 1}</b>${a.me ? portrait('reina') : `<img class="sb-fig" src="${artPath('arena-face-' + a.fig)}" alt="">`}<span>${a.me ? esc(heroNm()) : esc(a.name) + ' <small>AI</small>'}</span><em>${typeof Pvp !== 'undefined' ? Pvp.short(a.dmg) : fmtN(a.dmg)}</em></div>`;
  const mine = list.findIndex(a => a.me);
  skPop(`<h2>Weekly Ranking</h2><p class="sh-note">${esc(Hunt.boss(v.week).name)} · damage this week · settled ${huntLeft(Hunt.weekEnds() - Date.now())} from now</p><div class="war-board sh-board">${list.map(row).join('')}</div><div class="war-board sh-mine">${row(list[mine], mine)}</div>
  <h3>Ranking rewards</h3>${Hunt.ranks.map((r, n) => { const from = n ? Hunt.ranks[n - 1].to + 1 : 1; return `<div class="sb-rank"><b>${from === r.to ? 'No.' + r.to : 'No.' + from + '–' + r.to}</b><span>${sbPrizes(r.medals, r.items)}</span></div>`; }).join('')}`);
}
function huntMiles() {
  const v = huntState(), due = Hunt.mileDue(v);
  skPop(`<h2>Damage Rewards</h2><p class="sh-note">Your damage this week: <b>${fmtN(v.dmg)}</b></p>${Hunt.miles.map((m, n) => {
    const at = m.at * v.base, got = v.ms.includes(n);
    return `<div class="sh-mile ${got ? 'got' : ''}"><div><b>${fmtN(at)}</b><i><u style="width:${Math.min(100, v.dmg / at * 100)}%"></u></i></div><span>${sbPrizes(m.medals, m.items)}</span>${got ? '<em>Claimed</em>' : due.includes(n) ? `<button class="den-gold" onclick="huntClaim(${n})">${denPlain}Claim</button>` : '<em class="off">Locked</em>'}</div>`;
  }).join('')}`);
}
function huntClaim(n) { const m = Hunt.claim(S, n); if (!m) return; save(); if (screen === 'cityContest' && contestPage === 'Hunt') huntRoom(); huntMiles(); toast('Damage reward claimed'); }
function huntLog() {
  const v = huntState();
  skPop(`<h2>Hunt Record</h2>${v.log.length ? `<div class="war-board sh-board">${v.log.map(x => `<div><b>${new Date(x.t).toISOString().slice(5, 16).replace('T', ' ')}</b><span>Damage ${fmtN(x.dmg)}</span><em>→ Lv. ${x.lv}</em></div>`).join('')}</div>` : '<p>No hunts this week yet.</p>'}`);
}
