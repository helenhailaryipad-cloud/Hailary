'use strict';
// Prism Bazaar: the top-up store (2026-11-27, user photos of the reference's Top-up / Daily Pack / Grand Bundle tabs).
// Own names and art. Real money buys PRISMS only (premium); every prism pack also gifts Moon Pearls, the middle
// currency (x`pearlsPerPrism`, like the reference's blue diamonds). Moon Pearls are also earned in play (Wayfarer
// tasks, dungeon guardians) and spent on the last realm's entries and on rite tickets (`pearlTicket` pearls a ticket).
// Gacha tickets are never sold for money directly (MONETIZATION RULE): packs carry them only as a bonus.
// Real payment is NOT connected: price buttons open an info card; `Topup.grant` is ready for the day it is.
// Optional save fields: S.pearls (number), S.topup {week, bought{id:n}, first[], rebate} (`Topup.valid`).
// Bazaar Coupons (a prepaid balance like the reference's Universal Ticket) were built and removed the same day (user:
// "we do not need them"); `S.coupons` and `topup.spent` still validate for saves from that build.
// All numbers are placeholders.
const Topup = {
  pearlsPerPrism: 100, pearlTicket: 100, guardianPearls: 100,
  prismPacks: [
    { id: 'p1', prisms: 60, eur: 1.09 }, { id: 'p2', prisms: 300, eur: 5.49 }, { id: 'p3', prisms: 680, eur: 10.99 },
    { id: 'p4', prisms: 1280, eur: 20.99 }, { id: 'p5', prisms: 1980, eur: 31.99 }, { id: 'p6', prisms: 3280, eur: 54.99 },
    { id: 'p7', prisms: 6480, eur: 104.99 }],
  // weekly packs (reset Monday 00:00 UTC); value = what the contents are worth in prisms
  // Weekly packs: what counts (user 2026-12-06) is that the EUR 1.09 and 5.49 packs give DOUBLE prisms (60 -> 120, 300 -> 600).
  weekly: [
    { id: 'w1', eur: 1.09, was: 3, value: 1688, limit: 4, prisms: 60, double: true, pearls: 12000, rite: 50, items: { sealbag: 1, wish: 2 } },
    { id: 'w2', eur: 5.49, was: 10, value: 2188, limit: 4, prisms: 300, double: true, pearls: 60000, rite: 150, items: { gembox: 1, shardbag: 1 } },
    { id: 'w3', eur: 10.99, was: 20, value: 2888, limit: 2, prisms: 680, pearls: 68000, rite: 200, items: { chest3: 1, petegg: 1 } },
    { id: 'w4', eur: 20.99, was: 40, value: 8888, limit: 1, prisms: 1280, pearls: 128000, rite: 300, items: { chest3: 2, gearbox: 2, exp2: 2 } },
    { id: 'w5', eur: 31.99, was: 60, value: 12888, limit: 1, prisms: 1980, pearls: 198000, rite: 400, items: { chest3: 3, petegg: 2, gembox: 3 } }],
  // Triple Treat: three cheap caches with a 1000% rebate, once a week each; all three bought = Grand Rebate bonus
  caches: [
    { id: 'bubble', name: 'Bubble Cache', what: 'a random chat bubble', eur: 1.09, was: 10, prisms: 120, pearls: 6000, items: { sealbag: 1 } },
    { id: 'frame', name: 'Frame Cache', what: 'a random avatar frame', eur: 2.09, was: 20, prisms: 240, pearls: 24000, items: { sealbag: 1 } },
    { id: 'mount', name: 'Mount Cache', what: 'a mount she does not own yet', eur: 3.19, was: 30, prisms: 360, pearls: 36000, items: { sealbag: 2 } }],
  cacheAll: { eur: 5.49, off: 86 },
  grandRebate: { items: { chest3: 1, gearbox: 1, exp2: 10, gembox: 4 } },
  // Stone Pack (user photo 2026-12-11 of the reference's "Dark Gold Stone · Great Value 1000% · Get All Rewards for 7 Days ·
  // Recover Now EUR 3.19", cards for "Last Period" and "2 Periods Ago"): once per UTC week, this week and the two before it can still
  // be bought ("recovered"). Each gives 7 Synthesis Stones (one a day of the week) plus crafting materials, all at once. Real money,
  // payment NOT connected (?debug=1 "Test purchase" = `stonePackPay`). Bought weeks in optional `S.spack` [week numbers].
  stonePack: { eur: 3.19, value: 1000, back: 2, mats: { synthesis: 7, gem: 25, essence: 25, stone: 250 }, items: { awakenCore: 7, setAurora: 7 } },
  stoneWeeks(s, now = Date.now()) { const w = Topup.week(now), got = s.spack || []; return Array.from({ length: Topup.stonePack.back + 1 }, (_, i) => ({ week: w - i, ago: i, bought: got.includes(w - i) })); },
  stoneGrant(s, week, now = Date.now()) {
    const ok = Topup.stoneWeeks(s, now).find(x => x.week === week && !x.bought); if (!ok) return null;
    const P = Topup.stonePack, eq = globalThis.WonderGear?.state?.(s); if (!eq) return null; s.equipment = eq;
    for (const [k, n] of Object.entries(P.mats)) eq.materials[k] = (eq.materials[k] || 0) + n;
    for (const [i, n] of Object.entries(P.items)) globalThis.WonderGear.bagAdd?.(s, i, n);
    s.spack = [...(s.spack || []).filter(x => x > Topup.week(now) - 10), week];
    return { mats: { ...P.mats }, items: { ...P.items } };
  },
  // Starter packs (user photos 2026-12-13 of the reference's LimitedValuePack "First Top-up · Claim Powerful 5-Star Pet" EUR 1.09, and:
  // "three stages, EUR 1.09, 5.49, 10.99, to give a new player a start; they keep popping up, sometimes with a timer like only 30 min").
  // Bought in order, each once ever (`S.first` = stages bought, 0-3). Payment NOT connected (`firstAsk`, ?debug=1 "Test purchase" =
  // `firstPay`). User (same day): "1 + 5 + 11 = 17 EUR is like a fee to try the game, then many quit; they are the most primitive: a pet
  // first, then a mount, then the elf; without them the first levels are hard". Stage 1 the PET: Obsidian Flare + 500 shards (stars 1-4),
  // a 5-Star Pink weapon; stage 2 the MOUNT: Golden Gryphon (owned + ridden) + Mount Upgrade materials (Steed Charms, fruits, Tierstones)
  // + Pink armour and helm; stage 3 the ELF: Lotus Fairy (owned + worn) + Elf materials + Pink bracers, boots, leggings. Plain looks of
  // the gold line only, no showpieces (gacha-only rule). Placeholders.
  starters: [
    { eur: 1.09, value: 3000, pet: 'd41', shards: 500, rank: 'pink5', slots: ['bow'], prisms: 120, pearls: 10000, orbs: 5, items: { stam: 1 } },
    { eur: 5.49, value: 2500, mount: 'golden-gryphon', rank: 'pink5', slots: ['armor', 'crown'], prisms: 600, pearls: 30000, orbs: 10, items: { matMount: 200, fruitWind: 20, fruitDusk: 20, fruitDrake: 4, compStone: 4 } },
    { eur: 10.99, value: 2000, elf: 'lotus', rank: 'pink5', slots: ['bracers', 'boots', 'leggings'], prisms: 1200, pearls: 50000, orbs: 20, items: { matElf: 200, charmDust: 20, charmMist: 20, charmSun: 4, compStone: 4 } }],
  get first() { return Topup.starters[0]; },
  firstStage(s) { return Math.min(Topup.starters.length, s.first | 0); },
  firstOpen(s) { return Topup.firstStage(s) < Topup.starters.length; },
  firstGrant(s) {
    const k = Topup.firstStage(s), P = Topup.starters[k], G = globalThis.WonderGear; if (!P || !G) return null;
    if (P.pet) { const had = s.owned.includes(P.pet); G.addPetShards(s, P.pet, (had ? 0 : G.petShardNeed) + P.shards); }
    if (P.mount) { s.mountsOwned = [...new Set([...(s.mountsOwned || []), P.mount])]; s.mountPick = P.mount; }
    if (P.elf) { const k = 'elf:' + P.elf; s.companionSkins = [...new Set([...(s.companionSkins || []), k])]; const c = (s.companions ||= {}); c.elf = { ...G.companionState(s, 'elf'), skin: P.elf, equipped: true }; }
    const rank = G.gearRanks.findIndex(q => q.id === P.rank); for (const sl of P.slots) G.addDrop(s, G.unlockedTier(s), sl, rank);
    s.scales = (s.scales || 0) + P.prisms; s.pearls = (s.pearls || 0) + P.pearls;
    { const v = G.summonState(s); s.summon = { ...v, ...(s.summon?.feat ? { feat: s.summon.feat } : {}), orbs: (v.orbs || 0) + P.orbs }; }
    for (const [i, n] of Object.entries(P.items)) G.bagAdd(s, i, n);
    s.first = k + 1; return { stage: k + 1, rank, ...P };
  },
  stoneValid(v) { return v === undefined || Array.isArray(v) && v.length <= 12 && v.every(n => Number.isSafeInteger(n) && n >= 0); },
  week(now = Date.now()) { return Math.floor((Math.floor(now / 864e5) + 3) / 7); },
  weekEnds(now = Date.now()) { return (Topup.week(now) * 7 + 4) * 864e5; },
  state(s, now = Date.now()) {
    const w = Topup.week(now); let v = s.topup;
    if (!v || v.week !== w) v = s.topup = { week: w, bought: {}, first: v?.first || [], ...(v?.spent ? { spent: v.spent } : {}) };
    v.bought ??= {}; v.first ??= []; return v;
  },
  pack(id) { return Topup.prismPacks.find(p => p.id === id) || Topup.weekly.find(p => p.id === id) || Topup.caches.find(p => p.id === id) || (id === 'all' ? { id: 'all', ...Topup.cacheAll } : null); },
  limit(id) { const w = Topup.weekly.find(p => p.id === id); return w ? w.limit : Topup.caches.some(p => p.id === id) ? 1 : Infinity; },
  left(s, id, now) { const l = Topup.limit(id); return l === Infinity ? Infinity : Math.max(0, l - (Topup.state(s, now).bought[id] || 0)); },
  allLeft(s, now) { return Topup.caches.every(c => Topup.left(s, c.id, now) > 0); },
  // what a pack contains (prism packs gift pearls; the first buy of each prism pack doubles its prisms)
  contents(s, id, now) {
    const p = Topup.pack(id); if (!p) return null;
    if (id === 'all') return Topup.caches.reduce((o, c) => Topup.add(o, Topup.contents(s, c.id, now)), {});
    if (p.id.startsWith('p')) { const first = !Topup.state(s, now).first.includes(id); return { prisms: p.prisms * (first ? 2 : 1), pearls: p.prisms * Topup.pearlsPerPrism }; }
    return { prisms: p.prisms * (p.double ? 2 : 1), pearls: p.pearls, rite: p.rite || 0, items: { ...(p.items || {}) }, cache: Topup.caches.some(c => c.id === id) ? id : undefined };
  },
  add(a, b) { const o = { ...a }; for (const [k, v] of Object.entries(b)) { if (k === 'items') { o.items = { ...(o.items || {}) }; for (const [i, n] of Object.entries(v)) o.items[i] = (o.items[i] || 0) + n; } else if (k === 'cache') o.caches = [...(o.caches || []), v]; else if (v) o[k] = (o[k] || 0) + v; } return o; },
  // pays a pack (called only once a real payment succeeded); returns what was given, or null
  grant(s, id, rng = Math.random, now = Date.now()) {
    const p = Topup.pack(id), v = Topup.state(s, now); if (!p) return null;
    if (id === 'all' ? !Topup.allLeft(s, now) : Topup.left(s, id, now) < 1) return null;
    const c = Topup.contents(s, id, now), out = { ...c, got: [] };
    s.scales = (s.scales || 0) + (c.prisms || 0); s.pearls = (s.pearls || 0) + (c.pearls || 0);
    if (c.rite && (typeof Rites !== 'undefined')) { const r = Rites.state(s, now), rite = Rites.rite(Rites.period(now)); r.t[rite.id] = (r.t[rite.id] || 0) + c.rite; }
    for (const [i, n] of Object.entries(c.items || {})) if (globalThis.WonderGear?.bagAdd) WonderGear.bagAdd(s, i, n);
    for (const k of [...(c.caches || []), ...(c.cache ? [c.cache] : [])]) out.got.push(Topup.openCache(s, k, rng));
    if (id === 'all') { for (const x of Topup.caches) v.bought[x.id] = (v.bought[x.id] || 0) + 1; for (const [i, n] of Object.entries(Topup.grandRebate.items)) if (globalThis.WonderGear?.bagAdd) WonderGear.bagAdd(s, i, n); out.rebate = true; }
    else { v.bought[id] = (v.bought[id] || 0) + 1; if (id.startsWith('p') && !v.first.includes(id)) v.first.push(id); }
    if (Topup.caches.some(x => x.id === id) && Topup.allBought(s, now) && !v.rebate) { for (const [i, n] of Object.entries(Topup.grandRebate.items)) if (globalThis.WonderGear?.bagAdd) WonderGear.bagAdd(s, i, n); v.rebate = true; out.rebate = true; }
    if (id === 'all') v.rebate = true;
    Topup.festRecord(s, p.eur, now, c.prisms || 0);
    if (typeof Patron !== 'undefined') Patron.addEur(s, p.eur);
    if (typeof Grace !== 'undefined') out.grace = Grace.thank(s, p.eur, rng);
    return out;
  },
  allBought(s, now) { return Topup.caches.every(c => Topup.left(s, c.id, now) < 1); },
  openCache(s, kind, rng = Math.random) {
    const g = globalThis.WonderGear;
    if (kind === 'mount') { const all = (typeof mounts !== 'undefined' ? mounts : []).filter(m => m.id !== 'silver-tabby' && !m.rite && !(s.mountsOwned || []).includes(m.id)); if (!all.length) { s.pearls = (s.pearls || 0) + 30000; return { kind, pearls: 30000 }; } const m = all[Math.floor(rng() * all.length)]; s.mountsOwned = [...(s.mountsOwned || []), m.id]; return { kind, id: m.id, name: m.name }; }
    if (!g?.decoKinds?.[kind]) return { kind };
    const list = g.decoKinds[kind].list, d = list[Math.floor(rng() * list.length)], v = g.supremeState(s), store = g.decoKinds[kind].store;
    v[store][d.id] = (v[store][d.id] || 0) + 1; if (!v[kind]) v[kind] = d.id; g.supremePack(s, v); return { kind, id: d.id, name: d.name };
  },
  // pearls -> tickets of the running rite
  // from SVIP `swapSvip` only (user 2026-12-27: a free hero has 8-10 pulls a rite, not more)
  swapSvip: 4,
  canSwap(s) { const P = typeof Patron !== 'undefined' ? Patron : globalThis.Patron; return !!P && P.level(s) >= this.swapSvip; },
  pearlSwap(s, n, now = Date.now()) {
    if (!this.canSwap(s) || !Number.isInteger(n) || n < 1 || (s.pearls || 0) < n * Topup.pearlTicket || !(typeof Rites !== 'undefined')) return false;
    s.pearls -= n * Topup.pearlTicket; const r = Rites.state(s, now), rite = Rites.rite(Rites.period(now)); r.t[rite.id] = (r.t[rite.id] || 0) + n; return true;
  },
  valid(v) {
    const ids = [...Topup.prismPacks, ...Topup.weekly, ...Topup.caches].map(p => p.id);
    return v === undefined || (!!v && typeof v === 'object' && Number.isSafeInteger(v.week) && !!v.bought && typeof v.bought === 'object'
      && Object.entries(v.bought).every(([k, n]) => ids.includes(k) && Number.isInteger(n) && n >= 0 && n <= 999)
      && (v.first === undefined || Array.isArray(v.first) && v.first.every(k => /^p[1-7]$/.test(k))) && (v.rebate === undefined || typeof v.rebate === 'boolean')
      && (v.spent === undefined || Number.isSafeInteger(v.spent) && v.spent >= 0));
  },
};

// Top-up Fest (user photos of the reference's FestEvent Top-up tab, 2026-11-27): rewards for paying players on top of
// what they buy. Single Top-up: one transaction of at least a price pays that row (highest row it reaches, up to
// `limit` times a festival). Multi-Day: the festival's total opens rows. Daily: today's total opens rows (00:00 UTC).
// Festival = `festDays` UTC days from `festAnchor`. Counted only from `Topup.grant` (real payment NOT connected), so
// nothing moves until payments exist. Optional save field S.fest {p, sn{i:n}, sg{i:n}, m, mg[], d, dc, dg[]} (cents).
Object.assign(Topup, {
  festDays: 6, festAnchor: Date.UTC(2026, 10, 27),
  festSingle: [
    { eur: 1.09, limit: 3, give: { pearls: 3000, items: { chest2: 5, setAurora: 2 } } },
    { eur: 5.49, limit: 3, give: { pearls: 8000, items: { chest2: 5, setAurora: 4, awakenCore: 4 } } },
    { eur: 10.99, limit: 3, give: { pearls: 15000, items: { gearbox: 1, chest3: 3, setStar: 3 } } }],
  festMulti: [20.99, 31.99, 47.99, 54.99, 69.99, 78.99, 104.99, 173.09, 255.99].map((eur, i) => ({ eur, give: { pearls: 10000 * (i + 1), items: { chest3: 2 + i, awakenCore: 5 + 3 * i, ...(i > 2 ? { setStar: i } : {}), ...(i > 4 ? { setMoon: i - 3 } : {}), ...(i > 6 ? { setSun: i - 5 } : {}) } } })),
  festDaily: [1.09, 3.18, 5.49, 10.99, 20.99, 46.19, 54.99, 104.99, 173.09, 255.99, 345.99].map((eur, i) => ({ eur, give: { pearls: 2000 * (i + 1), items: { chest2: 1 + i, setAurora: 2 + i, ...(i > 2 ? { awakenCore: 2 * i } : {}), ...(i > 5 ? { gearbox: i - 4 } : {}), ...(i > 7 ? { setSun: 1 } : {}), ...(i > 2 ? { expPot3: i > 6 ? 2 : 1 } : {}), ...(i > 5 ? { dreamStone: 1 } : {}) } } })),
  festPeriod(now = Date.now()) { return Math.floor((now - Topup.festAnchor) / (Topup.festDays * 864e5)); },
  festEnds(now = Date.now()) { return Topup.festAnchor + (Topup.festPeriod(now) + 1) * Topup.festDays * 864e5; },
  festState(s, now = Date.now()) {
    const p = Topup.festPeriod(now), d = Math.floor(now / 864e5); let f = s.fest;
    if (!f || f.p !== p) f = s.fest = { p, sn: {}, sg: {}, m: 0, mg: [], d, dc: 0, dg: [] };
    if (f.d !== d) { f.d = d; f.dc = 0; f.dg = []; }
    return f;
  },
  festRecord(s, eur, now = Date.now()) {
    const f = Topup.festState(s, now), c = Math.round(eur * 100);
    f.m += c; f.dc += c;
    let i = -1; Topup.festSingle.forEach((r, k) => { if (c >= Math.round(r.eur * 100)) i = k; });
    if (i >= 0 && (f.sn[i] || 0) < Topup.festSingle[i].limit) f.sn[i] = (f.sn[i] || 0) + 1;
  },
  festPay(s, give) { s.pearls = (s.pearls || 0) + (give.pearls || 0); for (const [i, n] of Object.entries(give.items || {})) globalThis.WonderGear?.bagAdd?.(s, i, n); },
  festClaim(s, kind, i, now = Date.now()) {
    const f = Topup.festState(s, now);
    if (kind === 's') { const r = Topup.festSingle[i]; if (!r || (f.sg[i] || 0) >= (f.sn[i] || 0)) return false; f.sg[i] = (f.sg[i] || 0) + 1; Topup.festPay(s, r.give); return true; }
    const list = kind === 'm' ? Topup.festMulti : Topup.festDaily, got = kind === 'm' ? f.mg : f.dg, have = kind === 'm' ? f.m : f.dc, r = list[i];
    if (!r || got.includes(i) || have < Math.round(r.eur * 100)) return false; got.push(i); Topup.festPay(s, r.give); return true;
  },
  festDue(s, now = Date.now()) {
    const f = s.fest; if (!f || f.p !== Topup.festPeriod(now)) return false;
    return Topup.festSingle.some((r, i) => (f.sg[i] || 0) < (f.sn[i] || 0)) || Topup.festMulti.some((r, i) => !f.mg.includes(i) && f.m >= Math.round(r.eur * 100)) || (f.d === Math.floor(now / 864e5) && Topup.festDaily.some((r, i) => !f.dg.includes(i) && f.dc >= Math.round(r.eur * 100)));
  },
  festValid(f) {
    const n = (v, max) => Number.isSafeInteger(v) && v >= 0 && v <= max, map = o => !!o && typeof o === 'object' && Object.entries(o).every(([k, v]) => /^\d$/.test(k) && n(v, 3));
    const idx = (a, len) => Array.isArray(a) && a.length <= len && a.every(i => Number.isInteger(i) && i >= 0 && i < len);
    return f === undefined || !!f && Number.isSafeInteger(f.p) && map(f.sn) && map(f.sg) && n(f.m, 1e9) && idx(f.mg, Topup.festMulti.length) && Number.isSafeInteger(f.d) && n(f.dc, 1e9) && idx(f.dg, Topup.festDaily.length);
  }
});

// Top-up Fest, second part (user photos 2026-11-27): Grand Bundle (any top-up during the festival), Fortune (days with at
// least `fortuneEur`), Twin Luck (days with at least 6.59 / 15.99, a reward per day + a final row), and three
// rebates: Prism Cat (cumulative thresholds give paws; a paw draws a random share of a prism pool, the last draw
// empties it), Lucky Kitten (each single top-up of at least `kittenEur` gives a paw, smaller pool) and Lucky Wheel
// (a single top-up of a tier gives a spin; the spin multiplies that tier's prisms as a rebate). Placeholders.
Object.assign(Topup, {
  mega: { give: { pearls: 1300, items: { chest2: 5, setAurora: 10, awakenCore: 5 } }, frame: true },
  fortuneEur: 1.09,
  fortune: [1, 2, 3, 4, 5].map(d => ({ days: d, give: { pearls: 2000 * d, items: { setAurora: 4 + 2 * d, awakenCore: 4 + 2 * d } }, cache: d === 5 ? ['frame', 'bubble'] : null })),
  double: [
    { eur: 6.59, day: { pearls: 3000, items: { awakenCore: 6 } }, end: { items: { gearbox: 1, setStar: 5, chest3: 2 } } },
    { eur: 15.99, day: { pearls: 8000, items: { setStar: 2, awakenCore: 10 } }, end: { items: { gearbox: 3, setMoon: 4, setSun: 1 } } }],
  doubleDays: 6,
  meowSteps: [3.18, 5.49, 10.99, 20.99, 31.99, 47.99, 54.99, 69.99, 78.99, 104.99, 130.99, 173.09, 209.99, 255.99, 299.99, 345.99, 399.99],
  meowPool: 9500, kittenPool: 3750, kittenEur: 1.09, kittenMax: 9,
  // Lucky Kitten (user photos 2026-12-06 of the reference's Fortune Cat): each step = a SINGLE top-up of at least that much, once
  kittenSteps: [1.09, 5.49, 10.99, 20.99, 31.99, 54.99, 104.99, 209.99, 345.99],
  // Lucky Wheel (user 2026-12-06: "the best is EUR 10.99 for 680 prisms, it gives double; all the others less"): the odds
  // depend on the tier. The `best` tier lands 1.8-2.1x (mostly 2x), every other tier 1.1-1.7x (mostly 1.3x). Rebate rounds up.
  wheel: [1.1, 1.3, 1.5, 1.7, 1.8, 1.9, 2, 2.1], wheelOdds: [20, 60, 14, 6, 0, 0, 0, 0], wheelOddsBest: [0, 0, 0, 0, 10, 15, 70, 5],
  wheelTiers: [{ eur: 1.09, n: 1 }, { eur: 5.49, n: 3 }, { eur: 10.99, n: 3, best: true }, { eur: 20.99, n: 3 }, { eur: 31.99, n: 1 }, { eur: 54.99, n: 1 }, { eur: 104.99, n: 1 }],
  wheelOddsOf(t) { return Topup.wheelTiers[t]?.best ? Topup.wheelOddsBest : Topup.wheelOdds; },
  festDay(now = Date.now()) { return Math.floor((now - Topup.festAnchor) / 864e5) - Topup.festPeriod(now) * Topup.festDays; },
  festFill(f) {
    f.dm ??= {}; f.a ??= false; f.mg1 ??= false; f.fg ??= []; f.wg ??= [[], []]; f.we ??= [false, false];
    f.mp ??= 0; f.mu ??= 0; f.mpool ??= Topup.meowPool; f.kp ??= 0; f.ku ??= 0; f.kpool ??= Topup.kittenPool;
    f.rc ??= {}; f.ru ??= {}; f.rl ??= []; return f;
  },
  festRecordMore(s, eur, now, prisms) {
    const f = Topup.festFill(Topup.festState(s, now)), c = Math.round(eur * 100), d = Topup.festDay(now);
    f.a = true; f.dm[d] = (f.dm[d] || 0) + c;
    f.mp = Topup.meowSteps.filter(x => f.m >= Math.round(x * 100)).length;
    f.ks = Math.max(f.ks || 0, c); f.kp = Math.max(f.kp, Topup.kittenSteps.filter(x => f.ks >= Math.round(x * 100)).length);
    let t = -1; Topup.wheelTiers.forEach((x, i) => { if (c >= Math.round(x.eur * 100)) t = i; });
    if (t >= 0 && (f.rc[t] || 0) < Topup.wheelTiers[t].n) f.rc[t] = (f.rc[t] || 0) + 1;
  },
  daysAt(f, eur) { return Object.values(f.dm || {}).filter(v => v >= Math.round(eur * 100)).length; },
  festGrant(s, give, cache) {
    Topup.festPay(s, give);
    const got = []; for (const k of cache || []) got.push(Topup.openCache(s, k)); return got;
  },
  megaClaim(s, now) { const f = Topup.festFill(Topup.festState(s, now)); if (!f.a || f.mg1) return false; f.mg1 = true; Topup.festGrant(s, Topup.mega.give, ['frame']); return true; },
  fortuneClaim(s, i, now) { const f = Topup.festFill(Topup.festState(s, now)), r = Topup.fortune[i]; if (!r || f.fg.includes(i) || Topup.daysAt(f, Topup.fortuneEur) < r.days) return false; f.fg.push(i); Topup.festGrant(s, r.give, r.cache); return true; },
  doubleClaim(s, k, day, now) {
    const f = Topup.festFill(Topup.festState(s, now)), t = Topup.double[k]; if (!t) return false; const have = Topup.daysAt(f, t.eur);
    if (day === 'end') { if (f.we[k] || have < Topup.doubleDays) return false; f.we[k] = true; Topup.festPay(s, t.end); return true; }
    if (!Number.isInteger(day) || day < 0 || day >= Topup.doubleDays || f.wg[k].includes(day) || have < day + 1) return false;
    f.wg[k].push(day); Topup.festPay(s, t.day); return true;
  },
  // A paw draws a random share of what is left; the paw that is the last one the pool allows takes everything.
  pawDraw(s, kind, rng = Math.random, now) {
    const f = Topup.festFill(Topup.festState(s, now)), meow = kind === 'meow', max = meow ? Topup.meowSteps.length : Topup.kittenMax;
    const have = meow ? f.mp - f.mu : f.kp - f.ku, pool = meow ? f.mpool : f.kpool, used = meow ? f.mu : f.ku;
    if (have < 1 || pool < 1) return 0;
    const left = max - used, n = left <= 1 ? pool : Math.max(1, Math.min(pool, Math.floor(pool / left * (.3 + 1.4 * rng()))));
    if (meow) { f.mu++; f.mpool -= n; } else { f.ku++; f.kpool -= n; }
    s.scales = (s.scales || 0) + n; return n;
  },
  wheelSpin(s, t, rng = Math.random, now) {
    const f = Topup.festFill(Topup.festState(s, now)), tier = Topup.wheelTiers[t]; if (!tier || (f.ru[t] || 0) >= (f.rc[t] || 0)) return null;
    const odds = Topup.wheelOddsOf(t); let roll = rng() * odds.reduce((a, b) => a + b, 0), i = 0; while (roll >= odds[i] && i < odds.length - 1) { roll -= odds[i]; i++; }
    const pack = Topup.prismPacks.find(p => p.eur === tier.eur), base = pack ? pack.prisms : Math.round(tier.eur * 60), got = Math.ceil(base * Topup.wheel[i] - 1e-9);
    f.ru[t] = (f.ru[t] || 0) + 1; s.scales = (s.scales || 0) + got; f.rl.unshift([base, Topup.wheel[i], got]); f.rl.length = Math.min(f.rl.length, 10);
    return { index: i, mult: Topup.wheel[i], base, got };
  }
});
{
  const rec = Topup.festRecord, due = Topup.festDue, val = Topup.festValid;
  Topup.festRecord = (s, eur, now = Date.now(), prisms = 0) => { rec(s, eur, now); Topup.festRecordMore(s, eur, now, prisms); };
  Topup.festDue = (s, now = Date.now()) => {
    if (due(s, now)) return true; const f = s.fest; if (!f || f.p !== Topup.festPeriod(now)) return false; Topup.festFill(f);
    return (f.a && !f.mg1) || Topup.fortune.some((r, i) => !f.fg.includes(i) && Topup.daysAt(f, Topup.fortuneEur) >= r.days) || f.mp > f.mu || f.kp > f.ku || Object.keys(f.rc).some(t => (f.ru[t] || 0) < f.rc[t])
      || Topup.double.some((t, k) => Array.from({ length: Topup.doubleDays }, (_, d) => d).some(d => !f.wg[k].includes(d) && Topup.daysAt(f, t.eur) > d));
  };
  Topup.festValid = f => {
    if (!val(f) || f === undefined) return f === undefined;
    const n = (v, max) => v === undefined || Number.isSafeInteger(v) && v >= 0 && v <= max, ix = (a, len) => a === undefined || Array.isArray(a) && a.length <= len && a.every(i => Number.isInteger(i) && i >= 0 && i < len);
    const map = (o, keyMax, vMax) => o === undefined || !!o && typeof o === 'object' && Object.entries(o).every(([k, v]) => /^\d+$/.test(k) && +k <= keyMax && Number.isSafeInteger(v) && v >= 0 && v <= vMax);
    return map(f.dm, Topup.festDays, 1e9) && (f.a === undefined || typeof f.a === 'boolean') && (f.mg1 === undefined || typeof f.mg1 === 'boolean') && ix(f.fg, Topup.fortune.length)
      && (f.wg === undefined || Array.isArray(f.wg) && f.wg.length === 2 && f.wg.every(a => ix(a, Topup.doubleDays))) && (f.we === undefined || Array.isArray(f.we) && f.we.length === 2 && f.we.every(b => typeof b === 'boolean'))
      && n(f.mp, Topup.meowSteps.length) && n(f.mu, Topup.meowSteps.length) && n(f.mpool, Topup.meowPool) && n(f.kp, Topup.kittenMax) && n(f.ku, Topup.kittenMax) && n(f.kpool, Topup.kittenPool) && n(f.ks, 1e9)
      && map(f.rc, 9, 9) && map(f.ru, 9, 9) && (f.rl === undefined || Array.isArray(f.rl) && f.rl.length <= 10 && f.rl.every(r => Array.isArray(r) && r.length === 3 && r.every(v => typeof v === 'number' && v >= 0 && v < 1e7)));
  };
}
globalThis.Topup = Topup;

// TOPUP_UI
let topupTab = 'prisms', festTimer = 0;
let festTab = 's';
function tpClock(end) { const t = Math.max(0, end - Date.now()), d = Math.floor(t / 864e5), h = Math.floor(t % 864e5 / 36e5), m = Math.floor(t % 36e5 / 6e4); return (d ? d + 'd ' : '') + h + 'h ' + m + 'm'; }
const pearlIcon = (cls = '') => `<img class="pearl-ico ${cls}" src="${artPath('ui-pearl')}" alt="">`;
const prismIcon = (cls = '') => `<img class="prism-ico ${cls}" src="${artPath('ui-prism')}" alt="">`;
const euro = n => '€' + n.toFixed(2);
function tpLeftClock() { const ms = Math.max(0, Topup.weekEnds() - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d + 'd ' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
// What stands in a pack as enamel squares: [colour, picture, amount, name].
function tpParts(c) {
  const out = [];
  for (const k of [...(c.caches || []), ...(c.cache ? [c.cache] : [])]) out.push(['#ffb54a', `<img src="${artPath('topup-cache-' + k)}" alt="">`, 1, Topup.caches.find(x => x.id === k)?.name || k]);
  if (c.prisms) out.push(['#b784ff', `<img src="${artPath('ui-prism')}" alt="">`, c.prisms, 'Prisms']);
  if (c.pearls) out.push(['#6fb4ff', `<img src="${artPath('ui-pearl')}" alt="">`, c.pearls, 'Moon Pearls']);
  if (c.rite && typeof riteTicket === 'function') { const r = Rites.rite(Rites.period()); out.push(['#ff9ad5', riteTicket(r), c.rite, r.ticket]); }
  for (const [k, n] of Object.entries(c.mats || {})) { const m = WonderGear.materialDefs.find(x => x.id === k); out.push(['#b784ff', equipmentIcon(m.icon), n, m.name]); }
  for (const [i, n] of Object.entries(c.items || {})) { const it = WonderGear.bagItemById[i]; out.push([typeof bagHue === 'function' ? bagHue(it?.rarity) : '#f0a040', bagIcon(i), n, it?.name || i]); }
  return out;
}
const tpNum = n => typeof STORE_SHORT === 'function' ? STORE_SHORT(n) : fmt(n);
function tpTiles(c) { return tpParts(c).map(([h, p, n, name]) => `<span class="twg-t" style="--rarity:${h}" title="${esc(name)}">${p}<b${n > 999 ? ' class="w4"' : ''}>${tpNum(n)}</b></span>`).join(''); }
// Prism Bazaar (2027-01-01): a shop page like all others (the row `bazaar` of SHOPS, store.js): what stands in it. Payment is NOT connected: a tap opens the card `tpPayCard`.
const topupTabs = () => [['prisms', 'Prisms'], ['weekly', 'Weekly'], ['cache', 'Treat'], ['stone', 'Stones']];
function topupTime() { const t = typeof shopSel === 'function' ? shopSel('bazaar') : 'prisms'; return t === 'prisms' ? 'The first buy of each pack is <b>doubled</b>' : t === 'stone' ? `A missed week can wait <b>${Topup.stonePack.back} weeks</b>` : `New stock in <b>${tpLeftClock()}</b>`; }
function topupWares(tab) {
  const pack = (id, name, parts, o) => ({ k: id, hue: '#b784ff', ico: parts ? parts[0][1] : '', name, text: '', n: 1, price: euro(Topup.pack(id).eur), cur: '', have: Infinity, act: `topupAsk('${id}')`, parts, ...o });
  if (tab === 'weekly') return Topup.weekly.map(w => { const c = Topup.contents(S, w.id), left = Topup.left(S, w.id), p = tpParts(c); if (w.double) p[0][4] = '×2'; return pack(w.id, `${fmt(c.prisms)} Prisms, weekly`, p, { left, lim: w.limit, under: `Left ${left}` }); });
  if (tab === 'cache') return Topup.caches.map(x => pack(x.id, x.name, tpParts(Topup.contents(S, x.id)), { left: Topup.left(S, x.id), lim: 1 }))
    .concat(pack('all', 'All three', [...tpParts({ caches: Topup.caches.map(x => x.id) }), ['#ff6b7d', wico('gift'), 1, 'A gift on top']], { left: Topup.allLeft(S) ? 1 : 0, lim: 1, under: 'All three' }));
  if (tab === 'stone') { const P = Topup.stonePack; return Topup.stoneWeeks(S).map(x => ({ ...pack('p1', 'Stone Pack', tpParts({ mats: P.mats, items: P.items })), k: 'week' + x.ago, price: euro(P.eur), left: x.bought ? 0 : 1, lim: 1, act: `stonePackAsk(${x.week})`, under: x.ago === 0 ? 'This week' : x.ago === 1 ? 'Last week' : 'Earlier' })); }
  return Topup.prismPacks.map((p, i) => ({ ...pack(p.id, `${fmt(p.prisms)} Prisms`, null), short: fmt(p.prisms), ico: `<img src="${artPath('topup-pile-' + (i + 1))}" alt="">`, off: Topup.state(S).first.includes(p.id) ? '' : '×2', sub: `+${tpShort(p.prisms * Topup.pearlsPerPrism)}${pearlIcon()}` }));
}
const tpShort = n => n >= 1e4 ? Math.round(n / 1e3) + 'K' : fmt(n);
function topupGo() { shopTab.bazaar = topupTabs().some(t => t[0] === topupTab) ? topupTab : 'prisms'; topupTab = 'prisms'; storeOpen('bazaar'); }
function topupRedraw() { if (screen === 'shop') showStore(); else if (screen === 'festTop') showFest(); }
// The one card of everything that costs euros: what is in it, the thank-you sigils, the price.
function tpPayCard(o) {
  const test = typeof wowTestPay === 'function' && wowTestPay();
  popup(`<div class="tp-pay"><h2>${o.name}</h2><div class="skp-all pop">${o.tiles}</div>${o.text ? `<p>${o.text}</p>` : ''}
   ${typeof Grace !== 'undefined' ? `<p class="tp-grace-line"><img src="${artPath('grace-seal')}" alt="">A thank-you: ${esc(Grace.promise(o.eur))}</p>` : ''}
   ${o.out ? `<p class="den-why">${o.out}</p>` : `<p class="tp-small">${test ? 'Real-money payments are not connected in this prototype yet.' : 'Real-money payments are not connected yet, so nothing is charged and nothing is given.'}</p>`}
   <div class="den-actions"><button class="den-gold" ${o.out || !test ? 'disabled' : ''} onclick="${o.pay}">${denPlain}Buy ${euro(o.eur)}</button></div></div>`);
}
function topupAsk(id) {
  const p = Topup.pack(id), c = Topup.contents(S, id), left = id === 'all' ? Topup.allLeft(S) : Topup.left(S, id) > 0;
  tpPayCard({ name: id === 'all' ? 'All three caches' : p.name || (id.startsWith('p') ? fmt(p.prisms) + ' Prisms' : 'Weekly Pack'), eur: p.eur, pay: `topupTestPay('${id}')`, out: left ? '' : `Sold out. New stock in ${tpLeftClock()}.`,
    tiles: tpTiles(c) + (id === 'all' ? tpTiles({ items: Topup.grandRebate.items }) : ''), text: id === 'all' ? 'The last four are the gift for all three.' : p.what ? `Inside: ${p.what.replace('she does', 'you do')}.` : id.startsWith('p') && !Topup.state(S).first.includes(id) ? 'Doubled, because it is your first.' : '' });
}
// test purchase (payment NOT connected): pays the pack like a real top-up (fest, SVIP, Grace)
function topupTestPay(id) {
  const r = Topup.grant(S, id); if (!r) { toast('Sold out'); return; }
  $('#modal')?.close?.(); save(); wallet(); topupRedraw();
  const got = (r.got || []).filter(g => g.name).map(g => g.name);
  toast('Bought' + (r.prisms ? ' · +' + fmt(r.prisms) + ' prisms' : '') + (got.length ? ' · ' + got.join(', ') : ''));
}
// Starter packs offer (see Topup.starters): one fiery card for the current stage, three stage chips, the pet large, prize tiles, the
// price and a 30-minute "offer ends" clock. The card pops up by itself on the home screen (`firstAuto`, at most every FIRST_POP_MIN
// minutes per viewer, localStorage). The clock is a window (FIRST_WIN_MIN 30) that restarts FIRST_REST_H 2 h after it ran out.
const FIRST_POP_MIN = 20, FIRST_WIN_MIN = 30, FIRST_REST_H = 2;
function firstStore(k, v) { try { if (v === undefined) return +localStorage.getItem(k) || 0; localStorage.setItem(k, String(v)); } catch (e) { return 0; } }
function firstLeft(now = Date.now()) {
  let at = firstStore('wow-first-win'); const win = FIRST_WIN_MIN * 6e4;
  if (!at || now - at > win + FIRST_REST_H * 36e5) { at = now; firstStore('wow-first-win', at); }
  return Math.max(0, at + win - now);
}
function firstClock(ms) { const m = Math.floor(ms / 6e4), sec = Math.floor(ms % 6e4 / 1e3); return String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0'); }
let firstTimer = 0;
function firstPackShow() {
  summonArtVars?.(); bagArtVars?.(); const k = Topup.firstStage(S), all = Topup.starters, P = all[Math.min(k, all.length - 1)], done = k >= all.length;
  const pet = P.pet ? WonderGear.familiars.find(f => f.id === P.pet) : null, mount = P.mount && typeof mounts !== 'undefined' ? mounts.find(m => m.id === P.mount) : null, elf = P.elf ? WonderGear.companionSkins.elf.find(e => e.id === P.elf) : null;
  const hero = P.pet ? artPath(petArtId(P.pet)) : P.mount ? artPath('mount-icon-' + P.mount) : artPath('comp-elf-' + P.elf), heroName = pet?.name || mount?.name || elf?.name || '', dbg = typeof wowTestPay === 'function' && wowTestPay();
  const pink = WonderGear.gearRanks.find(q => q.id === P.rank), t = WonderGear.unlockedTier(S), gearArt = sl => artPath('gear-' + sl + '-t' + Math.min(8, Math.max(1, Math.ceil(t / 4))));
  const tile = (img, n, label) => `<span class="fp-tile" title="${label}">${img}${n ? `<b>${n}</b>` : ''}</span>`;
  const tiles = [...P.slots.map(sl => tile(`<img src="${gearArt(sl)}" alt=""><i class="fp-q" style="background:${pink.color}">T${t} Pink</i>`, '', pink.name)),
    tile(`<img src="${hero}" alt=""><i class="fp-q fp-sr">${P.pet ? '★★★★★' : P.mount ? 'Mount' : 'Elf'}</i>`, '', heroName),
    tile(`<img src="${artPath('ui-prism')}" alt="">`, fmt(P.prisms), 'Prisms'), tile(`<img src="${artPath('ui-pearl')}" alt="">`, fmt(P.pearls / 1000) + 'K', 'Moon Pearls'),
    tile(sumIcon(0), P.orbs, 'Star Orbs'), ...Object.entries(P.items).map(([i, n]) => tile(bagIcon(i), n, WonderGear.bagItemById[i]?.name || i))].join('');
  const chips = all.map((x, i) => `<span class="fp-chip ${i < k ? 'got' : i === k ? 'on' : ''}">${i < k ? '✓ ' : ''}${euro(x.eur)}</span>`).join('<i class="fp-arrow">›</i>');
  const line = P.pet ? `Claim a powerful 5-star pet · ${heroName}` : P.mount ? `Your first mount · ${heroName} + Mount upgrades` : `Your first elf · ${heroName} + Elf upgrades`;
  popup(`<div class="fp-card"><h2>${k === 0 ? 'First Top-up' : P.mount ? 'Mount Pack' : 'Elf Pack'}</h2><div class="fp-chips">${chips}</div>
    <div class="fp-stage"><img src="${hero}" alt="${heroName}"></div>
    <div class="fp-ribbon"><b>${line}</b></div><div class="fp-tiles">${tiles}</div>
    ${done ? '<p class="fp-done">All starter packs claimed ✓</p>' : `<p class="fp-clock">Offer ends in <b id="fpClock">${firstClock(firstLeft())}</b></p><button class="fp-buy" onclick="firstAsk()">${denPlain}${euro(P.eur)}</button>${dbg ? `<button class="fp-test" onclick="firstPay()">${denPlain}Test purchase</button>` : ''}`}</div>`);
  $('#modal').classList.add('bw-pop', 'fp-pop');
  clearInterval(firstTimer); if (!done) firstTimer = setInterval(() => { const el = document.getElementById('fpClock'); if (!el || !$('#modal').open) { clearInterval(firstTimer); return; } el.textContent = firstClock(firstLeft()); }, 1000);
}
// pops the current starter pack up on the home screen now and then (only while one is left to buy)
// The starter pack pops up by itself only from hero Lv. FIRST_POP_LV (not right after the beginner tips).
const FIRST_POP_LV = 10;
function firstAuto() {
  if (typeof Topup === 'undefined' || !Topup.firstOpen(S) || $('#modal')?.open || level() < FIRST_POP_LV) return; const now = Date.now();
  if (now - firstStore('wow-first-pop') < FIRST_POP_MIN * 6e4) return; firstStore('wow-first-pop', now);
  setTimeout(() => { if (screen === 'home' && !$('#modal')?.open) firstPackShow(); }, 1200);
}
function firstAsk() { const P = Topup.starters[Topup.firstStage(S)]; if (!P) return; popup(`<div class="tp-pop"><h2>Starter Pack</h2><p>${P.pet ? 'A 5-star pet' : P.mount ? 'A mount and its upgrades' : 'An elf and its upgrades'}, Pink gear, ${P.prisms} prisms, ${fmt(P.pearls)} Moon Pearls and ${P.orbs} Star Orbs, once.</p><p class="tp-small">Price ${euro(P.eur)}. Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p></div>`); $('#modal').classList.add('bw-pop'); }
function firstPay() { const k = Topup.firstStage(S), got = Topup.firstGrant(S); if (!got) return; if (typeof cuPaid === 'function') cuPaid(Topup.starters[k].eur); save(); wallet(); $('#modal')?.close?.(); render(); firstPackShow(); }
function stonePackAsk(week) { const P = Topup.stonePack, x = Topup.stoneWeeks(S).find(w => w.week === week); tpPayCard({ name: 'Stone Pack', eur: P.eur, pay: `stonePackPay(${week})`, tiles: tpTiles({ mats: P.mats, items: P.items }), text: 'For Gear Crafting, a whole week at once.', out: x && !x.bought ? '' : 'You have this one already.' }); }
function stonePackPay(week) { const got = Topup.stoneGrant(S, week); if (!got) return; if (typeof cuPaid === 'function') cuPaid(Topup.stonePack.eur); $('#modal')?.close?.(); save(); wallet(); topupRedraw(); toast('Bought · +' + got.mats.synthesis + ' Synthesis Stones'); }

// TOP-UP FEST (2027-01-01), a page of its own in the one format: Gifts (one buy, today, the whole festival), Days (buy on several days), Cats (paws draw prisms), Wheel (a spin pays a buy back).
const FEST_PAGES = { gifts: [['s', 'One buy'], ['d', 'Today'], ['m', 'Festival']], days: [['fortune', 'Any buy'], ['double0', '€6.59 a day'], ['double1', '€15.99 a day']], cats: [['meow', 'Prism Cat'], ['kitten', 'Lucky Kitten']], wheel: [['wheel', 'Wheel']] };
const festPage = () => Object.keys(FEST_PAGES).find(k => FEST_PAGES[k].some(x => x[0] === festTab)) || (festTab = 's', 'gifts');
const festCents = eur => Math.round(eur * 100);
function festReady(tab, f) {   // can something be taken on this tab now
  const T = Topup;
  if (tab === 's') return T.festSingle.some((r, i) => (f.sg[i] || 0) < (f.sn[i] || 0));
  if (tab === 'd') return T.festDaily.some((r, i) => !f.dg.includes(i) && f.dc >= festCents(r.eur));
  if (tab === 'm') return f.a && !f.mg1 || T.festMulti.some((r, i) => !f.mg.includes(i) && f.m >= festCents(r.eur));
  if (tab === 'fortune') return T.fortune.some((r, i) => !f.fg.includes(i) && T.daysAt(f, T.fortuneEur) >= r.days);
  if (/^double/.test(tab)) { const k = +tab.slice(-1), n = T.daysAt(f, T.double[k].eur); return Array.from({ length: T.doubleDays }, (_, d) => d).some(d => d < n && !f.wg[k].includes(d)) || n >= T.doubleDays && !f.we[k]; }
  if (tab === 'meow') return f.mp > f.mu && f.mpool > 0;
  if (tab === 'kitten') return f.kp > f.ku && f.kpool > 0;
  return T.wheelTiers.some((t, i) => (f.ru[i] || 0) < (f.rc[i] || 0));
}
function festGo(fn) { if (fn()) { save(); wallet(); toast('Gift taken'); } showFest(); }
let festRuns = [];   // what can be taken on the open tab
function festClaimGo(i) { festGo(festRuns[i]); }
function festClaimAll() { festGo(() => { let n = 0; for (const run of festRuns) for (let k = 0; k < 3 && run(); k++) n++; return n; }); }
function festTabGo(t) { festTab = t; showFest(); }
function festOpen() { openScreen('festTop'); }
// ready gifts first, taken ones last
function festRows(rows) { festRuns = rows.filter(r => r.ok && !r.done).map(r => r.run); const at = r => r.done ? 2 : r.ok ? 0 : 1; return rows.map((r, i) => ({ r, i })).sort((a, b) => at(a.r) - at(b.r) || a.i - b.i).map(({ r }) => `<div class="twg-row fst-r${r.done ? ' old' : ''}"><h3>${r.head}${r.sub ? `<small>${r.sub}</small>` : ''}</h3><div class="twg-ts">${r.sq}</div><div class="twg-act">${r.done ? '<span class="twg-done">✓</span>' : r.ok ? `<button class="twg-b" data-mk="1" onclick="festClaimGo(${festRuns.indexOf(r.run)})">${denPlain}Take</button>` : `<span class="twg-off">${r.need || ''}</span>`}</div></div>`).join(''); }
function festList(f) {
  const T = Topup, miss = (have, eur) => `${euro(Math.max(0, festCents(eur) - have) / 100)} to go`, frame = name => `<span class="twg-t" style="--rarity:#ffb54a" title="${name}"><img src="${artPath('topup-cache-' + (name === 'Chat bubble' ? 'bubble' : 'frame'))}" alt=""><b>1</b></span>`;
  if (festTab === 's') return festRows(T.festSingle.map((r, i) => { const got = f.sg[i] || 0, n = f.sn[i] || 0; return { head: `${euro(r.eur)} in one buy`, sub: `${got}/${r.limit}`, sq: tpTiles(r.give), ok: got < n, done: got >= r.limit, run: () => T.festClaim(S, 's', i) }; }));
  if (festTab === 'd') return festRows(T.festDaily.map((r, i) => ({ head: `${euro(r.eur)} today`, sq: tpTiles(r.give), ok: f.dc >= festCents(r.eur), done: f.dg.includes(i), run: () => T.festClaim(S, 'd', i), need: miss(f.dc, r.eur) })));
  if (festTab === 'm') return festRows([{ head: 'Any buy at all', sq: frame('Avatar frame') + tpTiles(T.mega.give), ok: f.a, done: f.mg1, run: () => T.megaClaim(S) }, ...T.festMulti.map((r, i) => ({ head: `${euro(r.eur)} in all`, sq: tpTiles(r.give), ok: f.m >= festCents(r.eur), done: f.mg.includes(i), run: () => T.festClaim(S, 'm', i), need: miss(f.m, r.eur) }))]);
  if (festTab === 'fortune') { const n = T.daysAt(f, T.fortuneEur); return festRows(T.fortune.map((r, i) => ({ head: `${r.days} day${r.days > 1 ? 's' : ''}`, sq: (r.cache ? frame('Avatar frame') + frame('Chat bubble') : '') + tpTiles(r.give), ok: n >= r.days, done: f.fg.includes(i), run: () => T.fortuneClaim(S, i), need: `${r.days - n} day${r.days - n > 1 ? 's' : ''} to go` }))); }
  if (/^double/.test(festTab)) { const k = +festTab.slice(-1), t = T.double[k], n = T.daysAt(f, t.eur), go = x => `${x} day${x > 1 ? 's' : ''} to go`;
    return festRows([...Array.from({ length: T.doubleDays }, (_, d) => ({ head: `Day ${d + 1}`, sq: tpTiles(t.day), ok: n > d, done: f.wg[k].includes(d), run: () => T.doubleClaim(S, k, d), need: go(d + 1 - n) })), { head: `All ${T.doubleDays} days`, sq: tpTiles(t.end), ok: n >= T.doubleDays, done: f.we[k], run: () => T.doubleClaim(S, k, 'end'), need: go(T.doubleDays - n) }]); }
  return T.wheelTiers.map((t, i) => { const ready = (f.rc[i] || 0) - (f.ru[i] || 0), left = t.n - (f.rc[i] || 0);
    return `<div class="twg-row fst-w"><span class="twg-t" style="--rarity:#b784ff"><img src="${artPath('topup-pile-' + (i + 1))}" alt=""></span><h3>${euro(t.eur)}${t.best ? '<em>Best</em>' : ''}<small>pays back up to ×${t.best ? '2.1' : '1.7'}</small></h3><div class="twg-act">${ready > 0 ? `<button class="twg-b" data-mk="1" onclick="festSpin(${i})">${denPlain}Spin${ready > 1 ? ' ' + ready : ''}</button>` : `<span class="twg-off">${left ? `${left} spin${left > 1 ? 's' : ''}` : 'All used'}</span>`}</div></div>`; }).join('');
}
function showFest() {
  clearInterval(festTimer); bagArtVars();
  const T = Topup, f = T.festFill(T.festState(S)), page = festPage(), tabs = FEST_PAGES[page], keep = document.querySelector('#main .skp-ls'), at = keep?.dataset?.t === festTab ? keep.scrollTop : 0;
  const top = `<button class="gml-play" onclick="topupTab='prisms';go('topup')">${denPlain}<b>Top up</b></button>`, list = `<div class="skp-ls" data-t="${festTab}">${/^(meow|kitten)$/.test(festTab) ? '' : festList(f)}</div>`;
  const tabRow = tabs.length > 1 ? `<div class="gml-tabs">${tabs.map(([k, n]) => `<button class="${k === festTab ? 'on' : ''}"${k !== festTab && festReady(k, f) ? ' data-mk="1"' : ''} aria-pressed="${k === festTab}" onclick="festTabGo('${k}')">${denPlain}${n}</button>`).join('')}</div>` : '';
  let pic = '', frame;
  if (page === 'cats') {
    const meow = festTab === 'meow', pool = meow ? f.mpool : f.kpool, have = meow ? f.mp - f.mu : f.kp - f.ku, max = meow ? T.meowSteps.length : T.kittenMax, used = meow ? f.mu : f.ku, steps = meow ? T.meowSteps : T.kittenSteps, sum = meow ? f.m : f.ks || 0, next = steps.find(x => sum < festCents(x));
    pic = `<img class="fst-cat" src="${artPath('topup-cat-' + festTab)}" alt="">`;
    frame = [tabRow, `<p class="fst-pool">${prismIcon()}<b>${fmt(pool)}</b><small>prisms wait in the pool</small></p>`,
      `<p class="gml-line">${next ? `Next paw: <b>${euro(next)}</b> ${meow ? 'in all' : 'in one buy'}` : 'Every paw is yours.'} · ${max - used} paws empty the pool</p>`,
      `<div class="twg-two"><button class="gml-play pale" onclick="festChances('${festTab}')">${denPlain}<b>Paws</b></button>${have > 0 && pool > 0 ? `<button class="gml-play" data-mk="1" onclick="festPaw('${festTab}')">${denPlain}<b>Draw ${have > 1 ? '×' + have : ''}</b></button>` : top}</div>`];
  } else if (page === 'wheel') {
    pic = `<div class="fst-wb"><div class="fst-wh"><div class="fst-disc" id="tpWheel">${T.wheel.map((m, i) => `<i style="--a:${i * 45 + 22.5}deg">×${m}</i>`).join('')}</div><img class="fst-hub" src="${artPath('ui-prism')}" alt=""><img class="fst-ring" src="${artPath('topup-wheel')}" alt=""></div></div>`;
    frame = [list, `<div class="twg-two fst-two"><button class="gml-play pale" onclick="festNews()">${denPlain}<b>Winners</b></button>${top}<button class="scn-skip fst-skip" aria-pressed="${festSkip()}" onclick="festSkipSet(!festSkip());showFest()">${denPlain}<i></i>Skip</button></div>`];
  } else {
    const have = festTab === 'd' ? f.dc : f.m; if (festTab === 's') pic = `<img class="fst-cat" src="${artPath('topup-pile-7')}" alt="">`;
    const steps = (festTab === 'd' ? T.festDaily : T.festMulti).map(r => festCents(r.eur)), goal = steps.find(x => have < x) || steps.at(-1);
    frame = [tabRow, festTab === 'd' || festTab === 'm' ? `<div class="skp-lv">${prismIcon()}<b>${euro(have / 100)}</b><span><i style="width:${Math.min(100, have / goal * 100)}%"></i></span><em>${euro(goal / 100)}</em></div>` : '', list, `<div class="twg-two">${festRuns.length > 1 ? `<button class="gml-play" data-mk="1" onclick="festClaimAll()">${denPlain}<b>Take all</b></button>` : ''}${top}</div>`];
  }
  const ends = festTab === 'd' ? (Math.floor(Date.now() / 864e5) + 1) * 864e5 : T.festEnds(), due = k => FEST_PAGES[k].some(x => festReady(x[0], f));
  gmLobby({ id: `fst twg gml-side fst-${page}${(page === 'gifts' || page === 'days') && festTab !== 's' ? ' gml-long' : festTab === 's' ? ' fst-short' : ''}`, title: page === 'wheel' ? 'Lucky Wheel' : page === 'cats' ? (festTab === 'meow' ? 'Prism Cat' : 'Lucky Kitten') : 'Top-up Fest', bg: 'topup-banner', back: "go('home')", top: [[prismIcon(), fmt(S.scales || 0)]],
    pic: `<p class="twg-count">${festTab === 'd' ? 'New day in' : 'Ends in'} <span data-fclock="${ends}">${tpClock(ends)}</span></p>${pic}`, frame,
    steps: [[prismIcon(), 'Buy prisms', 'Every buy in the festival counts here too.'], [wico('gift'), 'Take the gifts', 'For one buy, for the day, for all days.'], [wico('paw'), 'Paws and spins', 'They bring prisms back.']], foot: 'What is not taken is lost when the festival ends.',
    bar: [['gift', 'Gifts', "festTabGo('s')", due('gifts'), page === 'gifts'], ['calendar', 'Days', "festTabGo('fortune')", due('days'), page === 'days'], ['paw', 'Cats', "festTabGo('meow')", due('cats'), page === 'cats'], ['star', 'Wheel', "festTabGo('wheel')", due('wheel'), page === 'wheel']] });
  const ls = document.querySelector('#main .skp-ls'); if (ls && at) ls.scrollTop = at;
  festTimer = setInterval(() => { if (screen !== 'festTop') return clearInterval(festTimer); document.querySelectorAll('[data-fclock]').forEach(e => { const t = tpClock(+e.dataset.fclock); if (e.textContent !== t) e.textContent = t; }); }, 20000);
}
function festPaw(kind) { const n = Topup.pawDraw(S, kind); if (n) { save(); wallet(); } showFest(); if (n) resultShow({ title: 'Lucky Paw', win: true, body: `<div class="bag-gains">${tpTiles({ prisms: n })}</div>`, buttons: [['Confirm', 'gold', '']] }); }
function festSpin(t) {
  const r = Topup.wheelSpin(S, t); if (!r) return; save();
  const w = festSkip() ? null : document.getElementById('tpWheel'); if (w) { document.querySelectorAll('#main .fst-wheel .twg-b').forEach(b => b.disabled = true); w.style.transition = 'transform 2.4s cubic-bezier(.15,.8,.2,1)'; w.style.transform = `rotate(${1440 - (r.index * 45 + 22.5)}deg)`; }
  setTimeout(() => { wallet(); if (screen === 'festTop') showFest(); resultShow({ title: 'Lucky Wheel', kicker: `×${r.mult}`, win: true, body: `<div class="bag-gains">${tpTiles({ prisms: r.got })}</div>`, buttons: [['Confirm', 'gold', '']] }); }, w ? 2600 : 50);
}
function festSkip() { try { return localStorage.getItem('wow-fest-skip') === '1'; } catch { return false; } }
function festSkipSet(on) { try { localStorage.setItem('wow-fest-skip', on ? '1' : '0'); } catch { } }
// Paws: every step of the cat (Prism Cat = festival total, Lucky Kitten = best single buy)
function festChances(kind) {
  const f = Topup.festFill(Topup.festState(S)), meow = kind === 'meow', steps = meow ? Topup.meowSteps : Topup.kittenSteps, have = meow ? f.m || 0 : f.ks || 0;
  popup(`<div class="fst-pop"><h2>Paws</h2><p>A paw for each step, ${meow ? 'counting all you buy in the festival' : 'counting your biggest single buy'}. You have ${euro(have / 100)}.</p>${steps.map(x => { const ok = have >= festCents(x); return `<div class="fst-pr${ok ? ' ok' : ''}">${wico('paw')}<b>${euro(x)}</b><span>${ok ? '✓' : `${euro((festCents(x) - have) / 100)} to go`}</span></div>`; }).join('')}</div>`);
}
let festNewsTab = 'server';
function festNews(tab = festNewsTab) {
  festNewsTab = tab;
  const f = Topup.festFill(Topup.festState(S)), names = ['Mawi', 'Orrin', 'Sela', 'Brisk', 'Lumi', 'Tavi', 'Corin', 'Fen', 'Juno', 'Wren'], base = [60, 300, 680, 1280, 1980], seed = Topup.festPeriod() * 97 + Math.floor(Date.now() / 36e5);
  const line = (who, ai, b, m, g) => `<div class="fst-pr"><b>${who}${ai ? ' <i>AI</i>' : ''}</b><em>×${m}</em><span>${prismIcon()}${fmt(g)}</span></div>`;
  const ai = Array.from({ length: 10 }, (_, i) => { const k = (seed * 31 + i * 17) % 997, b = base[k % 5], t = Topup.wheelTiers.findIndex(x => (Topup.prismPacks.find(p => p.eur === x.eur) || {}).prisms === b), odds = Topup.wheelOddsOf(t); let r = (k * 7919 % 100) / 100 * odds.reduce((a, c) => a + c, 0), j = 0; while (r >= odds[j] && j < 7) { r -= odds[j]; j++; } const m = Topup.wheel[j]; return line(names[k % names.length], true, b, m, Math.ceil(b * m - 1e-9)); }).join('');
  const mine = f.rl.map(([b, m, g]) => line(esc(heroNm()), false, b, m, g)).join('') || '<p>No spins yet.</p>';
  popup(`<div class="fst-pop"><h2>Winners</h2><div class="gml-tabs">${[['server', 'Server'], ['mine', 'Mine']].map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" onclick="festNews('${k}')">${denPlain}${n}</button>`).join('')}</div>${tab === 'server' ? ai : mine}</div>`);
}

// Welcome windows (2026-12-18, user photos of the reference's login: "after choosing the hero and entering, these three windows always
// pop up": offline Training EXP, the Grand Bundle rebate caches, the Daily Pack). Ours: every time she enters the game from hero select
// (`heroStart` -> `loginPopsStart`), up to three light cards one after another on the home screen, each closed with the cross:
// 1) Idle Training: the Challenge idle loot gathered while away (shown from 10 min), Claim takes it at once;
// 2) Triple Treat: the three rebate caches of the week (hidden when all bought); 3) Weekly Packs: the five packs with a bulk price for
// what is left (hidden when sold out). A page reload that resumes a screen shows nothing; the tutorial and test pages skip them.
const LOGIN_IDLE_MIN = 10;
let loginQ = [], loginOn = false;
function loginPopsStart() {
  if (window.WOW_NO_GATE || (typeof tutActive === 'function' && tutActive())) return;
  loginQ = ['idle', ...loginOffer()]; loginOn = true;
  try { localStorage.setItem('wow-first-pop', String(Date.now())); } catch (e) {}   // the starter pack waits its turn
  setTimeout(loginNext, 1300);
}
// One offer a UTC day at most, and a different one each day (user 2026-12-18: the reference pushes the same two top-ups at every login, as if
// whoever enters must pay; we need not copy that): the day picks among the offers still on sale (Triple Treat, Weekly Packs, Stone Pack).
function loginOffer(now = Date.now()) {
  const day = Math.floor(now / 864e5); let seen = 0; try { seen = +localStorage.getItem('wow-login-offer') || 0; } catch (e) {}
  if (seen === day || WonderProgress.level(S.xp) < FIRST_POP_LV) return [];   // no offers in the first levels
  const all = ['cache', 'weekly', 'stone'].filter(k => k === 'cache' ? !Topup.allBought(S) : k === 'weekly' ? Topup.weekly.some(w => Topup.left(S, w.id)) : !Topup.stoneWeeks(S).find(x => x.ago === 0)?.bought);
  if (!all.length) return [];
  try { localStorage.setItem('wow-login-offer', String(day)); } catch (e) {}
  return [all[day % all.length]];
}
function loginNext() {
  if (!loginOn) return;
  if (screen !== 'home') { loginOn = false; loginQ = []; return; }
  if ($('#modal')?.open) { setTimeout(loginNext, 700); return; }
  while (loginQ.length) { const k = loginQ.shift(); if (loginShow(k)) { const m = $('#modal'); m.addEventListener('close', () => setTimeout(loginNext, 450), { once: true }); return; } }
  loginOn = false;
}
function loginShow(k) {
  if (typeof bagArtVars === 'function') bagArtVars();
  if (k === 'idle') {
    if (typeof Challenge === 'undefined' || (typeof Unlocks !== 'undefined' && Unlocks.why(S, 'cityExplore'))) return false;
    const g = Challenge.idle(S); if (g.ms < LOGIN_IDLE_MIN * 6e4) return false;
    const h = Math.floor(g.ms / 36e5), m = Math.floor(g.ms % 36e5 / 6e4), s = Math.floor(g.ms % 6e4 / 1e3);
    const cap = (Challenge.idleCapH || 24) * 36e5, pct = Math.min(100, Math.round(g.ms / cap * 100));
    const tile = (ic, n, name) => `<span class="li-tile">${ic}<b>${n}</b><small>${name}</small></span>`;
    popup(`<div class="li-card"><div class="li-ribbon"><b>Idle Training</b></div>
      <div class="li-hero"><img src="${artPath('challenge-training')}" alt=""><div class="li-time"><small>Training while you were away</small><b>${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s</b><i class="li-bar"><u style="width:${pct}%"></u></i><small>${g.full ? 'Full · claim to start again' : 'Fills up to ' + (Challenge.idleCapH || 24) + ' hours'}</small></div></div>
      <div class="li-exp">${uiIcon('exp')}<span><small>EXP gained</small><b>${xpFmt(g.xp)}</b></span></div>
      <div class="li-tiles">${g.gold ? tile(uiIcon('gold'), fmt(g.gold), 'Gold') : ''}${g.stone ? tile(equipmentIcon(WonderGear.materialDefs.find(d => d.id === 'stone').icon), fmt(g.stone), 'Crystals') : ''}</div>
      <button class="li-go" onclick="loginIdleTake()">${denPlain}Claim</button></div>`);
    $('#modal').classList.add('bw-pop', 'lp-pop'); return true;
  }
  const rows = tab => `<div class="lp-rows">${topupWares(tab).map(shopCell).join('')}</div>`;
  if (k === 'cache') {
    if (Topup.allBought(S)) return false;
    popup(`<div class="lp-card"><h2>Triple Treat</h2><p class="lp-line">New stock in ${tpLeftClock()}</p>${rows('cache')}</div>`);
    $('#modal').classList.add('bw-pop', 'lp-pop'); return true;
  }
  if (k === 'stone') {
    if (Topup.stoneWeeks(S).find(w => w.ago === 0)?.bought !== false) return false;
    popup(`<div class="lp-card"><h2>Stone Pack</h2><p class="lp-line">For Gear Crafting, a whole week at once</p>${rows('stone')}</div>`);
    $('#modal').classList.add('bw-pop', 'lp-pop'); return true;
  }
  if (k === 'weekly') {
    const rest = Topup.weekly.map(w => [w, Topup.left(S, w.id)]).filter(([, n]) => n); if (!rest.length) return false;
    popup(`<div class="lp-card"><h2>Weekly Packs</h2><p class="lp-line">New stock in ${tpLeftClock()}</p>${rows('weekly')}<div class="den-actions"><button class="den-gold" onclick="loginBulkAsk()">${denPlain}Buy all ${euro(rest.reduce((a, [w, n]) => a + w.eur * n, 0))}</button></div></div>`);
    $('#modal').classList.add('bw-pop', 'lp-pop'); return true;
  }
  return false;
}
function loginIdleTake() { const g = Challenge.claimIdle(S); if (g) { save(); wallet(); } $('#modal').close(); }
function loginBulkPay() { for (const w of Topup.weekly) while (Topup.left(S, w.id) > 0 && Topup.grant(S, w.id)); $('#modal')?.close?.(); save(); wallet(); toast('Weekly packs bought'); }
function loginBulkAsk() {
  const rest = Topup.weekly.map(w => [w, Topup.left(S, w.id)]).filter(([, n]) => n);
  tpPayCard({ name: 'All weekly packs', eur: rest.reduce((a, [w, n]) => a + w.eur * n, 0), pay: 'loginBulkPay()', out: rest.length ? '' : 'Sold out.', text: rest.map(([w, n]) => euro(w.eur) + ' ×' + n).join(', '),
    tiles: tpTiles(rest.reduce((o, [w, n]) => { for (let k = 0; k < n; k++) o = Topup.add(o, Topup.contents(S, w.id)); return o; }, {})) });
}
