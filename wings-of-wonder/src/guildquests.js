'use strict';
// Guild Quests (2026-12-01; "Not done" in the Guild notes). Only while she is in a guild (`S.guild`).
// - Daily quests (reset 00:00 UTC): eight tasks counted from what she already does. Guild ones (sign-in, donations,
//   Guild Beast strikes) are read from the guild itself; the rest come through `trailTick` (`GuildQuests.tick`).
//   Each done quest is claimed by hand: guild contribution, guild coins, guild fund and sometimes a bag item.
// - Guild Activity: her quest points plus the simulated points of the AI guildmates (fixed by the guild, the member and
//   the day; they rise through the day) fill four chests; she claims them by hand once she has `selfMin` points herself.
// - Guild Commission: one shared goal a UTC week (Monday 00:00), in turn Guardian Purge / Cloud Sweep / Starlit Offering
//   / Spirit Muster. Her share is counted through `trailTick`, the AI members' shares follow the clock. When the week
//   turns, the highest stage reached is paid to every member: guild coins and fund at once, items by mail ("Guild
//   Steward"). Rules first (pure), UI below GQUESTS_UI. All numbers are placeholders.
const GuildQuests = {
  // [id, name, goal, activity points, reward {contrib, coins, fund, items}, source: 'guild' | 'tick']
  quests: [
    { id: 'guildsign', name: 'Sign in at the guild', goal: 1, pts: 10, src: 'guild', give: { contrib: 20, coins: 10, fund: 60 } },
    { id: 'donate', name: 'Donate to the guild', goal: 2, pts: 15, src: 'guild', give: { contrib: 30, coins: 15, fund: 100 } },
    { id: 'guildhit', name: 'Strike the Guild Beast', goal: 3, pts: 15, src: 'guild', give: { contrib: 30, coins: 20, fund: 80, items: { stonebag: 1 } } },
    { id: 'dungeon', name: 'Defeat dungeon guardians', goal: 3, pts: 15, src: 'tick', give: { contrib: 30, coins: 15, fund: 100, items: { exp1: 2 } } },
    { id: 'contest', name: 'Fight in the Sky Contest', goal: 2, pts: 10, src: 'tick', give: { contrib: 20, coins: 10, fund: 60 } },
    { id: 'carnage', name: 'Earn Cloud War Carnage', goal: 300, pts: 10, src: 'tick', give: { contrib: 20, coins: 10, fund: 60 } },
    { id: 'summon', name: 'Summon pets', goal: 5, pts: 10, src: 'tick', give: { contrib: 20, coins: 10, fund: 60, items: { gold1: 1 } } },
    { id: 'pull', name: 'Pull in Star Rites', goal: 10, pts: 15, src: 'tick', give: { contrib: 30, coins: 15, fund: 100 } },
    { id: 'guildwar', name: 'Attack in the Guild War', goal: 2, pts: 15, src: 'tick', give: { contrib: 30, coins: 20, fund: 100, items: { chest1: 1 } } }
  ],
  // Activity chests: threshold = `per` x guild heads (her + AI members); she needs `selfMin` points of her own.
  boxes: [{ per: 25, coins: 30, items: { chest1: 1 } }, { per: 50, coins: 50, items: { stonebag: 1, exp1: 1 } },
    { per: 70, coins: 80, items: { chest2: 1 } }, { per: 85, coins: 120, items: { chest3: 1 } }],
  selfMin: 20,
  aiDay: [50, 110],                     // an AI guildmate's points by the end of a day (range)
  // Weekly commissions in turn: per = goal per guild head; an AI member brings per x 0.6-1.2 by the week's end.
  commissions: [
    { key: 'dungeon', name: 'Guardian Purge', text: 'Defeat dungeon guardians together', unit: 'guardians', per: 20 },
    { key: 'carnage', name: 'Cloud Sweep', text: 'Earn Cloud War Carnage together', unit: 'Carnage', per: 2500 },
    { key: 'pull', name: 'Starlit Offering', text: 'Pull in Star Rites together', unit: 'pulls', per: 60 },
    { key: 'summon', name: 'Spirit Muster', text: 'Summon pets together', unit: 'summons', per: 30 }
  ],
  aiWeek: [.6, 1.2],
  stages: [{ at: .4, coins: 60, fund: 300, items: { chest1: 1 } }, { at: .7, coins: 120, fund: 600, items: { chest2: 1, stonebag: 1 } },
    { at: 1, coins: 200, fund: 1000, items: { chest3: 1, wish: 2 } }],
  anchor: Date.UTC(2026, 10, 30),       // a Monday
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  week(now = Date.now()) { return Math.floor((now - this.anchor) / (7 * 864e5)); },
  weekStart(w) { return this.anchor + w * 7 * 864e5; },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; },
  frac(str) { return this.hash(str) / 4294967296; },
  guild(s, now) { return s.guild && typeof WonderGear !== 'undefined' ? WonderGear.guildState(s, now) : null; },
  state(s, now = Date.now()) {
    const v = s.gquest && typeof s.gquest === 'object' ? s.gquest : { day: this.day(now), c: {}, got: [], box: [], week: this.week(now), wc: 0, gid: '', gm: 0 };
    if (v.day !== this.day(now)) { v.day = this.day(now); v.c = {}; v.got = []; v.box = []; }
    v.c ??= {}; v.got ??= []; v.box ??= []; v.wc ??= 0; v.gid ??= ''; v.gm ??= 0; if (!Number.isInteger(v.week)) v.week = this.week(now);
    s.gquest = v; return v;
  },
  commissionOf(week) { return this.commissions[((week % this.commissions.length) + this.commissions.length) % this.commissions.length]; },
  // AI guildmates' weekly shares (by index: fixed for the guild and the week), at a share `t` (0-1) of the week.
  aiWeekly(gid, week, gm, t) {
    const c = this.commissionOf(week), out = [];
    for (let i = 0; i < gm; i++) {
      const k = this.aiWeek[0] + (this.aiWeek[1] - this.aiWeek[0]) * this.frac('gqw' + gid + week + '#' + i);
      out.push(Math.floor(c.per * k * Math.min(1, Math.max(0, t)) ** .9));
    }
    return out;
  },
  goalOf(week, gm) { return this.commissionOf(week).per * (gm + 1); },
  stageOf(total, goal) { let st = -1; this.stages.forEach((x, k) => { if (total >= Math.ceil(goal * x.at)) st = k; }); return st; },
  // Settles the week before (pays the stage reached to every member) and follows a change of guild. Returns what was paid.
  roll(s, now = Date.now()) {
    const v = this.state(s, now), w = this.week(now), g = s.guild;
    let paid = null;
    if (v.week !== w) {
      if (v.gid) {
        const total = v.wc + this.aiWeekly(v.gid, v.week, v.gm, 1).reduce((a, n) => a + n, 0), goal = this.goalOf(v.week, v.gm), st = this.stageOf(total, goal);
        if (st >= 0) {
          const p = this.stages[st], c = this.commissionOf(v.week), here = g && g.id === v.gid;
          if (here) this.give(s, { coins: p.coins, fund: p.fund });
          if (typeof WonderGear !== 'undefined' && WonderGear.mailGift) WonderGear.mailGift(s, { title: 'Guild Commission: ' + c.name, from: 'Guild Steward',
            text: 'The week is over. Together the guild reached ' + Math.round(this.stages[st].at * 100) + '% of the ' + c.name + ' (' + total + ' / ' + goal + ' ' + c.unit + ', your share ' + v.wc + ').'
              + (here ? ' ' + p.coins + ' guild coins and ' + p.fund + ' guild fund are already in place.' : '') + ' Thank you for your work!', items: p.items }, now);
          paid = { week: v.week, stage: st, total, goal, mine: v.wc, prize: p, name: c.name };
        }
      }
      v.week = w; v.wc = 0; v.gid = g ? g.id : ''; v.gm = g ? (g.members || []).length : 0;
    } else if ((g ? g.id : '') !== v.gid) { v.wc = 0; v.gid = g ? g.id : ''; v.gm = g ? (g.members || []).length : 0; }
    return paid;
  },
  tick(s, key, n = 1, now = Date.now()) {
    if (!s || !s.guild || !(n > 0)) return;
    const v = this.state(s, now); this.roll(s, now);
    if (this.quests.some(q => q.id === key && q.src === 'tick')) v.c[key] = Math.min(1e6, (v.c[key] || 0) + Math.round(n));
    if (this.commissionOf(v.week).key === key) v.wc = Math.min(1e9, v.wc + Math.round(n));
  },
  count(s, id, now = Date.now()) {
    const q = this.quests.find(x => x.id === id); if (!q) return 0;
    if (q.src === 'guild') {
      const g = this.guild(s, now); if (!g) return 0;
      return id === 'guildsign' ? (g.signed ? 1 : 0) : id === 'donate' ? (g.gold || 0) + (g.gems || 0) : g.hits || 0;
    }
    return this.state(s, now).c[id] || 0;
  },
  list(s, now = Date.now()) {
    const v = this.state(s, now);
    return this.quests.map(q => { const n = Math.min(q.goal, this.count(s, q.id, now)); return { ...q, n, done: n >= q.goal, got: v.got.includes(q.id) }; });
  },
  points(s, now = Date.now()) { return this.list(s, now).reduce((a, q) => a + (q.done ? q.pts : 0), 0); },
  // Guild currencies go straight into the guild record (an AI-led guild levels up as soon as the fund allows).
  give(s, r) {
    const g = s.guild; if (!g) return;
    g.contrib = (g.contrib || 0) + (r.contrib || 0); g.coins = (g.coins || 0) + (r.coins || 0); g.fund = (g.fund || 0) + (r.fund || 0);
    const W = typeof WonderGear !== 'undefined' ? WonderGear : null;
    if (W && g.role === 2 && Number.isInteger(g.lv)) while (g.lv < W.guildRules.maxLevel && g.fund >= W.guildUpFund(g.lv)) { g.fund -= W.guildUpFund(g.lv); g.lv++; }
    for (const [id, k] of Object.entries(r.items || {})) if (W) W.bagAdd(s, id, k);
  },
  claim(s, id, now = Date.now()) {
    if (!s.guild) return null;
    const v = this.state(s, now), q = this.list(s, now).find(x => x.id === id);
    if (!q || !q.done || q.got) return null;
    v.got.push(id); this.give(s, q.give); return q.give;
  },
  // AI guildmates' activity today: each brings aiDay points by a day's end, from a start hour to an end hour of its own.
  aiToday(s, now = Date.now()) {
    const g = this.guild(s, now); if (!g) return [];
    const day = this.day(now), hours = (now % 864e5) / 36e5;
    return g.members.map(id => {
      const h = 'gqd' + g.id + id + day, top = Math.round(this.aiDay[0] + (this.aiDay[1] - this.aiDay[0]) * this.frac(h)),
        from = Math.floor(this.frac(h + 's') * 10), to = from + 8 + Math.floor(this.frac(h + 'e') * 6);
      return { id, pts: Math.round(top * Math.min(1, Math.max(0, (hours - from) / (to - from)))) };
    });
  },
  activity(s, now = Date.now()) {
    const g = this.guild(s, now); if (!g) return null;
    const v = this.state(s, now), mine = this.points(s, now), ai = this.aiToday(s, now), heads = g.members.length + 1,
      total = mine + ai.reduce((a, x) => a + x.pts, 0), top = this.boxes[this.boxes.length - 1].per * heads;
    return { mine, ai, total, top, heads, boxes: this.boxes.map((b, k) => ({ ...b, k, at: b.per * heads, ready: total >= b.per * heads && mine >= this.selfMin, reached: total >= b.per * heads, claimed: v.box.includes(k) })) };
  },
  boxClaim(s, k, now = Date.now()) {
    const a = this.activity(s, now), b = a?.boxes[k]; if (!b || !b.ready || b.claimed) return null;
    this.state(s, now).box.push(k); this.give(s, { coins: b.coins, items: b.items }); return b;
  },
  commission(s, now = Date.now()) {
    const g = this.guild(s, now); if (!g) return null;
    this.roll(s, now);
    const v = this.state(s, now), w = this.week(now), c = this.commissionOf(w), t = (now - this.weekStart(w)) / (7 * 864e5),
      ai = this.aiWeekly(g.id, w, g.members.length, t).map((n, i) => ({ id: g.members[i], n })), goal = this.goalOf(w, g.members.length),
      total = v.wc + ai.reduce((a, x) => a + x.n, 0);
    return { ...c, week: w, goal, mine: v.wc, ai, total, stage: this.stageOf(total, goal), ends: this.weekStart(w + 1),
      stages: this.stages.map((x, k) => ({ ...x, k, need: Math.ceil(goal * x.at), reached: total >= Math.ceil(goal * x.at) })) };
  },
  due(s, now = Date.now()) {
    if (!s.guild) return false;
    const a = this.activity(s, now);
    return this.list(s, now).some(q => q.done && !q.got) || !!a?.boxes.some(b => b.ready && !b.claimed);
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.day)) return false;
    const ids = new Set(this.quests.filter(q => q.src === 'tick').map(q => q.id)), all = new Set(this.quests.map(q => q.id)), int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
    return (v.c === undefined || (!!v.c && typeof v.c === 'object' && !Array.isArray(v.c) && Object.entries(v.c).every(([k, n]) => ids.has(k) && int(n, 1e6))))
      && (v.got === undefined || (Array.isArray(v.got) && new Set(v.got).size === v.got.length && v.got.every(id => all.has(id))))
      && (v.box === undefined || (Array.isArray(v.box) && new Set(v.box).size === v.box.length && v.box.every(k => Number.isInteger(k) && k >= 0 && k < this.boxes.length)))
      && (v.week === undefined || Number.isSafeInteger(v.week)) && (v.wc === undefined || int(v.wc, 1e9))
      && (v.gid === undefined || (typeof v.gid === 'string' && v.gid.length <= 16)) && (v.gm === undefined || int(v.gm, 100));
  }
};
if (typeof globalThis !== 'undefined') globalThis.GuildQuests = GuildQuests;

// GQUESTS_UI -------------------------------------------------------------------------------------------------------
let gqTab = 'daily';
// Small round pictures for the quests: a guild icon or a crop of existing art.
const GQ_ART = { guildsign: ['ico', 1], donate: ['ico', 2], guildhit: ['ico', 4], dungeon: ['art', 'guardian-t15'], contest: ['art', 'comp-war-field'],
  carnage: ['art', 'cloud-war-citadel'], summon: ['art', 'comp-summon-glade'], pull: ['art', 'comp-rites-bg-moon'] };
const GQ_GO = { guildsign: "guildGo('Info','Info')", donate: "guildGo('Info','Info')", guildhit: "guildGo('Beast')", dungeon: "go('dungeons')",
  contest: "go('cityContest')", carnage: "go('cloudWar')", summon: "go('citySummon')", pull: "go('rites')" };
const GQ_COMM_ART = { dungeon: 'guardian-t15', carnage: 'cloud-war-citadel', pull: 'comp-rites-bg-moon', summon: 'comp-summon-glade' };
function gqPic(id) { const a = GQ_ART[id] || ['ico', 0]; return a[0] === 'ico' ? `<span class="gq-pic ico">${gldIcon(a[1])}</span>` : `<span class="gq-pic"><img src="${artPath(a[1])}" alt=""></span>`; }
function gqGives(r, cls = '') {
  const cell = (icon, n, name) => `<span class="gq-give ${cls}" title="${name}">${icon}<b>${fmt(n)}</b></span>`;
  return (r.contrib ? cell(gldIcon(1), r.contrib, 'Contribution') : '') + (r.coins ? cell(gldIcon(5), r.coins, 'Guild coins') : '') + (r.fund ? cell(gldIcon(2), r.fund, 'Guild fund') : '')
    + Object.entries(r.items || {}).map(([id, n]) => cell(bagIcon(id), n, WonderGear.bagItemById[id]?.name || id)).join('');
}
function gqGains(r) {
  const tile = (icon, n, name, hue) => `<span class="bag-gain" style="--rarity:${hue}">${icon}<b>+${fmt(n)}</b><small>${name}</small></span>`;
  return (r.contrib ? tile(gldIcon(1), r.contrib, 'Contribution', '#58b7ff') : '') + (r.coins ? tile(gldIcon(5), r.coins, 'Guild coins', '#f0b43a') : '') + (r.fund ? tile(gldIcon(2), r.fund, 'Guild fund', '#e0a040') : '')
    + Object.entries(r.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('');
}
function gqLeft(t) { const s = Math.max(0, Math.floor(t / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm'; }
function gqName(id) { return id === 'me' ? esc(S.name) : esc(folk(id)?.name || id) + ' <small>AI</small>'; }
function gqFace(id) { return id === 'me' ? portrait('reina') : folkFace(id); }
function showGuildQuests() {
  if (typeof guildArtVars === 'function') guildArtVars(); if (typeof bagArtVars === 'function') bagArtVars();
  const back = `<button class="gq-back" data-back aria-label="Back to the guild" onclick="guildGo('Info')">‹</button>`;
  const g = WonderGear.guildState(S);
  if (!g) {
    $('#main').innerHTML = `<section class="gq-room"><div class="gq-banner"><img src="${artPath('gquest-board')}" alt="">${back}<h2>Guild Quests</h2></div>
      <div class="gq-none"><span class="gq-pic ico">${gldIcon(0)}</span><h3>Join a guild first</h3><p>Guild Quests, the shared activity chests and the weekly Guild Commission open as soon as you belong to a guild. Join an AI guild or found your own.</p>
      <button class="gq-gold" onclick="guildGo('Info')">${denPlain}Find a guild</button></div></section>`;
    return;
  }
  const paid = GuildQuests.roll(S); if (paid) save();
  const nav = `<div class="gq-nav">${[['daily', 'Daily Quests', 1], ['comm', 'Commission', 6]].map(([k, n, i]) => `<button class="${gqTab === k ? 'on' : ''}" onclick="gqTab='${k}';showGuildQuests()">${denPlain}${gldIcon(i)}${n}${k === 'daily' && GuildQuests.due(S) ? '<em class="gq-dot"></em>' : ''}</button>`).join('')}</div>`;
  const wallet = `<span class="gq-chip">${gldIcon(5)}${fmt(g.coins)}</span><span class="gq-chip">${gldIcon(1)}${fmt(g.contrib)}</span>`;
  const head = (sub, extra = '') => `<div class="gq-banner"><img src="${artPath('gquest-board')}" alt="">${back}<div class="gq-wallet">${wallet}</div><h2>Guild Quests</h2><p>${sub}</p>${extra}</div>`;
  if (gqTab === 'comm') { $('#main').innerHTML = `<section class="gq-room">${head(esc(g.name) + ' · weekly Guild Commission')}${gqCommission()}${nav}</section>`; return; }
  const a = GuildQuests.activity(S), dayEnd = (Math.floor(Date.now() / 864e5) + 1) * 864e5;
  const chests = a.boxes.map(b => `<button class="gq-chest ${b.claimed ? 'got' : b.ready ? 'ready' : ''}" style="left:${b.at / a.top * 100}%" onclick="gqBox(${b.k})" aria-label="Activity chest ${b.at}">${denPlain}${bagIcon(b.k < 2 ? 'chest1' : b.k < 3 ? 'chest2' : 'chest3')}<small>${b.at}</small></button>`).join('');
  const track = `<div class="gq-track"><button class="gq-act" onclick="gqBoard()" aria-label="Guild activity board">${denPlain}<b>${a.total}</b><small>Guild</small></button><div class="gq-bar"><i style="width:${Math.min(100, a.total / a.top * 100)}%"></i>${chests}</div></div>`;
  const cards = GuildQuests.list(S).sort((x, y) => (x.got ? 1 : 0) - (y.got ? 1 : 0) || (y.done && !y.got ? 1 : 0) - (x.done && !x.got ? 1 : 0)).map(q => `<div class="gq-card ${q.got ? 'got' : q.done ? 'done' : ''}">
      ${gqPic(q.id)}<div class="gq-txt"><b>${esc(q.name)} <em>+${q.pts}</em></b><span class="gq-prog"><i style="width:${q.n / q.goal * 100}%"></i><u>${fmt(q.n)} / ${fmt(q.goal)}</u></span><span class="gq-gives">${gqGives(q.give)}</span></div>
      ${q.got ? '<span class="gq-stamp">Claimed</span>' : q.done ? `<button class="gq-gold" onclick="gqClaim('${q.id}')">${denPlain}Claim</button>` : `<button class="gq-go" onclick="${GQ_GO[q.id]}">${denPlain}Go</button>`}</div>`).join('');
  $('#main').innerHTML = `<section class="gq-room">${head(esc(g.name) + ' · resets in ' + gqLeft(dayEnd - Date.now()), track)}
    <div class="gq-mine"><span>Your points <b>${a.mine}</b></span><span>Guildmates <b>${a.total - a.mine}</b> <small>AI</small></span><button onclick="gqBoard()">${denPlain}Activity board</button><button class="gq-q" onclick="gqRules()" aria-label="Rules">${denPlain}?</button></div>
    <div class="gq-list">${cards}</div>${nav}</section>`;
}
function gqCommission() {
  const c = GuildQuests.commission(S), pct = Math.min(100, c.total / c.goal * 100);
  const marks = c.stages.map(x => `<span class="gq-mark ${x.reached ? 'on' : ''}" style="left:${x.at * 100}%"><i>${Math.round(x.at * 100)}%</i></span>`).join('');
  const rows = c.stages.map(x => `<div class="gq-stage ${x.reached ? 'on' : ''} ${c.stage === x.k ? 'now' : ''}"><b>${Math.round(x.at * 100)}%<small>${fmt(x.need)}</small></b><span class="gq-gives">${gqGives({ coins: x.coins, fund: x.fund, items: x.items })}</span>${x.reached ? '<em>Reached</em>' : ''}</div>`).join('');
  const board = [{ id: 'me', n: c.mine }, ...c.ai].sort((x, y) => y.n - x.n).map((m, i) => `<div class="gq-row ${m.id === 'me' ? 'me' : ''}"><b>${i + 1}</b>${gqFace(m.id)}<span>${gqName(m.id)}</span><em>${fmt(m.n)}</em></div>`).join('');
  return `<div class="gq-list"><div class="gq-comm"><span class="gq-cpic"><img src="${artPath(GQ_COMM_ART[c.key])}" alt=""></span><div><h3>${esc(c.name)}</h3><p>${esc(c.text)}: <b>${fmt(c.goal)}</b> ${c.unit} this week</p><small>Ends in ${gqLeft(c.ends - Date.now())} · Monday 00:00 UTC</small></div></div>
    <div class="gq-cbar"><div class="gq-bar big"><i style="width:${pct}%"></i>${marks}</div><p><b>${fmt(c.total)}</b> / ${fmt(c.goal)} ${c.unit} · your share <b>${fmt(c.mine)}</b></p></div>
    <div class="gq-sec"><h4>Rewards for every member</h4>${rows}<p class="gq-note">When the week turns, the highest stage reached is paid to every member: guild coins and fund at once, the items by mail.</p></div>
    <div class="gq-sec"><h4>Contributions</h4>${board}</div></div>`;
}
function gqClaim(id) {
  const r = GuildQuests.claim(S, id); if (!r) return toast('Not ready yet');
  save(); showGuildQuests();
  resultShow({ win: true, title: 'Quest complete!', kicker: 'Guild Quests', stars: null, body: `<div class="bag-gains">${gqGains(r)}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
}
function gqBox(k) {
  const a = GuildQuests.activity(S), b = a?.boxes[k]; if (!b) return;
  if (b.claimed) return toast('Already claimed today');
  if (!b.ready) return popup(`<div class="gq-pop"><h2>Activity chest ${b.at}</h2><p>${b.reached ? 'Earn at least ' + GuildQuests.selfMin + ' activity points yourself to open it.' : 'Opens when the guild reaches ' + b.at + ' activity today (now ' + a.total + '). Resets at 00:00 UTC.'}</p><div class="bag-gains">${gqGains({ coins: b.coins, items: b.items })}</div></div>`);
  GuildQuests.boxClaim(S, k); save(); showGuildQuests();
  resultShow({ win: true, title: 'Activity ' + b.at, kicker: 'Guild Activity', stars: null, body: `<div class="bag-gains">${gqGains({ coins: b.coins, items: b.items })}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
}
function gqBoard() {
  const a = GuildQuests.activity(S); if (!a) return;
  const rows = [{ id: 'me', pts: a.mine }, ...a.ai].sort((x, y) => y.pts - x.pts).map((m, i) => `<div class="gq-row ${m.id === 'me' ? 'me' : ''}"><b>${i + 1}</b>${gqFace(m.id)}<span>${gqName(m.id)}</span><em>${m.pts}</em></div>`).join('');
  popup(`<div class="gq-pop"><h2>Guild Activity</h2><p>Today ${a.total} / ${a.top} · ${a.heads} members</p>${rows}</div>`);
}
function gqRules() {
  const G = GuildQuests;
  popup(`<div class="gq-pop"><h2>Guild Quests</h2><p>1. ${G.quests.length} quests a UTC day, counted from what you already do. Claim each one for contribution, guild coins and guild fund.</p>
  <p>2. Every finished quest adds activity points. Your points and your guildmates' (AI adventurers) fill the Guild Activity chests; open them once you have ${G.selfMin} points yourself.</p>
  <p>3. The Guild Commission is a goal for the whole guild each week. When the week turns (Monday 00:00 UTC) the stage reached is paid to every member.</p>
  <p>4. Quests and chests reset at 00:00 UTC.</p></div>`);
}
