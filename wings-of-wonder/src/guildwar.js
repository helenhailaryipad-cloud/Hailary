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
  meritGoals: [{ at: 1500, items: { chest3: 1, divineSpark: 1 } }, { at: 1000, items: { chest2: 2, wish: 1 } }, { at: 500, items: { chest2: 1 } },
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
      return { ev, win: res.win, max: [M, M], left: res.hp.map(h => Math.round(h * M)), me, them, st: res.st };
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
// Island tops on gwar-map (x / y % of the picture, measured on the painting); the board shows rows GW_CROP of it.
const GW_SPOTS = [[16, 17], [48, 23], [84, 18], [15, 42], [49, 45], [84, 42], [15, 64], [49, 72], [82, 64]];
const GW_CROP = { top: 7, height: 80 };
const gwY = y => (y - GW_CROP.top) / GW_CROP.height * 100;
const gwN = n => (typeof fmt === 'function' ? fmt(n) : String(n));
function gwStop() { if (gwTimer) { clearInterval(gwTimer); gwTimer = 0; } }
function gwPop(html) { popup(`<div class="gw-pc">${html}</div>`); $('#modal').classList.add('bw-pop', 'sk-pop'); }
function gwCtx() {
  const rows = WonderGear.guildRanking(S);
  return { power: stats().power, guilds: rows.map(x => ({ id: x.id, name: x.name, crest: x.crest, power: x.power, mine: !!x.mine })) };
}
function gwState() {
  const { v, due } = GuildWar.roll(S, gwCtx());
  if (due) { save(); toast('Guild War settled: No.' + due.grank + ' · rewards in Mail'); }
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
const gwCrest = (v, g) => { const x = gwGuild(v, g); return x.crest === null ? '<i class="gw-wild">☁</i>' : gldCrest(x.crest); };
function gwLeft(t) { const s = Math.max(0, Math.floor(t / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm'; }
const gwMerit = n => `<span class="gw-merit"><i>⚔</i>${n === undefined ? '' : '<b>' + gwN(n) + '</b>'}</span>`;
function gwPrizes(coins, items) {
  bagArtVars(); guildArtVars();
  return (coins ? `<span class="bag-gain" style="--rarity:#ffd86b">${gldIcon(5)}<b>+${gwN(coins)}</b></span>` : '') + warPrizes(items || {});
}
function gwFace(d) { return d.warden ? `<img class="gw-face beast" src="${artPath(d.art)}" alt="">` : `<img class="gw-face" src="${artPath('arena-fig-' + d.fig)}" alt="">`; }
function gwNav() {
  return typeof guildNav === 'function' ? guildNav() : `<div class="satchel-nav well-nav gld-nav"><button data-back aria-label="Back to the guild" onclick="guildGo('Info')">‹</button></div>`;
}
function guildWarRoom() {
  guildArtVars(); bagArtVars(); warArtVars();
  if (gwPlay && !gwPlay.done && S.guild) { gwFightView(); if (!gwTimer) gwTimer = setInterval(gwTick, 80); return; }
  gwStop();
  if (!S.guild) {
    $('#main').innerHTML = `<section class="satchel gw gw-none" style="--gw-map:url('${artPath('gwar-map')}')"><div class="satchel-top"><strong>Guild War</strong></div>
    <div class="gw-join"><img src="${artPath('gwar-keep')}" alt=""><h2>Guild War</h2><p>Every week the guilds fight for nine strongholds in the sky. Join a guild or found your own to take part.</p>
    <button class="den-gold" onclick="guildGo('Info')">${denPlain}Find a guild</button></div>
    <div class="satchel-nav well-nav gld-nav"><button data-back aria-label="Back to the guild" onclick="guildGo('Info')">‹</button></div></section>`;
    return;
  }
  const v = gwState(), F = GuildWar.forts, order = GuildWar.guildOrder(v), rank = order.indexOf(0) + 1, left = GuildWar.left(v), held = GuildWar.points(v, 0);
  const at = i => ({ x: GW_SPOTS[i][0], y: gwY(GW_SPOTS[i][1]) });
  const roads = GuildWar.links.map(([a, b]) => {
    const p = at(a), q = at(b), same = v.own[a] === v.own[b] && v.own[a] >= 0, push = GuildWar.reachable(v, 0, a) && v.own[b] === 0 || GuildWar.reachable(v, 0, b) && v.own[a] === 0;
    return `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" class="${same ? 'lit' : push ? 'push' : ''}" style="--c:${same ? gwGuild(v, v.own[a]).col : '#fff'}"/>`;
  }).join('');
  const forts = F.map((f, i) => {
    const o = v.own[i], g = gwGuild(v, o), p = at(i), can = GuildWar.reachable(v, 0, i), pips = f.gate === undefined && o !== 0 ? Array.from({ length: f.def }, (_, k) => `<i class="${k < v.fell[i] ? 'down' : ''}"></i>`).join('') : '';
    return `<button class="gw-fort ${f.gate !== undefined ? 'gate' : ''} ${i === 4 ? 'heart' : ''} ${o === 0 ? 'mine' : ''} ${can ? 'reach' : ''}" style="left:${p.x}%;top:${p.y}%;--c:${g.col}" aria-label="${esc(f.name)}" onclick="gwFort(${i})">${denPlain}
     <i class="gw-glow"></i><img src="${artPath('gwar-keep')}" alt="" draggable="false"><i class="gw-flag"></i>${can ? '<em class="gw-sword">⚔</em>' : ''}
     <b class="gw-tag">${gwCrest(v, o)}<span>${esc(f.name)}</span></b><small class="gw-val">+${f.val}/h${pips ? `<span class="gw-pips">${pips}</span>` : ''}</small></button>`;
  }).join('');
  const hold = GuildWar.holdReward(v), claimed = v.claim === GuildWar.day();
  $('#main').innerHTML = `<section class="satchel gw gw-room" style="--gw-map:url('${artPath('gwar-map')}')">
  <div class="satchel-top"><strong>Guild War</strong>${sumChip(gldIcon(5), S.guild.coins || 0, 'Guild coins')}${sumChip(`<img class="sk-prism" src="${artPath('ui-prism')}" alt="">`, S.scales, 'Prisms')}</div>
  <div class="gw-head"><span class="gw-mine">${gldCrest(S.guild.crest)}<span><b>${esc(S.guild.name)}</b><small>No.${rank} · ${gwN(v.score[0])} war points</small></span></span>
   <span class="gw-ends"><small>War ends in</small><b>${gwLeft(GuildWar.weekEnds() - Date.now())}</b></span><button class="gw-q" aria-label="Rules" onclick="gwRules()">${denPlain}?</button></div>
  <div class="gw-map"><div class="gw-board"><svg class="gw-roads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${roads}</svg>${forts}</div></div>
   <div class="gw-side"><button onclick="gwRanking()">${denPlain}${warIcon(7)}<span>Guild<br>Ranking</span></button><button onclick="gwMeritBoard()">${denPlain}<b class="gw-disc">⚔</b><span>Merit<br>Ranking</span></button><button onclick="gwReport()">${denPlain}<b class="gw-disc">${wico('report')}</b><span>War<br>Report</span></button><button onclick="gwRewards()">${denPlain}${gldIcon(5)}<span>War<br>Rewards</span></button></div>
  <div class="gw-panel"><span class="gw-att">Attacks <b>${left} / ${GuildWar.daily + v.bought}</b><button class="gw-plus" aria-label="Buy an attack" onclick="gwBuyAsk()">${denPlain}+</button></span>
   <span class="gw-mymerit">Merit ${gwMerit(v.merit)}</span>
   <button class="gw-hold ${claimed ? 'done' : ''}" onclick="gwHold()">${denPlain}${bagIcon(hold.items.chest2 ? 'chest2' : 'chest1')}<span><b>${claimed ? 'Claimed today' : 'Holding Reward'}</b><small>${gldIcon(5)} ${gwN(hold.coins)} · ${held} pts held</small></span>${claimed ? '' : '<i class="gw-dot"></i>'}</button>
   <p class="gw-hint">${!GuildWar.targets(v).length ? 'Every stronghold is yours! Come back when one is lost.' : left > 0 ? 'Tap a stronghold with ⚔ to attack it.' : 'No attacks left today: they return at 00:00 UTC.'}</p></div>
  ${gwNav()}</section>`;
}
function gwFort(i) {
  const v = gwState(), f = GuildWar.forts[i], o = v.own[i], g = gwGuild(v, o), list = GuildWar.defenders(v, i), can = GuildWar.canAttack(v, i);
  let foot;
  if (f.gate !== undefined) foot = `<p class="sh-note">${o === 0 ? 'Your guild\'s Home Gate: it can never be lost. Attack the strongholds its roads lead to.' : 'A Home Gate cannot be taken. Its roads lead to the strongholds around it.'}</p>`;
  else if (o === 0) foot = '<p class="sh-note">Held by your guild. Every hour it adds its war points to your score.</p>';
  else if (!GuildWar.reachable(v, 0, i)) foot = '<p class="sh-note">No road from your guild leads here yet. Take a stronghold next to it first.</p>';
  else foot = `<div class="den-actions"><button class="den-gold" ${can ? '' : 'disabled'} onclick="gwAttack(${i})">${denPlain}${can ? 'Attack · ' + GuildWar.left(v) + ' left' : 'No attacks left today'}</button></div>`;
  const rows = list.map((d, k) => `<div class="gw-def ${k < v.fell[i] ? 'down' : k === v.fell[i] ? 'next' : ''}">${gwFace(d)}<span><b>${esc(d.name)}${d.warden ? '' : ' <small class="gw-ai">AI</small>'}</b><small>${d.lead ? 'Commander · ' : ''}Power ${gwN(d.power)}</small></span><em>${k < v.fell[i] ? 'Defeated' : k === v.fell[i] ? 'Next' : ''}</em></div>`).join('');
  gwPop(`<div class="gw-phead" style="--c:${g.col}">${gwCrest(v, o)}<div><h2>${esc(f.name)}</h2><p>${o < 0 ? 'Unclaimed · guarded by Sky Wardens' : 'Held by ' + gwName(v, o)}</p></div></div>
   <p class="sh-note">+${f.val} war points an hour for its holder${f.gate === undefined ? ` · ${f.def} defenders, they regroup at 00:00 UTC` : ''}</p>
   ${rows ? `<div class="gw-defs">${rows}</div>` : ''}${foot}`);
}
function gwAttack(i) {
  gwStop();
  const v = gwState(), f = GuildWar.forts[i], o = v.own[i], st = stats(), r = GuildWar.attack(S, i, st.power, Math.random, Date.now(), typeof Pvp === 'object' ? Pvp.from(st, S.name, S) : null);
  if (!r) { toast(GuildWar.left(v) < 1 ? 'No attacks left today.' : 'No road leads there yet.'); return; }
  if (typeof trailTick === 'function') trailTick('guildwar');
  save(); $('#modal').close?.();
  gwPlay = { i, f, o, r, shown: 0, at: Date.now(), hp: [...r.res.max], done: false };
  gwFightView();
  gwTimer = setInterval(gwTick, 80);
}
const GW_BEAT = 420;    // ms between blows in the playback
function gwFightView() {
  const p = gwPlay, v = S.gwar, foe = p.r.foe;
  $('#main').innerHTML = `<section class="satchel gw gw-fight" style="--gw-map:url('${artPath('gwar-map')}')">
  <div class="gw-ftop"><button class="gw-back" data-back aria-label="Back to the war map" onclick="gwSkip()">‹</button><h2>${esc(p.f.name)}</h2><small>Defender ${foe.k + 1} of ${p.f.def} · ${p.o < 0 ? 'Sky Wardens' : gwName(v, p.o)}</small></div>
  <div class="gw-bars"><div class="gw-hb me"><b>${esc(heroNm())}</b><i><u></u></i><small>Power ${gwN(stats().power)}</small></div><span class="gw-vs">VS</span><div class="gw-hb foe"><b>${esc(foe.name)}${foe.warden ? '' : ' <small class="gw-ai">AI</small>'}</b><i><u></u></i><small>Power ${gwN(foe.power)}</small></div></div>
  <div class="gw-arena"><img class="gw-bgkeep" src="${artPath('gwar-keep')}" alt=""><img class="gw-hero" src="${reinaWorldLookPath()}" alt="${esc(heroNm())}" draggable="false"><img class="gw-foe ${foe.warden ? 'beast' : ''}" src="${artPath(foe.warden ? foe.art : 'arena-fig-' + foe.fig)}" alt="" draggable="false"><div class="gw-pops"></div></div>
  <div class="gw-fbot"><span>${p.o < 0 ? 'Sky Wardens' : 'Guild defenders'} · auto battle</span><button class="gw-skip" onclick="gwSkip()">${denPlain}Skip ››</button></div></section>`;
  gwPaint();
}
function gwPaint() {
  const p = gwPlay; if (!p || typeof document.querySelector !== 'function') return;
  const bar = (sel, n) => { const u = document.querySelector(sel); if (u) u.style.width = Math.max(0, p.hp[n] / p.r.res.max[n] * 100) + '%'; };
  bar('.gw-hb.me u', 0); bar('.gw-hb.foe u', 1);
}
function gwTick() {
  const p = gwPlay;
  if (!p || p.done || screen !== 'cityGuild' || guildPage !== 'War') { gwStop(); return; }
  const due = Math.floor((Date.now() - p.at) / GW_BEAT), pops = document.querySelector('.gw-pops');
  while (p.shown < Math.min(due, p.r.res.ev.length)) {
    const e = p.r.res.ev[p.shown++]; p.hp[e.me ? 1 : 0] = e.hp;
    if (pops) {
      const n = document.createElement('i'); n.className = 'gw-pop' + (e.me ? '' : ' hurt') + (e.crit ? ' crit' : '') + (e.miss ? ' miss' : ''); n.textContent = e.miss ? 'MISS' : (e.crit ? 'Crit ' : '') + '-' + gwN(e.dmg) + (e.block ? ' ⛨' : '');
      n.style.left = (e.me ? 66 + Math.random() * 8 : 24 + Math.random() * 10) + '%'; n.style.top = (18 + Math.random() * 30) + '%'; pops.appendChild(n); setTimeout(() => n.remove(), 1000);
    }
    const hit = document.querySelector(e.me ? '.gw-foe' : '.gw-hero'), act = document.querySelector(e.me ? '.gw-hero' : '.gw-foe');
    for (const [el, c] of [[hit, 'hit'], [act, 'act']]) if (el) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
  }
  gwPaint();
  if (p.shown >= p.r.res.ev.length) { gwStop(); setTimeout(gwFinish, 700); }
}
function gwSkip() { const p = gwPlay; if (!p || p.done) { gwPlay = null; guildWarRoom(); return; } gwStop(); p.shown = p.r.res.ev.length; gwFinish(); }
function gwFinish() {
  const p = gwPlay; if (!p || p.done) return; p.done = true;
  const r = p.r, v = gwState();
  guildWarRoom();
  const next = !r.cap && r.win ? `<p class="gw-note">${r.fell} of ${r.def} defenders down. ${GuildWar.left(v) > 0 ? 'Attack again before they regroup at 00:00 UTC.' : ''}</p>` : '';
  resultShow({ title: r.cap ? 'Stronghold taken!' : r.win ? 'Victory!' : 'Repelled', kicker: esc(p.f.name) + (r.cap ? ' flies your guild\'s banner' : ' · defender ' + (r.foe.k + 1) + ' of ' + r.def),
    stars: r.cap ? 3 : r.win ? 2 : 0, score: r.merit, label: 'Merit', win: r.win,
    body: (r.coins || r.contrib ? `<div class="bag-gains gw-wr">${gwPrizes(r.coins, {})}${r.contrib ? `<span class="bag-gain" style="--rarity:#b9e6a8">${gldIcon(1)}<b>+${r.contrib}</b></span>` : ''}</div>` : '') + (r.win ? next : `<p class="gw-note">${esc(r.foe.name)} held the line. Grow stronger, or try a stronghold with weaker defenders.</p>`) + (r.res.them && typeof pvpReport === 'function' ? pvpReport(r.res.me, r.res.them, r.res.st, r.foe.name, null, 'gw-rep') : ''),
    buttons: [...(GuildWar.canAttack(v, p.i) ? [['Attack again', 'gold', 'gwAttack(' + p.i + ')']] : []), ['War map', 'violet', 'gwPlay=null;guildWarRoom()']] });
}
function gwHold() {
  const r = GuildWar.claimHold(S);
  if (!r) { toast('Already claimed today: back at 00:00 UTC.'); return; }
  save(); guildWarRoom();
  gwPop(`<h2>Holding Reward</h2><p class="sh-note">Your guild holds ${r.points} war points of strongholds.</p><div class="bag-gains">${gwPrizes(r.coins, r.items)}</div>`);
}
function gwBuyAsk() {
  const v = gwState();
  if (v.bought >= GuildWar.buyMax) { toast('No more attacks to buy today.'); return; }
  gwPop(`<h2>One more attack</h2><p class="sh-note">Buy an attack for <b>${GuildWar.buyPrice}</b> prisms? (${v.bought} / ${GuildWar.buyMax} bought today)</p><div class="den-actions"><button class="den-gold" onclick="gwBuy()">${denPlain}Buy · ${GuildWar.buyPrice} prisms</button></div>`);
}
function gwBuy() { if (!GuildWar.buy(S)) { toast('Not enough prisms.'); return; } save(); $('#modal').close(); guildWarRoom(); toast('+1 attack'); }
function gwRanking() {
  const v = gwState(), order = GuildWar.guildOrder(v);
  gwPop(`<h2>Guild Ranking</h2><p class="sh-note">War points this week · settled in ${gwLeft(GuildWar.weekEnds() - Date.now())}</p>
  <div class="gw-ranks">${order.map((g, n) => `<div class="${g === 0 ? 'me' : ''}" style="--c:${GuildWar.cols[g]}"><b>${n + 1}</b>${gwCrest(v, g)}<span><i>${gwName(v, g)}</i><small>${GuildWar.held(v, g).length} strongholds · +${GuildWar.points(v, g)}/h</small></span><em>${gwN(v.score[g])}</em></div>`).join('')}</div>
  <h3>Guild rewards</h3>${GuildWar.guildRanks.map((r, n) => `<div class="sb-rank"><b>No.${n + 1}</b><span>${gwPrizes(r.coins, r.items)}</span></div>`).join('')}
  <p class="sh-note">Paid to members who fought this week (merit above 0).</p>`);
}
function gwMeritBoard() {
  const v = gwState(), list = GuildWar.board(v), mine = list.findIndex(a => a.me);
  const row = (a, n) => `<div class="${a.me ? 'me' : ''}"><b>${n + 1}</b>${a.me ? portrait('reina') : `<img class="sb-fig" src="${artPath('arena-fig-' + a.fig)}" alt="">`}<span><i>${a.me ? esc(heroNm()) : esc(a.name) + ' <small class="gw-ai">AI</small>'}</i><small class="gw-of" style="color:${GuildWar.cols[a.g]}">${esc(gwGuild(v, a.g).name)}</small></span><em>${gwN(a.merit)}</em></div>`;
  gwPop(`<h2>Your merit: ${gwN(v.merit)}</h2><p class="sh-note">Your own merit counts, not your place.</p>${GuildWar.meritGoals.map(r => `<div class="sb-rank"><b>${v.merit >= r.at ? '✓ ' : ''}${gwN(r.at)}</b><span>${gwPrizes(0, r.items)}</span></div>`).join('')}
  <p class="sh-note">Paid by mail when the week turns.</p><h3>Warriors this week</h3><div class="war-board sh-board gw-merits">${list.map(row).join('')}</div><div class="war-board sh-mine gw-merits">${row(list[mine], mine)}</div>`);
}
function gwRewards() {
  const v = gwState(), G = GuildWar, h = G.holdReward(v);
  gwPop(`<h2>War Rewards</h2><h3>Every fight</h3><p>A victory: ${gwMerit(G.winMerit)} + ${G.valMerit} × the stronghold's points and ${G.winCoins} guild coins. A defeat: ${G.lossMerit} merit.</p>
  <h3>Taking a stronghold</h3><p>${G.capMerit} merit, ${G.capCoins} guild coins and ${G.capContrib} contribution for every war point it is worth.</p>
  <h3>Holding Reward · once a UTC day</h3><p>${G.holdBase} guild coins + ${G.holdPer} for every war point your guild holds; an Oak Chest, or a Moon Chest while it holds Skyheart Citadel.</p><div class="bag-gains">${gwPrizes(h.coins, h.items)}</div>
  <h3>When the week turns</h3><p>The guild ranking and your merit goal are paid by mail (guild coins go straight to your guild).</p>`);
}
function gwReport() {
  const v = gwState(), F = GuildWar.forts, when = h => { const t = new Date(GuildWar.weekStart(v.week) + h * 36e5); return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(t.getUTCDay() + 6) % 7] + ' ' + String(t.getUTCHours()).padStart(2, '0') + ':00'; };
  const news = v.news.map(x => `<div class="${x.g === 0 ? 'me' : ''}"><b>${when(x.h)}</b><span>${x.me ? esc(heroNm()) + ' took' : gwName(v, x.g) + ' took'} ${esc(F[x.f].name)}${x.from >= 0 ? ' from ' + esc(gwGuild(v, x.from).name) : ''}</span></div>`).join('');
  const mine = v.log.map(x => `<div class="${x.w ? 'me' : ''}"><b>${new Date(x.t).toISOString().slice(5, 16).replace('T', ' ')}</b><span>${esc(F[x.f].name)} · ${x.c ? 'taken!' : x.w ? 'victory' : 'repelled'}</span><em>+${x.m}</em></div>`).join('');
  gwPop(`<h2>War Report</h2><h3>Strongholds that changed hands</h3>${news ? `<div class="war-board gw-news">${news}</div>` : '<p class="sh-note">All quiet so far.</p>'}
  <h3>Your fights</h3>${mine ? `<div class="war-board gw-news">${mine}</div>` : '<p class="sh-note">No attacks this week yet.</p>'}`);
}
function gwRules() {
  const G = GuildWar;
  howPop('Guild War', [
    [howPic('gwar-map', 'cover'), 'Four guilds, one week', 'A new war every Monday 00:00 UTC.'],
    [howPic('gwar-keep'), 'Take strongholds', 'Attack along roads; beat every defender.'],
    [uiIcon('ranking'), 'Hold to score', 'Points every hour; rewards when the week ends.']],
    `${G.daily} attacks a day, +${G.buyMax} for ${G.buyPrice} prisms each.`);
}
