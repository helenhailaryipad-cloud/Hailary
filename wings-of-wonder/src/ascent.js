'use strict';
// Ascent rooms (2026-12-07, user: "let's come up with our own; the principle is clear, they are all about the same"): five own
// systems for the empty part of the Level road, one every 100 levels from Lv. 1100: Starcrown 1100, Primal Heart 1200, Spirit
// Lantern 1300, Astral Grimoire 1400, Zodiac Wheel 1500. Each works like the Radiance / Soulforge rooms:
// - Upgrade: ONE level 0-1000, its essence +10 Blessing Points, `need(lv)` 19 + lv; three feeds (two plain with a limit of 10 a
//   level, one rare with 1 per ten levels that adds the room's Bonus %), five skills at Lv. 10 / 50 / 150 / 300 / 500 (+1 every
//   50). Room Bonus % (rare feed + SSR stars + Companion Privilege 7) multiplies the level and feed stats.
// - Morphing: a free basic look; two SSR looks (the room's own Material Dungeon and guardians), two UR and one MR (Star Rites
//   band `relic` only, gacha-only beauty rule); 20 stars, 11-20 drawn as little wings (user 2026-12-16; were moons), every star one copy and the whole activation again.
// - Its own Material Dungeon (`MatDun.list`, ids `asc-<room>`), Power Up row, Level road entry, bag items `<p>Essence`, feeds,
//   copies (art `forge-<id>`), stage art `ascent-<room>-<look>`, skills atlas `ascent-<room>-skills` (scripts/build-ascent-art.py).
// Optional save `S[room.save] {lv, pts, f{feed: used}, ms{lookId: stars}, look}` (validated by `AscentRoom.valid`). UI below
// ASCENT_UI. All numbers are placeholders (flat ~1/40 of the reference like the other rooms).
const AscentBase = {
  maxLv: 1000, essPts: 10, skillStep: 50, skillMax: 10, privPct: 7, starMax: 20,
  need(lv) { return 19 + lv; },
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
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.have(s, this.ess) < 1) return 'No ' + this.essName() + '. ' + this.dun.name + ' (Gameplay, Material) gives it.'; return ''; },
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
  fromOf(m) { return m.rar === 'SSR' ? this.dun.name + ' (Gameplay, Material) and dungeon guardians' : 'Star Rites'; },
  ascWhy(s, id) { const m = this.getLook(id); if (!m) return 'Unknown look.'; const st = this.stars(s, m.id); if (st >= this.starMax) return 'All stars lit.'; if (this.have(s, m.item) < 1) return 'Need 1 copy: ' + this.fromOf(m) + '.'; return ''; },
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
    return this.looks.some(m => !this.ascWhy(s, m.id));
  },
  // the room's Material Dungeon pays per run and difficulty 0-3 (the essence itself is MatDun's `mat`)
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall())) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; } else n = x[diff] * mul;
      if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; }
    }
    return out;
  },
  hall() {
    const plain = this.feeds.filter(f => !f.pct), rare = this.feeds.find(f => f.pct), ssr = this.looks.filter(m => m.rar === 'SSR');
    return { [plain[0].id]: [3, 5, 7, 10], [plain[1].id]: [3, 5, 7, 10], [rare.id]: [[.1, .15, .22, .3]], ...Object.fromEntries(ssr.map(m => [m.item, [[.05, .08, .12, .16]]])) };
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
      id: 'crown', save: 'scrown', name: 'Starcrown', lv: 1100, p: 'cr', bonusName: 'Crown Bonus', thing: 'crown',
      text: 'A crown floats over your hero: one level, crown gems, skills and morphing.',
      perLv: { attack: 6, crit: .01, accuracy: .01 },
      feeds: [{ id: 'crSun', name: 'Sunstone Facet', give: { attack: 4 } }, { id: 'crRoyal', name: 'Royal Diamond', give: { attack: 8, crit: .04 }, pct: 2 }, { id: 'crMoon', name: 'Moonstone Facet', give: { crit: .02 } }],
      skills: [{ name: 'Regal Strike', at: 10, fx: { damageBonus: .3 }, text: 'A golden blade of light falls with every crowned blow.' },
        { name: 'Crown of Thorns', at: 50, fx: { penetrationPercent: .5 }, text: 'Thorns of light pierce the foe\'s armour.' },
        { name: 'Sovereign Gaze', at: 150, fx: { accuracy: .3 }, text: 'The crown\'s eye never loses its target.' },
        { name: 'Golden Decree', at: 300, fx: { attackPercent: .5 }, text: 'A royal decree sharpens every strike.' },
        { name: 'Starfall Coronation', at: 500, fx: { crit: .3 }, text: 'Stars rain onto the crown and fire its strikes.' }],
      basic: { id: 'gilded', name: 'Gilded Circlet' },
      looks: [['thornrose', 'Thornrose Crown', 'SSR'], ['frostspire', 'Frostspire Diadem', 'SSR'], ['phoenix', 'Phoenix Crown', 'UR'], ['abyssal', 'Abyssal Tiara', 'UR'], ['tenstars', 'Crown of Ten Stars', 'MR']],
      dun: { name: 'Crownspire Vault', short: 'Crownspire' }
    },
    heart: {
      id: 'heart', save: 'pheart', name: 'Primal Heart', lv: 1200, p: 'ph', bonusName: 'Heart Bonus', thing: 'heart',
      text: 'An elemental heart beats beside you: element power, cores, skills and morphing.',
      perLv: { elementalAttack: 4, elementalDefense: 4, health: 60 },
      feeds: [{ id: 'phEmber', name: 'Ember Core', give: { elementalAttack: 3 } }, { id: 'phPrism', name: 'Prism Core', give: { elementalAttack: 6, elementalDefense: 6 }, pct: 2 }, { id: 'phTide', name: 'Tide Core', give: { elementalDefense: 3 } }],
      skills: [{ name: 'Kindle', at: 10, fx: { elementalAttackPercent: .5 }, text: 'Fire wakes in the heart and burns in every element strike.' },
        { name: 'Riptide', at: 50, fx: { elementalDefensePercent: .5 }, text: 'A tide of water rises around her and dulls element blows.' },
        { name: 'Gale Pulse', at: 150, fx: { dodge: .3 }, text: 'A pulse of wind lifts her out of harm.' },
        { name: 'Stoneblood', at: 300, fx: { healthPercent: .5 }, text: 'Earth hardens her blood and body.' },
        { name: 'Fourfold Storm', at: 500, fx: { damageBonus: .5 }, text: 'All four elements break out of the heart at once.' }],
      basic: { id: 'pebble', name: 'Pebble Heart' },
      looks: [['ember', 'Ember Heart', 'SSR'], ['tide', 'Tide Heart', 'SSR'], ['thunder', 'Thunder Heart', 'UR'], ['verdant', 'Verdant Heart', 'UR'], ['fourwinds', 'Heart of the Four Winds', 'MR']],
      dun: { name: 'Primal Rift', short: 'Primal Rift' }
    },
    lantern: {
      id: 'lantern', save: 'slantern', name: 'Spirit Lantern', lv: 1300, p: 'ln', bonusName: 'Lantern Bonus', thing: 'lantern',
      text: 'A spirit lantern lights your way: HP and guard, flames, skills and morphing.',
      perLv: { health: 150, defense: 3, dodge: .01, critResistance: .01 },
      feeds: [{ id: 'lnWisp', name: 'Wisp Flame', give: { health: 60 } }, { id: 'lnSoul', name: 'Soul Candle', give: { health: 120, defense: 6 }, pct: 2 }, { id: 'lnWick', name: 'Ward Wick', give: { defense: 3 } }],
      skills: [{ name: 'Guiding Light', at: 10, fx: { damageReduction: .5 }, text: 'The lantern\'s beam turns part of every blow aside.' },
        { name: 'Wisp Mend', at: 50, fx: { healthPercent: .5 }, text: 'A green wisp mends her wounds.' },
        { name: 'Lantern Ward', at: 150, fx: { defensePercent: .5 }, text: 'A ring of lantern light hardens her armour.' },
        { name: 'Will-o\'-Wisp', at: 300, fx: { dodge: .3 }, text: 'Dancing wisps lead foes astray.' },
        { name: 'Eternal Vigil', at: 500, fx: { critResistance: .3 }, text: 'The flame never goes out; nothing catches her off guard.' }],
      basic: { id: 'paper', name: 'Paper Lantern' },
      looks: [['lotus', 'Lotus Lantern', 'SSR'], ['frost', 'Frost Lantern', 'SSR'], ['sunbird', 'Sunbird Lantern', 'UR'], ['ghostfire', 'Ghostfire Lantern', 'UR'], ['thousand', 'Lantern of a Thousand Souls', 'MR']],
      dun: { name: 'Lanternlight Marsh', short: 'Lantern Marsh' }
    },
    tome: {
      id: 'tome', save: 'grimoire', name: 'Astral Grimoire', lv: 1400, p: 'gm', bonusName: 'Grimoire Bonus', thing: 'grimoire',
      text: 'A spellbook of stars floats open beside you: attack and armour piercing, pages, skills and morphing.',
      perLv: { attack: 5, penetration: 3, critDamage: .02 },
      feeds: [{ id: 'gmSeal', name: 'Runic Seal', give: { attack: 4 } }, { id: 'gmChapter', name: 'Celestial Chapter', give: { attack: 8, penetration: 6 }, pct: 2 }, { id: 'gmPage', name: 'Inkstar Page', give: { penetration: 3 } }],
      skills: [{ name: 'Arcane Verse', at: 10, fx: { damageBonus: .3 }, text: 'Glowing letters burst from the pages at every strike.' },
        { name: 'Piercing Glyph', at: 50, fx: { penetrationPercent: .5 }, text: 'A glyph spear finds the gap in any armour.' },
        { name: 'Starquill Barrage', at: 150, fx: { critDamage: 1 }, text: 'Quills of starlight fly with her critical hits.' },
        { name: 'Page Ward', at: 300, fx: { damageReduction: .3 }, text: 'Pages wheel round her and catch the blows.' },
        { name: 'Final Chapter', at: 500, fx: { attackPercent: .5 }, text: 'The last chapter opens in a burst of gold.' }],
      basic: { id: 'primer', name: 'Apprentice Primer' },
      looks: [['verdant', 'Verdant Codex', 'SSR'], ['tidebound', 'Tidebound Tome', 'SSR'], ['ember', 'Ember Grimoire', 'UR'], ['void', 'Void Codex', 'UR'], ['stars', 'The Book of Stars', 'MR']],
      dun: { name: 'Astral Library', short: 'Astral Library' }
    },
    zodiac: {
      id: 'zodiac', save: 'zodiac', name: 'Zodiac Wheel', lv: 1500, p: 'zd', bonusName: 'Zodiac Bonus', thing: 'wheel',
      text: 'The last road: a wheel of the twelve star signs turns behind you and raises every stat.',
      perLv: { attack: 4, health: 100, penetration: 2, defense: 2 },
      feeds: [{ id: 'zdStar', name: 'Star Dust', give: { attack: 3 } }, { id: 'zdSun', name: 'Sun Fragment', give: { attack: 6, health: 120 }, pct: 2 }, { id: 'zdMoon', name: 'Moon Dust', give: { health: 60 } }],
      skills: [{ name: 'Ram\'s Charge', at: 10, fx: { attackPercent: .5 }, text: 'A golden ram charges ahead of her strikes.' },
        { name: 'Crab Shell', at: 50, fx: { defensePercent: .5 }, text: 'A shell of starlight closes over her armour.' },
        { name: 'Lion\'s Roar', at: 150, fx: { damageBonus: .3 }, text: 'A lion of light roars with every blow.' },
        { name: 'Scales of Fate', at: 300, fx: { critResistance: .3 }, text: 'The scales weigh every hit and keep her steady.' },
        { name: 'Twelve Stars Aligned', at: 500, fx: { healthPercent: .5 }, text: 'All twelve signs line up and fill her with light.' }],
      basic: { id: 'bronze', name: 'Bronze Starwheel' },
      looks: [['aries', 'Aries Wheel', 'SSR'], ['pisces', 'Pisces Wheel', 'SSR'], ['leo', 'Leo Wheel', 'UR'], ['scorpio', 'Scorpio Wheel', 'UR'], ['twelve', 'Wheel of the Twelve Heavens', 'MR']],
      dun: { name: 'Starwheel Observatory', short: 'Observatory' }
    }
  },
  // stats of the looks for every room (reference / 40 like Radiance): SSR, UR, MR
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
  c.looks = c.looks.map(([id, name, rar]) => ({ id, name, rar, item: P + cap(id), stats: { ...ASCENT.lookStats[rar] } }));
  // late rooms open when the hero is already many times stronger than at Radiance (Lv. 600): flat stats x `ASCENT.mul[room]`
  // (2026-12-15, 365-day sim: at Radiance scale Starcrown gave 1.7% of power after 115 days); percent lines unchanged
  const m = ASCENT.mul[key], up = o => { for (const k of ASCENT.flat) if (o[k]) o[k] = Math.round(o[k] * m); };
  up(c.perLv); for (const f of c.feeds) up(f.give); for (const l of c.looks) up(l.stats);
  c.items = {
    [c.ess]: { id: c.ess, name: c.name + ' Essence', kind: c.name + ' Material', rarity: 'p', text: 'Raises the ' + c.name + '\'s Blessing Points by 10. Use it in the ' + c.name + ' room. ' + c.dun.name + ' (Gameplay, Material) gives it.' },
    ...Object.fromEntries(c.feeds.map(f => [f.id, { id: f.id, name: f.name, kind: c.name + ' Material', rarity: f.pct ? 'r' : 'o', text: 'Use in the ' + c.name + ' room for good: ' + Object.entries(f.give).map(([k, n]) => (typeof WG_STAT !== 'undefined' && WG_STAT[k] || k) + ' +' + n).join(', ') + (f.pct ? ', ' + c.bonusName + ' +' + f.pct + '%. Limit: 1 per ten ' + c.name + ' levels.' : '. Limit: 10 per ' + c.name + ' level.') + ' ' + c.dun.name + ' gives it.' }])),
    ...Object.fromEntries(c.looks.map(m => [m.item, { id: m.item, name: m.name, kind: c.name + ' Look · ' + m.rar, rarity: m.rar === 'SSR' ? 'o' : 'r', text: 'Activates the ' + m.rar + ' ' + c.thing + ' ' + m.name + ' in the ' + c.name + ' room (Morphing); one more copy lights a star (up to 20), each star adds its stats once more. ' + (m.rar === 'SSR' ? c.dun.name + ' and dungeon guardians.' : 'Only from Star Rites.') }]))
  };
  Object.setPrototypeOf(c, AscentBase);
  c.screen = key + 'Room'; ASCENT.screens[c.screen] = key;
  c.dunId = 'asc-' + key; ASCENT.byDun[c.dunId] = c;
}
// bag items, the Material Dungeons and the Star Rites prizes (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const c of ASCENT.all()) for (const it of Object.values(c.items)) if (!WonderGear.bagItemById[it.id]) { const x = { ...it, mat: true, art: true, asc: c.id }; WonderGear.bagItems.push(x); WonderGear.bagItemById[it.id] = x; }
if (typeof MatDun !== 'undefined') for (const c of ASCENT.all()) if (!MatDun.list.some(d => d.id === c.dunId)) {
  const o = c.lv, at = k => Math.min(1500, o + 50 * k);
  MatDun.list.push({ id: c.dunId, mat: c.ess, name: c.dun.name, short: c.dun.short, what: c.name, open: [o, at(1), at(2), at(3)], mats: [3, 5, 8, 12], art: 'ascent-' + c.id + '-' + c.looks[0].id, btn: [c.name, c.id + "RoomOpen('up','cityGameplay')"] });
}
if (typeof Rites !== 'undefined') for (const [rite, keys] of Object.entries(ASCENT.rites)) {
  const l = Rites.relicBy[rite] ||= [];
  for (const k of keys) for (const m of ASCENT.get(k).looks) if (m.rar !== 'SSR' && !l.some(([id]) => id === m.item)) l.push([m.item, m.rar === 'MR' ? 1 : 2]);
  for (const k of keys) for (const m of ASCENT.get(k).looks) Rites.values[m.item] ??= m.rar === 'MR' ? 6000 : m.rar === 'UR' ? 2000 : 600;
}
if (typeof module !== 'undefined') module.exports = ASCENT;


// ---------------------------------------------------------------------------------------------------- ASCENT_UI
// Screens `<room>Room`: the Soulforge room's look (wg-* / sf-*): the object floating on the stage, Upgrade (skills, feeds, stats ▲,
// Blessing bar, essence) and Morphing (SSR / UR / MR), a switch between the five Ascent rooms at the bottom.
let ascTab = 'up', ascRar = 'SSR', ascSel = '', ascFrom = 'home', ascKey = 'crown';
function ascOpen(key, tab, from) {
  const c = ASCENT.get(key); if (!c) return; if (tab) ascTab = tab;
  const here = typeof screen !== 'undefined' ? screen : '';
  if (!ASCENT.screens[here]) ascFrom = from || here || 'home';
  if (ascKey !== key) { ascSel = ''; ascRar = 'SSR'; } ascKey = key; go(c.screen);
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
function ascSwitch(here) {
  return `<div class="wg-rooms as-rooms">${ASCENT.all().map(c => `<button class="${here === c.id ? 'on' : ''}" onclick="${here === c.id ? '' : c.id + "RoomOpen('up')"}">${denPlain}${c.name}${c.due(S) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
}
function showAscent(key) {
  const c = ASCENT.get(key || ascKey); ascKey = c.id; c.state(S);
  const lv = c.level(S), v = c.data(S), all = wgCP(c.bonus(S));
  if (ascTab === 'morph' && !c.looks.some(m => m.id === ascSel && m.rar === ascRar)) { const l = c.looks.filter(m => m.rar === ascRar); ascSel = (l.find(m => c.stars(S, m.id)) || l[0]).id; }
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="ascBack()" aria-label="Back">‹</button><b class="wg-ribbon">${c.name}</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const m = ascTab === 'morph' ? c.getLook(ascSel) : null, st = m ? c.stars(S, m.id) : 0, shown = m ? m.id : c.look(S);
  const title = m ? `${st ? st + '-star ' : ''}${m.name}` : `Lv.${lv} ${c.lookName(shown)}`;
  const moon = st > 10, starRow = m ? `<div class="wg-stars ${moon ? 'ag-moons' : ''}">${Array.from({ length: 10 }, (_, i) => `<i class="${i < (moon ? st - 10 : st) ? 'on' : ''}">${moon ? wingPip() : '★'}</i>`).join('')}</div>` : '';
  const worn = c.look(S) === shown, owns = shown === c.basic.id || c.stars(S, shown);
  const stage = `<div class="wg-stage sf-stage as-stage as-${c.id}"><h2>${title}</h2>${starRow}<b class="wg-cp">⚔ ${fmt(m ? wgCP(c.lookStats(m.id, Math.max(1, st))) : all)}</b><img class="wg-art sf-art as-art" src="${ascArt(c, shown)}" alt="">
    <div class="wg-side">${owns ? `<button class="wg-tf ${worn ? 'on' : ''}" onclick="ascWear('${shown}')">${denPlain}<span>${worn ? 'Shown' : 'Transform'}</span></button>` : ''}<button class="wg-priv ${c.privOn(S) ? 'on' : ''}" onclick="${c.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege Bonus</small><b>${c.privPct}%</b><em>${c.privOn(S) ? 'Active' : 'Go Now'}</em></button></div></div>`;
  const body = ascTab === 'morph' ? ascMorphPanel(c) : ascUpPanel(c, lv, v);
  const upDue = lv < c.maxLv && c.have(S, c.ess) || c.feeds.some(f => !c.feedWhy(S, f.id)), mDue = c.looks.some(x => !c.ascWhy(S, x.id));
  $('#main').innerHTML = `<section class="wg-room sf-room as-room">${top}${stage}${body}
   <div class="wg-tabs"><button class="${ascTab === 'up' ? 'on' : ''}" onclick="ascTab='up';showAscent()">${denPlain}Upgrade${upDue ? '<i class="wg-dot"></i>' : ''}</button><button class="${ascTab === 'morph' ? 'on' : ''}" onclick="ascTab='morph';showAscent()">${denPlain}Morphing${mDue ? '<i class="wg-dot"></i>' : ''}</button></div>${ascSwitch(c.id)}</section>`;
}
function ascUpPanel(c, lv, v) {
  const now = c.growth(S, lv), next = lv < c.maxLv ? c.growth(S, lv + 1) : null, need = c.need(lv), pts = v.pts || 0;
  const skills = c.skills.map((k, i) => { const n = c.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="ascSkill(${i})" aria-label="${k.name}">${denPlain}${ascSkillIcon(c, i)}<small>Lv.${n || k.at}</small></button>`; }).join('');
  const feeds = c.feeds.map(f => `<button class="wg-fe" onclick="ascFeedPop('${f.id}')">${denPlain}${bagIcon(f.id)}<small>Lv.${fmt(c.used(S, f.id))}</small>${!c.feedWhy(S, f.id) ? '<i class="wg-dot"></i>' : ''}</button>`).join('');
  const rows = Object.keys(c.perLv).map(k => `<li><span>${ascStat(c, k)}</span><b>${ascVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${ascVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const p0 = c.pct(S), why = c.upgradeWhy(S), ess = c.have(S, c.ess);
  return `<div class="wg-panel"><div class="wg-row1"><div class="wg-skills">${skills}</div><div class="wg-feathers">${feeds}</div></div>
   <div class="wg-row2"><ul class="wg-stats">${rows}${p0 ? `<li class="wg-pc"><span>${c.bonusName}</span><b>+${+p0.toFixed(2)}%</b></li>` : ''}</ul>
    <div class="wg-lv"><p><b>Lv.${lv}</b><span>${lv >= c.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= c.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${c.ess}')">${denPlain}${bagIcon(c.ess)}<b>${fmt(ess)}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="ascUpgrade()">${denPlain}Upgrade</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Each ${c.essName()}: +${c.essPts} Blessing Points</p>`}</div></div></div>`;
}
function ascMorphPanel(c) {
  const tabs = `<div class="wg-rar">${['SSR', 'UR', 'MR'].map(r => `<button class="${ascRar === r ? 'on' : ''}" onclick="ascRar='${r}';ascSel='';showAscent()">${denPlain}${r}${c.looks.some(x => x.rar === r && !c.ascWhy(S, x.id)) ? '<i class="wg-dot"></i>' : ''}</button>`).join('')}</div>`;
  const m = c.getLook(ascSel), st = c.stars(S, m.id), have = c.have(S, m.item), need = c.need2(m.id, st), now = c.lookStats(m.id, Math.max(1, st)), up = st && st < c.starMax;
  const cards = c.looks.filter(x => x.rar === ascRar).map(x => { const s2 = c.stars(S, x.id); return `<button class="wg-card sf-card r-${x.rar.toLowerCase()} ${x.id === m.id ? 'sel' : ''} ${s2 ? '' : 'locked'}" onclick="ascSel='${x.id}';showAscent()">${denPlain}<i class="wg-rr">${x.rar}</i>${c.look(S) === x.id ? '<i class="wg-used">used</i>' : ''}<img src="${ascArt(c, x.id)}" alt=""><b>${x.name}</b><small>${s2 ? s2 + '★' : x.rar === 'SSR' ? c.dun.short : 'Star Rites'}</small>${!c.ascWhy(S, x.id) ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const rows = Object.keys(m.stats).map(k => `<li><span>${ascStat(c, k)}</span><b>${st ? ascVal(k, now[k]) : '+' + ascVal(k, now[k])}</b>${up ? `<em>▲ ${ascVal(k, m.stats[k])}</em>` : ''}</li>`).join('');
  const why = c.ascWhy(S, m.id);
  return `<div class="wg-panel sd-mp">${tabs}<div class="wg-cards">${cards}</div>
   <div class="wg-row2"><ul class="wg-stats ${Object.keys(m.stats).length > 5 ? 'sd-many' : ''}">${rows}</ul>
    <div class="wg-lv"><p><b>${st ? st + ' / ' + c.starMax + ' ★' : 'Not activated'}</b></p>
     <div class="wg-up"><button class="wg-ess" onclick="bagOpen('i:${m.item}')">${denPlain}${bagIcon(m.item)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need || '—'}</b></button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="ascAscend('${m.id}')">${denPlain}${st ? 'Ascend' : 'Activate'}</button></div>
     ${m.rar !== 'SSR' && why && !why.startsWith('All') ? `<button class="sd-go" onclick="go('rites')">${denPlain}Get it: Star Rites ›</button>` : `<p class="wg-why ${why ? '' : 'ok'}">${why || (st ? 'Each star adds its stats once more' : 'Activates it for good: its full stats')}</p>`}</div></div></div>`;
}
function ascUpgrade() { const c = ASCENT.get(ascKey), lv0 = c.level(S), n = c.upgrade(S); if (!n) return toast(c.upgradeWhy(S) || 'Nothing to do'); save(); showAscent(); toast(c.level(S) > lv0 ? c.name + ' Lv.' + c.level(S) + '!' : '+' + n * c.essPts + ' Blessing Points'); }
function ascAscend(id) {
  const c = ASCENT.get(ascKey), st0 = c.stars(S, id); if (!c.ascend(S, id)) return toast(c.ascWhy(S, id));
  save(); showAscent(); const m = c.getLook(id);
  resultShow({ title: st0 ? 'Star Lit!' : c.name + ' Look Activated!', kicker: m.name, stars: Math.min(3, Math.ceil((st0 + 1) / 3.4)), body: `<div class="wg-res"><img src="${ascArt(c, id)}" alt=""><p>${st0 + 1} / ${c.starMax} ★ · ⚔ ${fmt(wgCP(c.lookStats(id, st0 + 1)))}</p></div>`, buttons: [['Confirm', 'gold', '']], win: true });
}
function ascWear(id) { const c = ASCENT.get(ascKey); if (!c.wear(S, id)) return toast('Not activated yet'); save(); showAscent(); toast(c.lookName(id) + ' shown'); }
function ascFeedPop(id) {
  const c = ASCENT.get(ascKey), f = c.feed(id), it = WonderGear.bagItemById[id], have = c.have(S, id), left = c.feedLeft(S, id), why = c.feedWhy(S, id);
  const gv = Object.entries(f.give).map(([k, n]) => `${ascStat(c, k)} +${ascVal(k, n)}`).join(', ') + (f.pct ? `, ${c.bonusName} +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(c.used(S, id))}/${fmt(c.cap(f, c.level(S)))}</small></div></div>
   <p>After use, for good: <b>${gv}</b>. The higher the ${c.name} level, the higher the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · ${c.dun.name} (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="ascFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="ascFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function ascFeed(id, n) { const c = ASCENT.get(ascKey), k = c.useFeed(S, id, n); if (!k) return toast(c.feedWhy(S, id)); save(); $('#modal').close(); showAscent(); toast('Used ' + k + ' × ' + c.feed(id).name); }
function ascSkill(i) {
  const c = ASCENT.get(ascKey), k = c.skills[i], lv = c.level(S), n = c.skillLv(lv, k), fx = mul => Object.entries(k.fx).map(([key, x]) => `${ascStat(c, key)} +${ascVal(key, x * mul)}`).join(', ');
  const nextAt = n ? (n < c.skillMax ? k.at + n * c.skillStep : 0) : k.at;
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${ascSkillIcon(c, i)}<div><b>${k.name}</b><small>${n ? 'Lv.' + n + ' / ' + c.skillMax : 'Opens at ' + c.name + ' Lv.' + k.at}</small></div></div><p>${k.text}</p>
   <p>${n ? 'Now: <b>' + fx(n) + '</b>' : 'Lv.1: <b>' + fx(1) + '</b>'}</p>${nextAt ? `<p class="wg-small">Next level at ${c.name} Lv.${nextAt}: ${fx(n + 1)}</p>` : '<p class="wg-small">Highest level.</p>'}</div>`);
  $('#modal').classList.add('bw-pop');
}

// Spare look copies (2026-12-15, one-year sim: SSR copies of the room looks piled past their top star, e.g. 200+ Lotus Heart).
// A copy beyond what the look still needs for its last star can be dismantled into that room's essence: Blessing Points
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
