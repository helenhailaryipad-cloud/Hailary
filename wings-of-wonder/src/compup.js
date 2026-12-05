'use strict';
// Companion growth (2026-12-05, user photos of the reference's Elf room: Upgrade with an essence bar and three symbol
// items that each have a usage limit, Tier-up with stones and a "Elf Stats %" line, Morphing with SR / SSR / UR skins and
// stars, Equip with six gear pieces, set bonus, Perfect Stat, Smelt / Fast Equip / Synthesize). Own names and numbers.
// Works for every companion slot (Elf, Mount, Cloak, Back Accessory, Footprint, Tail). Level and tier stay in
// S.companions[key] (gear-data.js); everything new is in the optional save field S.compup. Pure rules first, UI below
// COMPUP_UI. All numbers are placeholders.
const CompUp = {
  keys: ['elf', 'mount', 'cloak', 'back', 'footprint', 'tail'],
  lvMax: 300, tierMax: 15,
  essPts: 10,                                  // Blessing Points one slot essence (matElf ...) gives
  need(lv) { return 10 * (1 + Math.floor(lv / 10)); },   // points for the next level
  goldUnder: 10,                               // below Lv. 10 a level can be paid with gold (100 x level) instead
  tierLv(t) { return t * 20; },                // level needed to leave tier t
  stonePts: 20, tierNeed(t) { return 40 * t; }, // Spirit Tierstone points per tier
  tierPct: 2,                                  // slot stats % per tier above T1
  charms: [
    { id: 'charmDust', name: 'Stardust Charm', give: { attack: 5 }, limit: (lv, t) => 2 * lv, why: 'level' },
    { id: 'charmMist', name: 'Mistveil Charm', give: { health: 50 }, limit: (lv, t) => 2 * lv, why: 'level' },
    { id: 'charmSun', name: 'Sunblessed Charm', give: { attack: 20, health: 200 }, pct: 1, limit: (lv, t) => 2 * t, why: 'tier' }
  ],
  // Morphing: every owned appearance gives stats; stars 1-10 (1 = owned), each star the same again.
  rars: { SR: { atk: 15, hp: 150, def: 8, pct: 1 }, SSR: { atk: 30, hp: 300, def: 15, pct: 2 } },
  starMax: 10,
  rarOf(skin) { return skin.rite ? null : skin.cost >= 1000 ? 'SSR' : 'SR'; },   // Star Rites skins count through Rites
  ascendGold(skin, star) { return Math.max(500, skin.cost || 0) * 2 * star; },
  // Equip: six pieces a slot; quality Purple / Orange / Red; drops in the slot's Material Dungeon.
  pieces: {
    elf: ['Collar', 'Bell', 'Hood', 'Claw', 'Charm Pouch', 'Cape'],
    mount: ['Saddle', 'Bridle', 'Horseshoe', 'Barding', 'Stirrups', 'Plume Crest'],
    cloak: ['Moon Clasp', 'Star Lining', 'Hem Chain', 'Brooch', 'Cowl', 'Tassel'],
    back: ['Strap', 'Buckle', 'Leaf Pouch', 'Pack Frame', 'Lantern Charm', 'Ribbon'],
    footprint: ['Anklet', 'Rune Sole', 'Lace', 'Spur', 'Toe Ring', 'Stardust Vial'],
    tail: ['Tail Ring', 'Tip Gem', 'Bow', 'Tail Bell', 'Fur Cuff', 'Streamer']
  },
  offense: [true, false, true, true, false, true],
  quals: [{ name: 'Purple', col: '#a45cf0', mul: 1, cap: 20, smelt: 4 }, { name: 'Orange', col: '#f08a1c', mul: 1.6, cap: 40, smelt: 10 }, { name: 'Red', col: '#e0393a', mul: 2.4, cap: 80, smelt: 25 }],
  enhStep: .05,                                // +5% of the base stats per enhance level
  enhCost(e) { return 2 + 2 * Math.floor(e / 5); },  // Spirit Dust per level
  sets: [[2, 8], [4, 16], [6, 30]],            // Red pieces worn on the slot -> slot gear +%
  setName: 'Starlight Set',
  bagMax: 120,
  dropOdds: [[.7, .27, .03], [.55, .37, .08], [.42, .43, .15], [.3, .45, .25]],   // by difficulty: Purple / Orange / Red
  dungeon: { charms: [1, 2, 3, 4], stone: [.3, .45, .6, .8], sun: [.03, .05, .08, .12] },
  rng: Math.random,

  state(s) {
    const v = s.compup && typeof s.compup === 'object' ? s.compup : {};
    v.x ??= {}; v.tp ??= {}; v.ch ??= {}; v.st ??= {}; v.eq ??= {}; v.bag ??= []; v.uid ??= 0;
    s.compup = v; return v;
  },
  comp(s, key) { return WonderGear.companionState(s, key); },
  put(s, key, c) { (s.companions ??= {})[key] = c; },
  // ---- Upgrade
  upgradeWhy(s, key) {
    const c = this.comp(s, key); if (c.level >= this.lvMax) return 'Max level';
    const have = WonderGear.bagCount(s, WonderGear.companionMat[key]);
    if (!have && !(c.level < this.goldUnder && (s.gold || 0) >= 100 * c.level)) return c.level < this.goldUnder ? 'Not enough gold' : 'No ' + WonderGear.bagItemById[WonderGear.companionMat[key]].name;
    return '';
  },
  // One tap = up to one level: essences fill the bar (the rest of a level stays as points); gold below Lv. 10.
  upgrade(s, key, times = 1) {
    let up = 0;
    for (let k = 0; k < times; k++) {
      if (this.upgradeWhy(s, key)) break;
      const v = this.state(s), c = this.comp(s, key), mat = WonderGear.companionMat[key], have = WonderGear.bagCount(s, mat);
      if (have) {
        const need = this.need(c.level) - (v.x[key] || 0), use = Math.min(have, Math.ceil(need / this.essPts));
        WonderGear.bagTake(s, mat, use); v.x[key] = (v.x[key] || 0) + use * this.essPts;
        if (v.x[key] >= this.need(c.level)) { v.x[key] -= this.need(c.level); c.level++; up++; } else { this.put(s, key, c); break; }
      } else { s.gold -= 100 * c.level; c.level++; up++; }
      if (c.level >= this.lvMax) v.x[key] = 0;
      this.put(s, key, c);
    }
    return up;
  },
  // ---- Tier-up
  tierWhy(s, key) {
    const c = this.comp(s, key);
    if (c.tier >= this.tierMax) return 'Max tier';
    if (c.level < this.tierLv(c.tier)) return 'Needs Lv. ' + this.tierLv(c.tier);
    if (!WonderGear.bagCount(s, 'compStone')) return 'No Spirit Tierstone';
    return '';
  },
  tierUp(s, key) {
    if (this.tierWhy(s, key)) return 0;
    const v = this.state(s), c = this.comp(s, key), have = WonderGear.bagCount(s, 'compStone');
    const use = Math.min(have, Math.ceil((this.tierNeed(c.tier) - (v.tp[key] || 0)) / this.stonePts));
    WonderGear.bagTake(s, 'compStone', use); v.tp[key] = (v.tp[key] || 0) + use * this.stonePts;
    if (v.tp[key] < this.tierNeed(c.tier)) return 0;
    v.tp[key] = 0; c.tier++; this.put(s, key, c); return 1;
  },
  // ---- Charms
  charm(id) { return this.charms.find(c => c.id === id); },
  used(s, key, i) { return s.compup?.ch?.[key]?.[i] || 0; },
  limit(s, key, i) { const c = this.comp(s, key); return this.charms[i].limit(c.level, c.tier); },
  charmWhy(s, key, i) {
    if (this.used(s, key, i) >= this.limit(s, key, i)) return 'Limit reached: raise the ' + this.charms[i].why;
    if (!WonderGear.bagCount(s, this.charms[i].id)) return 'No ' + this.charms[i].name;
    return '';
  },
  useCharm(s, key, i, n = 1) {
    if (this.charmWhy(s, key, i)) return 0;
    const v = this.state(s), k = Math.min(n, WonderGear.bagCount(s, this.charms[i].id), this.limit(s, key, i) - this.used(s, key, i));
    WonderGear.bagTake(s, this.charms[i].id, k); (v.ch[key] ??= [0, 0, 0])[i] += k; return k;
  },
  // ---- Morphing (appearances bought with gold or free; Star Rites ones are counted in Rites.bonus)
  skins(s, key, list) {   // list: [{id, cost, rite}] (the UI passes companionChoices(key); bonus() builds its own)
    return list.filter(x => !x.rite && this.rarOf(x));
  },
  stars(s, key, id) { return 1 + (s.compup?.st?.[key + ':' + id] || 0); },
  morphStats(rar, stars) { const r = this.rars[rar]; return stars ? { attack: r.atk * stars, health: r.hp * stars, defense: r.def * stars, pct: r.pct * stars } : {}; },
  ascend(s, key, skin, owns) {
    if (!owns || skin.rite) return false;
    const st = this.stars(s, key, skin.id), gold = this.ascendGold(skin, st);
    if (st >= this.starMax || (s.gold || 0) < gold) return false;
    s.gold -= gold; const v = this.state(s); v.st[key + ':' + skin.id] = st; return true;
  },
  ownedSkins(s, key) {   // without app.js: the free first look + gold looks owned
    if (key === 'mount') {
      const own = ['silver-tabby', ...(s.mountsOwned || []).filter(id => id !== 'silver-tabby' && !(typeof Rites !== 'undefined' && Rites.skinOf?.(id)))];
      return [...new Set(own)].map(id => ({ id, cost: id === 'silver-tabby' ? 0 : 1500 }));
    }
    return (WonderGear.companionSkins[key] || []).filter(x => !x.rite && WonderGear.ownsCompanionSkin(s, key, x.id));
  },
  morphPct(s, key) { return this.ownedSkins(s, key).reduce((a, x) => a + (this.morphStats(this.rarOf(x), this.stars(s, key, x.id)).pct || 0), 0); },
  // ---- Equip
  pieceStats(p) {
    const q = this.quals[p.q], m = q.mul * p.t * (1 + this.enhStep * p.e), o = { };
    if (this.offense[p.i]) { o.attack = Math.round(10 * m); o.accuracy = +(0.5 * m).toFixed(1); }
    else { o.health = Math.round(100 * m); o.dodge = +(0.3 * m).toFixed(1); }
    return o;
  },
  pieceBase(p) { return this.pieceStats({ ...p, e: 0 }); },
  perfect(p) { if (p.q < 2) return null; const n = +(0.5 + 0.05 * p.t).toFixed(2); return this.offense[p.i] ? { attackPercent: n } : { healthPercent: n }; },
  score(p) { return p.t * this.quals[p.q].mul * (1 + this.enhStep * p.e) * 100 + p.q; },
  power(p) { const st = this.pieceStats(p); return Math.round((st.attack || 0) * 5 + (st.health || 0) / 3 + (st.accuracy || 0) * 12 + (st.dodge || 0) * 18 + (p.q === 2 ? 400 * p.t : 0)); },
  worn(s, key) { return this.state(s).eq[key] ||= [null, null, null, null, null, null]; },
  setCount(s, key) { return (s.compup?.eq?.[key] || []).filter(p => p && p.q === 2).length; },
  setPct(s, key) { const n = this.setCount(s, key); let pct = 0; for (const [k, p] of this.sets) if (n >= k) pct = p; return pct; },
  make(s, key, t, q, i) { const v = this.state(s); return { u: ++v.uid, k: key, i, t, q, e: 0 }; },
  // A new piece goes to the companion gear bag; a full bag smelts it at once.
  addPiece(s, p) {
    const v = this.state(s);
    if (v.bag.length >= this.bagMax) { WonderGear.bagAdd(s, 'compDust', this.smeltValue(p)); return false; }
    v.bag.push(p); return true;
  },
  dropGear(s, key, diff, rng = this.rng) {
    const odds = this.dropOdds[diff] || this.dropOdds[0], r = rng(); let q = 0, acc = 0;
    for (let k = 0; k < 3; k++) { acc += odds[k]; if (r < acc) { q = k; break; } q = k; }
    const t = Math.max(1, WonderGear.unlockedTier(s)), p = this.make(s, key, t, q, Math.floor(rng() * 6) % 6);
    this.addPiece(s, p); return p;
  },
  equip(s, u) {
    const v = this.state(s), k = v.bag.findIndex(p => p.u === u); if (k < 0) return false;
    const p = v.bag[k], w = this.worn(s, p.k), old = w[p.i];
    v.bag.splice(k, 1); w[p.i] = p; if (old) v.bag.push(old); return true;
  },
  unequip(s, key, i) {
    const v = this.state(s), w = this.worn(s, key); if (!w[i] || v.bag.length >= this.bagMax) return false;
    v.bag.push(w[i]); w[i] = null; return true;
  },
  fastEquip(s, key) {
    const v = this.state(s), w = this.worn(s, key); let n = 0;
    for (let i = 0; i < 6; i++) {
      const best = v.bag.filter(p => p.k === key && p.i === i).sort((a, b) => this.score(b) - this.score(a))[0];
      if (best && (!w[i] || this.score(best) > this.score(w[i]))) { this.equip(s, best.u); n++; }
    }
    return n;
  },
  smeltValue(p) { let d = this.quals[p.q].smelt + p.t; for (let e = 0; e < p.e; e++) d += this.enhCost(e); return d; },
  smelt(s, us) {
    const v = this.state(s), set = new Set(us); let d = 0, n = 0;
    v.bag = v.bag.filter(p => { if (!set.has(p.u)) return true; d += this.smeltValue(p); n++; return false; });
    WonderGear.bagAdd(s, 'compDust', d); return { n, dust: d };
  },
  // Spare pieces worse than what is worn in their place (Smelt picks them first).
  spares(s, key) { const w = this.worn(s, key); return this.state(s).bag.filter(p => p.k === key && p.q < 2 && w[p.i] && this.score(p) <= this.score(w[p.i])); },
  find(s, u) { const v = this.state(s); for (const k of this.keys) { const w = v.eq[k] || []; const i = w.findIndex(p => p && p.u === u); if (i >= 0) return { p: w[i], worn: true }; } const p = v.bag.find(p => p.u === u); return p ? { p, worn: false } : null; },
  enhanceWhy(s, u) { const f = this.find(s, u); if (!f) return 'Gone'; if (f.p.e >= this.quals[f.p.q].cap) return 'Max enhance'; if (WonderGear.bagCount(s, 'compDust') < this.enhCost(f.p.e)) return 'Not enough Spirit Dust'; return ''; },
  enhance(s, u, times = 1) { let n = 0; while (n < times && !this.enhanceWhy(s, u)) { const f = this.find(s, u); WonderGear.bagTake(s, 'compDust', this.enhCost(f.p.e)); f.p.e++; n++; } return n; },
  // Synthesize: three spare pieces of one slot, tier and quality (below Red) make one of the next quality.
  synthGroups(s) {
    const g = {};
    for (const p of this.state(s).bag) if (p.q < 2) (g[p.k + '|' + p.t + '|' + p.q] ??= []).push(p);
    return Object.entries(g).filter(([, l]) => l.length >= 3).map(([id, l]) => { const [k, t, q] = id.split('|'); return { id, k, t: +t, q: +q, n: l.length }; });
  },
  synth(s, id) {
    const v = this.state(s), [k, t, q] = id.split('|'), l = v.bag.filter(p => p.k === k && p.t === +t && p.q === +q && p.q < 2).sort((a, b) => a.e - b.e);
    if (l.length < 3) return null;
    const use = l.slice(0, 3), gone = new Set(use.map(p => p.u)); v.bag = v.bag.filter(p => !gone.has(p.u));
    WonderGear.bagAdd(s, 'compDust', use.reduce((a, p) => a + this.smeltValue(p) - this.quals[p.q].smelt - p.t, 0));   // enhancement comes back as dust
    const out = this.make(s, k, +t, +q + 1, use[0].i); v.bag.push(out); return out;
  },
  // Material Dungeon of a companion slot: charms, a Tierstone chance, a Sunblessed Charm chance and one gear piece a run.
  dungeonPay(s, key, diff, mul, rng = this.rng) {
    const items = {}, add = (id, n) => { if (n) { WonderGear.bagAdd(s, id, n); items[id] = (items[id] || 0) + n; } };
    add('charmDust', this.dungeon.charms[diff] * mul); add('charmMist', this.dungeon.charms[diff] * mul);
    let st = 0, sun = 0; for (let k = 0; k < mul; k++) { if (rng() < this.dungeon.stone[diff]) st++; if (rng() < this.dungeon.sun[diff]) sun++; }
    add('compStone', st); add('charmSun', sun);
    const gear = []; for (let k = 0; k < mul; k++) gear.push(this.dropGear(s, key, diff, rng));
    return { items, gear };
  },
  // ---- Stats
  slot(s, key) {   // this slot's own stats: level / tier growth + charms, times its slot %; plus gear and morphing
    const t = WonderGear.companionTypes[key], c = this.comp(s, key), pts = WonderGear.companionPoints(c), o = {};
    const add = (k, n) => { if (n) o[k] = (o[k] || 0) + n; };
    for (const [k, n] of Object.entries(t.growth)) add(k, n * pts);
    let pct = this.tierPct * (c.tier - 1);
    this.charms.forEach((ch, i) => { const u = this.used(s, key, i); for (const [k, n] of Object.entries(ch.give)) add(k, n * u); pct += (ch.pct || 0) * u; });
    pct += this.morphPct(s, key);
    const own = { ...o }, mult = pct / 100;
    for (const k of Object.keys(o)) o[k] = +(o[k] * (1 + mult)).toFixed(1);
    for (const x of this.ownedSkins(s, key)) { const m = this.morphStats(this.rarOf(x), this.stars(s, key, x.id)); add('attack', m.attack); add('health', m.health); add('defense', m.defense); }
    const gp = 1 + this.setPct(s, key) / 100;
    for (const p of s.compup?.eq?.[key] || []) {
      if (!p) continue;
      for (const [k, n] of Object.entries(this.pieceStats(p))) add(k, +(n * gp).toFixed(1));
      for (const [k, n] of Object.entries(this.perfect(p) || {})) add(k, n);
    }
    return { stats: o, pct, own };
  },
  // Part of the slot's stats that bonuses() (gear-data.js) does not already give: everything but the plain growth.
  bonus(s) {
    const b = {};
    for (const key of this.keys) {
      const t = WonderGear.companionTypes[key], pts = WonderGear.companionPoints(this.comp(s, key)), st = this.slot(s, key).stats;
      for (const [k, n] of Object.entries(st)) { const extra = n - (t.growth[k] || 0) * pts; if (extra) b[k] = +((b[k] || 0) + extra).toFixed(2); }
    }
    return b;
  },
  due(s, key) {
    const keys = key ? [key] : this.keys;
    return keys.some(k => !this.upgradeWhy(s, k) && WonderGear.bagCount(s, WonderGear.companionMat[k]) > 0 || !this.tierWhy(s, k) || this.charms.some((_, i) => !this.charmWhy(s, k, i)));
  },
  valid(v) {
    if (v === undefined) return true;
    const obj = x => x && typeof x === 'object' && !Array.isArray(x), int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
    const keyed = (o, f) => obj(o) && Object.entries(o).every(([k, n]) => this.keys.includes(k) && f(n));
    const piece = p => obj(p) && int(p.u, 1, 1e9) && this.keys.includes(p.k) && int(p.i, 0, 5) && int(p.t, 1, 99) && int(p.q, 0, 2) && int(p.e, 0, this.quals[p.q].cap);
    return obj(v) && keyed(v.x ?? {}, n => int(n, 0, 1e6)) && keyed(v.tp ?? {}, n => int(n, 0, 1e6))
      && keyed(v.ch ?? {}, a => Array.isArray(a) && a.length === 3 && a.every(n => int(n, 0, 1e6)))
      && obj(v.st ?? {}) && Object.entries(v.st ?? {}).every(([k, n]) => this.keys.includes(k.split(':')[0]) && int(n, 1, this.starMax - 1))
      && keyed(v.eq ?? {}, a => Array.isArray(a) && a.length === 6 && a.every((p, i) => p === null || piece(p) && p.i === i))
      && Array.isArray(v.bag ?? []) && (v.bag ?? []).length <= this.bagMax && (v.bag ?? []).every(piece)
      && int(v.uid ?? 0, 0, 1e9);
  }
};
if (typeof module !== 'undefined') module.exports = CompUp;

// COMPUP_UI ------------------------------------------------------------------------------------------------------------
const CU_LABEL = { attack: 'ATK', health: 'HP', defense: 'DEF', penetration: 'ARP', elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', accuracy: 'Accuracy', dodge: 'Dodge', attackPercent: 'ATK %', healthPercent: 'HP Bonus %' };
let cuRar = 'SR', cuSel = 0;
function cuGearArt(key, i) { const r = CompUp.keys.indexOf(key); return `<i class="cu-g" style="--cg:url('${artPath('compup-gear')}');background-position:${i * 20}% ${r * 20}%"></i>`; }
function cuTile(p, extra = '') { return `<span class="cu-tile q${p.q}" style="--qc:${CompUp.quals[p.q].col}">${cuGearArt(p.k, p.i)}<b>T${p.t}</b>${p.e ? `<em>+${p.e}</em>` : ''}${extra}</span>`; }
function cuNum(n) { return typeof fmtCompanion === 'function' ? fmtCompanion(n) : String(n); }
function cuRows(now, next) {
  const keys = [...new Set([...Object.keys(now), ...Object.keys(next || {})])];
  return keys.map(k => { const d = next ? +((next[k] || 0) - (now[k] || 0)).toFixed(1) : 0; return `<div><b>${CU_LABEL[k] || k}</b><span>${cuNum(now[k] || 0)}</span><em>${d > 0 ? '↑ ' + cuNum(d) : ''}</em></div>`; }).join('');
}
// Stats of the slot now and after one more level / tier (for the ↑ column).
function cuPreview(key, f) { const t = JSON.parse(JSON.stringify(S)); f(t); return CompUp.slot(t, key); }
function cuUpgradeBody(key) {
  const c = CompUp.comp(S, key), v = CompUp.state(S), mat = WonderGear.companionMat[key], have = WonderGear.bagCount(S, mat), need = CompUp.need(c.level), x = v.x[key] || 0;
  const now = CompUp.slot(S, key), nx = c.level < CompUp.lvMax ? cuPreview(key, t => { t.companions = { ...(t.companions || {}), [key]: { ...CompUp.comp(t, key), level: c.level + 1 } }; }) : null;
  const why = CompUp.upgradeWhy(S, key), gold = !have && c.level < CompUp.goldUnder;
  const charms = CompUp.charms.map((ch, i) => `<button class="cu-charm" onclick="cuCharmCard('${key}',${i})">${denPlain}${bagIcon(ch.id)}<b>${fmt(CompUp.used(S, key, i))}/${fmt(CompUp.limit(S, key, i))}</b>${!CompUp.charmWhy(S, key, i) ? '<i class="cu-dot"></i>' : ''}</button>`).join('');
  return { strip: `<div class="cu-charms"><small>Charms</small>${charms}<span class="cu-hint">Tap a charm: lasting stats, up to a limit that grows with the ${'level'}${''}</span></div>`,
    stats: cuRows(now.stats, nx && nx.stats) + `<div><b>${WonderGear.companionTypes[key].name} Stats</b><span>${cuNum(now.pct)}%</span><em></em></div>`,
    action: `<small>Lv. ${c.level} / ${CompUp.lvMax}</small><div class="cu-bar"><i style="width:${Math.min(100, x / need * 100)}%"></i><span>${x}/${need}</span></div>
      <div class="cu-act"><button class="cu-ess" onclick="bagOpen('i:${mat}')">${denPlain}${bagIcon(mat)}<b>${fmt(have)}</b></button>
      <span class="cu-btns"><button class="spirit-gold" onclick="cuUpgrade(1)" ${why ? 'disabled' : ''}>Upgrade</button><button onclick="cuUpgrade(10)" ${why ? 'disabled' : ''}>×10</button></span></div>
      <small class="cu-why">${why || (gold ? fmt(100 * c.level) + ' gold (no essence)' : 'Each ' + esc(WonderGear.bagItemById[mat].name) + ' +' + CompUp.essPts + ' points')}${!have && c.level >= CompUp.goldUnder ? ` · <a class="comp-matgo" onclick="playSection=0;matPick='${key}';go('cityGameplay')">Get more</a>` : ''}</small>` };
}
function cuTierBody(key) {
  const c = CompUp.comp(S, key), v = CompUp.state(S), have = WonderGear.bagCount(S, 'compStone'), need = CompUp.tierNeed(c.tier), x = v.tp[key] || 0;
  const now = CompUp.slot(S, key), nx = c.tier < CompUp.tierMax ? cuPreview(key, t => { t.companions = { ...(t.companions || {}), [key]: { ...CompUp.comp(t, key), tier: c.tier + 1 } }; }) : null;
  const why = CompUp.tierWhy(S, key);
  return { strip: '',
    stats: cuRows(now.stats, nx && nx.stats) + `<div><b>${WonderGear.companionTypes[key].name} Stats</b><span>${cuNum(now.pct)}%</span><em>${nx ? '↑ ' + CompUp.tierPct + '%' : ''}</em></div>`,
    action: `<small>T${c.tier} / T${CompUp.tierMax}${c.tier < CompUp.tierMax ? ' · needs Lv. ' + CompUp.tierLv(c.tier) : ''}</small><div class="cu-bar"><i style="width:${Math.min(100, x / need * 100)}%"></i><span>${x}/${need}</span></div>
      <div class="cu-act"><button class="cu-ess" onclick="bagOpen('i:compStone')">${denPlain}${bagIcon('compStone')}<b>${fmt(have)}</b></button><span class="cu-btns"><button class="spirit-gold" onclick="cuTier()" ${why ? 'disabled' : ''}>Tier-up</button></span></div>
      <small class="cu-why">${why || 'Each Spirit Tierstone +' + CompUp.stonePts + ' points'}</small>` };
}
function cuMorphBody(key, pick) {
  const rite = !!pick.rite, owns = companionOwns(key, pick.id), rar = rite ? (Rites.skinOf?.(pick.id)?.rar || 'ur').toUpperCase() : CompUp.rarOf(pick);
  let stats = '', action = '';
  if (rite) {
    const sk = Rites.skinOf?.(pick.id), t = sk ? Rites.skinTier(S, pick.id) : 0, st = sk ? Rites.skinStatsOf(sk) : {};
    stats = Object.entries(st).map(([k, n]) => `<div><b>${CU_LABEL[k] || k}</b><span>${cuNum(n * Math.max(1, t))}</span><em>${t < Rites.skinTiers ? '↑ ' + cuNum(n) : ''}</em></div>`).join('');
    action = `<span class="cu-stars">${Array.from({ length: Rites.skinTiers }, (_, i) => `<i class="${i < t ? 'on' : ''}">★</i>`).join('')}</span><small>${rar} · ${esc(pick.rite)} exclusive</small>${owns ? companionUseButton(key, pick) : ''}<small>Stars come from more copies in Star Rites</small>${owns ? '' : `<button class="spirit-gold" onclick="go('rites')">Star Rites</button>`}`;
  } else {
    const s0 = owns ? CompUp.stars(S, key, pick.id) : 0, now = CompUp.morphStats(rar, s0), nx = CompUp.morphStats(rar, Math.min(CompUp.starMax, s0 + 1));
    const label = WonderGear.companionTypes[key].name + ' Stats';
    stats = cuRows({ attack: now.attack || 0, health: now.health || 0, defense: now.defense || 0 }, s0 < CompUp.starMax ? { attack: nx.attack, health: nx.health, defense: nx.defense } : null) + `<div><b>${label}</b><span>${now.pct || 0}%</span><em>${s0 < CompUp.starMax ? '↑ ' + CompUp.rars[rar].pct + '%' : ''}</em></div>`;
    const gold = CompUp.ascendGold(pick, s0);
    action = `<span class="cu-stars">${Array.from({ length: CompUp.starMax }, (_, i) => `<i class="${i < s0 ? 'on' : ''}">★</i>`).join('')}</span>${companionUseButton(key, pick)}`
      + (owns ? `<button class="spirit-gold" onclick="cuAscend()" ${s0 >= CompUp.starMax || S.gold < gold ? 'disabled' : ''}>Ascend</button><small>${s0 >= CompUp.starMax ? 'All stars lit' : fmt(gold) + ' gold · one more copy'}</small>` : '');
  }
  return { stats, action, rar };
}
// The wear / buy button of the old Looks page, kept inside Morphing.
function companionUseButton(key, pick) {
  const owned = companionOwns(key, pick.id), inUse = companionWorn(key) === pick.id;
  if (inUse) return `<button onclick="companionAction('remove')">${key === 'mount' ? 'Dismount' : 'Take off'}</button>`;
  if (!owned && pick.rite) return '';
  return `<button onclick="companionAction('use')" ${!owned && S.gold < pick.cost ? 'disabled' : ''}>${owned ? (key === 'mount' ? 'Ride' : 'Wear') : 'Buy · ' + fmt(pick.cost)}</button>`;
}
function cuRarOf(key, x) { return x.rite ? (Rites.skinOf?.(x.id)?.rar || 'ur').toUpperCase() : CompUp.rarOf(x); }
function cuUpgrade(n) { if (CompUp.upgrade(S, companionKey, n)) { save(); toast('Lv. ' + CompUp.comp(S, companionKey).level); } cityCompanion(); }
function cuTier() { const up = CompUp.tierUp(S, companionKey); save(); if (up) resultShow({ win: true, title: 'Tier Up!', kicker: WonderGear.companionTypes[companionKey].name, stars: 3, body: `<p>T${CompUp.comp(S, companionKey).tier} · ${WonderGear.companionTypes[companionKey].name} Stats +${CompUp.tierPct}%</p>`, buttons: [['Confirm', 'gold', '']] }); else toast('Tierstones added'); cityCompanion(); }
function cuAscend() { const pick = companionPicked(companionKey); if (CompUp.ascend(S, companionKey, pick, companionOwns(companionKey, pick.id))) { save(); toast(pick.name + ' ' + CompUp.stars(S, companionKey, pick.id) + '★'); } cityCompanion(); }
function cuCharmCard(key, i) {
  const ch = CompUp.charms[i], why = CompUp.charmWhy(S, key, i), it = WonderGear.bagItemById[ch.id];
  const eff = Object.entries(ch.give).map(([k, n]) => (CU_LABEL[k] || k) + ' +' + n).join(', ') + (ch.pct ? ', ' + WonderGear.companionTypes[key].name + ' Stats +' + ch.pct + '%' : '');
  popup(`<div class="den-item cu-card"><div class="den-item-head">${bagIcon(ch.id)}<div><strong>${esc(ch.name)}</strong><small>In use ${fmt(CompUp.used(S, key, i))}/${fmt(CompUp.limit(S, key, i))} · you have ${fmt(WonderGear.bagCount(S, ch.id))}</small></div></div>
    <h4>Item Description</h4><p>Each charm used on your ${esc(WonderGear.companionTypes[key].name)} gives <b class="cu-g2">${eff}</b> for good.</p><p>The limit grows with the ${ch.why} (${ch.why === 'level' ? '2 a level' : '2 a tier'}).${it ? ' ' + esc(it.text.split('.').slice(-2).join('.')) : ''}</p>
    ${why ? `<p class="cu-red">${why}</p>` : ''}<div class="den-item-buy"><button class="spirit-gold" onclick="cuCharmUse('${key}',${i},1)" ${why ? 'disabled' : ''}>${denPlain}Use 1</button><button class="spirit-gold" onclick="cuCharmUse('${key}',${i},10)" ${why ? 'disabled' : ''}>${denPlain}Use 10</button><button class="spirit-gold" onclick="cuCharmUse('${key}',${i},1e6)" ${why ? 'disabled' : ''}>${denPlain}Use all</button></div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
function cuCharmUse(key, i, n) { const k = CompUp.useCharm(S, key, i, n); if (k) { save(); toast(CompUp.charms[i].name + ' ×' + k); } cityCompanion(); cuCharmCard(key, i); }

// ---- Equip page (replaces the stage, cards and panel of the room)
function cuEquipView(key) {
  const w = CompUp.worn(S, key), v = CompUp.state(S), names = CompUp.pieces[key], bag = v.bag.filter(p => p.k === key).sort((a, b) => CompUp.score(b) - CompUp.score(a));
  const slot = i => { const p = w[i]; return `<button class="cu-slot" onclick="${p ? `cuPiece(${p.u})` : `toast('No ${esc(names[i])} worn · Material Dungeons drop them')`}">${denPlain}${p ? cuTile(p) : `<span class="cu-tile empty">${cuGearArt(key, i)}<b>+</b></span>`}<small>${esc(names[i])}</small></button>`; };
  const set = CompUp.setCount(S, key), sp = CompUp.setPct(S, key);
  const cells = bag.map(p => { const better = !w[p.i] || CompUp.score(p) > CompUp.score(w[p.i]); return `<button class="cu-cell" onclick="cuPiece(${p.u})">${denPlain}${cuTile(p, better ? '<i class="cu-up">▲</i>' : '')}</button>`; }).join('');
  const empty = Math.max(0, 18 - bag.length);
  return `<div class="cu-eq"><div class="cu-col">${[0, 1, 2].map(slot).join('')}</div><div class="cu-mid">${companionStage(key, companionPicked(key))}<p class="cu-set">${CompUp.setName} ${set}/6${sp ? ' · gear +' + sp + '%' : ''}</p></div><div class="cu-col">${[3, 4, 5].map(slot).join('')}</div></div>
    <div class="cu-bag"><div class="cu-grid">${cells}${'<span class="cu-cell nil"></span>'.repeat(empty)}</div>
    <div class="cu-tools"><button class="spirit-gold" onclick="cuSmeltPop()">Smelt</button><button class="spirit-gold" onclick="cuFast()">Fast Equip</button><button class="spirit-gold" onclick="cuSynthPop()">Synthesize</button><span>${bagIcon('compDust')}<b>${fmt(WonderGear.bagCount(S, 'compDust'))}</b></span></div>
    <small class="cu-note">Orange and Red gear comes from the ${esc(WonderGear.companionTypes[key].name)}'s Material Dungeon; three of a quality make one of the next.</small></div>`;
}
function companionStage(key, pick) { return `<img class="comp-figure${key === 'elf' ? ' comp-float' : ''}" src="${key === 'mount' ? mountedLookPath(pick.id) : companionIcon(key, pick.id)}" alt="">`; }
function cuPiece(u) {
  const f = CompUp.find(S, u); if (!f) return; const p = f.p, q = CompUp.quals[p.q], base = CompUp.pieceBase(p), st = CompUp.pieceStats(p), pf = CompUp.perfect(p), key = p.k;
  const w = CompUp.worn(S, key)[p.i], ewhy = CompUp.enhanceWhy(S, u);
  const lines = Object.entries(base).map(([k, n]) => `<p>${CU_LABEL[k]} +${cuNum(n)}${st[k] > n ? ` <span class="cu-g2">(Enhance +${cuNum(+(st[k] - n).toFixed(1))})</span>` : ''}</p>`).join('');
  const sets = CompUp.sets.map(([n, pc]) => `<p class="${CompUp.setCount(S, key) >= n ? 'cu-g2' : 'cu-off'}">[${n} Pieces] ${esc(WonderGear.companionTypes[key].name)} Gear +${pc}%</p>`).join('');
  popup(`<div class="den-item cu-card cu-gear"><div class="den-item-head" style="--qc:${q.col}">${cuTile(p)}<div><strong>T${p.t} · ${esc(CompUp.pieces[key][p.i])}${p.e ? ' +' + p.e : ''}</strong><small>Gear Power ${fmt(CompUp.power(p))} · ${q.name} · Enhance ${p.e}/${q.cap}</small></div></div>
    <h4>Base Stats</h4>${lines}${pf ? `<h4>Perfect Stat</h4>${Object.entries(pf).map(([k, n]) => `<p class="cu-pf">★ ${CU_LABEL[k]} +${n}%</p>`).join('')}` : ''}
    ${p.q === 2 ? `<h4>Red · ${CompUp.setName} (${CompUp.setCount(S, key)}/6)</h4>${sets}` : ''}
    <p class="cu-foot">${esc(WonderGear.companionTypes[key].name)} <b>${p.t} Tier ${esc(CompUp.pieces[key][p.i])}</b></p>
    <div class="den-item-buy">${f.worn ? `<button onclick="cuUnequip('${key}',${p.i})">${denPlain}Unequip</button>` : `<button class="spirit-gold" onclick="cuEquip(${u})">${denPlain}${w ? 'Replace' : 'Equip'}</button>`}
    <button class="spirit-gold" onclick="cuEnh(${u},1)" ${ewhy ? 'disabled' : ''}>${denPlain}Enhance · ${bagIcon('compDust')}${CompUp.enhCost(p.e)}</button><button onclick="cuEnh(${u},10)" ${ewhy ? 'disabled' : ''}>${denPlain}×10</button>${f.worn ? '' : `<button onclick="cuSmeltOne(${u})">${denPlain}Smelt +${CompUp.smeltValue(p)}</button>`}</div>${ewhy && ewhy !== 'Max enhance' ? `<p class="cu-red">${ewhy}</p>` : ''}</div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
function cuEquip(u) { if (CompUp.equip(S, u)) save(); document.querySelector('#modal')?.close?.(); cityCompanion(); }
function cuUnequip(key, i) { if (CompUp.unequip(S, key, i)) save(); else toast('Gear bag is full'); document.querySelector('#modal')?.close?.(); cityCompanion(); }
function cuEnh(u, n) { const k = CompUp.enhance(S, u, n); if (k) { save(); toast('+' + k); } cityCompanion(); cuPiece(u); }
function cuSmeltOne(u) { const r = CompUp.smelt(S, [u]); save(); toast('Spirit Dust +' + r.dust); document.querySelector('#modal')?.close?.(); cityCompanion(); }
function cuFast() { const n = CompUp.fastEquip(S, companionKey); save(); toast(n ? n + ' piece' + (n > 1 ? 's' : '') + ' equipped' : 'Already wearing the best'); cityCompanion(); }
let cuSmeltQ = 1;
function cuSmeltPop() {
  const key = companionKey, v = CompUp.state(S), list = v.bag.filter(p => p.k === key && p.q <= cuSmeltQ && !(CompUp.worn(S, key)[p.i] == null && false));
  const pick = list.filter(p => { const w = CompUp.worn(S, key)[p.i]; return w && CompUp.score(p) <= CompUp.score(w); });
  const dust = pick.reduce((a, p) => a + CompUp.smeltValue(p), 0);
  popup(`<div class="cu-smelt"><h2>Smelt</h2><div class="cu-qs">${['Purple', 'Orange'].map((n, q) => `<button aria-pressed="${q === cuSmeltQ}" onclick="cuSmeltQ=${q};cuSmeltPop()">${denPlain}${n} or below</button>`).join('')}</div>
    <p>Pieces no better than the one worn in their place: <b>${pick.length}</b></p><div class="cu-grid">${pick.map(p => cuTile(p)).join('') || '<small>Nothing to smelt</small>'}</div>
    <p>Smelt to get ${bagIcon('compDust')} <b>${fmt(WonderGear.bagCount(S, 'compDust'))} + ${fmt(dust)}</b> Spirit Dust</p><div class="den-item-buy"><button class="spirit-gold" onclick="cuSmeltGo(${cuSmeltQ})" ${pick.length ? '' : 'disabled'}>${denPlain}Smelt</button></div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
function cuSmeltGo(q) {
  const key = companionKey, pick = CompUp.state(S).bag.filter(p => { const w = CompUp.worn(S, key)[p.i]; return p.k === key && p.q <= q && w && CompUp.score(p) <= CompUp.score(w); });
  const r = CompUp.smelt(S, pick.map(p => p.u)); save(); toast(r.n + ' smelted · Spirit Dust +' + r.dust); document.querySelector('#modal')?.close?.(); cityCompanion();
}
function cuSynthPop() {
  const gs = CompUp.synthGroups(S).filter(g => g.k === companionKey);
  popup(`<div class="cu-smelt"><h2>Synthesize</h2><p>Three spare pieces of one tier and quality make one piece of the next quality (Purple → Orange → Red). Enhancement comes back as Spirit Dust.</p>
    ${gs.map(g => `<div class="cu-syn">${cuTile({ k: g.k, i: 0, t: g.t, q: g.q, e: 0 })}<span>×${g.n}</span><b>→</b>${cuTile({ k: g.k, i: 0, t: g.t, q: g.q + 1, e: 0 })}<button class="spirit-gold" onclick="cuSynth('${g.id}')">${denPlain}Synthesize</button></div>`).join('') || '<p class="cu-off">No three spare pieces of one tier and quality yet.</p>'}</div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
function cuSynth(id) { const p = CompUp.synth(S, id); if (!p) return; save(); cityCompanion(); resultShow({ win: true, title: 'Synthesized!', kicker: CompUp.quals[p.q].name + ' gear', stars: p.q + 1, body: `<div class="bag-gains">${cuTile(p)}</div><p>T${p.t} ${esc(CompUp.pieces[p.k][p.i])}</p>`, buttons: [['Confirm', 'gold', '']] }); }
