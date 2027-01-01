'use strict';
// Sky Rally (2026-12-20, owner: "a shared server PvE boss three times a day, so players of every faction have a reason to work
// together and help each other"). The Aurora Leviathan appears at three fixed SERVER times (UTC). Everyone fights the same boss
// with one shared health pool; there is no PvP. The boss strikes back (its attention is shared out: guards draw it), so defence,
// health, healing and support matter. One MAIN reward a UTC day for the first successful appearance (any of the three); it never
// shrinks with the number of fighters and does not depend on the last blow or a damage place. A success in the other two
// appearances pays Help Points for the Turtle’s Den (a small extra shop with weekly limits).
// Contribution (points) = active fighting time + damage (1 point = one second of an on-curve hero's damage) + healing + guarding
// (blows taken for the group) + support (Rally Cry / Mending Bloom raise the group's damage). A weak but active hero reaches the
// need in about two minutes; entering without fighting gives nothing. A fall keeps the contribution; back in the fight free after
// `respawnS` seconds.
// Boss health is fixed when the boss RISES (after a `rallyS` gathering phase): one on-curve hero-second x `T1` x (fighters gathered
// at the rise)^`nExp`, so every helper makes the fight shorter, and a fighter who comes later never raises it mid-fight.
// LOCAL SIMULATION: there is no shared server state yet. The other fighters are the hero's server bots (bots.js), joining by the
// same rules, seeded by the server and the appearance, so the fight is the same whenever it is looked at; only her own part is
// stored in the save. A real shared fight needs a server holding the pool, the fighter list and the contributions (see CLAUDE.md).
// Rules first (pure), UI below SKYRALLY_UI. All numbers are placeholders.
const SkyRally = {
  times: [[7, 30], [14, 0], [17, 30]],   // server time (UTC): between the Cloud War windows (00:00, 05:00, 11:00, 19:00)
  rallyS: 300, fightS: 1200,             // gathering phase (5 min), then up to 20 minutes before the boss flies away
  T1: 120, nExp: .85,                    // health: 120 hero-seconds for one fighter (a real hero deals about half a curve unit: ~4 min solo), x n^.85 for n gathered at the rise
  botEff: .5, roleDmg: { striker: 1, guard: .6, mender: .5 }, draw: { striker: 1, guard: 2.5, mender: .8 },
  attend: { visit: .06, light: .14, half: .24, full: .38, pay: .48, whale: .55 },
  stay: [90, 360], stayEarly: [300, 720],   // those who gathered stay 5-12 min after the rise (they set its health)
  fall: [70, 140], fallS: 8, respawnS: 8,
  need: 60, activeRate: .5, healPts: 20, guardPts: 10,
  cry: { cd: 20, secs: 8, boost: .2 }, mend: { secs: 6, boost: .1 },
  menderEvery: 4, menderHeal: .03, bossAtk: .45,
  main: { gold: 40000, pearls: 2000, items: { ascendShard: 2, awakenCore: 2, relicDust: 10, chest2: 1 } },
  help: { base: 10, max: 15, day: 30, cap: 300 },
  // Turtle’s Den: [ware, kind, item / theme, count, Help Points, a week]
  shop: [
    ['plume', 'item', 'wingPlume', 5, 20, 3], ['treat', 'item', 'petTreat', 10, 15, 3], ['dust', 'item', 'compDust', 20, 20, 2],
    ['shard', 'item', 'ascendShard', 1, 30, 2], ['awaken', 'item', 'awakenCore', 2, 30, 2], ['relic', 'item', 'relicDust', 10, 25, 2],
    ['pearls', 'pearls', '', 1500, 25, 3], ['frame', 'frame', 'foxwood', 1, 60, 1], ['bubble', 'bubble', 'foxwood', 1, 60, 1]
  ],
  cap: null,                             // test knob: at most this many bots come (Test journal, localStorage wow-tune.rally)
  boss: 'Nimbrael',   // the user's choice (2027-01-01); Leviathan is a name many games have
  day: (now = Date.now()) => Math.floor(now / 864e5),
  week: (now = Date.now()) => Math.floor((Math.floor(now / 864e5) + 3) / 7),
  app(day, i) { const [h, m] = this.times[i], start = day * 864e5 + (h * 60 + m) * 6e4, rise = start + this.rallyS * 1e3; return { id: day * 3 + i, day, i, start, rise, end: rise + this.fightS * 1e3 }; },
  byId(id) { return this.app(Math.floor(id / 3), id % 3); },
  apps(now = Date.now()) { const d = this.day(now); return this.times.map((_, i) => this.app(d, i)); },
  live(now = Date.now()) { return this.apps(now).find(a => now >= a.start && now < a.end) || null; },
  next(now = Date.now()) { const d = this.day(now); for (const day of [d, d + 1]) for (let i = 0; i < 3; i++) { const a = this.app(day, i); if (a.start > now) return a; } return null; },
  // The server level and one on-curve hero-second of damage there.
  lv(s, a) { try { return Math.max(1, WonderProgress.server(s?.srv ? s : { ...s }, a.start).level || 1); } catch { return 1; } },
  unit(L) { const W = globalThis.WonderScale; return Math.max(1, W.dpsAt(L) * W.at(L, 'atk') * W.hpK(L)); },
  // mulberry32 on a hash of the parts (xorshift with nearby seeds gave correlated first draws)
  rnd(...parts) { let h = 2166136261; for (const p of parts) { h = Math.imul(h ^ (p >>> 0), 16777619); h = Math.imul(h ^ ((p / 4294967296) >>> 0), 16777619); } let a = h >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  // The bots who come to this appearance (same for everyone looking at it).
  roster(s, a) {
    const B = globalThis.Bots, W = globalThis.WonderScale; if (!B || !W) return [];
    const seed = B.seedOf(s), key = seed + ':' + a.id + ':' + this.cap + ':' + Math.floor(a.start / 864e5); const C = this._rc ??= {}; if (C[key]) return C[key];
    const L = this.lv(s, a), Pc = Math.max(1, W.power(L)), out = [];
    B.rows(s, a.start).forEach(({ b, v }, idx) => {
      if (v.gone) return;
      const r = this.rnd(seed, a.id, idx, 7); if (r() >= (this.attend[b.prof] ?? .2)) return;
      const early = r() < .45, arr = early ? -this.rallyS + r() * this.rallyS : r() * 600, stay = early ? this.rallyS + this.stayEarly[0] + r() * (this.stayEarly[1] - this.stayEarly[0]) : this.stay[0] + r() * (this.stay[1] - this.stay[0]);
      const q = r(), role = q < .5 ? 'striker' : q < .75 ? 'guard' : 'mender';
      out.push({ id: b.id, name: b.name, fig: b.fig, fac: idx % 4, role, arr, stay, k: Math.max(.05, Math.min(3, Math.pow(v.power / Pc, 1 / .79))),
        fe: this.fall[0] + r() * (this.fall[1] - this.fall[0]), ph: r() * 60, save: r() < .5, lvl: v.level });
    });
    out.sort((x, y) => x.arr - y.arr);
    const list = this.cap == null ? out : out.slice(0, this.cap); list.key = key;
    if (Object.keys(C).length > 8) for (const k of Object.keys(C)) delete C[k];
    return (C[key] = list);
  },
  here(b, t) { return t >= b.arr && t < b.arr + b.stay; },
  down(b, t, menders) { if (!this.here(b, t)) return true; const x = (t - b.arr + b.ph) % b.fe; return x < this.fallS && !(b.save && menders > (b.role === 'mender' ? 1 : 0)); },
  // Second by second from the rise: the bots' cumulative damage, who is present.
  sim(s, a) {
    const list = this.roster(s, a), key = list.key || 'x', C = this._sc ??= {}; if (C[key]) return C[key];
    const U = this.unit(this.lv(s, a)), N = this.fightS, cum = new Float64Array(N + 2);
    let n0 = 0; for (const b of list) if (this.here(b, 0)) n0++;
    for (let t = 0; t <= N; t++) {
      const menders = list.filter(b => b.role === 'mender' && this.here(b, t)).length; let d = 0;
      for (const b of list) if (!this.down(b, t, menders)) d += U * b.k * this.botEff * this.roleDmg[b.role];
      cum[t + 1] = cum[t] + d;
    }
    if (Object.keys(C).length > 8) for (const k of Object.keys(C)) delete C[k];
    return (C[key] = { cum, n0, U });
  },
  present(s, a, t) { const list = this.roster(s, a), menders = list.filter(b => b.role === 'mender' && this.here(b, t)).length; return list.filter(b => this.here(b, t)).map(b => ({ ...b, dn: this.down(b, t, menders) })); },
  rec(s, a) { return this.state(s).h[a.id]; },
  // other real players on the closed test server (online.js): their damage on this appearance, how many gathered, the kill second
  oth(a) { const o = typeof onlineRallyOf === 'function' ? onlineRallyOf(a.id) : null; return o || { h: 0, joined: 0, k: null }; },
  hp0(s, a) { const r = this.rec(s, a), she = r && r.j ? 1 : 0, n = Math.max(1, this.sim(s, a).n0 + she + this.oth(a).joined); return Math.round(this.unit(this.lv(s, a)) * this.T1 * Math.pow(n, this.nExp)); },
  gathered(s, a, now = Date.now()) { const t = Math.min(0, (now - a.rise) / 1e3), r = this.rec(s, a); return this.roster(s, a).filter(b => b.arr <= t && b.arr + b.stay > t).length + (r && r.j ? 1 : 0); },
  sec(a, now) { return Math.max(0, Math.min(this.fightS, Math.floor((now - a.rise) / 1e3))); },
  // When the boss fell (ms), or null (still up / flew away). See the comment at the top: bots alone before her first entry,
  // then her total from her last leave on; a fall while she was in the hall is stored (`k`).
  deadAt(s, a) {
    const r = this.rec(s, a), { cum } = this.sim(s, a), hp = this.hp0(s, a), N = this.fightS;
    const o = this.oth(a); if (r && r.k != null || o.k != null) return a.rise + Math.min(r?.k ?? Infinity, o.k ?? Infinity) * 1e3;
    const firstIn = r && r.e != null ? Math.max(0, r.e) : N + 1;
    for (let t = 0; t <= Math.min(N, firstIn - 1); t++) if (cum[t + 1] + o.h >= hp) return a.rise + t * 1e3;
    if (!r || r.e == null) return null;
    for (let t = Math.max(0, Math.ceil(r.lt ?? 0)); t <= N; t++) if (cum[t + 1] + (r.h || 0) + o.h >= hp) return a.rise + t * 1e3;
    return null;
  },
  phase(s, a, now = Date.now()) { if (now < a.start) return 'soon'; if (now < a.rise) return 'rally'; const d = this.deadAt(s, a); if (d != null && d <= now) return 'down'; return now < a.end ? 'fight' : 'gone'; },
  left(s, a, now = Date.now()) { const { cum } = this.sim(s, a), r = this.rec(s, a); return Math.max(0, this.hp0(s, a) - cum[this.sec(a, now) + 1] - (r?.h || 0) - this.oth(a).h); },
  // Save: S.rally {mday, pts, hd:[day, n], h:{appId: rec}, wk:[week, {ware: n}], tot:{main, help, wins}}
  state(s) { const v = s.rally ??= {}; v.h ??= {}; v.pts ??= 0; v.hd ??= [0, 0]; v.wk ??= [0, {}]; v.tot ??= { main: 0, help: 0, wins: 0 }; return v; },
  read(s) { return s.rally || { h: {}, pts: 0, hd: [0, 0], wk: [0, {}], tot: { main: 0, help: 0, wins: 0 } }; },
  mainDone(s, now = Date.now()) { return this.read(s).mday === this.day(now); },
  helpToday(s, now = Date.now()) { const v = this.read(s); return v.hd[0] === this.day(now) ? v.hd[1] : 0; },
  rec0(s, a) { const v = this.state(s); return v.h[a.id] ??= { c: 0, h: 0, sup: 0, heal: 0, guard: 0, act: 0 }; },
  join(s, a, now = Date.now()) { const r = this.rec0(s, a); if (now < a.rise) r.j = 1; return r; },
  enter(s, a, now = Date.now()) { const r = this.join(s, a, now); const t = (now - a.rise) / 1e3; if (r.e == null) r.e = Math.max(0, t); return r; },
  leave(s, a, now = Date.now()) { const r = this.rec(s, a); if (r) r.lt = Math.max(r.lt || 0, (now - a.rise) / 1e3); },
  helpPts(c) { return Math.min(this.help.max, this.help.base + Math.floor(Math.max(0, c - this.need) / this.need * 5)); },
  // Settle every appearance that is over for her (the boss fell, or flew away): main reward or Help Points, exactly once.
  settle(s, now = Date.now()) {
    const v = this.state(s), out = [];
    for (const [id, r] of Object.entries(v.h)) {
      if (r.s) continue;
      const a = this.byId(+id), d = this.deadAt(s, a), over = d != null && d <= now || now >= a.end; if (!over) continue;
      if (d == null || d > a.end) { r.s = 'gone'; out.push({ a, r, kind: 'gone' }); continue; }
      if (r.c < this.need) { r.s = 'low'; out.push({ a, r, kind: 'low' }); continue; }
      v.tot.wins++;
      if (v.mday !== a.day) { v.mday = a.day; r.s = 'main'; v.tot.main++; out.push({ a, r, kind: 'main', pay: this.payMain(s) }); continue; }
      if (v.hd[0] !== a.day) v.hd = [a.day, 0];
      const p = Math.max(0, Math.min(this.helpPts(r.c), this.help.day - v.hd[1], this.help.cap - v.pts));
      v.hd[1] += p; v.pts += p; v.tot.help += p; r.s = 'help'; r.p = p; out.push({ a, r, kind: 'help', p });
    }
    // keep only the last two days of records
    const d0 = this.day(now) - 1; for (const id of Object.keys(v.h)) if (Math.floor(+id / 3) < d0 && v.h[id].s) delete v.h[id];
    return out;
  },
  payMain(s) {
    const m = this.main, G = WonderGear; s.gold = (s.gold || 0) + m.gold; s.pearls = (s.pearls || 0) + m.pearls;
    for (const [id, n] of Object.entries(m.items)) G.bagAdd(s, id, n); return m;
  },
  // Turtle’s Den
  ware(id) { return this.shop.find(w => w[0] === id); },
  bought(s, id, now = Date.now()) { const v = this.read(s); return v.wk[0] === this.week(now) ? v.wk[1][id] || 0 : 0; },
  wareLeft(s, id, now = Date.now()) { const w = this.ware(id); return w ? Math.max(0, w[5] - this.bought(s, id, now)) : 0; },
  buyWhy(s, id, now = Date.now()) { const w = this.ware(id); if (!w) return 'Unknown ware.'; if (this.wareLeft(s, id, now) < 1) return 'Sold out this week.'; if (this.read(s).pts < w[4]) return 'Not enough Help Points.'; return ''; },
  buy(s, id, now = Date.now()) {
    if (this.buyWhy(s, id, now)) return null; const w = this.ware(id), v = this.state(s);
    if (v.wk[0] !== this.week(now)) v.wk = [this.week(now), {}];
    v.pts -= w[4]; v.wk[1][id] = (v.wk[1][id] || 0) + 1;
    if (w[1] === 'item') WonderGear.bagAdd(s, w[2], w[3]);
    else if (w[1] === 'pearls') s.pearls = (s.pearls || 0) + w[3];
    else { const G = WonderGear, store = G.decoKinds[w[1]].store, x = G.supremeState(s); x[store][w[2]] = (x[store][w[2]] || 0) + w[3]; if (!x[w[1]]) x[w[1]] = w[2]; G.supremePack(s, x); }
    return w;
  },
  due(s, now = Date.now()) { try { const a = this.live(now); if (a && !this.mainDone(s, now) && ['rally', 'fight'].includes(this.phase(s, a, now))) return true; return this.shop.some(w => !this.buyWhy(s, w[0], now)) && this.read(s).pts >= 60; } catch { return false; } },
  valid(v) {
    if (v === undefined) return true; if (!v || typeof v !== 'object') return false;
    const n = (x, max = 1e12) => Number.isFinite(x) && x >= 0 && x <= max, i = x => Number.isSafeInteger(x) && x >= 0;
    if (v.mday !== undefined && !i(v.mday)) return false;
    if (!n(v.pts, 1e6) || !Array.isArray(v.hd) || v.hd.length !== 2 || !v.hd.every(x => n(x, 1e7))) return false;
    if (!Array.isArray(v.wk) || v.wk.length !== 2 || !n(v.wk[0], 1e7) || !v.wk[1] || typeof v.wk[1] !== 'object' || !Object.entries(v.wk[1]).every(([k, x]) => this.ware(k) && i(x) && x <= 99)) return false;
    if (!v.tot || !['main', 'help', 'wins'].every(k => n(v.tot[k], 1e9))) return false;
    if (!v.h || typeof v.h !== 'object' || Object.keys(v.h).length > 12) return false;
    return Object.entries(v.h).every(([k, r]) => /^\d+$/.test(k) && r && typeof r === 'object' && ['c', 'h', 'sup', 'heal', 'guard', 'act'].every(f => n(r[f], 1e18))
      && ['e', 'lt', 'k'].every(f => r[f] === undefined || Number.isFinite(r[f]) && r[f] >= -1 && r[f] <= 1e5) && (r.j === undefined || r.j === 1)
      && (r.s === undefined || ['main', 'help', 'low', 'gone'].includes(r.s)) && (r.p === undefined || n(r.p, 1e3)));
  }
};
if (typeof globalThis !== 'undefined') globalThis.SkyRally = SkyRally;

// SKYRALLY_UI
const ryLocal = ms => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const ryClock = ms => { const n = Math.max(0, Math.ceil(ms / 1e3)), h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60); return h ? h + 'h ' + String(m).padStart(2, '0') + 'm' : m + ':' + String(n % 60).padStart(2, '0'); };
let ryTimer = 0, ryTab = 'rally', ryNews = [];
function ryTune() { if (globalThis.WOW_SERVER) { SkyRally.cap = null; return; } try { const t = JSON.parse(localStorage.getItem('wow-tune') || '{}'); SkyRally.cap = Number.isInteger(t.rally) ? t.rally : null; } catch { } }
ryTune();
function rallySettle() { const out = SkyRally.settle(S); if (out.length) { ryNews.push(...out); for (const x of out) if ((x.kind === 'main' || x.kind === 'help') && typeof trailTick === 'function') trailTick('rally'); save(); } return out; }
function rallyOpen(tab) { if (tab) ryTab = tab; go('skyRally'); }
// What one wins: [id, picture, count, name, colour of its quality]
function rallyPrizes(m = SkyRally.main) { const G = WonderGear; return [['gold', uiIcon('gold'), m.gold, 'Gold', '#f0b53a'], ['pearl', uiIcon('pearl'), m.pearls, 'Moon Pearls', '#8f86e0'], ...Object.entries(m.items).map(([id, n]) => { const it = G.bagItemById?.[id]; return [id, typeof bagIcon === 'function' ? bagIcon(id) : '', n, it?.name || id, typeof bagHue === 'function' && it ? bagHue(it.rarity) : '#b89cff']; })]; }
const ryNum = n => n >= 1e4 ? fmt(n / 1e3) + 'K' : fmt(n);
function rallyRewardTiles(m) { return rallyPrizes(m).map(([, img, n, name, hue], i) => `<span class="wr-prize" style="--rarity:${hue};--d:${(.5 + i * .12).toFixed(2)}s">${img}<b>${ryNum(n)}</b><small>${esc(name)}</small></span>`).join(''); }
function rallyPrize(i) { const p = rallyPrizes()[i]; if (!p) return; if (typeof bagOpen === 'function' && WonderGear.bagItemById?.[p[0]]) bagOpen('i:' + p[0]); else toast(fmt(p[2]) + ' ' + p[3]); }
// The page is the place of the fight (2027-01-01, the user: "it's supposed to be in the same style"; lbyPage in crowdfight.js): the sky terrace, the Leviathan in his clouds,
// she and whoever has come. While the fight runs one sees the others fighting already.
const RY_BG = 'rally-terrace', RY_AT = [[.37, .12], [.23, -.12], [.13, .18], [.2, -.58], [.08, -.24], [.26, .34]], RY_AT1 = [[.34, .34], [.13, 0], [.37, -.34], [.13, .66]], RY_AT2 = [[.36, .12], [.22, -.2], [.1, 0]];
function rallyCrew(a, now, n) { const R = SkyRally, t = now < a.rise ? null : R.sec(a, now); return (t == null ? R.roster(S, a).filter(b => { const q = (now - a.rise) / 1e3; return b.arr <= q && b.arr + b.stay > q; }) : R.present(S, a, t).filter(b => !b.dn)).slice(0, n); }
function showSkyRally() {
  rallySettle(); const R = SkyRally, now = Date.now(), a = R.live(now), nx = R.next(now), v = R.read(S), done = R.mainDone(S, now);
  const ph = a ? R.phase(S, a, now) : null, rec = a ? R.rec(S, a) : null, W = $('#main')?.clientWidth || 900, slim = W < 561, low = ($('#main')?.clientHeight || 900) < 480, live = ph === 'rally' || ph === 'fight';
  const nxt = () => `Next at <b>${ryLocal(nx.start)}</b> · in <b data-ry="next">${ryClock(nx.start - now)}</b>`;
  let line = nxt(), play = ['Join', 'rallyJoin()', true], foe = '';
  if (ph === 'rally') { line = `Rises in <b data-ry="rise">${ryClock(a.rise - now)}</b> · <b data-ry="n">${R.gathered(S, a, now)}</b> here`; play = rec?.j ? ['You are in', 'rallyJoin()', true] : ['Join', 'rallyJoin()']; }
  else if (ph === 'fight') { const pc = Math.ceil(100 * R.left(S, a, now) / R.hp0(S, a)); foe = arfCard(R.boss, `<span data-ry="hp">${pc}%</span>`); line = `<b data-ry="n">${R.present(S, a, R.sec(a, now)).length + 1}</b> fighters · flies away in <b data-ry="end">${ryClock(a.end - now)}</b>`; play = [rec?.e != null ? 'Back in' : 'Fight', 'rallyFight()']; }
  else if (ph === 'down') line = `It has fallen! ${nxt()}`;
  if (typeof bagArtVars === 'function') bagArtVars();
  const shop = SkyRally.shop.some(w => !R.buyWhy(S, w[0], now)) && v.pts >= 60;
  lbyPage({ cls: 'lby-rally', bg: RY_BG, name: foe ? '' : 'Sky Rally', foe, bare: true, back: "go('home')",
    row: done ? null : rallyPrizes().map(([, img, n], i) => [img, ryNum(n), `rallyPrize(${i})`]),
    line: (done && live ? 'Today’s prize is yours · now Help Points<br>' : '') + line, play,
    pics: [['flag', 'Den', 'rallyShop()', shop], ['scroll', 'Rules', 'rallyRules()']] });
  const most = low ? 2 : W < 760 ? 3 : 5, crew = live ? rallyCrew(a, now, most) : [], team = crew.map(b => ({ name: b.name, male: b.fig % 2 === 1 }));
  crwHunt({ calm: ph !== 'fight', names: low ? 2 : true, bg: RY_BG, ring: slim ? ($('#main')?.clientHeight || 900) < 720 ? .53 : .57 : .66, yl: .62, y: slim ? .44 : .56, k: slim ? .84 : .74, at: (low ? RY_AT2 : slim ? RY_AT1 : RY_AT).slice(0, team.length + 1), beastAt: slim ? [.7, .1] : [.72, .06], big: low ? 1.65 : slim ? 1.5 : 2, team, foe: { art: 'rally-levi' } });
  const barNow = () => { const pc = 100 * R.left(S, a) / R.hp0(S, a); document.querySelectorAll('.lby-rally .ar-hud i em').forEach(e => { if (e.style) e.style.width = pc.toFixed(1) + '%'; }); return Math.ceil(pc) + '%'; };
  if (ph === 'fight') barNow();
  clearInterval(ryTimer); let beat = 0; ryTimer = setInterval(() => { if (screen !== 'skyRally') { clearInterval(ryTimer); return; } const n = Date.now(), b = R.live(n); beat++;
    if ((b?.id ?? -1) !== (a?.id ?? -1) || (b && R.phase(S, b, n) !== ph) || ph === 'rally' && !(beat % 4) && !$('#modal')?.open && rallyCrew(a, n, most).map(x => x.id).join() !== crew.map(x => x.id).join()) { showSkyRally(); return; }
    const set = (k, t) => { const e = document.querySelector('[data-ry="' + k + '"]'); if (e && e.textContent !== t) e.textContent = t; };
    if (a) { set('rise', ryClock(a.rise - n)); set('end', ryClock(a.end - n)); set('n', String(ph === 'rally' ? R.gathered(S, a, n) : R.present(S, a, R.sec(a, n)).length + 1)); } if (nx) set('next', ryClock(nx.start - n));
    if (ph === 'fight' && !document.hidden) { set('hp', barNow()); const m = team.length, U = R.unit(R.lv(S, a)); if (m) { crwHit({ by: 1 + beat % m, dmg: Math.round(U * (.5 + Math.random() * .8)), crit: !(beat % 5), skill: !(beat % 7) }); if (m > 2) setTimeout(() => screen === 'skyRally' && crwHit({ by: 1 + (beat + 2) % m, dmg: Math.round(U * .7) }), 480); if (!(beat % 3)) crwHit({ by: 'foe', on: 1 + (beat / 3 | 0) % m, dmg: Math.round(U * .2), cost: 0 }); } } }, 1000);
  if (ryNews.length) setTimeout(rallyNewsShow, 300);
}
function rallyJoin() { const a = SkyRally.live(); if (!a) return; if (Date.now() >= a.rise) { rallyFight(); return; } const r = SkyRally.join(S, a); save(); if (typeof onlineRally === 'function') onlineRally(a, r, null); showSkyRally(); }
function rallyRules() {
  const R = SkyRally;
  howPop('Sky Rally', [
    [howPic(RY_BG, 'cover'), 'Three times a day', R.apps(Date.now()).map(x => ryLocal(x.start)).join(', ')],
    [uiIcon('attack'), 'Help win', `All factions together. About two minutes (${R.need} points).`],
    [uiIcon('gift'), 'Main reward', `Once a day. Later wins: Help Points, ${R.helpToday(S)}/${R.help.day} today.`]],
    `Fall? Back in ${R.respawnS} s, points kept · other fighters are AI for now.`);
}
function rallyShop() { storeOpen('rally'); }
function rallyNewsShow() {
  if (!ryNews.length || $('#modal')?.open) return; const list = ryNews.splice(0), main = list.find(x => x.kind === 'main'), help = list.filter(x => x.kind === 'help').reduce((s, x) => s + x.p, 0);
  if (!main && !help) { const low = list.find(x => x.kind === 'low'); if (low) toast('Sky Rally: contribution ' + Math.floor(low.r.c) + '/' + SkyRally.need + ' was too little for a reward.'); return; }
  resultShow({ title: main ? 'Rally won!' : 'Thanks for helping!', kicker: 'SKY RALLY', stars: 3, win: true,
    body: (main ? `<div class="wr-prizes">${rallyRewardTiles(main.pay)}</div>` : '') + (help ? `<p class="wr-note">+${help} Help Points for the Turtle’s Den</p>` : ''),
    buttons: [['Confirm', 'gold', 'resultClose()']] });
}
// ---- the fight: the dungeon crawl engine, kind 'wboss' (world.js / dungeon-crawl.js call these) ----
function rallyFight() {
  const R = SkyRally, now = Date.now(), a = R.live(now); if (!a) { toast('Nimbrael is not here now.'); return; }
  if (now < a.rise) { rallyJoin(); return; }
  if (R.phase(S, a, now) !== 'fight') { showSkyRally(); return; }
  if (game?.running && !game.ended) { toast('Finish or leave your current adventure first.'); return; }
  R.enter(S, a, now); save(); $('#modal')?.open && $('#modal').close();
  stopGame(); screen = 'dungeon'; document.body.dataset.screen = screen; nav(); $('#main').scrollTop = 0;
  startBattle('wboss', 'rally', { id: a.id });
}
function rallyDungeon() { return { id: 'rally', name: 'Sky Rally', label: 'SKY RALLY', boss: SkyRally.boss, enemy: [SkyRally.boss, SkyRally.boss, SkyRally.boss], recommended: level(), color: '#7fd3ff', art: 'rally-boss', gold: 0, wishes: 0, xp: 0 }; }
function rallyEnemy(g) {
  const R = SkyRally, a = R.byId(g.rallyRun.id), L = R.lv(S, a), st = { ...WonderScale.foe(L, 1, 15), attack: WonderScale.foe(WonderScale.levelFor(stats().power || 0, L), 1, 15).attack }, hp0 = R.hp0(S, a), hp = Math.max(1, Math.round(R.left(S, a)));
  g.enemy = { name: R.boss, maxhp: hp0, hp, attack: Math.round(st.attack * R.bossAtk), special: st.special, def: st.def, edef: st.edef, color: '#7fd3ff', boss: true, accuracy: 100, dodge: 0, crit: 6, critResistance: 10 };
  Object.assign(g, { ryA: a, ryU: R.unit(L), ryHp: hp, ryWall: Date.now(), ryHit: -9, ryCryCD: 0, ryCry: 0, ryMend: 0, ryMendT: 0, ryDown: 0, ryNext: 0 });
  g.enemyCD = 1.8; g.telegraph = 0; g.specialCD = 4.5; g.attackCD = .5; battleLog('The ' + R.boss + ' rises. Fight together!');
}
function ryPts(g, n) { const r = SkyRally.rec0(S, g.ryA); r.c += n; }
// Every frame before the normal battle step. Returns true while she is down (nothing else happens then).
function rallyTick(g, dt) {
  const R = SkyRally, a = g.ryA, r = R.rec0(S, a), now = Date.now(), wdt = Math.min(1, Math.max(0, (now - g.ryWall) / 1e3)); g.ryWall = now;
  // her direct damage since the last frame = what battleDamage took off the pool
  const hit = Math.max(0, g.ryHp - g.enemy.hp); if (hit > 0) { r.h += hit; ryPts(g, hit / g.ryU); g.ryHit = g.clock; }
  r.lt = Math.max(r.lt || 0, (now - a.rise) / 1e3); // last second she was in the hall, however she leaves
  const t = R.sec(a, now), { cum } = R.sim(S, a), dps = cum[Math.min(R.fightS, t) + 1] - cum[Math.min(R.fightS, t)];
  // support: Rally Cry and Mending Bloom raise the group's damage while they last
  let boost = 0; if (now < g.ryCry) boost += R.cry.boost; if (now < g.ryMend) boost += R.mend.boost;
  if (boost && dps > 0) { const x = dps * boost * wdt; r.h += x; r.sup += x; ryPts(g, x / g.ryU); }
  if (g.enemyCD > (g.ryCDp ?? 9) + .4) g.ryBite = g.clock; g.ryCDp = g.enemyCD;
  const alive = now >= g.ryDown;
  if (alive && g.clock - g.ryHit < 3) { r.act += wdt; ryPts(g, R.activeRate * wdt); }
  // menders heal her
  const here = R.present(S, a, t), menders = here.filter(b => b.role === 'mender' && !b.dn);
  if (alive && menders.length && now >= g.ryNext) { g.ryNext = now + R.menderEvery * 1e3 / menders.length; const m = menders[Math.floor(Math.random() * menders.length)], hl = Math.min(g.maxhp - g.hp, Math.round(g.maxhp * R.menderHeal)); if (hl > 0) { g.hp += hl; if (!g.auto) g.particles.push({ text: '+' + hl + ' ' + m.name, x: g.crawl ? g.crawl.hero.x : 205, y: g.crawl ? g.crawl.hero.y - 130 : 170, color: '#9ef0b0', life: 1.1 }); } }
  // the shared pool
  if (typeof onlineRally === 'function') onlineRally(a, r);
  g.enemy.hp = Math.max(0, R.hp0(S, a) - cum[t + 1] - r.h - R.oth(a).h); g.ryHp = g.enemy.hp;
  if (g.enemy.hp <= 0) { r.k = Math.min(t, R.oth(a).k ?? t); if (typeof onlineRally === 'function') onlineRally(a, r, r.k); save(); endBattle(true); return true; }
  if (now >= a.end) { r.lt = R.fightS; save(); rallyEnd(g, false, 'gone'); return true; }
  if (Math.floor(g.clock) !== Math.floor(g.clock - dt)) save();
  if (!alive) { // she is down: the picture goes on (numbers fade, shots land, allies fight), only her own part waits
    g.clock += dt; tickImpacts(g, dt); g.flash = Math.max(0, g.flash - dt); g.effects = (g.effects || []).filter(e => (e.life -= dt) > 0); g.particles = g.particles.filter(p => (p.life -= dt) > 0); for (const p of g.particles) p.y -= dt * 30;
    if (g.crawl) { g.crawl.shots = []; g.crawl.danger = null; g.telegraph = 0; g.crawl.petShots = (g.crawl.petShots || []).filter(p => (p.life -= dt) > 0); g.crawl.petFx = (g.crawl.petFx || []).filter(p => (p.life -= dt) > 0); }
    battleHUD(); return true;
  }
  if (g.auto) { if (g.hp < g.maxhp * .55 && g.healCD <= 0) rallyHeal(); if (now >= g.ryCryCD && here.length) rallyCry(); }
  return false;
}
function rallyCry() { const g = game; if (!g || g.mode !== 'wboss' || Date.now() < g.ryDown) return; const now = Date.now(); if (now < g.ryCryCD) return; const R = SkyRally; g.ryCryCD = now + R.cry.cd * 1e3; g.ryCry = now + R.cry.secs * 1e3; ryPts(g, 3); if (!g.auto) g.particles.push({ text: 'RALLY CRY · allies +' + Math.round(R.cry.boost * 100) + '%', x: 360, y: (g.crawl?.hero.y || 300) - 160, color: '#ffd76a', life: 1.4 }); battleLog('Rally Cry: the group strikes harder.'); }
function rallyHeal() { const g = game; if (!g || g.mode !== 'wboss' || Date.now() < g.ryDown || g.healCD > 0) return; const R = SkyRally, before = g.hp; g.healCD = 12; const healed = Math.min(g.maxhp - g.hp, Math.round(g.maxhp * .25)); g.hp += healed; g.ryMend = Date.now() + R.mend.secs * 1e3; ryPts(g, healed / g.maxhp * R.healPts + 2); R.rec0(S, g.ryA).heal += healed; if (!g.auto) g.particles.push({ text: 'MENDING BLOOM +' + healed, x: g.crawl ? g.crawl.hero.x : 205, y: g.crawl ? g.crawl.hero.y - 110 : 190, color: '#a7e8b9', life: 1.2 }); void before; }
// The boss's attention is shared out among everyone in the fight (guards draw it).
function rallyTarget(g) { const here = SkyRally.present(S, g.ryA, SkyRally.sec(g.ryA, Date.now())).filter(b => !b.dn); let sum = 1; for (const b of here) sum += SkyRally.draw[b.role]; let x = Math.random() * sum; if (x < 1) return null; x -= 1; for (const b of here) { x -= SkyRally.draw[b.role]; if (x < 0) return b; } return null; }
if (typeof enemyStrike === 'function') { const ryStrike0 = enemyStrike; enemyStrike = function (m, special, danger) { const g = game; if (g?.mode !== 'wboss') return ryStrike0(m, special, danger); if (g.ended || Date.now() < g.ryDown) return; const b = rallyTarget(g); if (b) { if (!g.auto) g.particles.push({ text: '→ ' + b.name + (b.role === 'guard' ? ' blocks' : ''), x: 470, y: (g.crawl?.enemy.y || 300) - 200, color: '#cfe4ff', life: .9 }); return; } const hp = g.hp; ryStrike0(m, special, danger); const lost = Math.max(0, hp - Math.max(0, g.hp)); if (lost > 0) { const r = SkyRally.rec0(S, g.ryA); r.guard += lost; ryPts(g, lost / g.maxhp * SkyRally.guardPts); } }; }
// endBattle(kind 'wboss'): a win, or her fall (back after a short pause), or a retreat.
function rallyEnd(g, won, why) {
  const R = SkyRally, a = g.ryA;
  if (!won && why !== 'gone' && g.hp <= 0 && Date.now() < a.end && R.left(S, a) > 0) { // she fell: back in the fight for free
    g.ended = false; g.running = true; g.ryDown = Date.now() + R.respawnS * 1e3; g.hp = 0; battleLog('You fall! Back in ' + R.respawnS + ' s.');
    setTimeout(() => { if (game === g && !g.ended) { g.hp = g.maxhp; g.shield = g.maxshield; g.particles.push({ text: 'BACK IN THE FIGHT', x: g.crawl ? g.crawl.hero.x : 205, y: g.crawl ? g.crawl.hero.y - 120 : 180, color: '#ffe48a', life: 1.4 }); } }, R.respawnS * 1e3);
    return;
  }
  g.ended = true; g.running = false; R.leave(S, a); if (won) { const r = R.rec0(S, a); const hit = Math.max(0, g.ryHp - g.enemy.hp); if (hit > 0) { r.h += hit; r.c += hit / g.ryU; } if (r.k == null) r.k = R.sec(a, Date.now()); }
  const out = rallySettle(); save(); const mine = out.find(x => x.a.id === a.id); ryNews = ryNews.filter(x => x !== mine);
  const r = R.rec(S, a), c = Math.floor(r?.c || 0);
  const big = n => WonderProgress.fmtBig(Math.round(n)), did = [['Damage', (r?.h || 0) - (r?.sup || 0)], ['Support', r?.sup || 0], ['Healing', r?.heal || 0], ['Blows taken', r?.guard || 0]].filter(x => x[1] >= 1);
  const lines = `<p class="wr-note ry-mine">Your contribution <b>${c}</b> / ${R.need}${c >= R.need ? ' ✓' : ''}</p>${did.length ? `<div class="ry-did">${did.map(([k, n]) => `<span><b>${big(n)}</b><small>${k}</small></span>`).join('')}</div>` : ''}`;
  let body = lines, title = won ? 'Nimbrael defeated!' : why === 'gone' ? 'It flew away' : 'You left the fight';
  if (mine?.kind === 'main') body += `<div class="wr-prizes">${rallyRewardTiles(mine.pay)}</div>`;
  else if (mine?.kind === 'help') body += `<p class="wr-note">+${mine.p} Help Points${mine.p < R.helpPts(r.c) ? ' (daily limit reached)' : ''}</p>`;
  else if (mine?.kind === 'low') body += `<p class="wr-note">Too little contribution for a reward this time.</p>`;
  else if (!won && why !== 'gone') body += `<p class="wr-note">Your points stay. Come back before it falls!</p>`;
  if (won) { g.particles = []; if (g.crawl) g.crawl.shots = []; g.victoryAt = typeof performance !== 'undefined' ? performance.now() : Date.now(); }
  setTimeout(() => resultShow({ title, kicker: 'SKY RALLY', stars: won && c >= R.need ? 3 : won ? 1 : 0, body, win: won, buttons: [['Sky Rally', 'gold', "resultClose();go('skyRally')"], ['Home', 'violet', "resultClose();go('home')"]] }), won ? DUNGEON_WIN_SHOW : 0);
}
function rallyLeave() { const g = game; if (g?.mode === 'wboss' && !g.ended) { g.ended = true; g.running = false; SkyRally.leave(S, g.ryA); save(); } gamePaused = false; go('skyRally'); }
// The panel at the bottom right: her part so far, her two support actions, how many fight (they stand there with their names) and for how long.
function rallyList(g) {
  const box = $('#crawlList'); if (!box || !g.ryA) return; const R = SkyRally, now = Date.now(), t = R.sec(g.ryA, now), here = R.present(S, g.ryA, t), r = R.rec(S, g.ryA);
  const down = now < g.ryDown, cry = Math.max(0, Math.ceil((g.ryCryCD - now) / 1e3)), heal = Math.ceil(g.healCD || 0), c = Math.floor(r?.c || 0);
  if (!box.querySelector('.ry-panel')) box.innerHTML = `<div class="ry-panel"><p class="ry-me"></p><div class="ry-acts"><button onclick="rallyCry()">${denPlain}<span></span></button><button onclick="rallyHeal()">${denPlain}<span></span></button></div><p class="ry-left"></p></div>`;
  const put = (e, html) => { if (e && e.__ry !== html) { e.__ry = html; e.innerHTML = html; } }, [b1, b2] = box.querySelectorAll('.ry-acts button');
  put(box.querySelector('.ry-me'), `Your part <b>${c}</b>${c >= R.need ? ' ✓' : '/' + R.need}`);
  put(b1.querySelector('span'), cry ? cry + ' s' : 'Rally Cry'); put(b2.querySelector('span'), heal ? heal + ' s' : 'Mend');
  if (b1.disabled !== !!(cry || down)) b1.disabled = !!(cry || down); if (b2.disabled !== !!(heal || down)) b2.disabled = !!(heal || down);
  put(box.querySelector('.ry-left'), `<b>${here.length + 1}</b> fighters · <b>${ryClock(g.ryA.end - now)}</b>`);
}
// The boss (inside the crawl's creature transform) and up to five allies on the floor around it (any faction).
// They really fight (2027-01-01, they had stood there like statues and sent little dots): the crew of crowdfight.js in three poses; who carries a blade runs in, who has magic throws it, menders send hers to the hero.
const RY_SPOT = [[-150, 150], [70, 178], [-262, 96], [142, 112], [-118, -58]], RY_NEAR = { saber: 1, assassin: 1, paladin: 1 };
function rallyCast(g, here) { const key = here.map(b => b.id).join(); if (g.ryCastK !== key) { g.ryCastK = key; const k = crwCast(here.map(b => ({ name: b.name, male: b.fig % 2 === 1 }))); g.ryCast = here.map((b, i) => CRW_CREW[k[i]]); } return g.ryCast; }
function drawRallyAllies(c, g, e, front) {
  if (!g.ryA) return; const t = motionAllowed() ? g.clock || 0 : 0, im = artBitmap('crowd-fighters'), K = crawlHudK(), fs = Math.round(15 * K), H = 142, s = H / CRW_BODY, h = g.crawl.hero, ex = g.lootFrom?.ex ?? e.x/* after the win the foe's place is moved away */, won = g.enemy.hp <= 0, step = won ? Math.min(1, ((g.clock || 0) - (g.ryWon ??= g.clock || 0)) / .5) : 0/* they make room for the chest */;
  const here = SkyRally.present(S, g.ryA, SkyRally.sec(g.ryA, Date.now())).slice(0, 5), cast = rallyCast(g, here);
  here.forEach((b, i) => {
    const [cls, look, , feet] = cast[i], col = HERO_ART[cls]?.looks.find(l => l.id === look)?.col || ARF_COL[cls], mend = b.role === 'mender', near = RY_NEAR[cls] && !mend, x = ex + RY_SPOT[i][0] + (won ? [100, 78, -20, 60, 0][i] * step : 0), y = e.y + RY_SPOT[i][1]; if (front !== y > e.y) return;
    const to = mend ? [h.x, h.y - 70] : [ex - 30 + i * 16, e.y - 84 + i * 12], dir = to[0] >= x ? 1 : -1, T = 2.3 + i * .31, q = (t + i * .73) % T, on = t && !b.dn && q < .85 && !won, pose = !on ? 0 : q < .32 ? 1 : q < .64 ? 2 : 0;
    const go = on && near ? Math.sin(Math.PI * Math.min(1, q / .8)) : 0, X = x + (to[0] - dir * 84 - x) * go, Y = y + (e.y + 10 + i * 5 - y) * go, hop = on && near && q < .3 ? Math.sin(Math.PI * q / .3) * 16 : won && t ? Math.abs(Math.sin(t * 6 + i)) * 12 : 0;
    c.save(); c.globalAlpha = b.dn ? .38 : 1; crawlShade(c, X, Y + 1, 34);
    if (im?.naturalWidth) { const u = im.naturalWidth / (CRW_W * 3), br = 1 + Math.sin(t * 3 + i) * .008; c.translate(X, Y - hop); c.scale(dir / br, br); if (b.dn) c.rotate(-.5); c.drawImage(im, CRW_W * pose * u, CRW_H * CRW_CREW.indexOf(cast[i]) * u, CRW_W * u, CRW_H * u, -feet[pose * 2] * s, -feet[pose * 2 + 1] * s, CRW_W * s, CRW_H * s); }
    c.restore();
    if (on && !near && q > .3 && q < .62) { const p = (q - .3) / .32, x0 = x + dir * 40, y0 = y - H * .56, an = Math.atan2(to[1] - y0, to[0] - x0), z = 66; c.save(); c.translate(x0 + (to[0] - x0) * p, y0 + (to[1] - y0) * p); c.rotate(an); if (Math.cos(an) < 0) c.scale(1, -1); arfPic(c, cls === 'summoner' ? 0 : 1, mend ? '#6fe08c' : col, -z * .82, -z * .47, z, z); c.restore(); }
    const sh = near ? q - .34 : q - .62; if (on && sh > 0 && sh < .2 && g.enemy.hp > 0) { c.save(); c.globalAlpha = (1 - sh / .2) * (mend ? .6 : .9); hitStar(c, mend ? '#8ff0a4' : col, to[0], to[1], 50 + sh * 190, i); c.restore(); }
    c.save(); c.globalAlpha = b.dn ? .6 : 1; c.font = '800 ' + fs + 'px WonderRound, Arial'; c.textAlign = 'center'; c.lineWidth = fs * .26; c.lineJoin = 'round'; c.strokeStyle = '#43206e'; const ny = Y + fs + 3; c.strokeText(b.name, X, ny); c.fillStyle = '#fff4d8'; c.fillText(b.name, X, ny); c.restore();
  });
}
// The terrace of the page goes on as the hall of the fight
function rallyScene(c, LW, LH, OY) { const im = artBitmap(RY_BG); if (!im?.complete || !im.naturalWidth) return false; /* the far edge of the floor (.45 of the picture) lies behind everybody's feet */const k = Math.max(LW / im.naturalWidth, LH / im.naturalHeight, (LH - OY - 222) / (.55 * im.naturalHeight)), w = im.naturalWidth * k, h = im.naturalHeight * k; c.drawImage(im, (LW - w) / 2, Math.min(0, Math.max(LH - h, OY + 222 - h * .45)), w, h); return true; }
// She fell: a pale figure on the floor and a clear count until she is back (drawn by drawCrawl instead of the standing hero).
function rallyDownLeft(g) { return g?.mode === 'wboss' && !g.ended ? Math.max(0, (g.ryDown - Date.now()) / 1e3) : 0; }
function drawRallyDown(c, g, h, left) {
  c.save(); c.globalAlpha = .4; drawReina(c, { ...g, spriteIdle: true }, h.x, h.y + 5, 135, 180); c.restore();
  const z = Math.round(23 * crawlHudK()); c.save(); c.font = '800 ' + z + 'px WonderRound, Arial'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z * .26; c.strokeStyle = '#43206e'; const s = 'Back in ' + Math.ceil(left), x = Math.max(c.measureText(s).width / 2 + 8, h.x); c.strokeText(s, x, h.y - 78); c.fillStyle = '#fff4d8'; c.fillText(s, x, h.y - 78); c.restore();
}
// The Leviathan: he breathes, gathering its strength, the strike (three cells of rally-levi, scripts/build-rally-art.py)
function drawRallyBoss(c, g) {
  const im = artBitmap('rally-levi'), t = motionAllowed() ? g.clock || 0 : 0; if (!im?.naturalWidth) return false; const Z = im.naturalHeight, B = CRW_SHEET['rally-levi'], s = 300 / (B[3] / 1200 * Z), bite = t - (g.ryBite ?? -9), cell = bite < .5 ? 2 : g.telegraph > 0 || g.enemyCD < .5 ? 1 : 0;
  const fx = (B[0] + B[2] / 2) / 1200 * Z * s, fy = (B[1] + B[3]) / 1200 * Z * s, push = bite < .5 ? -46 * Math.sin(Math.PI * bite / .5) : 0;
  c.save(); c.shadowColor = g.flash > 0 ? '#fff' : '#cfeaff'; c.shadowBlur = 8; c.translate(528 + push, 306); c.scale(1, 1 + Math.sin(t * 1.9) * .012); softImage(c, im, cell * Z, 0, Z, Z, -fx, -fy, Z * s, Z * s); c.restore(); return true;
}
// Home icon line and the Day Plan count
function rallyHomeTime() { const R = SkyRally, now = Date.now(), a = R.live(now); if (a && ['rally', 'fight'].includes(R.phase(S, a, now))) return 'Live'; const n = R.next(now); return n ? ryLocal(n.start) : ''; }
