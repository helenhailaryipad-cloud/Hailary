'use strict';
// Prism Bazaar: the top-up store (2026-11-27, user photos of the reference's Top-up / Daily Pack / MegaPack tabs).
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
  pearlSwap(s, n, now = Date.now()) {
    if (!Number.isInteger(n) || n < 1 || (s.pearls || 0) < n * Topup.pearlTicket || !(typeof Rites !== 'undefined')) return false;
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

// Top-up Fest, second part (user photos 2026-11-27): MegaPack (any top-up during the festival), Fortune (days with at
// least `fortuneEur`), Double Fortune (days with at least 6.59 / 15.99, a reward per day + a final row), and three
// rebates: Top-up Meow (cumulative thresholds give paws; a paw draws a random share of a prism pool, the last draw
// empties it), Lucky Kitten (each single top-up of at least `kittenEur` gives a paw, smaller pool) and Lucky Roulette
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
  meowPool: 9683, kittenPool: 3888, kittenEur: 1.09, kittenMax: 9,
  // Lucky Kitten (user photos 2026-12-06 of the reference's Fortune Cat): each step = a SINGLE top-up of at least that much, once
  kittenSteps: [1.09, 5.49, 10.99, 20.99, 31.99, 54.99, 104.99, 209.99, 345.99],
  // Lucky Roulette (user 2026-12-06: "the best is EUR 10.99 for 680 prisms, it gives double; all the others less"): the odds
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
// Bazaar Coupons (back 2026-12-20, user photos of the reference's Universal Ticket Top-up: "can be used to purchase premium
// content"; first built and removed 2026-11-27). A prepaid balance bought for real money in packs (100 coupons = EUR 1, a few rebate
// prisms on top). Coupons pay for any real-money offer at its euro price (Limited Editions, Elite Sale, Holiday Shop, Wing Atelier,
// Mythic Pets, starter packs, prism packs): a EUR 999.99 look is 99,999 coupons, bought ten packs at a time if a store caps one
// purchase. Paying with coupons counts like cash (Top-up Fest, SVIP, Grace) through `cuPaid`; buying coupons itself counts for
// nothing. Per hero, never traded, never expire. Save `S.coupons` (already validated). Payment for the packs is NOT connected yet:
// test mode buys them free (`couponBuyPay`).
Topup.couponPacks = [
  { id: 'c1', n: 549, eur: 5.49, rebate: 30 }, { id: 'c2', n: 1099, eur: 10.99, rebate: 68 }, { id: 'c3', n: 2099, eur: 20.99, rebate: 128 },
  { id: 'c4', n: 3199, eur: 31.99, rebate: 198 }, { id: 'c5', n: 5499, eur: 54.99, rebate: 328 }, { id: 'c6', n: 10499, eur: 104.99, rebate: 648 }];
Topup.couponCost = eur => Math.round(eur * 100);
Topup.couponBuy = (s, id) => { const c = Topup.couponPacks.find(x => x.id === id); if (!c) return null; s.coupons = Math.min(1e9, (s.coupons || 0) + c.n); s.scales = (s.scales || 0) + c.rebate; return c; };
globalThis.Topup = Topup;

// TOPUP_UI
let topupTab = 'prisms', topupTimer = 0;
let festTab = 's';
function tpClock(end) { const t = Math.max(0, end - Date.now()), d = Math.floor(t / 864e5), h = Math.floor(t % 864e5 / 36e5), m = Math.floor(t % 36e5 / 6e4); return (d ? d + 'd ' : '') + h + 'h ' + m + 'm'; }
function festClaimGo(kind, i) { if (Topup.festClaim(S, kind, i)) { save(); toast('Top-up Fest reward claimed.'); } showTopup(); }
const pearlIcon = (cls = '') => `<img class="pearl-ico ${cls}" src="${artPath('ui-pearl')}" alt="">`;
const prismIcon = (cls = '') => `<img class="prism-ico ${cls}" src="${artPath('ui-prism')}" alt="">`;
const euro = n => '€' + n.toFixed(2);
function tpLeftClock() { const ms = Math.max(0, Topup.weekEnds() - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d + 'd ' + String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); }
function tpTiles(c) {
  let h = '';
  if (c.prisms) h += `<span class="tp-tile">${prismIcon()}<b>${fmt(c.prisms)}</b></span>`;
  if (c.pearls) h += `<span class="tp-tile">${pearlIcon()}<b>${fmt(c.pearls)}</b></span>`;
  if (c.rite && typeof riteTicket === 'function') h += `<span class="tp-tile">${riteTicket(Rites.rite(Rites.period()))}<b>${fmt(c.rite)}</b></span>`;
  for (const [i, n] of Object.entries(c.items || {})) h += `<span class="tp-tile">${bagIcon(i)}<b>${n}</b></span>`;
  return h;
}
function showTopup() {
  clearInterval(topupTimer); bagArtVars();
  if (!['fest', 'cache', 'weekly', 'stone', 'prisms', 'coupons'].includes(topupTab)) topupTab = 'prisms';
  const tabs = [['fest', 'Top-up Fest', 'quests'], ['cache', 'Triple Treat', 'gift'], ['weekly', 'Weekly Packs', 'chest'], ['stone', 'Stone Pack', 'craft'], ['prisms', 'Prisms', 'prism'], ['coupons', 'Coupons', 'coupon']];
  let body = '';
  if (topupTab === 'prisms') body = `<div class="tp-grid">${Topup.prismPacks.map((p, i) => { const first = !Topup.state(S).first.includes(p.id);
    return `<button class="tp-card" onclick="topupAsk('${p.id}')">${denPlain}${first ? '<i class="tp-x2">First buy ×2</i>' : ''}<b class="tp-amt">${prismIcon()}${fmt(p.prisms)}</b><img class="tp-pile" src="${artPath('topup-pile-' + (i + 1))}" alt=""><small class="tp-gift">Gift: ${pearlIcon()} × ${fmt(p.prisms * Topup.pearlsPerPrism)}</small><span class="tp-price">${euro(p.eur)}</span></button>`; }).join('')}</div>`;
  else if (topupTab === 'weekly') body = `<p class="tp-note">Weekly packs · new stock in <b data-tpclock>${tpLeftClock()}</b></p><div class="tp-week">${Topup.weekly.map((w, i) => { const left = Topup.left(S, w.id), c = Topup.contents(S, w.id);
    return `<div class="tp-wk tp-wk${i + 1} ${left ? '' : 'out'}"><p class="tp-val"><small>Value</small>${prismIcon()}${fmt(w.value)}</p>${w.double ? `<i class="tp-x2">Prisms ×2!</i><p class="tp-dbl">${prismIcon()}<s>${fmt(w.prisms)}</s> → <b>${fmt(w.prisms * 2)}</b></p>` : ''}<img class="tp-wpile" src="${artPath('topup-pile-' + (i + 2))}" alt=""><div class="tp-wtiles">${tpTiles(c)}</div><s>${euro(w.was)}</s><button class="tp-buy" ${left ? '' : 'disabled'} onclick="topupAsk('${w.id}')">${denPlain}${left ? euro(w.eur) : 'Sold out'}</button><small>${w.limit - left}/${w.limit}</small></div>`; }).join('')}</div>`;
  else if (topupTab === 'stone') { const P = Topup.stonePack, dbg = typeof wowTestPay === 'function' && wowTestPay(), md = id => WonderGear.materialDefs.find(m => m.id === id);
    const tiles = Object.entries(P.mats).filter(([k]) => k !== 'synthesis').map(([k, n]) => `<span class="tp-tile" onclick="materialInfo('${k}')">${equipmentIcon(md(k).icon)}<b>${fmt(n)}</b></span>`).join('') + tpTiles({ items: P.items });
    body = `<p class="tp-note">Stone Pack · ${fmt(P.mats.synthesis)} Synthesis Stones a week · missed weeks can be recovered for ${P.back} weeks</p><div class="tp-stone">${Topup.stoneWeeks(S).map(x => `<div class="tp-sp ${x.bought ? 'out' : ''}"><h3>Synthesis Stone<i>${x.ago === 0 ? 'This week' : x.ago === 1 ? 'Last week' : x.ago + ' weeks ago'}</i></h3><p class="tp-spval">Great Value <b>${P.value}%</b></p><div class="tp-sphero"><span class="tp-tile big" onclick="materialInfo('synthesis')">${equipmentIcon(md('synthesis').icon)}<b>${P.mats.synthesis}</b></span></div><div class="tp-wtiles">${tiles}</div><small>Get all rewards for 7 days</small>${x.bought ? `<button class="tp-buy" disabled>${denPlain}Bought</button>` : `<button class="tp-buy" onclick="stonePackAsk(${x.week})">${denPlain}${x.ago ? 'Recover' : 'Buy'} · ${euro(P.eur)}</button>${dbg ? `<button class="tp-fclaim on" onclick="stonePackPay(${x.week})">${denPlain}Test purchase</button>` : ''}`}</div>`).join('')}</div>`; }
  else if (topupTab === 'cache') { const allBought = Topup.allBought(S);
    body = `<p class="tp-note">Each cache once a week · new stock in <b data-tpclock>${tpLeftClock()}</b></p>${Topup.caches.map((c, i) => { const left = Topup.left(S, c.id);
      return `<div class="tp-cache tp-c${i + 1} ${left ? '' : 'out'}"><div class="tp-cbox"><img src="${artPath('topup-cache-' + c.id)}" alt=""><b>${c.name}</b><small>${c.what}</small></div><div class="tp-cright"><div class="tp-ctiles">${tpTiles({ prisms: c.prisms * 2, pearls: c.pearls, items: c.items })}</div><p><s>Usual price ${euro(c.was)}</s></p><button class="tp-buy" ${left ? '' : 'disabled'} onclick="topupAsk('${c.id}')">${denPlain}${left ? euro(c.eur) : 'Bought'}</button><i class="tp-rebate">Rebate<br>1000%</i></div></div>`; }).join('')}
     <div class="tp-grand"><div><b>Buy all three caches</b><small>and claim the Grand Rebate</small></div><div class="tp-ctiles">${tpTiles({ items: Topup.grandRebate.items })}</div></div>
     <button class="tp-all" ${Topup.allLeft(S) ? '' : 'disabled'} onclick="topupAsk('all')">${denPlain}${allBought ? 'All bought this week' : euro(Topup.cacheAll.eur) + ' · all three'}<i>${Topup.cacheAll.off}% off</i></button>`; }
  if (topupTab === 'fest') {
    const f = Topup.festState(S), eu = c => euro(c / 100), cl = (kind, i, ok, done) => done ? `<button class="tp-fclaim done" disabled>${denPlain}Claimed</button>` : ok ? `<button class="tp-fclaim on" onclick="festClaimGo('${kind}',${i})">${denPlain}Claim</button>` : `<button class="tp-fclaim" onclick="topupTab='prisms';showTopup()">${denPlain}Top-up</button>`;
    const row = (head, give, btn, note = '') => `<div class="tp-frow"><p class="tp-fhead">${head}</p><div class="tp-fbody"><div class="tp-ctiles">${tpTiles(give)}</div><div class="tp-fact">${btn}${note}</div></div></div>`;
    const ends = festTab === 'd' ? (Math.floor(Date.now() / 864e5) + 1) * 864e5 : Topup.festEnds();
    let list = '';
    if (festTab === 's') list = Topup.festSingle.map((r, i) => row(`Top up <b>${euro(r.eur)}</b> in a single purchase to claim`, r.give, cl('s', i, (f.sg[i] || 0) < (f.sn[i] || 0), (f.sg[i] || 0) >= r.limit), `<small>Limit: ${f.sg[i] || 0}/${r.limit}</small>`)).join('');
    else if (['s', 'm', 'd'].includes(festTab)) { const items = festTab === 'm' ? Topup.festMulti : Topup.festDaily, have = festTab === 'm' ? f.m : f.dc, got = festTab === 'm' ? f.mg : f.dg;
      list = items.map((r, i) => row(`${festTab === 'm' ? 'Top up during the festival' : 'Top up today'} <b class="${have >= Math.round(r.eur * 100) ? 'ok' : 'low'}">${eu(have)}</b>/${euro(r.eur)}`, r.give, cl(festTab, i, have >= Math.round(r.eur * 100), got.includes(i)))).join(''); }
    if (['mega', 'fortune', 'double', 'meow', 'kitten', 'wheel'].includes(festTab)) { list = festMore(f); }
    body = `<div class="tp-fsub">${[['s', 'Single Top-up'], ['m', 'Multi-Day'], ['d', 'Daily Top-up'], ['mega', 'MegaPack'], ['fortune', 'Fortune'], ['double', 'Double Fortune'], ['meow', 'Top-up Meow'], ['kitten', 'Lucky Kitten'], ['wheel', 'Lucky Roulette']].map(([k, n]) => `<button class="${k === festTab ? 'on' : ''}" onclick="festTab='${k}';showTopup()">${denPlain}${n}</button>`).join('')}</div>
     <p class="tp-note">Rewards on top of every prism pack · ${festTab === 'd' ? 'resets' : 'ends'} in <b>${tpClock(ends)}</b>. Real-money payments are not connected yet, so progress stays at ${euro(0)} for now.</p><div class="tp-flist">${list}</div>`;
  }
  if (topupTab === 'coupons') body = `<p class="tp-note">Coupons pay for any real-money offer at its euro price · you have <b>${fmt(S.coupons || 0)}</b></p><div class="tp-grid cp-grid">${Topup.couponPacks.map((c, i) => `<button class="tp-card cp-card" onclick="couponBuyAsk('${c.id}')">${denPlain}<b class="tp-amt">${cpArt(0, 'cp-ic')}${fmt(c.n)}</b>${cpArt(i, 'tp-pile cp-pile')}<i class="cp-reb">Rebate ${prismIcon()}${c.rebate}</i><span class="tp-price">${euro(c.eur)}</span></button>`).join('')}</div>${couponRulesHtml()}`;
  if (topupTab === 'prisms' && typeof Grace !== 'undefined') body += `<button class="tp-grace" onclick="graceOpen('topup')">${denPlain}<img src="${artPath('grace-seal')}" alt=""><span><b>Every top-up brings Grace Sigils</b><small>A thank-you for each purchase: raise the seven emblems of Starlight Grace</small></span>${Grace.due(S) ? '<i class="gr-dot"></i>' : ''}<em>›</em></button>`;
  if (topupTab === 'prisms') body += `<div class="tp-swap"><h3>Spend Moon Pearls</h3><p>Swap pearls for tickets of the running rite, ${Rites.rite(Rites.period()).name}: ${pearlIcon()} ${fmt(Topup.pearlTicket)} = 1 ticket.</p><div class="tp-swaprow">${[1, 10, 50].map(n => `<button class="tp-buy" ${(S.pearls || 0) < n * Topup.pearlTicket ? 'disabled' : ''} onclick="topupSwap(${n})">${denPlain}${pearlIcon()}${fmt(n * Topup.pearlTicket)} → ${n}</button>`).join('')}</div></div>`;
  $('#main').innerHTML = `<section class="tp-room" data-tab="${topupTab}">
   <div class="tp-top"><button data-back aria-label="Back" onclick="go('home')">‹</button><div class="tp-ribbon">Prism Bazaar</div>
    <span class="tp-chip">${uiIcon('gold') + fmt(S.gold)}</span><span class="tp-chip">${pearlIcon()}${fmt(S.pearls || 0)}</span><span class="tp-chip">${prismIcon()}${fmt(S.scales || 0)}</span>${couponChip()}</div>
   <div class="tp-banner" style="--tpb:url('${artPath('topup-banner')}')"><h1>${topupTab === 'prisms' ? 'Prism Top-up' : topupTab === 'stone' ? 'Stone Pack' : topupTab === 'weekly' ? 'Weekly Packs' : topupTab === 'fest' ? 'Top-up Fest' : topupTab === 'coupons' ? 'Coupon Top-up' : 'Triple Treat'}</h1></div>
   <div class="tp-body">${body}</div>
   <div class="tp-nav">${tabs.map(([id, name, icon]) => `<button class="${id === topupTab ? 'on' : ''}" onclick="topupTab='${id}';showTopup()">${denPlain}${id === 'cache' ? '<i class="tp-badge">2×</i>' : ''}${icon === 'coupon' ? cpArt(0, 'gpt-icon cp-navic') : uiIcon(icon)}<span>${name}</span></button>`).join('')}</div>
  </section>`;
  { const row = document.querySelector('.tp-fsub'), on = row?.querySelector?.('.on'); if (row && on) row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2; }
  topupTimer = setInterval(() => { if (screen !== 'topup' && screen !== 'festTop') return clearInterval(topupTimer); document.querySelectorAll('[data-tpclock]').forEach(e => e.textContent = tpLeftClock()); }, 30000);
}
function topupAsk(id) {
  const p = Topup.pack(id), c = Topup.contents(S, id);
  popup(`<div class="tp-pop"><h2>${id === 'all' ? 'Triple Treat · all three' : p.name || (p.prisms && id.startsWith('p') ? fmt(p.prisms) + ' prisms' : 'Weekly pack')}</h2>
   <div class="tp-ctiles">${tpTiles(c)}${(c.caches || (c.cache ? [c.cache] : [])).map(k => `<span class="tp-tile"><img src="${artPath('topup-cache-' + k)}" alt=""><b>1</b></span>`).join('')}</div>
   ${id === 'all' ? `<p>Plus the Grand Rebate:</p><div class="tp-ctiles">${tpTiles({ items: Topup.grandRebate.items })}</div>` : ''}
   ${typeof Grace !== 'undefined' ? `<p class="tp-grace-line"><img src="${artPath('grace-seal')}" alt="">Thank-you gift: ${esc(Grace.promise(p.eur))} for Starlight Grace</p>` : ''}
   <p class="tp-small">Price ${euro(p.eur)}. Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>
   ${(id === 'all' ? Topup.allLeft(S) : Topup.left(S, id) > 0) ? couponLine(p.eur, `topupTestPay('${id}')`) : ''}
   ${(typeof wowTestPay === 'function' && wowTestPay()) && (id === 'all' ? Topup.allLeft(S) : Topup.left(S, id) > 0) ? `<button class="tp-buy" onclick="topupTestPay('${id}')">${denPlain}Test purchase</button>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
// test purchase (payment NOT connected): pays the pack like a real top-up (fest, SVIP, Grace)
function topupTestPay(id) {
  const r = Topup.grant(S, id); if (!r) { toast('Sold out'); return; }
  cpSettle();
  $('#modal')?.close?.(); save(); wallet(); if (screen === 'topup') showTopup();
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
function firstAuto() {
  if (typeof Topup === 'undefined' || !Topup.firstOpen(S) || $('#modal')?.open) return; const now = Date.now();
  if (now - firstStore('wow-first-pop') < FIRST_POP_MIN * 6e4) return; firstStore('wow-first-pop', now);
  setTimeout(() => { if (screen === 'home' && !$('#modal')?.open) firstPackShow(); }, 1200);
}
function firstAsk() { const P = Topup.starters[Topup.firstStage(S)]; if (!P) return; popup(`<div class="tp-pop"><h2>Starter Pack</h2><p>${P.pet ? 'A 5-star pet' : P.mount ? 'A mount and its upgrades' : 'An elf and its upgrades'}, Pink gear, ${P.prisms} prisms, ${fmt(P.pearls)} Moon Pearls and ${P.orbs} Star Orbs, once.</p><p class="tp-small">Price ${euro(P.eur)}. Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>${couponLine(P.eur, 'firstPay()')}</div>`); $('#modal').classList.add('bw-pop'); }
function firstPay() { const k = Topup.firstStage(S), got = Topup.firstGrant(S); if (!got) return; if (typeof cuPaid === 'function') cuPaid(Topup.starters[k].eur); save(); wallet(); $('#modal')?.close?.(); render(); firstPackShow(); }
function stonePackAsk(week) { const P = Topup.stonePack; popup(`<div class="tp-pop"><h2>Stone Pack</h2><p>${P.mats.synthesis} Synthesis Stones and crafting materials for the week, all at once.</p><p class="tp-small">Price ${euro(P.eur)}. Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p></div>`); $('#modal').classList.add('bw-pop'); }
function stonePackPay(week) { const got = Topup.stoneGrant(S, week); if (!got) return; if (typeof cuPaid === 'function') cuPaid(Topup.stonePack.eur); save(); wallet(); showTopup(); }
function topupSwap(n) { if (!Topup.pearlSwap(S, n)) { toast('Not enough Moon Pearls'); return; } save(); wallet(); showTopup(); toast('+' + n + ' rite tickets'); }

// Top-up Fest second part: MegaPack, Fortune, Double Fortune, Top-up Meow, Lucky Kitten, Lucky Roulette (light cards)
function festMore(f) {
  const T = Topup; T.festFill(f);
  const btn = (ok, done, act, label = 'Claim') => done ? `<button class="tp-fclaim done" disabled>${denPlain}Claimed</button>` : ok ? `<button class="tp-fclaim on" onclick="${act}">${denPlain}${label}</button>` : `<button class="tp-fclaim" onclick="topupTab='prisms';showTopup()">${denPlain}Top-up</button>`;
  const row = (head, give, b, extra = '') => `<div class="tp-frow"><p class="tp-fhead">${head}</p><div class="tp-fbody"><div class="tp-ctiles">${tpTiles(give)}${extra}</div><div class="tp-fact">${b}</div></div></div>`;
  const frame = n => `<span class="tp-tile tp-fx">✦<b>${n}</b></span>`;
  if (festTab === 'mega') return `<div class="tp-mega"><h3>MegaPack</h3><p>Top up any amount during the festival to claim an exclusive avatar frame and a chest of forge materials.</p><div class="tp-ctiles">${frame('Frame')}${tpTiles(T.mega.give)}</div>${btn(f.a, f.mg1, 'festGo(()=>Topup.megaClaim(S))')}</div>`;
  if (festTab === 'fortune') { const days = T.daysAt(f, T.fortuneEur); return T.fortune.map((r, i) => row(`Top up at least ${euro(T.fortuneEur)} on <b class="${days >= r.days ? 'ok' : 'low'}">${days}</b>/${r.days} days`, r.give, btn(days >= r.days, f.fg.includes(i), `festGo(()=>Topup.fortuneClaim(S,${i}))`), r.cache ? frame('Frame') + frame('Bubble') : '')).join(''); }
  if (festTab === 'double') return T.double.map((t, k) => { const days = T.daysAt(f, t.eur), today = f.dm[T.festDay()] || 0;
    return `<div class="tp-dbl tp-dbl${k}"><div class="tp-dhead"><b>${euro(t.eur)}</b><span>Topped up ${euro(today / 100)}/${euro(t.eur)} today · ${days}/${T.doubleDays} days</span></div>
     <div class="tp-ddays">${Array.from({ length: T.doubleDays }, (_, d) => `<button class="tp-dday ${f.wg[k].includes(d) ? 'got' : days > d ? 'ok' : ''}" onclick="festGo(()=>Topup.doubleClaim(S,${k},${d}))" ${days > d && !f.wg[k].includes(d) ? '' : 'disabled'}>${denPlain}<span class="tp-ctiles">${tpTiles(t.day)}</span><small>${d + 1} Day${f.wg[k].includes(d) ? ' ✓' : ''}</small></button>`).join('')}</div>
     <div class="tp-dend"><div class="tp-ctiles">${tpTiles(t.end)}</div>${btn(days >= T.doubleDays, f.we[k], `festGo(()=>Topup.doubleClaim(S,${k},'end'))`)}</div></div>`; }).join('');
  if (festTab === 'meow' || festTab === 'kitten') { const meow = festTab === 'meow', pool = meow ? f.mpool : f.kpool, have = meow ? f.mp - f.mu : f.kp - f.ku, max = meow ? T.meowSteps.length : T.kittenMax, used = meow ? f.mu : f.ku;
    return `<div class="tp-cat tp-cat-${festTab}"><h3>${meow ? 'Top-up Meow' : 'Lucky Kitten'}</h3>
     <div class="tp-catstage"><img class="tp-catart" src="${artPath('topup-cat-' + festTab)}" alt=""><p class="tp-catsay">${meow ? 'A Lucky Paw each time your <b>festival top-up total</b> reaches the next amount!' : 'A Lucky Paw each time a <b>single top-up</b> reaches the next amount!'}</p></div>
     <div class="tp-catbox"><p class="tp-catlbl">Prisms left in the pool</p><div class="tp-catnum">${String(pool).padStart(4, '0').split('').map(d => `<b>${d}</b>`).join('')}</div></div>
     <div class="tp-catleft"><span><b>${max - used}</b> draws left to empty the pool</span><button onclick="festChances('${festTab}')">${denPlain}Obtain Chances</button></div>
     <button class="tp-catdraw ${have > 0 && pool > 0 ? 'on' : ''}" ${have > 0 && pool > 0 ? '' : 'disabled'} onclick="festPaw('${festTab}')">${denPlain}🐾 ${have}/${Math.max(1, have)} Draw</button>
     <p class="tp-catrule">A paw draws a random share of the prism pool; the last of ${max} draws takes all that is left.</p></div>`; }
  if (festTab === 'wheel') { const spins = T.wheelTiers.map((t, i) => [t, i, (f.rc[i] || 0) - (f.ru[i] || 0), t.n - (f.rc[i] || 0)]);
    return `<div class="tp-wheelbox"><div class="tp-wheel" id="tpWheel">${T.wheel.map((m, i) => `<i style="--a:${i * 45 + 22.5}deg">${m}</i>`).join('')}<span class="tp-whub">${prismIcon()}</span></div><span class="tp-wptr">▼</span>
      <div class="tp-wtools"><button class="tp-fclaim" onclick="festNews()">${denPlain}★ Lucky Star</button><button class="tp-fclaim" onclick="festWheelRules()">${denPlain}?</button><label class="tp-wskip"><input type="checkbox" ${festSkip() ? 'checked' : ''} onchange="festSkipSet(this.checked)"> Skip</label></div><p class="tp-catrule">The more you top up, the more the rebate: a single top-up of a tier gives a spin; the spin pays that tier's prisms × the multiplier.</p></div>
      ${spins.map(([t, i, ready, left]) => `<div class="tp-frow"><div class="tp-fbody"><img class="tp-wpic" src="${artPath('topup-pile-' + Math.min(7, i + 1))}" alt=""><div class="tp-wtier"><b>Top-up ${euro(t.eur)} tier${t.best ? ' <i class="tp-wbest">Up to 2.1× · best rebate!</i>' : ''}</b><small>${left} rebate chances left${ready > 0 ? ` · ${ready} ready` : ''}</small></div><div class="tp-fact">${ready > 0 ? `<button class="tp-fclaim on" onclick="festSpin(${i})">${denPlain}Spin</button>` : `<button class="tp-fclaim" onclick="topupTab='prisms';showTopup()">${denPlain}Top up</button>`}</div></div></div>`).join('')}`; }
  return '';
}
function festGo(fn) { if (fn()) { save(); toast('Top-up Fest reward claimed.'); } showTopup(); }
function festPaw(kind) { const n = Topup.pawDraw(S, kind); if (n) { save(); toast('Lucky Paw: +' + fmt(n) + ' prisms!'); } showTopup(); }
function festSpin(t) {
  const r = Topup.wheelSpin(S, t); if (!r) return; save();
  const w = festSkip() ? null : document.getElementById('tpWheel'); if (w) { w.style.transition = 'transform 2.4s cubic-bezier(.15,.8,.2,1)'; w.style.transform = `rotate(${1440 - (r.index * 45 + 22.5)}deg)`; }
  setTimeout(() => { showTopup(); resultShow({ title: 'Lucky Roulette', kicker: r.mult + '× rebate', win: true, body: `<div class="bag-gains">${tpTiles({ prisms: r.got })}</div><p class="wr-note">Top-up of ${fmt(r.base)} prisms × ${r.mult} = ${fmt(r.got)} prisms.</p>`, buttons: [['Confirm', 'gold', '']] }); }, w ? 2600 : 50);
}
function festWheelRules() {
  popup(`<div class="tp-news"><h2>Lucky Roulette</h2><div class="tp-nlist"><p>1. A single top-up of a listed tier gives one spin of that tier (as many times as the tier allows). The spin returns that top-up's prisms × the multiplier as a bonus.</p><p>2. The ${euro(Topup.wheelTiers.find(t => t.best).eur)} tier is the luckiest: it lands 1.8× to 2.1×, mostly 2×. The other tiers land 1.1× to 1.7×, mostly 1.3×.</p><p>3. The bonus is rounded up to a whole prism. Spins left unused when the festival ends are lost.</p></div></div>`); $('#modal').classList.add('bw-pop');
}
function festSkip() { try { return localStorage.getItem('wow-fest-skip') === '1'; } catch { return false; } }
function festSkipSet(on) { try { localStorage.setItem('wow-fest-skip', on ? '1' : '0'); } catch { } }
// Obtain Chances: every step of the cat's ladder with progress (Top-up Meow = festival total, Lucky Kitten = best single top-up)
function festChances(kind) {
  const f = Topup.festFill(Topup.festState(S)), meow = kind === 'meow', steps = meow ? Topup.meowSteps : Topup.kittenSteps, have = meow ? f.m || 0 : f.ks || 0;
  popup(`<div class="tp-chances"><h2>Obtain Lottery Chances</h2>${steps.map(x => { const ok = have >= Math.round(x * 100);
    return `<div class="tp-chrow ${ok ? 'ok' : ''}"><span><b>${meow ? 'Festival top-up total' : 'Single top-up'}</b><em><i>${euro(Math.min(have, Math.round(x * 100)) / 100)}</i>/${euro(x)}</em></span>${ok ? '<i class="tp-chok">✓ Paw earned</i>' : `<button onclick="topupTab='prisms';showTopup()">${denPlain}Top up</button>`}</div>`; }).join('')}</div>`);
  $('#modal').classList.add('bw-pop');
}
let festNewsTab = 'server';
function festNews(tab = festNewsTab) {
  festNewsTab = tab;
  const f = Topup.festFill(Topup.festState(S)), names = ['Mawi', 'Orrin', 'Sela', 'Brisk', 'Lumi', 'Tavi', 'Corin', 'Fen', 'Juno', 'Wren'], base = [60, 300, 680, 1280, 1980], seed = Topup.festPeriod() * 97 + Math.floor(Date.now() / 36e5);
  const line = (who, ai, b, m, g) => `<p><b>${who}</b>${ai ? ' <i>AI</i>' : ''}: a ${fmt(b)}-prism top-up spun a lucky <em>${m}×</em> and came back as <b>${fmt(g)}</b> prisms!</p>`;
  const ai = Array.from({ length: 10 }, (_, i) => { const k = (seed * 31 + i * 17) % 997, b = base[k % 5], t = Topup.wheelTiers.findIndex(x => (Topup.prismPacks.find(p => p.eur === x.eur) || {}).prisms === b), odds = Topup.wheelOddsOf(t); let r = (k * 7919 % 100) / 100 * odds.reduce((a, c) => a + c, 0), j = 0; while (r >= odds[j] && j < 7) { r -= odds[j]; j++; } const m = Topup.wheel[j]; return line(names[k % names.length], true, b, m, Math.ceil(b * m - 1e-9)); }).join('');
  const mine = f.rl.map(([b, m, g]) => line(esc(S.name || 'Reina'), false, b, m, g)).join('') || '<p class="tp-nonews">No spins yet. A single top-up of a tier gives a spin.</p>';
  popup(`<div class="tp-news"><h2>Lucky Star</h2><div class="tp-nlist">${tab === 'server' ? ai : mine}</div><div class="tp-ntabs"><button class="${tab === 'server' ? 'on' : ''}" onclick="festNews('server')">${denPlain}Server-wide News</button><button class="${tab === 'mine' ? 'on' : ''}" onclick="festNews('mine')">${denPlain}My News</button></div></div>`); $('#modal').classList.add('bw-pop');
}

// Welcome windows (2026-12-18, user photos of the reference's login: "after choosing the hero and entering, these three windows always
// pop up": offline Training EXP, the MegaPack rebate caches, the Daily Pack). Ours: every time she enters the game from hero select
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
  if (seen === day) return [];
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
  if (k === 'cache') {
    if (Topup.allBought(S)) return false;
    const rows = Topup.caches.map(c => { const left = Topup.left(S, c.id); return `<div class="lp-crow ${left ? '' : 'out'}"><div class="lp-cbox"><img src="${artPath('topup-cache-' + c.id)}" alt=""><b>${c.name}</b></div><div class="lp-cright"><div class="tp-ctiles">${tpTiles({ prisms: c.prisms * 2, pearls: c.pearls, items: c.items })}</div><p><s>${euro(c.was)}</s> <button class="lp-buy" ${left ? '' : 'disabled'} onclick="topupAsk('${c.id}')">${denPlain}${left ? euro(c.eur) : 'Bought'}</button><i class="lp-reb">Rebate 1000%</i></p></div></div>`; }).join('');
    popup(`<div class="lp-card lp-cache"><h2>Triple Treat</h2><p class="lp-line">Prisms ×2 in every cache · new stock in ${tpLeftClock()}</p>${rows}
      <button class="lp-go" ${Topup.allLeft(S) ? '' : 'disabled'} onclick="topupAsk('all')">${denPlain}${euro(Topup.cacheAll.eur)} · all three <i>${Topup.cacheAll.off}% off</i></button></div>`);
    $('#modal').classList.add('bw-pop', 'lp-pop'); return true;
  }
  if (k === 'stone') {
    const P = Topup.stonePack, md = id => WonderGear.materialDefs.find(m => m.id === id), x = Topup.stoneWeeks(S).find(w => w.ago === 0); if (!x || x.bought) return false;
    const tiles = Object.entries(P.mats).map(([id, n]) => `<span class="tp-tile">${equipmentIcon(md(id).icon)}<b>${fmt(n)}</b></span>`).join('') + tpTiles({ items: P.items });
    popup(`<div class="lp-card lp-cache"><h2>Stone Pack</h2><p class="lp-line">Synthesis Stones and crafting materials for the whole week, all at once</p><div class="lp-crow"><div class="lp-cright"><div class="tp-ctiles">${tiles}</div></div></div>
      <button class="lp-go" onclick="stonePackAsk(${x.week})">${denPlain}${euro(P.eur)} · Great Value ${P.value}%</button></div>`);
    $('#modal').classList.add('bw-pop', 'lp-pop'); return true;
  }
  if (k === 'weekly') {
    const left = Topup.weekly.map(w => [w, Topup.left(S, w.id)]); if (!left.some(([, n]) => n)) return false;
    const cols = left.map(([w, n], i) => { const c = Topup.contents(S, w.id); return `<div class="lp-wk lp-wk${i + 1} ${n ? '' : 'out'}"><p class="lp-val">Value ${prismIcon()}${fmt(w.value)}</p>${w.double ? '<i class="lp-x2">×2!</i>' : ''}<div class="lp-wtiles">${tpTiles(c)}</div><s>${euro(w.was)}</s><button class="lp-buy" ${n ? '' : 'disabled'} onclick="topupAsk('${w.id}')">${denPlain}${n ? euro(w.eur) : 'Sold out'}</button><small>${w.limit - n}/${w.limit}</small></div>`; }).join('');
    const rest = left.filter(([, n]) => n), sum = rest.reduce((a, [w, n]) => a + w.eur * n, 0);
    popup(`<div class="lp-card lp-weekly"><h2>Weekly Packs</h2><p class="lp-line">Every pack counts for the Top-up Fest · new stock in ${tpLeftClock()}</p><div class="lp-wrow">${cols}</div>
      <p class="lp-sum">${rest.map(([w, n]) => euro(w.eur) + '×' + n).join(', ')}</p><button class="lp-go" onclick="loginBulkAsk()">${denPlain}${euro(sum)} · buy all</button></div>`);
    $('#modal').classList.add('bw-pop', 'lp-pop'); return true;
  }
  return false;
}
function loginIdleTake() { const g = Challenge.claimIdle(S); if (g) { save(); wallet(); } $('#modal').close(); }
function loginBulkPay() { for (const w of Topup.weekly) while (Topup.left(S, w.id) > 0 && Topup.grant(S, w.id)); $('#modal')?.close?.(); save(); wallet(); toast('Weekly packs bought'); }
function loginBulkAsk() {
  const rest = Topup.weekly.map(w => [w, Topup.left(S, w.id)]).filter(([, n]) => n), sum = rest.reduce((a, [w, n]) => a + w.eur * n, 0);
  popup(`<div class="tp-pop"><h2>Weekly Packs · all</h2><p>${rest.map(([w, n]) => euro(w.eur) + ' ×' + n).join(', ')}: every weekly pack left this week at once.</p><p class="tp-small">Price ${euro(sum)}. Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>${(typeof wowTestPay === 'function' && wowTestPay()) && rest.length ? `<button class="tp-buy" onclick="loginBulkPay()">${denPlain}Test purchase</button>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}

// COUPONS_UI ---------------------------------------------------------------------------------------------------------
let cpPending = null;   // set while a purchase is paid with coupons; `cuPaid` (or a prism pack's own grant) settles it
function cpArt(i, cls = '') { return `<span class="cp-art ${cls}" style="background-image:url('${artPath('topup-coupons')}');--cx:${i % 3};--cy:${Math.floor(i / 3)}" aria-hidden="true"></span>`; }
function couponChip() { return `<span class="tp-chip cp-chip" onclick="topupTab='coupons';go('topup')">${cpArt(0, 'cp-ic')}${fmt(S.coupons || 0)}</span>`; }
// The line under a real-money price: pay with coupons when the balance covers it, else how many are missing.
function couponLine(eur, call) {
  const need = Topup.couponCost(eur), have = S.coupons || 0;
  return have >= need ? `<button class="tp-buy cp-pay" onclick="couponPay(${eur},&quot;${call.replace(/"/g, '&quot;')}&quot;)">${denPlain}${cpArt(0, 'cp-ic')}Pay ${fmt(need)} coupons</button>`
    : `<p class="cp-short">${cpArt(0, 'cp-ic')}or ${fmt(need)} coupons · you have ${fmt(have)} · <a href="#" onclick="document.querySelector('#modal')?.close?.();topupTab='coupons';go('topup');return false">Get coupons</a></p>`;
}
function couponPay(eur, call) {
  const need = Topup.couponCost(eur); if ((S.coupons || 0) < need) return toast('Not enough coupons');
  cpPending = need; try { new Function(call)(); } finally { if (cpPending) cpPending = null; }
}
function cpSettle() { if (!cpPending) return; S.coupons = Math.max(0, (S.coupons || 0) - cpPending); cpPending = null; }
function couponRulesHtml() { return `<div class="cp-rules"><h3>Coupons</h3><ol><li>Coupons pay for any real-money offer in the game at its euro price: 100 coupons = €1.</li><li>When you have enough coupons, the offer shows "Pay with coupons".</li><li>Paying with coupons counts like money: Top-up Fest, SVIP points and Starlight Grace.</li><li>Buying coupons counts for nothing by itself and is not a top-up event.</li><li>Coupons belong to this hero and cannot be traded or passed on.</li><li>Coupons never expire.</li></ol></div>`; }
function couponBuyAsk(id) {
  const c = Topup.couponPacks.find(x => x.id === id), i = Topup.couponPacks.indexOf(c);
  popup(`<div class="tp-pop cp-pop"><h2>${fmt(c.n)} coupons</h2>${cpArt(i, 'cp-big')}<p>Plus a rebate of ${prismIcon()} ${c.rebate} prisms.</p><p class="tp-small">Price ${euro(c.eur)}. Real-money payments are not connected in this prototype yet.</p>${typeof wowTestPay === 'function' && wowTestPay() ? `<button class="tp-buy" onclick="couponBuyPay('${id}')">${denPlain}Test purchase</button>` : ''}</div>`);
}
function couponBuyPay(id) { const c = Topup.couponBuy(S, id); if (!c) return; save(); if (typeof wallet === 'function') wallet(); document.querySelector('#modal')?.close?.(); if (screen === 'topup') showTopup(); toast('+' + fmt(c.n) + ' coupons · +' + c.rebate + ' prisms'); }
