'use strict';
// Ascent rooms (2026-12-07, user: "let's come up with our own; the principle is clear, they are all about the same"): five own
// systems for the empty part of the Level road, at `lv`: Starcrown, Primal Heart, Spirit
// Lantern 1300, Astral Grimoire 1400, Zodiac Wheel 1500. Each works like the Sunring / Starforge rooms:
// - Upgrade: ONE level 0-1000, its essence +10 Glow Points, `need(lv)` 19 + lv; three feeds (two plain with a limit of 10 a
//   level, one rare with 1 per ten levels that adds the room's Bonus %), five skills at Lv. 10 / 50 / 150 / 300 / 500 (+1 every
//   50). Room Bonus % (rare feed + SSR stars + Companion Privilege 7) multiplies the level and feed stats.
// - Looks: a free basic look; two SSR looks (the room's own Material Dungeon), two UR and one MR (Star Rites
//   band `relic` only, gacha-only beauty rule); 20 stars, 11-20 drawn as little wings (user 2026-12-16; were moons), every star one copy and the whole activation again.
// - Its own Material Dungeon (`MatDun.list`, ids `asc-<room>`), Power Up row, Level road entry, bag items `<p>Essence`, feeds,
//   copies (art `forge-<id>`), stage art `ascent-<room>-<look>`, skills atlas `ascent-<room>-skills` (scripts/build-ascent-art.py).
// Optional save `S[room.save] {lv, pts, f{feed: used}, ms{lookId: stars}, look}` (validated by `AscentRoom.valid`). UI below
// ASCENT_UI. All numbers are placeholders (flat ~1/40 of the reference like the other rooms).
const AscentBase = {
  maxLv: 1000, essPts: 10, skillStep: 45, skillMax: 10, privPct: 7, starMax: 20,
  need(lv) { return 19 + lv + Math.floor(lv / 45); },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.[this.save]; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s[this.save] ??= {}; const v = s[this.save]; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; v.ms ??= {}; return v; },
  level(s) { const n = this.data(s).lv; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  used(s, id) { return this.data(s).f?.[id] || 0; },
  stars(s, id) { return this.data(s).ms?.[id] || 0; },
  look(s) { const l = this.data(s).look; return l && this.stars(s, l) ? l : this.basic.id; },
  getLook(id) { return this.looks.find(m => m.id === id || m.item === id); },
  lookName(id) { return id === this.basic.id ? this.basic.name : (this.getLook(id) || {}).name || this.basic.name; },
  feed(id) { return this.feeds.find(f => f.id === id); },
  cap(f, lv) { return f.pct ? Math.min(2499, Math.ceil(lv / 10)) : Math.min(9999, 10 * lv); },
  skillLv(lv, k) { return lv < k.at ? 0 : Math.min(this.skillMax, 1 + Math.floor((lv - k.at) / this.skillStep)); },
  need2(id, st) { return st < this.starMax ? 1 : 0; },
  privOn(s) { return typeof CompUp !== 'undefined' && CompUp.privOn(s); },
  pct(s) {
    const h = this.feeds.find(f => f.pct); let p = this.used(s, h.id) * h.pct + (this.privOn(s) ? this.privPct : 0);
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st && m.stats.roomPct) p += m.stats.roomPct * st; }
    return Math.round(p * 100) / 100;
  },
  growth(s, lv = this.level(s)) {
    const out = {}, add = (o, k) => { for (const [key, n] of Object.entries(o)) out[key] = (out[key] || 0) + n * k; };
    WonderScale.lvAdd(out, this.perLv, lv); for (const f of this.feeds) add(f.give, this.used(s, f.id));
    const m = 1 + this.pct(s) / 100; for (const k of Object.keys(out)) out[k] = Math.round(out[k] * m * 100) / 100;
    return out;
  },
  skillStats(lv) { const out = {}; for (const k of this.skills) { const n = this.skillLv(lv, k); if (n) for (const [key, x] of Object.entries(k.fx)) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  lookStats(id, st) { const m = this.getLook(id), out = {}; for (const [k, n] of Object.entries(m.stats)) out[k] = st ? Math.round(n * st * 100) / 100 : 0; return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) if (k !== 'roomPct') out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.[this.save]) return out;
    add(this.growth(s)); add(this.skillStats(this.level(s)));
    for (const m of this.looks) { const st = this.stars(s, m.id); if (st) add(this.lookStats(m.id, st)); }
    return out;
  },
  essName() { return this.items[this.ess].name; },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No ' + this.essName() + '.'; return ''; },
  upgrade(s) {
    if (this.upgradeWhy(s)) return 0;
    const v = this.state(s), lv0 = v.lv; let spent = 0;
    while (v.lv === lv0 && v.lv < this.maxLv && this.have(s, this.ess) > 0) {
      this.take(s, this.ess, 1); spent++; v.pts += this.essPts;
      while (v.lv < this.maxLv && v.pts >= this.need(v.lv)) { v.pts -= this.need(v.lv); v.lv++; }
    }
    if (v.lv >= this.maxLv) v.pts = 0;
    return spent;
  },
  feedLeft(s, id) { const f = this.feed(id); return f ? Math.max(0, this.cap(f, this.level(s)) - this.used(s, id)) : 0; },
  feedWhy(s, id) { const f = this.feed(id); if (!f) return 'Unknown item.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.feedLeft(s, id) < 1) return 'Limit reached: raise the ' + this.name + ' level for more.'; return ''; },
  useFeed(s, id, n = 1) {
    if (this.feedWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.feedLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  fromOf(m) { return m.rar === 'SSR' ? this.dun.name + ' and dungeon guardians' : 'Star Rites'; },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown look.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; if (this.have(s, m.item) < 1) return 'Need 1 copy.'; return ''; },
  ascend(s, id) {
    if (this.ascWhy(s, id)) return false;
    const m = this.getLook(id), st = this.stars(s, m.id), v = this.state(s);
    this.take(s, m.item, 1); v.ms[m.id] = st + 1; if (!st && !v.look) v.look = m.id;
    return true;
  },
  wear(s, id) { if (id !== this.basic.id && !this.stars(s, id)) return false; this.state(s).look = id; return true; },
  due(s) {
    if (!s) return false;
    if (this.level(s) < this.maxLv && this.have(s, this.ess) > 0) return true;
    if (this.feeds.some(f => !this.feedWhy(s, f.id))) return true;
    return this.looks.some(m => globalThis.WonderGear.lookCan(this, s, m));
  },
  // the room's Material Dungeon pays per run and difficulty 0-3 (the essence itself is MatDun's `mat`)
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall())) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) n += globalThis.WonderGear.dropRoll(x[0][diff], rng); } else n = x[diff] * mul;
      if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; }
    }
    return out;
  },
  hall() {
    const plain = this.feeds.filter(f => !f.pct), rare = this.feeds.find(f => f.pct), ssr = this.looks.filter(m => m.rar === 'SSR');
    return { [plain[0].id]: [3, 5, 7, 10], [plain[1].id]: [3, 5, 7, 10], [rare.id]: [[.1, .15, .22, .3]], ...Object.fromEntries(ssr.map(m => [m.item + 'Sh', [[.4, .64, .96, 1.28]]])) };
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!int(v.lv) || v.lv > this.maxLv || !int(v.pts) || (v.lv < this.maxLv ? v.pts >= this.need(v.lv) : v.pts !== 0)) return false;
    if (!v.f || typeof v.f !== 'object' || !Object.entries(v.f).every(([k, n]) => this.feed(k) && int(n) && n <= this.cap(this.feed(k), v.lv))) return false;
    if (!v.ms || typeof v.ms !== 'object' || !Object.entries(v.ms).every(([k, n]) => this.looks.some(m => m.id === k) && int(n) && n >= 1 && n <= this.starMax)) return false;
    if (v.look !== undefined && !(v.look === this.basic.id || v.ms[v.look])) return false;
    return true;
  }
};
const ASCENT = {
  order: ['crown', 'heart', 'lantern', 'tome', 'zodiac'],
  rooms: {
    crown: {
      id: 'crown', save: 'scrown', name: 'Starcrown', lv: 1085, p: 'cr', bonusName: 'Crown Bonus', thing: 'crown',
      text: 'A crown floats over your hero: one level, crown gems, skills and looks.',
      perLv: { attack: 6, crit: .01, accuracy: .01 },
      feeds: [{ id: 'crSun', name: 'Sunstone Facet', give: { attack: 4 } }, { id: 'crRoyal', name: 'Royal Diamond', give: { attack: 8, crit: .04 }, pct: 2 }, { id: 'crMoon', name: 'Moonstone Facet', give: { crit: .02 } }],
      skills: [{ name: 'Regal Strike', at: 8, fx: { damageBonus: .3 }, text: 'A golden blade of light falls with every crowned blow.' },
        { name: 'Crown of Thorns', at: 45, fx: { penetrationPercent: .5 }, text: 'Thorns of light pierce the foe\'s armour.' },
        { name: 'Sovereign Gaze', at: 135, fx: { accuracy: .3 }, text: 'The crown\'s eye never loses its target.' },
        { name: 'Golden Decree', at: 275, fx: { attackPercent: .5 }, text: 'A royal decree sharpens every strike.' },
        { name: 'Starfall Coronation', at: 460, fx: { crit: .3 }, text: 'Stars rain onto the crown and fire its strikes.' }],
      basic: { id: 'gilded', name: 'Gilded Circlet' },
      looks: [['thornrose', 'Thornrose Crown', 'SSR'], ['frostspire', 'Frostspire Diadem', 'SSR'], ['phoenix', 'Phoenix Crown', 'UR'], ['abyssal', 'Abyssal Tiara', 'UR'], ['tenstars', 'Crown of Ten Stars', 'MR']],
      dun: { name: 'Crownspire Vault', short: 'Crownspire' }
    },
    heart: {
      id: 'heart', save: 'pheart', name: 'Primal Heart', lv: 1190, p: 'ph', bonusName: 'Heart Bonus', thing: 'heart',
      text: 'An elemental heart beats beside you: element power, cores, skills and looks.',
      perLv: { elementalAttack: 4, elementalDefense: 4, health: 60 },
      feeds: [{ id: 'phEmber', name: 'Ember Core', give: { elementalAttack: 3 } }, { id: 'phPrism', name: 'Prism Core', give: { elementalAttack: 6, elementalDefense: 6 }, pct: 2 }, { id: 'phTide', name: 'Tide Core', give: { elementalDefense: 3 } }],
      skills: [{ name: 'Kindle', at: 8, fx: { elementalAttackPercent: .5 }, text: 'Fire wakes in the heart and burns in every element strike.' },
        { name: 'Riptide', at: 45, fx: { elementalDefensePercent: .5 }, text: 'A tide of water rises around her and dulls element blows.' },
        { name: 'Gale Pulse', at: 135, fx: { dodge: .3 }, text: 'A pulse of wind lifts her out of harm.' },
        { name: 'Stoneblood', at: 275, fx: { healthPercent: .5 }, text: 'Earth hardens her blood and body.' },
        { name: 'Fourfold Storm', at: 460, fx: { damageBonus: .5 }, text: 'All four elements break out of the heart at once.' }],
      basic: { id: 'pebble', name: 'Pebble Heart' },
      looks: [['ember', 'Ember Heart', 'SSR'], ['tide', 'Tide Heart', 'SSR'], ['thunder', 'Thunder Heart', 'UR'], ['verdant', 'Verdant Heart', 'UR'], ['fourwinds', 'Heart of the Four Winds', 'MR']],
      dun: { name: 'Primal Rift', short: 'Primal Rift' }
    },
    lantern: {
      id: 'lantern', save: 'slantern', name: 'Spirit Lantern', lv: 1290, p: 'ln', bonusName: 'Lantern Bonus', thing: 'lantern',
      text: 'A spirit lantern lights your way: HP and guard, flames, skills and looks.',
      perLv: { health: 150, defense: 3, dodge: .01, critResistance: .01 },
      feeds: [{ id: 'lnWisp', name: 'Wisp Flame', give: { health: 60 } }, { id: 'lnSoul', name: 'Soul Candle', give: { health: 120, defense: 6 }, pct: 2 }, { id: 'lnWick', name: 'Ward Wick', give: { defense: 3 } }],
      skills: [{ name: 'Guiding Light', at: 8, fx: { damageReduction: .5 }, text: 'The lantern\'s beam turns part of every blow aside.' },
        { name: 'Wisp Mend', at: 45, fx: { healthPercent: .5 }, text: 'A green wisp mends her wounds.' },
        { name: 'Lantern Ward', at: 135, fx: { defensePercent: .5 }, text: 'A ring of lantern light hardens her armour.' },
        { name: 'Will-o\'-Wisp', at: 275, fx: { dodge: .3 }, text: 'Dancing wisps lead foes astray.' },
        { name: 'Eternal Vigil', at: 460, fx: { critResistance: .3 }, text: 'The flame never goes out; nothing catches her off guard.' }],
      basic: { id: 'paper', name: 'Paper Lantern' },
      looks: [['lotus', 'Lotus Lantern', 'SSR'], ['frost', 'Frost Lantern', 'SSR'], ['sunbird', 'Sunbird Lantern', 'UR'], ['ghostfire', 'Ghostfire Lantern', 'UR'], ['thousand', 'Lantern of a Thousand Souls', 'MR']],
      dun: { name: 'Lanternlight Marsh', short: 'Lantern Marsh' }
    },
    tome: {
      id: 'tome', save: 'grimoire', name: 'Astral Grimoire', lv: 1385, p: 'gm', bonusName: 'Grimoire Bonus', thing: 'grimoire',
      text: 'A spellbook of stars floats open beside you: attack and armour piercing, pages, skills and looks.',
      perLv: { attack: 5, penetration: 3, critDamage: .02 },
      feeds: [{ id: 'gmSeal', name: 'Runic Seal', give: { attack: 4 } }, { id: 'gmChapter', name: 'Celestial Chapter', give: { attack: 8, penetration: 6 }, pct: 2 }, { id: 'gmPage', name: 'Inkstar Page', give: { penetration: 3 } }],
      skills: [{ name: 'Arcane Verse', at: 8, fx: { damageBonus: .3 }, text: 'Glowing letters burst from the pages at every strike.' },
        { name: 'Piercing Glyph', at: 45, fx: { penetrationPercent: .5 }, text: 'A glyph spear finds the gap in any armour.' },
        { name: 'Starquill Barrage', at: 135, fx: { critDamage: 1 }, text: 'Quills of starlight fly with her critical hits.' },
        { name: 'Page Ward', at: 275, fx: { damageReduction: .3 }, text: 'Pages wheel round her and catch the blows.' },
        { name: 'Final Chapter', at: 460, fx: { attackPercent: .5 }, text: 'The last chapter opens in a burst of gold.' }],
      basic: { id: 'primer', name: 'Apprentice Primer' },
      looks: [['verdant', 'Verdant Codex', 'SSR'], ['tidebound', 'Tidebound Tome', 'SSR'], ['ember', 'Ember Grimoire', 'UR'], ['void', 'Void Codex', 'UR'], ['stars', 'The Book of Stars', 'MR']],
      dun: { name: 'Astral Library', short: 'Astral Library' }
    },
    zodiac: {
      id: 'zodiac', save: 'zodiac', name: 'Zodiac Wheel', lv: 1480, p: 'zd', bonusName: 'Zodiac Bonus', thing: 'wheel',
      text: 'The last road: a wheel of the twelve star signs turns behind you and raises every stat.',
      perLv: { attack: 4, health: 100, penetration: 2, defense: 2 },
      feeds: [{ id: 'zdStar', name: 'Star Dust', give: { attack: 3 } }, { id: 'zdSun', name: 'Sun Fragment', give: { attack: 6, health: 120 }, pct: 2 }, { id: 'zdMoon', name: 'Moon Dust', give: { health: 60 } }],
      skills: [{ name: 'Ram\'s Charge', at: 8, fx: { attackPercent: .5 }, text: 'A golden ram charges ahead of her strikes.' },
        { name: 'Crab Shell', at: 45, fx: { defensePercent: .5 }, text: 'A shell of starlight closes over her armour.' },
        { name: 'Lion\'s Roar', at: 135, fx: { damageBonus: .3 }, text: 'A lion of light roars with every blow.' },
        { name: 'Scales of Fate', at: 275, fx: { critResistance: .3 }, text: 'The scales weigh every hit and keep her steady.' },
        { name: 'Twelve Stars Aligned', at: 460, fx: { healthPercent: .5 }, text: 'All twelve signs line up and fill her with light.' }],
      basic: { id: 'bronze', name: 'Bronze Starwheel' },
      looks: [['aries', 'Aries Wheel', 'SSR'], ['pisces', 'Pisces Wheel', 'SSR'], ['leo', 'Leo Wheel', 'UR'], ['scorpio', 'Scorpio Wheel', 'UR'], ['twelve', 'Wheel of the Twelve Heavens', 'MR']],
      dun: { name: 'Starwheel Observatory', short: 'Observatory' }
    }
  },
  // stats of the looks for every room (reference / 40 like Sunring): SSR, UR, MR
  lookStats: { SSR: { attack: 30, health: 300, penetration: 15, defense: 15, roomPct: 5 }, UR: { attack: 120, health: 1200, penetration: 60, defense: 60, roomPct: 10 }, MR: { attack: 1200, health: 12000, penetration: 600, defense: 600, attackPercent: 4.5, healthPercent: 4.5 } },
  // Star Rites: which rite shows which UR / MR (band `relic`), and their prize values
  rites: { moon: ['crown', 'lantern'], star: ['tome', 'zodiac'], ember: ['heart'], bloom: ['lantern', 'heart'] },
  get(id) { return this.rooms[id]; },
  all() { return this.order.map(k => this.rooms[k]); },
  bonus(s) { const out = {}; for (const r of this.all()) for (const [k, n] of Object.entries(r.bonus(s))) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; return out; },
  valid(s) { return this.all().every(r => r.valid(s[r.save])); },
  mul: { crown: 4, heart: 5, lantern: 6, tome: 7, zodiac: 8 },
  flat: ['attack', 'health', 'defense', 'penetration', 'elementalAttack', 'elementalDefense'],
  screens: {}, byDun: {}
};
for (const key of ASCENT.order) {
  const c = ASCENT.rooms[key], P = c.p, cap = t => t[0].toUpperCase() + t.slice(1);
  c.ess = P + 'Essence';
  // Ember Heart / Tide Heart had the id of Ember Core / Tide Core: every core in the bag counted as a copy of the look (found 2027-01-01)
  c.looks = c.looks.map(([id, name, rar]) => ({ id, name, rar, item: P + cap(id) + (c.feeds.some(f => f.id === P + cap(id)) ? 'Look' : ''), stats: { ...ASCENT.lookStats[rar] } }));
  // late rooms open when the hero is already many times stronger than at Sunring (Lv. 600): flat stats x `ASCENT.mul[room]`
  // (2026-12-15, 365-day sim: at Sunring scale Starcrown gave 1.7% of power after 115 days); percent lines unchanged
  const m = ASCENT.mul[key], up = o => { for (const k of ASCENT.flat) if (o[k]) o[k] = Math.round(o[k] * m); };
  up(c.perLv); for (const f of c.feeds) up(f.give); for (const l of c.looks) up(l.stats);
  c.items = {
    [c.ess]: { id: c.ess, name: c.name + ' Essence', kind: c.name + ' Material', rarity: 'p', text: '+10 Glow Points for the ' + c.name + ' level. From ' + c.dun.name + ' (Material).' },
    ...Object.fromEntries(c.feeds.map(f => [f.id, { id: f.id, name: f.name, kind: c.name + ' Material', rarity: f.pct ? 'r' : 'o', text: Object.entries(f.give).map(([k, n]) => (typeof WG_STAT !== 'undefined' && WG_STAT[k] || (typeof WonderGear !== 'undefined' && WonderGear.labels || {})[k] || k) + ' +' + n).join(', ') + (f.pct ? ', ' + c.bonusName + ' +' + f.pct + '% for good; limit 1 per 10 levels.' : ' for good; limit 10 a level.') + ' From ' + c.dun.name + '.' }])),
    ...Object.fromEntries(c.looks.map(m => [m.item, { id: m.item, ...(m.item.endsWith('Look') ? { img: 'ascent-' + key + '-' + m.id } : {}), name: m.name, kind: c.name + ' Look · ' + m.rar, rarity: m.rar === 'SSR' ? 'o' : 'r', text: 'Unlocks this ' + m.rar + ' ' + c.thing + ' look; each copy adds a star (max 20). ' + (m.rar === 'SSR' ? c.dun.name + '.' : 'Star Rites only.') }]))
  };
  Object.setPrototypeOf(c, AscentBase);
  c.screen = key + 'Room'; ASCENT.screens[c.screen] = key;
  c.dunId = 'asc-' + key; ASCENT.byDun[c.dunId] = c;
}
// bag items, the Material Dungeons and the Star Rites prizes (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const c of ASCENT.all()) for (const it of Object.values(c.items)) if (!WonderGear.bagItemById[it.id]) { const x = { ...it, mat: true, art: true, asc: c.id }; for (const y of / SSR$/.test(x.kind) ? [x, WonderGear.addShard(x)] : [x]) { WonderGear.bagItems.push(y); WonderGear.bagItemById[y.id] = y; } }
if (typeof MatDun !== 'undefined') for (const c of ASCENT.all()) if (!MatDun.list.some(d => d.id === c.dunId)) {
  const o = c.lv, at = k => Math.min(1500, o + [0, 40, 95, 160][k]);
  MatDun.list.push({ id: c.dunId, mat: c.ess, name: c.dun.name, short: c.dun.short, what: c.name, open: [o, at(1), at(2), at(3)], mats: [3, 5, 8, 12], art: 'ascent-' + c.id + '-' + c.looks[0].id, btn: [c.name, c.id + "RoomOpen('up','cityGameplay')"] });
}
if (typeof Rites !== 'undefined') for (const [rite, keys] of Object.entries(ASCENT.rites)) {
  const l = Rites.relicBy[rite] ||= [];
  for (const k of keys) for (const m of ASCENT.get(k).looks) if (m.rar !== 'SSR' && !l.some(([id]) => id === m.item)) l.push([m.item, m.rar === 'MR' ? 1 : 2]);
  for (const k of keys) for (const m of ASCENT.get(k).looks) Rites.values[m.item] ??= m.rar === 'MR' ? 6000 : m.rar === 'UR' ? 2000 : 600;
}
if (typeof module !== 'undefined') module.exports = ASCENT;


// ---------------------------------------------------------------------------------------------------- ASCENT_UI
// Screens `<room>Room`: the Starforge room's look (wg-* / sf-*): the object floating on the stage, Upgrade (skills, feeds, stats ▲,
// Blessing bar, essence) and Looks (SSR / UR / MR), a switch between the five Ascent rooms at the bottom.
let ascTab = 'up', ascSel = '', ascFrom = 'home', ascKey = 'crown';
function ascOpen(key, tab, from) {
  const c = ASCENT.get(key); if (!c) return; if (tab) ascTab = tab;
  const here = typeof screen !== 'undefined' ? screen : '';
  if (!ASCENT.screens[here]) ascFrom = from || here || 'home';
  if (ascKey !== key) ascSel = ''; ascKey = key; go(c.screen);
}
function crownRoomOpen(tab, from) { ascOpen('crown', tab, from); }
function heartRoomOpen(tab, from) { ascOpen('heart', tab, from); }
function lanternRoomOpen(tab, from) { ascOpen('lantern', tab, from); }
function tomeRoomOpen(tab, from) { ascOpen('tome', tab, from); }
function zodiacRoomOpen(tab, from) { ascOpen('zodiac', tab, from); }
function ascBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet'].includes(ascFrom) ? ascFrom : 'home'); }
function ascArt(c, id) { return artPath('ascent-' + c.id + '-' + id); }
function ascSkillIcon(c, i) { return `<i class="wg-sk" style="background-image:url('${artPath('ascent-' + c.id + '-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
function ascStat(c, k) { return k === 'roomPct' ? c.bonusName : (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF' }[k] || k; }
function ascVal(k, n) { return k === 'roomPct' ? +n.toFixed(2) + '%' : wgVal(k, n); }
function ascBar(here) { return ASCENT.all().map(c => `<button class="${here === c.id ? 'on' : ''}"${here !== c.id && c.due(S) ? ' data-mk="1"' : ''} onclick="${here === c.id ? '' : c.id + "RoomOpen('up')"}">${denPlain}${c.name}</button>`).join(''); }
function ascO() {
  const c = ASCENT.get(ascKey);
  return grmOf({ id: c.id, title: c.name, R: c, tab: ascTab, sel: ascSel, pick: id => { ascSel = id; }, show: 'showAscent', tv: 'ascTab', sv: 'ascSel', back: 'ascBack()', f: { up: 'ascUpgrade', asc: 'ascAscend', wear: 'ascWear', card: 'ascFeedPop', feed: 'ascFeed', skill: 'ascSkill' }, art: id => ascArt(c, id), icon: i => ascSkillIcon(c, i), stat: k => ascStat(c, k), val: ascVal, dun: c.dunId,
    get: m => m.rar === 'SSR' ? null : ['Star Rites', "go('rites')"], bar: ascBar(c.id) });
}
function showAscent(key) { const c = ASCENT.get(key || ascKey); ascKey = c.id; c.state(S); grmShow(ascO()); }
function ascUpgrade() { grmUp(ascO()); }
function ascAscend(id) { grmAsc(ascO(), id); }
function ascWear(id) { grmWear(ascO(), id); }
function ascFeedPop(id) { grmCard(ascO(), id); }
function ascFeed(id, n) { grmFeed(ascO(), id, n); }
function ascSkill(i) { grmSkill(ascO(), i); }

// Spare look copies (2026-12-15, one-year sim: SSR copies of the room looks piled past their top star, e.g. 200+ Lotus Heart).
// A copy beyond what the look still needs for its last star can be dismantled into that room's essence: Glow Points
// `Spares.pts` SSR 200 / UR 600 / MR 1500 / SP 1500 per copy, paid in whole essences (room `essPts`). Bag item card "Dismantle".
// Rules only, no save fields. Placeholders.
const Spares = {
  pts: { SSR: 200, UR: 600, MR: 1500, SP: 1500 },
  rooms() { const t = n => { try { return eval(n); } catch { return null; } }; return [...['WingRoom', 'SoulRoom', 'HolyRoom', 'AegisRoom', 'DragonRoom', 'AuraRoom', 'RadRoom'].map(t).filter(Boolean), ...ASCENT.all()]; },   // top-level consts are not globalThis properties
  find(item) { for (const r of this.rooms()) { const m = (r.looks || r.morph || []).find(x => x.item === item); if (m) return { r, m }; } return null; },
  needAt(r, m, st) { return r.need2 ? r.need2(m.id, st) : (r.ascNeed?.[st] || 0); },
  left(s, r, m) { let n = 0; for (let st = r.stars(s, m.id); st < r.starMax; st++) n += this.needAt(r, m, st); return n; },
  spare(s, item) { const f = this.find(item); if (!f) return 0; return Math.max(0, f.r.have(s, item) - this.left(s, f.r, f.m)); },
  worth(item, n) { const f = this.find(item); if (!f) return 0; return Math.floor(n * (this.pts[f.m.rar] || 200) / (f.r.essPts || 10)); },
  dismantle(s, item, n) {
    const f = this.find(item), k = Math.min(n ?? Infinity, this.spare(s, item)); if (!f || k < 1) return null;
    const e = this.worth(item, k); if (e < 1) return null;
    f.r.take(s, item, k); globalThis.WonderGear.bagAdd(s, f.r.ess, e); return { used: k, ess: f.r.ess, n: e };
  },
};
globalThis.Spares = Spares;
