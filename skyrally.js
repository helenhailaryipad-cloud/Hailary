'use strict';
// Sky Rally (2026-12-20, owner: "a shared server PvE boss three times a day, so players of every faction have a reason to work
// together and help each other"). The Aurora Leviathan appears at three fixed SERVER times (UTC). Everyone fights the same boss
// with one shared health pool; there is no PvP. The boss strikes back (its attention is shared out: guards draw it), so defence,
// health, healing and support matter. One MAIN reward a UTC day for the first successful appearance (any of the three); it never
// shrinks with the number of fighters and does not depend on the last blow or a damage place. A success in the other two
// appearances pays Help Points for the Rally Exchange (a small extra shop with weekly limits).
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
  // Rally Exchange: [ware, kind, item / theme, count, Help Points, a week]
  shop: [
    ['plume', 'item', 'wingPlume', 5, 20, 3], ['treat', 'item', 'petTreat', 10, 15, 3], ['dust', 'item', 'compDust', 20, 20, 2],
    ['shard', 'item', 'ascendShard', 1, 30, 2], ['awaken', 'item', 'awakenCore', 2, 30, 2], ['relic', 'item', 'relicDust', 10, 25, 2],
    ['pearls', 'pearls', '', 1500, 25, 3], ['frame', 'frame', 'foxwood', 1, 60, 1], ['bubble', 'bubble', 'foxwood', 1, 60, 1]
  ],
  cap: null,                             // test knob: at most this many bots come (Test journal, localStorage wow-tune.rally)
  boss: 'Aurora Leviathan',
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
  // Rally Exchange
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
const RY_ROLE = { striker: ['Striker', '⚔'], guard: ['Guard', '🛡'], mender: ['Mender', '✚'] };
const ryUtc = ms => new Date(ms).toISOString().slice(11, 16);
const ryLocal = ms => new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const ryClock = ms => { const n = Math.max(0, Math.ceil(ms / 1e3)), h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60); return h ? h + 'h ' + String(m).padStart(2, '0') + 'm' : m + ':' + String(n % 60).padStart(2, '0'); };
const ryFac = f => (typeof cloudFactions !== 'undefined' && cloudFactions[f]) || ['Faction', '', '', '#9ab'];
let ryTimer = 0, ryTab = 'rally', ryNews = [];
function ryTune() { if (globalThis.WOW_SERVER) { SkyRally.cap = null; return; } try { const t = JSON.parse(localStorage.getItem('wow-tune') || '{}'); SkyRally.cap = Number.isInteger(t.rally) ? t.rally : null; } catch { } }
ryTune();
function rallySettle() { const out = SkyRally.settle(S); if (out.length) { ryNews.push(...out); for (const x of out) if ((x.kind === 'main' || x.kind === 'help') && typeof trailTick === 'function') trailTick('rally'); save(); } return out; }
function rallyOpen(tab) { if (tab) ryTab = tab; go('skyRally'); }
function rallyRewardTiles(m) {
  const t = (img, n, name) => `<span class="ry-tile">${img}<b>${n}</b><small>${esc(name)}</small></span>`, G = WonderGear;
  return t(uiIcon('gold'), fmt(m.gold), 'Gold') + t(uiIcon('pearl'), fmt(m.pearls), 'Moon Pearls') + Object.entries(m.items).map(([id, n]) => t(typeof bagIcon === 'function' ? bagIcon(id) : '', '×' + n, G.bagItemById?.[id]?.name || id)).join('');
}
function showSkyRally() {
  rallySettle(); const R = SkyRally, now = Date.now(), a = R.live(now), nx = R.next(now), v = R.read(S), done = R.mainDone(S, now);
  const ph = a ? R.phase(S, a, now) : null, rec = a ? R.rec(S, a) : null;
  let stage;
  if (a && ph === 'rally') stage = `<p class="ry-state">The Leviathan rises in <b data-ry="rise">${ryClock(a.rise - now)}</b> · <span data-ry="n">${R.gathered(S, a, now)}</span> gathered</p>
    <button class="ry-go" onclick="rallyJoin()">${denPlain}${rec?.j ? 'Joined · enter when it rises' : 'Join the rally'}</button>
    <p class="ry-note">Join now or later: every helper makes the fight shorter.</p>`;
  else if (a && ph === 'fight') { const hp = R.hp0(S, a), lf = R.left(S, a, now); stage = `<div class="ry-bar"><i style="width:${(100 * lf / hp).toFixed(1)}%"></i></div>
    <p class="ry-state"><b>${Math.ceil(100 * lf / hp)}%</b> health · <span data-ry="n">${R.present(S, a, R.sec(a, now)).length + 1}</span> fighters · <b data-ry="end">${ryClock(a.end - now)}</b> left</p>
    <button class="ry-go" onclick="rallyFight()">${denPlain}${rec?.e != null ? 'Back into the fight' : 'Join the fight'}</button>`; }
  else if (a && ph === 'down') stage = `<p class="ry-state">The Leviathan has fallen at ${ryUtc(R.deadAt(S, a))} server time.</p><p class="ry-note">Next appearance at <b>${ryUtc(nx.start)}</b> server time (${ryLocal(nx.start)} your time) · in <b data-ry="next">${ryClock(nx.start - now)}</b></p>`;
  else stage = `<p class="ry-state">Next appearance at <b>${ryUtc(nx.start)}</b> server time</p><p class="ry-note">${ryLocal(nx.start)} your time · in <b data-ry="next">${ryClock(nx.start - now)}</b></p>`;
  const chips = R.apps(now).map(x => {
    const r = R.rec(S, x), p = R.phase(S, x, now), st = r?.s === 'main' ? ['ok', 'Main reward ✓'] : r?.s === 'help' ? ['ok', '+' + r.p + ' Help Points'] : r?.s === 'low' ? ['no', 'Too little contribution'] : r?.s === 'gone' ? ['no', 'It flew away'] : p === 'rally' || p === 'fight' ? ['live', 'Live now'] : p === 'soon' ? ['', 'Upcoming'] : ['', p === 'down' ? 'Fallen' : 'Over'];
    return `<div class="ry-chip ${st[0]}"><b>${ryUtc(x.start)}</b><small>${ryLocal(x.start)} yours</small><em>${st[1]}</em></div>`;
  }).join('');
  const main = done ? `<p class="ry-got">Today's reward received ✓ · more wins pay Help Points</p>` : `<p class="ry-sub">Today's reward · once a day</p><div class="ry-tiles">${rallyRewardTiles(R.main)}</div>`;
  const help = `<div class="ry-help"><span><b>${fmt(v.pts)}</b> Help Points</span><small>Today ${R.helpToday(S, now)}/${R.help.day}</small><button onclick="rallyShop()">${denPlain}Rally Exchange</button></div>`;
  $('#main').innerHTML = `<section class="ry-room"><div class="ry-top"><button data-back aria-label="Home" onclick="go('home')">‹</button><h1>Sky Rally</h1><button class="ry-q" onclick="rallyRules()">${denPlain}?</button></div>
   <p class="ry-time">Server time <b data-ry="clock">${ryUtc(now)}</b></p>
   <div class="ry-stage"><img class="ry-boss" src="${artPath('rally-boss')}" alt=""><h2>${R.boss}</h2><p class="ry-all">All factions fight together · no PvP</p>${stage}</div>
   <div class="ry-chips">${chips}</div><div class="ry-card">${main}${help}</div></section>`;
  clearInterval(ryTimer); ryTimer = setInterval(() => { if (screen !== 'skyRally') { clearInterval(ryTimer); return; } const n = Date.now(), b = R.live(n);
    if ((b?.id ?? -1) !== (a?.id ?? -1) || (b && R.phase(S, b, n) !== ph)) { showSkyRally(); return; }
    const set = (k, t) => { const e = document.querySelector('[data-ry="' + k + '"]'); if (e) e.textContent = t; };
    set('clock', ryUtc(n)); if (a) { set('rise', ryClock(a.rise - n)); set('end', ryClock(a.end - n)); set('n', ph === 'rally' ? R.gathered(S, a, n) : R.present(S, a, R.sec(a, n)).length + 1); } if (nx) set('next', ryClock(nx.start - n)); }, 1000);
  if (typeof bagArtVars === 'function') bagArtVars();
  if (ryNews.length) setTimeout(rallyNewsShow, 300);
}
function rallyJoin() { const a = SkyRally.live(); if (!a) return; if (Date.now() >= a.rise) { rallyFight(); return; } const r = SkyRally.join(S, a); save(); if (typeof onlineRally === 'function') onlineRally(a, r, null); showSkyRally(); }
function rallyRules() {
  const R = SkyRally;
  howPop('Sky Rally', [
    [howPic('rally-boss', 'cover'), 'Three times a day', `${R.times.map(([h, m]) => String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')).join(', ')}: all factions together.`],
    [uiIcon('attack'), 'Help win', `Fight about two minutes (${R.need} points).`],
    [uiIcon('gift'), 'Main reward', 'Once a day. Later wins pay Help Points.']],
    `Fall? Back in ${R.respawnS} s, points kept · other fighters are AI for now.`);
}
function rallyShop() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const R = SkyRally, v = R.read(S), G = WonderGear;
  const rows = R.shop.map(w => { const [id, kind, item, n, cost] = w, left = R.wareLeft(S, id), why = R.buyWhy(S, id);
    const name = kind === 'item' ? G.bagItemById?.[item]?.name || item : kind === 'pearls' ? 'Moon Pearls' : (G.decoKinds[kind].list.find(x => x.id === item)?.name || item) + (kind === 'frame' ? ' Avatar Frame' : ' Chat Bubble');
    const ico = kind === 'item' ? (typeof bagIcon === 'function' ? bagIcon(item) : '') : kind === 'pearls' ? uiIcon('pearl') : `<span class="ry-deco">${kind === 'frame' ? (typeof frameArt === 'function' ? frameArt(item, true) : '') : (typeof bubbleArt === 'function' ? bubbleArt(item, '') : '')}</span>`;
    return `<div class="ry-ware ${why ? 'off' : ''}">${ico}<span><b>${esc(name)}${n > 1 ? ' ×' + fmt(n) : ''}</b><small>${left} left this week</small></span><button ${why ? 'disabled' : ''} onclick="rallyBuy('${id}')" title="${esc(why)}">${denPlain}${cost}</button></div>`; }).join('');
  popup(`<div class="ry-shop"><h2>Rally Exchange</h2><p class="ry-note"><b>${fmt(v.pts)}</b> Help Points · new stock on Monday</p>${rows}</div>`);
}
function rallyBuy(id) { const w = SkyRally.buy(S, id); if (!w) { toast(SkyRally.buyWhy(S, id)); return; } save(); rallyShop(); if (screen === 'skyRally') showSkyRally(); }
function rallyNewsShow() {
  if (!ryNews.length || $('#modal')?.open) return; const list = ryNews.splice(0), main = list.find(x => x.kind === 'main'), help = list.filter(x => x.kind === 'help').reduce((s, x) => s + x.p, 0);
  if (!main && !help) { const low = list.find(x => x.kind === 'low'); if (low) toast('Sky Rally: contribution ' + Math.floor(low.r.c) + '/' + SkyRally.need + ' was too little for a reward.'); return; }
  resultShow({ title: main ? 'Rally won!' : 'Thanks for helping!', kicker: 'SKY RALLY', stars: 3, win: true,
    body: (main ? `<p class="wr-note">Today's reward</p><div class="ry-tiles">${rallyRewardTiles(main.pay)}</div>` : '') + (help ? `<p class="wr-note">+${help} Help Points for the Rally Exchange</p>` : ''),
    buttons: [['Confirm', 'gold', 'resultClose()']] });
}
// ---- the fight: the dungeon crawl engine, kind 'wboss' (world.js / dungeon-crawl.js call these) ----
function rallyFight() {
  const R = SkyRally, now = Date.now(), a = R.live(now); if (!a) { toast('The Leviathan is not here now.'); return; }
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
  let body = lines, title = won ? 'Leviathan defeated!' : why === 'gone' ? 'It flew away' : 'You left the fight';
  if (mine?.kind === 'main') body += `<p class="wr-note">Today's reward</p><div class="ry-tiles">${rallyRewardTiles(mine.pay)}</div>`;
  else if (mine?.kind === 'help') body += `<p class="wr-note">+${mine.p} Help Points${mine.p < R.helpPts(r.c) ? ' (daily limit reached)' : ''}</p>`;
  else if (mine?.kind === 'low') body += `<p class="wr-note">Too little contribution for a reward this time.</p>`;
  else if (!won && why !== 'gone') body += `<p class="wr-note">Your points stay. Come back before it falls!</p>`;
  if (won) { g.particles = []; if (g.crawl) g.crawl.shots = []; g.victoryAt = typeof performance !== 'undefined' ? performance.now() : Date.now(); }
  setTimeout(() => resultShow({ title, kicker: 'SKY RALLY', stars: won && c >= R.need ? 3 : won ? 1 : 0, body, win: won, buttons: [['Sky Rally', 'gold', "resultClose();go('skyRally')"], ['Home', 'violet', "resultClose();go('home')"]] }), won ? DUNGEON_WIN_SHOW : 0);
}
function rallyLeave() { const g = game; if (g?.mode === 'wboss' && !g.ended) { g.ended = true; g.running = false; SkyRally.leave(S, g.ryA); save(); } gamePaused = false; go('skyRally'); }
// The panel at the bottom right: who is fighting (any faction) and her two support actions.
function rallyList(g) {
  const box = $('#crawlList'); if (!box || !g.ryA) return; const R = SkyRally, now = Date.now(), t = R.sec(g.ryA, now), here = R.present(S, g.ryA, t), r = R.rec(S, g.ryA);
  const down = now < g.ryDown, cry = Math.max(0, Math.ceil((g.ryCryCD - now) / 1e3)), heal = Math.ceil(g.healCD || 0), c = Math.floor(r?.c || 0);
  if (!box.querySelector('.ry-panel')) box.innerHTML = `<div class="ry-panel"><p class="ry-me"></p><div class="ry-acts"><button onclick="rallyCry()">${denPlain}<span></span></button><button onclick="rallyHeal()">${denPlain}<span></span></button></div><div class="ry-fl"></div><p class="ry-left"></p></div>`;
  const put = (e, html) => { if (e && e.__ry !== html) { e.__ry = html; e.innerHTML = html; } }, [b1, b2] = box.querySelectorAll('.ry-acts button');
  put(box.querySelector('.ry-me'), down ? 'Back in ' + Math.ceil((g.ryDown - now) / 1e3) + ' s' : `Contribution <b>${c}</b>${c >= R.need ? ' ✓' : '/' + R.need}`);
  put(b1.querySelector('span'), cry ? 'Rally ' + cry + 's' : 'Rally Cry'); put(b2.querySelector('span'), heal ? 'Mend ' + heal + 's' : 'Mend');
  if (b1.disabled !== !!(cry || down)) b1.disabled = !!(cry || down); if (b2.disabled !== !!(heal || down)) b2.disabled = !!(heal || down);
  put(box.querySelector('.ry-fl'), here.slice(0, 5).map(b => `<div class="ry-f ${b.dn ? 'dn' : ''}"><i style="background:${ryFac(b.fac)[3]}"></i><b>${esc(b.name)}</b><em>${RY_ROLE[b.role][1]} ${b.dn ? 'down' : RY_ROLE[b.role][0]}</em></div>`).join('') + (here.length > 5 ? `<small>+${here.length - 5} more</small>` : '') + (here.length ? '' : '<small>No one else here yet</small>'));
  put(box.querySelector('.ry-left'), 'Flies away in <b>' + ryClock(g.ryA.end - now) + '</b>');
}
// The boss (inside the crawl's creature transform) and up to five allies on the floor around it (any faction).
function drawRallyAllies(c, g, e) {
  if (!g.ryA) return; const t = motionAllowed() ? g.clock || 0 : 0;
  const here = SkyRally.present(S, g.ryA, SkyRally.sec(g.ryA, Date.now())).slice(0, 5), spots = [[-135, 165], [45, 185], [-250, 145], [160, 130], [-70, -195]], K = crawlHudK(), fs = Math.round(15 * K);
  here.forEach((b, i) => {
    const x = e.x + spots[i][0], y = e.y + spots[i][1] + Math.sin(t * 3 + i) * 2; c.save(); c.globalAlpha = b.dn ? .35 : 1;
    crawlSpot(c, x, y + 2, 34, b.role === 'mender' ? '130,230,150' : b.role === 'guard' ? '120,170,255' : '255,210,140');
    drawArtSprite(c, 'arena-fig-' + b.fig, x, y, 78, 116); c.globalAlpha = 1;
    // a small light flies from each ally: fighters at the boss, menders to the hero
    if (!b.dn && t) { const q = (t * .9 + i * .37) % 1; if (q < .55) { const k = q / .55, m = b.role === 'mender', h = g.crawl.hero, x0 = x + 14, y0 = y - 70, x1 = m ? h.x : e.x - 10 + i * 12, y1 = m ? h.y - 70 : e.y - 90 + i * 14, col = m ? '#8ee6a4' : '#ffd66e'; for (let n = 2; n >= 0; n--) { const u = Math.max(0, k - n * .07); petGlowDot(c, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 26, 13 - n * 3, col, .9 - n * .28); } } }
    c.globalAlpha = 1; c.font = '800 ' + fs + 'px Arial'; c.textAlign = 'center'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.95)'; const ny = y + fs + 2; c.strokeText(b.name, x, ny); c.fillStyle = b.dn ? '#8a7f6c' : '#3b2a14'; c.fillText(b.name, x, ny);
    c.fillStyle = ryFac(b.fac)[3]; c.beginPath(); c.arc(x - c.measureText(b.name).width / 2 - 9, ny - fs * .34, fs * .32, 0, 7); c.fill();
    c.restore();
  });
}
// She fell: a pale figure on the floor and a clear count until she is back (drawn by drawCrawl instead of the standing hero).
function rallyDownLeft(g) { return g?.mode === 'wboss' && !g.ended ? Math.max(0, (g.ryDown - Date.now()) / 1e3) : 0; }
function drawRallyDown(c, g, h, left) {
  c.save(); c.globalAlpha = .4; drawReina(c, { ...g, spriteIdle: true }, h.x, h.y + 5, 135, 180); c.restore();
  const K = crawlHudK(), w = 150 * K, x = Math.max(w / 2 + 8, h.x), y = h.y - 78; c.save(); c.beginPath(); c.roundRect ? c.roundRect(x - w / 2, y - 22 * K, w, 44 * K, 22 * K) : c.rect(x - w / 2, y - 22 * K, w, 44 * K);
  c.fillStyle = '#fffaf0f2'; c.fill(); c.strokeStyle = '#e2bf6e'; c.lineWidth = 2; c.stroke(); c.font = '800 ' + Math.round(20 * K) + 'px Arial'; c.textAlign = 'center'; c.fillStyle = '#5a3a10'; c.fillText('Back in ' + Math.ceil(left) + ' s', x, y + 7 * K); c.restore();
}
function drawRallyBoss(c, g) {
  const t = motionAllowed() ? g.clock || 0 : 0;
  c.save(); c.shadowColor = g.flash > 0 ? '#fff' : '#9ad8ff'; c.shadowBlur = g.flash > 0 ? 24 : 10; c.translate(520, 290); c.scale(1 + Math.sin(t * 1.6) * .015, 1 + Math.sin(t * 1.6 + .5) * .012); c.translate(-520, -290);
  const ok = drawArtSprite(c, 'rally-boss', 520, 330 + Math.sin(t * 1.2) * 8, 420, 290); c.restore(); return ok;
}
// Home icon line and the Day Plan count
function rallyHomeTime() { const R = SkyRally, now = Date.now(), a = R.live(now); if (a && ['rally', 'fight'].includes(R.phase(S, a, now))) return 'Live'; const n = R.next(now); return n ? ryLocal(n.start) : ''; }
