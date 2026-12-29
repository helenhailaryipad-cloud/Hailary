'use strict';
// Resource Realms (2026-11-27, user: "in that game there are very many different dungeons that each give something";
// then twelve photos of the reference's boss halls). Own design and names: eight realms, each pays ONE kind of
// resource. Thirty floors, four bosses on each floor (power need rises with floor and boss). An entry sends Reina through
// the floor's ready bosses (the chosen one first, then focused ones); every defeat fills her Rage by `rage`, at 100 she
// leaves. A defeated boss respawns after `respawnMs`. The first defeat of each boss pays double; when all four bosses
// of a floor have fallen once, the next floor opens. Merge spends several entries on one run for that many times the
// loot. Sweep repeats the best fully cleared floor. 2 free entries a UTC day per realm (+ up to 3 bought with prisms).
// Bosses too strong for her power are skipped; a run that defeats nobody keeps its entries.
// Optional save field S.realms {day, used{id:n}, bought{id:n}, best{id:floor}, beat{id:{floor:mask}},
// dead{id:{"f.b":time}}, focus["id:f.b"], log[{t,id,f,k,m,r}]}. All numbers are placeholders.
// Thirty floors since 2026-12-26 (ten were finished in one to three weeks, then nothing ever grew): floors 11-30 climb `lateStep` 45 hero levels each
// (the last realm's last floor stands at Lv. 1120) and pay half a step more a floor (`rlPay`), so floor 30 pays about twice floor 10.
const rlPay = f => f <= 10 ? f : 10 + (f - 10) / 2;
const Realms = {
  free: 2, buyMax: 3, buyPrice: 30, paidMax: 6, floors: 30, lateFrom: 10, lateStep: 45, lateBoss: 10, bosses: 4, rage: 25, respawnMs: 10 * 60e3, logMax: 20, focusMax: 12,
  share: [.2, .25, .25, .3],
  list: [
    { id: 'gold', name: 'Gold Vault', gives: 'Gold', base: 1200, art: 'guardian-t9', reward: f => ({ gold: 1500 + 700 * rlPay(f) }) },
    { id: 'crystal', name: 'Crystal Mine', gives: 'Crystals', base: 1300, art: 'guardian-t12', reward: f => ({ stone: 20 + 10 * rlPay(f) }) },
    { id: 'gem', name: 'Gem Grotto', gives: 'Gems', base: 1500, art: 'guardian-t15', reward: f => ({ gem: 2 + Math.floor(rlPay(f)) }) },
    { id: 'essence', name: 'Essence Spring', gives: 'Essence', base: 1600, art: 'guardian-t18', reward: f => ({ essence: 4 + 2 * rlPay(f), synthesis: f >= 3 ? Math.ceil((rlPay(f) - 2) / 3) : 0 }) },
    { id: 'shard', name: 'Starfall Ruins', gives: 'Star shards', base: 1700, art: 'guardian-t21', reward: f => ({ shard: 3 + 2 * rlPay(f) }) },
    { id: 'seal', name: 'Seal Sanctum', gives: 'Talent seals', base: 1800, art: 'guardian-t24', reward: f => ({ seals: 40 + 20 * rlPay(f) }) },
    { id: 'beast', name: 'Beast Lair', gives: 'Pet eggs', base: 2000, art: 'guardian-t27', reward: f => ({ gold: 300 * rlPay(f), items: { petegg: f >= 25 ? 4 : f >= 15 ? 3 : f >= 6 ? 2 : 1 } }) },
    { id: 'wish', name: 'Wish Garden', gives: 'Wish Tickets', base: 2200, paid: 2000, art: 'guardian-t30', reward: f => ({ items: { wish: 1 + Math.floor(rlPay(f) / 3) } }) },
    // Gear halls (2026-12-07, user photos of the reference's six boss halls: "then one gear dungeon, then another and another,
    // now six"). Guardian Hunt is the first (equipment); these open one after another by hero level (`lv`). Their floors are
    // the gear tiers T1-T31 (a tier opens at its level, no floor order), four bosses a tier at Lv. tier start + 0 / 10 / 25 / 35
    // (`gearLv`, level decides, not power); `free` entries a day. Solo Sanctum is personal: one boss a run, no respawn
    // timers, its whole reward every run (better quality odds). Moonless Deep drops Necklaces & Amulets, Starwoven Labyrinth
    // set stones of the tier, Runebound Vault Titan rune caskets, Dawnmind Ruins dream reliquaries.
    { id: 'solo', name: 'Solo Sanctum', gives: 'High drop rate', gear: true, lv: 52, free: 5, personal: true, arches: true, prefix: 'Lone',
      ranks: [[1, .5], [10, .22], [2, .28]], reward: f => ({ gold: 600 + 150 * f, gear: 2, items: { chest1: 1 } }) },
    { id: 'deep', name: 'Moonless Deep', gives: 'Necklace & Amulet', gear: true, lv: 105, free: 3, prefix: 'Abyssal', slots: ['necklace', 'amulet'],
      ranks: [[1, .72], [10, .12], [2, .16]], reward: f => ({ gold: 500 + 120 * f, gear: 4 }) },
    { id: 'maze', name: 'Starwoven Labyrinth', gives: 'Set stones', gear: true, lv: 210, free: 5, prefix: 'Starlost', each: true,
      reward: f => ({ gold: 400 + 100 * f, items: { [f < 7 ? 'setAurora' : f < 12 ? 'setStar' : f < 16 ? 'setMoon' : 'setSun']: 1 + Math.floor(f / 10) } }) },
    { id: 'rune', name: 'Runebound Vault', gives: 'Titan runes', gear: true, lv: 315, free: 5, prefix: 'Runebound', each: true,
      reward: f => ({ gold: 400 + 100 * f, items: { titanSeal: 1 } }) },
    { id: 'dawn', name: 'Dawnmind Ruins', gives: 'Dream gear', gear: true, lv: 905, free: 6, prefix: 'Dawnborn', each: true,
      reward: f => ({ gold: 500 + 120 * f, items: { mindChest: 1 } }) },
    // second wave (2026-12-07, seven more photos of the reference's halls: pet gear, totem gear, dragon soul gear, element
    // gear, the three-times-a-week Lost Realm = our Forgotten Realm, avatar gear, parasite material): each pays the
    // materials of one of OUR systems.
    { id: 'pet', name: 'Spirit Pet Haven', gives: 'Pet gear', gear: true, lv: 145, free: 5, prefix: 'Haven', each: true,
      reward: f => ({ gold: 400 + 100 * f, shard: 2 + Math.floor(f / 4), items: { petTreat: 2 + Math.floor(f / 5), badgeOre: 1 } }) },
    { id: 'totem', name: 'Wildtotem Ruins', gives: 'Companion gear', gear: true, lv: 245, free: 5, prefix: 'Totem', each: true,
      reward: f => ({ gold: 400 + 100 * f, items: { compDust: 2 + Math.floor(f / 4), compGearStone: 1 } }) },
    { id: 'element', name: 'Elemental Shoals', gives: 'Element sigils', gear: true, lv: 630, free: 3, rooms: true, mul: 5 / 3, prefix: 'Tidal', each: true,
      reward: f => { const g = Math.min(8, 1 + Math.floor(f / 5)); return { gold: 400 + 100 * f, items: { ['gemW' + g]: 1, ['gemG' + g]: 1 } }; } },
    { id: 'mirage', name: 'Mirage Gallery', gives: 'Relic dust', gear: true, lv: 515, free: 5, prefix: 'Mirage', each: true,
      reward: f => ({ gold: 400 + 100 * f, items: { relicDust: 3 + Math.floor(f / 4) } }) },
    { id: 'isle', name: 'Wildheart Isle', gives: 'Evolution material', gear: true, lv: 610, free: 4, prefix: 'Wild', each: true,
      reward: f => ({ gold: 400 + 100 * f, items: { spiritEmber: 1 + Math.floor(f / 10), petTreat: 2 } }) },
    { id: 'wyrm', name: 'Wyrmsoul Ruins', gives: 'Dragon soul gear', gear: true, lv: 1015, free: 5, prefix: 'Wyrmsoul', each: true,
      reward: f => ({ gold: 500 + 120 * f, items: { sdStone: 1 + Math.floor(f / 8), sdVirid: 1, sdOcean: 1 } }) },
  ],
  // the boss pictures the game already has; realms draw their floor bosses from them in turn
  pool: [['mistwood', 'Thornwing Guardian'], ['guardian-t7', 'Jade Antlerwolf'], ['moonfall', 'The Hollow Moon'], ['guardian-t8', 'Sapphire Bastion'],
    ['emberpeak', 'Ashen Crown'], ['guardian-t9', 'Ruby Gryphon'], ['coral', 'Pearlfin Empress'], ['guardian-t10', 'Gilded Serpent'],
    ['frost', 'Snowbell Matriarch'], ['guardian-t11', 'Amethyst Dreamwing'], ['honey', 'Honeythorn King'], ['guardian-t12', 'Coral Hydra'],
    ['storm', 'Tempest Roc'], ['guardian-t13', 'Glacier Mammoth'], ['crystal', 'Prism Antler'], ['guardian-t14', 'Ember Mantis'],
    ['sunspire', 'Aurelion the Dawnkeeper'], ['guardian-t15', 'Mossback Tusk'], ['guardian-t16', 'Moonveil Fox'], ['guardian-t17', 'Pearlclaw'],
    ['guardian-t18', 'Obsidian Minotaur'], ['guardian-t19', 'Voltfang Wyvern'], ['guardian-t20', 'Rosewood Hart'], ['guardian-t21', 'Ivory Sphinx'],
    ['guardian-t22', 'Astral Scorpion'], ['guardian-t23', 'Mistborn Qilin'], ['guardian-t24', 'Copperhide'], ['guardian-t25', 'Tide Leviathan'],
    ['guardian-t26', 'Crystal Owl'], ['guardian-t27', 'Storm Chimera'], ['guardian-t28', 'Lava Basilisk'], ['guardian-t29', 'Diamond Lion'],
    ['guardian-t30', 'Aurora Phoenix'], ['guardian-t31', 'Celestial Dragon']],
  get(id) { return Realms.list.find(r => r.id === id); },
  index(id) { return Realms.list.findIndex(r => r.id === id); },
  gearTiers: 31, gearStep: [0, 12, 24, 36],
  floorsOf(id) { return Realms.get(id)?.gear ? Realms.gearTiers : Realms.floors; },
  heroLv(s) { return globalThis.WonderProgress ? WonderProgress.level(s.xp || 0) : 1; },
  tierLv(f) { return (f - 1) * 48; },
  gearLv(f, b) { return Math.max(1, Realms.tierLv(f) + Realms.gearStep[b]); },
  // a gear hall is open from its level (tests switch the level road off with WOW_NO_GATE)
  hallOpen(s, id) { const R = Realms.get(id); return !!R && (!R.lv || globalThis.window?.WOW_NO_GATE === true || Realms.heroLv(s) >= R.lv || (s?.unl?.old || []).includes('hall-' + id)); },
  halls() { return Realms.list.filter(r => r.gear).sort((a, b) => a.lv - b.lv); },
  ready(s, id, f, b, power) { const R = Realms.get(id); return R?.gear ? Realms.heroLv(s) >= Realms.gearLv(f, b) : power >= Realms.need(id, f, b); },
  // Power scale (2026-12-16): a boss needs `needF` of an on-curve player's power at its level (gear halls: the tier's boss level).
  needF: .75,
  floorLv(id, f, b = 0) { const o = Realms.index(id) * 20, L = Realms.lateFrom; return f <= L ? o + f * 10 + b * 3 : o + L * 10 + (f - L) * Realms.lateStep + b * Realms.lateBoss; },
  need(id, f, b = 0) { const R = Realms.get(id); return Math.round(WonderScale.power(R.gear ? Realms.gearLv(f, b) : Realms.floorLv(id, f, b)) * Realms.needF); },
  boss(id, f, b) {
    const ri = Realms.index(id), p = Realms.pool[(ri * 7 + (f - 1) * 4 + b) % Realms.pool.length];
    const R = Realms.list[ri];
    if (R.gear) return { art: p[0], name: R.prefix + ' ' + p[1].replace(/^The /, ''), b, f, key: f + '.' + b, need: Realms.need(id, f, b), lv: Realms.gearLv(f, b) };
    return { art: p[0], name: p[1], b, f, key: f + '.' + b, need: Realms.need(id, f, b), lv: Realms.floorLv(id, f, b) };
  },
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  raw(s) { const v = s.realms ??= {}; v.best ??= {}; v.beat ??= {}; v.dead ??= {}; v.focus ??= []; v.log ??= []; return v; },
  state(s, now = Date.now()) {
    const v = Realms.raw(s);
    const d = Realms.day(now); if (v.day !== d) { v.day = d; v.used = {}; v.bought = {}; }
    v.used ??= {}; v.bought ??= {};
    for (const [id, m] of Object.entries(v.dead)) { for (const [k, t] of Object.entries(m)) if (now - t >= Realms.respawnMs || t > now + 6e4) delete m[k]; if (!Object.keys(m).length) delete v.dead[id]; }
    return v;
  },
  // the last realm of the progression has no free entries: each entry of the day costs Moon Pearls, doubling (2,000, 4,000,
  // 16,000, 32,000 ...; user 2026-11-27); the others have `free` entries + `buyMax` bought for `buyPrice` prisms
  freeOf(id, s) { const R = Realms.get(id); return R?.paid ? 0 : (R?.free || Realms.free) + (s && typeof Patron !== 'undefined' ? Patron.perk(s, R?.personal ? 'soloPlus' : 'realmFree') : 0); },
  maxBuy(id, s) { return Realms.get(id)?.paid ? Realms.paidMax : Realms.buyMax + (s && typeof Patron !== 'undefined' ? Patron.perk(s, 'realmBuy') : 0); },
  price(s, id, now) { const R = Realms.get(id), n = Realms.state(s, now).bought[id] || 0; return R?.paid ? R.paid * 2 ** n : Realms.buyPrice; },
  left(s, id, now) { const v = Realms.state(s, now); return Realms.freeOf(id, s) + (v.bought[id] || 0) - (v.used[id] || 0); },
  total(s, id, now) { return Realms.freeOf(id, s) + (Realms.state(s, now).bought[id] || 0); },
  buy(s, id, now) {
    const v = Realms.state(s, now), R = Realms.get(id); if (!R || (v.bought[id] || 0) >= Realms.maxBuy(id, s)) return false;
    const p = Realms.price(s, id, now), k = R.paid ? 'pearls' : 'scales'; if ((s[k] || 0) < p) return false;
    s[k] -= p; v.bought[id] = (v.bought[id] || 0) + 1; return true;
  },
  open(s, id, f) { const R = Realms.get(id); if (R?.gear) return Number.isInteger(f) && f >= 1 && f <= Realms.gearTiers && Realms.hallOpen(s, id) && (globalThis.window?.WOW_NO_GATE === true || Realms.heroLv(s) >= Realms.tierLv(f));
    return f >= 1 && f <= Realms.floors && f <= (Realms.raw(s).best[id] || 0) + 1; },
  mask(s, id, f) { const v = Realms.raw(s); return Realms.get(id)?.gear ? (v.beat[id]?.[f] || 0) : f <= (v.best[id] || 0) ? 15 : (v.beat[id]?.[f] || 0); },
  respawn(s, id, f, b, now = Date.now()) { const t = Realms.state(s, now).dead[id]?.[f + '.' + b]; return t ? t + Realms.respawnMs : 0; },
  alive(s, id, f, b, now = Date.now()) { return !Realms.respawn(s, id, f, b, now); },
  focused(s, id, f, b) { return Realms.raw(s).focus.includes(id + ':' + f + '.' + b); },
  toggleFocus(s, id, f, b) {
    const v = Realms.raw(s), k = id + ':' + f + '.' + b, i = v.focus.indexOf(k);
    if (i >= 0) { v.focus.splice(i, 1); return false; }
    if (v.focus.length >= Realms.focusMax) v.focus.shift(); v.focus.push(k); return true;
  },
  // the loot of one boss: its share of the floor reward (an item only from the last, strongest boss)
  part(id, f, b) {
    const R = Realms.get(id), r = R.reward(f), o = {};
    if (R.personal) { const o2 = { ...r }; if (r.items) o2.items = { ...r.items }; return o2; }
    for (const [k, n] of Object.entries(r)) { if (k === 'items') { if (R.each || b === Realms.bosses - 1) o.items = { ...n }; } else if (n) o[k] = Math.max(1, Math.round(n * Realms.share[b])); }
    return o;
  },
  scale(r, m) { const o = {}; for (const [k, v] of Object.entries(r)) o[k] = k === 'items' ? Object.fromEntries(Object.entries(v).map(([a, b]) => [a, b * m])) : v * m; return o; },
  double(r) { return Realms.scale(r, 2); },
  add(a, b) { const o = { ...a }; for (const [k, v] of Object.entries(b)) { if (k === 'items') { o.items = { ...(o.items || {}) }; for (const [i, n] of Object.entries(v)) o.items[i] = (o.items[i] || 0) + n; } else o[k] = (o[k] || 0) + v; } return o; },
  goldMul(now) { return typeof MustDo !== 'undefined' ? MustDo.timedMul('gold', now) : 1; },
  // a gear hall's pieces: slot from the hall's family (any slot when none), quality from its odds, the floor's tier
  gearRoll(id, f, n, rng = Math.random) {
    const R = Realms.get(id), ranks = R.ranks || [[1, .8], [10, .095], [2, .095], [3, .01]], out = [];
    for (let i = 0; i < n; i++) { let x = rng() * ranks.reduce((a, r) => a + r[1], 0), rank = ranks[0][0]; for (const [k, w] of ranks) { x -= w; if (x < 0) { rank = k; break; } }
      out.push({ slot: R.slots ? R.slots[Math.floor(rng() * R.slots.length)] : null, rank }); }
    return out;
  },
  give(s, r, id, f) {
    if (r.gear && id && globalThis.WonderGear?.addDrop) for (const g of Realms.gearRoll(id, f, r.gear)) WonderGear.addDrop(s, f, g.slot, g.rank);
    s.gold += r.gold || 0; s.pearls = (s.pearls || 0) + Math.round((r.tickets || 0) / 5);
    if (r.seals && globalThis.WonderGear?.addSeals) WonderGear.addSeals(s, r.seals);
    if (globalThis.WonderGear?.state) { const eq = WonderGear.state(s); s.equipment = eq; for (const k of ['stone', 'shard', 'gem', 'essence', 'synthesis']) if (r[k]) eq.materials[k] = (eq.materials[k] || 0) + r[k]; }
    for (const [id, n] of Object.entries(r.items || {})) if (n && globalThis.WonderGear?.bagAdd) WonderGear.bagAdd(s, id, n);
  },
  // the order Reina fights in: the chosen boss, then focused ones, then the rest
  order(s, id, f, pick, now = Date.now()) {
    const all = [0, 1, 2, 3].filter(b => Realms.alive(s, id, f, b, now));
    return all.sort((a, b) => (b === pick) - (a === pick) || Realms.focused(s, id, f, b) - Realms.focused(s, id, f, a) || a - b);
  },
  // Can an entry be used now? A cleared floor can always be swept; before that a boss of the next floor must be awake and within her power
  // (a new hero saw every realm marked although only the first one could be beaten).
  winnable(s, id, f, power, now = Date.now()) { return [0, 1, 2, 3].some(b => Realms.ready(s, id, f, b, power) && (Realms.get(id).personal || Realms.alive(s, id, f, b, now))); },
  // a boss of this floor she has not beaten yet and can beat now: only then the next floor is worth an entry (else sweep the best one)
  fresh(s, id, f, power, now = Date.now()) { const m = Realms.mask(s, id, f); return Realms.open(s, id, f) && [0, 1, 2, 3].some(b => !(m & (1 << b)) && Realms.ready(s, id, f, b, power) && Realms.alive(s, id, f, b, now)); },
  can(s, id, power, now = Date.now()) { const R = Realms.get(id); return Realms.hallOpen(s, id) && Realms.left(s, id, now) > 0 && (!!R.gear || (Realms.raw(s).best[id] || 0) > 0 || Realms.winnable(s, id, 1, power, now)); },
  run(s, id, f, pick, power, merge = 1, now = Date.now()) {
    const v = Realms.state(s, now), R = Realms.get(id);
    if (!R || R.rooms || !Realms.open(s, id, f) || !Number.isInteger(merge) || merge < 1 || merge > Realms.left(s, id, now)) return null;
    const order = R.personal ? [pick >= 0 && pick < 4 ? pick : 0] : Realms.order(s, id, f, pick, now), kills = [], strong = []; let rage = 0, total = {};
    for (const b of order) {
      if (rage >= 100) break;
      if (!Realms.ready(s, id, f, b, power)) { strong.push(b); continue; }
      const first = !(Realms.mask(s, id, f) & (1 << b)), r = Realms.scale(first ? Realms.double(Realms.part(id, f, b)) : Realms.part(id, f, b), merge);
      kills.push({ b, first, reward: r }); total = Realms.add(total, r); rage = Math.min(100, rage + Realms.rage);
      if (!R.personal) (v.dead[id] ??= {})[f + '.' + b] = now;
      if (R.gear || f > (v.best[id] || 0)) (v.beat[id] ??= {})[f] = (v.beat[id][f] || 0) | (1 << b);
    }
    if (!kills.length) return { win: false, strong, ready: order.length };
    if (total.gold) total.gold = Math.round(total.gold * Realms.goldMul(now));   // Golden Hour (Day Plan, Time Limited)
    v.used[id] = (v.used[id] || 0) + merge; Realms.give(s, total, id, f);
    let cleared = false;
    if (R.gear) { if (v.beat[id]?.[f] === 15 && f > (v.best[id] || 0)) { v.best[id] = f; cleared = true; } }
    else if (f > (v.best[id] || 0) && v.beat[id]?.[f] === 15) { v.best[id] = f; delete v.beat[id][f]; cleared = true; }
    if (v.beat[id] && !Object.keys(v.beat[id]).length) delete v.beat[id];
    v.log.unshift({ t: now, id, f, k: kills.length, m: merge, r: total }); v.log.length = Math.min(v.log.length, Realms.logMax);
    return { win: true, kills, strong, rage, reward: total, cleared, merge };
  },
  sweep(s, id, merge = 1, now = Date.now()) {
    const v = Realms.state(s, now), f = v.best[id] || 0, R = Realms.get(id);
    if (!R || R.rooms || !f || !Number.isInteger(merge) || merge < 1 || merge > Realms.left(s, id, now)) return null;
    v.used[id] = (v.used[id] || 0) + merge; const r = Realms.scale(R.reward(f), merge); if (r.gold) r.gold = Math.round(r.gold * Realms.goldMul(now)); Realms.give(s, r, id, f);
    v.log.unshift({ t: now, id, f, k: 0, m: merge, r }); v.log.length = Math.min(v.log.length, Realms.logMax);
    return { floor: f, reward: r, merge };
  },
  // simulated AI adventurers in the realm (labelled AI in the UI); changes every ten minutes
  crowd(id, now = Date.now()) { const n = Math.floor(now / 6e5) * 31 + Realms.index(id) * 17; return (n * 2654435761 >>> 0) % 9; },
  aiLog(id, now = Date.now(), n = 8) {
    const names = ['Lumi', 'Kestrel', 'Nyra', 'Orin', 'Sable', 'Tamsin', 'Wren', 'Faye', 'Bram', 'Ivo', 'Mirel', 'Juno'];
    return Array.from({ length: n }, (_, i) => { const slot = Math.floor(now / 9e4) - i, h = (slot * 2654435761 + Realms.index(id) * 97) >>> 0;
      return { t: slot * 9e4 + (h % 9e4), who: names[h % names.length], f: 1 + (h >>> 4) % Realms.floorsOf(id), b: (h >>> 9) % 4 }; });
  },
  due(s, now) { return Realms.list.some(r => !r.gear && Realms.left(s, r.id, now) > 0 && (Realms.state(s, now).best[r.id] || 0) > 0); },
  valid(v) {
    const int = n => Number.isSafeInteger(n) && n >= 0, obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    const map = (m, max) => m === undefined || (obj(m) && Object.entries(m).every(([k, n]) => !!Realms.get(k) && int(n) && n <= (max === 'f' ? Realms.floorsOf(k) : max)));
    const nested = (m, ok) => m === undefined || (obj(m) && Object.entries(m).every(([k, x]) => !!Realms.get(k) && obj(x) && Object.entries(x).every(ok)));
    const rew = r => obj(r) && Object.entries(r).every(([k, n]) => k === 'items' ? obj(n) && Object.values(n).every(int) : ['gold', 'stone', 'gem', 'essence', 'synthesis', 'shard', 'seals', 'tickets', 'gear'].includes(k) && int(n));
    return v === undefined || (obj(v) && (v.day === undefined || /^\d{4}-\d{2}-\d{2}$/.test(v.day)) && map(v.used, 99) && map(v.bought, 10) && map(v.best, 'f')
      && (v.beat === undefined || obj(v.beat) && Object.entries(v.beat).every(([id, x]) => !!Realms.get(id) && obj(x) && Object.entries(x).every(([f, m]) => /^\d+$/.test(f) && +f >= 1 && +f <= Realms.floorsOf(id) && int(m) && m <= 15)))
      && nested(v.dead, ([k, t]) => /^\d+\.[0-3]$/.test(k) && Number.isFinite(t) && t >= 0 && t <= 1e15)
      && (v.focus === undefined || Array.isArray(v.focus) && v.focus.length <= Realms.focusMax && v.focus.every(k => typeof k === 'string' && /^[a-z]+:\d+\.[0-3]$/.test(k) && !!Realms.get(k.split(':')[0])))
      && (v.log === undefined || Array.isArray(v.log) && v.log.length <= Realms.logMax && v.log.every(e => obj(e) && Number.isFinite(e.t) && !!Realms.get(e.id) && int(e.f) && e.f <= Realms.floorsOf(e.id) && int(e.k) && e.k <= 6 && int(e.m) && e.m <= 99 && rew(e.r))));
  },
};
globalThis.Realms = Realms;

// REALMS_UI
let realmPick = null, realmFloor = 1, realmBoss = 0, realmMerge = 1, realmFightGen = 0, realmTimer = 0, realmFrom = 'home', realmOut = null;
const rlArt = id => artPath('realm-' + id);
const rlClock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const rlAgo = t => { const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + ' h ago'; };
function rlLines(r) {
  const prism = `<img class="bag-ico" src="${artPath('ui-prism')}" alt="">`, out = [];
  const add = (k, icon, name, hue) => { if (r[k]) out.push({ icon, name, n: r[k], hue }); };
  add('gold', uiIcon('gold'), 'Gold', '#f0b848'); add('stone', uiIcon('enhance'), 'Crystals', '#5ac8c0'); add('gem', uiIcon('gem'), 'Gems', '#e05a8a');
  add('essence', uiIcon('craft'), 'Essence', '#8a6af0'); add('synthesis', uiIcon('crystals'), 'Synthesis stone', '#e0a040'); add('shard', uiIcon('star'), 'Star shards', '#6a8ef0');
  add('gear', uiIcon('equipment'), 'Gear pieces', '#ff9a3a'); add('seals', typeof denIcon === 'function' ? denIcon('misc', 0, 4, 1) : uiIcon('gem'), 'Talent seals', '#b06af0'); add('tickets', uiIcon('pearl'), 'Moon Pearls', '#5a8fc8');
  for (const [id, n] of Object.entries(r.items || {})) if (n) out.push({ icon: typeof bagIcon === 'function' ? bagIcon(id) : prism, name: WonderGear.bagItemById?.[id]?.name || id, n, hue: '#c08a40' });
  return out;
}
function rlGains(r) { bagArtVars(); return rlLines(r).map(x => `<span class="bag-gain" style="--rarity:${x.hue}">${x.icon}<b>+${fmt(x.n)}</b><small>${x.name}</small></span>`).join(''); }
function rlPick(id) {
  realmPick = id; realmMerge = 1;
  realmFloor = Realms.get(id)?.gear ? Math.max(1, Math.min(Realms.gearTiers, WonderGear.bossTier ? WonderGear.bossTier(S) : 1)) : Math.min(Realms.floors, (Realms.state(S).best[id] || 0) + 1);
  // the next floor is still too strong: show the last cleared one, where Proceed Now works
  if (!Realms.get(id)?.gear && realmFloor > 1 && !Realms.fresh(S, id, realmFloor, stats().power) && Realms.winnable(S, id, realmFloor - 1, stats().power)) realmFloor--;
  const order = Realms.order(S, id, realmFloor, -1), pw = stats().power, m = Realms.mask(S, id, realmFloor);
  realmBoss = order.find(b => !(m & (1 << b)) && Realms.ready(S, id, realmFloor, b, pw)) ?? order[0] ?? 0;
}
// From the day's list: the realm she had open while it still has free entries, else the next one that has (never a spent one)
function realmsFree() { const p = stats().power; return Realms.list.filter(r => !r.gear && !r.paid && Realms.can(S, r.id, p)); }
function realmsToday() { const free = realmsFree(); if (free.length && !free.some(r => r.id === realmPick)) rlPick(free[0].id); go('realms'); }
// Treasure Gallop (gallop.js) stands right beside Guardian Hunt
function rlGallop(on) { if (typeof Gallop === 'undefined') return ''; const u = Unlocks.get('gallop'), o = Unlocks.open(S, u), l = o ? Gallop.left(S) : 0; return `<button class="rl-sc ${on === 'gallop' ? 'on' : ''} ${o ? '' : 'lock'}" style="--art:url('${artPath('chh-meadow')}')" onclick="gallopOpen('dungeons')">${denPlain}<i class="rl-red">Chests</i><b>Treasure Gallop</b>${o ? (l > 0 ? `<em>${l}</em>` : '') : `<em class="lk">${wico('lock')}Lv.${u.lv}</em>`}</button>`; }
function rlStrip(on) {
  // the Forgotten Realm (Ancient Titans, three evenings a week) stands among the halls at the Titans' level
  const frLv = typeof Unlocks !== 'undefined' ? (u => u?.lv || (u?.rank && typeof Advance !== 'undefined' && Advance.levels[u.rank - 1]) || 200)(Unlocks.get?.('titans')) : 200, frOpen = typeof Unlocks === 'undefined' || !Unlocks.why?.(S, 'titans');
  const fr = typeof Titans === 'undefined' ? '' : `<button class="rl-sc ${frOpen ? '' : 'lock'}" style="--art:url('${artPath('titan-boss-f1')}')" onclick="${frOpen ? `titanOpen('realm','${on === 'guardian' || on === 'gallop' ? 'dungeons' : 'realms'}')` : `toast('Forgotten Realm opens at Lv. ${frLv}')`}">${denPlain}<i class="rl-red">Titan Runes</i><b>Forgotten Realm</b>${frOpen ? (Titans.realmLeft(S) > 0 ? `<em>${Titans.realmLeft(S)}</em>` : '') : `<em class="lk">${wico('lock')}Lv.${frLv}</em>`}</button>`;
  const halls = Realms.halls().map(r => { const o = Realms.hallOpen(S, r.id), l = o ? Realms.left(S, r.id) : 0;
    return `<button class="rl-sc ${r.id === on ? 'on' : ''} ${o ? '' : 'lock'}" style="--art:url('${rlArt(r.id)}')" onclick="${o ? `rlPick('${r.id}');${on === 'guardian' || on === 'gallop' ? "realmFrom='dungeons';go('realms')" : `showRealm('${r.id}')`}` : `toast('${r.name} opens at Lv. ${r.lv}')`}">${denPlain}<i class="rl-red">${r.gives}</i><b>${r.name}</b>${o ? (l > 0 ? `<em>${l}</em>` : '') : `<em class="lk">${wico('lock')}Lv.${r.lv}</em>`}</button>` + (r.lv <= frLv && !(Realms.halls().find(h => h.lv > r.lv)?.lv <= frLv) ? fr : ''); }).join('');
  return `<button class="rl-sc gh ${on === 'guardian' ? 'on' : ''}" style="--art:url('${artPath('scene-dungeons')}')" onclick="go('dungeons')">${denPlain}<i class="rl-red">Equipment</i><b>Guardian Hunt</b></button>` + rlGallop(on) + halls + Realms.list.filter(r => !r.gear).map(r => { const l = Realms.left(S, r.id);
    return `<button class="rl-sc ${r.id === on ? 'on' : ''}" style="--art:url('${rlArt(r.id)}')" onclick="rlPick('${r.id}');${on === 'guardian' || on === 'gallop' ? "realmFrom='dungeons';go('realms')" : `showRealm('${r.id}')`}">${denPlain}<i class="rl-red">${r.gives}</i><b>${r.name}</b>${l > 0 ? `<em>${l}</em>` : ''}</button>`; }).join('')
;
}
function showRealms() { if (!realmPick || !Realms.get(realmPick) || !Realms.hallOpen(S, realmPick)) rlPick('gold'); showRealm(realmPick); }
const rlF = (id, f) => Realms.get(id)?.gear ? 'T' + f : f + 'F';
function showRealm(id) {
  clearInterval(realmTimer); realmFightGen++; if (typeof bagArtVars === 'function') bagArtVars();
  const R = Realms.get(id), v = Realms.state(S), now = Date.now(), power = stats().power, best = v.best[id] || 0, left = Realms.left(S, id), tot = Realms.total(S, id);
  const gear = !!R.gear, lvNow = Realms.heroLv(S); if (realmFloor > Realms.floorsOf(id)) realmFloor = 1;
  const f = realmFloor, lock = !Realms.open(S, id, f), B = Realms.boss(id, f, realmBoss), ok = Realms.ready(S, id, f, realmBoss, power), mask = Realms.mask(S, id, f);
  realmMerge = Math.max(1, Math.min(realmMerge, Math.max(1, left)));
  const beat = mask & (1 << realmBoss), part = beat ? Realms.part(id, f, realmBoss) : Realms.double(Realms.part(id, f, realmBoss)), foc = Realms.focused(S, id, f, realmBoss);
  const side = (icon, label, act) => `<button class="rl-ic" onclick="${act}">${denPlain}<i>${icon}</i><span>${label}</span></button>`;
  const floors = Array.from({ length: Realms.floorsOf(id) }, (_, i) => { const n = i + 1, o = Realms.open(S, id, n), dn = gear ? mask === 15 && n === f || Realms.mask(S, id, n) === 15 : n <= best;
    return `<button class="rl-ft ${n === f ? 'on' : ''} ${o ? '' : 'lock'} ${dn ? 'done' : ''}" onclick="realmFloor=${n};realmBoss=0;showRealm('${id}')">${denPlain}${rlF(id, n)}${dn ? '<i>✓</i>' : ''}</button>`; }).join('');
  const rooms = !!R.rooms; if (rooms && realmBoss > 2) realmBoss = 0;
  const cards = (rooms ? [0, 1, 2] : [0, 1, 2, 3]).map(b => { const x = Realms.boss(id, f, b), dead = rooms ? 0 : Realms.respawn(S, id, f, b, now), fb = !rooms && Realms.focused(S, id, f, b), got = mask & (1 << b), rd = Realms.ready(S, id, f, b, power);
    return `<button class="rl-bc ${b === realmBoss ? 'on' : ''} ${lock ? 'lock' : ''} ${dead ? 'dead' : ''}" onclick="realmBoss=${b};showRealm('${id}')">${denPlain}${lock ? '<i class="rl-tag red">Locked</i>' : fb ? '<i class="rl-tag">Focused</i>' : ''}${!got && !lock ? '<i class="rl-x2">×2</i>' : ''}
     <span class="rl-dia"><img src="${artPath(x.art)}" alt=""></span><i class="rl-lv">${rooms ? 'Hall ' + (b + 1) : rlF(id, f)}</i><b>${x.name}</b><small>${rooms ? `<img class="chh-c" src="${artPath('trek-chest')}" alt=""> ${ChestHall.chests[b]} ${b ? 'chests' : 'chest'}` : 'Lv. ' + x.lv}</small>
     <em class="${lock ? 'lk' : dead ? 'wait' : rd ? 'ready' : 'strong'}" ${dead && !lock ? `data-until="${dead}"` : ''}>${lock ? (gear ? 'Lv. ' + Realms.tierLv(f) : 'Floor ' + (f - 1) + ' first') : dead ? rlClock(dead - now) : rd ? 'Ready' : gear ? 'Lv. ' + x.lv + ' to unlock' : 'Too strong'}</em></button>`; }).join('');
  const strip = rlStrip(id);
  const goBtn = lock ? `<button class="rl-go" disabled>${denPlain}${gear ? 'Opens at Lv. ' + Realms.tierLv(f) : 'Clear ' + (f - 1) + 'F first'}</button>` : `<button class="rl-go" onclick="realmGo('${id}')">${denPlain}Proceed Now</button>`;
  $('#main').innerHTML = `<section class="rl-room rl-v2" style="--rlbg:url('${rlArt(id)}')">
   <div class="rl-top"><button data-back aria-label="Back" onclick="go(realmFrom||'home')">‹</button><div class="rl-ribbon">${R.name}</div>
    <span class="rl-chip">${uiIcon('gold')}${fmt(S.gold)}</span><span class="rl-chip"><img src="${artPath('ui-pearl')}" alt="">${fmt(S.pearls || 0)}</span><span class="rl-chip"><img src="${artPath('ui-prism')}" alt="">${fmt(S.scales || 0)}</span></div>
   <div class="rl-stage">
    <img class="rl-boss" src="${artPath(B.art)}" alt="">
    <div class="rl-head"><h2>${gear ? 'T' + f + ' ' : ''}${B.name}</h2><p>${gear ? `Recommended Level: <b class="${ok ? 'ok' : 'low'}">${B.lv}</b>` : `Recommended Power: <b class="${ok ? 'ok' : 'low'}">${typeof gldPower === 'function' ? gldPower(B.need) : fmt(B.need)}</b>`}</p></div>
    <div class="rl-side">${side(uiIcon('quests'), 'Boss Stats', `realmStats('${id}')`)}${side(uiIcon('equipment'), 'Loot Records', `realmLoot('${id}')`)}${side(uiIcon('attack'), 'Killing Log', `realmLog('${id}')`)}</div>
    <aside class="rl-rew"><i class="rl-shared ${rooms ? '' : beat ? '' : 'x2'}">${rooms ? 'One run' : R.personal ? (beat ? 'Guaranteed' : 'First ×2') : beat ? 'Per defeat' : 'First ×2'}</i><h3>Rewards</h3>${rlLines(rooms ? ChestHall.total(S, id, f, Math.max(1, ChestHall.open(S, f))) : part).map(x => `<span class="rl-rt" style="--rarity:${x.hue}" title="${x.name}">${x.icon}<b>${fmt(x.n)}</b></span>`).join('')}</aside>
    ${lock || rooms || R.arches ? '' : `<label class="rl-focus"><input type="checkbox" ${foc ? 'checked' : ''} onchange="realmFocus('${id}')"><span>Focus</span></label>`}
   </div>
   <div class="rl-panel">
    <div class="rl-floors">${floors}</div>
    <div class="rl-cards ${rooms ? 'three' : ''}">${cards}</div>
    <div class="rl-line"><span>${rooms ? 'Beat the boss, collect the chests, run on' : R.arches ? 'Six portals, five bosses jump out' : `${uiIcon('party')} Adventurers here: <b>${Realms.crowd(id, now)}</b> <small>AI</small>`}</span>
     <span>◆ Entries: <i class="rl-cnt"><b class="${left ? '' : 'none'}">${left}</b>/${tot}</i><button class="rl-plus" onclick="realmNotice('${id}')" aria-label="More entries">${denPlain}+</button>${R.paid && (v.bought[id] || 0) < Realms.paidMax ? `<small class="rl-price"><img src="${artPath('ui-pearl')}" alt="">${fmt(Realms.price(S, id))}</small>` : ''}</span>
     ${rooms ? '' : `<span class="rl-merge">Merge<button onclick="realmMergeStep(-1)" ${realmMerge > 1 ? '' : 'disabled'}>${denPlain}−</button><b>${realmMerge}</b><button onclick="realmMergeStep(1)" ${realmMerge < left ? '' : 'disabled'}>${denPlain}+</button></span>`}</div>
    <div class="rl-act"><span></span>${goBtn}${rooms ? '<span></span>' : `<button class="rl-sweep" ${best ? '' : 'disabled'} onclick="realmSweep('${id}')">${denPlain}<i>${uiIcon('attack')}</i><span>Sweep${best ? ' ' + rlF(id, best) : ''}</span></button>`}<button class="rl-help" onclick="${rooms ? 'chhRules()' : R.arches ? 'arcRules()' : 'realmRules()'}" aria-label="Rules">${denPlain}?</button></div>
   </div>
   <div class="rl-strip">${strip}</div>
  </section>`;
  const st = document.querySelector('.rl-strip'), on = st?.querySelector?.('.on'); if (st && on) st.scrollLeft = on.offsetLeft - st.clientWidth / 2 + on.offsetWidth / 2;
  const fl = document.querySelector('.rl-floors'), fo = fl?.querySelector?.('.on'); if (fl && fo) fl.scrollLeft = fo.offsetLeft - fl.clientWidth / 2 + fo.offsetWidth / 2;
  realmTimer = setInterval(() => {
    if (screen !== 'realms' || !document.querySelector('.rl-v2')) return clearInterval(realmTimer);
    let again = false; document.querySelectorAll('.rl-v2 [data-until]').forEach(e => { const ms = +e.dataset.until - Date.now(); if (ms <= 0) again = true; else e.textContent = rlClock(ms); });
    if (again) showRealm(id);
  }, 1000);
}
function realmFocus(id) { Realms.toggleFocus(S, id, realmFloor, realmBoss); save(); showRealm(id); }
function realmMergeStep(d) { realmMerge = Math.max(1, Math.min(Realms.left(S, realmPick), realmMerge + d)); showRealm(realmPick); }
function rlPop(html) { popup(`<div class="gd-pop rl-pop">${html}</div>`); $('#modal').classList.add('bw-pop'); }
function realmNotice(id) {
  const R = Realms.get(id), v = Realms.state(S), max = Realms.maxBuy(id, S), can = max - (v.bought[id] || 0), left = Realms.left(S, id), p = Realms.price(S, id), free = realmsFree().find(r => r.id !== id);
  const cur = R.paid ? `<img src="${artPath('ui-pearl')}" alt="">` : `<img src="${artPath('ui-prism')}" alt="">`, curName = R.paid ? 'Moon Pearls' : 'prisms';
  rlPop(`<h2>Notice</h2><div class="rl-key" style="--art:url('${rlArt(id)}')"><b>${R.name}</b></div>
   <p>${left ? `You have <b>${left}</b> ${left === 1 ? 'entry' : 'entries'} left today.` : 'Today’s free entries are used.'}</p>
   ${R.paid ? `<p>No free entries here: each one today costs twice the one before.</p>` : ''}
   ${!left && free ? `<button class="gd-big" onclick="$('#modal').close();rlPick('${free.id}');showRealm('${free.id}')">${denPlain}${free.name} · ${Realms.left(S, free.id)} free</button>` : ''}
   ${can > 0 ? `<p>${R.paid ? 'Next' : 'One more'} entry costs <b class="ok">${fmt(p)}</b> ${curName} (${can} of ${max} left today).</p><button class="gd-big" onclick="realmBuyGo('${id}')">${denPlain}Confirm · ${cur} ${fmt(p)}</button>` : '<p>No more entries can be bought today. New entries at 00:00 UTC.</p>'}`);
}
function realmBuy(id) { realmNotice(id); }
function realmBuyGo(id) { if (!Realms.buy(S, id)) { toast(Realms.get(id).paid ? 'Not enough Moon Pearls' : 'Not enough prisms'); return; } save(); wallet(); $('#modal').close(); showRealm(id); toast('+1 entry'); }
function realmStats(id) {
  const B = Realms.boss(id, realmFloor, realmBoss), mask = Realms.mask(S, id, realmFloor), first = !(mask & (1 << realmBoss));
  rlPop(`<h2>${B.name}</h2><p class="rl-sub">${Realms.get(id).name} · ${rlF(id, realmFloor)} · Lv. ${B.lv}</p>
   <div class="rl-statgrid"><span>HP<b>${fmt(WonderScale.foe(B.lv, 1, 30).hp)}</b></span><span>ATK<b>${fmt(Math.round(WonderScale.at(B.lv, 'atk')))}</b></span><span>DEF<b>${fmt(Math.round(WonderScale.at(B.lv, 'def')))}</b></span><span>Recommended<b>${fmt(B.need)}</b></span></div>
   <p>${Realms.get(id).arches ? 'He jumps out first, four others follow.' : `Respawns ${Realms.respawnMs / 6e4} min after it falls. Each defeat fills Rage by ${Realms.rage}.`}</p>
   <h3>Drops${first ? ' (first defeat ×2)' : ''}</h3><div class="bag-gains">${rlGains(first ? Realms.double(Realms.part(id, realmFloor, realmBoss)) : Realms.part(id, realmFloor, realmBoss))}</div>`);
}
function realmLoot(id) {
  const log = Realms.state(S).log.filter(e => e.id === id);
  rlPop(`<h2>Loot Records</h2><p class="rl-sub">${Realms.get(id).name} · your last runs</p>${log.length ? `<div class="rl-recs">${log.map(e => `<div><small>${rlAgo(e.t)} · ${rlF(id, e.f)} · ${e.k ? e.k + (e.k === 1 ? ' boss' : ' bosses') : 'Sweep'}${e.m > 1 ? ' · Merge ×' + e.m : ''}</small><div class="bag-gains">${rlGains(e.r)}</div></div>`).join('')}</div>` : '<p>No runs here yet.</p>'}`);
}
function realmLog(id) {
  const mine = Realms.state(S).log.filter(e => e.id === id && e.k).map(e => ({ t: e.t, txt: `<b>${esc(heroNm())}</b> beat ${e.k} ${e.k === 1 ? 'boss' : 'bosses'} · ${rlF(id, e.f)}` }));
  const ai = Realms.aiLog(id).map(e => ({ t: e.t, txt: `<b>${e.who}</b> <small class="ai">AI</small> beat ${Realms.boss(id, e.f, e.b).name} · ${rlF(id, e.f)}` }));
  rlPop(`<h2>Killing Log</h2><p class="rl-sub">${Realms.get(id).name}</p><div class="rl-kl">${[...mine, ...ai].sort((a, b) => b.t - a.t).slice(0, 12).map(e => `<div><span>${e.txt}</span><small>${rlAgo(e.t)}</small></div>`).join('')}</div>`);
}
function realmRules() {
  const paid = Realms.list.find(r => r.paid);
  howPop('Resource Realms', [
    [howPic('realm-solo', 'cover'), 'Gear halls', 'Each tier opens by level and drops its gear.'],
    [howPic('realm-gold', 'cover'), 'Resource realms', 'One treasure each; beat all four to climb.'],
    [uiIcon('burst'), 'Proceed Now', `One entry fights until Rage reaches 100.`]],
    `${Realms.free} free entries a realm a day (00:00 UTC) · ${paid ? paid.name + ' takes Moon Pearls' : ''}.`,
    [['First defeat', 'pays ×2'], ['Merge', 'more entries, more loot'], ['Sweep', 'repeat best floor']]);
}
// Sky Pass tasks per gear hall (2026-12-18): 'gearhall' = any gear hall run, 'hall_<id>' = bosses defeated there (a run of the personal Solo Sanctum = 1)
function rlHallTick(id, out) { const R = Realms.get(id); if (!R?.gear) return; trailTick('gearhall'); trailTick('hall_' + id, R.personal ? 1 : Math.max(1, out?.kills?.length || 0)); }
function realmSweep(id) { const out = Realms.sweep(S, id, realmMerge); if (!out) return; if (typeof trailTick === 'function') { trailTick('realm'); rlHallTick(id, out); } save(); wallet(); realmMerge = 1; showRealm(id); resultShow({ title: 'Swept!', kicker: Realms.get(id).name + ' · ' + rlF(id, out.floor) + (out.merge > 1 ? ' · Merge ×' + out.merge : ''), win: true, body: `<div class="bag-gains">${rlGains(out.reward)}</div>`, buttons: [['Collect', 'gold', '']] }); }
// The highest tier or floor under this one with a boss that is awake and can be beaten now, as a button
function rlLower(id, f, power) {
  for (let g = f - 1; g > 0; g--) if (Realms.open(S, id, g) && Realms.order(S, id, g, -1).some(b => Realms.ready(S, id, g, b, power)))
    return `<button class="gd-big" onclick="$('#modal').close();realmFloor=${g};realmBoss=${Realms.order(S, id, g, -1).find(b => Realms.ready(S, id, g, b, power))};showRealm('${id}')">${denPlain}${rlF(id, g)} is ready</button>`;
  return '';
}
function realmGo(id) {
  const f = realmFloor, power = stats().power;
  if (Realms.get(id).rooms) return chhStart(id, f);
  if (Realms.get(id).arches) return arcStart(id, f, realmBoss, realmMerge);
  if (Realms.left(S, id) < 1) return realmNotice(id);
  const out = Realms.run(S, id, f, realmBoss, power, realmMerge); if (!out) return showRealm(id);
  if (!out.win) {
    if (!out.ready) return rlPop(`<h2>All bosses are resting</h2><p>Every boss on ${rlF(id, f)} was defeated a moment ago. They are back in ten minutes.</p>${rlLower(id, f, power)}`);
    if (Realms.get(id).gear) return rlPop(`<h2>Not yet</h2><p>This boss of T${f} needs <b>Lv. ${Math.min(...out.strong.map(b => Realms.gearLv(f, b)))}</b>; you are Lv. ${Realms.heroLv(S)}. Your entry is kept.</p>${rlLower(id, f, power)}`);
    return rlPop(`<h2>Too strong for now</h2><p>The ready bosses on ${f}F need power <b>${fmt(Math.min(...out.strong.map(b => Realms.need(id, f, b))))}</b>; you have ${fmt(power)}. Your entry is kept.</p><button class="gd-big" onclick="$('#modal').close();go('cityForge')">${denPlain}Power Up</button>`);
  }
  if (typeof trailTick === 'function') { trailTick('realm'); rlHallTick(id, out); } vowWin();
  save(); wallet(); realmMerge = 1; realmRunView(id, f, out);
}
function realmRunView(id, f, out) {
  clearInterval(realmTimer); const gen = ++realmFightGen, R = Realms.get(id), now = Date.now(), killed = out.kills.map(k => k.b);
  realmOut = { id, f, out, gen };
  const rows = (R.personal ? killed : [0, 1, 2, 3]).map(b => { const x = Realms.boss(id, f, b), dead = !killed.includes(b) && Realms.respawn(S, id, f, b, now), strong = out.strong.includes(b);
    return `<div class="rl-row" id="rlRow${b}"><b>${rlF(id, f)} · ${x.name}</b><em class="${dead || strong ? 'wait' : 'ready'}">${strong ? 'Too strong' : dead ? rlClock(dead - now) : 'Ready'}</em></div>`; }).join('');
  $('#main').innerHTML = `<section class="rl-run" style="--rlbg:url('${rlArt(id)}')">
   <div class="rl-top"><button data-back aria-label="Back" onclick="realmRunEnd(${gen})">‹</button><div class="rl-ribbon">${R.name} · ${rlF(id, f)}</div><button class="rl-skip" onclick="realmRunEnd(${gen})">${denPlain}Skip ›</button></div>
   <div class="rl-arena">
    <div class="rl-blist"><div class="rl-rage"><span>Rage <b id="rlRage">0</b></span><i><b id="rlRageBar"></b></i></div><h4>Boss List</h4>${rows}</div>
    <img class="rl-me" src="${reinaLookPath(false)}" alt="">
    <div class="rl-foe"><div class="rl-hp"><i id="rlHp"></i></div><img id="rlFoe" src="${artPath(Realms.boss(id, f, killed[0]).art)}" alt=""></div>
    <div class="rl-nums" id="rlNums"></div><div class="rl-obtain" id="rlObtain"></div>
    <div class="rl-auto">⚔&#xFE0E; Auto-fighting${out.merge > 1 ? ' · Merge ×' + out.merge : ''}</div>
    <div class="rl-banner" id="rlBanner"></div>
   </div></section>`;
  const power = stats().power, live = () => gen === realmFightGen && screen === 'realms';
  let i = 0, rage = 0;
  const fight = () => {
    if (!live()) return;
    if (i >= out.kills.length) {
      const bn = $('#rlBanner'); if (bn) { bn.textContent = rage >= 100 ? 'Rage is full · leaving the realm' : 'No more bosses ready · leaving'; bn.classList.add('on'); }
      return setTimeout(() => realmRunEnd(gen), 1700);
    }
    const k = out.kills[i], x = Realms.boss(id, f, k.b), row = $('#rlRow' + k.b), foe = $('#rlFoe'), hp = $('#rlHp'), nums = $('#rlNums');
    document.querySelectorAll('.rl-row').forEach(r => r.classList.remove('on')); row?.classList.add('on'); if (row) row.querySelector('em').textContent = 'Fighting'; if (row) row.querySelector('em').className = 'fight';
    if (foe) { foe.src = artPath(x.art); foe.classList.remove('gone'); } if (hp) hp.style.width = '100%';
    const t0 = Date.now(), dur = 1700;
    const hit = () => {
      if (!live()) return;
      const p = Math.min(1, (Date.now() - t0) / dur); if (hp) hp.style.width = (100 - p * 100) + '%';
      if (nums && Math.random() < .55) { const n = document.createElement('b'); n.textContent = fmt(Math.round(power * (.4 + Math.random() * .8))); n.style.left = (window.innerWidth <= 560 ? 40 + Math.random() * 18 : 52 + Math.random() * 30) + '%'; n.style.top = 22 + Math.random() * 30 + '%'; nums.append(n); setTimeout(() => n.remove(), 900); foe?.classList.remove('hit'); void foe?.offsetWidth; foe?.classList.add('hit'); }
      if (p < 1) return setTimeout(hit, 140);
      foe?.classList.add('gone'); rage = Math.min(100, rage + Realms.rage); const rg = $('#rlRage'), rb = $('#rlRageBar'); if (rg) rg.textContent = rage; if (rb) rb.style.width = rage + '%';
      if (row) { const em = row.querySelector('em'); em.className = 'wait'; em.textContent = rlClock(Realms.respawnMs); row.classList.add('done'); }
      const ob = $('#rlObtain'); if (ob) { for (const l of rlLines(k.reward)) { const d = document.createElement('div'); d.className = 'rl-ob'; d.innerHTML = `Obtain ${l.icon}<b>${l.name}</b> ×${fmt(l.n)}${k.first ? ' <i>first ×2</i>' : ''}`; ob.prepend(d); } while (ob.children.length > 5) ob.lastChild.remove(); }
      i++; setTimeout(fight, 450);
    };
    setTimeout(hit, 250);
  };
  setTimeout(fight, 400);
}
function realmRunEnd(gen) {
  if (!realmOut || gen !== realmOut.gen) return; const { id, f, out } = realmOut; realmOut = null;
  const gear = !!Realms.get(id).gear; if (!gear && out.cleared && realmFloor === f && f < Realms.floors) { realmFloor = f + 1; realmBoss = 0; }
  showRealm(id);
  resultShow({ title: out.cleared ? (gear ? 'Tier cleared!' : 'Floor cleared!') : gear ? 'Victory!' : 'Realm run done', kicker: `${Realms.get(id).name} · ${rlF(id, f)} · ${out.kills.length} ${out.kills.length === 1 ? 'boss' : 'bosses'} defeated${out.merge > 1 ? ' · Merge ×' + out.merge : ''}${!gear && out.cleared && f < Realms.floors ? ' · ' + (f + 1) + 'F opened' : ''}`,
    stars: Math.min(3, out.kills.length >= 4 ? 3 : out.kills.length >= 2 ? 2 : 1), win: true, body: `<div class="bag-gains">${rlGains(out.reward)}</div>`, buttons: [['Collect', 'gold', '']] });
}

// Gameplay -> Material page: the realms as a compact grid that opens the realm room
function realmsList() {
  return `<div class="rl-mini">${Realms.list.filter(r => !r.gear).map(r => `<button class="rl-card sm" style="--art:url('${rlArt(r.id)}')" onclick="rlPick('${r.id}');realmFrom='cityGameplay';go('realms')">${denPlain}<span class="rl-shade"></span><b>${r.name}</b><small>${r.gives}</small><i class="rl-left ${Realms.left(S, r.id) ? '' : 'none'}">${Realms.left(S, r.id)}</i></button>`).join('')}</div>`;
}
