'use strict';
// Treasure Hunt (2026-12-02): a board-game event on the painted Sunstone Isle behind the home promo icon. Thirty tiles
// run around the island; a roll of the Compass Dice moves the hero's token. Tiles pay gold, bag items, a few prisms,
// Moon Pearls or an extra die; a dig site opens a 3 x 3 grid (pick three squares, one may hide the Grand Chest), a storm
// sends her back or loses the next roll, the Wandering Merchant sells three deals. Every pass of the Harbor is a lap;
// laps open lap rewards (1 / 3 / 5 / 10 / 20) and rank her against 40 simulated AI explorers. The event lasts 7 UTC
// days from `anchor` and repeats; when a new one starts the old ranking pays by mail ("Harbor Master").
// Dice: `freeDaily` free a UTC day, `questMax` a day from Wayfarer Quests claims, Daily Must-Do chests (`mustDice`), dice
// tiles, the merchant, or `buyPrice` prisms each (`buyMax` a day). Bought / earned dice stay across events.
// Optional save `S.treasure` (`Treasure.valid`). Rules first (pure), UI below TREASURE_UI. All numbers are placeholders.
const Treasure = {
  eventDays: 7, anchor: Date.UTC(2026, 10, 30),
  freeDaily: 3, buyPrice: 20, buyMax: 10, questMax: 3, diceMax: 999,
  mustDice: { 1: 1, 4: 1 },               // Daily Must-Do chest index (120 / 300 Activeness) -> dice
  // the board, tile 0 = the Harbor (start); a pass is a lap
  board: ['start', 'gold', 'item', 'pearl', 'dig', 'gold', 'storm', 'dice', 'item', 'gold', 'shop', 'prism', 'gold', 'storm', 'dig',
    'item', 'pearl', 'gold', 'dice', 'storm', 'shop', 'gold', 'item', 'dig', 'prism', 'gold', 'storm', 'pearl', 'item', 'dice'],
  kinds: {
    start: { name: 'Harbor', text: 'Start of every lap. Landing here exactly pays a Harbor bonus.' },
    gold: { name: 'Gold Cache', text: 'Gold; more with every lap.' },
    item: { name: 'Explorer Satchel', text: 'A useful bag item.' },
    prism: { name: 'Prism Vein', text: 'A few prisms.' },
    pearl: { name: 'Pearl Shell', text: 'Moon Pearls.' },
    dice: { name: 'Compass Shrine', text: 'One more Compass Die.' },
    dig: { name: 'Dig Site', text: 'Pick 3 of 9 sand mounds. One may hide the Grand Chest.' },
    storm: { name: 'Squall', text: 'A storm: back 3 tiles, or the next roll is lost.' },
    shop: { name: 'Wandering Merchant', text: 'Three deals while you stay.' }
  },
  harborGold: 1500,
  gold: [600, 60],                         // gold tile: base + per lap done
  goldCap: 30,                             // laps counted for the gold tile
  prisms: 5, pearls: 300, stormBack: 3,
  items: [['exp1', 2, 30], ['gold1', 1, 20], ['chest1', 1, 15], ['stonebag', 1, 10], ['petTreat', 3, 10], ['stam', 1, 8], ['wish', 1, 5], ['sealbag', 1, 2], ['expPot2', 1, 2]],
  // dig grid: the Grand Chest is in a grid with `grandOdds`; other squares from `digPool` [kind, weight]
  grandOdds: .4, digPicks: 3,
  grand: { prisms: 15, gold: 5000, items: { chest3: 1, chest2: 1 } },
  digPool: [['sand', 30], ['gold', 25], ['pearl', 15], ['item', 15], ['dice', 8], ['prism', 7]],
  digGive: { gold: { gold: 1500 }, pearl: { pearls: 200 }, item: { items: { chest1: 1 } }, dice: { dice: 1 }, prism: { prisms: 3 }, sand: {} },
  shopPool: [
    { id: 'dice3', name: '3 Compass Dice', give: { dice: 3 }, cost: { prisms: 45 } },
    { id: 'dice1', name: 'Compass Die', give: { dice: 1 }, cost: { gold: 6000 } },
    { id: 'chest2', name: 'Moon Chest', give: { items: { chest2: 1 } }, cost: { gold: 6000 } },
    { id: 'stonebag', name: '2 Crystal Bundles', give: { items: { stonebag: 2 } }, cost: { gold: 3000 } },
    { id: 'petegg', name: 'Pet Egg', give: { items: { petegg: 1 } }, cost: { pearls: 3000 } },
    { id: 'wish', name: '2 Wish Tickets', give: { items: { wish: 2 } }, cost: { pearls: 1500 } },
    { id: 'chest3', name: 'Winged Chest', give: { items: { chest3: 1 } }, cost: { prisms: 60 } }
  ],
  shopOffers: 3,
  laps: [
    [1, { gold: 3000, items: { exp1: 3 } }],
    [3, { dice: 2, items: { chest1: 2 } }],
    [5, { pearls: 1500, items: { chest2: 1 } }],
    [10, { prisms: 30, dice: 3, items: { chest2: 2, wish: 2 } }],
    [20, { prisms: 60, items: { chest3: 2, petegg: 1 } }]
  ],
  // ranking by laps (ties: whoever got there first); mailed when the event ends
  ranks: [
    { from: 1, to: 1, give: { chest3: 2, petegg: 2, wish: 3 } },
    { from: 2, to: 3, give: { chest3: 1, petegg: 1, wish: 2 } },
    { from: 4, to: 10, give: { chest2: 2, wish: 2, stonebag: 2 } },
    { from: 11, to: 20, give: { chest2: 1, stonebag: 2, gold2: 1 } },
    { from: 21, to: 41, give: { chest1: 2, gold1: 2 } }
  ],
  aiNames: ['Ashlyn', 'Brannoc', 'Cerys', 'Dorian', 'Elowen', 'Fintan', 'Gwyn', 'Hollis', 'Isolde', 'Jory', 'Kestrel', 'Liora', 'Merrick',
    'Neve', 'Oswin', 'Perrin', 'Quill', 'Rowena', 'Soren', 'Talia', 'Ulric', 'Vesna', 'Wystan', 'Xanthe', 'Yarrow', 'Zephyr', 'Aldric',
    'Brielle', 'Caspian', 'Delphine', 'Emrys', 'Faye', 'Gareth', 'Halcyon', 'Ivy', 'Jasper', 'Kaia', 'Leander', 'Maren', 'Nolan'],
  aiMax: 22,
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  period(now = Date.now()) { return Math.floor((now - this.anchor) / (this.eventDays * 864e5)); },
  starts(p) { return this.anchor + p * this.eventDays * 864e5; },
  ends(p) { return this.starts(p + 1); },
  mix(a, b) { let h = (Math.imul(a | 0, 2654435761) ^ Math.imul((b | 0) + 0x9e37, 1597334677)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
  pickW(list, x) { const sum = list.reduce((a, r) => a + r[r.length - 1], 0); let t = x * sum; for (const r of list) { t -= r[r.length - 1]; if (t < 0) return r; } return list[list.length - 1]; },
  fresh(now = Date.now(), old = null) {
    const keep = old || {};
    return { period: this.period(now), pos: 0, laps: 0, lapAt: 0, rolls: 0, got: [], calm: false, dig: null, shop: null, grands: 0,
      dice: keep.dice || 0, fday: keep.fday || 0, fused: keep.fused || 0, qday: keep.qday || 0, qn: keep.qn || 0, bday: keep.bday || 0, bn: keep.bn || 0, seq: keep.seq || 0 };
  },
  // Bring a save up to now. A new event keeps dice and day counters, starts the board fresh and parks the old event's
  // ranking result in `due` (paid once by the screen, `takeDue`).
  advance(saved, now = Date.now()) {
    let v = saved && typeof saved === 'object' ? JSON.parse(JSON.stringify(saved)) : null;
    const cur = this.period(now);
    if (!v) return this.fresh(now);
    if (v.period !== cur) {
      let due = v.due || null;
      if (v.laps > 0 && v.period < cur) {
        const rank = this.rankOf(v.laps, v.lapAt, v.period, this.ends(v.period)), tier = this.rankTier(rank);
        due = { period: v.period, rank, laps: v.laps, give: tier ? tier.give : null };
      }
      v = this.fresh(now, v); if (due) v.due = due;
    }
    return v;
  },
  state(s, now = Date.now()) { const v = this.advance(s.treasure, now); s.treasure = v; return v; },
  takeDue(s, now = Date.now()) { const v = this.state(s, now), d = v.due || null; delete v.due; return d; },
  freeLeft(v, now = Date.now()) { return v.fday === this.day(now) ? Math.max(0, this.freeDaily - v.fused) : this.freeDaily; },
  diceLeft(v, now = Date.now()) { return this.freeLeft(v, now) + v.dice; },
  boughtToday(v, now = Date.now()) { return v.bday === this.day(now) ? v.bn : 0; },
  // dice from other systems: 'quest' (one per Wayfarer claim, `questMax` a day), 'must' (Must-Do chest k = `arg`)
  earn(s, src, now = Date.now(), arg) {
    const v = this.state(s, now), d = this.day(now);
    if (src === 'quest') {
      if (v.qday !== d) { v.qday = d; v.qn = 0; }
      if (v.qn >= this.questMax) return 0;
      v.qn++; v.dice = Math.min(this.diceMax, v.dice + 1); return 1;
    }
    if (src === 'must') { const n = this.mustDice[arg] || 0; v.dice = Math.min(this.diceMax, v.dice + n); return n; }
    return 0;
  },
  buy(s, n = 1, now = Date.now()) {
    const v = this.state(s, now), d = this.day(now), had = this.boughtToday(v, now);
    if (!(n >= 1) || had + n > this.buyMax) return { err: 'limit' };
    const p = n * this.buyPrice; if ((s.scales || 0) < p) return { err: 'prisms' };
    s.scales -= p; v.bday = d; v.bn = had + n; v.dice = Math.min(this.diceMax, v.dice + n); return { ok: true, n, prisms: p };
  },
  pay(s, v, g) {
    if (!g) return;
    if (g.gold) s.gold = (s.gold || 0) + g.gold;
    if (g.prisms) s.scales = (s.scales || 0) + g.prisms;
    if (g.pearls) s.pearls = (s.pearls || 0) + g.pearls;
    if (g.dice) v.dice = Math.min(this.diceMax, v.dice + g.dice);
    for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n);
  },
  merge(a, b) {
    const o = { ...a }; for (const [k, n] of Object.entries(b || {})) { if (k === 'items') { o.items = { ...(o.items || {}) }; for (const [i, c] of Object.entries(n)) o.items[i] = (o.items[i] || 0) + c; } else o[k] = (o[k] || 0) + n; }
    return o;
  },
  tileGold(laps) { return this.gold[0] + this.gold[1] * Math.min(laps, this.goldCap); },
  // what a tile pays (gold / item / prism / pearl / dice / start); rng for the satchel item
  tileGive(kind, laps, rng = Math.random) {
    if (kind === 'gold') return { gold: this.tileGold(laps) };
    if (kind === 'item') { const r = this.pickW(this.items, rng()); return { items: { [r[0]]: r[1] } }; }
    if (kind === 'prism') return { prisms: this.prisms };
    if (kind === 'pearl') return { pearls: this.pearls };
    if (kind === 'dice') return { dice: 1 };
    if (kind === 'start') return { gold: this.harborGold };
    return null;
  },
  // One roll: free dice first, then stored ones. Returns {n, path, laps, kind, give, storm, lost, dig, shop} or {err}.
  roll(s, now = Date.now(), rng = Math.random) {
    const v = this.state(s, now);
    if (v.dig) return { err: 'dig' };
    if (!this.diceLeft(v, now)) return { err: 'dice' };
    const d = this.day(now);
    if (this.freeLeft(v, now) > 0) { if (v.fday !== d) { v.fday = d; v.fused = 0; } v.fused++; } else v.dice--;
    v.rolls++; v.shop = null;
    const n = 1 + Math.min(5, Math.floor(rng() * 6)), from = v.pos;
    if (v.calm) { v.calm = false; return { n, from, path: [], laps: 0, lost: true, kind: this.board[v.pos] }; }
    const path = []; let laps = 0;
    for (let i = 1; i <= n; i++) { const p = (from + i) % this.board.length; path.push(p); if (p === 0) { laps++; v.laps++; v.lapAt = now; } }
    v.pos = path[path.length - 1];
    const kind = this.board[v.pos], out = { n, from, path, laps, kind };
    if (kind === 'storm') {
      if (rng() < .5) { const back = Math.min(this.stormBack, v.pos); out.storm = 'back'; out.back = []; for (let i = 1; i <= back; i++) out.back.push(v.pos - i); v.pos -= back; }
      else { out.storm = 'calm'; v.calm = true; }
    } else if (kind === 'dig') { v.seq++; v.dig = { seed: v.seq * 7919 + v.period * 104729 + v.rolls, picks: [] }; out.dig = true; }
    else if (kind === 'shop') { v.seq++; v.shop = { seed: v.seq * 6271 + v.period * 3571 + v.rolls, bought: [] }; out.shop = true; }
    else { out.give = this.tileGive(kind, v.laps - laps, rng); this.pay(s, v, out.give); }
    return out;
  },
  // dig grid of a seed: 9 squares {kind, give}
  digGrid(seed) {
    const g = [], grandAt = this.mix(seed, 1) < this.grandOdds ? Math.floor(this.mix(seed, 2) * 9) : -1;
    for (let i = 0; i < 9; i++) {
      if (i === grandAt) { g.push({ kind: 'grand', give: this.grand }); continue; }
      const k = this.pickW(this.digPool, this.mix(seed, 10 + i))[0];
      g.push({ kind: k, give: this.digGive[k] });
    }
    return g;
  },
  dig(s, cell, now = Date.now()) {
    const v = this.state(s, now);
    if (!v.dig || !(cell >= 0 && cell < 9) || v.dig.picks.includes(cell) || v.dig.picks.length >= this.digPicks) return null;
    const sq = this.digGrid(v.dig.seed)[cell];
    v.dig.picks.push(cell); this.pay(s, v, sq.give);
    if (sq.kind === 'grand') v.grands++;
    const done = v.dig.picks.length >= this.digPicks, out = { cell, kind: sq.kind, give: sq.give, done, picks: [...v.dig.picks], seed: v.dig.seed };
    if (done) v.dig = null;
    return out;
  },
  offers(seed) {
    const pool = this.shopPool.map((o, i) => [o, this.mix(seed, i)]).sort((a, b) => a[1] - b[1]);
    return pool.slice(0, this.shopOffers).map(x => x[0]);
  },
  shopBuy(s, id, now = Date.now()) {
    const v = this.state(s, now); if (!v.shop) return { err: 'gone' };
    const o = this.offers(v.shop.seed).find(x => x.id === id); if (!o) return { err: 'gone' };
    if (v.shop.bought.includes(id)) return { err: 'sold' };
    const c = o.cost;
    if ((c.gold || 0) > (s.gold || 0)) return { err: 'gold' };
    if ((c.prisms || 0) > (s.scales || 0)) return { err: 'prisms' };
    if ((c.pearls || 0) > (s.pearls || 0)) return { err: 'pearls' };
    if (c.gold) s.gold -= c.gold; if (c.prisms) s.scales -= c.prisms; if (c.pearls) s.pearls -= c.pearls;
    v.shop.bought.push(id); this.pay(s, v, o.give); return { ok: true, offer: o };
  },
  leaveShop(s, now = Date.now()) { this.state(s, now).shop = null; },
  lapReady(v) { return this.laps.map((l, k) => k).filter(k => v.laps >= this.laps[k][0] && !v.got.includes(k)); },
  claimLap(s, k, now = Date.now()) {
    const v = this.state(s, now), l = this.laps[k];
    if (!l || v.got.includes(k) || v.laps < l[0]) return null;
    v.got.push(k); this.pay(s, v, l[1]); return l[1];
  },
  // ---- AI field (simulated, labelled AI) ----
  field(period, now = Date.now()) {
    const start = this.starts(period), f = Math.min(1, Math.max(0, (now - start) / (this.eventDays * 864e5 * .92)));
    return this.aiNames.map((name, i) => {
      const fin = 1 + Math.round(Math.pow(this.mix(period + 77, i), 2) * this.aiMax);
      return { name, ai: true, laps: Math.floor(fin * Math.pow(f, .85)), at: start + Math.floor(this.mix(period + 5, i) * 6 * 864e5) };
    }).sort((a, b) => b.laps - a.laps || a.at - b.at);
  },
  rankOf(laps, lapAt, period, now = Date.now()) {
    if (!laps) return 0;
    return 1 + this.field(period, now).filter(x => x.laps > laps || (x.laps === laps && x.at <= lapAt)).length;
  },
  rankTier(rank) { return rank ? this.ranks.find(t => rank >= t.from && rank <= t.to) || null : null; },
  due(s, now = Date.now()) { try { const v = this.advance(s.treasure, now); return this.freeLeft(v, now) > 0 || this.lapReady(v).length > 0 || !!v.dig; } catch { return false; } },
  valid(v) {
    if (v === undefined) return true;
    const int = (x, max = 1e9) => Number.isInteger(x) && x >= 0 && x <= max, obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
    if (!obj(v) || !Number.isInteger(v.period) || !int(v.pos, this.board.length - 1) || !int(v.laps, 1e6) || !(Number.isFinite(v.lapAt) && v.lapAt >= 0)
      || !int(v.rolls, 1e7) || !int(v.dice, this.diceMax) || !int(v.fday, 1e7) || !int(v.fused, this.freeDaily) || !int(v.qday, 1e7) || !int(v.qn, this.questMax)
      || !int(v.bday, 1e7) || !int(v.bn, this.buyMax) || !int(v.seq, 1e9) || !int(v.grands, 1e6) || typeof v.calm !== 'boolean') return false;
    if (!Array.isArray(v.got) || v.got.length > this.laps.length || new Set(v.got).size !== v.got.length || !v.got.every(k => int(k, this.laps.length - 1) && v.laps >= this.laps[k][0])) return false;
    if (v.dig !== null && !(obj(v.dig) && int(v.dig.seed, 1e12) && Array.isArray(v.dig.picks) && v.dig.picks.length < this.digPicks && new Set(v.dig.picks).size === v.dig.picks.length && v.dig.picks.every(c => int(c, 8)))) return false;
    if (v.shop !== null && !(obj(v.shop) && int(v.shop.seed, 1e12) && Array.isArray(v.shop.bought) && v.shop.bought.length <= this.shopOffers && v.shop.bought.every(id => this.shopPool.some(o => o.id === id)))) return false;
    if (v.due !== undefined && !(obj(v.due) && Number.isInteger(v.due.period) && int(v.due.rank, 1e3) && int(v.due.laps, 1e6) && (v.due.give === null || obj(v.due.give)))) return false;
    return true;
  }
};
if (typeof globalThis !== 'undefined') globalThis.Treasure = Treasure;

// ---------------------------------------------------------------------------------------------------- TREASURE_UI
// Screen `treasure` (light, full screen): the painted island fills the room, the board trail and its thirty painted
// tiles are laid out by `thLayout()` along a rounded loop measured in pixels (equal spacing, any window shape), the
// hero's face in a gold ring hops tile by tile. Centre card: the Compass Die (short spin), lap and last result. Light
// bottom bar: dice, +, Roll, Lap rewards, Ranking, ?. Dig site / merchant / laps / ranking / rules are light pop-ups.
const TH_ICONS = ['gold', 'item', 'prism', 'pearl', 'dice', 'dig', 'storm', 'shop', 'start', 'grand', 'sand', 'scroll'];
let thBusy = false, thTimer = 0, thLast = null, thSpots = [];
function thPrism() { return typeof prismIcon === 'function' ? prismIcon() : uiIcon('crystals'); }
function thPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'th-mpop'); }
let thVars = false;
function thIcon(name, cls = '') {
  if (!thVars && typeof document !== 'undefined' && document.documentElement?.style?.setProperty && typeof artPath === 'function') { thVars = true; document.documentElement.style.setProperty('--th-icons', `url("${artPath('treasure-icons')}")`); }
  const k = Math.max(0, TH_ICONS.indexOf(name)); return `<i class="th-ico ${cls}" style="background-position:${(k % 4) * 100 / 3}% ${Math.floor(k / 4) * 50}%" aria-hidden="true"></i>`; }
function thClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + String(m).padStart(2, '0') + 'm'; }
// state with the clock applied; a finished event's ranking reward goes out by mail once
function treasureState() {
  const due = Treasure.takeDue(S), v = S.treasure;
  if (due && due.give) {
    const mail = { ...due.give };
    if (WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Treasure Hunt: No.' + due.rank, from: 'Harbor Master', text: 'The Treasure Hunt on Sunstone Isle is over. You sailed ' + due.laps + ' laps around the isle and finished No.' + due.rank + ' among the explorers.', items: mail });
    else for (const [k, n] of Object.entries(mail)) WonderGear.bagAdd(S, k, n);
    if (WonderGear.socialNote) WonderGear.socialNote(S, 'Treasure Hunt ended: No.' + due.rank + ', rewards sent by mail.');
    if (typeof toast === 'function') toast('Treasure Hunt: No.' + due.rank + ' · rewards sent by mail');
  }
  if (due) save();
  return v;
}
function thGains(g) {
  if (!g) return '';
  if (typeof bagArtVars === 'function') bagArtVars();
  const pe = typeof pearlIcon === 'function' ? pearlIcon() : '';
  return (g.dice ? `<span class="bag-gain" style="--rarity:#2fb6b0">${thIcon('dice', 'bag-ico')}<b>+${g.dice}</b><small>Compass Dice</small></span>` : '')
    + (g.gold ? bagGain({ kind: 'gold', n: g.gold }) : '')
    + (g.prisms ? `<span class="bag-gain" style="--rarity:#a35ee8">${thPrism()}<b>+${g.prisms}</b><small>Prisms</small></span>` : '')
    + (g.pearls ? `<span class="bag-gain" style="--rarity:#5aa8e8">${pe}<b>+${fmt(g.pearls)}</b><small>Moon Pearls</small></span>` : '')
    + Object.entries(g.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('');
}
// a short line for the floating note over the token
function thShort(g) {
  if (!g) return '';
  if (g.dice) return '+' + g.dice + ' die';
  if (g.gold) return '+' + fmt(g.gold) + ' gold';
  if (g.prisms) return '+' + g.prisms + ' prisms';
  if (g.pearls) return '+' + fmt(g.pearls) + ' pearls';
  const [id, n] = Object.entries(g.items || {})[0] || []; const it = id && WonderGear.bagItemById[id];
  return it ? '+' + n + ' ' + it.name : '';
}
function thPips(n) { const on = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n] || []; return [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i class="${on.includes(i) ? 'on' : ''}"></i>`).join(''); }
function thFaceSrc() { const u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; return u || artPath('reina-avatar'); }
function thFaceRetry(k = 0) { if (screen !== 'treasure' || k > 8) return; const u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; const img = document.querySelector('.th-token img'); if (u && img) { img.src = u; return; } setTimeout(() => thFaceRetry(k + 1), 500); }
function showTreasure() {
  const v = treasureState(), now = Date.now(), free = Treasure.freeLeft(v, now), left = Treasure.diceLeft(v, now), lapDot = Treasure.lapReady(v).length > 0;
  const rank = Treasure.rankOf(v.laps, v.lapAt, v.period, now), next = Treasure.laps.find(l => v.laps < l[0]);
  const tiles = Treasure.board.map((k, i) => `<button class="th-tile t-${k}" data-i="${i}" onclick="thTileInfo(${i})" aria-label="${Treasure.kinds[k].name}">${denPlain}${thIcon(k)}${i === 0 ? '<em>Start</em>' : ''}</button>`).join('');
  const act = v.dig ? `<button class="th-roll dig" onclick="thDigPop()">${denPlain}${thIcon('dig')}<span>Dig!</span></button>`
    : `<button class="th-roll" ${left && !thBusy ? '' : 'disabled'} onclick="thRoll()">${denPlain}${thIcon('dice')}<span>Roll</span></button>`;
  const msg = thLast ? thLast : v.calm ? 'Becalmed: the next roll is lost.' : v.shop ? 'The merchant is waiting.' : left ? 'Roll the Compass Die!' : 'No dice left today.';
  $('#main').innerHTML = `<section class="th-room">
    <img class="th-map" src="${artPath('treasure-map')}" alt="">
    <div class="th-top"><button class="th-back" data-back aria-label="Back" onclick="go('home')">‹</button>
      <div class="th-title"><b>Treasure Hunt</b><small>Sunstone Isle</small></div>
      <span class="th-time" title="Event ends">⏳ <b>${thClock(Treasure.ends(v.period) - now)}</b></span>
      <div class="th-wallet"><span>${thPrism()}${fmt(S.scales || 0)}</span><span>${typeof pearlIcon === 'function' ? pearlIcon() : ''}${fmt(S.pearls || 0)}</span></div></div>
    <div class="th-board" id="thBoard"><svg class="th-trail" aria-hidden="true"><path class="a"/><path class="b"/></svg>${tiles}
      <div class="th-token" id="thToken"><img src="${thFaceSrc()}" alt=""><i></i></div>
      <div class="th-center"><div class="th-die" id="thDie">${thPips(thLast && thLast.n || 6)}</div>
        <div class="th-info"><b>Lap ${v.laps}</b><small>Tile ${v.pos}/${Treasure.board.length}${rank ? ' · No.' + rank : ''}</small>
        <em id="thMsg">${esc(typeof msg === 'string' ? msg : msg.text)}</em>${next ? `<small class="th-next">Next lap reward at ${next[0]} lap${next[0] > 1 ? 's' : ''}</small>` : ''}</div></div>
      <div class="th-float" id="thFloat"></div></div>
    <div class="th-bar">
      <div class="th-dice"><span class="th-dchip">${thIcon('dice')}<b>${left}</b></span><small>${free} free · ${v.dice} stored</small><button class="th-plus" aria-label="Buy dice" onclick="thBuyPop()">${denPlain}+</button></div>
      ${act}
      <div class="th-tools"><button class="th-skip" aria-pressed="${thSkip}" onclick="thSkipToggle()">${denPlain}<i></i><span>Skip</span></button><button onclick="thLapsPop()">${denPlain}${thIcon('scroll')}<span>Laps</span>${lapDot ? '<i class="th-dot"></i>' : ''}</button>
        <button onclick="thRankPop()">${denPlain}${thIcon('grand')}<span>Ranking</span></button>
        <button class="th-q" onclick="thRules()" aria-label="Rules">${denPlain}?</button></div></div>
  </section>`;
  thLayout(); thPlace(v.pos, false); thFaceRetry();
  clearInterval(thTimer); thTimer = setInterval(() => { if (screen !== 'treasure') { clearInterval(thTimer); thTimer = 0; return; } const t = document.querySelector('.th-time b'); if (t) t.textContent = thClock(Treasure.ends(S.treasure.period) - Date.now()); if (Treasure.period() !== S.treasure.period && !thBusy) showTreasure(); }, 30000);
}
// equal spacing along a rounded loop (superellipse) in the board's own pixels; start at the bottom centre, clockwise
function thLayout() {
  const b = document.querySelector('#thBoard'); if (!b || typeof b.querySelectorAll !== 'function') return;
  const W = b.clientWidth || 590, H = b.clientHeight || 560, n = Treasure.board.length;
  const cx = W / 2, cy = H * .5, ax = W * .41, ay = H * .41, pts = [], N = 720;
  for (let k = 0; k <= N; k++) { const t = Math.PI / 2 + k / N * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); pts.push([cx + ax * Math.sign(c) * Math.pow(Math.abs(c), .55), cy + ay * Math.sign(s) * Math.pow(Math.abs(s), .55)]); }
  const len = [0]; for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const total = len[len.length - 1], step = total / n; thSpots = [];
  for (let i = 0, k = 0; i < n; i++) { const want = i * step; while (k < len.length - 1 && len[k + 1] < want) k++; const f = (want - len[k]) / ((len[k + 1] - len[k]) || 1); thSpots.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]); }
  const ts = Math.min(step * .82, W * .13, H * .1);
  b.style.setProperty('--ts', ts + 'px');
  b.querySelectorAll('.th-tile').forEach((el, i) => { el.style.left = thSpots[i][0] + 'px'; el.style.top = thSpots[i][1] + 'px'; });
  const svg = b.querySelector('.th-trail'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const d = 'M' + thSpots.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
  svg.querySelectorAll('path').forEach(p => p.setAttribute('d', d));
}
function thPlace(i, hop = true) {
  const t = document.querySelector('#thToken'); if (!t || !thSpots[i]) return;
  t.style.left = thSpots[i][0] + 'px'; t.style.top = thSpots[i][1] + 'px';
  if (hop) { t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); }
  document.querySelectorAll?.('.th-tile.here')?.forEach(e => e.classList.remove('here'));
  document.querySelector(`.th-tile[data-i="${i}"]`)?.classList?.add('here');
}
function thFloat(text, i) {
  const f = document.querySelector('#thFloat'); if (!f || !text || !thSpots[i]) return;
  f.textContent = text; f.style.left = thSpots[i][0] + 'px'; f.style.top = thSpots[i][1] + 'px';
  f.classList.remove('show'); void f.offsetWidth; f.classList.add('show');
}
function thSay(text) { const m = document.querySelector('#thMsg'); if (m) m.textContent = text; }
// Skip (user 2026-12-08: "waiting for every move would tire you out"): a toggle in the bar (remembered); a tap while the token walks finishes the walk
let thSkip = false; try { thSkip = localStorage.getItem('wow-th-skip') === '1'; } catch (e) {}
function thSkipToggle() { thSkip = !thSkip; try { localStorage.setItem('wow-th-skip', thSkip ? '1' : '0'); } catch (e) {} document.querySelector('.th-skip')?.setAttribute('aria-pressed', thSkip); }
const thWait = ms => thSkip ? Promise.resolve() : new Promise(r => setTimeout(r, ms));
async function thRoll() {
  if (thBusy) return;
  const v = treasureState();
  if (v.dig) return thDigPop();
  if (!Treasure.diceLeft(v)) return thBuyPop();
  const res = Treasure.roll(S);
  if (res.err) return toast(res.err === 'dice' ? 'No Compass Dice left' : 'Finish the dig first');
  save(); thBusy = true; thLast = null;
  document.querySelector('.th-roll')?.setAttribute('disabled', '');
  const die = document.querySelector('#thDie');
  if (die) { die.classList.remove('spin'); void die.offsetWidth; die.classList.add('spin'); for (let k = 0; k < 7 && !thSkip; k++) { die.innerHTML = thPips(1 + (k * 5 + res.n) % 6); await thWait(90); } die.innerHTML = thPips(res.n); }
  await thWait(260);
  if (res.lost) { thLast = { n: res.n, text: 'Rolled ' + res.n + ', but the sea is calm: no move.' }; thSay(thLast.text); thFloat('Becalmed', res.from); await thWait(900); thBusy = false; return showTreasure(); }
  let lap = S.treasure.laps - res.laps;
  for (const p of res.path) { if (screen !== 'treasure') break; if (thSkip && p !== res.path[res.path.length - 1]) { if (p === 0) lap++; continue; } thPlace(p); if (p === 0) thFloat('Lap ' + (++lap) + '!', 0); await thWait(300); }
  const k = Treasure.kinds[res.kind], at = res.path[res.path.length - 1];
  let text = 'Rolled ' + res.n + ' · ' + k.name;
  if (res.give) { const sh = thShort(res.give); thFloat(sh, at); text += ': ' + sh; }
  if (res.storm === 'back') { thFloat('Squall! Back ' + res.back.length, at); text += ': blown back ' + res.back.length + ' tiles'; await thWait(700); for (const p of res.back) { if (thSkip && p !== res.back[res.back.length - 1]) continue; thPlace(p); await thWait(260); } }
  if (res.storm === 'calm') { thFloat('Becalmed', at); text += ': the next roll is lost'; }
  thLast = { n: res.n, text }; thSay(text);
  await thWait(res.give ? 700 : 450);
  thBusy = false;
  if (screen !== 'treasure') return;
  showTreasure();
  if (res.laps) {
    const ready = Treasure.lapReady(S.treasure);
    if (ready.length) resultShow({ win: true, title: 'Lap ' + S.treasure.laps + '!', kicker: 'Treasure Hunt', body: `<p class="th-rp">You sailed round Sunstone Isle. A lap reward is waiting.</p>`, buttons: [['Lap rewards', 'gold', 'resultClose();thLapsPop()'], ['Later', 'violet', 'resultClose()']] });
  }
  if (res.dig) thDigPop();
  else if (res.shop) thShopPop();
}
function thTileInfo(i) {
  const k = Treasure.board[i], d = Treasure.kinds[k], v = S.treasure || Treasure.state(S);
  const give = k === 'gold' ? fmt(Treasure.tileGold(v.laps)) + ' gold now' : k === 'start' ? fmt(Treasure.harborGold) + ' gold for a perfect landing' : '';
  thPop(`<div class="th-pop"><div class="th-ph">${thIcon(k, 'big')}<div><h2>${d.name}</h2><small>Tile ${i}</small></div></div><p>${d.text}${give ? ' <b>' + give + '</b>' : ''}</p><button class="th-ok" onclick="$('#modal').close()">${denPlain}OK</button></div>`);
}
// --- dig site: 3 x 3 sand mounds, pick three
let thDigDone = null;
function thDigPop() {
  const v = treasureState(), seed = v.dig ? v.dig.seed : thDigDone?.seed, picks = v.dig ? v.dig.picks : thDigDone?.picks || [];
  if (seed === undefined) return;
  const grid = Treasure.digGrid(seed), done = !v.dig, left = Treasure.digPicks - picks.length;
  const cells = grid.map((c, i) => {
    const open = picks.includes(i), show = open || done;
    return `<button class="th-cell${open ? ' open' : ''}${show && !open ? ' miss' : ''}${c.kind === 'grand' && show ? ' grand' : ''}" ${show ? 'disabled' : ''} onclick="thDig(${i})">${denPlain}${show ? thIcon(c.kind === 'grand' ? 'grand' : c.kind === 'sand' ? 'sand' : c.kind) + `<small>${c.kind === 'grand' ? 'Grand Chest' : c.kind === 'sand' ? 'Only sand' : thShort(c.give)}</small>` : thIcon('sand')}</button>`;
  }).join('');
  thPop(`<div class="th-pop th-digpop"><div class="th-ph">${thIcon('dig', 'big')}<div><h2>Dig Site</h2><small>${done ? 'All three dug' : 'Pick ' + left + ' more mound' + (left > 1 ? 's' : '')}</small></div></div>
    <div class="th-grid">${cells}</div>
    <p class="th-hint">${done ? 'The other mounds are shown for luck next time.' : 'One of the nine may hide the Grand Chest.'}</p>
    ${done ? `<button class="th-ok gold" onclick="thDigCollect()">${denPlain}Collect</button>` : `<button class="th-ok" onclick="$('#modal').close()">${denPlain}Later</button>`}</div>`);
}
function thDig(i) {
  const r = Treasure.dig(S, i); if (!r) return;
  save();
  thDigDone = { seed: r.seed, picks: r.picks, gains: (thDigDone && thDigDone.seed === r.seed ? thDigDone.gains : []).concat([r]) };
  thDigPop();
}
function thDigCollect() {
  const d = thDigDone; $('#modal').close(); thDigDone = null; if (screen === 'treasure') showTreasure();
  if (!d) return;
  const all = d.gains.reduce((a, r) => Treasure.merge(a, r.give), {}), grand = d.gains.some(r => r.kind === 'grand');
  resultShow({ win: true, title: grand ? 'Grand Chest!' : 'Dig done', kicker: 'Treasure Hunt · Dig Site', body: (grand ? `<div class="th-won">${thIcon('grand', 'huge')}</div>` : '') + `<div class="bag-gains">${thGains(all) || '<p class="th-rp">Only sand this time.</p>'}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
// --- merchant
function thCost(c) { const pe = typeof pearlIcon === 'function' ? pearlIcon() : ''; return c.gold ? uiIcon('gold') + fmt(c.gold) : c.prisms ? thPrism() + fmt(c.prisms) : pe + fmt(c.pearls); }
function thOfferIcon(o) { if (typeof bagArtVars === 'function') bagArtVars(); if (o.give.dice) return thIcon('dice', 'big'); const id = Object.keys(o.give.items || {})[0]; return id ? bagIcon(id) : ''; }
function thShopPop() {
  const v = treasureState(); if (!v.shop) return;
  const offers = Treasure.offers(v.shop.seed).map(o => {
    const sold = v.shop.bought.includes(o.id);
    return `<div class="th-offer${sold ? ' sold' : ''}"><span class="th-oico">${thOfferIcon(o)}</span><b>${esc(o.name)}</b>${sold ? '<em>Bought</em>' : `<button class="th-buy" onclick="thShopBuy('${o.id}')">${denPlain}${thCost(o.cost)}</button>`}</div>`;
  }).join('');
  thPop(`<div class="th-pop"><div class="th-ph">${thIcon('shop', 'big')}<div><h2>Wandering Merchant</h2><small>Deals until your next roll</small></div></div><div class="th-offers">${offers}</div>
    <button class="th-ok" onclick="thShopLeave()">${denPlain}Leave</button></div>`);
}
function thShopBuy(id) {
  const r = Treasure.shopBuy(S, id);
  if (r.err) return toast(r.err === 'gold' ? 'Not enough gold' : r.err === 'prisms' ? 'Not enough prisms' : r.err === 'pearls' ? 'Not enough Moon Pearls' : 'Not available');
  save(); thShopPop(); toast('Bought: ' + r.offer.name);
}
function thShopLeave() { $('#modal').close(); if (screen === 'treasure') showTreasure(); }
// --- dice shop
function thBuyPop() {
  const v = treasureState(), had = Treasure.boughtToday(v), room = Treasure.buyMax - had;
  const btn = n => `<button class="th-buy" ${room >= n ? '' : 'disabled'} onclick="thBuy(${n})">${denPlain}×${n} · ${thPrism()}${n * Treasure.buyPrice}</button>`;
  thPop(`<div class="th-pop"><div class="th-ph">${thIcon('dice', 'big')}<div><h2>Compass Dice</h2><small>${Treasure.freeLeft(v)} free today · ${v.dice} stored</small></div></div>
    <p>${Treasure.freeDaily} free dice every day (00:00 UTC). More from Wayfarer Quests claims (up to ${Treasure.questMax} a day), the Daily Must-Do chests at 120 and 300, dice tiles and the merchant.</p>
    <div class="th-buys">${btn(1)}${btn(5)}</div><p class="th-hint">Bought today: ${had}/${Treasure.buyMax}</p>
    <button class="th-ok" onclick="$('#modal').close()">${denPlain}Close</button></div>`);
}
function thBuy(n) {
  const r = Treasure.buy(S, n);
  if (r.err) return toast(r.err === 'prisms' ? 'Not enough prisms' : 'Daily limit reached');
  save(); $('#modal').close(); if (screen === 'treasure') showTreasure(); toast('+' + n + ' Compass ' + (n > 1 ? 'Dice' : 'Die'));
}
// --- laps, ranking, rules
function thLapsPop() {
  const v = treasureState();
  const rows = Treasure.laps.map(([need, g], k) => { const got = v.got.includes(k), ready = !got && v.laps >= need;
    return `<div class="th-lap${got ? ' got' : ready ? ' ready' : ''}"><b>${need}<small>lap${need > 1 ? 's' : ''}</small></b><div class="bag-gains">${thGains(g)}</div>${got ? '<em>Claimed</em>' : ready ? `<button class="th-buy" onclick="thLapClaim(${k})">${denPlain}Claim</button>` : `<em class="n">${v.laps}/${need}</em>`}</div>`; }).join('');
  thPop(`<div class="th-pop th-wide"><div class="th-ph">${thIcon('scroll', 'big')}<div><h2>Lap Rewards</h2><small>Laps this event: ${v.laps}</small></div></div><div class="th-laps">${rows}</div><button class="th-ok" onclick="$('#modal').close()">${denPlain}Close</button></div>`);
}
function thLapClaim(k) {
  const g = Treasure.claimLap(S, k); if (!g) return;
  save(); $('#modal').close(); if (screen === 'treasure') showTreasure();
  resultShow({ win: true, title: 'Lap Reward', kicker: Treasure.laps[k][0] + ' laps · Treasure Hunt', body: `<div class="bag-gains">${thGains(g)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function thRankPop() {
  const v = treasureState(), now = Date.now(), list = Treasure.field(v.period, now), rank = Treasure.rankOf(v.laps, v.lapAt, v.period, now);
  const rows = list.slice(0, 30).map((x, i) => `<li><span class="th-rk">${i + 1}</span><b>${esc(x.name)} <i class="th-ai">AI</i></b><em>${x.laps} laps</em></li>`).join('');
  const tiers = Treasure.ranks.map(t => `<div class="th-tier${rank >= t.from && rank <= t.to ? ' on' : ''}"><b>No.${t.from}${t.to > t.from ? '–' + t.to : ''}</b><div class="bag-gains">${thGains({ items: t.give })}</div></div>`).join('');
  thPop(`<div class="th-pop th-wide"><div class="th-ph">${thIcon('grand', 'big')}<div><h2>Explorers' Ranking</h2><small>Most laps this event · ends in ${thClock(Treasure.ends(v.period) - now)}</small></div></div>
    <ol class="th-list">${rows}</ol><div class="th-me"><span class="th-rk">${rank || '–'}</span><b>${esc(S.name || 'You')}</b><em>${v.laps} laps</em></div>
    <h3 class="th-h3">Ranking rewards (by mail when the event ends)</h3><div class="th-tiers">${tiers}</div>
    <button class="th-ok" onclick="$('#modal').close()">${denPlain}Close</button></div>`);
}
function thRules() {
  thPop(`<div class="th-pop"><div class="th-ph">${thIcon('start', 'big')}<div><h2>Treasure Hunt</h2><small>Sunstone Isle · ${Treasure.eventDays} days</small></div></div>
    <ul class="th-rules"><li>Roll the Compass Die to move round the isle. ${Treasure.freeDaily} dice are free every day (00:00 UTC).</li>
    <li>Every pass of the Harbor is a lap. Laps open Lap Rewards and rank you against the other explorers (AI).</li>
    <li>${thIcon('gold')} gold · ${thIcon('item')} bag item · ${thIcon('prism')} prisms · ${thIcon('pearl')} Moon Pearls · ${thIcon('dice')} one more die.</li>
    <li>${thIcon('dig')} Dig Site: pick 3 of 9 mounds; one may hide the Grand Chest. ${thIcon('shop')} the merchant sells three deals until your next roll.</li>
    <li>${thIcon('storm')} Squall: blown back ${Treasure.stormBack} tiles, or the next roll is lost.</li>
    <li>More dice: Wayfarer Quests claims (${Treasure.questMax} a day), Daily Must-Do chests at 120 and 300, or ${Treasure.buyPrice} prisms each. Dice you keep stay for the next hunt.</li>
    <li>When the hunt ends, ranking rewards come by mail and a new hunt begins.</li></ul>
    <button class="th-ok" onclick="$('#modal').close()">${denPlain}OK</button></div>`);
}
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', () => { if (typeof screen !== 'undefined' && screen === 'treasure' && !thBusy) { thLayout(); thPlace(S.treasure?.pos || 0, false); } });
