'use strict';
// Guild War (2026-12-01, user: "войны гильдий"). Own names, rules and art. A war runs for one UTC week (Monday 00:00)
// between her guild and three AI guilds on a sky map of nine strongholds: four Home Gates (one per guild, never lost)
// and five contested strongholds (Skyheart Citadel in the middle is worth the most). She attacks a stronghold joined by
// a road to one her guild holds: each attack is an automatic fight against its next defender; when all of them have
// fallen the stronghold is her guild's. AI guilds (and her own AI guildmates) take and lose strongholds every hour,
// simulated from the clock with a seeded rng. Every hour each guild scores the war points of what it holds. Merit for
// her own fights; a Holding Reward once a UTC day; the weekly guild ranking and her merit ranking (against simulated
// AI warriors) are settled and mailed when the week turns. Rules first (pure), UI below GUILDWAR_UI. Placeholders.
const GuildWar = {
  anchor: Date.UTC(2026, 10, 30),        // a Monday
  hours: 168,
  daily: 5, buyMax: 2, buyPrice: 20,     // attacks a UTC day, extra attacks for prisms
  // Nine strongholds on the nine painted islands, row by row; `gate` = the Home Gate of guild n (0 = hers).
  forts: [
    { id: 'wrenfield', name: 'Wrenfield Gate', gate: 1, val: 1 },
    { id: 'cloudcrown', name: 'Cloudcrown Bastion', val: 2, def: 3 },
    { id: 'thistle', name: 'Thistledown Gate', gate: 2, val: 1 },
    { id: 'hazelmoor', name: 'Hazelmoor Keep', val: 2, def: 3 },
    { id: 'skyheart', name: 'Skyheart Citadel', val: 4, def: 5 },
    { id: 'amberwatch', name: 'Amberwatch Hold', val: 2, def: 3 },
    { id: 'fernhollow', name: 'Fernhollow Gate', gate: 0, val: 1 },
    { id: 'dewmere', name: 'Dewmere Fort', val: 2, def: 3 },
    { id: 'sunfall', name: 'Sunfall Gate', gate: 3, val: 1 }],
  links: [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]],
  cols: ['#e8a93e', '#4f8fe0', '#d0609e', '#3fae86'], neutral: '#93a3bf',
  aiOdds: .05,                           // chance an hour that a contested stronghold is attacked by an AI side
  neutralPow: .8,                        // unclaimed strongholds: Sky Wardens at 80% of the average guild power
  // Merit and guild coins for her fights (capture amounts are x the stronghold's value).
  winMerit: 20, valMerit: 10, lossMerit: 5, capMerit: 50, winCoins: 5, capCoins: 20, capContrib: 30,
  holdBase: 30, holdPer: 20,             // Holding Reward: guild coins = base + per x war points held now
  heroEdge: 1.05, critOdds: .15, critMul: 1.8, rounds: 20,
  guildRanks: [{ coins: 400, items: { chest3: 1, wish: 2 } }, { coins: 260, items: { chest2: 2 } }, { coins: 180, items: { chest2: 1 } }, { coins: 120, items: { chest1: 2 } }],
  // Merit goals (2026-12-26, user: rewards for what she did, not for a place taken from somebody): the highest goal reached pays when the week turns.
  meritGoals: [{ at: 1500, items: { chest3: 1, awakenCore: 5 } }, { at: 1000, items: { chest2: 2, wish: 1 } }, { at: 500, items: { chest2: 1 } },
    { at: 200, items: { chest1: 2 } }, { at: 1, items: { chest1: 1 } }],
  field: 30, logMax: 12, newsMax: 10,
  wardens: [{ name: 'Cloud Warden', art: 'guardian-t7' }, { name: 'Gale Sentinel', art: 'guardian-t9' }, { name: 'Mossback Guard', art: 'guardian-t8' },
    { name: 'Storm Watcher', art: 'guardian-t10' }, { name: 'Sky Warden Captain', art: 'guardian-t12' }],
  men: ['Aldric', 'Bastian', 'Cedric', 'Dorian', 'Evander', 'Falk', 'Gideon', 'Hale', 'Ivor', 'Jory', 'Leander', 'Marek'],
  women: ['Aria', 'Brenna', 'Celeste', 'Dahlia', 'Esme', 'Fiora', 'Giselle', 'Hollis', 'Ilsa', 'Kira', 'Liesel', 'Mira'],
  figs: 8,                               // defender pictures arena-fig-1..8 (odd = men)
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  week(now = Date.now()) { return Math.floor((now - this.anchor) / (7 * 864e5)); },
  weekStart(w) { return this.anchor + w * 7 * 864e5; },
  weekEnds(now = Date.now()) { return this.weekStart(this.week(now) + 1); },
  hourOf(w, now) { return Math.max(0, Math.min(this.hours, Math.floor((now - this.weekStart(w)) / 36e5))); },
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  contested() { return this.forts.map((f, i) => i).filter(i => this.forts[i].gate === undefined); },
  gateOf(g) { return this.forts.findIndex(f => f.gate === g); },
  // Can guild g attack stronghold i? It must be contested, not its own, and joined by a road to one it holds.
  reachable(v, g, i) {
    const f = this.forts[i];
    return !!f && f.gate === undefined && v.own[i] !== g && this.links.some(([a, b]) => a === i && v.own[b] === g || b === i && v.own[a] === g);
  },
  held(v, g) { return v.own.map((o, i) => o === g ? i : -1).filter(i => i >= 0); },
  points(v, g) { return this.held(v, g).reduce((n, i) => n + this.forts[i].val, 0); },
  // A new war: her guild (0) and three AI guilds drawn for the week from ctx.guilds (her guild = `mine`).
  fresh(w, ctx, now) {
    const mine = ctx.guilds.find(x => x.mine), others = ctx.guilds.filter(x => !x.mine), r = this.rng(w * 7919 + 17), pick = [];
    while (pick.length < 3 && others.length) pick.push(others.splice(Math.floor(r() * others.length), 1)[0]);
    while (pick.length < 3) pick.push({ id: 'none' + pick.length, power: mine.power });
    const pw = [mine, ...pick].map(x => Math.max(1, Math.round(x.power)));
    const own = this.forts.map(f => f.gate === undefined ? -1 : f.gate);
    return { week: w, gid: mine.id, foes: pick.map(x => x.id), pw, base: Math.max(100, Math.round(ctx.power)), own, fell: own.map(() => 0),
      fday: this.day(now), hour: 0, score: [0, 0, 0, 0], merit: 0, day: this.day(now), used: 0, bought: 0, claim: '', wins: 0, caps: 0, log: [], news: [] };
  },
  // One hour of the war: AI sides attack, then every guild scores what it holds.
  step(v, h) {
    const r = this.rng(v.week * 104729 + h * 131 + 7), avg = v.pw.reduce((a, b) => a + b, 0) / 4;
    for (const i of this.contested()) {
      const roll = r(), who = r(), luck = r();
      if (roll >= this.aiOdds) continue;
      const side = [0, 1, 2, 3].filter(g => this.reachable(v, g, i));
      if (!side.length) continue;
      const total = side.reduce((n, g) => n + v.pw[g], 0);
      let acc = 0, g = side[side.length - 1];
      for (const x of side) { acc += v.pw[x] / total; if (who < acc) { g = x; break; } }
      const def = v.own[i] < 0 ? avg * this.neutralPow : v.pw[v.own[i]], odds = v.pw[g] / (v.pw[g] + def);
      if (luck < odds) {
        v.news.unshift({ h, f: i, g, from: v.own[i] }); v.news.length = Math.min(v.news.length, this.newsMax);
        v.own[i] = g; v.fell[i] = 0;
      }
    }
    for (let g = 0; g < 4; g++) v.score[g] += this.points(v, g);
  },
  advance(v, now) { const H = this.hourOf(v.week, now); while (v.hour < H) this.step(v, v.hour++); return v; },
  state(s, now = Date.now()) {
    const v = s.gwar && typeof s.gwar === 'object' ? s.gwar : null;
    if (!v) return null;
    const d = this.day(now);
    if (v.day !== d) { v.day = d; v.used = 0; v.bought = 0; }
    if (v.fday !== d) { v.fday = d; v.fell = v.fell.map(() => 0); }   // defenders regroup at 00:00 UTC
    if (v.week === this.week(now)) this.advance(v, now);
    return v;
  },
  // Opens the week's war for her guild (or a new one after she changed guild) and settles the week before: guild coins
  // straight into her guild, items by mail. Returns {v, due}; v is null without a guild.
  roll(s, ctx, now = Date.now()) {
    const w = this.week(now), gid = s.guild && s.guild.id;
    let v = this.state(s, now), due = null;
    if (v && v.week !== w) {
      this.advance(v, this.weekStart(v.week + 1));
      if (v.merit > 0) due = this.settle(s, v, now);
      v = null;
    }
    if (v && v.gid !== gid) v = null;
    if (!gid) { delete s.gwar; return { v: null, due }; }
    if (!v) v = this.advance(this.fresh(w, ctx, now), now);
    s.gwar = v;
    return { v, due };
  },
  guildOrder(v) { return [0, 1, 2, 3].sort((a, b) => v.score[b] - v.score[a] || a - b); },
  settle(s, v, now = Date.now()) {
    const grank = this.guildOrder(v).indexOf(0) + 1, mrank = this.meritRank(v, v.merit, 1), gp = this.guildRanks[grank - 1], mp = this.meritGoals.find(r => v.merit >= r.at);
    const items = { ...gp.items };
    if (mp) for (const [id, n] of Object.entries(mp.items)) items[id] = (items[id] || 0) + n;
    if (s.guild) s.guild.coins = (s.guild.coins || 0) + gp.coins;
    const due = { week: v.week, grank, mrank, merit: v.merit, coins: gp.coins, items, score: v.score[0] };
    if (typeof WonderGear !== 'undefined' && WonderGear.mailGift) WonderGear.mailGift(s, { title: 'Guild War: guild No.' + grank, from: 'War Herald',
      text: 'The Guild War of the week is over. Your guild finished No.' + grank + ' with ' + v.score[0] + ' war points; you earned ' + v.merit + ' merit' + (mp ? ' and reached the goal of ' + mp.at : '') + '. ' + gp.coins + ' guild coins went straight to your guild pouch.', items });
    if (typeof GuildAuction !== 'undefined') GuildAuction.fromWar(s, v.week, grank, now);
    return due;
  },
  // The AI warriors of a week (all four guilds; g = their guild), merit at a share of the week.
  ai(week, share = 1) {
    const r = this.rng(week * 613 + 5), out = [];
    for (let i = 0; i < this.field; i++) {
      const k = (this.field - i) / this.field, fig = 1 + Math.floor(r() * this.figs), list = fig % 2 ? this.men : this.women;
      out.push({ name: list[Math.floor(r() * list.length)] + ' ' + 'ABCDEFGHJKLMNPRSTVW'[Math.floor(r() * 19)] + '.', g: Math.floor(r() * 4), fig,
        merit: Math.round((120 + 1500 * k ** 2.2) * (.9 + r() * .2) * share), ai: true });
    }
    return out.sort((a, b) => b.merit - a.merit);
  },
  share(v, now) { return Math.max(.02, this.hourOf(v.week, now) / this.hours); },
  meritRank(v, merit, share) { return 1 + this.ai(v.week, share).filter(a => a.merit > merit).length; },
  board(v, now = Date.now()) {
    const list = this.ai(v.week, this.share(v, now)); list.push({ me: true, g: 0, merit: v.merit });
    return list.sort((a, b) => b.merit - a.merit || (a.me ? 1 : 0) - (b.me ? 1 : 0));
  },
  left(v) { return v ? this.daily + v.bought - v.used : 0; },
  buy(s, now = Date.now()) {
    const v = this.state(s, now); if (!v || v.bought >= this.buyMax || (s.scales || 0) < this.buyPrice) return false;
    s.scales -= this.buyPrice; v.bought++; return true;
  },
  // The defenders of stronghold i under its owner: Sky Wardens while unclaimed, AI adventurers of a guild after.
  defender(v, i, k) {
    const f = this.forts[i], o = v.own[i], r = this.rng(v.week * 977 + i * 61 + k * 7 + (o + 2) * 4099);
    const side = o < 0 ? this.neutralPow : Math.max(.85, Math.min(1.2, v.pw[o] / v.pw[0]));
    const power = Math.round(v.base * (.7 + .06 * f.val) * side * (.92 + .06 * k) * (.95 + r() * .1));
    if (o < 0) { const w = this.wardens[Math.min(k, this.wardens.length - 1)]; return { name: w.name, art: w.art, power, warden: true, k }; }
    const fig = 1 + Math.floor(r() * this.figs), list = fig % 2 ? this.men : this.women;
    return { name: list[Math.floor(r() * list.length)], fig, power, k, lead: k === f.def - 1 };
  },
  defenders(v, i) { const f = this.forts[i]; return f.gate === undefined ? Array.from({ length: f.def }, (_, k) => this.defender(v, i, k)) : []; },
  // An automatic fight; the hero strikes first. Events for the playback, the winner and the health left.
  // `me` = her stat fighter (Pvp.from(stats())): then the fight is played blow by blow from both sides' stats (the
  // defender is a stat fighter of its power with a build); without it the plain power model below.
  fight(power, foe, rng = Math.random, me = null, name = '') {
    const P = globalThis.Pvp;
    if (me && P) {
      const them = P.ai(foe, Math.floor(rng() * 1e9) + 11, name), res = P.sim(me, them, Math.floor(rng() * 1e9)), M = 1000;
      const ev = res.acts.map(x => ({ me: x.a === 0, dmg: x.dmg, crit: x.crit, miss: x.miss, block: x.block, hp: Math.round(x.hp[x.a === 0 ? 1 : 0] * M) }));
      return { ev, win: res.win, max: [M, M], left: res.hp.map(h => Math.round(h * M)), me, them, st: res.st, acts: res.acts };
    }
    const max = [power * 10, foe * 10], hp = [...max], ev = [];
    for (let n = 0; n < this.rounds && hp[0] > 0 && hp[1] > 0; n++) {
      for (const me of [0, 1]) {
        if (hp[0] <= 0 || hp[1] <= 0) break;
        const crit = rng() < this.critOdds, dmg = Math.round((me ? foe * 1.4 : power * 1.5 * this.heroEdge) * (.85 + rng() * .3) * (crit ? this.critMul : 1)), t = 1 - me;
        hp[t] = Math.max(0, hp[t] - dmg); ev.push({ me: me === 0, dmg, crit, hp: hp[t] });
      }
    }
    const win = hp[1] <= 0 || hp[0] > 0 && hp[0] / max[0] > hp[1] / max[1];
    return { ev, win, max, left: hp };
  },
  canAttack(v, i) { return !!v && this.left(v) > 0 && this.reachable(v, 0, i); },
  attack(s, i, power, rng = Math.random, now = Date.now(), me = null) {
    const v = this.state(s, now); if (!v || !s.guild || v.week !== this.week(now) || !this.canAttack(v, i)) return null;
    const f = this.forts[i], foe = this.defender(v, i, v.fell[i]), res = this.fight(power, foe.power, rng, me, foe.name);
    v.used++;
    let merit = this.lossMerit, coins = 0, contrib = 0, cap = false;
    if (res.win) {
      merit = this.winMerit + this.valMerit * f.val; coins = this.winCoins; v.wins++; v.fell[i]++;
      if (v.fell[i] >= f.def) {
        cap = true; merit += this.capMerit * f.val; coins += this.capCoins * f.val; contrib = this.capContrib; v.caps++;
        v.news.unshift({ h: this.hourOf(v.week, now), f: i, g: 0, from: v.own[i], me: 1 }); v.news.length = Math.min(v.news.length, this.newsMax);
        v.own[i] = 0; v.fell[i] = 0;
      }
    }
    v.merit += merit;
    s.guild.coins = (s.guild.coins || 0) + coins; s.guild.contrib = (s.guild.contrib || 0) + contrib;
    v.log.unshift({ t: now, f: i, w: res.win ? 1 : 0, c: cap ? 1 : 0, m: merit }); v.log.length = Math.min(v.log.length, this.logMax);
    s.gwar = v;
    return { foe, res, win: res.win, cap, merit, coins, contrib, fell: cap ? f.def : v.fell[i], def: f.def };
  },
  // Strongholds she can attack now (none while her guild holds them all).
  targets(v) { return this.contested().filter(i => this.reachable(v, 0, i)); },
  // Red dot on the Guild War tab: attacks left today (with something to attack) or the day's Holding Reward waiting (read only, no roll).
  due(s, now = Date.now()) { const v = s.guild && s.gwar && s.gwar.week === this.week(now) ? this.state(s, now) : null; return !!v && (this.left(v) > 0 && this.targets(v).length > 0 || v.claim !== this.day(now)); },
  holdReward(v) { const p = this.points(v, 0); return { coins: this.holdBase + this.holdPer * p, items: v.own[4] === 0 ? { chest2: 1 } : { chest1: 1 }, points: p }; },
  claimHold(s, now = Date.now()) {
    const v = this.state(s, now); if (!v || !s.guild || v.claim === this.day(now)) return null;
    const r = this.holdReward(v); v.claim = this.day(now);
    s.guild.coins = (s.guild.coins || 0) + r.coins;
    for (const [id, n] of Object.entries(r.items)) WonderGear.bagAdd(s, id, n);
    return r;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e12, date = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d), N = this.forts.length;
    const arr = (a, n, ok) => Array.isArray(a) && a.length === n && a.every(ok);
    return !!v && typeof v === 'object' && !Array.isArray(v) && Number.isSafeInteger(v.week) && typeof v.gid === 'string' && v.gid.length > 0 && v.gid.length <= 16
      && arr(v.foes, 3, x => typeof x === 'string' && x.length > 0 && x.length <= 16) && arr(v.pw, 4, n => int(n) && n > 0) && int(v.base)
      && arr(v.own, N, (o, i) => this.forts[i].gate === undefined ? Number.isInteger(o) && o >= -1 && o <= 3 : o === this.forts[i].gate)
      && arr(v.fell, N, (n, i) => Number.isInteger(n) && n >= 0 && n < (this.forts[i].def || 1)) && date(v.fday) && date(v.day)
      && Number.isInteger(v.hour) && v.hour >= 0 && v.hour <= this.hours && arr(v.score, 4, int) && [v.merit, v.wins, v.caps].every(int)
      && Number.isInteger(v.bought) && v.bought >= 0 && v.bought <= this.buyMax && Number.isInteger(v.used) && v.used >= 0 && v.used <= this.daily + v.bought
      && (v.claim === '' || date(v.claim))
      && Array.isArray(v.log) && v.log.length <= this.logMax && v.log.every(x => x && Number.isSafeInteger(x.t) && Number.isInteger(x.f) && x.f >= 0 && x.f < N && [0, 1].includes(x.w) && [0, 1].includes(x.c) && int(x.m))
      && Array.isArray(v.news) && v.news.length <= this.newsMax && v.news.every(x => x && Number.isInteger(x.h) && x.h >= 0 && x.h <= this.hours && Number.isInteger(x.f) && x.f >= 0 && x.f < N
        && Number.isInteger(x.g) && x.g >= 0 && x.g <= 3 && Number.isInteger(x.from) && x.from >= -1 && x.from <= 3 && (x.me === undefined || x.me === 1));
  },
};

// ==== GUILDWAR_UI =======================================================================================================
// Shown inside the Guild room as guildPage 'War' (screen cityGuild). Fight playback in gwPlay.
let gwPlay = null, gwTimer = 0;
// The land of the war (2027-01-01): one painting that fills the window like every place (plcRoom, yard.js). Every stronghold in points of #ydMap (1024 x 1536, x may lie below 0 or above 1024):
// [name x, y, tap box x, y, w, h, where the swords stand x, y]
const gwPt = (x, y) => [Math.round((x * .86 + 100.5) * 1.6 - 640), Math.round(y * .86 * 1.6)];   // measured on the land as first painted (1440 x 960); it stands a little smaller in more sky now
const GW_LAND = [[235, 246, 85, 85, 295, 190, 235, 96], [714, 232, 560, 8, 305, 235, 604, 92], [1198, 246, 1048, 85, 298, 190, 1198, 96], [236, 556, 48, 306, 376, 265, 332, 322], [715, 566, 440, 238, 552, 348, 560, 282],
  [1216, 556, 1044, 288, 344, 285, 1134, 330], [236, 806, 88, 645, 298, 185, 236, 652], [716, 838, 462, 618, 505, 245, 640, 640], [1198, 806, 1050, 645, 308, 185, 1198, 652]].map(f => [...gwPt(f[0], f[1]), ...gwPt(f[2], f[3]), f[4] * 1.376, f[5] * 1.376, ...gwPt(f[6], f[7])]);
const gwN = n => (typeof fmt === 'function' ? fmt(n) : String(n));
function gwStop() { if (gwTimer) { clearInterval(gwTimer); gwTimer = 0; } }
function gwPop(html) { popup(`<div class="gw-pc">${html}</div>`); $('#modal').classList.add('bw-pop', 'sk-pop'); }
function gwCtx() {
  const rows = WonderGear.guildRanking(S);
  return { power: stats().power, guilds: rows.map(x => ({ id: x.id, name: x.name, crest: x.crest, power: x.power, mine: !!x.mine })) };
}
function gwState() {
  const { v, due } = GuildWar.roll(S, gwCtx());
  if (due) { save(); }
  return v;
}
// Guild n of the war: 0 = hers, 1-3 the AI guilds of the week.
function gwGuild(v, g) {
  if (g < 0) return { name: 'Unclaimed', crest: null, col: GuildWar.neutral };
  if (g === 0) return { name: S.guild ? S.guild.name : 'Your guild', crest: S.guild ? S.guild.crest : 0, col: GuildWar.cols[0], mine: true };
  const id = v.foes[g - 1], t = WonderGear.guildList.find(x => x.id === id) || WonderGear.guildRivals.find(x => x.id === id);
  return { name: t ? t.name : 'Wandering Host', crest: t ? t.crest : 0, col: GuildWar.cols[g], ai: true };
}
const gwName = (v, g) => { const x = gwGuild(v, g); return esc(x.name) + (x.ai ? ' <small class="gw-ai">AI</small>' : ''); };
const gwCrest = (v, g) => { const x = gwGuild(v, g); return x.crest === null ? '<i class="gw-wild">☁</i>' : `<i class="gwl-c" style="--c:${x.col}">${gldCrest(x.crest)}</i>`; };
function gwLeft(t) { const s = Math.max(0, Math.floor(t / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm'; }
const gwMerit = n => `<span class="gw-merit"><i>⚔</i>${n === undefined ? '' : '<b>' + gwN(n) + '</b>'}</span>`;
function gwPrizes(coins, items) {
  bagArtVars(); guildArtVars();
  return (coins ? `<span class="bag-gain" style="--rarity:#ffd86b">${gldIcon(5)}<b>+${gwN(coins)}</b></span>` : '') + warPrizes(items || {});
}
function gwFace(d) { return d.warden ? `<img class="gw-face beast" src="${artPath(d.art)}" alt="">` : `<img class="gw-face" src="${artPath('arena-face-' + d.fig)}" alt="">`; }
function gwClock() { return gwLeft(GuildWar.weekEnds() - Date.now()); }
function guildWarRoom() {
  guildArtVars(); bagArtVars(); warArtVars();
  if (gwPlay && !gwPlay.done && S.guild) return gwFinish();   // she left in the middle: the result now
  gwStop();
  if (!S.guild) { guildPage = 'Info'; return cityGuild(); }
  const v = gwState(), F = GuildWar.forts, left = GuildWar.left(v), gift = v.claim !== GuildWar.day(), hold = GuildWar.holdReward(v);
  // roads: golden where both ends are hers, white where she can go on
  const roads = GuildWar.links.map(([a, b]) => {
    const own = v.own[a] === 0 && v.own[b] === 0, push = v.own[b] === 0 && GuildWar.reachable(v, 0, a) || v.own[a] === 0 && GuildWar.reachable(v, 0, b); if (!own && !push) return '';
    const p = GW_LAND[a], q = GW_LAND[b], across = Math.abs(p[1] - q[1]) < 200, X = (f, o) => across ? (f[0] < o[0] ? f[2] + f[4] : f[2]) : f[0], Y = (f, o) => across ? f[1] - 90 : f[1] < o[1] ? f[1] + 44 : f[3] + 20;
    const x1 = X(p, q), y1 = Y(p, q), x2 = X(q, p), y2 = Y(q, p); return `<path class="${own ? 'own' : ''}" d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + (across ? 34 : 0)} ${x2} ${y2}"/>`;
  }).join('');
  const forts = F.map((f, i) => {
    const q = GW_LAND[i], o = v.own[i], can = GuildWar.canAttack(v, i);
    return `<button class="yl-tap gwl-f" style="${ydPct(q[2], q[3])};width:${(q[4] / 10.24).toFixed(2)}%;height:${(q[5] / 15.36).toFixed(2)}%" aria-label="${esc(f.name)}" onclick="event.stopPropagation();gwFort(${i})">${denPlain}</button>
     <button class="yl-rb go gwl-n${o === 0 ? ' mine' : ''}" style="${ydPct(q[0], q[1])};z-index:1900" onclick="event.stopPropagation();gwFort(${i})">${denPlain}<b>${gwCrest(v, o)}${esc(f.name)}</b></button>${can ? `<button class="gfl-sign gwl-s" style="${ydPct(q[6], q[7])};z-index:2000" onclick="event.stopPropagation();gwFort(${i})" aria-label="Attack ${esc(f.name)}">${denPlain}<i class="gfl-bub">${wico('swords')}${v.fell[i] ? `<em>${v.fell[i]}/${f.def}</em>` : ''}</i></button>` : ''}`;
  }).join('');
  const home = GW_LAND[GuildWar.gateOf(0)];
  plcRoom({ key: 'gw', art: artPath('gwar-land'), cls: 'gwl', back: "guildGo('Castle')", least: .5, small: .58, see: [home[0] + 300, home[1]],
    map: `<svg class="gwl-r" viewBox="0 0 1024 1536" preserveAspectRatio="none" aria-hidden="true">${roads}</svg>${forts}`,
    low: `<div class="plc-tools gwl-t"><span class="kit-tag">${wico('swords')}<b>${left}/${GuildWar.daily + v.bought}</b>${left < 1 && v.bought < GuildWar.buyMax ? `<span class="gwl-p" role="button" aria-label="One more attack" onclick="gwBuyAsk()">+</span>` : ''}</span><span class="kit-tag">${wico('time')}<b>${gwClock()}</b></span></div>`,
    bar: plcBtn('gwHold()', gift ? bagIcon(hold.items.chest2 ? 'chest2' : 'chest1') : 'gift', gift ? 'Gift' : 'Tomorrow', gift ? '' : 'off') + plcBtn('gwRanking()', 'cup', 'Guilds') + plcBtn('gwMeritBoard()', 'medal', 'Merit') + plcBtn('gwReport()', 'report', 'Report') + plcBtn('gwRules()', 'book', 'Rules') });
}
// one stronghold: whose it is, who stands there, one button
function gwFort(i) {
  const v = gwState(), f = GuildWar.forts[i], o = v.own[i], list = GuildWar.defenders(v, i), can = GuildWar.canAttack(v, i), near = GuildWar.reachable(v, 0, i);
  const line = f.gate !== undefined ? (o === 0 ? 'Your gate. Nobody can take it.' : 'Their gate. Nobody can take it.') : o === 0 ? 'Yours. Points come in every hour.' : !near ? 'Too far: take a stronghold next to it first.' : can ? '' : 'No attacks left. New ones at 00:00 UTC.';
  const rows = o === 0 ? '' : list.map((d, k) => ({ n: k < v.fell[i] ? '✓' : k + 1, name: d.name, warden: d.warden, art: d.art, fig: d.fig, v: gldPower(d.power), on: k === v.fell[i], off: k < v.fell[i] }));
  gwPop(`<h2>${esc(f.name)}</h2><p class="gwl-who">${gwCrest(v, o)}<b>${o < 0 ? 'Sky Wardens' : gwName(v, o)}</b><em>+${f.val} point${f.val > 1 ? 's' : ''} an hour</em></p>
   ${rows ? `<div class="lby-list gwl-l">${rows.map(d => `<div class="${d.on ? 'me' : ''}${d.off ? ' off' : ''}"><b>${d.n}</b>${d.warden ? foeFace(d.art) : `<img src="${artPath('arena-face-' + d.fig)}" alt="">`}<span>${esc(d.name)}${d.warden ? '' : ' <small>AI</small>'}</span><em>⚔ ${d.v}</em></div>`).join('')}</div>` : ''}
   ${line ? `<p>${line}</p>` : ''}${can ? `<div class="den-actions"><button class="den-gold" onclick="gwAttack(${i})">${denPlain}Attack</button></div>` : ''}`);
}
function gwAttack(i) {
  gwStop();
  const v = gwState(), f = GuildWar.forts[i], o = v.own[i], st = stats(), r = GuildWar.attack(S, i, st.power, Math.random, Date.now(), typeof Pvp === 'object' ? Pvp.from(st, S.name, S) : null);
  if (!r) { toast(GuildWar.left(v) < 1 ? 'No attacks left today.' : 'No road leads there yet.'); return; }
  if (typeof trailTick === 'function') trailTick('guildwar');
  save(); $('#modal').close?.();
  gwPlay = null; const play = { i, f, o, r, done: false };
  if (!r.res.acts || typeof arfDuel !== 'function') { gwPlay = play; return gwFinish(); }
  guildWarRoom(); gwPlay = play; const foe = r.foe;
  arfDuel({ foe: foe.warden ? { cls: 'beast', art: foe.art } : arfOf(foe.name), cards: [arfCard(esc(heroNm()), '⚔ ' + gwN(st.power)), arfCard(esc(foe.name) + (foe.warden ? '' : ' <em>AI</em>'), '⚔ ' + gwN(foe.power))], acts: r.res.acts, win: r.win, bg: 'mat-arena-clouds', ring: .44, done: gwFinish });
}
function gwFinish() {
  const p = gwPlay; if (!p || p.done) return; p.done = true;
  const r = p.r, v = gwState();
  guildWarRoom();
  const next = !r.cap && r.win ? `<p class="gw-note">${r.fell} of ${r.def} defenders down. ${GuildWar.left(v) > 0 ? 'Attack again before they regroup at 00:00 UTC.' : ''}</p>` : '';
  resultShow({ title: r.cap ? 'Stronghold taken!' : r.win ? 'Victory!' : 'Repelled', kicker: esc(p.f.name) + (r.cap ? ' flies your guild\'s banner' : ' · defender ' + (r.foe.k + 1) + ' of ' + r.def),
    stars: r.cap ? 3 : r.win ? 2 : 0, score: r.merit, label: 'Merit', win: r.win,
    body: (r.coins || r.contrib ? `<div class="bag-gains gw-wr">${gwPrizes(r.coins, {})}${r.contrib ? `<span class="bag-gain" style="--rarity:#b9e6a8">${gldIcon(1)}<b>+${r.contrib}</b></span>` : ''}</div>` : '') + (r.win ? next : `<p class="gw-note">${esc(r.foe.name)} held the line. Grow stronger, or try a stronghold with weaker defenders.</p>`) + (r.res.them && typeof pvpReport === 'function' ? pvpReport(r.res.me, r.res.them, r.res.st, r.foe.name, null, 'gw-rep') : ''),
    buttons: [...(GuildWar.canAttack(v, p.i) ? [['Next defender', 'gold', 'gwAttack(' + p.i + ')']] : []), ['Map', 'violet', 'gwPlay=null;guildWarRoom()']] });
}
function gwHold() {
  const r = GuildWar.claimHold(S);
  if (!r) { const h = GuildWar.holdReward(gwState()); return gwPop(`<h2>Gift of the day</h2><p>Taken. The next one at 00:00 UTC.</p><div class="bag-gains">${gwPrizes(h.coins, h.items)}</div><p>The more your guild holds, the bigger it is.</p>`); }
  save(); guildWarRoom();
  gwPop(`<h2>Gift of the day</h2><div class="bag-gains">${gwPrizes(r.coins, r.items)}</div><p>Your guild holds ${GuildWar.held(S.gwar, 0).length} of 9 strongholds.</p>`);
}
function gwBuyAsk() {
  const v = gwState(); if (v.bought >= GuildWar.buyMax) { toast('New attacks at 00:00 UTC.'); return; }
  gwPop(`<h2>One more attack</h2><p>${GuildWar.buyMax - v.bought} more today</p><div class="den-actions"><button class="den-gold" onclick="gwBuy()">${denPlain}${GuildWar.buyPrice} ${uiIcon('prism')}</button></div>`);
}
function gwBuy() { if (!GuildWar.buy(S)) { toast('Not enough prisms.'); return; } save(); $('#modal').close(); guildWarRoom(); }
const gwGoals = (list, at) => `<div class="gwl-g">${list.map(([t, h, ok]) => `<div class="${ok ? 'ok' : ''}"><b>${t}</b><span class="bag-gains">${h}</span></div>`).join('')}</div>`;
function gwRanking() {
  const v = gwState(), order = GuildWar.guildOrder(v);
  gwPop(`<h2>Guilds of the week</h2><div class="lby-list">${order.map((g, n) => `<div class="${g === 0 ? 'me' : ''}"><b>${n + 1}</b>${gwCrest(v, g)}<span>${gwName(v, g)}</span><i>+${GuildWar.points(v, g)}/h</i><em>${gwN(v.score[g])}</em></div>`).join('')}</div>
  <h3>Gifts in ${gwClock()}</h3>${gwGoals(GuildWar.guildRanks.map((r, n) => ['No.' + (n + 1), gwPrizes(r.coins, r.items), order.indexOf(0) === n]))}<p>For everybody who fought this week.</p>`);
}
function gwMeritBoard() {
  const v = gwState(), G = GuildWar, list = G.board(v), at = list.findIndex(a => a.me), row = (a, n) => `<div class="${a.me ? 'me' : ''}"><b>${n + 1}</b><img src="${a.me ? (reinaFaceUrl?.() || artPath('reina-avatar')) : artPath('arena-face-' + a.fig)}" alt=""><span>${a.me ? esc(heroNm()) : esc(a.name) + ' <small>AI</small>'}</span>${gwCrest(v, a.g)}<em>${gwN(a.merit)}</em></div>`;
  gwPop(`<h2>Your merit: ${gwN(v.merit)}</h2>${gwGoals([...G.meritGoals].reverse().map(r => [gwN(r.at), gwPrizes(0, r.items), v.merit >= r.at]))}<p>Win +${G.winMerit + G.valMerit} and more, lose +${G.lossMerit}. The goal you reach pays in ${gwClock()}.</p>
  <h3>Warriors</h3><div class="lby-list">${list.slice(0, 8).map(row).join('')}${at > 7 ? row(list[at], at) : ''}</div>`);
}
function gwReport() {
  const v = gwState(), F = GuildWar.forts, when = h => { const t = new Date(GuildWar.weekStart(v.week) + h * 36e5); return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(t.getUTCDay() + 6) % 7] + ' ' + String(t.getUTCHours()).padStart(2, '0') + ':00'; };
  const news = v.news.map(x => `<div class="${x.g === 0 ? 'me' : ''}"><b class="gwl-d">${when(x.h)}</b>${gwCrest(v, x.g)}<span>${esc(F[x.f].name)}</span><i>${x.me ? 'You' : x.g === 0 ? 'Your guild' : ''}</i></div>`).join('');
  const mine = v.log.map(x => `<div><b class="gwl-d">${new Date(x.t).toISOString().slice(11, 16)}</b><span>${esc(F[x.f].name)}</span><i>${x.c ? 'Taken!' : x.w ? 'Won' : 'Lost'}</i><em>+${x.m}</em></div>`).join('');
  gwPop(`<h2>Report</h2><h3>Taken this week</h3>${news ? `<div class="lby-list">${news}</div>` : '<p>Nothing yet.</p>'}<h3>Your fights</h3>${mine ? `<div class="lby-list">${mine}</div>` : '<p>No fights this week yet.</p>'}`);
}
function gwRules() {
  const G = GuildWar;
  howPop('Guild War', [
    [wico('swords'), 'Tap the swords', `${G.daily} attacks a day. Beat everybody there and it is yours.`],
    [howPic('gwar-keep'), 'Hold it', 'Every stronghold brings points each hour.'],
    [wico('gift'), 'Gifts', 'One every day, more on Monday.']],
    'New war every Monday 00:00 UTC.');
}
