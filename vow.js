// Two Wings (2026-12-28; the event was a couple event before, ids `vow` stay). User: "we rename it, we do not take the same icons, flowers, rings and sweets; ours, more interesting";
// "once a week, not twice; on that day one does more dungeons and the gifts drop by themselves; enough of them, not too many, not too few"; the trio Star Candy, Moon Tea, Festival Basket
// "collected in dungeons and given to other players". One day a week (`weekday`, Saturday, server time = UTC). She makes a pair with ONE friend for the day and both send each other treats;
// a treat gives friendship, light for the Aether Globe (a lasting level with small stats) and, inside the pair, Wing Points x2. Points, goals and purchase counts belong to the day; the ranking of
// the pairs (20 places, simulated AI pairs) closes at 18:00 and pays once by mail. Treats drop for the first `dropDaily` dungeon wins of the day (`drop`). At 18:15 the Evening Parade begins (parade.js, 25 minutes): welcome, lanterns 18:18, Festival Quiz 18:22, pinatas 18:31; done before Cloud War at 19:00.
// All numbers are placeholders. Rules first (pure, tested by scripts/test-vow.mjs), the screen below VOW_UI.
const Vow = {
  weekday: 6, extra: [Date.UTC(2026, 11, 28) / 864e5, Date.UTC(2026, 11, 29) / 864e5],   // every Saturday; two extra days so that the new event can be tried at once
  closeHour: 18, parade: [18 * 60 + 15, 18 * 60 + 40], lanternAt: 18 * 60 + 18,   // on the extra days it is open all day, so that it can be tried
  gifts: { rose: { name: 'Star Candy', pts: 110, lock: 25, card: 'b' }, ring: { name: 'Moon Tea', pts: 480, lock: 90, card: 'p' }, box: { name: 'Festival Basket', pts: 1250, lock: 190, card: 'o' } },
  giftIds: ['rose', 'ring', 'box'],
  // Own items kept in S.vow (everything else in a reward is a bag item or gold). Order = comp-vow-icons atlas.
  icons: ['rose', 'ring', 'box', 'lock', '', 'point', 'badge', ''],
  names: { rose: 'Star Candy', ring: 'Moon Tea', box: 'Festival Basket', lock: 'Aether Globe', point: 'Wing Point' },
  freeRoses: 3, msgMax: 20, sendMax: 99, mutual: 2, replyOdds: .6, replyRing: .15,
  topNeed: 9500, rankNeed: 1200, partNeed: 480, slots: 20, topSlots: 3,
  lockStep: 150, lockMax: 100,   // ten stages of ten levels feed the Friendship Bonus (pact.js)
  lockStats: { attack: 12, health: 120, defense: 6 },
  expBuff: 15, dropDaily: 20, dropEvery: { rose: 1, ring: 4, box: 10 },   // every win a candy, every 4th a tea, the 10th and 20th a basket: about 8 wins = half of the day's goals, 20 = all
  // lanterns of the parade: `paradeCap` hold something (count in `venue`), at most `paradeGold` of them the better thing of a golden one (count in `vg`); [bag item, how many, weight, system it belongs to]
  paradeCap: 48, paradeGold: 6,
  lanterns: [['petTreat', 2, 24], ['badgeOre', 1, 18], ['evoOre', 1, 20], ['awakenCore', 1, 18], ['relicDust', 2, 20, 'relics']],
  goldLanterns: [['ascendShard', 1, 34], ['wonderCard', 1, 26], ['enchantScroll', 1, 20], ['stonebag', 1, 20]],
  // things that are used up only: no furniture here (user: "every week three presents for the home just like that")
  goals: [{ at: 480, give: { rose: 3, exp1: 2, gold1: 1 } }, { at: 1200, give: { ring: 1, chest1: 2, stonebag: 2 } },
    { at: 4800, give: { rose: 2, ring: 2, chest2: 1, shardbag: 2 } }, { at: 12500, give: { ring: 1, box: 1, chest3: 1, gembox: 2 } }],
  ranks: [{ from: 1, to: 1, give: { ring: 2, box: 2, chest3: 2, exp2: 3 } }, { from: 2, to: 3, give: { ring: 1, box: 1, chest3: 1, exp2: 2 } },
    { from: 4, to: 10, give: { rose: 2, ring: 2, chest2: 2, exp2: 1 } }, { from: 11, to: 20, give: { rose: 2, ring: 1, chest2: 1, exp1: 3 } }],
  part: { give: { rose: 4 } },
  // Gift Shop (gold / prisms) and the balloon's packs (prisms only), open on the day of the event.
  wares: [{ id: 'rose', item: 'rose', n: 1, cost: { gold: 2000 }, limit: 10 }, { id: 'ring', item: 'ring', n: 1, cost: { prisms: 60 }, limit: 5 },
    { id: 'box', item: 'box', n: 1, cost: { prisms: 150 }, limit: 3 }],
  packs: [{ id: 'p1', name: 'Breeze Pack', limit: 1, price: 60, was: 600, give: { rose: 12, ring: 1, chest1: 2 } },
    { id: 'p2', name: 'Cloud Pack', limit: 3, price: 190, was: 950, give: { rose: 18, ring: 3, chest2: 1 } },
    { id: 'p3', name: 'Sunrise Pack', limit: 5, price: 640, was: 3200, give: { ring: 9, box: 2, chest2: 2 } },
    { id: 'p4', name: 'Starlight Pack', limit: 5, price: 1220, was: 3050, give: { ring: 7, box: 5, chest3: 1 } }],
  // The same treats for money (user 2026-12-29: "somebody has no time to collect them, or always wants the first place; for prisms AND for euros, both"). Only things that are used up; no limit. Payment is not connected (test purchase).
  euros: [{ id: 'e1', name: 'Candy Wing', eur: 4.49, give: { rose: 8, ring: 2, box: 1 } }, { id: 'e2', name: 'Tea Wing', eur: 9.49, give: { rose: 10, ring: 5, box: 3 } },
    { id: 'e3', name: 'Feast Wing', eur: 16.99, give: { rose: 15, ring: 9, box: 6 } }, { id: 'e4', name: 'Golden Wing', eur: 48.99, give: { rose: 30, ring: 26, box: 19 } }],
  worth(give) { return this.giftIds.reduce((a, k) => a + (give[k] || 0) * this.gifts[k].pts, 0); },
  aiNames: ['Aster', 'Briar', 'Cael', 'Dara', 'Elio', 'Faye', 'Gwyn', 'Hale', 'Isra', 'Jory', 'Kestrel', 'Lark', 'Mira', 'Nyx', 'Oren', 'Pell', 'Quinn', 'Rhea',
    'Sol', 'Teo', 'Una', 'Vey', 'Wren', 'Xyla', 'Yori', 'Zane', 'Arlo', 'Bree', 'Cato', 'Dune', 'Elowen', 'Fen', 'Gale', 'Hollis', 'Ione', 'Jace', 'Kaia', 'Lio', 'Maren', 'Niko'],
  aiCouples: 20,
  // ---- clock ----
  isOpen(d) { return (d + 4) % 7 === this.weekday || this.extra.includes(d); },
  open(now = Date.now()) { return this.isOpen(this.day(now)); },
  // the event she is in, or the last one = the number of its day
  period(now = Date.now()) { let d = this.day(now); while (!this.isOpen(d)) d--; return d; },
  starts(p) { return p * 864e5; },
  ends(p) { return (p + 1) * 864e5; },
  next(now = Date.now()) { let d = this.day(now) + 1; while (!this.isOpen(d)) d++; return d * 864e5; },
  day(t) { return Math.floor(t / 864e5); },
  closeAt(d) { return d * 864e5 + this.closeHour * 36e5; },
  closed(now) { return now >= this.closeAt(this.day(now)); },
  // the parade: is it on, how long still (ms), when the next one begins
  paradeOn(now = Date.now()) { return this.paradeLeft(now) > 0; },
  clock(m) { return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); },
  paradeLeft(now = Date.now()) { if (!this.open(now)) return 0; const d = this.day(now), t = now - d * 864e5; if (this.extra.includes(d)) return 864e5 - t; const [a, b] = this.parade.map(m => m * 6e4); return t >= a && t < b ? b - t : 0; },
  paradeNext(now = Date.now()) { let d = this.day(now); while (!this.isOpen(d) || d * 864e5 + this.parade[0] * 6e4 <= now) d++; return d * 864e5 + this.parade[0] * 6e4; },
  mix(a, b) { let h = (a * 2654435761 + b * 40503 + 97) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; },
  hash(s) { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 2147483647; return h; },
  // ---- state (S.vow, optional) ----
  fresh(now) {
    const d = this.day(now);
    return { period: this.period(now), day: d, partner: null, bond: 0, pts: 0, back: 0, sends: 0, gifts: { rose: this.freeRoses, ring: 0, box: 0 }, crystal: 0, lock: 0,
      goal: [], buys: {}, drops: 0, venue: 0, paid: -1, last: null, buff: -1, log: [] };
  },
  // The pair's score: only treats inside the pair count, when both gave, and then double for both (her sends + the friend's).
  team(v) { return v.pts > 0 && v.back > 0 ? this.mutual * (v.pts + v.back) : 0; },
  // The score of the day; after 18:00 UTC the ranking is closed and the score stays as it was at the close.
  score(v) { return v.frozen ?? this.team(v); },
  // Bring a save up to now. Pays (returns `due`) the ranking of a closed day once: after 18:00, or when a new day starts; goals reached but not claimed come along (`late`).
  roll(saved, now = Date.now()) {
    let v = saved ? JSON.parse(JSON.stringify(saved)) : this.fresh(now), due = null; const late = [];
    if (v.period < 1000) v.period = this.period(now);   // the couple event counted its two-day turns
    const settle = () => { if (v.paid === v.day || !this.isOpen(v.day)) return; const sc = this.score(v), rank = sc ? this.rankOf(sc, v.day) : 0, give = this.rewardFor(rank, sc);
      v.paid = v.day; v.last = { day: v.day, rank, score: sc }; if (rank && rank <= 3 && v.partner) v.sh = { d: v.day, p: v.partner, s: sc };   // she stands on the ship of the Festival Pier for a week
      if (rank === 1) v.buff = v.day + 1; if (give) due = { day: v.day, rank, score: sc, give }; };
    if (v.day !== this.day(now)) {
      if (v.day < this.day(now)) { settle(); this.goals.forEach((g, i) => { if (!v.goal.includes(i) && this.score(v) >= g.at) late.push(g); }); }
      v.day = this.day(now); v.pts = 0; v.back = 0; v.sends = 0; delete v.frozen; v.goal = []; v.buys = {}; v.drops = 0; v.venue = 0; delete v.vg;
      if (this.isOpen(v.day)) v.gifts.rose = Math.min(9999, v.gifts.rose + this.freeRoses);
    }
    if (v.period !== this.period(now)) { v.period = this.period(now); v.partner = null; v.bond = 0; delete v.moved; }
    if (this.closed(now)) settle();
    // Aurora Crystals of older saves (gone: too close to the prisms) become treats at their old shop price
    if (v.crystal) { const t = Math.floor(v.crystal / 30); v.gifts.ring = Math.min(9999, v.gifts.ring + t); v.gifts.rose = Math.min(9999, v.gifts.rose + Math.ceil((v.crystal - t * 30) / 8)); v.crystal = 0; }
    return { v, due, late };
  },
  rewardFor(rank, score) { const t = this.ranks.find(r => rank >= r.from && rank <= r.to); return t ? t.give : score >= this.partNeed ? this.part.give : null; },
  // ---- partner ----
  bond(v, id) { if (v.partner || !id) return false; v.partner = id; v.bond = 0; return true; },
  // Change Pair: once per event she may choose another friend for a fee (a Moon Tea or prisms). Her Wing Points stay; the new pair starts with no return gifts yet.
  transferCost: { ring: 1, prisms: 120 },
  transfer(v, id, pay, wallet) {
    if (!v.partner || !id || id === v.partner || v.moved) return { ok: false, err: v.moved ? 'once' : 'who' };
    const c = this.transferCost[pay]; if (!c) return { ok: false, err: 'pay' };
    if (pay === 'ring') { if ((v.gifts.ring || 0) < c) return { ok: false, err: 'ring' }; v.gifts.ring -= c; }
    else { if ((wallet.scales || 0) < c) return { ok: false, err: 'prisms' }; wallet.scales -= c; }
    const from = v.partner; v.partner = id; v.bond = 0; v.back = 0; v.moved = true; return { ok: true, from };
  },
  // One send: n gifts of a kind to `to` (the partner or any friend), with a short message. Applies everything.
  send(v, to, gift, n = 1, msg = '', now = Date.now()) {
    const g = this.gifts[gift]; n = Math.floor(n);
    if (!g) return { ok: false, err: 'gift' }; if (!to) return { ok: false, err: 'who' };
    if (!(n >= 1 && n <= this.sendMax)) return { ok: false, err: 'count' }; if ((v.gifts[gift] || 0) < n) return { ok: false, err: 'few' };
    const clean = String(msg || '').replace(/[<>]/g, '').slice(0, this.msgMax), lv0 = this.lockLevel(v.lock).lv, before = this.score(v);
    v.gifts[gift] -= n; v.lock = Math.min(1e9, v.lock + g.lock * n);
    let reply = null;
    if (to === v.partner && this.open(now)) {   // on the other days a treat is a gift: friendship and light, no points
      if (this.closed(now) && v.frozen === undefined) v.frozen = this.team(v);
      const k = v.sends++, r = this.mix(v.day * 13 + this.hash(to), k);
      if (k === 0 || r < this.replyOdds) { reply = r < this.replyOdds * this.replyRing ? 'ring' : 'rose'; v.back += this.gifts[reply].pts; }
      v.pts += g.pts * n; v.bond = Math.min(1e9, v.bond + g.pts * n + (reply ? this.gifts[reply].pts : 0));
    }
    v.log.unshift({ t: now, to, gift, n, msg: clean }); v.log = v.log.slice(0, 10);
    return { ok: true, intim: g.pts * n, lockExp: g.lock * n, gained: this.score(v) - before, reply, partner: to === v.partner, lockUp: this.lockLevel(v.lock).lv - lv0, msg: clean };
  },
  // ---- Aether Globe ----
  lockLevel(exp) { let lv = 0, left = exp; while (lv < this.lockMax && left >= (lv + 1) * this.lockStep) { left -= (lv + 1) * this.lockStep; lv++; } return { lv, into: left, need: lv < this.lockMax ? (lv + 1) * this.lockStep : 0 }; },
  lockBonus(lv) { return Object.fromEntries(Object.entries(this.lockStats).map(([k, n]) => [k, n * lv])); },
  bonus(save) { const v = save && save.vow; return v && Number.isInteger(v.lock) ? this.lockBonus(this.lockLevel(v.lock).lv) : {}; },
  buffOn(v, now = Date.now()) { return !!v && v.buff === this.day(now) ? this.expBuff : 0; },
  // ---- goals, shop, packs, drops, lanterns ----
  claimGoal(v, i) { const g = this.goals[i]; if (!g || v.goal.includes(i) || this.score(v) < g.at) return null; v.goal.push(i); return g; },
  // Adds the event's own items to v and returns the rest (bag items and gold) for the caller.
  take(v, give) { const rest = {}; for (const [k, n] of Object.entries(give || {})) { if (this.gifts[k]) v.gifts[k] = Math.min(9999, v.gifts[k] + n); else rest[k] = n; } return rest; },
  left(v, id) { const w = this.wares.find(x => x.id === id) || this.packs.find(x => x.id === id); return w ? Math.max(0, w.limit - (v.buys[id] || 0)) : 0; },
  // wallet = the save ({gold, scales}); pays the price and returns what the ware gives.
  buy(v, id, wallet, now = Date.now()) {
    const w = this.wares.find(x => x.id === id), p = this.packs.find(x => x.id === id); if (!w && !p) return { ok: false, err: 'ware' };
    if (!this.open(now)) return { ok: false, err: 'closed' };
    if (!this.left(v, id)) return { ok: false, err: 'limit' };
    const cost = w ? w.cost : { prisms: p.price };
    if ((cost.gold || 0) > wallet.gold) return { ok: false, err: 'gold' }; if ((cost.prisms || 0) > wallet.scales) return { ok: false, err: 'prisms' };
    wallet.gold -= cost.gold || 0; wallet.scales -= cost.prisms || 0; v.buys[id] = (v.buys[id] || 0) + 1;
    return { ok: true, give: w ? { [w.item]: w.n } : { ...p.give } };
  },
  off(p) { return Math.round((1 - p.price / p.was) * 100); },
  // A dungeon won on the day of the event (any kind, fought, not swept): the n-th win gives what `dropEvery` says, up to dropDaily a day.
  dropAt(n) { return Object.fromEntries(Object.entries(this.dropEvery).filter(([, k]) => n % k === 0).map(([id]) => [id, 1])); },
  drop(v, now = Date.now()) { if (!this.open(now) || v.drops >= this.dropDaily) return null; const got = this.dropAt(++v.drops); this.take(v, got); return got; },
  // A caught lantern: one small thing for the bag, up to the day's cap (then null: it is only for fun). `open(id)` = is that system open for her.
  lantern(v, gold, rnd = Math.random, open = () => true, now = Date.now()) {
    if (!this.paradeOn(now) || v.venue >= this.paradeCap) return null; v.venue++; if (gold) { if ((v.vg || 0) >= this.paradeGold) gold = false; else v.vg = (v.vg || 0) + 1; }
    const list = (gold ? this.goldLanterns : this.lanterns).filter(x => !x[3] || open(x[3])); let r = rnd() * list.reduce((a, x) => a + x[2], 0); const it = list.find(x => (r -= x[2]) < 0) || list[0]; return { [it[0]]: it[1] };
  },
  // ---- simulated AI couples and the daily ranking ----
  progress(d, now) { return Math.min(1, Math.max(0, (now - d * 864e5) / (this.closeHour * 36e5))); },
  other(n) { return typeof S !== 'undefined' && S && typeof heroNm === 'function' && n.toLowerCase() === String(heroNm()).toLowerCase() ? 'Linnet' : n; },   // nobody else carries her own name
  couples(d, now = Date.now()) {
    // Every AI adventurer is in at most one pair a day: a shuffled name list, taken two by two.
    const f = this.progress(d, now), order = this.aiNames.map((_, i) => i).sort((a, b) => this.mix(d * 7 + 1, a) - this.mix(d * 7 + 1, b));
    return Array.from({ length: this.aiCouples }, (_, i) => ({ names: [this.other(this.aiNames[order[2 * i]]), this.other(this.aiNames[order[2 * i + 1]])], ai: true,
      score: Math.round((300 + Math.pow(this.mix(d * 7 + 3, i), 1.8) * 16000) * Math.pow(f, .8)) }));
  },
  // Twenty slots: 1-3 need topNeed, 4-20 need rankNeed. Couples that miss the top need fill the slots from 4 on.
  board(d, now = Date.now(), mine = null) {
    const all = this.couples(d, now); if (mine && mine.score > 0) all.push(mine);
    all.sort((a, b) => b.score - a.score || (a.me ? 1 : 0) - (b.me ? 1 : 0));
    const top = all.filter(c => c.score >= this.topNeed).slice(0, this.topSlots), rest = all.filter(c => !top.includes(c) && c.score >= this.rankNeed).slice(0, this.slots - this.topSlots);
    return Array.from({ length: this.slots }, (_, i) => ({ no: i + 1, need: i < this.topSlots ? this.topNeed : this.rankNeed, couple: i < this.topSlots ? top[i] || null : rest[i - this.topSlots] || null }));
  },
  rankOf(score, d, now = this.closeAt(d)) { const row = this.board(d, now, { me: true, score }).find(r => r.couple && r.couple.me); return row ? row.no : 0; },
  valid(v) {
    const int = (n, m = 1e9) => Number.isInteger(n) && n >= 0 && n <= m, obj = o => !!o && typeof o === 'object' && !Array.isArray(o), id = x => typeof x === 'string' && /^[a-z]{1,16}$/.test(x);
    const allBuys = [...this.wares, ...this.packs];
    return obj(v) && Number.isInteger(v.period) && Number.isInteger(v.day) && (v.partner === null || id(v.partner)) && int(v.bond) && int(v.pts) && int(v.back) && int(v.sends, 1e5)
      && (v.frozen === undefined || int(v.frozen)) && (v.moved === undefined || v.moved === true) && obj(v.gifts) && this.giftIds.every(k => int(v.gifts[k], 9999)) && Object.keys(v.gifts).length === 3 && int(v.crystal, 1e6) && int(v.lock)
      && Array.isArray(v.goal) && new Set(v.goal).size === v.goal.length && v.goal.every(i => int(i, this.goals.length - 1))
      && obj(v.buys) && Object.entries(v.buys).every(([k, n]) => { const w = allBuys.find(x => x.id === k); return !!w && int(n, w.limit); })
      && int(v.drops, this.dropDaily) && int(v.venue, this.paradeCap) && (v.vg === undefined || int(v.vg, this.paradeGold)) && Number.isInteger(v.paid) && Number.isInteger(v.buff)
      && (v.last === null || obj(v.last) && Number.isInteger(v.last.day) && int(v.last.rank, this.slots) && int(v.last.score))
      && (typeof FestQuiz === 'undefined' || FestQuiz.valid(v)) && (typeof Pinata === 'undefined' || Pinata.valid(v)) && (v.inv === undefined || Number.isInteger(v.inv))
      && (v.sh === undefined || obj(v.sh) && Number.isInteger(v.sh.d) && id(v.sh.p) && int(v.sh.s))
      && Array.isArray(v.log) && v.log.length <= 10 && v.log.every(l => obj(l) && Number.isFinite(l.t) && id(l.to) && !!this.gifts[l.gift] && int(l.n, this.sendMax) && typeof l.msg === 'string' && l.msg.length <= this.msgMax);
  }
};

// VOW_UI
let vowTab = 'main', vowTimer = 0, vowSel = { gift: 'rose', n: 1, to: '', msg: '' }, vowFind = 'Friends';
const vwFolk = () => (typeof WonderGear !== 'undefined' ? WonderGear.socialById : {}) || {};
function vwName(id) { return id === 'me' ? heroNm() : vwFolk()[id]?.name || id; }
function vwFace(id) { return typeof folkFace === 'function' ? folkFace(id) : ''; }
function vwIco(k, cls = '') { const n = Vow.icons.indexOf(k); return `<i class="vw-ico ${cls}" style="background-position:${(n % 4) / 3 * 100}% ${Math.floor(n / 4) * 100}%"></i>`; }
function vwNav(n) { return `<i class="vw-nico" style="background-position:${(n % 3) / 2 * 100}% ${Math.floor(n / 3) * 100}%"></i>`; }
function vwTile(k, n) {
  if (Vow.icons.includes(k)) return `<span class="vw-tile" title="${Vow.names[k]}">${vwIco(k)}<b>${fmt(n)}</b></span>`;
  if (k === 'gold') return `<span class="vw-tile">${uiIcon('gold')}<b>${fmt(n)}</b></span>`;
  const it = WonderGear.bagItemById[k]; return `<span class="vw-tile" title="${it ? it.name : k}">${typeof bagIcon === 'function' ? bagIcon(k) : ''}<b>${fmt(n)}</b></span>`;
}
function vwTiles(give) { if (typeof bagArtVars === 'function') bagArtVars(); return Object.entries(give || {}).map(([k, n]) => vwTile(k, n)).join(''); }
function vwClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)); return String(Math.floor(s / 3600)).padStart(2, '0') + ':' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
// time left today, or the time until the next event
function vowLeftLabel(now = Date.now()) { const s = Math.max(0, (Vow.open(now) ? Vow.ends(Vow.day(now)) : Vow.next(now)) - now) / 1000, d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600); return d ? d + 'd ' + h + 'h' : h + 'h ' + Math.floor(s % 3600 / 60) + 'm'; }
// "Saturday", or "tomorrow" / the date of an extra day
function vowNextDay(now = Date.now()) { const n = Vow.next(now); return Vow.day(n) - Vow.day(now) === 1 ? 'tomorrow' : 'on ' + new Date(n).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }); }
function vowShut() { return `Two Wings opens ${vowNextDay()}, in ${vowLeftLabel()}.`; }
function vowCountText(now = Date.now()) { if (!Vow.open(now)) return 'Opens ' + vowNextDay(now) + ' · in ' + vowLeftLabel(now); return Vow.closed(now) ? 'Ranking closed · the day ends in ' + vwClock(Vow.ends(Vow.day(now)) - now) : 'Today only · ranking closes in ' + vwClock(Vow.closeAt(Vow.day(now)) - now); }
// State with the clock applied; a closed day's ranking reward is mailed once (treats go straight to S.vow).
function vowState() {
  if (typeof fqLate === 'function' && S.vow && Vow.valid(S.vow)) fqLate();
  const { v, due, late } = Vow.roll(S.vow, Date.now()); S.vow = v;
  if (due) {
    const rest = Vow.take(v, due.give), mail = {}; for (const [k, n] of Object.entries(rest)) if (WonderGear.bagItemById[k]) mail[k] = Math.min(99, n);
    const label = due.rank ? 'No.' + due.rank : 'taking part';
    if (WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Two Wings: ' + label, from: 'Wind Courier', text: 'The pairs of the day are counted. Your place: ' + label + ' (' + fmt(due.score) + ' Wing Points). Treats went straight to your gift pouch.', items: mail });
    else for (const [k, n] of Object.entries(rest)) WonderGear.bagAdd(S, k, n);
    if (WonderGear.socialNote) WonderGear.socialNote(S, 'Two Wings: reward for ' + label + ' sent by mail.');
    if (typeof toast === 'function') toast('Two Wings reward (' + label + ') sent by mail');
    if (due.rank === 1 && typeof titleGrant === 'function') titleGrant('sweetheart');
  }
  for (const g of late) { vowPay(g.give); }
  return v;
}
// The ranking has closed: the first pair invites everybody, by letter, with a small present (once a day of the event; from home()).
function vowInvitation(now = Date.now()) {
  const d = Vow.day(now); if (!Vow.isOpen(d) || S.vow?.inv === d || !WonderGear.mailGift || !Vow.closed(now) || now > d * 864e5 + Vow.parade[1] * 6e4 || typeof Unlocks !== 'undefined' && !Unlocks.open(S, 'vow')) return; const v = vowState(), p = prdPairs(now)[0]; if (!p) return; v.inv = d;
  WonderGear.mailGift(S, { title: 'Come to our parade!', from: p.names.join(' \u2726 '), text: `We won Two Wings today and want to celebrate with you. The ship comes at ${Vow.clock(Vow.parade[0])} server time: lanterns, a quiz and piñatas for everybody.`, items: { petTreat: 5 } }); save();
}
function vowPay(give) { const rest = Vow.take(S.vow, give); for (const [k, n] of Object.entries(rest)) { if (k === 'gold') S.gold += n; else WonderGear.bagAdd(S, k, n); } }
function vowStop() { clearInterval(vowTimer); vowTimer = 0; if (typeof paradeStop === 'function') paradeStop(); }
function vowTick() {
  if (screen !== 'vow') return vowStop();
  const v = S.vow, now = Date.now(); if (!v) return;
  if (v.day !== Vow.day(now) || (Vow.closed(now) && v.paid !== v.day)) return showVow();
  const c = document.querySelector('.vw-count'), x = vowCountText(now); if (c && c.textContent !== x) c.textContent = x;
}
function vowChrome(title, sub, body, extra = '') {
  const v = S.vow, tabs = [['main', 'Pair', 0], ['goal', 'Goals', 1], ['ceremony', 'Balloon', 2], ['test', 'Treats', 3], ['witness', 'Parade', 4]];
  const goalDot = Vow.goals.some((g, i) => Vow.score(v) >= g.at && !v.goal.includes(i));
  return `<section class="vw-room vw-tab-${vowTab}" style="--vwbg:url('${artPath('comp-vow-bg')}');--vwico:url('${artPath('comp-vow-icons')}');--vwnav:url('${artPath('comp-vow-nav')}');--vwbadge:url('${artPath('comp-vow-badges')}')">
   <div class="vw-top"><span class="vw-chip">${vwIco('point')}<span class="vw-lab">My Points:</span> <b>${fmt(Vow.score(v))}</b></span><span class="vw-wallet"><span>${uiIcon('gold')}${fmt(S.gold)}</span><span><img src="${artPath('ui-prism')}" alt="">${fmt(S.scales)}</span></span></div>
   <h1 class="vw-title">${title}</h1>${sub ? `<div class="vw-ribbon">${sub}</div>` : ''}<div class="vw-count">${vowCountText()}</div>
   <button class="vw-help" aria-label="Rules" onclick="vowRules()">${denPlain}?</button>${body}${extra}
   <div class="vw-nav"><button data-back aria-label="Back" onclick="go('home')">‹</button>${tabs.map(([id, t, n]) => `<button class="${vowTab === id ? 'on' : ''}" onclick="vowGo('${id}')">${denPlain}${vwNav(n)}<small>${t}</small>${id === 'goal' && goalDot || id === 'witness' && vowTab !== 'witness' && Vow.paradeOn() && v.venue < Vow.paradeCap ? '<em></em>' : ''}</button>`).join('')}</div></section>`;
}
// The atlases as CSS variables on the page root, so pop-ups (outside the room) can use them too.
function vowArtVars() { const r = document.documentElement; if (!r?.style?.setProperty) return; for (const [k, id] of [['--vwico', 'comp-vow-icons'], ['--vwnav', 'comp-vow-nav'], ['--vwbadge', 'comp-vow-badges'], ['--prl', 'parade-lanterns'], ['--fqban', 'parade-quizban'], ['--fqbrd', 'parade-quizboards'], ['--fsign', 'parade-signs'], ['--fplq', 'parade-plaque']]) r.style.setProperty(k, `url('${artPath(id)}')`); }
function vowGo(tab) { if (tab === 'bond') return vowBondPop(); if (tab === 'shop') return vowShopPop(); vowTab = tab; if (typeof screenChangedAt !== 'undefined') screenChangedAt = Date.now(); showVow(); }
function showVow() {
  const v = vowState(); save(); vowStop(); vowArtVars();
  if (vowTab === 'goal') vowGoal(v); else if (vowTab === 'ceremony') vowCeremony(v); else if (vowTab === 'test') vowTest(v); else if (vowTab === 'witness') vowWitness(v);
  else if (vowTab === 'venue') paradeView(); else vowMain(v);
  if (vowTab !== 'venue') vowTimer = setInterval(vowTick, 1000);
}
// The four buttons under the main page all open pop-ups in the same .vp style (user: "some say coming soon, some
// change the page - clean it up, make them consistent").
function vowSubTabs() {
  return `<div class="vw-subs">${[['Our Globe', 'vowBondPop()'], ['Change Pair', 'vowTransferPop()'], ['Gift Shop', 'vowShopPop()'], ['Rewards', 'vowRewards()']]
    .map(([t, f]) => `<button onclick="${f}">${denPlain}${t}</button>`).join('')}</div>`;
}
function vowListScroll(el) { el.parentElement?.classList.toggle('end', el.scrollTop + el.clientHeight >= el.scrollHeight - 4); }
function vowMain(v) {
  const now = Date.now(), open = Vow.open(now), d = Vow.period(now), me = open ? Vow.score(v) : 0, mine = open && v.partner ? { me: true, names: [heroNm(), vwName(v.partner)], score: me } : null, rows = Vow.board(d, open ? now : Vow.closeAt(d), mine);
  const list = rows.map(r => { const c = r.couple, badge = r.no <= 3 ? `<i class="vw-badge" style="background-position:${(r.no - 1) * 50}% 0"><b>${r.no}</b></i>` : `<i class="vw-no">No.${r.no}</i>`;
    return `<div class="vw-row ${c?.me ? 'me' : ''} ${r.no <= 3 ? 'top' : ''}">${badge}<div><b>${c ? esc(c.names[0]) + ' <u>✦</u> ' + esc(c.names[1]) + (c.ai ? ' <small>AI</small>' : '') : 'Free place'}</b><span>${c ? fmt(c.score) + ' pts' : 'From ' + fmt(r.need) + ' points'}</span></div></div>`; }).join('');
  const body = `<div class="vw-stage"><img class="vw-hero" src="${reinaLookPath(false)}" alt="Reina">${v.partner ? `<span class="vw-pair">${vwFace(v.partner)}<b>${esc(vwName(v.partner))} <small>AI</small></b></span>` : ''}</div>
   <button class="vw-gift" onclick="vowRewards()">${denPlain}${vwNav(5)}<small>Rewards</small></button>
   <div class="vw-board"><div class="vw-bhead"><b>${open ? "Today's pairs" : 'Pairs of the last time'}</b><small>Swipe to see all ${rows.length}</small></div><div class="vw-list" onscroll="vowListScroll(this)">${list}</div><i class="vw-more">▾</i>
    <div class="vw-mine">${!open ? 'Opens ' + vowNextDay(now) : mine ? (() => { const r = rows.find(x => x.couple?.me); return r ? `<b>No.${r.no}</b> You ✦ ${esc(vwName(v.partner))} · ${fmt(me)} pts` : `Not ranked yet · ${fmt(me)} / ${fmt(Vow.rankNeed)} pts`; })() : 'Choose a friend to join the ranking'}</div></div>
   <div class="vw-cta"><button class="vw-big" onclick="vowFindPop()">${denPlain}${v.partner ? 'With ' + esc(vwName(v.partner)) : 'Find a Friend'}${v.partner || !open ? '' : '<em></em>'}</button><button class="vw-big" onclick="vowSendPop()">${denPlain}Send a Gift</button></div>${vowSubTabs()}`;
  $('#main').innerHTML = vowChrome('Two Wings', 'One wing is yours, one is your friend’s', body);
}
function vowGoal(v) {
  const sc = Vow.score(v), now = Date.now(), open = Vow.open(now), closed = Vow.closed(now);
  const rows = Vow.goals.map((g, i) => { const got = v.goal.includes(i), ok = sc >= g.at;
    const btn = got ? '<span class="vw-stamp done">Claimed</span>' : ok ? `<button class="vw-claim" onclick="vowClaimGoal(${i})">${denPlain}Claim</button>` : closed && open ? '<span class="vw-stamp miss">Next time</span>' : `<span class="vw-prog">${fmt(sc)}/${fmt(g.at)}</span>`;
    return `<div class="vw-card"><h3>${fmt(g.at)} Wing Points</h3><div class="vw-cbody"><div class="vw-tiles">${vwTiles(g.give)}</div>${btn}</div></div>`; }).join('');
  $('#main').innerHTML = vowChrome('Goals of the Day', 'Your points and your friend’s together', `<div class="vw-cards">${rows}</div>`);
}
function vowClaimGoal(i) {
  const g = Vow.claimGoal(S.vow, i); if (!g) return; vowPay(g.give); save(); showVow(); bagArtVars?.();
  resultShow({ win: true, title: 'Goal reached!', kicker: fmt(g.at) + ' Wing Points', stars: null, body: `<div class="vw-tiles vw-res">${vwTiles(g.give)}</div>`, buttons: [['Lovely', 'gold', '']] });
}
function vowCeremony(v) {
  const open = Vow.open(), eur = vowPay2 === 'eur', rows = eur ? Vow.euros.map(p => `<div class="vw-card"><h3>${p.name}</h3><div class="vw-cbody eur"><div class="vw-tiles">${vwTiles(p.give)}</div>
     <button class="vw-price" ${open ? '' : 'disabled'} onclick="vowEurAsk('${p.id}')">${denPlain}${open ? `<span>${euro(p.eur)}</span>` : 'Opens ' + vowNextDay()}</button></div></div>`).join('') : Vow.packs.map((p, i) => { const left = Vow.left(v, p.id);
    return `<div class="vw-card"><h3>${p.name} <small>· ${left} left today</small></h3><div class="vw-cbody"><i class="vw-off"><b>-${Vow.off(p)}%</b></i><div class="vw-tiles">${vwTiles(p.give)}</div>
     <button class="vw-price" ${left && open ? '' : 'disabled'} onclick="vowBuy('${p.id}')">${denPlain}${!open ? 'Opens ' + vowNextDay() : left ? `<span><img src="${artPath('ui-prism')}" alt="">${fmt(p.price)}</span><s>${fmt(p.was)}</s>` : 'Sold out'}</button></div></div>`; }).join('');
  $('#main').innerHTML = vowChrome('Gift Balloon', 'It lands once a week', `<img class="vw-shrine" src="${artPath('comp-vow-shrine')}" alt=""><div class="vw-payby">${[['prisms', 'For prisms'], ['eur', 'For euros']].map(([k, t]) => `<button class="fst-s ${vowPay2 === k ? 'on' : ''}" onclick="vowPay2='${k}';showVow()">${denPlain}<b>${t}</b></button>`).join('')}</div><div class="vw-cards">${rows}</div>`);
}
let vowPay2 = 'prisms';
function vowEurAsk(id) {
  const p = Vow.euros.find(x => x.id === id); if (!p) return; if (!Vow.open()) return toast(vowNo('closed')); const w = Vow.worth(p.give);
  popup(`<div class="vp vp-eur"><h2>${p.name}</h2><div class="vw-tiles">${vwTiles(p.give)}</div><p><b>${fmt(w)}</b> Wing Points when you give it all to your friend, ${fmt(w * Vow.mutual)} once your friend has given something too.</p><p class="yd-eur"><b>${euro(p.eur)}</b></p><p class="yd-why">Payment is not connected yet.</p>${wowTestPay() ? `<div class="den-actions"><button class="den-gold" onclick="vowEurPay('${id}')">${denPlain}Test purchase</button></div>` : ''}</div>`);
}
function vowEurPay(id) { const p = Vow.euros.find(x => x.id === id); if (!p || !wowTestPay() || !Vow.open()) return; vowPay(p.give); if (typeof cuPaid === 'function') cuPaid(p.eur); save(); $('#modal').close(); showVow(); toast('Added to your pouch'); }
const vowNo = err => ({ closed: vowShut(), limit: 'Sold out for today', gold: 'Not enough gold', prisms: 'Not enough prisms', ring: 'You have no Moon Tea' }[err] || 'Cannot buy');
function vowBuy(id) {
  const r = Vow.buy(S.vow, id, S); if (!r.ok) return toast(vowNo(r.err));
  vowPay(r.give); save(); showVow(); toast('Bought · added to your pouch and bag');
}
function vowTest(v) {
  const open = Vow.open(), n = open ? v.drops : 0, every = k => k === 1 ? 'Every win' : k * 2 === Vow.dropDaily ? `Win ${k} and ${k * 2}` : `Every ${k}th win`;
  const body = `<div class="vw-parch"><b class="vw-tag">Win dungeons, find treats</b><p>The first ${Vow.dropDaily} wins of the day bring something for your friend: Guardian Hunt, the halls, material dungeons, EXP Forest.</p>
   <div class="vw-wins"><span class="vp-bar"><u style="width:${n / Vow.dropDaily * 100}%"></u></span><b>${n}/${Vow.dropDaily}</b></div>
   <div class="vw-drops">${Vow.giftIds.map(k => `<span class="vw-dcard c-${Vow.gifts[k].card}">${vwIco(k)}<small>${Vow.gifts[k].name}</small><em>${every(Vow.dropEvery[k])}</em></span>`).join('')}</div>
   ${open ? `<button class="vw-go" onclick="go('dungeons')">${denPlain}To the dungeons</button>` : `<p class="vw-shut">${vowShut()}</p>`}</div>`;
  $('#main').innerHTML = vowChrome('Treats', 'Found in dungeons, given to friends', body);
}
// The parade's page: the ship with the winners (a tap = the Festival Pier) and ONE sign: wishes, lanterns and quiz are one evening (user 2026-12-29). No plates, no small print: words are letters, buttons painted signs.
function vowWitness(v) {
  const now = Date.now(), buff = Vow.buffOn(v), on = Vow.paradeOn(now), d = Vow.day(Vow.paradeNext(now)) - Vow.day(now);
  const body = `<button class="prd-pic" aria-label="The best pairs on the ship" onclick="pierOpen('vow')" style="background-image:url('${artPath('parade-wide')}')">${denPlain}<canvas id="prdPort"></canvas></button><div class="prd-doors">${on
    ? `<button class="fst-b" onclick="vowGo('venue')">${denPlain}<b>To the parade</b></button>`
    : `<p class="fst-t">The parade begins ${d ? d === 1 ? 'tomorrow' : 'on Saturday' : 'today'} at ${Vow.clock(Vow.parade[0])} server time,<br>in ${vowUntil(Vow.paradeNext(now) - now)}</p>`}</div>`;
  $('#main').innerHTML = vowChrome('Evening Parade', buff ? `EXP +${buff}% is active today!` : on || !Vow.open(now) ? 'The best pairs invite everybody' : 'After the ranking closes', body); prdPort();
}
function vowUntil(ms) { const m = Math.max(1, Math.ceil(ms / 6e4)), h = Math.floor(m / 60), d = Math.floor(h / 24); return d ? d + 'd ' + h % 24 + 'h' : h ? h + 'h ' + m % 60 + 'm' : m + 'm'; }
function vpHead(t) { return `<div class="vp-head"><h2>${t}</h2></div>`; }
function vpPair(v, sub) { const p = v.partner; return `<div class="vp-pair"><span class="vp-face me">${portrait('reina')}</span><i>✦</i><span class="vp-face">${p ? vwFace(p) : '<b class="vp-q">?</b>'}</span><p><b>${p ? esc(heroNm()) + ' &amp; ' + esc(vwName(p)) : 'No pair yet'}</b><small>${sub}</small></p></div>`; }
function vowBondPop() {
  const v = vowState(), p = v.partner, lk = Vow.lockLevel(v.lock), now = Vow.lockBonus(lk.lv), next = Vow.lockBonus(Math.min(Vow.lockMax, lk.lv + 1));
  popup(`<div class="vp vp-bond">${vpHead('Aether Globe')}
   <div class="vp-lock">${vwIco('lock', 'big')}<div><b>Lv. ${lk.lv}</b><span class="vp-bar"><u style="width:${lk.need ? lk.into / lk.need * 100 : 100}%"></u></span><small>${lk.need ? fmt(lk.into) + ' / ' + fmt(lk.need) + ' light to Lv. ' + (lk.lv + 1) : 'Highest level'}</small></div></div>
   <div class="vp-stats">${Object.keys(Vow.lockStats).map(k => `<span><small>${{ attack: 'ATK', health: 'HP', defense: 'DEF' }[k]}</small><b>+${fmt(now[k])}</b>${lk.lv < Vow.lockMax ? `<em>▲ ${fmt(next[k])}</em>` : ''}</span>`).join('')}</div>
   <p class="vp-lead">Every treat you give fills it with light, for good.</p>
   ${p ? `<div class="vp-row"><span>Friendship with ${esc(vwName(p))}</span><span class="vp-hearts big">${vowHearts(p)}</span></div>` : ''}
   <button class="vp-wide" onclick="vowSendPop()">${denPlain}Send a Gift</button></div>`);
}
let vowMoveTo = '';
function vowTransferPop() {
  const v = vowState(), soc = WonderGear.socialState ? WonderGear.socialState(S) : { friends: [] }, p = v.partner;
  if (!p) return Vow.open() ? vowFindPop() : popup(`<div class="vp">${vpHead('Change Pair')}<p class="vp-lead">${vowShut()} Then you choose a friend for the day.</p></div>`);
  const ids = vowAll().filter(id => id !== p); if (!ids.includes(vowMoveTo)) vowMoveTo = ids.find(id => soc.friends.includes(id)) || ids[0] || '';
  const c = Vow.transferCost;
  popup(`<div class="vp vp-move">${vpHead('Change Pair')}${vpPair(v, v.moved ? 'Already changed today' : 'You can change once')}
   ${v.moved ? '<p class="vp-empty">You have already changed your pair in this event. Next time you choose freely again.</p>' : `<p class="vp-lead">Your points stay. The new friend has not given anything yet.</p>
   <div class="vp-who">${ids.map(id => `<button class="${id === vowMoveTo ? 'on' : ''}" onclick="vowMoveTo='${id}';vowTransferPop()">${denPlain}${vwFace(id)}<small>${esc(vwName(id))}</small></button>`).join('')}</div>
   <div class="vp-two">
    <button class="vp-pay" onclick="vowTransfer('ring')">${denPlain}<span>${vwIco('ring')}${fmt(c.ring)}</span><small>you have ${fmt(v.gifts.ring)}</small></button>
    <button class="vp-pay alt" onclick="vowTransfer('prisms')">${denPlain}<span><img src="${artPath('ui-prism')}" alt="">${fmt(c.prisms)}</span><small>you have ${fmt(S.scales || 0)}</small></button></div>`}</div>`);
}
function vowTransfer(pay) {
  const r = Vow.transfer(S.vow, vowMoveTo, pay, S); if (!r.ok) return toast({ once: 'Already changed in this event', who: 'Choose a friend' }[r.err] || vowNo(r.err));
  if (WonderGear.socialNote) WonderGear.socialNote(S, 'Two Wings: you fly with ' + vwName(vowMoveTo) + ' now.');
  save(); document.querySelector('#modal')?.close?.(); showVow(); toast(vwName(vowMoveTo) + ' (AI) flies with you now');
}
function vowShopPop() {
  const v = vowState(), open = Vow.open();
  const rows = Vow.wares.map(w => { const left = Vow.left(v, w.id), [ck, cn] = Object.entries(w.cost)[0], cur = ck === 'gold' ? uiIcon('gold') : `<img src="${artPath('ui-prism')}" alt="">`, g = Vow.gifts[w.item];
    return `<div class="vp-card"><span class="vp-gico c-${g ? g.card : 'b'}">${vwIco(w.item, 'big')}</span><div class="vp-info"><b>${Vow.names[w.item]}</b><span class="vp-tag">+${fmt(g.pts)} points</span><span class="vp-tag">${left} left today</span></div><button class="vp-invite vp-price" ${left && open ? '' : 'disabled'} onclick="vowBuyPop('${w.id}')">${denPlain}${left ? `<span>${cur}${fmt(cn)}</span>` : 'Sold out'}</button></div>`; }).join('');
  popup(`<div class="vp vp-shop">${vpHead('Gift Shop')}<div class="vp-own">${Vow.giftIds.map(k => `<span>${vwIco(k)}<b>${fmt(v.gifts[k])}</b></span>`).join('')}</div>
   <div class="vp-list">${rows}</div><p class="vp-lead">${open ? `${Vow.freeRoses} Star Candies are free on the day. Dungeons bring more.` : vowShut()}</p></div>`);
}
function vowBuyPop(id) {
  const r = Vow.buy(S.vow, id, S); if (!r.ok) return toast(vowNo(r.err));
  vowPay(r.give); save(); vowShopPop(); toast('Bought!');
}
function vowRules() {
  vowArtVars(); const pic = k => `<span style="display:grid;place-items:center">${vwIco(k, 'big')}</span>`;
  howPop('Two Wings', [
    [pic('badge'), 'Choose a friend', 'You two are a pair for the day.'],
    [pic('box'), 'Win dungeons', `The first ${Vow.dropDaily} wins bring treats.`],
    [pic('ring'), 'Give each other', 'When both give, points count double.']],
    `Every Saturday. At ${Vow.closeHour}:00 server time the ranking closes, at ${Vow.clock(Vow.parade[0])} the parade begins: lanterns, quiz, piñatas.`);
}
function vowRewards() {
  const v = S.vow, rank = Vow.score(v) ? Vow.open() ? Vow.rankOf(Vow.score(v), v.day, Date.now()) : 0 : 0;
  const rows = Vow.ranks.map(t => [t.from === t.to ? 'No.' + t.from : 'No.' + t.from + '–' + t.to, t.give, t.from]).concat([['From ' + fmt(Vow.partNeed), Vow.part.give, 99]]);
  popup(`<div class="vp vp-rew">${vpHead('Rewards')}<div class="vp-pair one"><p><b>${Vow.open() ? 'Your place now: ' + (rank ? 'No.' + rank : 'not ranked') : 'Opens ' + vowNextDay()}</b><small>Sent by mail after ${Vow.closeHour}:00 server time${v.last ? ' · last time: ' + (v.last.rank ? 'No.' + v.last.rank : 'not ranked') + ', ' + fmt(v.last.score) + ' pts' : ''}</small></p></div>
   <div class="vp-list">${rows.map(([t, g, n]) => `<div class="vp-card rw ${n <= 3 ? 'top t' + n : ''}"><span class="vp-rank">${n <= 3 ? `<i class="vw-badge" style="background-position:${(n - 1) * 50}% 0"></i>` : ''}<b>${t}</b></span><div class="vw-tiles">${vwTiles(g)}</div></div>`).join('')}</div></div>`);
}
// Find a Friend: anybody may be the other wing (user: "a friendship; two girlfriends or two friends as well"). Friends, guild members, every other AI adventurer.
const VOW_TAGS = { nyra: 'Bright archer · likes adventures', briar: 'Gentle herbalist · likes Moon Tea', wren: 'Merry songbird · likes Star Candy', juno: 'Proud sky-rider · likes races', lumi: 'Dreamy stargazer · likes quiet evenings',
  kael: 'Gallant knight · likes Festival Baskets', pip: 'Cheerful tinkerer · likes Star Candy', orin: 'Silver-haired sage · likes Moon Tea', vesper: 'Mysterious ranger · likes moonlit walks', thane: 'Quiet wanderer · likes quiet evenings' };
function vowAll() { return Object.keys(vwFolk()); }
function vowHearts(id) { const soc = WonderGear.socialState ? WonderGear.socialState(S) : { hearts: {} }, h = (soc.hearts?.[id] || 0) / 100; return Array.from({ length: 5 }, (_, i) => `<i class="${h >= i + 1 ? 'on' : h > i ? 'half' : ''}">♥</i>`).join(''); }
function vowFindPop(tab = vowFind) {
  const v = vowState(), soc = WonderGear.socialState ? WonderGear.socialState(S) : { friends: [] }, g = WonderGear.guildState ? WonderGear.guildState(S) : null, open = Vow.open();
  if (!['Friends', 'Guild', 'Others'].includes(tab)) tab = 'Friends'; vowFind = tab;
  const all = vowAll(), friends = soc.friends.filter(id => all.includes(id)), guild = (g ? g.members : []).filter(id => all.includes(id));
  const ids = tab === 'Friends' ? friends : tab === 'Guild' ? guild : all.filter(id => !friends.includes(id));
  const lv = id => Math.max(1, (typeof level === 'function' ? level() : 1) + (vwFolk()[id]?.lv || 0));
  const empty = tab === 'Guild' && !g ? 'Join a guild to meet its members.' : 'No one here yet. Look among the others.';
  const list = ids.length ? ids.map(id => `<div class="vp-card ${v.partner === id ? 'is' : ''}"><span class="vp-face">${vwFace(id)}</span><div class="vp-info"><b>${esc(vwName(id))}<small>AI</small><em>Lv. ${lv(id)}</em></b><span class="vp-hearts">${vowHearts(id)}</span><span class="vp-tag">${VOW_TAGS[id] || 'Brave adventurer'}</span></div>${v.partner === id ? '<span class="vp-bonded">✦ Your pair</span>' : `<button class="vp-invite" ${v.partner || !open ? 'disabled' : ''} onclick="vowInvite('${id}')">${denPlain}Invite</button>`}</div>`).join('')
    : `<p class="vp-empty">${empty}</p>`;
  popup(`<div class="vp vp-find">${vpHead('Find a Friend')}${v.partner ? vpPair(v, open ? 'Your pair for today' : 'Your last pair') : `<p class="vp-lead">${open ? 'Choose who flies with you today.' : vowShut()}</p>`}
   <div class="vp-tabs three">${['Friends', 'Guild', 'Others'].map(t => `<button class="${t === tab ? 'on' : ''}" onclick="vowFindPop('${t}')">${denPlain}${t}</button>`).join('')}</div>
   <div class="vp-list">${list}</div></div>`);
}
function vowInvite(id, ok) {
  if (!Vow.open()) return toast(vowShut()); if (S.vow.partner || !vwFolk()[id]) return; const c = Vow.transferCost;
  if (!ok) return sureAsk('Fly with ' + esc(vwName(id)) + '?', [['know', `One friend for this event. It ends in ${vowLeftLabel()}.`], ['know', `Changing later: once, for ${c.ring} Moon Tea or ${fmt(c.prisms)} prisms.`]], 'Invite', () => vowInvite(id, true), { back: () => vowFindPop() });
  toast('Invitation sent to ' + vwName(id) + '…'); setTimeout(() => vowAccept(id), 1200); }
function vowAccept(id) {
  if (!Vow.bond(S.vow, id)) return; if (WonderGear.socialNote) WonderGear.socialNote(S, vwName(id) + ' flies with you today (Two Wings).');
  save(); if (screen === 'vow') { document.querySelector('#modal')?.close?.(); showVow(); } toast(vwName(id) + ' (AI) accepted! You are a pair now.');
}
// Send a Gift: she and the friend at the top (tap a face to choose; the pair first, then all friends), three treats, a note, a stepper and Send with the points it earns.
function vowSendPop() {
  const v = vowState(), open = Vow.open(), soc = WonderGear.socialState ? WonderGear.socialState(S) : { friends: [] }, all = vowAll(), who = [...new Set([v.partner, ...soc.friends.filter(id => all.includes(id))].filter(Boolean))];
  if (!who.includes(vowSel.to)) vowSel.to = v.partner || who[0] || '';
  const k = vowSel.gift, g = Vow.gifts[k], have = v.gifts[k] || 0; vowSel.n = Math.max(1, Math.min(vowSel.n, Math.max(1, have), Vow.sendMax));
  const cards = Vow.giftIds.map(id => { const x = Vow.gifts[id]; return `<button class="vp-gift c-${x.card} ${k === id ? 'on' : ''}" onclick="vowPick('${id}')">${denPlain}<em>×${fmt(v.gifts[id])}</em>${vwIco(id, 'big')}<b>${x.name}</b><small>+${fmt(x.pts)} points</small><small>Globe +${x.lock}</small></button>`; }).join('');
  const pair = vowSel.to && vowSel.to === v.partner && open, pts = pair ? g.pts * vowSel.n * Vow.mutual : 0;
  popup(`<div class="vp vp-send">${vpHead('Send a Gift')}
   <div class="vp-pair"><span class="vp-face me">${portrait('reina')}</span><i>✦</i><span class="vp-face">${vowSel.to ? vwFace(vowSel.to) : '<b class="vp-q">?</b>'}</span><p><b>${vowSel.to ? 'To ' + esc(vwName(vowSel.to)) : 'No friends yet'}</b><small>${vowSel.to ? (pair ? 'Your pair · points ×' + Vow.mutual : 'Friendship grows') : 'Add a friend first'}</small></p></div>
   ${who.length > 1 ? `<div class="vp-who">${who.map(id => `<button class="${id === vowSel.to ? 'on' : ''}" onclick="vowSel.to='${id}';vowSendPop()">${denPlain}${vwFace(id)}<small>${esc(vwName(id))}${id === v.partner ? ' ✦' : ''}</small></button>`).join('')}</div>` : ''}
   <div class="vp-gifts">${cards}</div>
   <label class="vp-note"><span>✎</span><input id="vwMsg" maxlength="${Vow.msgMax}" placeholder="Write a few words…" value="${esc(vowSel.msg)}" oninput="vowSel.msg=this.value;const c=document.querySelector('#vwMsgN');if(c)c.textContent=this.value.length+'/${Vow.msgMax}'"><small id="vwMsgN">${vowSel.msg.length}/${Vow.msgMax}</small></label>
   <div class="vp-foot"><div class="vp-step"><button onclick="vowQty(-1)">${denPlain}−</button><b id="vwN">${vowSel.n}</b><button onclick="vowQty(1)">${denPlain}+</button></div>
    <button class="vp-send" ${!vowSel.to || !have ? 'disabled' : ''} onclick="vowSend()">${denPlain}<span>Send</span><small>${have ? '+' + fmt(pts || g.pts * vowSel.n) + (pts ? ' points' : ' friendship') : 'None left: win dungeons'}</small></button></div></div>`);
}
function vowPick(k) { vowSel.gift = k; vowSel.n = 1; vowSendPop(); }
function vowQty(d) { const have = S.vow.gifts[vowSel.gift] || 0, n = Math.max(1, Math.min(Vow.sendMax, Math.max(1, have), vowSel.n + d)); if (n !== vowSel.n) { vowSel.n = n; vowSendPop(); } }
function vowSend() {
  const to = vowSel.to, msg = document.querySelector('#vwMsg')?.value ?? vowSel.msg;
  if (!to) return toast('Choose a friend first');
  if (typeof Profanity !== 'undefined' && Profanity.bad(msg)) return toast(Profanity.msg);
  const r = Vow.send(S.vow, to, vowSel.gift, vowSel.n, msg);
  if (!r.ok) return toast({ few: 'You have none left. Dungeons bring more', count: 'Choose how many', who: 'Choose a friend first' }[r.err] || 'Cannot send');
  if (WonderGear.socialGiftHearts) WonderGear.socialGiftHearts(S, to, r.intim);
  if (typeof trailTick === 'function') trailTick('flower');
  vowSel.msg = ''; save(); document.querySelector('#modal')?.close?.(); showVow(); vowBurst(to, r);
}
// The moment a gift flies off: the treat, a ring of feathers, the numbers.
function vowBurst(to, r) {
  const room = document.querySelector('.vw-room'); if (!room || !room.insertAdjacentHTML) return;
  document.querySelector('.vw-burst')?.remove?.();
  const petals = Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${(i % 3) * .08}s"></i>`).join('');
  room.insertAdjacentHTML('beforeend', `<div class="vw-burst" onclick="this.remove()"><div class="vw-petals">${petals}</div><div class="vw-bcard">${vwIco(S.vow.log[0]?.gift || 'rose', 'big')}
   <b>${Vow.gifts[S.vow.log[0]?.gift || 'rose'].name} for ${esc(vwName(to))}</b>${r.msg ? `<q>${esc(r.msg)}</q>` : ''}<span>+${fmt(r.intim)} friendship · Globe +${r.lockExp}${r.gained ? ' · +' + fmt(r.gained) + ' points' : ''}</span>
   ${r.reply ? `<span class="vw-back">${esc(vwName(to))} (AI) gives you back: ${Vow.gifts[r.reply].name}!</span>` : ''}${r.lockUp ? `<span class="vw-back">Aether Globe Lv. ${Vow.lockLevel(S.vow.lock).lv}!</span>` : ''}</div></div>`);
  setTimeout(() => document.querySelector('.vw-burst')?.remove?.(), 3600);
}
// A dungeon won on the day of the event. vowDrop = the words for a result window that has its own line (Guardian Hunt), vowWin = everywhere else, a short note.
function vowDrop() { if (typeof Vow === 'undefined' || !S || !Vow.open() || S.vow && !Vow.valid(S.vow)) return null; if (typeof Unlocks !== 'undefined' && Unlocks.why?.(S, 'vow')) return null; const v = vowState(), got = Vow.drop(v); if (!got) return null; return Object.keys(got).map(k => Vow.names[k]).join(', ') + ` (${v.drops}/${Vow.dropDaily})`; }
function vowWin() { const x = vowDrop(); if (x) { save(); toast('Two Wings: ' + x); } return x; }
