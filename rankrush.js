'use strict';
// Sky Cup (2026-12-06, user photos of the reference's "Server Launch Sky Cup": a home card "ShieldNo.1 <name>" with a
// countdown, the event page with the day's UR prize, rank brackets No.1 / 2-3 / 4-10 / 11-20 that also need a minimum of the
// day's material used, View Ranking (podium + list + My Rank), Weekly Calendar, Pearl Pack (5 packs of 10 at -60 ... -90%,
// limit rises with SVIP), Sky Cup Activeness (daily tasks, each pays 70 of the day's material, a top-up 300); user: "a
// calendar for the week, 7 days, every day players compete in an upgrade; materials are given and sold here").
// Own names, art and numbers (~1/10 of the reference amounts). One theme a UTC day, in turn by weekday (`themes`, Monday first):
// Cloak, Starforge, Wings, Summon, Hallowed Weapon, Mount, Shield. What counts: the day's material used anywhere (every
// `WonderGear.bagTake` of it, `spend`), for Summon the pet summons (`tick('summon')`). She ranks against 20 AI (seeded per day,
// they grow through the day); when the day turns her bracket is mailed once ("Cup Herald"): the best bracket whose place AND
// minimum she meets. Packs are bought with Moon Pearls. Optional save `S.rrush {d, n, tk{task: n}, got[], pk{pack: n}, last}`
// (`RankRush.valid`). The Aegis room's own daily rush is now this event (its badge reads it). UI below RANKRUSH_UI.
// All numbers are placeholders.
const RankRush = {
  anchor: Date.UTC(2026, 10, 30), dayMs: 864e5, aiN: 20,
  names: ['Mirelle', 'Brannoc', 'Ysolde', 'Tamsin', 'Halvard', 'Corisande', 'Edric', 'Oswin', 'Lysander', 'Fenna', 'Gideon', 'Rowena', 'Thibault', 'Elowen', 'Caspian', 'Isolde', 'Aldric', 'Seraphine', 'Bastian', 'Linnea'],
  // weekday 0 = Monday. item = what counts (or count: trail key); k = scale of the minimums; task = item per task; pp = pearls for 10
  themes: [
    { id: 'cloak', name: 'Cloak Ranking', item: 'matCloak', art: 'forge-capeSeer', open: "companionKeyNext='cloak';go('cityCompanion')", k: 1, task: 7, pp: 1600, top: ['capeSeer', 6], second: ['capeSeer', 3], mats: [['capeRime', [4, 3, 2, 1]], ['capeTide', [4, 3, 2, 1]], ['matCloak', [25, 15, 10, 5]]] },
    { id: 'soul', name: 'Starforge Ranking', item: 'sfEssence', art: 'soulforge-key', open: "soulRoomOpen('up')", k: 1, task: 7, pp: 2000, top: ['sfKey', 2], second: ['sfTome', 1], mats: [['soulHoly', [3, 2, 1, 1]], ['soulKnight', [4, 3, 2, 1]], ['sfEssence', [25, 15, 10, 5]]] },
    { id: 'wings', name: 'Wings Ranking', item: 'wingPlume', art: 'fashion-wing-37', open: "wingRoomOpen('up')", k: 1, task: 7, pp: 1800, top: ['wsDuskmoth', 1], second: ['wsPolar', 1], mats: [['wingQuill', [3, 2, 1, 1]], ['featherSun', [3, 2, 1, 1]], ['wingPlume', [25, 15, 10, 5]]] },
    { id: 'summon', name: 'Summon Ranking', count: 'summon', unit: 'pet summons', art: 'comp-summon-pet43', open: "go('citySummon')", k: .5, task: 3, give: 'wish', pp: 1500, top: ['petegg', 3], second: ['petegg', 1], mats: [['mythPlume', [2, 1, 1, 0]], ['spiritEmber', [5, 3, 2, 1]], ['wish', [25, 15, 10, 5]]] },
    { id: 'bow', name: 'Hallowed Weapon Ranking', item: 'hwEssence', art: 'holyweapon-verdant', open: "holyRoomOpen('up')", k: 1, task: 7, pp: 2000, top: ['hwVerdant', 2], second: ['hwLily', 1], mats: [['hwSeraph', [3, 2, 1, 1]], ['hwSilver', [4, 3, 2, 1]], ['hwEssence', [25, 15, 10, 5]]] },
    { id: 'mount', name: 'Mount Ranking', item: 'matMount', art: 'forge-fruitDrake', open: "companionKeyNext='mount';go('cityCompanion')", k: 1, task: 7, pp: 1600, top: ['fruitDrake', 6], second: ['fruitDrake', 3], mats: [['fruitWind', [4, 3, 2, 1]], ['fruitDusk', [4, 3, 2, 1]], ['matMount', [25, 15, 10, 5]]] },
    { id: 'shield', name: 'Shield Ranking', item: 'agEssence', art: 'aegis-sunlion', open: "aegisRoomOpen('up')", k: 1, task: 7, pp: 2000, top: ['agSunlion', 1], second: ['agAbyss', 1], mats: [['agDual', [2, 1, 1, 0]], ['agTome1', [3, 2, 1, 1]], ['agEssence', [25, 15, 10, 5]]] }],
  // Before a room of the week has opened (Starforge Lv. 500, Wings 100, Hallowed Weapon 700, Aegis 800) its day belongs to one of these
  // (2026-12-25: the event opens at Lv. 40, and four days of seven were a race a new hero could not enter). The day keeps its theme (`v.th`).
  early: [
    { id: 'elf', name: 'Elf Ranking', item: 'matElf', art: 'comp-elf-bluebell', open: "companionKeyNext='elf';go('cityCompanion')", k: 1, task: 7, pp: 1600, top: ['charmSun', 6], second: ['charmSun', 3], mats: [['charmDust', [4, 3, 2, 1]], ['charmMist', [4, 3, 2, 1]], ['matElf', [25, 15, 10, 5]]] },
    { id: 'pet', name: 'Pet Feeding Ranking', item: 'petTreat', art: 'familiar-15', open: "petOpen('Formation')", k: 1, task: 7, pp: 1600, top: ['rebirthStone', 3], second: ['rebirthStone', 1], mats: [['badgeOre', [6, 4, 3, 2]], ['spiritEmber', [4, 3, 2, 1]], ['petTreat', [25, 15, 10, 5]]] },
    { id: 'footprint', name: 'Footprint Ranking', item: 'matFootprint', art: 'comp-step-aurora', open: "companionKeyNext='footprint';go('cityCompanion')", k: 1, task: 7, pp: 1600, top: ['clawSun', 6], second: ['clawSun', 3], mats: [['clawTide', [4, 3, 2, 1]], ['clawDune', [4, 3, 2, 1]], ['matFootprint', [25, 15, 10, 5]]] },
    { id: 'back', name: 'Satchel Ranking', item: 'matBack', art: 'comp-icon-back-satchel', open: "companionKeyNext='back';go('cityCompanion')", k: 1, task: 7, pp: 1600, top: ['backEssAdv', 3], second: ['backEssAdv', 1], mats: [['backEssFine', [4, 3, 2, 1]], ['matBack', [25, 15, 10, 5]]] }],
  instead: { soul: ['soul', 'elf'], wings: ['wings', 'pet'], bow: ['holy', 'footprint'], shield: ['aegis', 'back'] },   // theme: [Level-road id, early theme]
  // brackets: [last place, minimum used at k = 1]
  tiers: [[1, 180], [3, 150], [10, 100], [20, 60]],
  tasks: [['expdun', 2, 'Clear the EXP Forest 2 times', 'expLobby'], ['carnage', 300, 'Earn 300 Carnage Points in Cloud War', 'cloudWar'], ['dungeon', 3, 'Defeat 3 dungeon guardians', 'dungeons'],
    ['realm', 2, 'Fight in Resource Realms 2 times', 'realms'], ['matdun', 2, 'Raid Material Dungeons 2 times', 'cityGameplay'], ['contest', 2, 'Fight in the Sky Contest 2 times', 'cityContest'],
    ['wheel', 1, 'Spin the Boss Roulette', 'bossWheel'], ['cloudhunt', 1, 'Hunt a sky beast in Cloud War', 'cloudWar'], ['topup', 319, 'Top up EUR 3.19 today', 'topup']],
  topupMul: 4,   // the top-up task pays this many tasks' worth
  packs: [60, 70, 80, 85, 90], packN: 10,
  keyPacks: [25, 15, 10, 5],   // Hunt Key Selectable Packs by bracket (user: "the number of key chests differs for first and later places")
  day(now = Date.now()) { return Math.max(0, Math.floor((now - this.anchor) / this.dayMs)); },
  byId(id) { return this.themes.find(t => t.id === id) || this.early.find(t => t.id === id); },
  // the theme of day d for this save: the one the day began with, else the week's, else its early stand-in while the room is locked
  themeOf(d, s = typeof S !== 'undefined' ? S : null) {
    const v = this.data(s), th = this.themes[d % 7], x = this.instead[th.id]; if (v && v.d === d) return this.byId(v.th) || th;
    return x && s && typeof Unlocks !== 'undefined' && !globalThis.WOW_NO_GATE && !Unlocks.open(s, x[0]) ? this.byId(x[1]) : th;
  },
  theme(now = Date.now(), s = undefined) { return this.themeOf(this.day(now), s); },
  // Save for the Cup (2026-12-25): a room's level essence can be put aside until the day it counts. `s.rkeep {itemId: 1}` (optional). Nothing is locked,
  // only the attention marks stay quiet until that day. daysTo: 0 = today is its day, 1 ... 6 = in n days, -1 = no day of this week is its own.
  daysTo(s, id, now = Date.now()) { const d = this.day(now); for (let i = 0; i < 7; i++) if ((i ? this.themeOf(d + i, s) : this.theme(now, s))?.item === id) return i; return -1; },
  held(s, id, now = Date.now()) { return !!s?.rkeep?.[id] && this.daysTo(s, id, now) > 0; },
  keep(s, id, on) { const k = { ...(s.rkeep || {}) }; if (on) k[id] = 1; else delete k[id]; if (Object.keys(k).length) s.rkeep = k; else delete s.rkeep; },
  keepValid(k) { return k === undefined || !!k && typeof k === 'object' && !Array.isArray(k) && Object.entries(k).every(([id, n]) => n === 1 && [...this.themes, ...this.early].some(t => t.item === id)); },
  ends(now = Date.now()) { return this.anchor + (this.day(now) + 1) * this.dayMs; },
  min(th, i) { return Math.round(this.tiers[i][1] * th.k); },
  unitOf(th) { return th.unit || globalThis.WonderGear?.bagItemById?.[th.item]?.name || th.item; },
  data(s) { const v = s?.rrush; return v && typeof v === 'object' && !Array.isArray(v) ? v : null; },
  // today's state; a new day mails yesterday's bracket first
  state(s, now = Date.now()) {
    const d = this.day(now); let v = this.data(s);
    if (v && v.d !== d) { this.settle(s, v); v = null; }
    if (!v) { const th = this.themeOf(d, s).id; v = s.rrush = { d, n: 0, tk: {}, got: [], pk: {}, ...(s.rrush?.last ? { last: s.rrush.last } : {}), ...(th === this.themes[d % 7].id ? {} : { th }) }; }
    return v;
  },
  used(s, now = Date.now()) { const v = this.data(s); return v && v.d === this.day(now) ? v.n : 0; },
  spend(s, id, n, now = Date.now()) { const th = this.theme(now, s); if (!th.item || th.item !== id || !(n > 0)) return; this.state(s, now).n += n; },
  tick(s, key, n = 1, now = Date.now()) {
    if (!(n > 0)) return; const v = this.state(s, now), th = this.theme(now, s);
    if (this.tasks.some(t => t[0] === key)) v.tk[key] = (v.tk[key] || 0) + n;
    if (th.count === key) v.n += n;
  },
  // AI totals: seeded per day, reached through the day
  aiTotal(d, i) { let x = (d * 7919 + i * 104729 + 13) % 2147483647; for (let k = 0; k < 4; k++) x = (x * 48271) % 2147483647; return Math.round(this.themes[d % 7].k * (30 + (x / 2147483647) ** 1.3 * 190)); },
  // Last-minute pushes (2026-12-12, user: "more interesting to the very last second"): every day `snipeN` AI keep a reserve
  // (`snipeRes` 15-35% of their total) and look at the board at `snipeAt` moments in the last `snipeMin` minutes. At a moment, if
  // she is ahead of them by less than the reserve, they spend just enough to pass her (+2%). What they saw is kept in `v.sn`
  // ("j.m": her total then), so a push answers what she had at that moment; she can still pass them again before 00:00 UTC.
  snipeN: 2, snipeMin: 15, snipeAt: [[14, 10], [8, 5], [2.5, .4]], snipeRes: [.15, .35],
  rnd(d, k) { let x = (d * 2654435761 + k * 40503 + 97) % 2147483647; for (let i = 0; i < 3; i++) x = (x * 48271) % 2147483647; return x / 2147483647; },
  snipers(d) {
    const out = [], end = this.anchor + (d + 1) * this.dayMs;
    for (let j = 0; out.length < this.snipeN && j < 40; j++) {
      const i = Math.floor(this.rnd(d, 11 + j) * this.aiN); if (out.some(x => x.i === i)) continue; const k = out.length;
      const r = Math.max(8, Math.round(this.aiTotal(d, i) * (this.snipeRes[0] + this.rnd(d, 70 + k) * (this.snipeRes[1] - this.snipeRes[0]))));
      out.push({ i, r, at: this.snipeAt.map(([a, b], m) => Math.round(end - (b + this.rnd(d, 90 + k * 7 + m) * (a - b)) * 6e4)) });
    }
    return out;
  },
  push(base, r, her) { return her >= base && her < base + r ? Math.min(base + r, her + Math.max(1, Math.round(her * .02))) : base; },
  // record what each push moment saw (true when something new was recorded)
  watch(s, now = Date.now()) {
    const v = this.data(s), d = this.day(now); if (!v || v.d !== d) return false; let ch = false;
    this.snipers(d).forEach((x, j) => x.at.forEach((t, m) => { const k = j + '.' + m; if (now >= t && (v.sn || {})[k] === undefined) { (v.sn ||= {})[k] = v.n; ch = true; } }));
    return ch;
  },
  // the sniper's total after its last moment passed (her total then), else its plain total
  sniped(d, x, sn, now, her) {
    const base = this.aiTotal(d, x.i), j = this.snipers(d).indexOf(x); let m = -1; x.at.forEach((t, k) => { if (now >= t) m = k; });
    if (m < 0) return null; const seen = (sn || {})[j + '.' + m]; return this.push(base, x.r, seen === undefined ? her : seen);
  },
  field(now = Date.now(), s = null) {
    const d = this.day(now), f = Math.min(1, Math.max(0, (now - this.anchor - d * this.dayMs) / this.dayMs)), v = s && this.data(s), sn = v && v.d === d ? v.sn : null, her = s ? this.used(s, now) : 0, sp = this.snipers(d);
    return this.names.slice(0, this.aiN).map((name, i) => { const x = sp.find(y => y.i === i), p = x ? this.sniped(d, x, sn, now, her) : null, plain = Math.round(this.aiTotal(d, i) * Math.sqrt(f));
      return { name, fig: 1 + i % 8, n: p !== null && p > plain ? p : plain, ...(p !== null && p > this.aiTotal(d, i) ? { push: 1 } : {}) }; }).sort((a, b) => b.n - a.n);
  },
  last(now = Date.now()) { return this.ends(now) - now <= this.snipeMin * 6e4; },
  rank(s, now = Date.now(), look = true) {
    if (look) this.watch(s, now);
    const n = this.used(s, now), f = this.field(now, s), above = f.filter(x => x.n > n || (n === 0 && x.n >= 0)).length;
    return { rank: above + 1, n, field: f };
  },
  finals(d, v) { const sp = this.snipers(d); return this.names.slice(0, this.aiN).map((_, i) => { const x = sp.find(y => y.i === i), base = this.aiTotal(d, i); if (!x) return base; const j = sp.indexOf(x), seen = (v.sn || {})[j + '.' + (x.at.length - 1)]; return this.push(base, x.r, seen === undefined ? v.n : seen); }); },
  bracket(th, rank, n) { for (let i = 0; i < this.tiers.length; i++) if (rank <= this.tiers[i][0] && n >= this.min(th, i)) return i; return -1; },
  reward(th, i) { if (i < 0) return null; const it = {}, add = (id, n) => { if (n > 0) it[id] = (it[id] || 0) + n; }; add(...(i === 0 ? th.top : th.second)); for (const [id, ns] of th.mats) add(id, ns[i]); add('keyPack', this.keyPacks[i]); return it; },
  settle(s, v) {
    if (!v || !v.n || v.paid) return null;
    const th = this.byId(v.th) || this.themes[v.d % 7], rank = this.finals(v.d, v).filter(x => x > v.n).length + 1, b = this.bracket(th, rank, v.n), items = this.reward(th, b);
    v.paid = 1; s.rrush.last = { d: v.d, rank, n: v.n, b };
    if (items && globalThis.WonderGear?.mailGift) globalThis.WonderGear.mailGift(s, { title: th.name + ': No.' + rank, from: 'Cup Herald', text: 'The day\'s ' + th.name + ' is over: you used ' + v.n + ' ' + this.unitOf(th) + ' and finished No.' + rank + '.', items });
    return { rank, b, items };
  },
  // tasks
  taskDone(s, i, now = Date.now()) {
    const t = this.tasks[i]; if (t[0] === 'topup') { const f = s.fest; return f && f.d === Math.floor(now / 864e5) ? Math.round((f.dc || 0)) : 0; }
    const v = this.data(s); return v && v.d === this.day(now) ? v.tk[t[0]] || 0 : 0;
  },
  taskGive(th, i) { const n = (this.tasks[i][0] === 'topup' ? this.topupMul : 1) * th.task; return [th.give || th.item, n]; },
  taskReady(s, i, now = Date.now()) { const v = this.data(s), got = v && v.d === this.day(now) ? v.got : []; return !got.includes(i) && this.taskDone(s, i, now) >= this.tasks[i][1]; },
  claim(s, i, now = Date.now()) {
    if (!this.taskReady(s, i, now)) return null; const v = this.state(s, now), [id, n] = this.taskGive(this.theme(now, s), i);
    v.got.push(i); globalThis.WonderGear.bagAdd(s, id, n); return { [id]: n };
  },
  // Pearl Pack (Moon Pearls)
  packMax(s) { return 2 + Math.floor((typeof Patron !== 'undefined' ? Patron.level(s) : 0) / 2); },
  packLeft(s, i, now = Date.now()) { const v = this.data(s); return this.packMax(s) - (v && v.d === this.day(now) ? v.pk[i] || 0 : 0); },
  packPrice(th, i) { return Math.round(th.pp * (1 - this.packs[i] / 100)); },
  packWhy(s, i, now = Date.now()) { if (this.packLeft(s, i, now) < 1) return 'Sold out today: a higher SVIP level allows more.'; if ((s.pearls || 0) < this.packPrice(this.theme(now, s), i)) return 'Not enough Moon Pearls.'; return ''; },
  buy(s, i, now = Date.now()) {
    if (this.packWhy(s, i, now)) return null; const th = this.theme(now, s), v = this.state(s, now), id = th.give || th.item;
    s.pearls -= this.packPrice(th, i); v.pk[i] = (v.pk[i] || 0) + 1; globalThis.WonderGear.bagAdd(s, id, this.packN); return { [id]: this.packN };
  },
  // today's material lies in the bag: every piece used counts (marks, 2026-12-25)
  canUse(s, now = Date.now()) { const th = this.theme(now, s); return !!th.item && globalThis.WonderGear.bagCount(s, th.item) > 0; },
  due(s, now = Date.now()) { return !!s && this.tasks.some((_, i) => this.taskReady(s, i, now)); },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isSafeInteger(n) && n >= 0;
    if (!v || typeof v !== 'object' || Array.isArray(v) || !int(v.d) || !int(v.n)) return false;
    if (!v.tk || typeof v.tk !== 'object' || !Object.entries(v.tk).every(([k, n]) => this.tasks.some(t => t[0] === k) && int(n))) return false;
    if (!Array.isArray(v.got) || !v.got.every(i => Number.isInteger(i) && i >= 0 && i < this.tasks.length) || new Set(v.got).size !== v.got.length) return false;
    if (!v.pk || typeof v.pk !== 'object' || !Object.entries(v.pk).every(([k, n]) => /^[0-4]$/.test(k) && int(n) && n <= 99)) return false;
    if (v.sn !== undefined && (!v.sn || typeof v.sn !== 'object' || Array.isArray(v.sn) || !Object.entries(v.sn).every(([k, n]) => /^[0-9]\.[0-9]$/.test(k) && int(n)))) return false;
    if (v.paid !== undefined && v.paid !== 1) return false;
    if (v.th !== undefined && !this.early.some(t => t.id === v.th)) return false;
    if (v.last !== undefined && (!v.last || typeof v.last !== 'object' || !int(v.last.d) || !int(v.last.rank) || !int(v.last.n) || !Number.isInteger(v.last.b) || v.last.b < -1 || v.last.b > 3)) return false;
    return true;
  },
};
if (typeof module !== 'undefined') module.exports = RankRush;

// ---------------------------------------------------------------------------------------------------- RANKRUSH_UI
// Screen `rankRush`: light room on the arena painting (`rush-bg`), tabs Ranking / Pearl Pack / Activeness, pop-ups View Ranking,
// Strategy, Weekly Calendar. Home: the "Rush Rank" promo icon and a small "<Theme> No.1 <name>" card on the right.
let rrTab = 'rank', rrFrom = 'home', rrPlace = 0;
function rankRushOpen(tab, from) { if (tab) rrTab = tab; if (typeof screen !== 'undefined' && screen !== 'rankRush') rrFrom = from || screen || 'home'; go('rankRush'); }
function rrBack() { go(['aegisRoom', 'wingRoom', 'soulRoom', 'holyRoom', 'cityCompanion', 'citySummon'].includes(rrFrom) ? rrFrom : 'home'); }
function rrClock(ms) { const t = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(t / 3600), Math.floor(t % 3600 / 60), t % 60].map(x => String(x).padStart(2, '0')).join(':'); }
function rrState() { if (typeof RankRush === 'undefined' || !S) return; const had = RankRush.data(S), was = had && had.d !== RankRush.day() && had.n && !had.paid; RankRush.state(S); if (was) { save();  } }
const rrName = th => th.name.replace(' Ranking', ''), RR_PIC = { expdun: 'exp', carnage: 'carnage', dungeon: 'dungeon', realm: 'realms', matdun: 'mat', contest: 'contest', wheel: 'wheel', cloudhunt: 'cloudhunt', topup: 'golden' };
function rrGo(t) { rrTab = t; showRankRush(); }
// Cup (the thing of the day big on its podium, the four places), Packs, Tasks, Week: every page in the one format (2027-01-01).
function showRankRush() {
  if (typeof bagArtVars === 'function') bagArtVars();
  rrState();
  const th = RankRush.theme(), r = RankRush.rank(S), unit = RankRush.unitOf(th), lead = r.rank === 1 && r.n ? null : r.field[0], list = rrTab !== 'rank';
  const keep = document.querySelector('#main .gml-cup .skp-ls')?.scrollTop || 0;
  let pic = '', frame;
  if (rrTab === 'pack') {
    const id = th.give || th.item;
    frame = [`<p class="gml-line">Every next pack costs less</p>`, `<div class="skp-ls">${RankRush.packs.map((d, i) => { const why = RankRush.packWhy(S, i), left = RankRush.packLeft(S, i); return `<div class="skp-tk cup-r">${kitItem(id, RankRush.packN)}<div><b>${100 - d}% of the price</b><small>${left ? 'Left ' + left : 'Sold out'}</small></div><span></span><div class="twg-act">${left < 1 ? '<span class="twg-done">✓</span>' : `<button class="twg-b cup-b${why ? ' pale no' : ''}" onclick="rrBuy(${i})">${denPlain}${uiIcon('pearl')}${fmt(RankRush.packPrice(th, i))}</button>`}</div></div>`; }).join('')}</div>`];
  } else if (rrTab === 'task') {
    const rows = RankRush.tasks.map((t, i) => { const eur = t[0] === 'topup', done = Math.min(t[1], RankRush.taskDone(S, i)), got = (RankRush.data(S)?.got || []).includes(i), [id, n] = RankRush.taskGive(th, i), ready = RankRush.taskReady(S, i), call = `go('${eur ? 'topup' : t[3]}')`, lock = !ready && !got && typeof unlockOfCall === 'function' ? unlockOfCall(call) : null, num = x => eur ? (x / 100).toFixed(2) : fmt(x);
      return { o: got ? 4 : ready ? 0 : lock ? 3 : eur ? 2 : 1, h: `<div class="skp-tk${ready ? ' ready' : ''}${lock ? ' shut' : ''}${got ? ' old' : ''}">${muPic(RR_PIC[t[0]] || 'realms', t[0] === 'matdun' ? 'matMount' : '')}<div><b>${esc(t[2])}</b><small>${num(done)} / ${num(t[1])}</small></div><span class="gqs-i">${kitItem(id, n)}</span><div class="twg-act">${got ? '<span class="twg-done">✓</span>' : ready ? `<button class="twg-b" data-mk="1" onclick="rrClaim(${i})">${denPlain}Take</button>` : lock ? `<span class="twg-off">Lv. ${lock.lv || '?'}</span>` : `<button class="twg-b pale" onclick="${call}">${denPlain}Go</button>`}</div></div>` }; }).sort((a, b) => a.o - b.o);
    frame = [`<div class="skp-ls">${rows.map(x => x.h).join('')}</div>`, rows.filter(x => !x.o).length > 1 ? `<div class="twg-two">${skpBtn('Take all', 'rrClaimAll()')}</div>` : ''];
  } else if (rrTab === 'week') {
    const d0 = RankRush.day();
    frame = [`<div class="skp-ls">${Array.from({ length: 7 }, (_, k) => { const t = RankRush.themeOf(d0 + k), dt = new Date(RankRush.anchor + (d0 + k) * RankRush.dayMs); return `<div class="skp-tk cup-r${k ? '' : ' ready'}"><span class="cup-p"><img src="${artPath(t.art)}" alt=""></span><div><b>${esc(rrName(t))}</b><small>${k ? RR_DAYS[(d0 + k) % 7] + ' ' + dt.getUTCDate() + ' ' + dt.toLocaleString('en', { month: 'short', timeZone: 'UTC' }) : 'Today'} · ${esc(RankRush.unitOf(t))}</small></div><span class="gqs-i">${kitItem(...t.top)}</span><div class="twg-act"></div></div>`; }).join('')}</div>`];
  } else {
    const places = RankRush.tiers.map(([to], i) => { const from = i ? RankRush.tiers[i - 1][0] + 1 : 1; return to > from ? from + '-' + to : 'No. 1'; }), need = RankRush.min(th, rrPlace);
    pic = `<div class="cup-s"><img src="${artPath(th.art)}" alt=""></div>`;
    frame = [`<h2 class="skp-nm">${th.count ? 'Call pets, climb' : 'Use ' + esc(unit) + ', climb'}</h2>`, gmlTabs(places.map((p, i) => [p, `rrPlace=${i};showRankRush()`, i === rrPlace])), `<div class="skp-all cup-g">${kitItems(RankRush.reward(th, rrPlace))}</div>`,
      `<p class="gml-line cup-l"><span>You <b>${r.n ? 'No. ' + r.rank + ' · ' : ''}${fmt(r.n)}</b></span><span>Needed <b class="${r.n >= need ? 'ok' : ''}">${fmt(need)}</b></span>${lead ? `<span>${esc(lead.name)} <b>${fmt(lead.n)}</b></span>` : ''}</p>`, `<div class="twg-two">${skpBtn(th.count ? 'Summon' : 'Upgrade', th.open)}</div>`];
  }
  gmLobby({ id: 'cup twg gml-side rr-room' + (list ? ' gml-long' + (rrTab === 'task' ? '' : ' gml-fit') : ''), title: 'Sky Cup', rib: 1, bg: 'rush-bg', back: 'rrBack()', top: [[uiIcon('pearl'), fmt(S.pearls || 0)]],
    pic: `<p class="twg-count">${esc(rrName(th))} · <b data-rr-clock>${rrClock(RankRush.ends() - Date.now())}</b></p><p class="twg-count cup-f" data-rr-final ${RankRush.last() && !list ? '' : 'hidden'}>Last minutes: the others still push!</p>${pic}`, frame,
    bar: [['cup', 'Cup', "rrGo('rank')", 0, rrTab === 'rank'], ['medal', 'Ranking', 'rrRanking()'], ['casket', 'Packs', "rrGo('pack')", 0, rrTab === 'pack'], ['quest', 'Tasks', "rrGo('task')", RankRush.due(S), rrTab === 'task'], ['calendar', 'Week', "rrGo('week')", 0, rrTab === 'week']],
    steps: [[`<img src="${artPath(th.art)}" alt="">`, 'Every day one upgrade', `Today: ${rrName(th)}.`], [th.item ? bagIcon(th.item) : uiIcon('star'), 'Use it, climb', th.count ? 'Every pet you call counts.' : `Every ${esc(unit)} you use counts.`], [wico('gift'), 'Gifts by mail', 'Your place, and the number needed for it.']], foot: 'A new Cup at 00:00 UTC. The others are AI adventurers.' });
  const e = document.querySelector('#main .gml-cup .skp-ls'); if (e && keep) e.scrollTop = keep;
  rrTick();
}
let rrTimer = 0;
function rrTick() { clearInterval(rrTimer); rrTimer = setInterval(() => { if (typeof screen === 'undefined' || screen !== 'rankRush') return clearInterval(rrTimer); const el = document.querySelector('[data-rr-clock]'); if (el) el.textContent = rrClock(RankRush.ends() - Date.now()); if (RankRush.data(S)?.d !== RankRush.day()) return showRankRush(); const fin = document.querySelector('[data-rr-final]'); if (fin) fin.hidden = !RankRush.last(); const was = RankRush.rank(S, Date.now(), false).rank; if (RankRush.watch(S)) { save(); const cur = RankRush.rank(S); if (cur.rank > was && cur.n) { const by = cur.field[cur.rank - 2]; toast('⚡ ' + (by ? by.name : 'A rival') + ' pushed past you! No.' + cur.rank); } if (!document.querySelector('#modal[open]')) showRankRush(); } }, 1000); }
function rrBuy(i) { const g = RankRush.buy(S, i); if (!g) return toast(RankRush.packWhy(S, i)); save(); showRankRush(); }
function rrClaim(i) { if (RankRush.claim(S, i)) { save(); showRankRush(); } }
function rrClaimAll() { RankRush.tasks.forEach((_, i) => RankRush.claim(S, i)); save(); showRankRush(); }
function rrRanking() {
  const r = RankRush.rank(S), list = r.field.map(x => ({ ...x })); list.splice(r.rank - 1, 0, { name: heroNm(), n: r.n, me: true });
  popup(`<h2>Ranking</h2>${lbyRows(list.slice(0, 21).map((x, i) => ({ me: x.me, n: x.me && !r.n ? '·' : i + 1, name: x.name, v: x.n, sub: x.push ? 'just now' : '' })))}`);
}
// home card: "<Theme> No.1 <name>" with the countdown
// In-room hint (user 2026-12-06, photo of the reference's Shield room: "the hint is here at the top"): top right of the
// room whose material counts today: "Current Ranking: N" and how much more to pass the one above; other days a small note.
const RR_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
function rrHint(id, from) {
  if (typeof RankRush === 'undefined' || !S) return ''; const th = RankRush.theme(), mine = th.id === id, i = RankRush.themes.findIndex(x => x.id === id);
  if (i < 0 && !mine) return '';
  if (!mine) return `<button class="rr-hint off" onclick="rankRushOpen('rank','${from}')">${denPlain}<small>Sky Cup</small><b>${esc(RankRush.themes[i].name)}: ${RR_DAYS[i]}</b></button>`;
  const r = RankRush.rank(S), ahead = r.rank > 1 ? r.field[r.rank - 2] : null, unit = RankRush.unitOf(th);
  return `<button class="rr-hint" onclick="rankRushOpen('rank','${from}')">${denPlain}<small>Sky Cup${r.n && r.rank <= 20 ? ' · No.' + r.rank : ''}</small>${ahead ? `<em><u>${fmt(ahead.n - r.n + 1)}</u><span class="rr-lg"> ${esc(unit)}</span> more: <b>No.${r.rank - 1}</b></em>` : r.n ? '<em><b>No.1</b> · you lead today!</em>' : `<em>Use <i>${esc(unit)}</i> to join</em>`}</button>`;
}
function rrTabTag(id) { return typeof RankRush !== 'undefined' && RankRush.theme().id === id ? '<i class="rr-tabtag">Sky Cup</i>' : ''; }
function rankRushHome() {
  if (typeof RankRush === 'undefined' || !S) return '';
  return `<button class="city-icon city-cup" onclick="rankRushOpen('rank','home')" aria-label="Sky Cup: ${esc(RankRush.theme().name)}"><span class="city-glyph"><img src="${homeArt('sky-cup')}" alt="">${RankRush.due(S) ? '<i class="city-notice" aria-hidden="true">!</i>' : ''}</span><span class="city-caption">Sky Cup</span><small class="city-time" data-rr-home>${rrShort(RankRush.ends() - Date.now())}</small></button>`;
}
const rrShort = ms => { const m = Math.max(0, Math.floor(ms / 6e4)); return m >= 60 ? Math.floor(m / 60) + 'h ' + m % 60 + 'm' : m + 'm'; };
if (typeof setInterval === 'function' && typeof document !== 'undefined') setInterval(() => { const el = document.querySelector('[data-rr-home]'); if (!el) return; const t = rrShort(RankRush.ends() - Date.now()); if (el.textContent !== t) el.textContent = t; }, 5000);

// The switch under a room's essence: "For the Cup · Thu"; on the day itself a line says to use everything.
function rushKeepRow() {
  if (typeof S === 'undefined' || !S || typeof document.querySelectorAll !== 'function' || typeof Unlocks !== 'undefined' && !globalThis.WOW_NO_GATE && !Unlocks.open(S, 'rush')) return;
  if (document.querySelector('#main .rk-keep')) return;
  for (const b of document.querySelectorAll('#main .wg-ess, #main .cu-ess')) {
    const id = /bagOpen\('i:(\w+)'\)/.exec(b.getAttribute('onclick') || '')?.[1], d = id ? RankRush.daysTo(S, id) : -1; if (d < 0) continue;
    const at = b.closest('.wg-up, .cu-act'); if (!at) continue; const on = !!S.rkeep?.[id];
    at.insertAdjacentHTML('afterend', d ? `<button class="rk-keep${on ? ' on' : ''}" aria-pressed="${on}" onclick="rushKeepSet('${id}',${!on})">${denPlain}<i></i><span>For the Cup · ${RR_DAYS[(RankRush.day() + d) % 7]}</span></button>`
      : '<span class="rk-keep now">Cup day: use it!</span>');
    return;
  }
}
function rushKeepSet(id, on) { RankRush.keep(S, id, on); save(); render(); }
