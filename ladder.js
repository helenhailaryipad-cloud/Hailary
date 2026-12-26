'use strict';
// Sky Arena (user 2026-11-28: "Gameplay is where upgrade materials are given; the arena is here too", then five photos
// of the reference's Arena: three rivals standing on the arena floor with name, crown points, Easy tag and power; Ranking
// Reward / Honor / Competition Ranking; Your Power, Challenge Record, My Ranking + points; Refresh / Challenge;
// "Challenge restores in", Attempts +; a points ranking with medals and likes; Ranking Reward settled at 22:00 every day
// (honor + blue diamonds = our Moon Pearls); an Honor Shop restocked every day at 00:00). Own names, art and wording.
// 2,000 simulated AI adventurers (labelled AI), ranked by Arena Points (crowns). Rules first, UI below LADDER_UI.
// All numbers are placeholders.
const Ladder = {
  size: 2000, startPts: 1000,
  easyPow: .8, easyAt: .85, tail: 1700, tailLow: .2, pickAt: .6,   // see `rivals`
  max: 5, regenMs: 2 * 3600e3,                 // stored challenges, one comes back every 2 h
  buyMax: 5, buyPrice: 20, buyBase: 3,         // extra challenges a UTC day (3, SVIP 8: 4, SVIP 10: 5), prisms each
  honorWin: 60, honorLoss: 20,
  xpWin: .05, xpLoss: .015,                    // share of the EXP her current level needs
  bigGap: 1.4,                                 // a fight is played out only when one side is this many times stronger (and not a repeat)
  settleHour: 22,                              // ranking reward settles at 22:00 UTC
  likeMax: 10, likeGold: 100,
  men: ['Kaelen', 'Thorne', 'Orrin', 'Bram', 'Fennick', 'Rowan', 'Darian', 'Perrin', 'Tobiah', 'Aldric', 'Corwin', 'Hollis', 'Galen', 'Lorcan', 'Caspian', 'Evander', 'Ansel', 'Brennan', 'Cyrus', 'Dorian', 'Emeric', 'Faolan', 'Gideon', 'Hale', 'Ivo', 'Jasper', 'Kieran', 'Leander', 'Matthias', 'Nico', 'Oswin', 'Quillon'],
  women: ['Lyra', 'Mirabel', 'Seraphine', 'Elowen', 'Isolde', 'Calla', 'Nimue', 'Sylva', 'Wren', 'Junie', 'Maelis', 'Aveline', 'Ilsa', 'Juno', 'Niamh', 'Sela', 'Aria', 'Briony', 'Celeste', 'Delphine', 'Esme', 'Fleur', 'Giselle', 'Hazel', 'Iris', 'Liora', 'Marisol', 'Odette', 'Posy', 'Rosalind', 'Thea', 'Vivienne'],
  // Fighter pictures 1-8 (`arena-fig-<n>`): odd numbers are men, even numbers women. From 9 on (2026-12-10, user: "make the arena
  // like the photos", rivals there wear the heroes' own looks): the painted classes' looks (`<art>-look-<id>`, see HERO_ART).
  figs: 8,
  figPool() {
    if (this._pool) return this._pool;
    const out = []; for (let n = 1; n <= this.figs; n++) out.push({ src: 'arena-fig-' + n, male: n % 2 === 1 });
    const H = typeof HERO_ART !== 'undefined' ? HERO_ART : null;
    if (H) for (const [k, sex] of [['saber', 1], ['caster', 0], ['assassin', 1], ['summoner', 0], ['paladin', 1]]) for (const l of H[k]?.looks || []) if (!/^sup/.test(l.id)) out.push({ src: H[k].art + '-look-' + l.id, male: !!sex });
    return (this._pool = out);
  },
  fig(n) { const p = this.figPool(); return p[(n - 1) % p.length]; },
  // Ranking Reward (photo): [last rank, honor, Moon Pearls].
  daily: [[1, 20000, 5000], [5, 16000, 4000], [10, 12000, 3000], [20, 10000, 2500], [50, 8000, 2000], [100, 6000, 1500],
    [200, 4000, 1000], [500, 3000, 800], [Infinity, 2000, 600]],
  // Honor Shop, restocked every day at 00:00 UTC: [id, honor, a day]; id 'pearls:<n>' pays Moon Pearls.
  shop: [['matMount', 1000, 6], ['matElf', 1000, 6], ['sealbag', 600, 9], ['awakenCore', 1000, 2], ['matCloak', 1000, 3],
    ['matBack', 1000, 3], ['matFootprint', 1000, 3], ['matTail', 1000, 3], ['ascendShard', 1200, 3], ['relicDust', 800, 5], ['titanKey', 1500, 2], ['titanTorch', 900, 2], ['chest3', 20000, 1], ['petegg', 20000, 1], ['pearls:5000', 30000, 1]],
  logMax: 20,
  // The AI field grows with the server (economy pass 2026-12-15: with the field fixed at her first-entry power a growing player was No.1
  // within weeks for good). `typical` = power of a full-day free player by server day (sim); the field's base never drops below
  // `fieldShare` of it, so a typical player stands near the middle, a strong payer near the top, and No.1 needs ~4x the typical power.
  typical: [[0, 30e3], [1, 32e3], [2, 86e3], [3, 166e3], [5, 358e3], [7, 543e3], [10, 724e3], [14, 1.14e6], [20, 1.59e6], [30, 2.2e6], [45, 3.68e6],
    [60, 5.47e6], [90, 8.4e6], [120, 14e6], [150, 19.5e6], [180, 26.8e6]],
  typicalGrow: 1.008,   // a day after the last row
  fieldShare: .6,
  // Power scale (2026-12-16): the typical power of a server day = an on-curve player of the server's level (WonderScale).
  typicalAt(d) { return typeof WonderScale !== 'undefined' && typeof WonderProgress !== 'undefined' ? WonderScale.power(WonderProgress.srvLevelAt(d)) : this.typical[0][1]; },
  fieldBase(s, now = Date.now()) { const d = typeof WonderProgress !== 'undefined' && WonderProgress.server ? WonderProgress.server(s, now).day : 0; return Math.round(this.typicalAt(d) * this.fieldShare); },
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  period(now = Date.now()) { return this.day(now - this.settleHour * 3600e3); },
  nextSettle(now = Date.now()) { const d = new Date(now); d.setUTCHours(this.settleHour, 0, 0, 0); if (d.getTime() <= now) d.setUTCDate(d.getUTCDate() + 1); return d.getTime(); },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  // AI number i (1 = the strongest) of the field; its shown place also depends on where Reina stands.
  aiPts(i) { const k = (this.size - i) / (this.size - 1); return Math.round(800 + 8000 * k ** 2.2); },
  ai(base, i) {
    const r = this.rng(i * 7919 + 17), k = (this.size - i) / (this.size - 1), fig = 1 + Math.floor(r() * this.figPool().length), list = this.fig(fig).male ? this.men : this.women;
    return { i, name: list[Math.floor(r() * list.length)] + (i % 3 ? '' : ' ' + 'ABCDEFGHJKLMNPRSTVW'[Math.floor(r() * 19)] + '.'),
      pts: this.aiPts(i), power: Math.round(base * (.5 + 3.5 * k ** 3) * (i > this.tail ? 1 - (1 - this.tailLow) * (i - this.tail) / (this.size - this.tail) : 1) * (.97 + r() * .06)), level: Math.max(1, Math.round(10 + 140 * k ** 2 + r() * 6)),
      fig, likes: Math.round(4 + 160 * k ** 3 + r() * 12), ai: true };
  },
  // Her place: one more than the AI with more points (AI with equal points stay ahead).
  rankOf(pts) { let lo = 1, hi = this.size + 1; while (lo < hi) { const m = (lo + hi) >> 1; if (this.aiPts(m) >= pts) lo = m + 1; else hi = m; } return lo; },
  shownRank(i, mine) { return i >= mine ? i + 1 : i; },
  state(s, now = Date.now()) {
    const v = s.arena && typeof s.arena === 'object' ? s.arena : {};
    if (v.pts === undefined) {   // saves from the first Sky Arena build (rank swap, Arena Coins)
      v.pts = this.startPts; v.honor = v.coins || 0;
      for (const k of ['rank', 'best', 'coins', 'used', 'bought', 'day']) delete v[k];
      if (v.shop && v.shop.week) delete v.shop;
    }
    v.honor ??= 0; v.seed ??= 0; v.log ??= []; v.att ??= this.max; v.at ??= now;
    if (v.att < this.max) { const n = Math.floor((now - v.at) / this.regenMs); if (n > 0) { v.att = Math.min(this.max, v.att + n); v.at += n * this.regenMs; } }
    if (v.att >= this.max) v.at = now;
    if (v.base) { const fb = this.fieldBase(s, now); if (fb > v.base) v.base = fb; }
    const today = this.day(now);
    if (v.bday !== today) { v.bday = today; v.bought = 0; }
    if (!v.shop || v.shop.day !== today) v.shop = { day: today, b: {} };
    if (!v.liked || v.liked.day !== today) v.liked = { day: today, ids: [] };
    s.arena = v; return v;
  },
  // Sets the field's power scale once and pays the ranking reward of every 22:00 settlement that passed.
  roll(s, power, now = Date.now()) {
    const v = this.state(s, now), p = this.period(now); let due = null;
    if (!v.base) v.base = Math.max(1000, Math.round(power || 1000));
    if (v.period !== p) {
      if (v.period && v.in) { const rank = this.rankOf(v.pts), b = this.bracket(rank); due = { period: v.period, rank, honor: b[1], pearls: b[2] }; v.honor += b[1]; s.pearls = (s.pearls || 0) + b[2]; }
      v.period = p;
    }
    return { v, due };
  },
  bracket(rank) { return this.daily.find(b => rank <= b[0]); },
  restoreIn(s, now = Date.now()) { const v = this.state(s, now); return v.att >= this.max ? 0 : v.at + this.regenMs - now; },
  // Three rivals: two above her, one just below (at the top: the three below).
  // Measured 2026-12-26: points never fall, so after about a month a casual player stood beside rivals she could not beat any more and
  // lost every fight for good. So one of the three can always be beaten: when none is at most `easyAt` of her power, the one below
  // her is looked for further down (`easyPow` x her power; the weakest places `tail`..`size` are people who hardly play). Such a win
  // gives few points. A hero below even the weakest place meets that rival at `easyPow` of her power. The choice is kept (`v.ez`) until the rivals change, so growing in between never swaps the chosen rival.
  myPower(s) { return typeof WonderGear !== 'undefined' && WonderGear.stats ? WonderGear.stats(s).power : 0; },
  easyRival(s, v, me, out, power) {
    const key = v.seed + ':' + me + ':' + v.base; if (v.ez && v.ez[0] === key) return v.ez;
    const p = power || this.myPower(s), last = out[2]; let i = last, pw = 0;
    if (p && out.every(j => this.ai(v.base, j).power > p * this.easyAt)) {
      while (i < this.size && this.ai(v.base, i).power > p * this.easyPow) i++;
      const names = out.slice(0, 2).map(j => this.ai(v.base, j).name.split(' ')[0]);
      while (i < this.size && names.includes(this.ai(v.base, i).name.split(' ')[0])) i++;
      if (this.ai(v.base, i).power > p * this.easyAt) pw = Math.max(1, Math.round(p * this.easyPow));
    }
    return (v.ez = pw ? [key, i, pw] : [key, i]);
  },
  // The rival chosen first: the highest one she beats with at least `pickAt`, else the best chance.
  best(s, list, power) {
    const o = list.map(f => this.odds(s, f, power)); let b = -1;
    list.forEach((f, k) => { if (o[k] >= this.pickAt && (b < 0 || f.pts > list[b].pts)) b = k; });
    return b < 0 ? o.indexOf(Math.max(...o)) : b;
  },
  rivals(s, now, power) {
    const v = this.state(s, now), me = this.rankOf(v.pts);
    if (me <= 1) return [1, 2, 3].map(i => this.ai(v.base, i));
    const gap = Math.max(1, Math.ceil(me * .025)), r = this.rng(v.seed * 31 + me), out = [];
    for (const k of [-2.5, -1, 1]) {
      let i = Math.min(this.size, Math.max(1, me + Math.round(gap * k * (.6 + r() * .8)) - (k > 0 ? 1 : 0)));
      const used = () => out.includes(i) || out.some(j => { const a = this.ai(v.base, j), b = this.ai(v.base, i); return a.fig === b.fig || a.name.split(' ')[0] === b.name.split(' ')[0]; });
      for (let t = 0; t < 12 && used(); t++) i = Math.min(this.size, Math.max(1, i + (k > 0 ? 1 : -1)));
      while (out.includes(i)) i = i > 1 ? i - 1 : i + 1;
      out.push(i);
    }
    const ez = this.easyRival(s, v, me, out, power); out[2] = ez[1];
    return out.map((i, k) => k === 2 && ez[2] ? { ...this.ai(v.base, i), power: ez[2] } : this.ai(v.base, i));
  },
  refresh(s, now) { this.state(s, now).seed++; },
  // Every challenge is a battle (user, 2026-12-10: "if you challenge someone you need a battle"); Skip jumps to the result.
  // The earlier rule (a fight only on a big power gap, none for a repeat) is kept in `showFightGap` for reference.
  showFight() { return true; },
  showFightGap(s, foe, power, now = Date.now()) {
    const v = this.state(s, now), today = this.day(now), k = Math.max(power, 1) / Math.max(foe.power, 1);
    if (v.log.some(e => e.foe === foe.name && this.day(e.t) === today)) return false;
    return k >= this.bigGap || k <= 1 / this.bigGap;
  },
  chance(power, foe) { return Math.max(.05, Math.min(.97, .5 + (power / foe - 1) * 1.5)); },
  // A lost fight keeps her points (as in the reference: "when you fail, the points remain the same").
  gain(my, foe, win) { const d = foe - my; return win ? Math.max(1, Math.min(40, Math.round(20 + d / 20))) : 0; },
  // PvP by stats (2026-12-19): her fighter = her real stats (scaled to `power` when a caller passes another number), the rival's
  // = a stat sheet of its build at its power (Pvp.ai); the fight is played blow by blow (Pvp.sim), seeded.
  hasPvp() { return typeof Pvp !== 'undefined' && typeof WonderGear !== 'undefined'; },
  meF(s, power) { const f = Pvp.from(WonderGear.stats(s), s.name || '', s); return power ? Pvp.scaleTo(f, power) : f; },
  foeF(foe) { return Pvp.ai(foe.power, foe.i * 131 + 7, foe.name); },
  buildOf(foe) { return Pvp.build(foe.i * 131 + 7); },
  oddsCache: {},
  odds(s, foe, power) {
    if (!this.hasPvp()) return this.chance(power, foe.power);
    const key = foe.i + ':' + foe.power + ':' + Math.round(power);
    if (this.oddsCache[key] === undefined) { if (Object.keys(this.oddsCache).length > 60) this.oddsCache = {}; this.oddsCache[key] = Pvp.odds(this.meF(s, power), this.foeF(foe), foe.i * 17 + 5, 30); }
    return this.oddsCache[key];
  },
  fight(s, i, power, now = Date.now()) {
    const { v } = this.roll(s, power, now);
    const foe = v.att < 1 ? null : this.rivals(s, now, power).find(f => f.i === i); if (!foe) return null;
    const seed = v.seed * 977 + v.pts * 13 + i + v.log.length * 7;
    let win, sim = null, me = null, them = null;
    if (this.hasPvp()) { me = this.meF(s, power); them = this.foeF(foe); sim = Pvp.sim(me, them, seed); win = sim.win; }
    else win = this.rng(seed)() < this.chance(power, foe.power);
    const from = this.rankOf(v.pts), gain = this.gain(v.pts, foe.pts, win);
    if (v.att >= this.max) v.at = now;
    v.att--; v.in = true; v.pts = Math.max(0, v.pts + gain); v.seed++;
    const honor = win ? Math.round(this.honorWin * (typeof MustDo !== 'undefined' ? MustDo.timedMul('honor', now) : 1)) : this.honorLoss; v.honor += honor;
    const to = this.rankOf(v.pts);
    v.log.unshift({ t: now, foe: foe.name, pts: foe.pts, win, gain, from, to }); v.log.length = Math.min(v.log.length, this.logMax);
    return { win, foe, from, to, gain, pts: v.pts, honor, sim, me, them };
  },
  buyMaxOf(s) { const lv = typeof Patron !== 'undefined' ? Patron.level(s) : 0; return Math.min(this.buyMax, this.buyBase + (lv >= 8) + (lv >= 10)); },
  buy(s, now) { const v = this.state(s, now); if (v.bought >= this.buyMaxOf(s) || (s.scales || 0) < this.buyPrice) return false; s.scales -= this.buyPrice; v.bought++; v.att++; return true; },
  ware(id) { return this.shop.find(x => x[0] === id); },
  shopLeft(s, id, now) { const w = this.ware(id); return w ? w[2] - (this.state(s, now).shop.b[id] || 0) : 0; },
  shopBuy(s, id, now) {
    const w = this.ware(id), v = this.state(s, now);
    if (!w || this.shopLeft(s, id, now) < 1 || v.honor < w[1]) return false;
    v.honor -= w[1]; v.shop.b[id] = (v.shop.b[id] || 0) + 1;
    if (id.startsWith('pearls:')) s.pearls = (s.pearls || 0) + Number(id.slice(7)); else WonderGear.bagAdd(s, id, 1);
    return true;
  },
  // Likes in the ranking: one per player a day, up to `likeMax`, each pays a little gold.
  like(s, i, now) { const v = this.state(s, now); if (v.liked.ids.includes(i) || v.liked.ids.length >= this.likeMax) return false; v.liked.ids.push(i); s.gold = (s.gold || 0) + this.likeGold; return true; },
  top(s, n = 50) {
    const v = this.state(s), me = this.rankOf(v.pts), rows = [];
    for (let k = 1; k <= Math.min(n, this.size + 1); k++) rows.push(k === me ? { me: true, rank: me, pts: v.pts } : { ...this.ai(v.base || 1000, k < me ? k : k - 1), rank: k });
    return rows;
  },
  due(s, now) { return this.state(s, now).att > 0; },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi, opt = (n, lo, hi) => n === undefined || int(n, lo, hi);
    if (!opt(v.pts, 0, 1e7) || !opt(v.honor, 0, 1e12) || !opt(v.att, 0, this.max + this.buyMax) || !opt(v.bought, 0, this.buyMax) || !opt(v.seed, 0, 1e9) || !opt(v.base, 1, 1e12)) return false;
    if (!opt(v.rank, 1, this.size + 1) || !opt(v.best, 1, this.size + 1) || !opt(v.coins, 0, 1e9) || !opt(v.used, 0, 99)) return false;
    if (v.at !== undefined && !Number.isFinite(v.at)) return false;
    if (v.ez !== undefined && !(Array.isArray(v.ez) && (v.ez.length === 2 || v.ez.length === 3 && int(v.ez[2], 1, 1e15)) && typeof v.ez[0] === 'string' && int(v.ez[1], 1, this.size))) return false;
    for (const k of ['day', 'bday', 'period']) if (v[k] !== undefined && typeof v[k] !== 'string') return false;
    if (v.log !== undefined && (!Array.isArray(v.log) || v.log.length > this.logMax)) return false;
    if (v.liked !== undefined && !(v.liked && typeof v.liked.day === 'string' && Array.isArray(v.liked.ids) && v.liked.ids.length <= this.likeMax && v.liked.ids.every(i => int(i, 1, this.size)))) return false;
    if (v.shop === undefined) return true;
    return !!v.shop && typeof (v.shop.day ?? v.shop.week) === 'string' && v.shop.b && typeof v.shop.b === 'object' && Object.values(v.shop.b).every(n => int(n, 0, 99));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Ladder = Ladder;

// LADDER_UI ---------------------------------------------------------------------------------------------------------
let ladderBusy = false, ladderPick = -1, ladderPage = 'arena', ladderTimer = 0, ladderPending = null, ladderClock = 0;
function ladderState() {
  const { v, due } = Ladder.roll(S, stats().power);
  if (due) {
    if (WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Sky Arena: No.' + fmt(due.rank), from: 'Arena Herald', text: 'The arena ranking was settled at 22:00 UTC. Your place: No.' + fmt(due.rank) + '. ' + fmt(due.honor) + ' Honor and ' + fmt(due.pearls) + ' Moon Pearls went straight to your wallet.', items: {} });
    save();
  }
  return v;
}
const ladderHonor = (cls = '') => `<i class="ar-coin ${cls}" aria-hidden="true">✦</i>`;
const ladderFig = (f, cls = '') => `<img class="${cls}${f.fig > Ladder.figs ? ' cl' : ''}" src="${artPath(Ladder.fig(f.fig).src)}" alt="">`;
function ladderClockText(ms) { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 3600) + ':' + String(Math.floor(t / 60) % 60).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); }
function ladderTick() {
  const el = $('#arRestore');
  if (!el || screen !== 'cityGameplay') { clearInterval(ladderClock); ladderClock = 0; return; }
  const ms = Ladder.restoreIn(S); if (!ms && el.dataset.full !== '1') return cityGameplay();
  el.textContent = ms ? ladderClockText(ms) : 'Challenges full';
}
function ladderRoom(tabs) {
  if (ladderBusy && !$('.ar-duel')) { clearTimeout(ladderTimer); ladderBusy = false; ladderPending = null; }   // she left in the middle of a battle: without this Challenge stayed dead
  if (ladderPage === 'shop') return ladderShopPage(tabs);
  const v = ladderState(), power = stats().power, me = Ladder.rankOf(v.pts), rivals = Ladder.rivals(S, undefined, power);
  if (!rivals[ladderPick]) ladderPick = Ladder.best(S, rivals, power);
  const spots = ['back', 'left', 'right'];
  const figs = rivals.map((f, k) => {
    const c = Ladder.odds(S, f, power), tone = c >= .7 ? 'easy' : c >= .4 ? 'even' : 'hard';
    return `<button class="ar-fig ${spots[k]} ${k === ladderPick ? 'on' : ''}" onclick="ladderPick=${k};cityGameplay()" aria-label="${esc(f.name)}">${denPlain}
      <span class="ar-tag"><b>${esc(f.name)} <em>AI</em></b><span class="ar-crown">${wico('crown')} ${fmt(f.pts)}</span><span class="ar-pw ${tone}"><i>${{ easy: 'Easy', even: 'Even', hard: 'Tough' }[tone]}</i>⚔ ${($('#stage')?.clientWidth||900)<=560?WonderProgress.fmtBig(f.power):fmt(f.power)}</span>${Ladder.hasPvp() ? `<span class="ar-build">${($('#stage')?.clientWidth||900)<=560?'Win':Ladder.buildOf(f).name+' · win'} ${Math.round(c * 100)}%</span>` : ''}</span>
      <span class="ar-ring"></span>${ladderFig(f, 'ar-body')}</button>`;
  }).join('');
  const ms = Ladder.restoreIn(S);
  if (!ladderClock) ladderClock = setInterval(ladderTick, 1000);
  return `<div class="ar2">
    <img class="ar2-bg" src="${artPath('arena-bg')}" alt="">
    <div class="ar2-top"><span class="ar2-title">Arena</span><button class="ar2-q" onclick="ladderRules()">${denPlain}?</button>
      <span class="ar2-chip">${ladderHonor()}${fmt(v.honor)}</span><span class="ar2-chip">${typeof pearlIcon === 'function' ? pearlIcon() : ''}${fmt(S.pearls || 0)}</span><span class="ar2-chip">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>
    <div class="ar2-stage">${figs}</div>
    <div class="ar2-panel">
      <div class="ar2-tools">${[['Ranking Reward', 'ladderRewards()', wico('gift')], ['Honor Shop', "ladderPage='shop';cityGameplay()", wico('medal')], ['Competition Ranking', 'ladderRanks()', wico('cup')]].map(([n, f, i]) => `<button onclick="${f}">${denPlain}<i>${i}</i><small>${n}</small></button>`).join('')}</div>
      <div class="ar2-info"><span>Your Power: <b>${fmt(power)}</b></span><button class="ar2-link" onclick="ladderRecord()">${denPlain}Challenge Record</button>
        <span>My Ranking: <b>${me > Ladder.size ? '—' : fmt(me)}</b></span><span class="ar-crown">${wico('crown')} ${fmt(v.pts)}</span></div>
 <div class="ar2-btns"><button class="ar2-refresh" onclick="ladderRefresh()">${denPlain}Refresh</button>${Ladder.hasPvp() ? `<button class="ar2-cmp" onclick="ladderCompare()">${denPlain}Compare</button>` : ''}<button class="ar2-go" ${ladderBusy ? 'disabled' : ''} onclick="ladderGo()">${denPlain}Challenge</button></div>
      <div class="ar2-foot"><span>${ms ? `Challenge restores in <b id="arRestore">${ladderClockText(ms)}</b>` : `<b id="arRestore" data-full="1">Challenges full</b>`}</span>
        <span class="ar2-att">Attempts: <b class="${v.att ? '' : 'no'}">${v.att} times</b><button class="ar-plus" onclick="ladderBuyPop()">${denPlain}+</button></span></div>
    </div>${tabs}</div>`;
}
// The duel: both fighters, health bars that drain with hits for about three seconds, then the result window.
function ladderGo() {
  if (ladderBusy && $('.ar-duel')) return;   // left in the middle of a battle: that battle is over, a new one may start
  const v = ladderState(); if (v.att < 1) return ladderBuyPop();
  const f = Ladder.rivals(S)[ladderPick]; if (!f) return;
  const power = stats().power, show = Ladder.showFight(S, f, power), lv = WonderProgress.level(S.xp || 0), res = Ladder.fight(S, f.i, power); if (!res) return;
  res.xp = Math.max(1, Math.round(WonderProgress.need(lv) * (res.win ? Ladder.xpWin : Ladder.xpLoss))); gain(0, 0, res.xp);
  if (typeof trailTick === 'function') trailTick('arena');
  ladderPick = -1; save(); ladderBusy = true;
  const room = $('.ar2'); if (!room || !show) { ladderBusy = false; return ladderResult(res); }
  ladderBattle(room, res, power);
}
// The battle (2026-12-10, user: "Reina is squashed and it is somehow fast, think of something more interesting"): FIGHT! banner,
// turns with a lunge, a glowing shot flying across, an impact burst, flinch and damage numbers; every 4th attack of a side is its
// skill (name banner, three shots, white flash, CRIT); the loser falls (K.O.), then the result. About 10 s; Skip jumps to the result.
const LADDER_TURN = 640, LADDER_SKILL = 1000;
function ladderSkillName(src) { const m = { male: 'Sky Cleave', mage: 'Starfall', rogue: 'Phantom Rush', summ: 'Spirit Stampede', pal: 'Dawnbreaker' }; return m[String(src).split('-')[0]] || 'Tempest Strike'; }
function ladderBattle(room, res, power) {
  const mine = typeof heroPainted === 'function' && heroPainted() ? ladderSkillName(heroPainted().art) : 'Celestial Arrow', theirs = ladderSkillName(Ladder.fig(res.foe.fig).src);
  const ov = document.createElement('div'); ov.className = 'ar-duel ar-duel2'; ov.style?.setProperty?.('--abg', `url('${artPath('arena-bg')}')`);
  ov.innerHTML = `<div class="ar-side me"><span class="ar-plat"></span><img src="${reinaWorldLookPath()}" alt=""><div class="ar-hud"><b>${esc(heroNm())}</b><i><em></em></i><small>⚔ ${fmt(power)}</small></div></div><div class="ar-vs">VS</div>
    <div class="ar-side foe"><span class="ar-plat"></span>${ladderFig(res.foe)}<div class="ar-hud"><b>${esc(res.foe.name)} <em>AI</em></b><i><em></em></i><small>⚔ ${fmt(res.foe.power)}</small></div></div>
    <div class="ar-banner">FIGHT!</div><button class="ar-skip" onclick="ladderSkip()">${denPlain}Skip</button>`;
  room.appendChild(ov);
  const sides = [...ov.querySelectorAll('.ar-side')], bars = ov.querySelectorAll('.ar-hud i em'), r = Ladder.rng(res.foe.i * 31 + res.pts);
  const winner = res.win ? 0 : 1, loser = 1 - winner;
  // The blows: the real stat fight when there is one (PvP by stats), else the old even split.
  let acts;
  if (res.sim) acts = res.sim.acts;
  else {
    let n = 11 + Math.floor(r() * 3); if ((n - 1) % 2 !== winner) n++;
    const turns = []; for (let t = 0; t < n; t++) turns.push(t % 2);
    const split = (side, total) => { const idx = turns.map((a, t) => a === side ? t : -1).filter(t => t >= 0), w = idx.map((t, k) => (k % 4 === 3 ? 2.4 : .7 + r() * .6)); const sum = w.reduce((a, b) => a + b, 0); return Object.fromEntries(idx.map((t, k) => [t, w[k] / sum * total])); };
    const dmg = { ...split(winner, 100), ...split(loser, 100 - Math.round(20 + r() * 50)) }, hp = [1, 1], pow = [power, res.foe.power], c = [0, 0];
    acts = turns.map((a, t) => { hp[1 - a] = Math.max(0, hp[1 - a] - dmg[t] / 100); const skill = ++c[a] % 4 === 0; return { a, skill, crit: skill, dmg: Math.round(pow[a] * dmg[t] / 100 * (2.2 + r() * .4)), hp: [...hp] }; });
  }
  const n = acts.length, step = n > 16 ? LADDER_TURN * 16 / n : LADDER_TURN;
  const center = el => { const a = el.getBoundingClientRect(), b = ov.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height * .42]; };
  const fx = (cls, x, y, html = '', life = 900) => { const d = document.createElement('span'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; d.innerHTML = html; ov.appendChild(d); setTimeout(() => d.remove(), life); return d; };
  const banner = (txt, cls = '') => { const b = ov.querySelector('.ar-banner'); b.textContent = txt; b.className = 'ar-banner ' + cls; void b.offsetWidth; b.classList.add('on'); };
  const shot = (a, delay, big) => setTimeout(() => {
    if (!ov.isConnected) return;
    const [x0, y0] = center(sides[a].querySelector('img')), [x1, y1] = center(sides[1 - a].querySelector('img')), d = fx('ar-shot ' + (a ? 'foe' : 'me') + (big ? ' big' : ''), 0, 0, '', 600);
    const ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    d.animate([{ transform: `translate(${x0}px,${y0 - 14 + r() * 28}px) rotate(${ang}deg) scale(.5)`, opacity: .2 }, { transform: `translate(${x1}px,${y1 - 10 + r() * 20}px) rotate(${ang}deg) scale(1)`, opacity: 1 }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
  }, delay);
  const turn = t => {
    if (!ov.isConnected) return;
    if (t >= n) return ladderKO();
    ov.classList.add('going'); const x = acts[t], a = x.a, b = 1 - a, skill = x.skill, img = sides[a].querySelector('img');
    img.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${a ? -7 : 7}%) scale(1.04)` }, { transform: 'translateX(0)' }], { duration: 380, easing: 'ease-out' });
    if (skill) { banner(a ? theirs + '!' : mine + '!', a ? 'foe' : 'me'); ov.classList.remove('flash'); void ov.offsetWidth; ov.classList.add('flash'); }
    const shots = skill ? 3 : 1; for (let q = 0; q < shots; q++) shot(a, 120 + q * 110, skill);
    setTimeout(() => {
      if (!ov.isConnected) return;
      bars[0].style.width = Math.round(x.hp[0] * 100) + '%'; bars[1].style.width = Math.round(x.hp[1] * 100) + '%';
      const tgt = sides[b], [px, py] = center(tgt.querySelector('img')), ox = px + (r() - .5) * 60;
      (x.procs || []).forEach((pc, q) => { const w = pvpProcWord(pc), on = w.side ? b : a, [qx, qy] = center(sides[on].querySelector('img')); fx('ar-proc ' + w.cls, qx, qy - 170 - q * 34, w.text, 1300); });
      if (!x.miss && !x.dmg) return;
      if (x.miss) { fx('ar-num2 miss', ox, py - 40, 'MISS', 1000); return; }
      tgt.classList.remove('hit'); void tgt.offsetWidth; tgt.classList.add('hit');
      fx('ar-boom' + (skill ? ' big' : '') + (a ? ' foe' : ' me'), px, py, '', 700);
      fx('ar-num2' + (x.crit ? ' crit' : ''), ox, py - 40, (x.crit ? '<small>CRIT</small>' : x.block ? '<small>BLOCK</small>' : '') + '-' + fmt(x.dmg), 1100);
    }, 120 + (shots - 1) * 110 + 300);
    ladderTimer = setTimeout(() => turn(t + 1), skill ? Math.max(step, LADDER_SKILL * step / LADDER_TURN) : step);
  };
  const ladderKO = () => {
    if (!ov.isConnected) return;
    sides[loser].classList.add('ko'); sides[winner].classList.add('win'); banner(res.win ? 'K.O.!' : 'Defeated', res.win ? 'me' : 'foe');
    ladderTimer = setTimeout(() => ladderFinish(res), 1500);
  };
  banner('FIGHT!', 'go'); ladderPending = res; ladderTimer = setTimeout(() => turn(0), 900);
}
function ladderSkip() { clearTimeout(ladderTimer); if (ladderPending) ladderFinish(ladderPending); }
function ladderFinish(res) { clearTimeout(ladderTimer); ladderPending = null; ladderBusy = false; $('.ar-duel')?.remove(); if (screen !== 'cityGameplay') return; cityGameplay(); ladderResult(res); }
const LADDER_EXIT = 5, LADDER_EXIT_REPORT = 12; let ladderExitT = 0;
// Result like the reference: VS card (her points +n, the rival's -n), EXP and Honor gained, auto exit after a few seconds.
function ladderResult(res) {
  if (screen === 'cityGameplay') cityGameplay();
  const lost = res.win ? Math.max(1, Math.round(res.gain * 1.5)) : 0, face = (typeof reinaFaceUrl === 'function' && reinaFaceUrl()) || artPath('reina-avatar');
  const side = (img, name, pts, d) => `<div class="ar-vsd">${img}<b>${esc(name)}</b><small>${wico('crown')} ${fmt(pts)} <em class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '▲ ' + d : d < 0 ? '▼ ' + -d : ''}</em></small></div>`;
  resultShow({ win: res.win, title: res.win ? 'Victory!' : 'Defeat', kicker: res.win ? 'Success' : 'Your points stay the same', stars: null,
    body: `<div class="ar-vsc"><h4>Duel</h4><div class="ar-vsrow">${side(`<img class="ar-vsf" src="${face}" alt="">`, heroNm(), res.pts, res.gain)}<i class="ar-vsx">VS</i>${side(ladderFig(res.foe, 'ar-vsf fig'), res.foe.name + ' (AI)', Math.max(0, res.foe.pts - lost), -lost)}</div></div>
      <div class="bag-gains"><span class="bag-gain" style="--rarity:#8a6ad0">${uiIcon('exp')}<b>+${typeof xpFmt === 'function' ? xpFmt(res.xp) : fmt(res.xp)}</b><small>EXP</small></span><span class="bag-gain" style="--rarity:#e0a030">${ladderHonor()}<b>+${res.honor}</b><small>Honor</small></span></div>
      ${res.sim ? ladderReport(res) : ''}<p class="ar-exit">Auto exit in <b id="arExitN">${res.sim ? LADDER_EXIT_REPORT : LADDER_EXIT}</b>s</p>`,
    buttons: res.sim ? [['Exit', 'gold', 'ladderExit()'], ['Upgrade', 'violet', "ladderExit();go('powerHall')"]] : [['Exit', 'gold', 'ladderExit()']] });
  clearInterval(ladderExitT); let left = res.sim ? LADDER_EXIT_REPORT : LADDER_EXIT;
  const card = document.querySelector('.wr-card'); if (card) card.addEventListener('pointerdown', () => { clearInterval(ladderExitT); const e = document.querySelector('.ar-exit'); if (e) e.remove(); }, { once: true });
  ladderExitT = setInterval(() => { const n = document.getElementById('arExitN'); if (!n) return clearInterval(ladderExitT); if (--left <= 0) ladderExit(); else n.textContent = left; }, 1000);
}
// Battle report (PvP by stats): why the fight went this way, and the one stat that would help most against such a rival.
function ladderReport(res) {
  const lines = Pvp.report(res.me, res.them, res.sim), tip = Pvp.tip(res.me, res.them), b = Ladder.buildOf(res.foe);
  return `<div class="ar-rep"><h4>Battle report</h4><p class="ar-rep-foe">${esc(res.foe.name)}: <b>${b.name}</b> · ${b.line}</p>
    <ul>${lines.map(l => `<li class="${l.ok ? 'ok' : 'bad'}">${l.ok ? '▲' : '▼'} ${esc(l.t)}</li>`).join('')}</ul>
    ${tip.best ? `<p class="ar-rep-tip">Best upgrade against such rivals: <b>${tip.best.name}</b> <span class="w">(${esc(tip.best.where)})</span></p>` : ''}</div>`;
}
// Compare: her stats beside the chosen rival's, the rival's build, the win chance and the best upgrade.
const LADDER_CMP = [['atk', 'ATK'], ['hp', 'HP'], ['def', 'DEF'], ['pen', 'Armor Piercing'], ['crit', 'Crit Rate', '%'], ['cdmg', 'Crit DMG', '%'], ['cres', 'Crit RES', '%'],
  ['acc', 'Accuracy'], ['dodge', 'Dodge', '%'], ['block', 'Block', '%'], ['dmgB', 'DMG Bonus', '%'], ['dmgR', 'DMG Reduction', '%'], ['speed', 'Speed']];
function ladderCompare() {
  const f = Ladder.rivals(S)[ladderPick]; if (!f) return;
  const power = stats().power, me = Ladder.meF(S), them = Ladder.foeF(f), b = Ladder.buildOf(f), c = Ladder.odds(S, f, power), tip = Pvp.tip(me, them);
  const val = (n, u) => u ? (Math.round(n * 10) / 10) + u : Pvp.short(n);
  const rows = LADDER_CMP.map(([k, n, u]) => { const a = me[k], o = them[k], cls = Math.abs(a - o) / Math.max(1, Math.abs(o)) < .03 ? '' : a > o ? 'up' : 'down';
    return `<tr><th>${n}</th><td class="${cls}">${val(a, u)}</td><td>${val(o, u)}</td></tr>`; }).join('');
  popup(`<div class="ar-cmp"><h2>Compare</h2><p class="ar-cmp-foe">${esc(f.name)} <em>AI</em> · <b>${b.name}</b>: ${b.line}</p>
    <div class="ar-cmp-odds ${c >= .7 ? 'easy' : c >= .4 ? 'even' : 'hard'}">Win chance <b>${Math.round(c * 100)}%</b></div>
    <table><thead><tr><th></th><th>You</th><th>Rival</th></tr></thead><tbody>${rows}</tbody></table>
    ${tip.best ? `<p class="ar-rep-tip">Best upgrade against this rival: <b>${tip.best.name}</b> <span class="w">(${esc(tip.best.where)})</span></p>` : ''}
    <p class="ar-cmp-note">The fight is played blow by blow from these stats: power alone does not decide it.</p></div>`);
}
function ladderExit() { clearInterval(ladderExitT); resultClose(); if (screen === 'cityGameplay') cityGameplay(); }
function ladderRefresh() { Ladder.refresh(S); ladderPick = -1; save(); cityGameplay(); }
let ladderBuyN = 1;
function ladderBuyPop() {
  const v = Ladder.state(S), max = Ladder.buyMaxOf(S), room = Math.max(0, max - v.bought), lv = typeof Patron !== 'undefined' ? Patron.level(S) : 0;
  ladderBuyN = Math.max(room ? 1 : 0, Math.min(ladderBuyN, room));
  const nx = lv < 8 ? 8 : lv < 10 ? 10 : 0, crown = (n, txt, cls) => `<div class="mb-lv ${cls}"><span>${wico('crown')}<b>SVIP ${n}</b></span><small>${txt}</small></div>`;
  popup(`<div class="md-pop mb-pop"><h2>Number of purchases</h2><p>Spend <b>${fmt(ladderBuyN * Ladder.buyPrice)}</b> prisms to buy <b>${ladderBuyN}</b> attempt${ladderBuyN === 1 ? '' : 's'}?</p>
    <div class="mb-row">${crown(lv, `Can buy <b>${v.bought}/${max}</b> a day`, 'now')}${nx ? `<i>➜</i>${crown(nx, `Can buy <b>${Ladder.buyBase + (nx >= 8) + (nx >= 10)}</b> a day`, 'next')}` : ''}</div>
    <div class="mb-step"><button onclick="ladderBuyN=Math.max(1,ladderBuyN-1);ladderBuyPop()">${denPlain}−</button><b>${ladderBuyN}</b><button onclick="ladderBuyN++;ladderBuyPop()">${denPlain}+</button></div>
    <div class="den-actions"><button class="den-gold" onclick="$('#modal').close();go('patron')">${denPlain}Upgrade SVIP</button><button class="den-gold" ${!room || (S.scales || 0) < ladderBuyN * Ladder.buyPrice ? 'disabled' : ''} onclick="ladderBuy()">${denPlain}Buy Now</button></div></div>`);
}
function ladderBuy() { let n = 0; for (let k = 0; k < ladderBuyN; k++) if (Ladder.buy(S)) n++; if (!n) return; save(); $('#modal').close(); cityGameplay(); }
function ladderMedal(rank) { return rank <= 3 ? `<span class="ar-medal m${rank}">${rank}</span>` : `<span class="ar-medal">${fmt(rank)}</span>`; }
function ladderRow(f, v) {
  if (f.me) return `<li class="me">${ladderMedal(f.rank)}<span class="ar-av me"><img src="${reinaFaceUrl() || artPath('reina-avatar')}" alt=""><em>${level()}</em></span><span class="ar-nm"><b>Reina</b><small>${wico('crown')} ${fmt(f.pts)}</small></span><span class="ar-like on">👍<small>${fmt(7 + (v.log.length || 0))}</small></span></li>`;
  const liked = v.liked.ids.includes(f.i);
  return `<li>${ladderMedal(f.rank)}<span class="ar-av">${ladderFig(f)}<em>${f.level}</em></span><span class="ar-nm"><b>${esc(f.name)} <i>AI</i></b><small>${wico('crown')} ${fmt(f.pts)}</small></span><button class="ar-like ${liked ? 'on' : ''}" onclick="ladderLike(${f.i})">${denPlain}👍<small>${fmt(f.likes + (liked ? 1 : 0))}</small></button></li>`;
}
function ladderRanks() {
  const v = Ladder.state(S), me = Ladder.rankOf(v.pts), rows = Ladder.top(S, 50).map(f => ladderRow(f, v)).join('');
  popup(`<div class="ar-pop ar-rk"><h2>Competition Ranking</h2><ol class="ar-ranks">${rows}</ol><ol class="ar-ranks mine">${ladderRow({ me: true, rank: me > Ladder.size ? Ladder.size + 1 : me, pts: v.pts }, v)}</ol><p class="ar-note">Likes today ${v.liked.ids.length}/${Ladder.likeMax} · each pays ${Ladder.likeGold} gold</p></div>`);
}
function ladderLike(i) { if (!Ladder.like(S, i)) return toast('One like per player, ' + Ladder.likeMax + ' a day'); save(); const top = $('#modal .ar-ranks')?.scrollTop || 0; ladderRanks(); const l = $('#modal .ar-ranks'); if (l) l.scrollTop = top; }
function ladderRewards() {
  const v = Ladder.state(S), me = Ladder.rankOf(v.pts); let prev = 0;
  const rows = Ladder.daily.map(b => { const lo = prev + 1; prev = b[0]; const on = v.in && me >= lo && me <= b[0];
    const label = b[0] === Infinity ? 'After No.' + fmt(lo - 1) : lo === b[0] ? '' : fmt(lo) + '-' + fmt(b[0]);
    return `<li class="${on ? 'on' : ''}">${lo === b[0] ? ladderMedal(lo) : `<span class="ar-medal">${label}</span>`}<span class="ar-rt">${ladderHonor('big')}<b>${fmt(b[1])}</b></span><span class="ar-rt">${typeof pearlIcon === 'function' ? pearlIcon() : ''}<b>${fmt(b[2])}</b></span>${on ? '<em>Now</em>' : ''}</li>`; }).join('');
  popup(`<div class="ar-pop"><h2>Ranking Reward</h2><ul class="ar-rew">${rows}</ul><p class="ar-note">Settled at 22:00 UTC every day · next in ${ladderClockText(Ladder.nextSettle() - Date.now())}</p></div>`);
}
function ladderWareName(id) { return id.startsWith('pearls:') ? fmt(Number(id.slice(7))) + ' Moon Pearls' : WonderGear.bagItemById[id].name; }
function ladderWareIcon(id) { return id.startsWith('pearls:') ? (typeof pearlIcon === 'function' ? pearlIcon('big') : '') : bagIcon(id); }
function ladderShopPage(tabs) {
  const v = Ladder.state(S);
  const cards = Ladder.shop.map(([id, price, lim]) => { const left = Ladder.shopLeft(S, id), it = id.startsWith('pearls:') ? { rarity: 'r' } : WonderGear.bagItemById[id];
    return `<button class="ar-card r-${it.rarity} ${left < 1 ? 'sold' : v.honor < price ? 'poor' : ''}" onclick="ladderBuyWare('${id}')">${denPlain}<b>${esc(ladderWareName(id))}</b><span class="ar-ico">${ladderWareIcon(id)}${left < 1 ? '<em>Sold Out</em>' : ''}</span><small>Limited: ${left}/${lim}</small><span class="ar-price">${ladderHonor()}${price >= 10000 ? fmt(price / 1000) + 'K' : fmt(price)}</span></button>`; }).join('');
  return `<div class="ar-shop2">
    <div class="ar-sbanner"><img src="${artPath('arena-shop')}" alt=""><button class="ar-sback" data-back aria-label="Back to the arena" onclick="ladderPage='arena';cityGameplay()">‹</button>
      <span class="ar2-chip">${ladderHonor()}${fmt(v.honor)}</span><h2>Honor Shop</h2><p>Restock every day at <b>00:00 UTC</b></p></div>
    <div class="ar-cards">${cards}</div>${tabs}</div>`;
}
function ladderBuyWare(id) {
  if (!Ladder.shopBuy(S, id)) return toast(Ladder.shopLeft(S, id) < 1 ? 'Sold out today' : 'Not enough Honor');
  save(); toast('+ ' + ladderWareName(id)); cityGameplay();
}
function ladderRecord() {
  const v = Ladder.state(S), rk = n => n > Ladder.size ? '—' : fmt(n), rows = v.log.map(l => `<li class="${l.win ? 'w' : 'l'}"><b>${l.win ? 'Won' : 'Lost'}</b><span>vs ${esc(l.foe)} (AI, ${wico('crown')} ${fmt(l.pts)})</span><small>${l.gain > 0 ? '+' : ''}${l.gain} · No.${rk(l.to)}</small></li>`).join('');
  popup(`<div class="ar-pop"><h2>Challenge Record</h2>${rows ? `<ul class="ar-log">${rows}</ul>` : '<p>No fights yet.</p>'}</div>`);
}
function ladderRules() {
  const L = Ladder;
  howPop('Sky Arena', [
    [howPic('arena-fig-2'), 'Pick a rival', 'One of the three can always be beaten.'],
    [uiIcon('ranking'), 'Win points', 'Climb the ranking; a loss costs nothing.'],
    [howPic('arena-shop', 'cover'), 'Spend Honor', `${L.honorWin} a win, ${L.honorLoss} a loss, for the Honor Shop.`]],
    `Rewards by place every day at ${L.settleHour}:00 UTC.`,
    [['Challenges', `${L.max} stored, +1 every ${L.regenMs / 3600e3} h`], ['Buy more', `${L.buyBase} a day, ${L.buyPrice} prisms`]]);
}
