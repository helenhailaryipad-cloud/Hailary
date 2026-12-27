'use strict';
// Star Pact (2026-12-15): a union of two adventurers of ANY sex (user: "not a wedding: two girlfriends or two friends may
// team up too; their own name; matching outfits, not lavish white dresses"). User photos of the reference's couple system:
// three ceremonies (one for the free blue currency, two for the paid one, each with an SR outfit, a Love Lock and a scroll,
// "Number 1"), a Marriage Bonus from Love Lock levels (stages of 10 levels, ATK / HP / ARP / DEF Bonus .05 ... .10% each,
// "Activated" only while married), a chest, a store, titles. It gives little power: one more item of the daily list.
// Own names, art and numbers. Her partner is an AI adventurer (3+ hearts) or one of her OWN other heroes (she plays for two).
// The pact belongs to this hero's save; the outfits and titles stay when it ends, the Union Bonus does not. Placeholders.
const Pact = {
  openLv: 200, needHearts: 3, chestDays: 3, annDays: 30, outfitMax: 5,
  // Rites: the first one done forms the pact; each once per pact. Cost in Moon Pearls (free currency) or prisms.
  rites: [
    { id: 'lantern', name: 'Lantern Rite', cost: { pearls: 99999 }, outfit: 'pactlantern', lock: 300, coin: 100, give: {}, cere: false,
      pledge: 'Friends from this day on', text: 'Release one paper lantern together and seal your friendship. The Lantern Promise outfit and a Love Lock.' },
    { id: 'starlight', name: 'Starlight Rite', cost: { prisms: 999 }, outfit: 'pactlantern', lock: 999, coin: 300, give: { rose: 10, crystal: 20 }, cere: true,
      pledge: 'Friends under every star', text: 'A friendship ceremony under the first stars: lanterns and a pledge of friendship. The Lantern Promise outfit, a bigger Love Lock and gifts.' },
    { id: 'moon', name: 'Moonlit Grand Rite', cost: { prisms: 1314 }, outfit: 'pactmoon', lock: 1314, coin: 500, give: { rose: 20, ring: 2, crystal: 40 }, cere: true,
      pledge: 'Friends through every sky, by moon and by sun', grand: true, text: 'The grand friendship ceremony by moonlight: lanterns, fireworks, petals and a pledge of friendship. The Moonlit Accord outfit, the biggest Love Lock and gifts.' }],
  outfits: {
    pactlantern: { name: 'Lantern Promise', stats: { attack: 40, health: 600, defense: 20 } },
    pactmoon: { name: 'Moonlit Accord', stats: { attack: 60, health: 900, defense: 30 } },
    pactpicnic: { name: 'Blossom Picnic', stats: { attack: 80, health: 1200, defense: 40 } },
    pactcomet: { name: 'Twin Comet', stats: { attack: 110, health: 1600, defense: 55 } } },
  // Friendship stages (user 2026-12-15: "stage 1, 2, 3, 4 of friendship, an outfit each; upgrade it or switch"): reached by Love Lock level and
  // days together, claimed by hand (outfit copy + coins). The Together bonus (All Stats %) of the stage holds while the friendship holds
  // (user: "in other games two partners together are 5-10% stronger"). Stage 1 = the friendship itself.
  fstages: [{ name: 'New Friends', lock: 0, days: 0, all: 1 }, { name: 'Good Friends', lock: 20, days: 7, all: 2, give: { coin: 200 } },
    { name: 'Close Friends', lock: 45, days: 21, all: 3, outfit: 'pactpicnic', give: { coin: 400 } }, { name: 'Best Friends', lock: 75, days: 45, all: 5, outfit: 'pactcomet', give: { coin: 800 } }],
  outfitStep: .5,   // every further copy (tier) adds half of the first copy's stats
  // Union Bonus: Love Lock stages of 10 levels; a finished stage adds its % (only while the pact holds)
  stages: ['Kindness', 'Trust', 'Laughter', 'Promise', 'Comfort', 'Courage', 'Starlight', 'Harmony', 'Destiny', 'Forever'],
  stagePct(k) { return Math.round((.04 + .01 * k) * 100) / 100; },   // stage 1 .05% ... stage 10 .14%
  chest: { rose: 3, crystal: 10, coin: 60, mirShard: 5 },
  ann: { coin: 300, box: 1, crystal: 30 },
  // Union Store (Union Coins), weekly limits from Monday 00:00 UTC
  wares: [
    { id: 'rose', item: 'rose', n: 3, coin: 60, limit: 10 }, { id: 'ring', item: 'ring', n: 1, coin: 150, limit: 3 },
    { id: 'box', item: 'box', n: 1, coin: 400, limit: 1 }, { id: 'crystal', item: 'crystal', n: 10, coin: 80, limit: 5 },
    { id: 'shard', item: 'mirShard', n: 10, coin: 100, limit: 5 },
    { id: 'olantern', item: 'pactlantern', n: 1, coin: 1500, limit: 1, outfit: true }, { id: 'omoon', item: 'pactmoon', n: 1, coin: 2500, limit: 1, outfit: true },
    { id: 'opicnic', item: 'pactpicnic', n: 1, coin: 3000, limit: 1, outfit: true }, { id: 'ocomet', item: 'pactcomet', n: 1, coin: 4000, limit: 1, outfit: true }],
  // Lantern Festival (the reference's wedding ceremony in the city, user photo 2026-12-15): after a pact, once per pact and only if
  // she wants, a 60-second celebration; AI guests and her own fireworks / petal rain / lantern envelopes raise the Joy gauge;
  // 520 / 1,314 / 3,344 pay prizes. Guests add `guestPerSec`; her acts cost gold or prisms and add their joy.
  fest: { secs: 60, guestPerSec: 18, goals: [{ at: 520, give: { rose: 10, crystal: 20, coin: 100 } }, { at: 1314, give: { ring: 2, crystal: 40, coin: 200 } }, { at: 3344, give: { box: 2, crystal: 80, coin: 400 } }],
    acts: [{ id: 'fire', name: 'Fireworks', joy: 120, cost: { gold: 20000 }, max: 5 }, { id: 'petal', name: 'Petal Rain', joy: 260, cost: { prisms: 20 }, max: 5 }, { id: 'env', name: 'Lantern Envelope', joy: 520, cost: { prisms: 60 }, max: 3 }] },
  // Together today (2026-12-26, user: joint tasks for friends, a bonus for dungeons done together): three tasks a UTC day, what BOTH do counts. An AI friend
  // does up to `duoAi` of a goal through the day, her own other hero really has to play (its own `du`); each task can be done alone.
  duoPool: [['dungeon', 'Defeat guardians', 8, "go('dungeons')"], ['expdun', 'Clear the EXP Forest', 2, "go('expLobby')"], ['matdun', 'Raid Material Dungeons', 6, "playSection=0;matPick='';go('cityGameplay')"],
    ['harvest', 'Harvest the Sky Garden', 8, "go('garden')"], ['realm', 'Visit the Resource Realms', 3, 'realmsToday()'], ['quiz', 'Answer the Sky Quiz right', 5, "quizOpen('pact')"], ['allyhelp', 'Help other adventurers', 4, "allyHelpOpen('board','home')"]],
  duoAi: .5, duoGive: { coin: 20, crystal: 5 }, duoAll: { coin: 40, mirShard: 5 },
  sidePct: [0, 5, 8, 11, 15],   // gold and EXP in guardian dungeons and the EXP Forest, by friendship stage, while the friendship holds
  side(s, now = Date.now()) { return this.sidePct[this.fStage(s, now)] || 0; },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) / 4294967296; },
  duo(s, now = Date.now()) { const d = this.day(now), v = s.pact?.du; return v && v.d === d ? v : { d, c: {}, g: [], a: 0 }; },
  duoTick(s, key, n = 1, now = Date.now()) { if (!this.on(s) || !(n > 0) || !this.duoPool.some(x => x[0] === key)) return; const v = this.duo(s, now); v.c[key] = Math.min(1e6, (v.c[key] || 0) + Math.floor(n)); s.pact.du = v; },
  // `friend` = her other hero's own counters of today ({key: n}) or null for an AI friend
  duoList(s, now = Date.now(), friend = null) {
    if (!this.on(s)) return []; const v = this.duo(s, now), d = v.d, p = s.pact.p, h = (now % this.dayMs) / 36e5;
    return this.duoPool.map(x => [x, this.hash('duo' + d + p + x[0])]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([[key, name, goal, go]], i) => {
      const mine = v.c[key] || 0, theirs = this.isHero(p) ? (friend?.[key] || 0) : Math.floor(goal * this.duoAi * (.6 + .4 * this.hash('dua' + d + p + key)) * Math.min(1, h / 18));
      return { i, key, name, goal, go, mine, theirs, sum: Math.min(goal, mine + theirs), got: v.g.includes(i), ready: !v.g.includes(i) && mine > 0 && mine + theirs >= goal };
    });
  },
  duoClaim(s, i, now = Date.now(), friend = null) {   // i = 0-2 a task, 3 = all three
    const l = this.duoList(s, now, friend), v = this.duo(s, now), m = this.mul(s); if (i === 3 ? v.a || v.g.length < 3 : !l[i]?.ready) return null;
    const g = i === 3 ? { coin: this.duoAll.coin * m, mirShard: this.duoAll.mirShard } : { coin: this.duoGive.coin * m, crystal: this.duoGive.crystal };
    if (i === 3) v.a = 1; else v.g = [...v.g, i]; s.pact.du = v; s.pact.coin = (s.pact.coin || 0) + g.coin;
    if (g.crystal && typeof Vow !== 'undefined') { if (!s.vow) s.vow = Vow.fresh(now); Vow.take(s.vow, { crystal: g.crystal }); }
    if (g.mirShard && typeof WonderGear !== 'undefined') WonderGear.bagAdd(s, 'mirShard', g.mirShard); return g;
  },
  duoDue(s, now = Date.now(), friend = null) { if (!this.on(s)) return false; const v = this.duo(s, now); return this.duoList(s, now, friend).some(x => x.ready) || (v.g.length === 3 && !v.a); },
  mirageCoin: 5, mirageCoinMate: 10,   // Union Coins per Twin Mirage run while the pact holds (more with the pact partner)
  dayMs: 864e5,
  day(now = Date.now()) { return Math.floor(now / this.dayMs); },
  week(now = Date.now()) { return Math.floor((this.day(now) - 4) / 7); },   // Monday 00:00 UTC
  // read() never writes the save (the Level road grandfathers systems by their save field); state() does
  read(s, now = Date.now()) {
    const v = s.pact && typeof s.pact === 'object' ? s.pact : null, w = this.week(now);
    if (!v) return { p: null, at: 0, done: [], chest: 0, coin: 0, own: {}, wk: w, b: {}, ann: 0, n: 0 };
    return v.wk === w ? v : { ...v, wk: w, b: {} };
  },
  state(s, now = Date.now()) { const v = this.read(s, now); s.pact = v; return v; },
  on(s) { return !!(s.pact && s.pact.p); },
  isHero(id) { return /^hero[0-2]$/.test(id || ''); },
  // Hero Family (2026-12-18, user: "you play for two, that is your business, even for three; the system must reward it"): a friendship with one of
  // her own heroes pays Friendship Coins and chest / anniversary gifts x`heroMul`, and gives All Stats +`familyPct` per hero on her roster
  // (2 heroes +2%, 3 heroes +3%). `heroN` = heroes on the roster, kept fresh by the UI (heroes.js); never read from the roster here (stats() calls it).
  heroMul: 2, familyPct: 1, heroN: 0,
  mul(s, partner) { return !s?.test && this.isHero(partner || s.pact?.p) ? this.heroMul : 1; },
  // Nothing is ever passed between heroes (user, 2026-12-27: "neither give nor receive: whoever raises a second hero does not need many things at high
  // levels and would simply hand them over, instead of the other one playing or buying"): no warehouse, no parcels, no swaps, at no SVIP level.
  // The comparison test (S.test) keeps her own heroes apart for `testDays` from its mark, then they may become friends; on the test server never.
  testDays: 30,
  testEnd(s) { return s && s.test ? (typeof Online !== 'undefined' && Online.on ? Infinity : (s.test.at || 0) + this.testDays * this.dayMs) : 0; },
  testShut(s, now = Date.now()) { return now < this.testEnd(s); },
  family(s) { return !this.testShut(s) && this.on(s) && this.isHero(s.pact.p) ? Math.max(2, Math.min(3, this.heroN || 0)) : 0; },
  familyStats(s) { const n = this.family(s); return n ? { finalPercent: n * this.familyPct } : {}; },
  copies(s, id) { return (s.pact?.own?.[id]) || 0; },
  owns(s, id) { return this.copies(s, id) > 0; },
  days(s, now = Date.now()) { const v = s.pact; return v?.p && v.at ? Math.floor((now - v.at) / this.dayMs) + 1 : 0; },
  // partner eligible: an AI friend with `needHearts` hearts, or one of her own other heroes
  canPartner(id, hearts) { return this.isHero(id) || hearts >= this.needHearts; },
  riteWhy(s, i, partner, hearts, now = Date.now()) {
    const r = this.rites[i], v = this.read(s, now);
    if (!r) return 'No such rite';
    if (!partner) return 'Choose a partner';
    if (v.p && v.p !== partner) return 'You are already friends with someone else';
    if (!v.p && !this.canPartner(partner, hearts)) return `Reach ${this.needHearts} hearts with your partner first`;
    if (v.done.includes(i)) return 'Done in this friendship';
    if (r.cost.pearls && (s.pearls || 0) < r.cost.pearls) return 'Not enough Moon Pearls';
    if (r.cost.prisms && (s.scales || 0) < r.cost.prisms) return 'Not enough prisms';
    return '';
  },
  // performs a rite: forms the pact on the first one; pays the outfit copy, Love Lock EXP, Union Coins and gifts
  rite(s, i, partner, hearts = 0, now = Date.now()) {
    const why = this.riteWhy(s, i, partner, hearts, now); if (why) return { ok: false, why };
    const r = this.rites[i], v = this.state(s, now), first = !v.p;
    if (r.cost.pearls) s.pearls -= r.cost.pearls; if (r.cost.prisms) s.scales -= r.cost.prisms;
    if (first) { v.p = partner; v.at = now; v.chest = now; v.ann = 0; v.n = (v.n || 0) + 1; }
    v.done = [...v.done, i];
    const had = this.copies(s, r.outfit); v.own = { ...v.own, [r.outfit]: Math.min(this.outfitMax, had + 1) };
    const m = this.mul(s, partner), coin = r.coin * m; v.coin = (v.coin || 0) + coin;
    if (typeof Vow !== 'undefined') { if (!s.vow) s.vow = Vow.fresh(now); s.vow.lock = (s.vow.lock || 0) + r.lock; Vow.take(s.vow, r.give); }
    return { ok: true, first, rite: r, outfit: r.outfit, newOutfit: !had, coin, lock: r.lock, give: r.give };
  },
  // Ending a friendship (2026-12-18, user photo of the reference's Terminate Romance rules, made our own): both go back to no friendship,
  // `v.e` counts how often she ended one. Kept: outfits, titles, Friendship Coins, Love Lock levels (it keeps growing in Blossom Vow).
  // Stopped: Friendship Bonus and Together bonus, chest and anniversary gift (unclaimed ones are lost), an unused Lantern Festival,
  // Twin Mirage coins, the Friendship Pups (they rest).
  endRules: ['Both of you go back to having no friendship; a new one can start at once, with anyone.',
    'Love Lock levels stay and keep growing in Blossom Vow; the Friendship Bonus and the Together bonus stop.',
    'The friendship chest and the anniversary gift stop; any not opened yet are lost.',
    'Twin Mirage no longer pays Friendship Coins.',
    'An unused Lantern Festival is lost; every rite can be done again in a new friendship.',
    'Friendship titles you have activated stay yours.',
    'Friendship outfits and Friendship Coins stay; the Friendship Pups rest until your next friendship.'],
  end(s, now = Date.now()) { const v = this.state(s, now); if (!v.p) return false; v.p = null; v.at = 0; v.done = []; v.chest = 0; v.ann = 0; v.e = (v.e || 0) + 1; delete v.fest; delete v.sg; delete v.du; return true; },
  chestAt(s) { const v = s.pact; return v?.p ? (v.chest || v.at) + this.chestDays * this.dayMs : 0; },
  chestReady(s, now = Date.now()) { return this.on(s) && now >= this.chestAt(s); },
  claimChest(s, now = Date.now()) {
    if (!this.chestReady(s, now)) return null; const v = this.state(s, now), m = this.mul(s), c = Object.fromEntries(Object.entries(this.chest).map(([k, n]) => [k, n * m]));
    v.chest = now; v.coin = (v.coin || 0) + c.coin;
    if (typeof Vow !== 'undefined') { if (!s.vow) s.vow = Vow.fresh(now); Vow.take(s.vow, { rose: c.rose, crystal: c.crystal }); }
    if (typeof WonderGear !== 'undefined') WonderGear.bagAdd(s, 'mirShard', c.mirShard);
    return c;
  },
  annDue(s, now = Date.now()) { const v = s.pact; return v?.p ? Math.floor((this.days(s, now) - 1) / this.annDays) - (v.ann || 0) : 0; },
  claimAnn(s, now = Date.now()) {
    if (this.annDue(s, now) <= 0) return null; const v = this.state(s, now), m = this.mul(s), a = Object.fromEntries(Object.entries(this.ann).map(([k, n]) => [k, n * m]));
    v.ann = (v.ann || 0) + 1; v.coin = (v.coin || 0) + a.coin;
    if (typeof Vow !== 'undefined') { if (!s.vow) s.vow = Vow.fresh(now); Vow.take(s.vow, { box: a.box, crystal: a.crystal }); }
    return a;
  },
  left(s, w, now = Date.now()) { const v = this.read(s, now); return w.limit - ((v.b || {})[w.id] || 0); },
  wareWhy(s, w, now = Date.now()) {
    const v = this.read(s, now);
    if (this.left(s, w, now) <= 0) return 'Sold out this week';
    if (w.outfit && !this.owns(s, w.item)) return 'Get the outfit in a rite first';
    if (w.outfit && this.copies(s, w.item) >= this.outfitMax) return 'Top tier';
    if ((v.coin || 0) < w.coin) return 'Not enough Friendship Coins';
    return '';
  },
  buy(s, id, now = Date.now()) {
    const w = this.wares.find(x => x.id === id); if (!w) return { ok: false, why: 'No such ware' };
    const why = this.wareWhy(s, w, now); if (why) return { ok: false, why };
    const v = this.state(s, now); v.coin -= w.coin; v.b = { ...v.b, [w.id]: (v.b[w.id] || 0) + 1 };
    if (w.outfit) v.own = { ...v.own, [w.item]: this.copies(s, w.item) + 1 };
    else if (w.item === 'mirShard') WonderGear.bagAdd(s, 'mirShard', w.n);
    else { if (!s.vow) s.vow = Vow.fresh(now); Vow.take(s.vow, { [w.item]: w.n }); }
    return { ok: true, ware: w };
  },
  fStage(s, now = Date.now()) { if (!this.on(s)) return 0; const lv = this.lockLv(s), d = this.days(s, now); let k = 0; this.fstages.forEach((x, i) => { if (lv >= x.lock && d >= x.days) k = i + 1; }); return k; },
  stageWhy(s, k, now = Date.now()) { const x = this.fstages[k - 1]; if (!x || k < 2) return 'No reward'; if (!this.on(s)) return 'Make a friendship first'; if ((s.pact.sg || 1) >= k) return 'Claimed';
    if (this.lockLv(s) < x.lock) return `Love Lock ${x.lock} needed`; if (this.days(s, now) < x.days) return `${x.days} days together needed`; if ((s.pact.sg || 1) < k - 1) return 'Claim the stage before'; return ''; },
  stageClaim(s, k, now = Date.now()) {
    if (this.stageWhy(s, k, now)) return null; const x = this.fstages[k - 1], v = this.state(s, now), coin = (x.give?.coin || 0) * this.mul(s); v.sg = k; v.coin = (v.coin || 0) + coin;
    if (x.outfit) v.own = { ...v.own, [x.outfit]: Math.min(this.outfitMax, this.copies(s, x.outfit) + 1) };
    return { stage: x, outfit: x.outfit || null, coin };
  },
  stageDue(s, now = Date.now()) { const k = (s.pact?.sg || 1) + 1; return k <= this.fstages.length && !this.stageWhy(s, k, now); },
  together(s, now = Date.now()) { const k = this.fStage(s, now); return k ? { finalPercent: this.fstages[k - 1].all } : {}; },
  festOpen(s) { return this.on(s) && !s.pact.fest; },
  festAct(s, id, used) { const a = this.fest.acts.find(x => x.id === id); if (!a) return { ok: false, why: 'No such act' }; if ((used[id] || 0) >= a.max) return { ok: false, why: 'Used up' };
    if (a.cost.gold && (s.gold || 0) < a.cost.gold) return { ok: false, why: 'Not enough gold' }; if (a.cost.prisms && (s.scales || 0) < a.cost.prisms) return { ok: false, why: 'Not enough prisms' };
    if (a.cost.gold) s.gold -= a.cost.gold; if (a.cost.prisms) s.scales -= a.cost.prisms; used[id] = (used[id] || 0) + 1; return { ok: true, joy: a.joy }; },
  // ends the festival: joy = guests' + hers; pays every goal reached, once per pact
  festEnd(s, joy, now = Date.now()) {
    if (!this.festOpen(s)) return null; const v = this.state(s, now), got = this.fest.goals.filter(g => joy >= g.at), give = {};
    const m = this.mul(s); for (const g of got) for (const [k, n] of Object.entries(g.give)) give[k] = (give[k] || 0) + n * m;
    v.fest = Math.max(1, Math.min(1e6, Math.round(joy))); v.coin = (v.coin || 0) + (give.coin || 0);
    if (typeof Vow !== 'undefined') { if (!s.vow) s.vow = Vow.fresh(now); const { coin, ...rest } = give; Vow.take(s.vow, rest); }
    return { joy: v.fest, goals: got.length, give };
  },
  // Twin Mirage pays Union Coins while the pact holds
  mirage(s, mateId) { if (!this.on(s)) return 0; const n = (mateId === s.pact.p ? this.mirageCoinMate : this.mirageCoin) * this.mul(s); s.pact.coin = (s.pact.coin || 0) + n; return n; },
  lockLv(s) { return typeof Vow !== 'undefined' && Number.isInteger(s.vow?.lock) ? Vow.lockLevel(s.vow.lock).lv : 0; },
  stagesDone(s) { return Math.min(this.stages.length, Math.floor(this.lockLv(s) / 10)); },
  outfitStats(id, copies) { const o = this.outfits[id]; if (!o || !copies) return {}; const m = 1 + this.outfitStep * (copies - 1); return Object.fromEntries(Object.entries(o.stats).map(([k, n]) => [k, Math.round(n * m)])); },
  stageStats(k) { const p = this.stagePct(k); return { attackPercent: p, healthPercent: p, penetrationPercent: p, defensePercent: p }; },
  unionStats(s) { const b = {}; for (let k = 1; k <= this.stagesDone(s); k++) for (const [x, n] of Object.entries(this.stageStats(k))) b[x] = Math.round(((b[x] || 0) + n) * 100) / 100; return b; },
  // outfit stats always (owned for good); the Union Bonus only while the pact holds
  bonus(s) {
    const b = {}, add = o => { for (const [k, n] of Object.entries(o)) b[k] = Math.round(((b[k] || 0) + n) * 100) / 100; };
    for (const id of Object.keys(this.outfits)) add(this.outfitStats(id, this.copies(s, id)));
    if (this.on(s)) { add(this.unionStats(s)); add(this.together(s)); add(this.familyStats(s)); }
    return b;
  },
  // The old warehouse (2026-12-17 to 2026-12-27) is gone; whatever lay in it, in a parcel or in a "Give everything" goes back to its owner by itself.
  // Places: `s.pact.wh` (with an AI friend), roster `wh["a-b"]`, `post[slot]` [{id, n, from}], `gift[slot]` [{from, slot, at, w}] (slot = the giver).
  // An owner is found by the giver, else by who put most of it in, else the first hero of the pair. What a full bag cannot take waits in `gift`.
  whEmpty() { return { it: {}, g: [], eq: [], cd: {}, rt: {} }; },
  whCount(w) { const k = o => Object.keys(o || {}).length; return k(w.it) + k(w.mt) + w.eq.length + w.g.length + k(w.cd) + k(w.rt); },
  whPiece(p) { const C = typeof CompUp !== 'undefined' ? CompUp : globalThis.CompUp, int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
    return !!C && !!p && typeof p === 'object' && C.keys.includes(p.k) && int(p.i, 0, 5) && int(p.t, 1, 99) && int(p.q, 0, 2) && int(p.e, 0, C.quals[p.q].cap) && int(p.a ?? 0, 0, 1e6) && int(p.s ?? 0, 0, C.subMax); },
  whRtOk(key) { const [k, id] = String(key).split(/:(.*)/); if (!id) return false;
    return k === 'aura' ? !!Rites.auras[id] : k === 'skin' ? !!Rites.skinOf(id) && !Rites.skinOf(id).grand : k === 'wing' ? Object.values(Rites.wingsBy).flat().some(x => x.id === id) : false; },
  whClean(w) {
    const o = this.whEmpty(); if (!w || typeof w !== 'object') return o; const ok = (n, max) => Number.isInteger(n) && n > 0 && n <= max;
    for (const [id, n] of Object.entries(w.it || {})) if (WonderGear.bagItemById[id] && ok(n, 1e7)) o.it[id] = n;
    o.g = (Array.isArray(w.g) ? w.g : []).filter(p => this.whPiece(p)).map(({ u, ...p }) => p);
    o.eq = (Array.isArray(w.eq) ? w.eq : []).map(x => { if (!x || typeof x !== 'object') return x; const { uid, stored, starter, ...p } = x; return p; }).filter(p => WonderGear.pieceOk(p));
    if (w.mt) { o.mt = {}; for (const m of WonderGear.materialDefs) if (ok(w.mt[m.id], 1e9)) o.mt[m.id] = w.mt[m.id]; }
    for (const [id, n] of Object.entries(w.cd || {})) if (Album.card(id) && ok(n, 999)) o.cd[id] = n;
    for (const [k, n] of Object.entries(w.rt || {})) if (this.whRtOk(k) && ok(n, 99)) o.rt[k] = n;
    return o;
  },
  // puts `w` into the hero's bags, the best pieces first; returns how many kinds did not fit (they stay in `w`)
  whTake(s, w) {
    const G = WonderGear, e = G.state(s); s.equipment = e;
    for (const [id, n] of Object.entries(w.it)) { const k = Math.min(n, Math.max(0, G.bagStackMax - G.bagCount(s, id))); if (k) G.bagAdd(s, id, k); if (n > k) w.it[id] = n - k; else delete w.it[id]; }
    for (const [id, n] of Object.entries(w.mt || {})) { e.materials[id] = (e.materials[id] || 0) + n; delete w.mt[id]; }
    const best = p => G.catalog[p.template].tier * 100 + G.gearRank(p); w.eq.sort((a, b) => best(b) - best(a));
    while (w.eq.length && e.items.length < G.gearMax) e.items.push({ uid: e.nextId++, ...w.eq.shift() });
    if (w.g.length) { const v = CompUp.state(s); while (w.g.length && v.bag.length < CompUp.bagMax) v.bag.push({ u: ++v.uid, ...w.g.shift() }); }
    for (const [id, n] of Object.entries(w.cd)) { Album.add(s, id, n); delete w.cd[id]; }
    for (const [key, n] of Object.entries(w.rt)) {
      const v = Rites.state(s), [k, id] = key.split(/:(.*)/);
      for (let i = 0; i < n; i++) {
        if (k === 'aura') Rites.give(s, v, { kind: 'aura', id, name: Rites.auras[id] });
        else if (k === 'skin') Rites.give(s, v, Rites.skinPrize(Rites.skinOf(id)));
        else { s.reinaFashion ??= { owned: 0, equipped: 0 }; const own = s.reinaFashion.wingSkins || []; if (!own.includes(id)) s.reinaFashion.wingSkins = [...own, id]; else Rites.wingCopy(s, v, { id }, Rites.wingTiers, Rites.dust.wings); }
      }
      delete w.rt[key];
    }
    return this.whCount(w);
  },
  // `r` = the roster (changed), `nice` = how a hero's name is written in the old parcels. Returns how many kinds came back to this hero.
  homecoming(s, r, now = Date.now(), nice = n => n === 'REINA' ? 'Reina' : n) {
    const me = r.active, slots = r.slots || [], rest = []; let n = 0;
    const back = raw => { const w = this.whClean(raw), c = this.whCount(w), left = this.whTake(s, w); n += c - left; if (left) rest.push({ from: 'the Warehouse', slot: me, at: now + rest.length, w }); };
    if (s.pact) { if (s.pact.wh) back(s.pact.wh); delete s.pact.wh; delete s.pact.ex; }
    for (const [slot, list] of Object.entries(r.post || {})) {
      const mine = x => { const k = slots.findIndex(h => h && nice(h.name) === x?.from); return (k >= 0 ? k : +slot) === me; };
      for (const x of Array.isArray(list) ? list.filter(mine) : []) back({ it: { [x.id]: x.n } });
      r.post[slot] = Array.isArray(list) ? list.filter(x => !mine(x)) : []; if (!r.post[slot].length) delete r.post[slot];
    }
    for (const [slot, list] of Object.entries(r.gift || {})) {
      const mine = x => (x?.from !== 'the Warehouse' && slots[x?.slot] ? x.slot : +slot) === me;
      for (const x of Array.isArray(list) ? list.filter(mine) : []) back(x?.w);
      r.gift[slot] = Array.isArray(list) ? list.filter(x => !mine(x)) : []; if (!r.gift[slot].length) delete r.gift[slot];
    }
    for (const [key, w] of Object.entries(r.wh || {})) {
      const pair = key.split('-').map(Number).filter(i => slots[i]), put = i => (w?.log || []).filter(x => !x.out && x.who === nice(slots[i].name)).length;
      if (!pair.length || pair.sort((a, b) => put(b) - put(a) || a - b)[0] === me) { back(w); delete r.wh[key]; }
    }
    if (rest.length) (r.gift ||= {})[me] = [...(r.gift[me] || []), ...rest];
    for (const k of ['post', 'gift', 'wh']) if (r[k] && !Object.keys(r[k]).length) delete r[k];
    return n;
  },
  due(s, now = Date.now()) { return this.chestReady(s, now) || this.annDue(s, now) > 0 || this.stageDue(s, now); },
  valid(v) {
    if (v === undefined) return true;
    const i = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    return obj(v) && (v.p === null || (typeof v.p === 'string' && /^(hero[0-2]|[a-z]{1,16})$/.test(v.p))) && Number.isSafeInteger(v.at) && v.at >= 0
      && Array.isArray(v.done) && new Set(v.done).size === v.done.length && v.done.every(x => i(x, 0, this.rites.length - 1)) && (v.p || !v.done.length)
      && Number.isSafeInteger(v.chest) && v.chest >= 0 && i(v.coin, 0, 1e8) && obj(v.own) && Object.entries(v.own).every(([k, n]) => !!this.outfits[k] && i(n, 0, this.outfitMax))
      && i(v.wk, -1e6, 1e7) && obj(v.b) && Object.entries(v.b).every(([k, n]) => { const w = this.wares.find(x => x.id === k); return !!w && i(n, 0, w.limit); })
      && i(v.ann, 0, 1e4) && i(v.n || 0, 0, 1e4) && i(v.e || 0, 0, 1e4) && (v.fest === undefined || (i(v.fest, 1, 1e6) && !!v.p)) && (v.sg === undefined || (i(v.sg, 1, this.fstages.length) && !!v.p))
      && (v.wh === undefined || obj(v.wh)) && (v.ex === undefined || obj(v.ex))   // from before 2026-12-27, taken home by `homecoming`
      && (v.du === undefined || (obj(v.du) && i(v.du.d, 0, 1e7) && i(v.du.a, 0, 1) && obj(v.du.c) && Object.entries(v.du.c).every(([k, n]) => this.duoPool.some(x => x[0] === k) && i(n, 0, 1e6)) && Array.isArray(v.du.g) && new Set(v.du.g).size === v.du.g.length && v.du.g.every(x => i(x, 0, 2))));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Pact = Pact;

// ---------------------------------------------------------------- PACT_UI
let pcTab = 'pact', pcPick = null, pcRite = 0, pcFrom = '';
function pcFolk() { return typeof WonderGear !== 'undefined' ? WonderGear.socialFolk : []; }
function pcHearts(id) { if (Pact.isHero(id)) return 5; try { return WonderGear.heartsOf(S, id); } catch { return 0; } }
// partners: her own other heroes first, then the AI adventurers (her Blossom Vow partner first)
// Her other heroes, each with the end of its (or this hero's) test in `until`: test heroes stay independent players until then.
let pcParkedAt = 0, pcParkedV = {};
function pcParked(i) { if (Date.now() - pcParkedAt > 1500) { pcParkedV = {}; pcParkedAt = Date.now(); } if (!(i in pcParkedV)) { try { const s = JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null'); pcParkedV[i] = s ? { test: s.test, p: s.pact?.p || null, du: s.pact?.du || null } : null; } catch { pcParkedV[i] = null; } } return pcParkedV[i]; }
function pcHeroAll() { try { const r = heroRoster(), mine = Pact.testEnd(S); return r.slots.map((x, i) => x && i !== r.active ? { id: 'hero' + i, name: x.name, hero: x, slot: i, until: Math.max(mine, Pact.testEnd(pcParked(i))) } : null).filter(Boolean); } catch { return []; } }
function pcHeroes() { return pcHeroAll().filter(h => h.until <= Date.now()); }
// why a hero of hers cannot be chosen, always with the day it opens
function pcShutLine() { const h = pcHeroAll().filter(x => x.until > Date.now()); if (!h.length) return '';
  const names = h.map(x => pcName(x)).join(' and '), t = Math.min(...h.map(x => x.until));
  return `<p class="pc-shut">${uiIcon('lock')}<span><b>${esc(names)}: closed ${Number.isFinite(t) ? 'until ' + new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : 'on the test server'}</b>${Number.isFinite(t) ? `Test heroes play apart for ${Pact.testDays} days. ${pcLeft(t - Date.now())} left.` : 'Here every account plays on its own.'}</span></p>`; }
function pcMates() { const vp = S.vow?.partner; return [...pcHeroes(), ...pcFolk().slice().sort((a, b) => (b.id === vp) - (a.id === vp))]; }
function pcMate(id) { return id ? pcMates().find(m => m.id === id) || null : null; }
function pcName(m) { if (!m) return ''; return Pact.isHero(m.id) ? (m.hero.name === 'REINA' ? 'Reina' : m.hero.name) : m.name; }
function pcFace(m) { if (!m) return ''; if (Pact.isHero(m.id)) { const h = m.hero, c = Heroes.cls(h.cls); return h.face ? `<img class="portrait" src="${h.face}" alt="">` : c.face ? `<img class="portrait" src="${artPath(c.face)}" alt="">` : portrait('reina'); } return folkFace(m.id); }
function pcFig(m) {
  if (!m) return '';
  if (Pact.isHero(m.id)) { const h = m.hero, c = Heroes.cls(h.cls), P = HERO_ART[h.cls]; return c.id !== 'archer' && P ? artPath(P.art + '-look-' + (h.look || P.looks[0].id)) : h.pic || artPath('title-archer'); }
  return mirMateFig(m.id);
}
function pcHeroFig() { try { return reinaWorldLookPath(); } catch { return artPath('title-archer'); } }
function pactOpen(tab, from) { pcTab = tab || 'pact'; pcFrom = from || (screen === 'pact' ? pcFrom : screen) || 'home'; go('pact'); }
function pcBack() { const f = pcFrom || 'home'; pcFrom = ''; if (f === 'cityGameplay') { go('cityGameplay'); playSection = 2; cityGameplay(); } else go(f); }
function pcIco(k) { if (typeof vowArtVars === 'function') vowArtVars(); return vwIco(k, 'pc-ico'); }
function pcTile(k, n) {
  if (Pact.outfits[k]) return `<span class="pc-tile sr" aria-label="${Pact.outfits[k].name}"><img${heroPainted() ? ' class="pc-look"' : ''} src="${artPath(heroPainted() ? (heroPainted().art + '-look-' + k) : 'fit-icon-' + k)}" alt=""><em>SR</em></span>`;
  if (k === 'coin') return `<span class="pc-tile">${pcCoinIco()}<b>${fmt(n)}</b></span>`;
  if (k === 'lock') return `<span class="pc-tile">${pcIco('lock')}<b>+${fmt(n)}</b></span>`;
  if (k === 'cere') return `<span class="pc-tile" title="Lantern ceremony">${pcArt(2)}</span>`;
  if (k === 'mirShard') return `<span class="pc-tile"><img src="${artPath('forge-mirShard')}" alt=""><b>${n}</b></span>`;
  return `<span class="pc-tile">${pcIco(k)}<b>${n}</b></span>`;
}
function pcArt(n) { return `<i class="pc-art" style="background-image:url('${artPath('pact-icons')}');background-position:${n * 50}% 0"></i>`; }
function pcCoinIco() { return pcArt(0); }
function showPact() {
  pcHomecoming(); pcSyncEnd();
  const v = Pact.read(S), on = Pact.on(S), dot = Pact.due(S);
  const top = `<div class="pc-top"><button class="pc-back" data-back aria-label="Back" onclick="pcBack()">‹</button><b class="pc-ribbon">Friendship</b><span class="pc-wal">${uiIcon('pearl')}${fmt(S.pearls || 0)}</span><span class="pc-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span><span class="pc-wal">${pcCoinIco()}${fmt(v.coin || 0)}</span><button class="pc-help" onclick="pcRules()" aria-label="Rules">${denPlain}?</button></div>`;
  const nav = `<div class="pc-nav">${[['pact', 'Friendship', dot], ['duo', 'Together', pcDuoDue()], ['bonus', 'Bonus', Pact.stageDue(S)], ['store', 'Store', Pact.annDue(S) > 0]].map(([k, n, d]) => `<button class="${pcTab === k ? 'on' : ''}" onclick="pcTab='${k}';showPact()">${denPlain}${n}${d ? '<i class="pc-dot"></i>' : ''}</button>`).join('')}</div>`;
  const body = pcTab === 'bonus' ? pcBonusView() : pcTab === 'store' ? pcStoreView() : pcTab === 'duo' ? pcDuoView() : pcPactView();
  $('#main').innerHTML = `<section class="pc-room pc-${pcTab}" style="--pc-bg:url('${artPath('pact-bg')}')">${top}${body}${nav}</section>`;
}
function pcPactView() {
  const v = Pact.read(S), on = Pact.on(S), mid = on ? v.p : pcPick || null, m = pcMate(mid), h = m ? pcHearts(m.id) : 0;
  const pair = `<div class="pc-pair"><div class="pc-fig me"><img src="${pcHeroFig()}" alt=""><span>${esc(S.name === 'REINA' ? 'Reina' : S.name)}</span></div>
    <div class="pc-heart">${on ? `<b>${Pact.days(S)}</b><small>day${Pact.days(S) > 1 ? 's' : ''} together</small><em>${Pact.fstages[Pact.fStage(S) - 1].name}</em>` : '<b>♥</b>'}</div>
    <div class="pc-fig him">${m ? `<img src="${pcFig(m)}" alt=""><span>${esc(pcName(m))}${Pact.isHero(m.id) ? '' : ' <small>AI</small>'}</span>` : `<div class="pc-empty">?</div>`}</div></div>`;
  const pick = on ? `<div class="pc-sel on"><span>${pcFace(m)}<b>${esc(pcName(m))}</b><small>${Pact.isHero(m.id) ? `Your hero · <em class="pc-fam">Hero Family +${Pact.family(S) * Pact.familyPct}%</em>` : '♥'.repeat(Math.floor(h)) + '♡'.repeat(5 - Math.floor(h))}</small></span>${Pact.festOpen(S) ? `<button class="pc-chest pc-festbtn ready" onclick="pcFestAsk()">${denPlain}<i class="pc-lanico"></i><small>Festival</small></button>` : ''}<button class="pc-chest ${Pact.chestReady(S) ? 'ready' : ''}" onclick="pcChest()">${denPlain}${pcArt(1)}<small>${Pact.chestReady(S) ? 'Open!' : pcLeft(Pact.chestAt(S) - Date.now())}</small></button></div>`
    : `<button class="pc-sel" onclick="pcPartner()">${denPlain}${m ? `<span>${pcFace(m)}<b>${esc(pcName(m))}</b><small>${Pact.isHero(m.id) ? 'Your hero' : '♥'.repeat(Math.floor(h)) + '♡'.repeat(5 - Math.floor(h)) + (h >= Pact.needHearts ? '' : ' · needs ' + Pact.needHearts)}</small></span>` : '<span><b>Choose a partner</b></span>'}<i>▾</i></button>`;
  const cards = Pact.rites.map((r, i) => {
    const done = v.done.includes(i) && on, cost = r.cost.pearls ? `${uiIcon('pearl')}${fmt(r.cost.pearls)}` : `${uiIcon('prism')}${fmt(r.cost.prisms)}`;
    return `<div class="pc-rite ${pcRite === i ? 'on' : ''} ${done ? 'done' : ''}" role="button" tabindex="0" onclick="pcRite=${i};showPact()"><b class="pc-rn r${i}">${r.name}</b>
      <span class="pc-rt">${pcTile(r.outfit)}${pcTile('lock', r.lock)}${r.cere ? pcTile('cere') : pcTile('coin', r.coin)}</span>
      <span class="pc-rc">${cost}</span><small>${done ? 'Done ✓' : 'Once per friendship'}</small></div>`;
  }).join('');
  const why = Pact.riteWhy(S, pcRite, mid, h), r = Pact.rites[pcRite];
  return `<div class="pc-stage">${pair}</div>${pick}<div class="pc-rites">${cards}</div>
    <p class="pc-note">${esc(r.text)}</p>
    <div class="pc-acts">${on ? `<button class="pc-lilac" onclick="pcEndAsk()">${denPlain}End the friendship</button>` : `<button class="pc-lilac" onclick="pcSteps()">${denPlain}How it works</button>`}
      <button class="pc-gold" ${why ? 'disabled' : ''} onclick="pcDo()">${denPlain}${on ? 'Perform the rite' : 'Become friends'}</button></div>
    ${why ? `<p class="pc-why">${esc(why)}</p>` : ''}`;
}
// Together today: three shared tasks and the side-by-side bonus
function pcDuoFriend() { if (!Pact.isHero(S.pact?.p)) return null; const o = pcParked(+S.pact.p.slice(4)); return o?.du && o.du.d === Pact.day() ? o.du.c : {}; }
function pcDuoDue() { return Pact.duoDue(S, Date.now(), pcDuoFriend()); }
function pcDuoView() {
  if (!Pact.on(S)) return `<div class="pc-panel"><p class="pc-head">Together today</p><p class="pc-note">Make a friendship first: then every day brings three tasks for the two of you.</p><div class="pc-acts"><button class="pc-gold" onclick="pcTab='pact';showPact()">${denPlain}Choose a friend</button></div></div>`;
  const m = pcMate(S.pact.p), name = esc(pcName(m)), ai = Pact.isHero(m.id) ? '' : ' <small>AI</small>', v = Pact.duo(S), l = Pact.duoList(S, Date.now(), pcDuoFriend()), k = Pact.fStage(S), mul = Pact.mul(S);
  return `<div class="pc-panel pcd"><p class="pc-head">Together today</p><p class="pc-note">What you and ${name} do counts for both.</p>
    ${l.map(x => `<div class="pcd-row ${x.got ? 'got' : ''}"><b>${x.name}</b><div class="glf-bar"><i style="width:${x.sum / x.goal * 100}%"></i><em>${x.sum} / ${x.goal}</em></div><small>You ${x.mine} · ${name}${ai} ${x.theirs}</small>
      <span class="pcd-give">${pcCoinIco()}${Pact.duoGive.coin * mul} ${pcIco('crystal')}${Pact.duoGive.crystal}</span>${x.got ? '<u>✓</u>' : x.ready ? `<button class="pc-gold" onclick="pcDuoClaim(${x.i})">${denPlain}Claim</button>` : `<button class="pc-lilac" onclick="${x.go}">${denPlain}Go</button>`}</div>`).join('')}
    <div class="pcd-row all ${v.a ? 'got' : ''}"><b>All three</b><div class="glf-bar"><i style="width:${v.g.length / 3 * 100}%"></i><em>${v.g.length} / 3</em></div><span class="pcd-give">${pcCoinIco()}${Pact.duoAll.coin * mul} <img src="${artPath('forge-mirShard')}" alt="Mirage Shards">${Pact.duoAll.mirShard}</span>${v.a ? '<u>✓</u>' : `<button class="pc-gold" ${v.g.length === 3 ? '' : 'disabled'} onclick="pcDuoClaim(3)">${denPlain}Claim</button>`}</div>
    <p class="pc-head">Side by side <b class="ok">+${Pact.side(S)}%</b></p><p class="pc-note">Gold and EXP in guardian dungeons and the EXP Forest. Grows with your friendship.</p>
    <div class="pcd-side">${Pact.fstages.map((x, i) => `<span class="${i + 1 <= k ? 'on' : ''}"><b>+${Pact.sidePct[i + 1]}%</b><small>${x.name}</small></span>`).join('')}</div>
    <div class="pc-acts"><button class="pc-lilac" onclick="mirageOpen()">${denPlain}Twin Mirage</button></div></div>`;
}
function pcDuoClaim(i) { const g = Pact.duoClaim(S, i, Date.now(), pcDuoFriend()); if (!g) return; save(); showPact(); toast('+' + g.coin + ' Friendship Coins' + (g.crystal ? ' · +' + g.crystal + ' Heart Crystals' : '') + (g.mirShard ? ' · +' + g.mirShard + ' Mirage Shards' : '')); }
function pcSideLine() { const p = Pact.side(S); return p ? `Side by side with ${esc(pcName(pcMate(S.pact.p)))}: +${p}% gold and EXP` : ''; }
function pcLeft(ms) { ms = Math.max(0, ms); const h = Math.floor(ms / 36e5), d = Math.floor(h / 24); return d ? d + 'd ' + (h % 24) + 'h' : h + 'h ' + Math.floor(ms % 36e5 / 6e4) + 'm'; }
function pcBonusView() {
  const lv = Pact.lockLv(S), done = Pact.stagesDone(S), on = Pact.on(S), max = typeof Vow !== 'undefined' ? Vow.lockMax : 100;
  const rows = Pact.stages.map((n, i) => { const k = i + 1, p = Pact.stagePct(k), got = done >= k;
    return `<div class="pc-stg ${got ? 'got' : ''}"><b>Love Lock of ${n}<small>Lv. ${k * 10}</small></b><span>ATK Bonus ${p}%</span><span>HP Bonus ${p}%</span><span>ARP Bonus ${p}%</span><span>DEF Bonus ${p}%</span>${got ? '<i>✓</i>' : ''}</div>`; }).join('');
  const own = Object.keys(Pact.outfits).filter(id => Pact.owns(S, id));
  const fk = Pact.fStage(S), sg = S.pact?.sg || 1;
  const fst = Pact.fstages.map((x, i) => { const k = i + 1, why = Pact.stageWhy(S, k), got = on && sg >= k, here = on && fk >= k;
    return `<div class="pc-fst ${here ? 'here' : ''}"><b>${k}. ${x.name}</b><span>${k === 1 ? 'Make a friendship' : `Love Lock ${x.lock} · ${x.days} days together`}</span><span class="pc-tog">Together: All Stats +${x.all}%</span>
      ${x.outfit ? pcTile(x.outfit) : ''}${k > 1 ? (got ? '<i>✓</i>' : `<button class="pc-gold" ${why ? 'disabled' : ''} onclick="pcStage(${k})">${denPlain}Claim</button>`) : ''}</div>`; }).join('');
  return `<div class="pc-panel pc-bonus"><p class="pc-head">Friendship stage <b class="${on ? 'ok' : 'off'}">${on ? Pact.fstages[fk - 1].name : 'No friendship'}</b></p>${pcFamilyCard()}
    <p class="pc-note">Stages grow with the Love Lock and your days together. Each one raises the Together bonus while the friendship holds, stages 3 and 4 bring a new outfit.</p>
    <div class="pc-fsts">${fst}</div>
    <p class="pc-head">Love Lock <b>${lv}/${max}</b> · Friendship Bonus <b class="${on ? 'ok' : 'off'}">${on ? 'Active' : 'Not active'}</b></p>
    <p class="pc-note">Every 10 Love Lock levels finish a stage. Finished stages add their bonus while the friendship holds. Love Lock grows with Blossom Vow gifts and the rites.</p>
    <div class="pc-stgs">${rows}</div>
    ${own.length ? `<p class="pc-head">Friendship outfits</p><div class="pc-outs">${own.map(id => { const st = Pact.outfitStats(id, Pact.copies(S, id)); return `<button onclick="pcOutfitCard('${id}')">${denPlain}${pcTile(id)}<span><b>${Pact.outfits[id].name} <small>T${Pact.copies(S, id)}</small></b><small>ATK +${st.attack} · HP +${fmt(st.health)} · DEF +${st.defense}</small></span></button>`; }).join('')}</div>` : ''}
    <div class="pc-acts"><button class="pc-gold" onclick="go('vow')">${denPlain}Raise the Love Lock</button></div></div>`;
}
// Things left in the old warehouse or in a parcel go back to their owner, once for every hero when home or Friendship opens (rules: Pact.homecoming)
let pcHomeOf = null;
function pcHomecoming() {
  if (pcHomeOf === S || typeof heroRoster !== 'function') return; pcHomeOf = S;
  try {
    const r = heroRoster(); if (!S.pact?.wh && !S.pact?.ex && !r.wh && !r.gift && !r.post) return;
    const s = JSON.parse(JSON.stringify(S)), was = JSON.stringify(r), n = Pact.homecoming(s, r); if (!valid(s)) return;
    // the roster is written first and read back; only then the save changes
    if (JSON.stringify(r) !== was) { heroRosterSave(r); const q = JSON.parse(localStorage.getItem(Heroes.rosterKey) || '{}'); if (['post', 'gift', 'wh'].some(k => JSON.stringify(q[k]) !== JSON.stringify(r[k]))) return heroRosterSave(JSON.parse(was)); }
    S = pcHomeOf = s; if (n) WonderGear.mailGift(S, { title: 'Your things are back', from: 'Sky Garden Post', text: 'The Friendship Warehouse is closed. Everything you kept there is in your bag again.' }); save();
  } catch { }
}
function pcStoreView() {
  const v = Pact.read(S), ann = Pact.annDue(S);
  const ware = w => { const why = Pact.wareWhy(S, w), name = Pact.outfits[w.item] ? Pact.outfits[w.item].name + ' copy' : w.item === 'mirShard' ? 'Mirage Shard' : Vow.names[w.item];
    return `<button class="pc-ware" ${why ? 'data-off' : ''} onclick="pcBuy('${w.id}')">${denPlain}${pcTile(w.item, w.n)}<b>${esc(name)}</b><small>${Pact.left(S, w)}/${w.limit} this week</small><span class="pc-price">${pcCoinIco()}${fmt(w.coin)}</span>${why && why !== 'Not enough Friendship Coins' ? `<em>${esc(why)}</em>` : ''}</button>`; };
  return `<div class="pc-panel pc-store"><p class="pc-head">Friendship Coins <b>${fmt(v.coin || 0)}</b></p>
    ${Pact.on(S) ? `<div class="pc-ann ${ann > 0 ? 'ready' : ''}">${pcArt(2)}<span><b>Anniversary gift</b><small>${ann > 0 ? 'Ready!' : 'Every ' + Pact.annDays + ' days together · next in ' + (Pact.annDays - (Pact.days(S) - 1) % Pact.annDays) + ' days'}</small></span><button class="pc-gold" ${ann > 0 ? '' : 'disabled'} onclick="pcAnn()">${denPlain}Claim</button></div>` : ''}
    <div class="pc-wares">${Pact.wares.map(ware).join('')}</div>
    <p class="pc-note">Friendship Coins come from the rites, the friendship chest, anniversaries and every Twin Mirage run while the friendship holds.</p></div>`;
}
function pcFamilyCard() {
  const on = Pact.on(S), hero = on && Pact.isHero(S.pact.p), n = Math.max(2, Math.min(3, Pact.heroN || 0));
  return `<div class="pc-family ${hero ? 'on' : ''}"><b>Hero Family</b><span>${hero ? `Your friend is your own hero: All Stats +${Pact.family(S) * Pact.familyPct}% (${Pact.familyPct}% for each of your ${Pact.family(S)} heroes), Friendship Coins, chest and anniversary gifts ×${Pact.heroMul}.`
    : `Make friends with one of your own heroes: All Stats +${Pact.familyPct}% for each hero you play (${n} now: +${n * Pact.familyPct}%), Friendship Coins, chest and anniversary gifts ×${Pact.heroMul}.`}</span></div>`;
}
function pcRules() {
  const at = (id, c, r, n, w = 60, h = 60) => `<span style="display:block;width:${w}px;height:${h}px;background:url('${artPath(id)}') ${c > 1 ? (n % c) / (c - 1) * 100 : 0}% ${r > 1 ? Math.floor(n / c) / (r - 1) * 100 : 0}% / ${c * 100}% ${r * 100}% no-repeat"></span>`;
  howPop('Friendship', [
    [howPic('pact-bg', 'cover'), 'Any two friends', `An AI friend (${Pact.needHearts} hearts) or your own hero.`],
    [at('pact-icons', 3, 1, 0), 'Rites and stages', `Outfits, coins, All Stats up to +${Pact.fstages[Pact.fstages.length - 1].all}%.`],
    [at('pact-icons', 3, 1, 1), 'Gifts', `A chest every ${Pact.chestDays} days, a gift every ${Pact.annDays}.`],
    [howPic('hud-bag'), 'Your things stay yours', 'Items are never passed on, every hero earns its own.']],
    `Your own hero as friend: +${Pact.familyPct}% per hero, double coins.`);
}
function pcSteps() {
  const st = [['Meet', 'Make friends and share hearts, or pick one of your own heroes.'], ['Choose a rite', 'Lantern Rite for Moon Pearls, Starlight or Moonlit Grand Rite for prisms.'], ['The ceremony', 'Lanterns rise and the friendship is sealed.'], ['Together', 'Friendship outfits, Love Lock stages, the friendship chest and the store.']];
  rulesPop(`<h3>How Friendship works</h3>${st.map(([a, b], i) => `<p><b>${i + 1}. ${a}</b><br>${b}</p>`).join('')}`);
}
function pcPartner() {
  const list = pcMates();
  popup(`<div class="pc-pop"><h3>Choose a partner</h3><p class="pc-note">Any adventurer you share ${Pact.needHearts} hearts with, or one of your own heroes.</p>${pcShutLine()}<div class="pc-list">${list.map(m => { const h = pcHearts(m.id), ok = Pact.canPartner(m.id, h);
    return `<button class="${pcPick === m.id ? 'on' : ''} ${ok ? '' : 'dim'}" onclick="pcPick='${m.id}';$('#modal').close();showPact()">${denPlain}${pcFace(m)}<span><b>${esc(pcName(m))} ${Pact.isHero(m.id) ? '<small>your hero</small>' : '<small>AI</small>'}${S.vow?.partner === m.id ? ' · Blossom Vow' : ''}</b><small>${Pact.isHero(m.id) ? Heroes.cls(m.hero.cls).name + ' · Lv. ' + m.hero.lv : '♥'.repeat(Math.floor(h)) + '♡'.repeat(5 - Math.floor(h))}</small></span></button>`; }).join('')}</div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcDo() {
  const v = Pact.read(S), mid = Pact.on(S) ? v.p : pcPick, m = pcMate(mid), r = Pact.rite(S, pcRite, mid, m ? pcHearts(m.id) : 0);
  if (!r.ok) return toast(r.why);
  if (typeof Titles !== 'undefined' && typeof titlesCheck === 'function') titlesCheck();
  save(); pcCeremony(r, m);
}
function pcCeremony(r, m) {
  const show = () => { const tiles = [pcTile(r.outfit), pcTile('lock', r.lock), pcTile('coin', r.coin), ...Object.entries(r.give).map(([k, n]) => pcTile(k, n))].join('');
    resultShow({ win: true, title: r.first ? 'Friendship sealed!' : r.rite.cere ? 'Friends forever!' : r.rite.name + ' done!', kicker: esc(S.name === 'REINA' ? 'Reina' : S.name) + ' ✦ ' + esc(pcName(m)), stars: 3, body: `<div class="pc-gain">${tiles}</div>${r.newOutfit ? `<p class="pc-note">New outfit: ${Pact.outfits[r.outfit].name}. Wear it in Fashion.</p>` : `<p class="pc-note">${Pact.outfits[r.outfit].name} rises to T${Pact.copies(S, r.outfit)}.</p>`}`, buttons: [['Confirm', 'gold', r.first && Pact.festOpen(S) ? 'pcFestAsk()' : 'showPact()']] }); showPact(); };
  if (!r.rite.cere && !r.first) return show();
  const el = document.createElement('div'), rt = r.rite, grand = !!rt.grand, me = esc(S.name === 'REINA' ? 'Reina' : S.name);
  el.className = 'pc-cere' + (rt.cere ? ' paid' : '') + (grand ? ' grand' : '');
  const lan = Array.from({ length: grand ? 20 : 14 }, (_, i) => `<i class="pc-lan" style="left:${4 + i * (grand ? 4.7 : 6.5)}%;animation-delay:${(i % 5) * .35}s"></i>`).join('');
  const fx = grand ? pcFireworks(9) + pcFireworks(5, 3.2)
    + Array.from({ length: 16 }, (_, i) => `<i class="pc-cpet" style="left:${(i * 13) % 100}%;animation-delay:${(i % 8) * .4}s"></i>`).join('') : '';
  el.innerHTML = `<div class="pc-cbg" style="background-image:url('${artPath('pact-bg')}')"></div>${lan}${fx}
    <div class="pc-cpair"><img src="${pcHeroFig()}" alt=""><img src="${pcFig(m)}" alt=""><i class="pc-cstar">✦</i></div>
    <div class="pc-ctitle"><b class="pc-cword">${rt.cere ? (grand ? 'Grand Friendship Ceremony' : 'Friendship Ceremony') : 'Friendship Lantern'}</b><small>${rt.name}</small></div>
    <p class="pc-pledge"><b>${me} ✦ ${esc(pcName(m))}</b><span>“${rt.pledge}”</span></p><small class="pc-ctap">Tap to continue</small>`;
  document.body.appendChild(el); let done = false; const fin = () => { if (done) return; done = true; el.remove(); show(); };
  el.onclick = fin; setTimeout(fin, grand ? 6500 : rt.cere ? 5200 : 4200);
}
// grand ceremony fireworks: a rising streak, then a burst of two rings of bright sparks (box-shadows in vmin) and a flash; CSS "Friendship fireworks"
const PC_FW_COL = ['#ffd23a', '#ff3fae', '#3fe0ff', '#b56bff', '#7dffb0', '#ff7a3a'];
function pcFireworks(n, start = .5) {
  const ring = (k, r, col, sp) => Array.from({ length: k }, (_, j) => { const a = j / k * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(2)}vmin ${(Math.sin(a) * r).toFixed(2)}vmin 0 ${sp}vmin ${col}`; }).join(',');
  return Array.from({ length: n }, (_, i) => { const col = PC_FW_COL[(i + Math.round(start)) % PC_FW_COL.length], c2 = PC_FW_COL[(i + 3) % PC_FW_COL.length];
    const x = 10 + ((i * 41 + start * 23) % 80), y = 14 + ((i * 29 + start * 17) % 9), d = (start + i * .55).toFixed(2);
    const sh = ring(18, 11, col, .55) + ',' + ring(12, 6.5, '#fff', .35) + ',' + ring(8, 3.2, c2, .4);
    return `<i class="pc-fw" style="left:${x}%;top:${y}%;--d:${d}s;--c:${col}"><b class="pc-fwt"></b><b class="pc-fwf"></b><b class="pc-fwb" style="box-shadow:${sh}"></b></i>`; }).join('');
}
// End the friendship: a card with both faces and a cracked friendship star, the count of friendships ended, "?" = the rules.
// what ending costs, said on the card itself and not behind the "?"
function pcEndRows() {
  const v = S.pact || {}, lost = powerWithout({ pact: { ...v, p: null } }), open = [Pact.chestReady(S) && 'the friendship chest', Pact.annDue(S) > 0 && 'the anniversary gift', v.done?.length && v.fest === undefined && 'the Lantern Festival'].filter(Boolean);
  return [['lose', `Friendship and Together bonus.${surePower(lost)}`], ...(open.length ? [['lose', `Not opened yet: ${open.join(', ')}.`]] : []), ['keep', 'Outfits, titles, coins, Love Lock.'],
    ['know', `No waiting. A new friendship costs ${fmt(Pact.rites[0].cost.pearls)} Moon Pearls and starts at stage 1.`]];
}
function pcEndAsk() {
  const m = pcMate(S.pact?.p), me = typeof reinaFaceUrl === 'function' && reinaFaceUrl() ? `<img class="portrait" src="${reinaFaceUrl()}" alt="">` : portrait('reina');
  popup(`<div class="pc-pop pc-endpop"><h3>End the friendship?</h3><div class="pc-endpair"><span class="pc-endface">${me}</span><i class="pc-endline"></i><span class="pc-endstar" aria-hidden="true"><span>✦</span><span>✦</span></span><i class="pc-endline"></i><span class="pc-endface">${pcFace(m)}</span></div>
    <p class="pc-endname">${esc(heroNm())} and ${esc(pcName(m))}</p><div class="sure-pop">${sureRows(pcEndRows())}</div>
    <div class="pc-acts"><button class="pc-lilac" onclick="$('#modal').close()">${denPlain}Keep it</button><button class="pc-gold" onclick="pcEnd()">${denPlain}End the friendship</button><button class="pc-endhelp" onclick="pcEndRules()" aria-label="Rules">${denPlain}?</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcEndRules() {
  howPop('Ending a friendship', [
    [uiIcon('check'), 'You keep', 'Outfits, titles, coins and Love Lock.'],
    [uiIcon('lock'), 'It stops', 'Bonuses, chests and gifts together.']],
    'A new friendship can start at once.');
}
function pcEnd() {
  $('#modal').close(); const v = S.pact; if (!v?.p) return; const m = pcMate(v.p), name = pcName(m) || 'your friend';
  if (Pact.isHero(v.p)) { const ro = heroRoster(); ro.pend = { ...(ro.pend || {}), [+v.p.slice(4)]: Date.now() }; heroRosterSave(ro); }
  if (!Pact.end(S)) return;
  pcEndMail(name); pcPick = null; save(); showPact();
}
function pcEndMail(name, by) { WonderGear.mailGift?.(S, { title: 'Friendship ended', from: 'Sky Garden Post', text: `${by ? by + ' ended the friendship.' : 'Your friendship with ' + name + ' has ended.'} Your outfits, titles and Friendship Coins stay yours.` }); }
// One of her own heroes ended the friendship from its side: when this hero is loaded its friendship ends too (roster `pend[slot]`).
function pcSyncEnd() {
  try { if (typeof heroRoster !== 'function' || !S.pact?.p || !Pact.isHero(S.pact.p)) return; const ro = heroRoster(), t = ro.pend?.[ro.active]; if (!t) return;
    delete ro.pend[ro.active]; heroRosterSave(ro); if ((S.pact.at || 0) > t) return; const by = pcName(pcMate(S.pact.p));
    if (Pact.end(S)) { pcEndMail(by, by); save(); } } catch { }
}
function pcChest() {
  const g = Pact.claimChest(S); if (!g) return toast('The friendship chest opens in ' + pcLeft(Pact.chestAt(S) - Date.now()));
  save(); resultShow({ win: true, title: 'Friendship chest', stars: 0, body: `<div class="pc-gain">${pcTile('coin', g.coin)}${pcTile('rose', g.rose)}${pcTile('crystal', g.crystal)}${pcTile('mirShard', g.mirShard)}</div>`, buttons: [['Confirm', 'gold', '']] }); showPact();
}
function pcAnn() { const g = Pact.claimAnn(S); if (!g) return; save(); resultShow({ win: true, title: 'Happy anniversary!', stars: 0, body: `<div class="pc-gain">${pcTile('coin', g.coin)}${pcTile('box', g.box)}${pcTile('crystal', g.crystal)}</div>`, buttons: [['Confirm', 'gold', '']] }); showPact(); }
function pcBuy(id) { const r = Pact.buy(S, id); if (!r.ok) return toast(r.why); save(); showPact(); }
function pcOutfitCard(id) {
  const o = Pact.outfits[id], c = Pact.copies(S, id), st = Pact.outfitStats(id, Math.max(1, c)), nx = Pact.outfitStats(id, Math.min(Pact.outfitMax, Math.max(1, c) + 1));
  const pic = heroPainted() ? artPath(heroPainted().art + '-look-' + id) : artPath('fit-icon-' + id);
  popup(`<div class="pc-pop pc-ocard"><img src="${pic}" alt=""><h3>${o.name} <small>SR</small></h3><p class="pc-note">Friendship outfit · ${c ? 'Owned · T' + c : 'From a friendship rite'}</p>
    <div class="pc-ost">${Object.keys(st).map(k => `<span>${{ attack: 'ATK', health: 'HP', defense: 'DEF' }[k]} <b>+${fmt(st[k])}</b>${c && c < Pact.outfitMax ? ` <em>▲ ${fmt(nx[k] - st[k])}</em>` : ''}</span>`).join('')}</div>
    <p class="pc-note">A second copy from another rite or the Friendship Store raises its tier.</p>${c ? `<div class="pc-acts"><button class="pc-gold" onclick="$('#modal').close();go('fashion')">${denPlain}Wear in Fashion</button></div>` : ''}</div>`);
  $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}

// Lantern Festival: an optional 60-second celebration once per pact (the reference's wedding ceremony in the city)
let pcFest = null, pcFestTimer = 0;
function pcFestAsk() {
  if (!Pact.festOpen(S)) return showPact();
  const g = Pact.fest.goals.map(x => fmt(x.at)).join(' · ');
  popup(`<div class="pc-pop pc-fask"><h3>Hold a Lantern Festival?</h3><p class="pc-note">Friends gather on the terrace for one minute. Guests cheer, and your fireworks, petal rain and lantern envelopes raise the Joy gauge. At ${g} Joy everyone gets a prize.</p><p class="pc-note">Once per friendship. You can hold it later from the Friendship page.</p><div class="pc-acts"><button class="pc-lilac" onclick="$('#modal').close();showPact()">${denPlain}Maybe later</button><button class="pc-gold" onclick="$('#modal').close();pcFestStart()">${denPlain}Hold it now</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcFestStart() {
  if (!Pact.festOpen(S)) return;
  const folk = pcFolk(), seed = (S.pact.at || 1) % 997, guests = folk.filter(f => f.id !== S.pact.p).sort((a, b) => ((a.id.charCodeAt(0) * 31 + seed) % 17) - ((b.id.charCodeAt(0) * 31 + seed) % 17)).slice(0, 6);
  pcFest = { t0: Date.now(), mine: 0, used: {}, guests, feed: [], last: 0 }; pcFestView(); if (pcFestTimer) clearInterval(pcFestTimer); pcFestTimer = setInterval(pcFestTick, 250);
}
function pcFestJoy() { const f = pcFest; if (!f) return 0; return Math.round(Math.min(Pact.fest.secs, (Date.now() - f.t0) / 1000) * Pact.fest.guestPerSec + f.mine); }
function pcFestView() {
  const f = pcFest, m = pcMate(S.pact.p), joy = pcFestJoy(), top = Pact.fest.goals[2].at, left = Math.max(0, Pact.fest.secs - Math.floor((Date.now() - f.t0) / 1000));
  const marks = Pact.fest.goals.map((g, i) => `<i class="${joy >= g.at ? 'on' : ''}" style="left:${g.at / top * 100}%"><b>${fmt(g.at)}</b></i>`).join('');
  const acts = Pact.fest.acts.map(a => { const n = a.max - (f.used[a.id] || 0); return `<button class="pc-fact" ${n ? '' : 'disabled'} onclick="pcFestDo('${a.id}')">${denPlain}<b>${a.name}</b><small>+${a.joy} Joy · ${a.cost.gold ? uiIcon('gold') + fmt(a.cost.gold) : uiIcon('prism') + a.cost.prisms}</small><em>${n}/${a.max}</em></button>`; }).join('');
  $('#main').innerHTML = `<section class="pc-room pc-festroom" style="--pc-bg:url('${artPath('pact-bg')}')"><div class="pc-top"><button class="pc-back" data-back aria-label="Back" onclick="pcFestFinish()">‹</button><b class="pc-ribbon">Lantern Festival</b><span class="pc-wal">${wico('time')} <b id="pcFestLeft">${left}s</b></span></div>
    <div class="pc-stage"><div class="pc-fsky" id="pcFestSky"></div><div class="pc-pair"><div class="pc-fig me"><img src="${pcHeroFig()}" alt=""></div><div></div><div class="pc-fig him"><img src="${pcFig(m)}" alt=""></div></div>
      <div class="pc-guests">${f.guests.map(g => `<span>${folkFace(g.id)}</span>`).join('')}</div><div class="pc-feed" id="pcFestFeed">${f.feed.slice(-3).map(x => `<p>${x}</p>`).join('')}</div></div>
    <div class="pc-panel pc-fpanel"><p class="pc-head">Joy <b id="pcFestJoy">${fmt(joy)}</b></p><div class="pc-joy"><u id="pcFestBar" style="width:${Math.min(100, joy / top * 100)}%"></u>${marks}</div><div class="pc-facts">${acts}</div></div></section>`;
}
function pcFestTick() {
  const f = pcFest; if (!f || screen !== 'pact') { clearInterval(pcFestTimer); pcFestTimer = 0; pcFest = null; return; }
  const el = Math.floor((Date.now() - f.t0) / 1000), joy = pcFestJoy(), top = Pact.fest.goals[2].at;
  if (el >= Pact.fest.secs) return pcFestFinish();
  if (el - f.last >= 3 && f.guests.length) { f.last = el; const g = f.guests[el % f.guests.length], says = ['cheers for you two!', 'lets a lantern go!', 'throws petals!', 'sings a lantern song!', 'claps along!']; f.feed.push(`<b>${esc(g.name)}</b> <small>AI</small> ${says[(el / 3 | 0) % says.length]}`); pcFestLantern(); }
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  set('pcFestLeft', (Pact.fest.secs - el) + 's'); set('pcFestJoy', fmt(joy));
  const bar = document.getElementById('pcFestBar'); if (bar) bar.style.width = Math.min(100, joy / top * 100) + '%';
  document.querySelectorAll('.pc-joy i').forEach((x, i) => x.classList.toggle('on', joy >= Pact.fest.goals[i].at));
  const fd = document.getElementById('pcFestFeed'); if (fd) fd.innerHTML = f.feed.slice(-3).map(x => `<p>${x}</p>`).join('');
}
function pcFestLantern(n = 1, cls = '') { const sky = document.getElementById('pcFestSky'); if (!sky) return; for (let i = 0; i < n; i++) { const l = document.createElement('i'); l.className = 'pc-lan ' + cls; l.style.left = (8 + Math.random() * 84) + '%'; l.style.animationDelay = (i * .15) + 's'; sky.appendChild(l); setTimeout(() => l.remove(), 4800); } }
function pcFestDo(id) {
  const f = pcFest; if (!f) return; const r = Pact.festAct(S, id, f.used); if (!r.ok) return toast(r.why);
  f.mine += r.joy; f.feed.push(`<b>${esc(S.name === 'REINA' ? 'Reina' : S.name)}</b>: ${Pact.fest.acts.find(a => a.id === id).name}! +${r.joy} Joy`);
  pcFestLantern(id === 'fire' ? 3 : id === 'petal' ? 5 : 8, id); save(); pcFestView();
}
function pcFestFinish() {
  const f = pcFest; if (!f) return showPact(); clearInterval(pcFestTimer); pcFestTimer = 0; const r = Pact.festEnd(S, pcFestJoy()); pcFest = null; save(); showPact();
  if (!r) return;
  const tiles = Object.entries(r.give).map(([k, n]) => pcTile(k, n)).join('');
  resultShow({ win: r.goals > 0, title: r.goals ? 'What a festival!' : 'The festival is over', kicker: 'Joy ' + fmt(r.joy), stars: r.goals, body: r.goals ? `<div class="pc-gain">${tiles}</div>` : '<p class="pc-note">The Joy gauge did not reach 520.</p>', buttons: [['Confirm', 'gold', '']] });
}

function pcStage(k) {
  const r = Pact.stageClaim(S, k); if (!r) return toast(Pact.stageWhy(S, k)); save(); showPact();
  resultShow({ win: true, title: r.stage.name + '!', kicker: 'Together: All Stats +' + r.stage.all + '%', stars: Math.min(3, k), body: `<div class="pc-gain">${r.outfit ? pcTile(r.outfit) : ''}${pcTile('coin', r.coin)}</div>${r.outfit ? `<p class="pc-note">New outfit: ${Pact.outfits[r.outfit].name}. Wear it in Fashion.</p>` : ''}`, buttons: [['Confirm', 'gold', '']] });
}
