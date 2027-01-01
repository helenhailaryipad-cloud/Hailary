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
// Two pages in the one format (2027-01-01): Today (the guild's four chests and today's quests) and Week (the Guild Commission).
let gqTab = 'daily';
const GQ_PIC = { donate: 'golden', guildhit: 'beast' };
const GQ_GO = { guildwar: "guildGo('War')", guildsign: "guildGo('Info','Info')", donate: "guildGo('Info','Info')", guildhit: "guildGo('Beast')", dungeon: "go('dungeons')",
  contest: "go('cityContest')", carnage: "go('cloudWar')", summon: "go('citySummon')", pull: "go('rites')" };
// what a quest gives: three small pictures with their numbers under its name; a thing for the bag is a square
function gqGives(r) { return `<small class="gqs-g">${[[1, r.contrib], [5, r.coins], [2, r.fund]].filter(x => x[1]).map(([i, n]) => `<span>${gldIcon(i)}${fmt(n)}</span>`).join('')}</small>`; }
function gqTiles(r) { return (r.coins ? kitSq(gldIcon(5), r.coins, '#f0b43a', 'Guild coins') : '') + (r.fund ? kitSq(gldIcon(2), r.fund, '#e0a040', 'Guild fund') : '') + kitItems(r.items); }
function gqLeft(t) { const s = Math.max(0, Math.floor(t / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm'; }
function gqPage(g, frame, line) {
  gmLobby({ id: 'gqs twg gml-side gml-long' + (gqTab === 'comm' ? ' gml-fit' : ''), title: 'Guild Quests', rib: 1, bg: 'gquest-board', back: "guildGo('Castle')", top: [[gldIcon(5), fmt(g.coins)], [gldIcon(1), fmt(g.contrib)]], pic: `<p class="twg-count">${line}</p>`, frame,
    bar: [['quest', 'Today', "gqGo('daily')", GuildQuests.due(S), gqTab !== 'comm'], ['calendar', 'Week', "gqGo('comm')", 0, gqTab === 'comm'], ['friends', 'Members', 'gqBoard()']],
    steps: [[wico('quest'), 'Nine quests a day', 'You do most of them anyway.'], [bagIcon('chest1'), 'Chests for everybody', `All of you fill them. ${GuildQuests.selfMin} points of your own open them.`], [wico('calendar'), 'One big thing a week', 'The whole guild works on it, all are paid.']], foot: 'A new day at 00:00 UTC, a new week on Monday.' });
}
function gqGo(t) { gqTab = t; showGuildQuests(); }
function showGuildQuests() {
  if (typeof guildArtVars === 'function') guildArtVars(); if (typeof bagArtVars === 'function') bagArtVars();
  const g = WonderGear.guildState(S); if (!g) return guildGo('Info');
  if (GuildQuests.roll(S)) save();
  const keep = document.querySelector('#main .gml-gqs .skp-ls')?.scrollTop || 0;
  if (gqTab === 'comm') { gqWeek(g); return; }
  const a = GuildQuests.activity(S), dayEnd = (Math.floor(Date.now() / 864e5) + 1) * 864e5;
  const chests = a.boxes.map(b => `<button class="gqs-c${b.claimed ? ' got' : b.ready ? ' ready' : ''}" ${b.ready && !b.claimed ? 'data-mk="1"' : ''} onclick="gqBox(${b.k})" aria-label="Chest at ${b.at}">${denPlain}${bagIcon(b.k < 2 ? 'chest1' : b.k < 3 ? 'chest2' : 'chest3')}<b>${b.claimed ? '✓' : b.at}</b></button>`).join('');
  const rows = GuildQuests.list(S).sort((x, y) => x.got - y.got || y.done - x.done).map(q => {
    const lock = !q.done && typeof unlockOfCall === 'function' ? unlockOfCall(GQ_GO[q.id]) : null;
    return { o: q.got ? 2 : lock ? 1 : 0, h: `<div class="skp-tk${q.done && !q.got ? ' ready' : ''}${lock ? ' shut' : ''}${q.got ? ' old' : ''}">${muPic(GQ_PIC[q.id] || q.id)}<div><b>${esc(q.name)}</b>${q.got ? '' : gqGives(q.give)}</div><span class="gqs-i">${q.got ? '' : kitItems(q.give.items)}</span><div class="twg-act">${q.got ? '<span class="twg-done">✓</span>' : q.done ? `<button class="twg-b" data-mk="1" onclick="gqClaim('${q.id}')">${denPlain}Take</button>` : lock ? `<span class="twg-off">Lv. ${lock.lv || '?'}</span>` : `<small class="gqs-n">${fmt(q.n)}/${fmt(q.goal)}</small><button class="twg-b pale" onclick="${GQ_GO[q.id]}">${denPlain}Go</button>`}</div></div>` };
  }).sort((x, y) => x.o - y.o).map(x => x.h).join('');
  gqPage(g, [`<div class="gqs-t">${kitLine(gldIcon(0), 'Guild', a.total, a.top)}<div class="gqs-cs">${chests}</div></div>`, `<div class="skp-ls">${rows}</div>`], `New quests in ${gqLeft(dayEnd - Date.now())}`);
  const e = document.querySelector('#main .gml-gqs .skp-ls'); if (e && keep) e.scrollTop = keep;
}
function gqWeek(g) {
  const c = GuildQuests.commission(S);
  const rows = c.stages.map(x => `<div class="skp-tk gqs-w${x.reached ? ' ready' : ''}"><em>${fmt(x.need)}</em><span class="gqs-s">${gqTiles({ coins: x.coins, fund: x.fund, items: x.items })}</span><div class="twg-act">${x.reached ? '<span class="twg-done">✓</span>' : ''}</div></div>`).join('');
  gqPage(g, [`<h2 class="skp-nm">${esc(c.name)}</h2>`, `<p class="gml-line">${esc(c.text)}, all of you together</p>`, kitLine(gldIcon(0), 'Guild', c.total, c.goal), `<div class="skp-ls">${rows}</div>`, `<p class="gml-line">You brought <b>${fmt(c.mine)}</b></p>`, `<div class="twg-two">${skpBtn('Go', GQ_GO[c.key] || "go('home')")}</div>`], `Paid on Monday, in ${gqLeft(c.ends - Date.now())}`);
}
function gqClaim(id) { if (GuildQuests.claim(S, id)) { save(); showGuildQuests(); } }
function gqBox(k) {
  const a = GuildQuests.activity(S), b = a?.boxes[k]; if (!b) return;
  if (b.ready && !b.claimed) { GuildQuests.boxClaim(S, k); save(); showGuildQuests(); }
  popup(`<div class="ghl-got gqs-p"><h2>${b.ready && !b.claimed ? 'The chest is open' : 'Chest at ' + b.at}</h2><div class="gqs-s">${gqTiles({ coins: b.coins, items: b.items })}</div><p>${b.claimed ? 'Opened today.' : b.ready ? 'For your bag' : b.reached ? `Earn ${GuildQuests.selfMin} points yourself, you have ${a.mine}.` : `The guild has ${a.total} of ${b.at} today.`}</p></div>`);
}
function gqBoard() {
  const week = gqTab === 'comm', a = week ? GuildQuests.commission(S) : GuildQuests.activity(S); if (!a) return;
  const rows = [{ id: 'me', n: a.mine }, ...a.ai.map(m => ({ id: m.id, n: week ? m.n : m.pts }))].sort((x, y) => y.n - x.n).map((m, i) => `<div class="${m.id === 'me' ? 'me' : ''}"><b>${i + 1}</b>${ghFace(m.id)}<span>${ghName(m.id)}</span><em>${fmt(m.n)}</em></div>`).join('');
  popup(`<h2>${week ? 'This week' : 'Today'}</h2><div class="lby-list ghl-dm">${rows}</div>`);
}
