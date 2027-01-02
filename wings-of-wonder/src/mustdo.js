'use strict';
// Day Plan (user 2026-11-28 pointed at the home "Daily" button and sent photos of the reference's Daily: an
// Activeness bar with five chests (`track`), one card per daily activity with a picture, a tag (EXP / Material /
// Gear / Honor), Times x/y, Activity x/y and Completed; bottom tabs, one of them Auto Sweep: every material dungeon at
// its best difficulty, attempts +, drops, "Sweep not available", Auto-purchase / Sweep ×3, Auto Sweep).
// Own names and wording. Counts come from the systems themselves (Material dungeons, EXP Forest, Resource Realms,
// Challenge) or from `trailTick` hooks (`MustDo.tick`). Rules first, UI below MUSTDO_UI. All numbers are placeholders.
const MustDo = {
  // [id, name, tag, times, activity, picture, go]; counted keys in `count`.
  rows: [
    ['arena', 'Sky Arena', 'Honor', 5, 20, 'arena-bg', "go('cityGameplay');playSection=3;cityGameplay()"],
    ['dungeon', 'Guardian Hunt', 'Gear', 15, 40, 'guardian-t15', "go('dungeons')"],
    ['exp', 'EXP Forest', 'EXP', 2, 20, 'challenge-training', "go('expLobby')"],
    ['realms', 'Resource Realms', 'Material', 6, 30, 'realm-hub', "realmsToday()"],
    ['challenge', 'Challenge stages', 'EXP', 3, 20, 'challenge-bg-blossom', "go('cityExplore')"],
    ['carnage', 'Cloud War', 'Gear', 660, 30, 'cloud-war-citadel', "go('cloudWar')"],
    ['cloudhunt', 'Cloud Hunt', 'Gear', 3, 20, 'chunt-icon', "go('cloudWar')"],
    ['rally', 'Sky Rally', 'Material', 1, 10, 'rally-boss', "go('skyRally')"],
    ['wheel', 'Boss Roulette', 'Gear', 3, 20, 'realm-gem', 'openBossWheel()'],
    ['tomb', 'Tomb Searching', 'Material', 2, 10, 'titan-tomb2', "titanOpen('tomb','mustdo')"],
    ['arcade', 'Featured mini game', 'Fun', 2, 20, 'comp-minigames-icon', "go('games')"],
    ['contest', 'Sky Contest', 'Honor', 2, 20, 'comp-war-field', "go('cityContest')"],
    ['siege', 'Pet Siege', 'Honor', 1, 10, 'comp-siege-map', "go('siege')"],
    ['pull', 'Star Rites', 'Fun', 1, 10, 'comp-rites-bg-moon', "go('rites')"],
    ['summon', 'Summon', 'Pet', 1, 10, 'comp-summon-glade', "go('citySummon')"],
    ['guildsign', 'Guild sign-in', 'Guild', 1, 10, 'comp-guild-hall', "go('cityGuild')"],
    ['guildwar', 'Guild War', 'Guild', 3, 20, 'gwar-keep', "guildPage='War';go('cityGuild')"],
    ['flower', 'Send Star Candy', 'Friends', 3, 10, 'comp-social-banner', "go('citySocial')"],
    ['allyhelp', 'Help allies', 'Friends', 3, 15, 'help-shop', "allyHelpOpen('board','mustdo')"],
    ['flight', 'Sky Flight', 'Upgrade', 6, 10, 'skf-card', "skyFlightOpen('mustdo')"],
    ['gallop', 'Treasure Gallop', 'Gear', 2, 15, 'chh-meadow', "gallopOpen('mustdo')"],
    ['mirage', 'Twin Mirage', 'Friends', 1, 10, 'mirage-bg', "mirageOpen('run','mustdo')"]
  ],
  matTimes: 2, matAct: 10,                     // each material dungeon: 2 runs = 10 activity
  track: [[50, { gold: 3000, items: { exp1: 3 } }], [110, { items: { awakenCore: 2, chest1: 2 } }], [175, { items: { stonebag: 2, chest2: 1 } }],
    [245, { items: { awakenCore: 2, shardbag: 2 } }], [320, { items: { ascendShard: 2, chest3: 1, superTicket: 1 } }]],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  state(s, now = Date.now()) {
    const v = s.mustdo && typeof s.mustdo === 'object' ? s.mustdo : {}, today = this.day(now);
    if (v.day !== today) { if (typeof v.day === 'string' && v.day < today) this.roll(s, v, today); v.day = today; v.c = {}; v.got = []; v.seen = {}; }
    v.c ??= {}; v.got ??= []; s.mustdo = v; return v;
  },
  tick(s, key, n = 1, now) { if (!(n > 0)) return; this.timedJoin(s, key, now); if (!this.rows.some(r => r[0] === key)) return; const v = this.state(s, now); v.c[key] = (v.c[key] || 0) + Math.round(n); },
  count(s, id, now = Date.now()) {
    const v = this.state(s, now), today = this.day(now);
    if (!this.outside(id)) return v.c[id] || 0;
    let n = 0;
    if (id === 'exp') n = typeof WonderProgress !== 'undefined' ? WonderProgress.daily(s, now).used || 0 : 0;
    else if (id === 'realms') { if (typeof Realms !== 'undefined') n = Object.values(Realms.state(s, now).used || {}).reduce((a, k) => a + k, 0); }
    else if (id === 'challenge') n = s.challenge?.day?.d === today ? s.challenge.day.clears || 0 : 0;
    else if (typeof MatDun !== 'undefined') n = MatDun.state(s, now).used[id.slice(3)] || 0;
    v.seen ??= {}; if (n > (v.seen[id] || 0)) v.seen[id] = n;   // kept for the day's record (Missed Rewards)
    return n;
  },
  // Rows counted by another system, which resets its own day: `rawCount` reads them for a given day without resetting.
  outside(id) { return id === 'exp' || id === 'realms' || id === 'challenge' || id.startsWith('md-'); },
  rawCount(s, v, id, day) {
    if (!this.outside(id)) return v.c?.[id] || 0;
    let n = 0;
    if (id === 'exp') n = s.expDungeon?.day === day ? s.expDungeon.used || 0 : 0;
    else if (id === 'realms') n = s.realms?.day === day ? Object.values(s.realms.used || {}).reduce((a, k) => a + k, 0) : 0;
    else if (id === 'challenge') n = s.challenge?.day?.d === day ? s.challenge.day.clears || 0 : 0;
    else n = s.matdun?.day === day ? s.matdun.used?.[id.slice(3)] || 0 : 0;
    return Math.max(n, v.seen?.[id] || 0);
  },
  // The rows without counts: the fixed ones and one per material dungeon (lock = the level it opens at, 0 = open).
  specs(lv) {
    const out = this.rows.map(([id, name, tag, times, act, art, go]) => ({ id, name, tag, times, act, art, go }));
    if (typeof MatDun !== 'undefined') for (const d of MatDun.list) out.push({ id: 'md-' + d.id, name: d.name, tag: 'Material', times: this.matTimes, act: this.matAct, mat: d.mat, go: `go('cityGameplay');matPick='${d.id}';matDiff=-1;cityGameplay()`, lock: lv < d.open[0] ? d.open[0] : 0 });
    return out;
  },
  ids() { return new Set(this.specs(0).map(r => r.id).concat(this.rows.map(r => r[0]), ['mount', 'elf', 'cloak', 'back', 'footprint', 'tail'].map(k => 'md-' + k))); },
  lvOf(s) { return typeof WonderProgress !== 'undefined' && WonderProgress.level ? WonderProgress.level(s.xp || 0) : 999; },
  // Every row of the day with its count (locked ones show their level).
  list(s, lv, now) {
    const out = this.specs(lv);
    for (const r of out) { r.n = Math.min(r.times, this.count(s, r.id, now)); r.pts = r.lock ? 0 : Math.floor(r.act * r.n / r.times); r.done = r.n >= r.times; }
    return out.sort((a, b) => (a.lock ? 1 : 0) - (b.lock ? 1 : 0) || (a.done ? 1 : 0) - (b.done ? 1 : 0));
  },
  points(s, lv, now) { return this.list(s, lv, now).reduce((a, r) => a + r.pts, 0); },
  claim(s, k, lv, now) {
    const v = this.state(s, now), t = this.track[k];
    if (!t || v.got.includes(k) || this.points(s, lv, now) < t[0]) return null;
    v.got.push(k); const g = t[1];
    if (g.gold) s.gold = (s.gold || 0) + g.gold; if (g.prisms) s.scales = (s.scales || 0) + g.prisms;
    for (const [id, n] of Object.entries(g.items || {})) WonderGear.bagAdd(s, id, n);
    if (k === this.track.length - 1) globalThis.MrPets?.mustDrip?.(s);
    if (k === this.track.length - 1) globalThis.Album?.addWild?.(s, globalThis.Album.wildMust); // Wonder Album: universal Wonder Cards   // Mythic pets: one shard a day from the top chest (mrpets.js)
    const dice = globalThis.Treasure?.earn?.(s, 'must', now, k) || 0; // Treasure Hunt: Compass Dice from the 2nd and 5th chest
    return dice ? { ...g, dice } : g;
  },
  due(s, lv, now) { const p = this.points(s, lv, now), v = this.state(s, now); return this.track.some((t, k) => p >= t[0] && !v.got.includes(k)) || this.bagDue(s, lv, now) || this.timedDue(s, now); },

  // Missed Rewards (the reference's "Retrieve"): when the UTC day turns, `roll` records what each open row still lacked
  // (`miss` [{d, m{id: times missed}, r[ids retrieved]}], the last `keepDays` days; days she did not play at all count
  // as fully missed). A row can be brought back once for all its kept days: for gold (`retrieveRate` 60% of the
  // rewards) or for prisms (100%). Cost per Activity point of the missed share. Rewards per row are what one full day
  // of it roughly pays (`gives`, per-run loot for material dungeons from MatDun.loot). Placeholders.
  keepDays: 3, retrieveRate: .6, goldPerAct: 120, prismPerAct: .5,
  gives: {
    arena: { gold: 2000, pearls: 500 }, dungeon: { gold: 9000, pearls: 3000, items: { chest1: 15 } },
    exp: { gold: 1000, items: { exp2: 2 } }, realms: { gold: 6000, items: { stonebag: 4, gembox: 1 } },
    challenge: { gold: 1500, items: { exp1: 6 } }, carnage: { items: { chest1: 3, chest2: 1 } },
    wheel: { gold: 700, items: { wish: 2 } }, arcade: { gold: 800, items: { gold1: 2 } },
    contest: { gold: 1000, items: { gearbox: 1 } }, siege: { gold: 600, items: { sealbag: 1 } },
    flight: { gold: 900, items: { petTreat: 3 } }, gallop: { gold: 1200, items: { chest1: 2 } }, pull: { items: { wish: 1 } }, summon: { items: { wish: 1 } }, guildsign: { gold: 500 }, rally: { gold: 1000 }, guildwar: { gold: 900, items: { chest1: 2 } }, cloudhunt: { items: { chest1: 2 } }, tomb: { gold: 600, items: { titanKey: 1 } }, flower: { gold: 300 }, allyhelp: { gold: 600, items: { helpBadge: 4 } }
  },
  give(id) {
    if (id.startsWith('md-')) {
      const d = typeof MatDun !== 'undefined' && MatDun.get(id.slice(3)); if (!d) return {};
      const l = MatDun.lootOf(d.id, 0); return { gold: l.gold * this.matTimes, items: { [d.mat]: l.mat * this.matTimes, exp1: l.exp1 * this.matTimes } };
    }
    return this.gives[id] || {};
  },
  addDays(d, k) { return new Date(Date.parse(d + 'T00:00:00Z') + k * 864e5).toISOString().slice(0, 10); },
  roll(s, v, today) {
    const old = v.day, lv = this.lvOf(s), rows = this.specs(lv).filter(r => !r.lock), from = this.addDays(today, -this.keepDays);
    let pts = 0; const miss = (Array.isArray(v.miss) ? v.miss : []).filter(e => e.d >= from), days = [old];
    for (let d = this.addDays(old, 1) < from ? from : this.addDays(old, 1); d < today; d = this.addDays(d, 1)) days.push(d);
    for (const d of days) {
      const m = {};
      for (const r of rows) {
        const n = d === old ? Math.min(r.times, this.rawCount(s, v, r.id, old)) : 0;
        if (d === old) pts += Math.floor(r.act * n / r.times);
        if (n < r.times) m[r.id] = r.times - n;
      }
      if (d >= from && Object.keys(m).length) miss.push({ d, m, r: [] });
    }
    v.miss = miss.sort((a, b) => a.d < b.d ? -1 : 1).slice(-this.keepDays);
    // the day's Activeness goes into the week (Weekly Lucky Bags)
    if (!v.wk || typeof v.wk !== 'object' || v.wk.w !== this.week(old)) v.wk = { w: this.week(old), pts: 0, got: [] };
    v.wk.pts = Math.min(1e7, (v.wk.pts || 0) + pts);
  },
  // One card per row with something left to bring back: days, times missed, share of a day (`part`), rewards, costs.
  // does this row or window lead into a system that is still locked on the Level road?
  shut(s, r) { return !!r.lock || typeof unlockOfCall === 'function' && !globalThis.WOW_NO_GATE && !!unlockOfCall(r.go || '', Unlocks.list.filter(u => !Unlocks.open(s, u))); },
  misses(s, lv, now) {
    const v = this.state(s, now), out = [];
    for (const r of this.specs(lv)) {
      if (this.shut(s, r)) continue;
      let times = 0, days = 0;
      for (const e of v.miss || []) if (e.m[r.id] && !e.r.includes(r.id)) { times += e.m[r.id]; days++; }
      if (!times) continue;
      const part = times / r.times, act = r.act * part;
      out.push({ ...r, missed: times, days, part, gold: Math.ceil(act * this.goldPerAct / 10) * 10, prisms: Math.max(1, Math.ceil(act * this.prismPerAct)),
        full: this.scale(this.give(r.id), part), cheap: this.scale(this.give(r.id), part * this.retrieveRate) });
    }
    return out;
  },
  scale(g, k) {
    const out = {}, r = n => Math.max(1, Math.round(n * k));
    for (const key of ['gold', 'prisms', 'pearls']) if (g[key]) out[key] = r(g[key]);
    if (g.items) { out.items = {}; for (const [id, n] of Object.entries(g.items)) out.items[id] = r(n); }
    return out;
  },
  pay(s, g) {
    if (g.gold) s.gold = (s.gold || 0) + g.gold; if (g.prisms) s.scales = (s.scales || 0) + g.prisms; if (g.pearls) s.pearls = (s.pearls || 0) + g.pearls;
    for (const [id, n] of Object.entries(g.items || {})) WonderGear.bagAdd(s, id, n);
  },
  merge(a, b) {
    const out = { ...a, items: { ...(a.items || {}) } };
    for (const key of ['gold', 'prisms', 'pearls']) if (b[key]) out[key] = (out[key] || 0) + b[key];
    for (const [id, n] of Object.entries(b.items || {})) out.items[id] = (out.items[id] || 0) + n;
    return out;
  },
  // how: 'gold' (cheap share) or 'prisms' (all of it). Returns the rewards, or null (nothing missed / cannot pay).
  retrieve(s, id, how, lv, now) {
    const row = this.misses(s, lv, now).find(r => r.id === id); if (!row || !['gold', 'prisms'].includes(how)) return null;
    const key = how === 'gold' ? 'gold' : 'scales', cost = row[how];
    if ((s[key] || 0) < cost) return null;
    s[key] -= cost; for (const e of this.state(s, now).miss) if (e.m[id] && !e.r.includes(id)) e.r.push(id);
    const g = how === 'gold' ? row.cheap : row.full; this.pay(s, g); return g;
  },
  retrieveCost(s, how, lv, now) { return this.misses(s, lv, now).reduce((a, r) => a + r[how], 0); },
  retrieveAll(s, how, lv, now) {
    const rows = this.misses(s, lv, now), key = how === 'gold' ? 'gold' : 'scales', cost = rows.reduce((a, r) => a + r[how], 0);
    if (!rows.length || !['gold', 'prisms'].includes(how) || (s[key] || 0) < cost) return null;
    let all = {}; for (const r of rows) all = this.merge(all, this.retrieve(s, r.id, how, lv, now));
    return all;
  },

  // Weekly Lucky Bags: the Activeness of the UTC week (Monday 00:00; finished days in `wk.pts` + today's) opens bags at
  // `need`; each pays its gold and ONE prize drawn from `pick` (weights), seeded by the week and the bag. Placeholders.
  bags: [
    { need: 150, art: 1, name: 'Sky Silk Bag', gold: 2000, pick: [[50, { items: { exp1: 5 } }], [30, { items: { stonebag: 2 } }], [20, { items: { awakenCore: 2 } }]] },
    { need: 400, art: 1, name: 'Cloud Silk Bag', gold: 3000, pick: [[45, { items: { chest1: 3 } }], [35, { pearls: 1000 }], [20, { items: { ascendShard: 1 } }]] },
    { need: 700, art: 2, name: 'Jade Brocade Bag', gold: 5000, pick: [[40, { items: { chest2: 1 } }], [30, { items: { shardbag: 2 } }], [20, { pearls: 2000 }], [10, { items: { gembox: 2 } }]] },
    { need: 1000, art: 2, name: 'Clover Brocade Bag', gold: 6000, pick: [[40, { items: { sealbag: 2 } }], [30, { items: { awakenCore: 2 } }], [20, { items: { ascendShard: 2 } }], [10, { items: { petegg: 1 } }]] },
    { need: 1400, art: 3, name: 'Jeweled Velvet Bag', gold: 8000, pick: [[40, { items: { chest2: 2 } }], [30, { items: { gearbox: 1 } }], [20, { items: { ascendShard: 3 } }], [10, { items: { chest3: 1 } }]] },
    { need: 1800, art: 4, name: 'Radiant Wing Bag', gold: 12000, pick: [[40, { items: { ascendShard: 4 } }], [30, { items: { chest3: 1 } }], [20, { items: { petegg: 2 } }], [10, { items: { ascendShard: 12 } }]] }
  ],
  week(now = Date.now()) { const t = typeof now === 'string' ? Date.parse(now + 'T00:00:00Z') : now, d = new Date(t), k = (d.getUTCDay() + 6) % 7; return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - k)).toISOString().slice(0, 10); },
  weekLeft(now = Date.now()) { return Date.parse(this.week(now) + 'T00:00:00Z') + 7 * 864e5 - now; },
  wk(s, now = Date.now()) {
    const v = this.state(s, now), w = this.week(now);
    if (!v.wk || typeof v.wk !== 'object' || v.wk.w !== w) v.wk = { w, pts: 0, got: [] };
    v.wk.pts ??= 0; v.wk.got ??= []; return v.wk;
  },
  weekPoints(s, lv, now = Date.now()) { const w = this.wk(s, now); return w.pts + this.points(s, lv, now); },
  rng(seed) { let h = 2166136261; for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, h | 1); h ^= h + Math.imul(h ^ h >>> 7, h | 61); return ((h ^ h >>> 14) >>> 0) / 4294967296; }; },
  bagRoll(w, k) {
    const b = this.bags[k], total = b.pick.reduce((a, p) => a + p[0], 0); let x = this.rng(w + ':' + k)() * total, i = 0;
    while (i < b.pick.length - 1 && (x -= b.pick[i][0]) >= 0) i++;
    return i;
  },
  bagOpen(s, k, lv, now = Date.now()) {
    const b = this.bags[k], w = this.wk(s, now);
    if (!b || w.got.includes(k) || this.weekPoints(s, lv, now) < b.need) return null;
    w.got.push(k); const i = this.bagRoll(w.w, k), g = this.merge({ gold: b.gold }, b.pick[i][1]);
    this.pay(s, g); return { ...g, pick: i, rare: i === b.pick.length - 1 };
  },
  bagDue(s, lv, now) { const p = this.weekPoints(s, lv, now), w = this.wk(s, now); return this.bags.some((b, k) => p >= b.need && !w.got.includes(k)); },

  // Time Limited (the reference's "Time limited" tab): windows of set UTC hours each day (whole hours, none crosses
  // 00:00 UTC). While a window is live its bonus applies in the real system (`timedMul(kind, now)` returns `mul`, else
  // 1; hooks in guildHit, Ladder.fight, endBattle / sweepGo, Realms.run / sweep, cloudGain, Garden.harvest, fishing.html).
  // Doing the window's activity (`keys`, through trailTick -> MustDo.tick) while it is live JOINS it; joined windows of
  // the UTC day fill the Time Limited track (`timedTrack` [joined, rewards]). Optional `S.mustdo.tl {day, joined[], got[]}`.
  // Placeholders.
  timed: [
    { id: 'beast', name: 'Guild Beast Rally', from: 12, to: 14, kind: 'guildhit', mul: 2, keys: ['guildhit'], bonus: 'Guild Beast hits count double toward the guild boss', art: 'guardian-t21', go: "guildGo('Beast')" },
    { id: 'harvest', name: 'Twilight Harvest', from: 18, to: 19, kind: 'harvest', mul: 1.25, keys: ['harvest'], bonus: 'Sky Garden harvests +25%', art: 'garden-sunpetal', go: "go('garden')" },
    { id: 'duel', name: 'Sky Duel Hour', from: 19, to: 20, kind: 'honor', mul: 1.5, keys: ['arena'], bonus: 'Sky Arena wins +50% Honor', art: 'arena-bg', go: "go('cityGameplay');playSection=3;cityGameplay()" },
    // Guild Gathering (gathering.js) half hour: sitting there 5 minutes joins; all hero EXP +10% in gain() meanwhile
    { id: 'gather', name: 'Evening Gathering', from: globalThis.Gathering?.window?.[0] ?? 20, to: globalThis.Gathering?.window?.[1] ?? 20.5, kind: 'xp', mul: 1.1, keys: ['gather'], bonus: 'Sit at the Ball or the Springs · all hero EXP +10%', art: 'gather-ball', go: "go('gathering')" },
    { id: 'golden', name: 'Golden Hour', from: 20, to: 21, kind: 'gold', mul: 1.5, keys: ['dungeon', 'realm'], bonus: 'Guardian Hunt and Resource Realm gold ×1.5', art: 'realm-gold', go: "go('dungeons')" },
    { id: 'surge', name: 'Cloud Surge', from: 21, to: 22, kind: 'tokens', mul: 1.5, keys: ['carnage'], bonus: 'Cloud War defenders give +50% Cloud Tokens', art: 'cloud-war-citadel', go: "go('cloudWar')" },
    // fishing: species are drawn with random() ** (1.7 / mul), so 1.36 turns the usual 1.7 into 1.25 (rarer fish)
    { id: 'moon', name: 'Moonlit Fishing', from: 22, to: 23, kind: 'fish', mul: 1.36, keys: ['fish'], bonus: 'Rarer fish bite at Moonwater Lake', art: 'cover-fishing', go: "go('fishing')" }
  ],
  timedTrack: [[1, { gold: 2000, items: { exp1: 2 } }], [2, { pearls: 500, items: { chest1: 2 } }], [3, { items: { stonebag: 2 } }], [4, { items: { ascendShard: 1, chest2: 1 } }]],
  timedById(id) { return this.timed.find(w => w.id === id); },
  dayStart(now = Date.now()) { return Date.parse(this.day(now) + 'T00:00:00Z'); },
  timedSpan(w, now = Date.now()) { const d = this.dayStart(now); return { start: d + w.from * 36e5, end: d + w.to * 36e5 }; },
  timedLive(w, now = Date.now()) { const { start, end } = this.timedSpan(w, now); return now >= start && now < end; },
  timedMul(kind, now = Date.now()) { const w = this.timed.find(w => w.kind === kind && this.timedLive(w, now)); return w ? w.mul : 1; },
  tl(s, now = Date.now()) {
    const v = this.state(s, now), today = this.day(now);
    if (!v.tl || typeof v.tl !== 'object' || v.tl.day !== today) v.tl = { day: today, joined: [], got: [] };
    v.tl.joined ??= []; v.tl.got ??= []; return v.tl;
  },
  // Called by tick for every trailTick key: joins each live window that counts this key. Returns the ids joined now.
  timedJoin(s, key, now = Date.now()) {
    const ws = this.timed.filter(w => w.keys.includes(key) && this.timedLive(w, now)); if (!ws.length) return [];
    const t = this.tl(s, now), out = [];
    for (const w of ws) if (!t.joined.includes(w.id)) { t.joined.push(w.id); out.push(w.id); }
    return out;
  },
  // st: 'live' (left = until it ends), 'soon' (left = until it starts), 'ended' (left = until tomorrow's start).
  timedStatus(s, w, now = Date.now()) {
    const { start, end } = this.timedSpan(w, now), joined = this.tl(s, now).joined.includes(w.id);
    if (now < start) return { st: 'soon', left: start - now, joined };
    if (now < end) return { st: 'live', left: end - now, joined };
    return { st: 'ended', left: start + 864e5 - now, joined };
  },
  timedClaim(s, k, now = Date.now()) {
    const t = this.tl(s, now), tr = this.timedTrack[k];
    if (!tr || t.got.includes(k) || t.joined.length < tr[0]) return null;
    t.got.push(k); this.pay(s, tr[1]); return tr[1];
  },
  timedDue(s, now = Date.now()) {
    const t = this.tl(s, now);
    return this.timed.some(w => this.timedLive(w, now) && !t.joined.includes(w.id) && !this.shut(s, w)) || this.timedTrack.some((tr, k) => t.joined.length >= tr[0] && !t.got.includes(k));
  },

  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.day !== 'string') return false;
    const keys = new Set(this.rows.map(r => r[0])), ids = this.ids(), date = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
    const obj = o => o && typeof o === 'object' && !Array.isArray(o);
    return (v.c === undefined || (obj(v.c) && Object.entries(v.c).every(([k, n]) => keys.has(k) && Number.isInteger(n) && n >= 0 && n <= 1e6)))
      && (v.got === undefined || (Array.isArray(v.got) && v.got.length <= this.track.length && v.got.every(k => Number.isInteger(k) && k >= 0 && k < this.track.length)))
      && (v.seen === undefined || (obj(v.seen) && Object.entries(v.seen).every(([k, n]) => ids.has(k) && Number.isInteger(n) && n >= 0 && n <= 1e6)))
      && (v.miss === undefined || (Array.isArray(v.miss) && v.miss.length <= this.keepDays && v.miss.every(e => obj(e) && date(e.d) && obj(e.m)
        && Object.entries(e.m).every(([k, n]) => ids.has(k) && Number.isInteger(n) && n > 0 && n <= 1e6)
        && Array.isArray(e.r) && new Set(e.r).size === e.r.length && e.r.every(k => k in e.m))))
      && (v.wk === undefined || (obj(v.wk) && date(v.wk.w) && Number.isInteger(v.wk.pts) && v.wk.pts >= 0 && v.wk.pts <= 1e7
        && Array.isArray(v.wk.got) && new Set(v.wk.got).size === v.wk.got.length && v.wk.got.every(k => Number.isInteger(k) && k >= 0 && k < this.bags.length)))
      && (v.tl === undefined || (obj(v.tl) && date(v.tl.day) && Array.isArray(v.tl.joined) && v.tl.joined.length <= this.timed.length && new Set(v.tl.joined).size === v.tl.joined.length && v.tl.joined.every(id => !!this.timedById(id))
        && Array.isArray(v.tl.got) && new Set(v.tl.got).size === v.tl.got.length && v.tl.got.every(k => Number.isInteger(k) && k >= 0 && k < this.timedTrack.length)));
  }
};
if (typeof globalThis !== 'undefined') globalThis.MustDo = MustDo;

// MUSTDO_UI ---------------------------------------------------------------------------------------------------------
let mustTab = 'daily';
// The rows' pictures (2026-12-29): one painted family in one atlas (build-mustdo-rows.py), one whole thing per picture; the order of its 7 x 4 cells.
// A material dungeon shows its own material standing on the pedestal.
const MU_CELLS = ['arena', 'dungeon', 'exp', 'realms', 'challenge', 'carnage', 'cloudhunt', 'rally', 'wheel', 'tomb', 'arcade', 'contest', 'siege', 'pull', 'summon', 'guildsign', 'guildwar', 'flower', 'allyhelp', 'gallop', 'mirage', 'beast', 'harvest', 'golden', 'gather', 'moon', 'mat', 'surge'];
function muPic(id, mat) {
  if (id === 'flight') return `<span class="mu-pic" style="background-image:url('${artPath('skf-card')}');background-size:cover;background-position:center"></span>`;
  const i = MU_CELLS.indexOf(mat ? 'mat' : id === 'duel' ? 'arena' : id), n = i < 0 ? MU_CELLS.indexOf('mat') : i;
  return `<span class="mu-pic" style="background-image:url('${artPath('mustdo-rows')}');background-position:${n % 7 / 6 * 100}% ${(n / 7 | 0) / 3 * 100}%">${mat ? bagIcon(mat) : ''}</span>`;
}
function showMustDo() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const lv = level(), v = MustDo.state(S), pts = MustDo.points(S, lv), top = MustDo.track[MustDo.track.length - 1][0];
  const dots = { sweep: WonderGear.bagCount(S, 'superTicket') > 0 && MatDun.superPlan(S, lv).length > 0, retrieve: MustDo.misses(S, lv).length > 0, bags: MustDo.bagDue(S, lv), timed: MustDo.timedDue(S) };
  if (mustTab !== 'timed') mustTimedStop();
  const nav = `<div class="mu-nav mu-nav4 mu-nav5">${[['daily', 'Daily', wico('scroll')], ['sweep', 'Auto Sweep', wico('swords')], ['retrieve', 'Missed', wico('renew')], ['bags', 'Lucky Bags', wico('gift')], ['timed', 'Timed', wico('bell')]].map(([k, n, i]) => `<button class="${mustTab === k ? 'on' : ''}" onclick="mustTab='${k}';showMustDo()">${denPlain}<i>${i}</i><span>${n}</span>${dots[k] ? '<em class="mu-dot"></em>' : ''}</button>`).join('')}</div>`;
  const back = `<button class="mu-back" data-back aria-label="Back to the city" onclick="go('home')">‹</button>`;
  const wallet = `<span class="mu-chip">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="mu-chip">${typeof pearlIcon === 'function' ? pearlIcon() : ''}${fmt(S.pearls || 0)}</span><span class="mu-chip">${uiIcon('prism')}${fmt(S.scales || 0)}</span>`;
  if (mustTab === 'sweep') { $('#main').innerHTML = `<section class="mu-room">${mustSweep(back, wallet)}${nav}</section>`; return; }
  if (mustTab === 'retrieve') { $('#main').innerHTML = `<section class="mu-room">${mustRetrieve(back, wallet)}${nav}</section>`; return; }
  if (mustTab === 'bags') { $('#main').innerHTML = `<section class="mu-room">${mustBags(back, wallet)}${nav}</section>`; return; }
  if (mustTab === 'timed') { const y = $('.mu-room .mu-tlist')?.scrollTop || 0; $('#main').innerHTML = `<section class="mu-room">${mustTimed(back, wallet)}${nav}</section>`; const l = $('.mu-room .mu-tlist'); if (l) l.scrollTop = y; mustTimedStart(); return; }
  const chests = MustDo.track.map(([need], k) => { const got = v.got.includes(k), ready = !got && pts >= need;
    return `<button class="mu-chest ${got ? 'got' : ready ? 'ready' : ''}" style="left:${need / top * 100}%" onclick="mustClaim(${k})">${denPlain}${bagIcon(k < 2 ? 'chest1' : k < 4 ? 'chest2' : 'chest3')}<small>${ready && !got ? 'Open' : need}</small></button>`; }).join('');
  const cards = MustDo.list(S, lv).filter(r => !MustDo.shut(S, r)).map(r => `<div class="mu-card ${r.done ? 'done' : ''} ${r.lock ? 'lock' : ''}">
      ${muPic(r.id, r.mat)}
      <div class="mu-txt"><b>${esc(r.name)}</b><span>Times <i>${fmt(r.n)}/${fmt(r.times)}</i></span><span>Activity <i>${r.pts}/${r.act}</i></span></div>
      ${r.lock ? `<span class="mu-lock">Lv. ${r.lock}</span>` : r.done ? '<span class="mu-stamp">Completed</span>' : `<button class="mu-go" onclick="${r.go}">${denPlain}Go</button>`}</div>`).join('');
  $('#main').innerHTML = `<section class="mu-room">
    <div class="mu-banner"><img src="${artPath('mustdo-banner')}" alt="">${back}<div class="mu-wallet">${wallet}</div><h2>Day Plan</h2>
      <div class="mu-track"><span class="mu-act"><span class="mu-actin"><b>${pts}</b><small>Activeness</small></span></span><div class="mu-bar"><i style="width:${Math.min(100, pts / top * 100)}%"></i>${chests}</div></div></div>
    <div class="mu-list"><div class="mu-doors">${homeDoors()}</div>${cards}</div>${nav}</section>`;
  if (typeof unlockOfBtn === 'function' && !globalThis.WOW_NO_GATE) for (const b of [...(document.querySelectorAll?.('.mu-doors>button') || [])]) if (unlockOfBtn(b)) b.remove();
}
function mustClaim(k) {
  const t = MustDo.track[k], v = MustDo.state(S);
  if (v.got.includes(k)) return toast('Already claimed today');
  const g = MustDo.claim(S, k, level());
  if (!g) return mustChestPop(k);
  save(); showMustDo();
  resultShow({ win: true, title: 'Activeness ' + t[0], kicker: 'Day Plan', stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
}
function mustGains(g) { return (g.gold ? bagGain({ kind: 'gold', n: g.gold }) : '') + (g.prisms ? `<span class="bag-gain" style="--rarity:#a35ee8">${uiIcon('prism')}<b>+${g.prisms}</b><small>Prisms</small></span>` : '') + (g.pearls ? `<span class="bag-gain" style="--rarity:#5aa8e8">${typeof pearlIcon === 'function' ? pearlIcon() : ''}<b>+${fmt(g.pearls)}</b><small>Moon Pearls</small></span>` : '') + Object.entries(g.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('') + (g.dice && typeof thIcon === 'function' ? `<span class="bag-gain" style="--rarity:#2fb6b0">${thIcon('dice', 'bag-ico')}<b>+${g.dice}</b><small>Compass Dice</small></span>` : ''); }
function mustChestPop(k) { const t = MustDo.track[k]; popup(`<div class="md-pop"><h2>Activeness ${t[0]}</h2><p>Reach ${t[0]} Activeness today to open this chest. Resets at 00:00 UTC.</p><div class="bag-gains">${mustGains(t[1])}</div></div>`); }
// Auto Sweep page.
function mustSweep(back, wallet) {
  const lv = level(), o = MatDun.state(S).opt || {}, plan = MatDun.plan(S, lv, Date.now(), { buy: !!o.buy, double: !!o.dbl });
  const rushTh = typeof RankRush !== 'undefined' ? RankRush.theme() : null, rushMat = rushTh && rushTh.item, tix = WonderGear.bagCount(S, 'superTicket'), sup = MatDun.superPlan(S, lv);
  const ord = d => d.open[0];   // in the order in which they open
  const rows = MatDun.list.filter(d => lv >= d.open[0]).sort((a, b) => (b.mat === rushMat) - (a.mat === rushMat) || ord(a) - ord(b)).map(d => {
    const best = MatDun.best(S, d.id, lv), left = MatDun.left(S, d.id), v = MatDun.state(S), p = plan.rows.find(r => r.id === d.id), l = MatDun.lootOf(d.id, Math.max(0, best));
    const locked = lv < d.open[0], rush = rushMat === d.mat;
    return `<div class="mu-sw ${p ? 'ok' : ''} ${rush ? 'rush' : ''}"><div class="mu-swh"><b>${esc(d.name)}${best >= 0 ? ' · ' + MatDun.diffs[best] : locked ? '' : ' · ' + MatDun.diffs[d.open.filter(x => lv >= x).length - 1]}</b>${rush ? `<em class="mu-rushtag" onclick="rankRushOpen('rank','mustdo')">Cup today</em>` : ''}<span class="mu-swa">Attempts: <i class="${left > 0 ? '' : 'no'}">${Math.max(0, left)}/${MatDun.free}</i>${locked ? '' : `<button onclick="matBuyPop('${d.id}')">${denPlain}+</button>`}</span></div>
      <div class="mu-swb"><span class="mu-drops">${MatDun.drops(d.id, Math.max(0, best)).map(([id, n, c]) => `<button class="mu-dr" onclick="bagOpen('i:${id}')">${denPlain}${bagIcon(id)}${n ? `<b>${fmt(n)}</b>` : `<small>${Math.round(c * 100)}%</small>`}</button>`).join('')}</span>
      ${p ? `<span class="mu-ready">Ready<b>×${p.runs}</b>${p.doubles ? `<small>${p.doubles} × Sweep ×3</small>` : ''}</span>` : `<span class="mu-not">${locked ? 'Unlocks at Lv. ' + d.open[0] : best < 0 ? 'Sweep not available' : 'No attempts left'}</span>`}</div></div>`;
  }).join('');
  const box = (k, label, on) => `<button class="mu-check ${on ? 'on' : ''}" onclick="mustOpt('${k}')">${denPlain}<i>${on ? '✓' : ''}</i>${label}</button>`;
  return `<div class="mu-banner sw"><img src="${artPath('mustdo-banner')}" alt="">${back}<div class="mu-wallet">${wallet}</div><h2>Sweep</h2><div class="mu-super"><span>Grand Sweep Ticket: ${bagIcon('superTicket')}<b>${fmt(tix)}</b></span><button ${tix && sup.length ? '' : 'disabled'} onclick="mustSuperGo()">${denPlain}Use</button></div><p>${tix ? sup.length ? 'Use = free sweep ×' + MatDun.superMul + ' of ' + sup.length + ' dungeons, attempts stay' : 'Win three stars in a dungeon first' : 'One ticket a day from the last chest'}</p></div>
    <div class="mu-list">${rows || `<p class="ph-none">The first material dungeon opens at Lv. ${Math.min(...MatDun.list.map(d => d.open[0]))}.</p>`}</div>
    <div class="mu-swfoot"><div>${box('buy', 'Auto-purchase', o.buy)}${box('dbl', 'Sweep ×3', o.dbl)}</div>
      <div class="mu-cost">${plan.prisms ? `<span>${uiIcon('prism')}${fmt(plan.prisms)}</span>` : ''}${plan.pearls ? `<span>${typeof pearlIcon === 'function' ? pearlIcon() : ''}${fmt(plan.pearls)}</span>` : ''}${!plan.prisms && !plan.pearls ? '<span>Free</span>' : ''}
      <button class="mu-sweep" ${plan.runs ? '' : 'disabled'} onclick="mustSweepGo()">${denPlain}Auto Sweep${plan.runs ? ' ×' + plan.runs : ''}</button></div>
      <p>3 stars open the sweep. Auto-purchase: ${MatDun.buyPrice} prisms an attempt. Sweep ×3 costs ${fmt(MatDun.doublePrice)} Moon Pearls.</p></div>`;
}
function mustSuperGo() {
  const all = MatDun.superUse(S, level());
  if (!all.length) return toast('Win three stars in a dungeon first');
  save(); showMustDo(); matSweepShow(all, { prisms: 0, pearls: 0 });
}
function mustOpt(k) { const v = MatDun.state(S); v.opt = { ...(v.opt || {}), [k]: !(v.opt || {})[k] }; save(); showMustDo(); }
function mustSweepGo() {
  const o = MatDun.state(S).opt || {}, opt = { buy: !!o.buy, double: !!o.dbl }, cost = MatDun.plan(S, level(), Date.now(), opt), all = MatDun.autoSweep(S, level(), Date.now(), opt);
  if (!all.length) return toast('Nothing to sweep: clear a difficulty with 3 stars first');
  for (let k = 0; k < all.length; k++) if (typeof trailTick === 'function') trailTick('matdun');
  save(); showMustDo(); matSweepShow(all, cost);
}

// Missed Rewards page (tab "Missed"): one card per activity left undone on the last MustDo.keepDays days.
function mustIcons(g) {
  const pe = typeof pearlIcon === 'function' ? pearlIcon() : '', bits = [];
  if (g.gold) bits.push([uiIcon('gold'), g.gold]); if (g.prisms) bits.push([uiIcon('prism'), g.prisms]); if (g.pearls) bits.push([pe, g.pearls]);
  for (const [id, n] of Object.entries(g.items || {})) bits.push([bagIcon(id), n]);
  return bits.map(([i, n]) => `<span>${i}<b>${fmt(n)}</b></span>`).join('');
}
function mustRetrieve(back, wallet) {
  const rows = MustDo.misses(S, level()), pct = Math.round(MustDo.retrieveRate * 100);
  const cards = rows.map(r => `<div class="mu-card mu-rt">
      ${muPic(r.id, r.mat)}
      <div class="mu-txt"><b>${esc(r.name)}</b><span>Missed <i>${fmt(r.missed)}×</i><small>${r.days} day${r.days > 1 ? 's' : ''}</small></span><span class="mu-rw">${mustIcons(r.full)}</span></div>
      <div class="mu-rtb"><button class="mu-rg" onclick="mustRetrieveGo('${r.id}','gold')">${denPlain}${uiIcon('gold')}<b>${fmt(r.gold)}</b><small>${pct}%</small></button>
        <button class="mu-rp" onclick="mustRetrieveGo('${r.id}','prisms')">${denPlain}${uiIcon('prism')}<b>${fmt(r.prisms)}</b><small>100%</small></button></div></div>`).join('');
  const empty = `<div class="mu-empty"><b>Nothing to bring back</b><span>What you miss today comes here tomorrow.</span></div>`;
  const g = MustDo.retrieveCost(S, 'gold', level()), p = MustDo.retrieveCost(S, 'prisms', level());
  return `<div class="mu-banner sw"><img src="${artPath('mustdo-banner')}" alt="">${back}<div class="mu-wallet">${wallet}</div><h2>Missed Rewards</h2></div>
    <div class="mu-list">${rows.length ? cards : empty}</div>
    ${rows.length ? `<div class="mu-swfoot mu-rtfoot"><div><span class="mu-rtall">Retrieve all</span>
      <button class="mu-rg" onclick="mustRetrieveAll('gold')">${denPlain}${uiIcon('gold')}<b>${fmt(g)}</b><small>${pct}%</small></button>
      <button class="mu-rp" onclick="mustRetrieveAll('prisms')">${denPlain}${uiIcon('prism')}<b>${fmt(p)}</b><small>100%</small></button></div>
      <p>Gold brings back ${pct}% of the rewards, prisms all of them. Each activity can be retrieved once.</p></div>` : ''}`;
}
function mustRetrieveGo(id, how) {
  const row = MustDo.misses(S, level()).find(r => r.id === id); if (!row) return;
  const g = MustDo.retrieve(S, id, how, level());
  if (!g) return toast(how === 'gold' ? 'Not enough gold' : 'Not enough prisms');
  save(); showMustDo();
  resultShow({ win: true, title: 'Retrieved!', kicker: row.name + ' · ' + (how === 'gold' ? Math.round(MustDo.retrieveRate * 100) + '%' : '100%'), stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
}
function mustRetrieveAll(how) {
  const g = MustDo.retrieveAll(S, how, level());
  if (!g) return toast(how === 'gold' ? 'Not enough gold for all of them' : 'Not enough prisms for all of them');
  save(); showMustDo();
  resultShow({ win: true, title: 'All retrieved!', kicker: 'Missed Rewards · ' + (how === 'gold' ? Math.round(MustDo.retrieveRate * 100) + '%' : '100%'), stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
}
// Weekly Lucky Bags page (tab "Lucky Bags").
function mustBags(back, wallet) {
  const lv = level(), w = MustDo.wk(S), pts = MustDo.weekPoints(S, lv), top = MustDo.bags[MustDo.bags.length - 1].need, left = MustDo.weekLeft(Date.now());
  const d = Math.floor(left / 864e5), h = Math.floor(left % 864e5 / 36e5);
  const cards = MustDo.bags.map((b, k) => { const got = w.got.includes(k), ready = !got && pts >= b.need;
    return `<button class="mu-bag r${b.art} ${got ? 'got' : ready ? 'ready' : ''}" onclick="mustBagTap(${k})">${denPlain}<span class="mu-bagpic"><img src="${artPath('mustdo-bag-' + b.art)}" alt=""></span>
      <b>${esc(b.name)}</b><span class="mu-bagst">${got ? 'Opened ✓' : ready ? 'Open!' : `${fmt(Math.min(pts, b.need))}/${fmt(b.need)}`}</span></button>`; }).join('');
  return `<div class="mu-banner sw"><img src="${artPath('mustdo-banner')}" alt="">${back}<div class="mu-wallet">${wallet}</div><h2>Lucky Bags</h2><p>${d}d ${h}h left</p></div>
    <div class="mu-wkbar"><span class="mu-act"><b>${fmt(pts)}</b><small>Week</small></span><div class="mu-wkline"><div class="mu-bar"><i style="width:${Math.min(100, pts / top * 100)}%"></i>${MustDo.bags.map(b => `<em style="left:${b.need / top * 100}%" class="${pts >= b.need ? 'on' : ''}"></em>`).join('')}</div><small>From Monday to Sunday</small></div></div>
    <div class="mu-bags">${cards}</div>`;
}
function mustBagTap(k) {
  const b = MustDo.bags[k], lv = level(), w = MustDo.wk(S);
  if (!w.got.includes(k) && MustDo.weekPoints(S, lv) >= b.need) {
    const g = MustDo.bagOpen(S, k, lv); if (!g) return;
    save(); showMustDo();
    return resultShow({ win: true, title: b.name, kicker: g.rare ? 'Lucky prize!' : 'Weekly Lucky Bag', stars: null, body: `<div class="mu-lbres"><img src="${artPath('mustdo-bag-' + b.art)}" alt=""></div><div class="bag-gains">${mustGains(g)}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
  }
  const total = b.pick.reduce((a, p) => a + p[0], 0);
  popup(`<div class="md-pop mu-lbpop"><h2>${esc(b.name)}</h2><img src="${artPath('mustdo-bag-' + b.art)}" alt=""><p>${w.got.includes(k) ? 'Opened this week. A new bag waits next Monday.' : `Reach <b>${fmt(b.need)}</b> Activeness this week to open it.`}</p>
    <h3>Always</h3><div class="bag-gains">${mustGains({ gold: b.gold })}</div><h3>One lucky prize</h3><div class="mu-odds">${b.pick.map(([n, g]) => `<span class="mu-odd">${mustGains(g)}<em>${Math.round(n / total * 100)}%</em></span>`).join('')}</div></div>`);
}
// Time Limited page (tab "Time Limited"): today's bonus windows with live countdowns; a 1 s timer patches only the
// status texts (`data-tl`) and redraws the room (scroll kept) only when a window changes state.
let mustTimer = null;
function mustClock(ms) { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`; }
function mustHm(t, utc) { const d = new Date(t); return utc ? d.toISOString().slice(11, 16) : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); }
function mustTimedText(st) {
  if (st.st === 'live') return { cls: 'live' + (st.joined ? ' joined' : ''), text: (st.joined ? 'Joined ✓ · ' : 'Live now · ') + mustClock(st.left) + ' left' };
  if (st.st === 'soon') return { cls: 'soon', text: 'Starts in ' + mustClock(st.left) };
  return { cls: 'ended' + (st.joined ? ' joined' : ''), text: st.joined ? 'Joined ✓ · ended' : 'Ended today' };
}
function mustTimed(back, wallet) {
  const now = Date.now(), t = MustDo.tl(S, now), n = t.joined.length, local = new Date(now).getTimezoneOffset() !== 0;
  const steps = MustDo.timedTrack.map(([need], k) => { const got = t.got.includes(k), ready = !got && n >= need;
    return `<button class="mu-tlstep ${got ? 'got' : ready ? 'ready' : ''}" onclick="mustTimedClaim(${k})">${denPlain}${bagIcon(k < 2 ? 'chest1' : k < 3 ? 'chest2' : 'chest3')}<small>${got ? 'Claimed ✓' : ready ? 'Claim!' : `Join ${need}`}</small></button>`; }).join('');
  const order = { live: 0, soon: 1, ended: 2 };   // live first, then today's later ones, then those already over
  const cards = MustDo.timed.filter(w => !MustDo.shut(S, w)).map(w => [w, MustDo.timedStatus(S, w, now)]).sort((a, b) => order[a[1].st] - order[b[1].st]).map(([w, st]) => {
    const sp = MustDo.timedSpan(w, now), tx = mustTimedText(st);
    const right = st.st === 'ended' ? `<span class="mu-tlnext">Tomorrow</span>` : `<button class="mu-go" onclick="${w.go}">${denPlain}Go</button>`;
    return `<div class="mu-card mu-tl ${tx.cls}" data-tlc="${w.id}">${muPic(w.id)}
      <div class="mu-txt"><b>${esc(w.name)}</b><span class="mu-tlh">${mustHm(sp.start, true)}–${mustHm(sp.end, true)} UTC${local ? `<small>${mustHm(sp.start)}–${mustHm(sp.end)} your time</small>` : ''}</span>
        <span class="mu-tlb">${esc(w.bonus)}</span><span class="mu-tlst" data-tl="${w.id}" data-st="${st.st}${st.joined ? 'j' : ''}">${tx.text}</span></div>${right}</div>`;
  }).join('');
  return `<div class="mu-banner sw"><img src="${artPath('mustdo-banner')}" alt="">${back}<div class="mu-wallet">${wallet}</div><h2>Time Limited</h2></div>
    <div class="mu-tltrack"><span class="mu-act"><span class="mu-actin"><b>${n}/${MustDo.timed.length}</b><small>Joined</small></span></span><div class="mu-tlsteps">${steps}</div></div>
    <div class="mu-list mu-tlist">${cards}<p class="mu-tlnote">New windows at 00:00 UTC.</p></div>`;
}
function mustTimedTick() {
  if (typeof screen === 'undefined' || screen !== 'mustdo' || mustTab !== 'timed' || !$('.mu-tlist')) return mustTimedStop();
  if (document.hidden) return;
  const now = Date.now(); let changed = false;
  for (const el of document.querySelectorAll('.mu-tlst[data-tl]')) {
    const w = MustDo.timedById(el.dataset.tl); if (!w) continue;
    const st = MustDo.timedStatus(S, w, now);
    if (el.dataset.st !== st.st + (st.joined ? 'j' : '')) { changed = true; break; }
    const tx = mustTimedText(st).text; if (el.textContent !== tx) el.textContent = tx;
  }
  if (changed) showMustDo();
}
function mustTimedStart() { if (!mustTimer) mustTimer = setInterval(mustTimedTick, 1000); }
function mustTimedStop() { if (mustTimer) { clearInterval(mustTimer); mustTimer = null; } }
function mustTimedClaim(k) {
  const tr = MustDo.timedTrack[k], t = MustDo.tl(S); if (!tr) return;
  if (t.got.includes(k)) return toast('Already claimed today');
  const g = MustDo.timedClaim(S, k);
  if (!g) return popup(`<div class="md-pop"><h2>Join ${tr[0]} window${tr[0] > 1 ? 's' : ''}</h2><p>Do a Time Limited activity while its window is live. Join ${tr[0]} window${tr[0] > 1 ? 's' : ''} today to claim this. Resets at 00:00 UTC.</p><div class="bag-gains">${mustGains(tr[1])}</div></div>`);
  save(); showMustDo();
  resultShow({ win: true, title: 'Time Limited', kicker: tr[0] + ' window' + (tr[0] > 1 ? 's' : '') + ' joined', stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
}
