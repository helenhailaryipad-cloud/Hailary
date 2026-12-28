'use strict';
// Star Pact (2026-12-15): a union of two adventurers of ANY sex (user: "not a wedding: two girlfriends or two friends may
// team up too; their own name; matching outfits, not lavish white dresses"). User photos of the reference's couple system:
// three ceremonies (one for the free blue currency, two for the paid one, each with an SR outfit, a Aether Globe and a scroll,
// "Number 1"), a Marriage Bonus from Aether Globe levels (stages of 10 levels, ATK / HP / ARP / DEF Bonus .05 ... .10% each,
// "Activated" only while married), a chest, a store, titles. It gives little power: one more item of the daily list.
// Own names, art and numbers. Her partner is an AI adventurer (3+ hearts) or one of her OWN other heroes (she plays for two).
// The pact belongs to this hero's save; the outfits and titles stay when it ends, the Union Bonus does not. Placeholders.
const Pact = {
  openLv: 175, needHearts: 3, chestDays: 3, annDays: 30, outfitMax: 5,
  // Rites: the first one done forms the pact; each once per pact. Cost in Moon Pearls (free currency) or prisms.
  rites: [
    { id: 'lantern', name: 'Lantern Rite', cost: { pearls: 85000 }, outfit: 'pactlantern', lock: 300, coin: 100, give: {}, cere: false,
      pledge: 'Friends from this day on', text: 'Release one paper lantern together and seal your friendship. The Lantern Promise outfit and a Aether Globe.' },
    { id: 'starlight', name: 'Starlight Rite', cost: { prisms: 950 }, outfit: 'pactlantern', lock: 960, coin: 300, give: { rose: 10, crystal: 20 }, cere: true,
      pledge: 'Friends under every star', text: 'A friendship ceremony under the first stars: lanterns and a pledge of friendship. The Lantern Promise outfit, a bigger Aether Globe and gifts.' },
    { id: 'moon', name: 'Moonlit Grand Rite', cost: { prisms: 1350 }, outfit: 'pactmoon', lock: 1400, coin: 500, give: { rose: 20, ring: 2, crystal: 40 }, cere: true,
      pledge: 'Friends through every sky, by moon and by sun', grand: true, text: 'The grand friendship ceremony by moonlight: lanterns, fireworks, petals and a pledge of friendship. The Moonlit Accord outfit, the biggest Aether Globe and gifts.' }],
  outfits: {
    pactlantern: { name: 'Lantern Promise', stats: { attack: 40, health: 600, defense: 20 } },
    pactmoon: { name: 'Moonlit Accord', stats: { attack: 60, health: 900, defense: 30 } },
    pactpicnic: { name: 'Blossom Picnic', stats: { attack: 80, health: 1200, defense: 40 } },
    pactcomet: { name: 'Twin Comet', stats: { attack: 110, health: 1600, defense: 55 } } },
  // Friendship stages (user 2026-12-15: "stage 1, 2, 3, 4 of friendship, an outfit each; upgrade it or switch"): reached by Aether Globe level and
  // days together, claimed by hand (outfit copy + coins). The Together bonus (All Stats %) of the stage holds while the friendship holds
  // (user: "in other games two partners together are 5-10% stronger"). Stage 1 = the friendship itself.
  fstages: [{ name: 'New Friends', lock: 0, days: 0, all: 1 }, { name: 'Good Friends', lock: 20, days: 7, all: 2, give: { coin: 200 } },
    { name: 'Close Friends', lock: 45, days: 21, all: 3, outfit: 'pactpicnic', give: { coin: 400 } }, { name: 'Best Friends', lock: 75, days: 45, all: 5, outfit: 'pactcomet', give: { coin: 800 } }],
  outfitStep: .5,   // every further copy (tier) adds half of the first copy's stats
  // Union Bonus: Aether Globe stages of 10 levels; a finished stage adds its % (only while the pact holds)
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
  // `goals` pay prizes. Guests add `guestPerSec`; her acts cost gold or prisms and add their joy.
  fest: { secs: 60, guestPerSec: 18, goals: [{ at: 600, give: { rose: 10, crystal: 20, coin: 100 } }, { at: 1400, give: { ring: 2, crystal: 40, coin: 200 } }, { at: 3200, give: { box: 2, crystal: 80, coin: 400 } }],
    acts: [{ id: 'fire', name: 'Fireworks', joy: 120, cost: { gold: 20000 }, max: 5 }, { id: 'petal', name: 'Petal Rain', joy: 260, cost: { prisms: 20 }, max: 5 }, { id: 'env', name: 'Lantern Envelope', joy: 500, cost: { prisms: 60 }, max: 3 }] },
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
  // Sharing items (user, 2026-12-27): a second hero who only gathers for the first one has to pay for itself too. The warehouse, parcels and Give
  // everything work only between two heroes who BOTH have SVIP `giveSvip`; below it they are simply not there. Nothing on the screens advertises it:
  // one small line in the Friendship rules says so. The level is worked out from what a second hero saves the first one (see CLAUDE.md).
  giveSvip: 5,
  svip(s) { const P = typeof Patron !== 'undefined' ? Patron : globalThis.Patron; return P ? P.level(s) : 0; },
  mayGive(s) { return this.svip(s) >= this.giveSvip; },
  giveWhy() { return `Sharing items: both heroes from SVIP ${this.giveSvip}`; },
  // The comparison test (S.test) keeps her own heroes apart for `testDays` from its mark, then the exchange opens by itself; on the test server always.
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
  // performs a rite: forms the pact on the first one; pays the outfit copy, Aether Globe EXP, Union Coins and gifts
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
  // `v.e` counts how often she ended one. Kept: outfits, titles, Friendship Coins, Aether Globe levels (it keeps growing in Two Wings).
  // Stopped: Friendship Bonus and Together bonus, chest and anniversary gift (unclaimed ones are lost), an unused Lantern Festival, the
  // daily swaps and Twin Mirage coins, the Friendship Pups (they rest). Warehouse items come back to her (`whReturn`, by mail).
  endRules: ['Both of you go back to having no friendship; a new one can start at once, with anyone.',
    'Aether Globe levels stay and keep growing in Two Wings; the Friendship Bonus and the Together bonus stop.',
    'The friendship chest and the anniversary gift stop; any not opened yet are lost.',
    'Twin Mirage no longer pays Friendship Coins, and the daily swaps with your friend end.',
    'An unused Lantern Festival is lost; every rite can be done again in a new friendship.',
    'Friendship titles you have activated stay yours.',
    'Everything left in the Friendship Warehouse comes back to you by mail.',
    'Friendship outfits and Friendship Coins stay; the Friendship Pups rest until your next friendship.'],
  end(s, now = Date.now()) { const v = this.state(s, now); if (!v.p) return false; v.p = null; v.at = 0; v.done = []; v.chest = 0; v.ann = 0; v.e = (v.e || 0) + 1; delete v.fest; delete v.sg; delete v.du; delete v.wh; delete v.ex; return true; },
  // warehouse contents back to her: bag items in letters (`mailKinds` kinds a letter, up to 9,999 each), cards, Star Rites copies and
  // companion gear straight in (gear past the full gear bag is smelted into Spirit Dust). Returns the letters and how many other things came.
  mailKinds: 6,
  whReturn(s, w) {
    const letters = []; let cur = {};
    for (const [id, all] of Object.entries(w.it || {})) for (let n = all; n > 0;) { const k = Math.min(n, 9999); if (cur[id] || Object.keys(cur).length >= this.mailKinds) { letters.push(cur); cur = {}; } cur[id] = k; n -= k; }
    if (Object.keys(cur).length) letters.push(cur);
    if (letters.length > 5) { letters.length = 0; for (const [id, n] of Object.entries(w.it || {})) WonderGear.bagAdd(s, id, n); }   // too much for the mail box (30 letters): straight into the bag
    let other = letters.length ? 0 : Object.keys(w.it || {}).length;
    while (w.eq?.length && this.whTakeEq(s, w, 0, '').ok) other++;
    for (const [id, n] of Object.entries(w.cd || {})) { if (typeof Album !== 'undefined') Album.add(s, id, n); other += n; }
    for (const [k, n] of Object.entries(w.rt || {})) { this.whTakeRt(s, w, k, n, ''); other += n; }
    if (typeof CompUp !== 'undefined') { const v = CompUp.state(s); for (const p of w.g || []) { if (v.bag.length < CompUp.bagMax) v.bag.push({ u: ++v.uid, ...p }); else WonderGear.bagAdd(s, 'compDust', CompUp.smeltValue(p)); other++; } }
    return { letters, other };
  },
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
    if (this.lockLv(s) < x.lock) return `Aether Globe ${x.lock} needed`; if (this.days(s, now) < x.days) return `${x.days} days together needed`; if ((s.pact.sg || 1) < k - 1) return 'Claim the stage before'; return ''; },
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
  // Friendship Exchange (user 2026-12-17: "one does not need it, the other does; I play two heroes and one keeps giving to the other"):
  // with one of her own heroes as the partner she sends parcels of bag items (`exDaily` a UTC day, any amount of one item each); they wait
  // in the shared roster post until that hero collects them. With an AI partner the friend offers `exTrades` swaps a day (seeded by day and
  // partner): give n of what the friend needs, get n of something else. Showpiece / paid items never travel (`exBlock`).
  exDaily: 5, exTrades: 3, exPostMax: 60,
  exBlock: /^(museCard\d|expPot\w*|dreamStone|cloakDream|backSunwatch|backRose|superTicket|keyPack)$/,
  exPool: ['matMount', 'matElf', 'matCloak', 'matBack', 'matFootprint', 'matTail', 'wingPlume', 'petTreat', 'badgeOre', 'evoOre', 'enchantScroll', 'relicDust', 'setAurora', 'awakenCore', 'spiritEmber', 'compStone', 'ascendShard'],
  // what one piece is worth in prisms (the Materials tab of the General Store): swaps and the friend's gifts go by worth, never piece for piece
  exCost: { matMount: 3, matElf: 3, matCloak: 3, matBack: 3, matFootprint: 3, matTail: 3, wingPlume: 7, petTreat: 1.5, badgeOre: 5, evoOre: 10, enchantScroll: 15, relicDust: 4, setAurora: 10, awakenCore: 10, spiritEmber: 8, compStone: 12.5, ascendShard: 30 },
  exWorth: [30, 45, 60], whWorth: 30,
  exRead(s, now = Date.now()) { const v = s.pact && s.pact.ex, d = this.day(now); return v && v.d === d ? v : { d, n: 0, t: [] }; },
  exOk(id) { return !!(globalThis.WonderGear && WonderGear.bagItemById[id]) && !this.exBlock.test(id); },
  exHave(s, id) { return globalThis.WonderGear ? WonderGear.bagCount(s, id) : 0; },
  exTake(s, id, n) { if (this.exHave(s, id) < n) return false; if (!s.bag) s.bag = { ...WonderGear.bagStarter }; s.bag[id] -= n; if (!s.bag[id]) delete s.bag[id]; return true; },   // no Sky Cup count: nothing is spent
  exItems(s) { return Object.keys(s.bag || (globalThis.WonderGear ? WonderGear.bagStarter : {})).filter(id => this.exOk(id) && this.exHave(s, id) > 0).sort((a, b) => this.exHave(s, b) - this.exHave(s, a)); },
  sendWhy(s, id, n, now = Date.now()) {
    if (!this.on(s)) return 'Make a friendship first'; if (!this.mayGive(s)) return this.giveWhy(); if (!this.isHero(s.pact.p)) return 'Parcels go to your own hero; swap with your AI friend below';
    if (!this.exOk(id)) return 'This item cannot be sent'; if (!Number.isInteger(n) || n < 1) return 'Choose how many';
    if (this.exHave(s, id) < n) return 'Not enough in the bag'; if (this.exRead(s, now).n >= this.exDaily) return 'No parcels left today';
    return '';
  },
  send(s, id, n, now = Date.now()) {
    const why = this.sendWhy(s, id, n, now); if (why) return { ok: false, why };
    const ex = { ...this.exRead(s, now) }; this.exTake(s, id, n); ex.n++; s.pact.ex = ex;
    return { ok: true, to: +s.pact.p.slice(4), id, n };
  },
  // the shared post of the roster: {slot: [{id, n, from, at}]}
  post(r, slot) { return (r && r.post && Array.isArray(r.post[slot]) ? r.post[slot] : []).filter(x => x && this.exOk(x.id) && Number.isInteger(x.n) && x.n > 0); },
  postAdd(r, slot, p) { r.post ||= {}; const l = (r.post[slot] ||= []); const same = l.find(x => x.id === p.id && x.from === p.from); if (same) same.n += p.n; else l.push(p); if (l.length > this.exPostMax) l.splice(0, l.length - this.exPostMax); return r; },
  postTake(s, r, slot) { const l = this.post(r, slot); for (const x of l) WonderGear.bagAdd(s, x.id, x.n); if (r.post) delete r.post[slot]; return l; },
  offers(s, now = Date.now()) {
    if (!this.on(s) || this.isHero(s.pact.p)) return [];
    const pool = this.exPool.filter(id => this.exOk(id)); if (pool.length < 2) return [];
    let h = this.day(now) * 2654435761 >>> 0; for (const c of s.pact.p) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => { h = (Math.imul(h ^ h >>> 15, 2246822507) + 0x9e3779b9) >>> 0; return h / 4294967296; };
    const out = [];
    for (let i = 0; i < this.exTrades; i++) { const want = pool[Math.floor(rnd() * pool.length)]; let give = pool[Math.floor(rnd() * pool.length)]; if (give === want) give = pool[(pool.indexOf(want) + 1 + i) % pool.length]; const w = this.exWorth[Math.floor(rnd() * this.exWorth.length)], m = Math.max(1, Math.round(w / this.exCost[give])), n = Math.max(1, Math.round(m * this.exCost[give] / this.exCost[want])); out.push({ i, want, give, n, m }); }
    return out;
  },
  tradeWhy(s, i, now = Date.now()) {
    if (!this.on(s)) return 'Make a friendship first'; if (this.isHero(s.pact.p)) return 'Swaps are with an AI friend';
    const o = this.offers(s, now)[i]; if (!o) return 'No such swap'; if (this.exRead(s, now).t.includes(i)) return 'Done today';
    if (this.exHave(s, o.want) < o.n) return 'Not enough in the bag'; return '';
  },
  trade(s, i, now = Date.now()) {
    const why = this.tradeWhy(s, i, now); if (why) return { ok: false, why };
    const o = this.offers(s, now)[i], ex = { ...this.exRead(s, now) }; ex.t = [...ex.t, i];
    this.exTake(s, o.want, o.n); WonderGear.bagAdd(s, o.give, o.m); s.pact.ex = ex; return { ok: true, ...o };
  },
  // Friendship Warehouse (2026-12-17, user photos of the reference's Couple Warehouse: a shared store of the pair, Store items
  // from the bag in General / Mount Gear tabs, Quick Withdraw). Both sides put things in and take them out, no daily limit, `whMax`
  // slots (one an item kind, one a gear piece). With one of her own heroes the warehouse lives in the roster (`r.wh["a-b"]`, both slots
  // see it); with an AI friend it is in the save (`S.pact.wh`) and the friend leaves `whGift` small gifts of materials there each day.
  // Paid showpieces never go in (`exBlock`). Companion gear: spare bag pieces (not worn), a new uid when taken out.
  whMax: 200, whGift: 2, whLog: 20,
  whEmpty() { return { it: {}, g: [], eq: [], cd: {}, rt: {}, log: [] }; },
  whFull() { return `The warehouse is full (${this.whMax} places). Take something out first.`; },
  get gearMax() { return WonderGear.gearMax; },
  // Equipment (2026-12-26, user photo of the reference's Store items with bows and armour): spare pieces she does not wear; enhancement, stars and
  // gems stay on the piece, which gets a new uid where it is taken out.
  whEqSpare(s) { const G = WonderGear, e = G.state(s); return e.items.filter(x => !x.starter && !G.equipped(e, x.uid)); },
  whEqName(p) { const G = WonderGear, c = G.catalog[p.template]; return G.gearRanks[G.gearRank(p)].name + ' T' + c.tier + ' ' + (G.slots.find(x => x.id === c.slot)?.name || ''); },
  whEqStrip(x) { const { uid, stored, starter, ...p } = x; return p; },
  whStoreEq(s, w, uid, who) {
    if (!this.on(s)) return { ok: false, why: 'Make a friendship first' }; if (!this.mayGive(s)) return { ok: false, why: this.giveWhy() }; const e = WonderGear.state(s), x = this.whEqSpare(s).find(i => i.uid === uid);
    if (!x) return { ok: false, why: 'You are wearing this piece. Put on another one first.' }; if (this.whSlots(w) >= this.whMax) return { ok: false, why: this.whFull() };
    e.items.splice(e.items.indexOf(x), 1); s.equipment = e; (w.eq ||= []).push(this.whEqStrip(x)); this.whLogAdd(w, who, this.whEqName(x), 1, false); return { ok: true };
  },
  whTakeEq(s, w, i, who) {
    const p = w.eq?.[i], e = WonderGear.state(s); if (!p) return { ok: false, why: 'Not in the warehouse' };
    if (e.items.length >= this.gearMax) return { ok: false, why: `Your equipment is full (${this.gearMax} pieces). Feed spare gear in Devour first.` };
    w.eq.splice(i, 1); e.items.push({ uid: e.nextId++, ...p }); s.equipment = e; if (who) this.whLogAdd(w, who, this.whEqName(p), 1, true); return { ok: true };
  },
  // Give everything (2026-12-26, user: "I do not want to play this hero any more; not piece by piece where there are 300 of them, all at once"): one
  // parcel to another of her own heroes; no friendship and no waiting. It holds every bag and Warehouse stack, the five forge materials, spare
  // equipment, spare companion gear, card copies and spare Star Rites copies, with `worn` also the gear she wears. Bound items stay. The parcel
  // waits in the roster (`r.gift[slot]` = [{from, slot, at, w}]) until that hero collects it; until then the giver can take it back.
  giftPack(s, worn = false) {
    const G = WonderGear, w = this.whEmpty(), e = G.state(s); w.mt = {}; s.equipment = e;
    const add = (o, k, n) => { if (n > 0) o[k] = (o[k] || 0) + n; };
    for (const id of this.exItems(s)) { const n = this.exHave(s, id); this.exTake(s, id, n); add(w.it, id, n); }
    if (s.vault) for (const [k, n] of Object.entries(s.vault)) { const id = k.slice(2); if (k[0] === 'm') add(w.mt, id, n); else if (this.exOk(id)) add(w.it, id, n); else continue; delete s.vault[k]; }
    for (const m of G.materialDefs) { add(w.mt, m.id, e.materials[m.id] || 0); e.materials[m.id] = 0; }
    if (worn) G.equipBasicSet(s);
    const sp = this.whEqSpare(s); w.eq = sp.map(x => this.whEqStrip(x)); e.items = e.items.filter(x => !sp.includes(x));
    if (typeof CompUp !== 'undefined') { const v = CompUp.state(s); w.g = v.bag.splice(0).map(({ u, ...p }) => p);
      if (worn) for (const k of CompUp.keys) { const l = CompUp.worn(s, k); l.forEach((p, i) => { if (p) { const { u, ...q } = p; w.g.push(q); l[i] = null; } }); } }
    if (typeof Album !== 'undefined') for (const [id, n] of Object.entries(Album.data(s).c || {})) if (n > 0 && this.whCard(id)) { add(w.cd, id, n); delete s.album.c[id]; }
    for (const k of this.whRtList(s)) { const n = this.whRtSpare(s, k), [kind, id] = k.split(/:(.*)/), m = kind === 'aura' ? s.rites.auras : kind === 'skin' ? s.rites.sk : s.rites.wc; add(w.rt, k, n); m[id] -= n; if (!m[id] && kind === 'wing') delete m[id]; }
    return w;
  },
  giftCount(w) { const sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0), kinds = o => Object.keys(o || {}).length;
    return { it: kinds(w.it), itN: sum(w.it), mt: kinds(w.mt), eq: w.eq.length, g: w.g.length, cd: sum(w.cd), rt: sum(w.rt), all: kinds(w.it) + kinds(w.mt) + w.eq.length + w.g.length + kinds(w.cd) + kinds(w.rt) }; },
  // Everything that fits goes in; what does not (full equipment, full companion gear bag, a full stack) stays in the parcel.
  giftTake(s, w) {
    const G = WonderGear, e = G.state(s); s.equipment = e;
    for (const [id, n] of Object.entries(w.it)) { const k = Math.min(n, Math.max(0, G.bagStackMax - G.bagCount(s, id))); if (k) G.bagAdd(s, id, k); if (n > k) w.it[id] = n - k; else delete w.it[id]; }
    for (const [id, n] of Object.entries(w.mt || {})) { e.materials[id] = (e.materials[id] || 0) + n; delete w.mt[id]; }
    // the best pieces first, so a full bag leaves the weakest waiting
    const best = p => G.catalog[p.template].tier * 100 + G.gearRank(p); w.eq.sort((a, b) => best(b) - best(a)); while (w.eq.length && this.whTakeEq(s, w, 0, '').ok);
    while (w.g.length && this.whTakeGear(s, w, 0, '').ok);
    for (const [id, n] of Object.entries(w.cd)) this.whTakeCard(s, w, id, n, ''); for (const [k, n] of Object.entries(w.rt)) this.whTakeRt(s, w, k, n, '');
    return this.giftCount(w).all;
  },
  gifts(r, slot) { return (r && r.gift && Array.isArray(r.gift[slot]) ? r.gift[slot] : []).filter(x => x && typeof x.from === 'string' && Number.isInteger(x.slot)).map(x => ({ ...x, w: this.whClean(x.w) })).filter(x => this.giftCount(x.w).all); },
  // Star Rites copies (user: "I pulled 300 times on my second hero too and he passed auras over; it was worth it while it was a real aura, not a
  // dud copy"): SPARE copies of rite auras, UR skins and Moonwell's set wings (the first copy stays active with its owner) go in as
  // "aura:<id>" / "skin:<id>" / "wing:<id>" and count for the receiver like won copies (stars). Grand prizes and the golden wings stay bound.
  whRites() { return typeof Rites !== 'undefined' ? Rites : globalThis.Rites; },
  whRtOk(key) { const R = this.whRites(), [k, id] = String(key).split(/:(.*)/); if (!R || !id) return false;
    return k === 'aura' ? !!R.auras[id] : k === 'skin' ? !!R.skinOf(id) && !R.skinOf(id).grand : k === 'wing' ? Object.values(R.wingsBy).flat().some(x => x.id === id) : false; },
  whRtName(key) { const R = this.whRites(), [k, id] = String(key).split(/:(.*)/); return k === 'aura' ? R.auras[id] : k === 'skin' ? R.skinOf(id)?.name : Object.values(R.wingsBy).flat().find(x => x.id === id)?.name || id; },
  whRtSpare(s, key) { const v = s.rites, [k, id] = String(key).split(/:(.*)/); if (!v || !this.whRtOk(key)) return 0;
    return k === 'aura' ? Math.max(0, (v.auras?.[id] || 0) - 1) : k === 'skin' ? Math.max(0, (v.sk?.[id] || 0) - 1) : (s.reinaFashion?.wingSkins || []).includes(id) ? (v.wc?.[id] || 0) : 0; },
  whRtList(s) { const v = s.rites || {}, R = this.whRites(); if (!R) return [];
    const keys = [...Object.keys(v.auras || {}).map(id => 'aura:' + id), ...Object.keys(v.sk || {}).map(id => 'skin:' + id), ...Object.keys(v.wc || {}).map(id => 'wing:' + id)];
    return keys.filter(k => this.whRtSpare(s, k) > 0); },
  whStoreRt(s, w, key, n, who) {
    if (!this.on(s)) return { ok: false, why: 'Make a friendship first' }; if (!this.mayGive(s)) return { ok: false, why: this.giveWhy() }; if (!this.whRtOk(key)) return { ok: false, why: 'Bound: grand prizes stay with the hero who won them' };
    if (!Number.isInteger(n) || n < 1 || this.whRtSpare(s, key) < n) return { ok: false, why: 'Only spare copies can go in; the first one stays with you' }; w.rt ||= {}; if (!w.rt[key] && this.whSlots(w) >= this.whMax) return { ok: false, why: this.whFull() };
    const v = s.rites, [k, id] = key.split(/:(.*)/), m = k === 'aura' ? v.auras : k === 'skin' ? v.sk : v.wc; m[id] -= n; if (!m[id] && k === 'wing') delete m[id];
    w.rt[key] = (w.rt[key] || 0) + n; this.whLogAdd(w, who, this.whRtName(key), n, false); return { ok: true };
  },
  whTakeRt(s, w, key, n, who) {
    const R = this.whRites(); if (!(w.rt?.[key] >= n) || n < 1 || !this.whRtOk(key)) return { ok: false, why: 'Not in the warehouse' };
    const v = R.state(s), [k, id] = key.split(/:(.*)/);
    for (let i = 0; i < n; i++) {
      if (k === 'aura') R.give(s, v, { kind: 'aura', id, name: R.auras[id] });
      else if (k === 'skin') R.give(s, v, R.skinPrize(R.skinOf(id)));
      else { s.reinaFashion ??= { owned: 0, equipped: 0 }; const own = s.reinaFashion.wingSkins || [];   // wings: a copy, no Wing Ascension extras (those came with the win)
        if (!own.includes(id)) s.reinaFashion.wingSkins = [...own, id]; else R.wingCopy(s, v, { id }, R.wingTiers, R.dust.wings); }
    }
    w.rt[key] -= n; if (!w.rt[key]) delete w.rt[key]; this.whLogAdd(w, who, this.whRtName(key), n, true); return { ok: true };
  },
  // Wonder Album cards (user: "some things such as cards can be passed too"): unused copies travel; the pink Starlit Muses are paid, so bound.
  whCard(id) { const A = typeof Album !== 'undefined' ? Album : globalThis.Album, c = A && A.card(id); return !!c && !c.set.pink; },
  whPiece(p) { const C = typeof CompUp !== 'undefined' ? CompUp : globalThis.CompUp, int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
    return !!C && !!p && typeof p === 'object' && C.keys.includes(p.k) && int(p.i, 0, 5) && int(p.t, 1, 99) && int(p.q, 0, 2) && int(p.e, 0, C.quals[p.q].cap) && int(p.a ?? 0, 0, 1e6) && int(p.s ?? 0, 0, C.subMax); },
  whClean(w) {
    const o = this.whEmpty(); if (!w || typeof w !== 'object') return o;
    for (const [id, n] of Object.entries(w.it || {})) if (this.exOk(id) && Number.isInteger(n) && n > 0 && n <= 1e7) o.it[id] = n;
    o.g = (Array.isArray(w.g) ? w.g : []).filter(p => this.whPiece(p)).map(({ u, ...p }) => p);
    o.eq = (Array.isArray(w.eq) ? w.eq : []).map(x => x && typeof x === 'object' ? this.whEqStrip(x) : x).filter(p => WonderGear.pieceOk(p));
    if (w.mt) { o.mt = {}; for (const m of WonderGear.materialDefs) if (Number.isInteger(w.mt[m.id]) && w.mt[m.id] > 0) o.mt[m.id] = w.mt[m.id]; }
    for (const [id, n] of Object.entries(w.cd || {})) if (this.whCard(id) && Number.isInteger(n) && n > 0 && n <= 999) o.cd[id] = n;
    for (const [k, n] of Object.entries(w.rt || {})) if (this.whRtOk(k) && Number.isInteger(n) && n > 0 && n <= 99) o.rt[k] = n;
    o.log = (Array.isArray(w.log) ? w.log : []).filter(x => x && typeof x.who === 'string').slice(-this.whLog);
    if (Number.isInteger(w.ad)) o.ad = w.ad; return o;
  },
  whKey(r, s) { const a = r.active, b = +s.pact.p.slice(4); return Math.min(a, b) + '-' + Math.max(a, b); },
  whSlots(w) { return Object.keys(w.it).length + w.g.length + (w.eq || []).length + Object.keys(w.cd || {}).length + Object.keys(w.rt || {}).length; },
  whLogAdd(w, who, what, n, out) { w.log.push({ who: String(who).slice(0, 20), what: String(what).slice(0, 40), n, out: !!out }); if (w.log.length > this.whLog) w.log.splice(0, w.log.length - this.whLog); },
  // An AI friend's daily gift: whGift materials of the swap pool, each worth `whWorth` prisms, seeded by day and friend.
  whAi(s, w, name, now = Date.now()) {
    const d = this.day(now); if (w.ad === d) return w; w.ad = d;
    let h = (d * 40503 + 7) >>> 0; for (const c of s.pact.p) h = Math.imul(h ^ c.charCodeAt(0), 2246822519) >>> 0;
    const rnd = () => { h = (Math.imul(h ^ h >>> 13, 3266489917) + 0x9e3779b9) >>> 0; return h / 4294967296; };
    const pool = this.exPool.filter(id => this.exOk(id));
    for (let i = 0; i < this.whGift && pool.length; i++) { const id = pool[Math.floor(rnd() * pool.length)], n = Math.max(1, Math.round(this.whWorth / this.exCost[id]));
      if (!w.it[id] && this.whSlots(w) >= this.whMax) break; w.it[id] = (w.it[id] || 0) + n; this.whLogAdd(w, name, WonderGear.bagItemById[id]?.name || id, n, false); }
    return w;
  },
  whStoreWhy(s, w, id, n) {
    if (!this.on(s)) return 'Make a friendship first'; if (!this.mayGive(s)) return this.giveWhy(); if (!this.exOk(id)) return 'Bound: paid items stay with the hero who got them';
    if (!Number.isInteger(n) || n < 1) return 'Choose how many'; if (this.exHave(s, id) < n) return 'Not enough in the bag';
    if (!w.it[id] && this.whSlots(w) >= this.whMax) return this.whFull(); return '';
  },
  whStore(s, w, id, n, who) { const why = this.whStoreWhy(s, w, id, n); if (why) return { ok: false, why }; this.exTake(s, id, n); w.it[id] = (w.it[id] || 0) + n; this.whLogAdd(w, who, WonderGear.bagItemById[id]?.name || id, n, false); return { ok: true }; },
  whTake(s, w, id, n, who) { if (!(w.it[id] >= n) || n < 1) return { ok: false, why: 'Not in the warehouse' }; w.it[id] -= n; if (!w.it[id]) delete w.it[id]; WonderGear.bagAdd(s, id, n); this.whLogAdd(w, who, WonderGear.bagItemById[id]?.name || id, n, true); return { ok: true }; },
  whStoreGear(s, w, u, who) {
    if (!this.on(s)) return { ok: false, why: 'Make a friendship first' }; if (!this.mayGive(s)) return { ok: false, why: this.giveWhy() }; if (this.whSlots(w) >= this.whMax) return { ok: false, why: this.whFull() };
    const v = CompUp.state(s), k = v.bag.findIndex(p => p.u === u); if (k < 0) return { ok: false, why: 'Not in the gear bag' };
    const [{ u: _, ...p }] = v.bag.splice(k, 1); w.g.push(p); this.whLogAdd(w, who, CompUp.quals[p.q].name + ' T' + p.t + ' ' + (WonderGear.companionTypes[p.k]?.name || p.k) + ' gear', 1, false); return { ok: true };
  },
  whTakeGear(s, w, i, who) {
    const p = w.g[i], v = CompUp.state(s); if (!p) return { ok: false, why: 'Not in the warehouse' }; if (v.bag.length >= CompUp.bagMax) return { ok: false, why: `The companion gear bag is full (${CompUp.bagMax} pieces). Smelt spare gear first.` };
    w.g.splice(i, 1); v.bag.push({ u: ++v.uid, ...p }); this.whLogAdd(w, who, CompUp.quals[p.q].name + ' T' + p.t + ' ' + (WonderGear.companionTypes[p.k]?.name || p.k) + ' gear', 1, true); return { ok: true };
  },
  whStoreCard(s, w, id, n, who) {
    const A = Album, v = A.ensure(s); if (!this.on(s)) return { ok: false, why: 'Make a friendship first' }; if (!this.mayGive(s)) return { ok: false, why: this.giveWhy() }; if (!this.whCard(id)) return { ok: false, why: 'Bound: this card came with a paid pack' };
    if (!Number.isInteger(n) || n < 1 || (v.c[id] || 0) < n) return { ok: false, why: 'Not enough copies' }; w.cd ||= {}; if (!w.cd[id] && this.whSlots(w) >= this.whMax) return { ok: false, why: this.whFull() };
    v.c[id] -= n; if (!v.c[id]) delete v.c[id]; w.cd[id] = (w.cd[id] || 0) + n; this.whLogAdd(w, who, A.card(id).name + ' card', n, false); return { ok: true };
  },
  whTakeCard(s, w, id, n, who) { if (!(w.cd?.[id] >= n) || n < 1) return { ok: false, why: 'Not in the warehouse' }; w.cd[id] -= n; if (!w.cd[id]) delete w.cd[id]; Album.add(s, id, n); this.whLogAdd(w, who, Album.card(id).name + ' card', n, true); return { ok: true }; },
  whTakeAll(s, w, who) { let n = 0; for (const id of Object.keys(w.it)) { this.whTake(s, w, id, w.it[id], who); n++; } for (const id of Object.keys(w.cd || {})) { this.whTakeCard(s, w, id, w.cd[id], who); n++; } for (const k of Object.keys(w.rt || {})) { this.whTakeRt(s, w, k, w.rt[k], who); n++; } while (w.g.length && this.whTakeGear(s, w, 0, who).ok) n++; while (w.eq?.length && this.whTakeEq(s, w, 0, who).ok) n++; return n; },
  due(s, now = Date.now()) { return this.chestReady(s, now) || this.annDue(s, now) > 0 || this.stageDue(s, now); },
  valid(v) {
    if (v === undefined) return true;
    const i = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    return obj(v) && (v.p === null || (typeof v.p === 'string' && /^(hero[0-2]|[a-z]{1,16})$/.test(v.p))) && Number.isSafeInteger(v.at) && v.at >= 0
      && Array.isArray(v.done) && new Set(v.done).size === v.done.length && v.done.every(x => i(x, 0, this.rites.length - 1)) && (v.p || !v.done.length)
      && Number.isSafeInteger(v.chest) && v.chest >= 0 && i(v.coin, 0, 1e8) && obj(v.own) && Object.entries(v.own).every(([k, n]) => !!this.outfits[k] && i(n, 0, this.outfitMax))
      && i(v.wk, -1e6, 1e7) && obj(v.b) && Object.entries(v.b).every(([k, n]) => { const w = this.wares.find(x => x.id === k); return !!w && i(n, 0, w.limit); })
      && i(v.ann, 0, 1e4) && i(v.n || 0, 0, 1e4) && i(v.e || 0, 0, 1e4) && (v.fest === undefined || (i(v.fest, 1, 1e6) && !!v.p)) && (v.sg === undefined || (i(v.sg, 1, this.fstages.length) && !!v.p))
      && (v.wh === undefined || (obj(v.wh) && (c => JSON.stringify(c.it) === JSON.stringify(v.wh.it || {}) && c.g.length === (v.wh.g || []).length && c.eq.length === (v.wh.eq || []).length && JSON.stringify(c.cd) === JSON.stringify(v.wh.cd || {}) && JSON.stringify(c.rt) === JSON.stringify(v.wh.rt || {}))(this.whClean(v.wh))))
      && (v.du === undefined || (obj(v.du) && i(v.du.d, 0, 1e7) && i(v.du.a, 0, 1) && obj(v.du.c) && Object.entries(v.du.c).every(([k, n]) => this.duoPool.some(x => x[0] === k) && i(n, 0, 1e6)) && Array.isArray(v.du.g) && new Set(v.du.g).size === v.du.g.length && v.du.g.every(x => i(x, 0, 2))))
      && (v.ex === undefined || (obj(v.ex) && i(v.ex.d, 0, 1e7) && i(v.ex.n, 0, this.exDaily) && Array.isArray(v.ex.t) && v.ex.t.every(x => i(x, 0, this.exTrades - 1)) && new Set(v.ex.t).size === v.ex.t.length));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Pact = Pact;

// ---------------------------------------------------------------- PACT_UI
let pcTab = 'pact', pcPick = null, pcRite = 0, pcFrom = '';
function pcFolk() { return typeof WonderGear !== 'undefined' ? WonderGear.socialFolk : []; }
function pcHearts(id) { if (Pact.isHero(id)) return 5; try { return WonderGear.heartsOf(S, id); } catch { return 0; } }
// partners: her own other heroes first, then the AI adventurers (her Two Wings partner first)
// Her other heroes, each with the end of its (or this hero's) test in `until`: test heroes stay independent players until then.
let pcParkedAt = 0, pcParkedV = {};
function pcParked(i) { if (Date.now() - pcParkedAt > 1500) { pcParkedV = {}; pcParkedAt = Date.now(); } if (!(i in pcParkedV)) { try { const s = JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null'); pcParkedV[i] = s ? { test: s.test, p: s.pact?.p || null, du: s.pact?.du || null, sv: Pact.svip(s) } : null; } catch { pcParkedV[i] = null; } } return pcParkedV[i]; }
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
  pcSyncEnd(); if (pcTab === 'swap' && !pcExOpen()) pcTab = 'pact';
  const v = Pact.read(S), on = Pact.on(S), dot = Pact.due(S);
  const top = `<div class="pc-top"><button class="pc-back" data-back aria-label="Back" onclick="pcBack()">‹</button><b class="pc-ribbon">Friendship</b><span class="pc-wal">${uiIcon('pearl')}${fmt(S.pearls || 0)}</span><span class="pc-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span><span class="pc-wal">${pcCoinIco()}${fmt(v.coin || 0)}</span><button class="pc-help" onclick="pcRules()" aria-label="Rules">${denPlain}?</button></div>`;
  const nav = `<div class="pc-nav">${[['pact', 'Friendship', dot], ['duo', 'Together', pcDuoDue()], ['bonus', 'Bonus', Pact.stageDue(S)], ...(pcExOpen() ? [['swap', 'Exchange', pcExDue()]] : []), ['store', 'Store', Pact.annDue(S) > 0]].map(([k, n, d]) => `<button class="${pcTab === k ? 'on' : ''}" onclick="pcTab='${k}';showPact()">${denPlain}${n}${d ? '<i class="pc-dot"></i>' : ''}</button>`).join('')}</div>`;
  const body = pcTab === 'bonus' ? pcBonusView() : pcTab === 'store' ? pcStoreView() : pcTab === 'swap' ? pcExchangeView() : pcTab === 'duo' ? pcDuoView() : pcPactView();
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
function pcDuoClaim(i) { const g = Pact.duoClaim(S, i, Date.now(), pcDuoFriend()); if (!g) return; save(); showPact(); toast('+' + g.coin + ' Friendship Coins' + (g.crystal ? ' · +' + g.crystal + ' Aurora Crystals' : '') + (g.mirShard ? ' · +' + g.mirShard + ' Mirage Shards' : '')); }
function pcSideLine() { const p = Pact.side(S); return p ? `Side by side with ${esc(pcName(pcMate(S.pact.p)))}: +${p}% gold and EXP` : ''; }
function pcLeft(ms) { ms = Math.max(0, ms); const h = Math.floor(ms / 36e5), d = Math.floor(h / 24); return d ? d + 'd ' + (h % 24) + 'h' : h + 'h ' + Math.floor(ms % 36e5 / 6e4) + 'm'; }
function pcBonusView() {
  const lv = Pact.lockLv(S), done = Pact.stagesDone(S), on = Pact.on(S), max = typeof Vow !== 'undefined' ? Vow.lockMax : 100;
  const rows = Pact.stages.map((n, i) => { const k = i + 1, p = Pact.stagePct(k), got = done >= k;
    return `<div class="pc-stg ${got ? 'got' : ''}"><b>Aether Globe of ${n}<small>Lv. ${k * 10}</small></b><span>ATK Bonus ${p}%</span><span>HP Bonus ${p}%</span><span>ARP Bonus ${p}%</span><span>DEF Bonus ${p}%</span>${got ? '<i>✓</i>' : ''}</div>`; }).join('');
  const own = Object.keys(Pact.outfits).filter(id => Pact.owns(S, id));
  const fk = Pact.fStage(S), sg = S.pact?.sg || 1;
  const fst = Pact.fstages.map((x, i) => { const k = i + 1, why = Pact.stageWhy(S, k), got = on && sg >= k, here = on && fk >= k;
    return `<div class="pc-fst ${here ? 'here' : ''}"><b>${k}. ${x.name}</b><span>${k === 1 ? 'Make a friendship' : `Aether Globe ${x.lock} · ${x.days} days together`}</span><span class="pc-tog">Together: All Stats +${x.all}%</span>
      ${x.outfit ? pcTile(x.outfit) : ''}${k > 1 ? (got ? '<i>✓</i>' : `<button class="pc-gold" ${why ? 'disabled' : ''} onclick="pcStage(${k})">${denPlain}Claim</button>`) : ''}</div>`; }).join('');
  return `<div class="pc-panel pc-bonus"><p class="pc-head">Friendship stage <b class="${on ? 'ok' : 'off'}">${on ? Pact.fstages[fk - 1].name : 'No friendship'}</b></p>${pcFamilyCard()}
    <p class="pc-note">Stages grow with the Aether Globe and your days together. Each one raises the Together bonus while the friendship holds, stages 3 and 4 bring a new outfit.</p>
    <div class="pc-fsts">${fst}</div>
    <p class="pc-head">Aether Globe <b>${lv}/${max}</b> · Friendship Bonus <b class="${on ? 'ok' : 'off'}">${on ? 'Active' : 'Not active'}</b></p>
    <p class="pc-note">Every 10 Aether Globe levels finish a stage. Finished stages add their bonus while the friendship holds. Aether Globe grows with Two Wings gifts and the rites.</p>
    <div class="pc-stgs">${rows}</div>
    ${own.length ? `<p class="pc-head">Friendship outfits</p><div class="pc-outs">${own.map(id => { const st = Pact.outfitStats(id, Pact.copies(S, id)); return `<button onclick="pcOutfitCard('${id}')">${denPlain}${pcTile(id)}<span><b>${Pact.outfits[id].name} <small>T${Pact.copies(S, id)}</small></b><small>ATK +${st.attack} · HP +${fmt(st.health)} · DEF +${st.defense}</small></span></button>`; }).join('')}</div>` : ''}
    <div class="pc-acts"><button class="pc-gold" onclick="go('vow')">${denPlain}Raise the Aether Globe</button></div></div>`;
}
// Friendship Exchange (rules: Pact.send / offers / trade)
let pcExSel = null, pcExN = 1;
function pcExName(id) { return WonderGear.bagItemById[id]?.name || id; }
function pcExPost() { if (typeof heroRoster !== 'function') return []; const r = heroRoster(); return Pact.post(r, r.active); }
function pcGifts() { if (typeof heroRoster !== 'function') return []; const r = heroRoster(); return Pact.gifts(r, r.active); }
function pcExDue() { return pcExPost().length > 0 || pcGifts().length > 0 || (Pact.on(S) && !Pact.isHero(S.pact.p) && Pact.offers(S).some((o, i) => !Pact.tradeWhy(S, i))); }
// The tab is there for swaps with an AI friend, when both heroes may share, and while something waits in it; no locks, no notices
function pcExOpen() { return (Pact.on(S) && (!Pact.isHero(S.pact.p) || pcShare())) || (Pact.mayGive(S) && pcGiveList().length > 0) || pcExPost().length > 0 || pcGifts().length > 0; }
function pcShare() { return Pact.mayGive(S) && Pact.isHero(S.pact?.p) && pcMayTake(+S.pact.p.slice(4)); }
// her other hero may share too (`giveSvip` on both sides)
function pcMayTake(i) { return (pcParked(i)?.sv || 0) >= Pact.giveSvip; }
function pcExchangeView() {
  const on = Pact.on(S), v = Pact.read(S), hero = on && Pact.isHero(v.p), m = on ? pcMate(v.p) : null, ex = Pact.exRead(S), post = pcExPost();
  if (typeof bagArtVars === 'function') bagArtVars();
  const inbox = pcGiftView() + (post.length ? `<div class="pc-exin"><p class="pc-head">Parcels for you</p><div class="pc-exrow">${post.map(x => `<span class="pc-extile">${bagIcon(x.id)}<b>${fmt(x.n)}</b><small>from ${esc(x.from)}</small></span>`).join('')}</div><div class="pc-acts"><button class="pc-gold" onclick="pcExCollect()">${denPlain}Collect all</button></div></div>` : '');
  if (!on) return `<div class="pc-panel pc-swap">${inbox}<p class="pc-head">Exchange</p><p class="pc-note">Friends share a warehouse. Make a friendship first.</p>${pcGiveCard()}</div>`;
  if (hero) return `<div class="pc-panel pc-swap">${inbox}${pcShare() ? pcWhView() : ''}${pcGiveCard()}</div>`;
  const offers = Pact.offers(S).map((o, i) => { const why = Pact.tradeWhy(S, i), done = ex.t.includes(i);
    return `<div class="pc-exoff ${done ? 'done' : ''}"><span class="pc-extile">${bagIcon(o.want)}<b>${o.n}</b><small>${esc(pcExName(o.want))}</small></span><i>⇄</i><span class="pc-extile">${bagIcon(o.give)}<b>${o.m}</b><small>${esc(pcExName(o.give))}</small></span>
      ${done ? '<em>Done ✓</em>' : `<button class="pc-gold" ${why ? 'disabled' : ''} onclick="pcExTrade(${i})">${denPlain}Swap</button>`}<small class="pc-exhave">You have ${fmt(Pact.exHave(S, o.want))}</small></div>`; }).join('');
  return `<div class="pc-panel pc-swap">${inbox}${pcWhView()}<p class="pc-head">${esc(pcName(m))} offers swaps <small>new ones at 00:00 UTC</small></p>
    <p class="pc-note">${esc(pcName(m))} needs something you have and gives what you may need. Give the left one, get the right one.</p><div class="pc-exoffs">${offers}</div>${pcGiveCard()}</div>`;
}
function pcExPick(id) {
  pcExSel = id; pcExN = 1; const max = Pact.exHave(S, id), m = pcMate(S.pact.p);
  const body = () => `<div class="pc-pop pc-exsend"><h3>Send to ${esc(pcName(m))}</h3><div class="pc-exbig">${bagIcon(id)}<span><b>${esc(pcExName(id))}</b><small>In the bag: ${fmt(max)}</small></span></div>
    <div class="pc-step"><button onclick="pcExStep(-10)">${denPlain}−10</button><button onclick="pcExStep(-1)">${denPlain}−</button><b id="pcExN">${pcExN}</b><button onclick="pcExStep(1)">${denPlain}+</button><button onclick="pcExStep(10)">${denPlain}+10</button><button onclick="pcExStep(1e9)">${denPlain}Max</button></div>
    <div class="pc-acts"><button class="pc-gold" onclick="pcExSend()">${denPlain}Send</button></div></div>`;
  popup(body()); $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcExStep(d) { const max = Pact.exHave(S, pcExSel); pcExN = Math.max(1, Math.min(max, pcExN + d)); const b = $('#pcExN'); if (b) b.textContent = pcExN; }
function pcExSend() {
  const r = Pact.send(S, pcExSel, pcExN); if (!r.ok) return toast(r.why);
  const ro = heroRoster(), me = S.name === 'REINA' ? 'Reina' : S.name; Pact.postAdd(ro, r.to, { id: r.id, n: r.n, from: me, at: Date.now() }); heroRosterSave(ro);
  save(); $('#modal')?.close?.(); pcExSel = null; showPact();
}
function pcExCollect() { const ro = heroRoster(), got = Pact.postTake(S, ro, ro.active); heroRosterSave(ro); save(); showPact(); }
function pcExTrade(i) { const r = Pact.trade(S, i); if (!r.ok) return toast(r.why); save(); showPact(); }
// Friendship Warehouse (rules: Pact.wh*)
let pcWhTab = 'it', pcWhPopTab = 'it', pcWhN = 1;
function pcMe() { return S.name === 'REINA' ? 'Reina' : S.name; }
function pcWh() {   // {w, save()} of the running friendship's warehouse
  const v = S.pact;
  if (Pact.isHero(v.p)) { const ro = heroRoster(), k = Pact.whKey(ro, S), w = Pact.whClean(ro.wh?.[k]); return { w, save: () => { const r2 = heroRoster(); r2.wh = { ...(r2.wh || {}), [k]: w }; heroRosterSave(r2); } }; }
  const w = Pact.whAi(S, Pact.whClean(v.wh), pcName(pcMate(v.p))); v.wh = w; return { w, save: () => { S.pact.wh = w; save(); } };
}
// rarity frame and an SSR / UR / MR badge on look copies (as the reference's warehouse shows its SSR mount shards)
function pcWhItem(id, n) { const it = WonderGear.bagItemById[id] || {}, tag = (/·\s*(SR|SSR|UR|MR|SP)\b/.exec(it.kind || '') || [])[1];
  return `<span class="pc-whi" style="--rq:${typeof bagHue === 'function' ? bagHue(it.rarity) : '#c9b'}">${bagIcon(id)}${tag ? `<i class="pc-whr r-${tag}">${tag}</i>` : ''}<b>${fmt(n)}</b></span>`; }
function pcWhRtTile(k, n) { const [kind, id] = k.split(/:(.*)/), src = kind === 'aura' ? artPath('comp-rites-aura-' + id) : kind === 'wing' ? artPath(id) : '';
  return `<span class="pc-whi pc-whrt"><span class="pc-whart">${kind === 'skin' && typeof riteSkinArt === 'function' ? riteSkinArt(id, '') : `<img src="${src}" alt="">`}</span><i class="pc-whr r-${kind === 'aura' ? 'MR' : 'UR'}">${kind === 'aura' ? 'Aura' : kind === 'wing' ? 'Wings' : 'UR'}</i><b>${fmt(n)}</b></span>`; }
function pcWhRtPop(k, max, title, btn, go, note) {
  pcWhN = max; popup(`<div class="pc-pop pc-exsend"><h3>${title}</h3><div class="pc-exbig">${pcWhRtTile(k, max).replace('pc-whi', 'pc-whi big')}<span><b>${esc(Pact.whRtName(k))}</b><small>${note}</small></span></div>
    <div class="pc-step"><button onclick="pcWhStep(-1,${max})">${denPlain}−</button><b id="pcWhN">${fmt(max)}</b><button onclick="pcWhStep(1,${max})">${denPlain}+</button><button onclick="pcWhStep(1e9,${max})">${denPlain}Max</button></div>
    <div class="pc-acts"><button class="pc-gold" onclick="${go}">${denPlain}${btn}</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcWhRtTip(k) { const { w } = pcWh(); pcWhRtPop(k, w.rt?.[k] || 0, 'Take from the warehouse', 'Withdraw', `pcWhRtTake('${k}')`, 'Each copy counts like one won in Star Rites (a star toward the next).'); }
function pcWhRtTake(k) { const h = pcWh(), r = Pact.whTakeRt(S, h.w, k, pcWhN, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); $('#modal')?.close?.(); showPact(); }
function pcWhRtPut(k) { pcWhRtPop(k, Pact.whRtSpare(S, k), 'Store in the warehouse', 'Store', `pcWhRtGo('${k}')`, 'Spare copies; your first copy stays active. Giving copies lowers your stars.'); }
function pcWhRtGo(k) { const h = pcWh(), r = Pact.whStoreRt(S, h.w, k, pcWhN, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); showPact(); pcWhPopTab = 'rt'; pcWhStorePop(); }
function pcWhCardTile(id, n) { const c = Album.card(id); return `<span class="pc-whi pc-whcard r${c.rar}"><img src="${artPath(c.art)}" alt="" loading="lazy"><b>${fmt(n)}</b></span>`; }
function pcWhCardTip(id) { const { w } = pcWh(), n = w.cd?.[id] || 0; pcWhN = n; pcWhCardPop(id, n, 'Take from the warehouse', 'Withdraw', `pcWhCardTake('${id}')`); }
function pcWhCardPop(id, max, title, btn, go) {
  const c = Album.card(id); popup(`<div class="pc-pop pc-exsend"><h3>${title}</h3><div class="pc-exbig">${pcWhCardTile(id, max).replace('pc-whi', 'pc-whi big')}<span><b>${esc(c.name)} card</b><small>${esc(c.set.name)} · ${btn === 'Store' ? 'spare copies' : 'in the warehouse'}: ${fmt(max)}</small></span></div>
    <div class="pc-step"><button onclick="pcWhStep(-1,${max})">${denPlain}−</button><b id="pcWhN">${fmt(max)}</b><button onclick="pcWhStep(1,${max})">${denPlain}+</button><button onclick="pcWhStep(1e9,${max})">${denPlain}Max</button></div>
    <div class="pc-acts"><button class="pc-gold" onclick="${go}">${denPlain}${btn}</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcWhCardTake(id) { const h = pcWh(), r = Pact.whTakeCard(S, h.w, id, pcWhN, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); $('#modal')?.close?.(); showPact(); }
function pcWhCardPut(id) { pcWhN = Album.copies(S, id); pcWhCardPop(id, pcWhN, 'Store in the warehouse', 'Store', `pcWhCardGo('${id}')`); }
function pcWhCardGo(id) { const h = pcWh(), r = Pact.whStoreCard(S, h.w, id, pcWhN, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); showPact(); pcWhPopTab = 'cd'; pcWhStorePop(); }
// bound items are shown (greyed, with a lock) instead of hidden, so it is clear why they cannot go in
function pcWhBound() { const b = S.bag || {}; return Object.keys(b).filter(id => b[id] > 0 && WonderGear.bagItemById[id] && Pact.exBlock.test(id)); }
function pcWhBoundTip(id) { popup(`<div class="pc-pop pc-exsend"><h3>Bound item</h3><div class="pc-exbig">${bagIcon(id)}<span><b>${esc(pcExName(id))}</b><small>Bound to this hero</small></span></div><p class="pc-note">Paid showpieces and items from paid packs stay with the hero who got them; they cannot go into the warehouse.</p></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop'); }
function pcWhCell(html, on) { return `<button class="pc-whc" onclick="${on}">${denPlain}${html}</button>`; }
function pcWhView() {
  const { w } = pcWh(), m = pcMate(S.pact.p), it = Object.entries(w.it), used = Pact.whSlots(w);
  if (typeof bagArtVars === 'function') bagArtVars();
  const cd = Object.entries(w.cd || {}), rt = Object.entries(w.rt || {}), cells = pcWhTab === 'rt' ? rt.map(([k, n]) => pcWhCell(pcWhRtTile(k, n), `pcWhRtTip('${k}')`)) : pcWhTab === 'it' ? it.map(([id, n]) => pcWhCell(pcWhItem(id, n), `pcWhTip('${id}')`)) : pcWhTab === 'cd' ? cd.map(([id, n]) => pcWhCell(pcWhCardTile(id, n), `pcWhCardTip('${id}')`)) : pcWhTab === 'eq' ? w.eq.map((p, i) => pcWhEqTile(p, `pcWhEqTip(${i})`)) : w.g.map((p, i) => pcWhCell(cuTile(p), `pcWhGear(${i})`));
  const empty = Math.max(0, (cells.length < 10 ? 10 : Math.ceil(cells.length / 5) * 5) - cells.length);
  const last = w.log.slice(-3).reverse().map(x => `<li><b>${esc(x.who)}</b> ${x.out ? 'took' : 'put in'} ${x.n > 1 ? fmt(x.n) + ' × ' : ''}${esc(x.what)}</li>`).join('');
  return `<div class="pc-wh"><p class="pc-head">Friendship Warehouse <b>${used}/${Pact.whMax}</b></p>
    <p class="pc-note">Shared with ${esc(pcName(m) || 'your partner')}: ${Pact.mayGive(S) ? 'put in what you do not need, take what you do' : 'what your friend puts in is yours to take'}.</p>${pcWhOtherLine()}
    <div class="pc-whtabs">${[['it', 'General Items', it.length], ['eq', 'Equipment', w.eq.length], ['g', 'Companion Gear', w.g.length], ['cd', 'Cards', cd.length], ['rt', 'Star Rites', rt.length]].map(([k, n, c]) => `<button class="${pcWhTab === k ? 'on' : ''}" onclick="pcWhTab='${k}';showPact()">${denPlain}${n} <small>${c}</small></button>`).join('')}</div>
    <div class="pc-whgrid">${cells.join('')}${'<span class="pc-whc nil"></span>'.repeat(empty)}</div>
    ${last ? `<ul class="pc-whlog">${last}</ul>` : ''}
    <div class="pc-acts"><button class="pc-lilac" ${used ? '' : 'disabled'} onclick="pcWhAll()">${denPlain}Quick Withdraw</button>${Pact.mayGive(S) ? `<button class="pc-gold" onclick="pcWhStorePop()">${denPlain}Store Items</button>` : ''}</div></div>`;
}
function pcWhStep(d, max) { pcWhN = Math.max(1, Math.min(max, pcWhN + d)); const b = $('#pcWhN'); if (b) b.textContent = fmt(pcWhN); }
function pcWhAmount(id, max, title, btn, go) {
  pcWhN = max; popup(`<div class="pc-pop pc-exsend"><h3>${title}</h3><div class="pc-exbig">${bagIcon(id)}<span><b>${esc(pcExName(id))}</b><small>${btn === 'Store' ? 'In the bag' : 'In the warehouse'}: ${fmt(max)}</small></span></div>
    <div class="pc-step"><button onclick="pcWhStep(-10,${max})">${denPlain}−10</button><button onclick="pcWhStep(-1,${max})">${denPlain}−</button><b id="pcWhN">${fmt(pcWhN)}</b><button onclick="pcWhStep(1,${max})">${denPlain}+</button><button onclick="pcWhStep(10,${max})">${denPlain}+10</button><button onclick="pcWhStep(1e9,${max})">${denPlain}Max</button></div>
    <div class="pc-acts"><button class="pc-gold" onclick="${go}">${denPlain}${btn}</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcWhTip(id) { const { w } = pcWh(); pcWhAmount(id, w.it[id] || 0, 'Take from the warehouse', 'Withdraw', `pcWhTake('${id}')`); }
function pcWhTake(id) { const h = pcWh(), r = Pact.whTake(S, h.w, id, pcWhN, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); $('#modal')?.close?.(); showPact(); }
function pcWhGear(i) {
  const h = pcWh(), p = h.w.g[i]; if (!p) return;
  popup(`<div class="pc-pop pc-exsend"><h3>Companion gear</h3><div class="pc-exbig">${cuTile(p)}<span><b>${CompUp.quals[p.q].name} T${p.t} ${esc(WonderGear.companionTypes[p.k]?.name || p.k)} gear</b><small>${p.e ? 'Enhanced +' + p.e : 'Not enhanced'}</small></span></div>
    <div class="pc-acts"><button class="pc-gold" onclick="pcWhGearTake(${i})">${denPlain}Withdraw</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcWhGearTake(i) { const h = pcWh(), r = Pact.whTakeGear(S, h.w, i, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); $('#modal')?.close?.(); showPact(); }
function pcWhAll() { const h = pcWh(); Pact.whTakeAll(S, h.w, pcMe()); h.save(); save(); showPact(); pcWaitPop(h.w); }
// what could not be taken, and why
function pcWaitPop(w) { if (!w.eq.length && !w.g.length) return; popup(`<div class="pc-pop"><h3>Some gear still waits</h3>${w.eq.length ? `<p class="pc-note"><b>${w.eq.length} equipment</b>: yours is full (${Pact.gearMax} pieces).</p>` : ''}${w.g.length ? `<p class="pc-note"><b>${w.g.length} companion gear</b>: that bag is full (${CompUp.bagMax} pieces).</p>` : ''}
    <p class="pc-note">Nothing is lost. Make room, then take the rest.</p><div class="pc-acts">${w.eq.length ? `<button class="pc-gold" onclick="$('#modal').close();go('cityDevour')">${denPlain}Feed spare gear</button>` : `<button class="pc-gold" onclick="$('#modal').close();go('cityCompanion')">${denPlain}Smelt spare gear</button>`}</div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop'); }
// an equipment tile: picture in a frame of its quality, tier bottom right, enhancement top left
function pcWhEqTile(p, on) { const G = WonderGear, c = G.catalog[p.template]; return `<button class="pc-whc pc-wheq" ${on ? `onclick="${on}"` : 'disabled'} aria-label="${esc(Pact.whEqName(p))}">${denPlain}<span class="pc-whi" style="--rq:${G.gearRanks[G.gearRank(p)].color}">${gearArt(c)}${p.enhance ? `<i class="pc-whe">+${p.enhance}</i>` : ''}<b>T${c.tier}</b></span></button>`; }
function pcWhEqPop(p, title, btn, go) { popup(`<div class="pc-pop pc-exsend"><h3>${title}</h3><div class="pc-exbig">${pcWhEqTile(p, '')}<span><b>${esc(Pact.whEqName(p))}</b><small>${p.enhance ? 'Enhanced +' + p.enhance : 'Not enhanced'}${p.sk?.some(Boolean) ? ' · with its gems' : ''}</small></span></div><div class="pc-acts"><button class="pc-gold" onclick="${go}">${denPlain}${btn}</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop'); }
function pcWhEqTip(i) { const { w } = pcWh(); if (w.eq[i]) pcWhEqPop(w.eq[i], 'Take from the warehouse', 'Withdraw', `pcWhEqTake(${i})`); }
function pcWhEqTake(i) { const h = pcWh(), r = Pact.whTakeEq(S, h.w, i, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); $('#modal')?.close?.(); showPact(); }
function pcWhEqPut(u) { const x = Pact.whEqSpare(S).find(e => e.uid === u); if (x) pcWhEqPop(Pact.whEqStrip(x), 'Store in the warehouse', 'Store', `pcWhEqGo(${u})`); }
function pcWhEqGo(u) { const h = pcWh(), r = Pact.whStoreEq(S, h.w, u, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); showPact(); pcWhStorePop(); }
// her other hero opens this warehouse only with a friendship of its own
function pcWhOtherLine() { if (!Pact.isHero(S.pact.p)) return ''; const o = pcParked(+S.pact.p.slice(4)), me = 'hero' + heroRoster().active, m = pcName(pcMate(S.pact.p)); return !o || o.p === me ? '' : `<p class="pc-shut">${uiIcon('lock')}<span><b>${esc(m)} cannot open it yet</b>Play as ${esc(m)} and make friends with ${esc(pcMe())} there too.</span></p>`; }
// ---- Give everything (rules: Pact.gift*)
let pcGiveTo = null, pcGiveWorn = false;
const pcGiveRows = w => { const c = Pact.giftCount(w); return [[`<img src="${artPath('hud-bag')}" alt="">`, 'Items', c.it ? `${fmt(c.it)} kinds · ${fmt(c.itN)} in all` : ''], [uiIcon('enhance'), 'Forge materials', c.mt ? c.mt + ' kinds' : ''], [uiIcon('equipment'), 'Equipment', c.eq ? fmt(c.eq) : ''], [uiIcon('craft'), 'Companion gear', c.g ? fmt(c.g) : ''], [uiIcon('quests'), 'Card copies', c.cd ? fmt(c.cd) : ''], [uiIcon('star'), 'Star Rites copies', c.rt ? fmt(c.rt) : '']].filter(r => r[2]).map(r => `<li>${r[0]}<span>${r[1]}</span><b>${r[2]}</b></li>`).join(''); };
// who can receive: Friendship must be open for that hero, or the parcel could not be collected
function pcGiveLv() { return globalThis.WOW_NO_GATE || typeof Unlocks === 'undefined' ? 0 : Unlocks.get('pact')?.lv || 0; }
function pcGiveList() { return pcHeroes().filter(h => h.hero.lv >= pcGiveLv() && pcMayTake(h.slot)); }
function pcGiveLow() { return pcHeroes().filter(h => h.hero.lv < pcGiveLv()).map(h => `<p class="pc-shut">${uiIcon('lock')}<span><b>${esc(pcName(h))}: from Lv. ${pcGiveLv()}</b>Now Lv. ${h.hero.lv}. Friendship opens there first.</span></p>`).join(''); }
function pcGiveSent() { const r = heroRoster(), out = []; for (let i = 0; i < Heroes.max; i++) for (const g of Pact.gifts(r, i)) if (g.slot === r.active) out.push({ ...g, to: i, name: r.slots[i]?.name || 'your hero' }); return out; }
function pcGiveCard() {
  const all = pcHeroAll(); if (!all.length || !Pact.mayGive(S) || (!pcGiveList().length && !pcGiveSent().length)) return ''; const open = pcGiveList(), sent = pcGiveSent();
  return `<div class="pc-give"><p class="pc-head">Give everything</p>${sent.map(g => `<p class="pc-note"><b>On its way to ${esc(g.name)}</b>: ${fmt(Pact.giftCount(g.w).all)} kinds of things. It waits there until collected.</p><div class="pc-acts"><button class="pc-lilac" onclick="pcGiveBack(${g.to},${g.at})">${denPlain}Take it back</button><button class="pc-gold" onclick="pcPlayAs(${g.to})">${denPlain}Play as ${esc(g.name)}</button></div>`).join('')}
    ${open.length ? `<p class="pc-note">Stop playing ${esc(pcMe())}? Send the whole bag to another hero of yours in one go. No waiting.</p><div class="pc-acts"><button class="pc-gold" onclick="pcGivePop()">${denPlain}Give everything</button></div>` : ''}${pcGiveLow()}${pcShutLine()}</div>`;
}
function pcGivePop(to, worn) {
  if (!Pact.mayGive(S)) return toast(Pact.giveWhy());
  const list = pcGiveList(); if (!list.length) return; if (to !== undefined) pcGiveTo = to; if (worn !== undefined) pcGiveWorn = worn; if (!list.some(h => h.slot === pcGiveTo)) pcGiveTo = list[0].slot;
  const h = list.find(x => x.slot === pcGiveTo), w = Pact.giftPack(JSON.parse(JSON.stringify(S)), pcGiveWorn), n = Pact.giftCount(w).all;
  popup(`<div class="pc-pop pc-givepop"><h3>Give everything to ${esc(pcName(h))}</h3>${list.length > 1 ? `<div class="pc-givewho">${list.map(x => `<button class="${x.slot === pcGiveTo ? 'on' : ''}" onclick="pcGivePop(${x.slot})">${denPlain}${pcFace(x)}<b>${esc(pcName(x))}</b></button>`).join('')}</div>` : ''}
    ${n ? `<ul class="pc-givelist">${pcGiveRows(w)}</ul>` : '<p class="pc-note">There is nothing to give: the bag is empty.</p>'}
    <label class="pc-giveworn"><input type="checkbox" ${pcGiveWorn ? 'checked' : ''} onchange="pcGivePop(undefined,this.checked)"><span>Also the gear ${esc(pcMe())} is wearing</span></label>
    <p class="pc-note"><b>Stays with ${esc(pcMe())}:</b> gold, pearls, prisms, pets, outfits, levels and ${wico('lock')} bound items.</p>
    <div class="pc-acts"><button class="pc-lilac" onclick="$('#modal').close()">${denPlain}Not now</button><button class="pc-gold" ${n ? '' : 'disabled'} onclick="pcGiveAsk()">${denPlain}Next</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop');
}
function pcGiveAsk() { const h = pcGiveList().find(x => x.slot === pcGiveTo); if (!h) return;
  popup(`<div class="pc-pop"><h3>Are you sure?</h3><p class="pc-note">${esc(pcMe())} will have an empty bag${pcGiveWorn ? ' and only plain gear on' : ''}. You can take it back until ${esc(pcName(h))} collects it.</p><div class="pc-acts"><button class="pc-lilac" onclick="pcGivePop()">${denPlain}Back</button><button class="pc-gold" onclick="pcGiveGo()">${denPlain}Yes, give all</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'pc-mpop'); }
// The parcel is written first and read back; only then the giver's save changes, so a full device storage can never swallow it.
function pcGiftWrite(f) { const r = heroRoster(); f(r); heroRosterSave(r); try { return JSON.stringify(JSON.parse(localStorage.getItem(Heroes.rosterKey)).gift || {}) === JSON.stringify(r.gift || {}); } catch { return false; } }
function pcGiveGo() {
  if (!Pact.mayGive(S)) return toast(Pact.giveWhy());
  const h = pcGiveList().find(x => x.slot === pcGiveTo); if (!h) return; const s = JSON.parse(JSON.stringify(S)), w = Pact.giftPack(s, pcGiveWorn), at = Date.now(); if (!Pact.giftCount(w).all) return;
  if (!valid(s)) return toast('Something in the bag cannot travel. Nothing was given.');
  const ok = pcGiftWrite(r => { r.gift ||= {}; (r.gift[h.slot] ||= []).push({ from: pcMe(), slot: r.active, at, w }); });
  if (!ok) { pcGiftWrite(r => { if (r.gift?.[h.slot]) r.gift[h.slot] = r.gift[h.slot].filter(g => g.at !== at); }); return toast('This device has no storage left. Nothing was given.'); }
  S = s; pcGiveWorn = false; save(); if (typeof wallet === 'function') wallet(); $('#modal')?.close?.(); showPact();
  resultShow({ win: true, title: 'All given!', kicker: pcMe() + ' → ' + pcName(h), body: `<ul class="pc-givelist">${pcGiveRows(w)}</ul><p class="pc-note">It waits for ${esc(pcName(h))} in Friendship, Exchange.</p>`, buttons: [['Stay here', 'violet', ''], ['Play as ' + pcName(h), 'gold', `pcPlayAs(${h.slot})`]] });
}
async function pcPlayAs(i) { if (await heroSwitch(i)) { pcPick = null; pactOpen('swap', 'home'); } }
function pcGiftView() { const g = pcGifts(); return g.map(x => `<div class="pc-exin"><p class="pc-head">From ${esc(x.from)}: everything</p><ul class="pc-givelist">${pcGiveRows(x.w)}</ul><div class="pc-acts"><button class="pc-gold" onclick="pcGiftCollect(${x.at})">${denPlain}Collect all</button></div></div>`).join(''); }
// takes a parcel out of `slot`'s post into the playing hero; what does not fit stays there
function pcGiftOut(slot, at) {
  const g = Pact.gifts(heroRoster(), slot).find(x => x.at === at); if (!g) return null; const s = JSON.parse(JSON.stringify(S)), all = JSON.parse(JSON.stringify(g.w)), left = Pact.giftTake(s, g.w); if (!valid(s)) { toast('This parcel could not be opened. It is still safe here.'); return null; }
  if (!pcGiftWrite(r => { r.gift[slot] = left ? r.gift[slot].map(x => x.at === at ? { ...x, w: g.w } : x) : r.gift[slot].filter(x => x.at !== at); if (!r.gift[slot].length) delete r.gift[slot]; })) { toast('This device has no storage left. The parcel stays safe.'); return null; }
  S = s; save(); if (typeof wallet === 'function') wallet(); showPact(); return { from: g.from, all, w: g.w, left };
}
function pcGiftCollect(at) { const o = pcGiftOut(heroRoster().active, at); if (!o) return; if (o.left) return pcWaitPop(o.w); resultShow({ win: true, title: 'All yours!', kicker: 'From ' + o.from, body: `<ul class="pc-givelist">${pcGiveRows(o.all)}</ul>`, buttons: [['Open the bag', 'gold', "go('cityBag')"]] }); }
function pcGiveBack(slot, at) { const o = pcGiftOut(slot, at); if (o?.left) pcWaitPop(o.w); }
function pcWhStorePop() {
  if (!Pact.mayGive(S)) return toast(Pact.giveWhy());
  const rts = Pact.whRtList(S), G = WonderGear, eqs = Pact.whEqSpare(S).sort((a, b) => G.catalog[b.template].tier - G.catalog[a.template].tier || G.gearRank(b) - G.gearRank(a));
  const cards = typeof Album !== 'undefined' ? Object.entries(Album.data(S).c || {}).filter(([id, n]) => n > 0 && Pact.whCard(id)) : [];
  const items = Pact.exItems(S).sort((a, b) => (/·\s*(SSR|UR|MR|SP)\b/.test(WonderGear.bagItemById[b]?.kind || '') ? 1 : 0) - (/·\s*(SSR|UR|MR|SP)\b/.test(WonderGear.bagItemById[a]?.kind || '') ? 1 : 0)), gear = typeof CompUp !== 'undefined' ? CompUp.state(S).bag : [];
  if (typeof bagArtVars === 'function') bagArtVars();
  const grid = pcWhPopTab === 'it' ? (items.length ? items.map(id => `<button class="pc-whc" onclick="pcWhPut('${id}')">${denPlain}${pcWhItem(id, Pact.exHave(S, id))}</button>`).join('') : '<p class="pc-note">Nothing in the bag that can be stored.</p>')
    : pcWhPopTab === 'rt' ? (rts.length ? rts.map(k => `<button class="pc-whc" onclick="pcWhRtPut('${k}')">${denPlain}${pcWhRtTile(k, Pact.whRtSpare(S, k))}</button>`).join('') : '<p class="pc-note">No spare copies yet. A second copy of a rite aura, UR skin or Moonwell wings can go in; the first stays active with you. Grand prizes and the golden wings are bound.</p>')
    : pcWhPopTab === 'cd' ? (cards.length ? cards.map(([id, n]) => `<button class="pc-whc" onclick="pcWhCardPut('${id}')">${denPlain}${pcWhCardTile(id, n)}</button>`).join('') : '<p class="pc-note">No spare card copies. Copies you have not used to ascend a card can go in.</p>')
    : pcWhPopTab === 'eq' ? (eqs.length ? eqs.map(p => pcWhEqTile(p, `pcWhEqPut(${p.uid})`)).join('') : '<p class="pc-note">No spare equipment. The pieces you wear stay with you.</p>')
    : (gear.length ? gear.map(p => `<button class="pc-whc" onclick="pcWhPutGear(${p.u})">${denPlain}${cuTile(p)}</button>`).join('') : '<p class="pc-note">No spare companion gear in the bag.</p>');
  const bound = pcWhPopTab === 'it' ? pcWhBound().map(id => `<button class="pc-whc bound" onclick="pcWhBoundTip('${id}')">${denPlain}${pcWhItem(id, WonderGear.bagCount(S, id))}<i class="pc-whlock">${wico('lock')}</i></button>`).join('') : '';
  popup(`<div class="pc-pop pc-whpop"><h3>Store items</h3><div class="pc-whtabs">${[['it', 'General Items'], ['eq', 'Equipment'], ['g', 'Companion Gear'], ['cd', 'Cards'], ['rt', 'Star Rites']].map(([k, n]) => `<button class="${pcWhPopTab === k ? 'on' : ''}" onclick="pcWhPopTab='${k}';pcWhStorePop()">${denPlain}${n}</button>`).join('')}</div><div class="pc-whgrid">${grid}${bound}</div>
    <p class="pc-note">Tap an item to put it in the warehouse. ${wico('lock')} Bound items stay with you.</p></div>`);
  $('#modal')?.classList?.add('bw-pop', 'pc-mpop', 'pc-whm');
}
function pcWhPut(id) { pcWhAmount(id, Pact.exHave(S, id), 'Store in the warehouse', 'Store', `pcWhPutGo('${id}')`); }
function pcWhPutGo(id) { const h = pcWh(), r = Pact.whStore(S, h.w, id, pcWhN, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); showPact(); pcWhStorePop(); }
function pcWhPutGear(u) { const h = pcWh(), r = Pact.whStoreGear(S, h.w, u, pcMe()); if (!r.ok) return toast(r.why); h.save(); save(); showPact(); pcWhStorePop(); }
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
    [howPic('hud-pet'), 'Together', 'Daily tasks for two, Twin Mirage, more gold and EXP.']],
    `Your own hero as friend: +${Pact.familyPct}% per hero, double coins. Outfits stay after a friendship ends. ${Pact.giveWhy()}.`);
}
function pcSteps() {
  const st = [['Meet', 'Make friends and share hearts, or pick one of your own heroes.'], ['Choose a rite', 'Lantern Rite for Moon Pearls, Starlight or Moonlit Grand Rite for prisms.'], ['The ceremony', 'Lanterns rise and the friendship is sealed.'], ['Together', 'Friendship outfits, Aether Globe stages, the friendship chest and the store.']];
  rulesPop(`<h3>How Friendship works</h3>${st.map(([a, b], i) => `<p><b>${i + 1}. ${a}</b><br>${b}</p>`).join('')}`);
}
function pcPartner() {
  const list = pcMates();
  popup(`<div class="pc-pop"><h3>Choose a partner</h3><p class="pc-note">Any adventurer you share ${Pact.needHearts} hearts with, or one of your own heroes.</p>${pcShutLine()}<div class="pc-list">${list.map(m => { const h = pcHearts(m.id), ok = Pact.canPartner(m.id, h);
    return `<button class="${pcPick === m.id ? 'on' : ''} ${ok ? '' : 'dim'}" onclick="pcPick='${m.id}';$('#modal').close();showPact()">${denPlain}${pcFace(m)}<span><b>${esc(pcName(m))} ${Pact.isHero(m.id) ? '<small>your hero</small>' : '<small>AI</small>'}${S.vow?.partner === m.id ? ' · Two Wings' : ''}</b><small>${Pact.isHero(m.id) ? Heroes.cls(m.hero.cls).name + ' · Lv. ' + m.hero.lv : '♥'.repeat(Math.floor(h)) + '♡'.repeat(5 - Math.floor(h))}</small></span></button>`; }).join('')}</div></div>`);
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
  return [['lose', `Friendship and Together bonus.${surePower(lost)}`], ...(open.length ? [['lose', `Not opened yet: ${open.join(', ')}.`]] : []), ['keep', 'Outfits, titles, coins, Aether Globe. Warehouse items come back.'],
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
  const at = (id, c, r, n, w = 60, h = 60) => `<span style="display:block;width:${w}px;height:${h}px;background:url('${artPath(id)}') ${c > 1 ? (n % c) / (c - 1) * 100 : 0}% ${r > 1 ? Math.floor(n / c) / (r - 1) * 100 : 0}% / ${c * 100}% ${r * 100}% no-repeat"></span>`;
  howPop('Ending a friendship', [
    [uiIcon('check'), 'You keep', 'Outfits, titles, coins and Aether Globe.'],
    [uiIcon('lock'), 'It stops', 'Bonuses, chests and gifts together.'],
    [at('comp-social-icons', 4, 3, 3), 'Warehouse comes back', 'Its items reach you by mail.']],
    'A new friendship can start at once.');
}
function pcEnd() {
  $('#modal').close(); const v = S.pact; if (!v?.p) return; const m = pcMate(v.p), name = pcName(m) || 'your friend';
  let w = null; if (Pact.isHero(v.p)) { const ro = heroRoster(), k = Pact.whKey(ro, S); w = Pact.whClean(ro.wh?.[k]); if (ro.wh) delete ro.wh[k]; ro.pend = { ...(ro.pend || {}), [+v.p.slice(4)]: Date.now() }; heroRosterSave(ro); } else w = Pact.whClean(v.wh);
  const other = Pact.isHero(v.p) ? +v.p.slice(4) : -1, back = Pact.whReturn(S, w); if (!Pact.end(S)) return;
  // equipment her full bag cannot take waits as a parcel for herself
  if (w.eq.length) { const rest = { ...Pact.whEmpty(), eq: w.eq }; pcGiftWrite(r => { r.gift ||= {}; (r.gift[r.active] ||= []).push({ from: 'the Warehouse', slot: other, at: Date.now(), w: rest }); }); }
  pcEndMail(back, name); pcPick = null; save(); showPact();
}
// letters with the warehouse items ("Friendship Warehouse"); a note when nothing was left, a line for cards / prizes / gear put straight in
function pcEndMail(back, name, by) {
  const mailGift = WonderGear.mailGift; if (!mailGift) return; const extra = back.other ? ` ${back.other} card${back.other === 1 ? '' : 's'}, prize copies or gear went straight back to you.` : '';
  if (!back.letters.length) mailGift(S, { title: 'Friendship ended', from: 'Friendship Warehouse', text: `${by ? by + ' ended the friendship.' : 'Your friendship with ' + name + ' has ended.'} Your outfits, titles and Friendship Coins stay yours.${extra}` });
  back.letters.forEach((items, i) => mailGift(S, { title: back.letters.length > 1 ? `Warehouse items (${i + 1}/${back.letters.length})` : 'Warehouse items', from: 'Friendship Warehouse', text: `${i ? '' : (by ? by + ' ended the friendship. ' : 'Your friendship with ' + name + ' has ended. ')}What was left in the Friendship Warehouse comes back to you.${i ? '' : extra}`, items }));
}
// One of her own heroes ended the friendship from its side: when this hero is loaded its friendship ends too (roster `pend[slot]`).
function pcSyncEnd() {
  try { if (typeof heroRoster !== 'function' || !S.pact?.p || !Pact.isHero(S.pact.p)) return; const ro = heroRoster(), t = ro.pend?.[ro.active]; if (!t) return;
    delete ro.pend[ro.active]; heroRosterSave(ro); if ((S.pact.at || 0) > t) return; const by = pcName(pcMate(S.pact.p));
    if (Pact.end(S)) { pcEndMail({ letters: [], other: 0 }, by, by); save(); } } catch { }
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
