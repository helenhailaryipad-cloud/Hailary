'use strict';
// Guild life (2026-12-26, user: guild banquets with cooked dishes, guild achievements; "the guild must give a unique experience, not only a few stats").
// - Guild Feast: one table a UTC day. AI guildmates (labelled) bring their dishes through the day, she brings up to `mine` of anything cooked or baked in the
//   Sky Garden (contribution and guild coins by its worth). `steps` dishes on the table raise the damage of the WHOLE guild on the Guild Beast; everybody may
//   sit down once a day (`eat`), with or without a dish of her own.
// - Guild Deeds: what the guild did together since she joined (her own deeds + the AI members' share by day), four steps each; every step reached pays guild
//   coins, fund and a chest to everybody and lights a star of the guild. Nothing by place, nothing is lost on a missed day.
// Optional saves `S.gfeast {d, id, m[], e}` and `S.gdeeds {id, at, c{}, got{}}`. Rules first, UI below GUILDLIFE_UI. Placeholders.
const GuildLife = {
  mine: 3, steps: [[3, 10], [6, 20], [9, 30]], hours: [3, 20], more: .4,   // dishes -> Beast damage %; AI dishes arrive between these UTC hours, some bring two
  shops: ['bakery', 'dairy', 'kitchen', 'cook'],
  eatGift: [{ gold: 1000, items: { exp1: 1 } }, { gold: 2000, items: { exp1: 2 } }, { gold: 3500, items: { exp1: 3 } }, { gold: 5000, items: { exp2: 1, chest1: 1 } }],   // by steps reached
  // [key, name, what, AI per head a day, steps per head]
  deeds: [['dungeon', 'Guardians beaten', 'dungeons', 8, [40, 150, 500, 1500]], ['guildhit', 'Strikes on the Beast', 'Guild Beast', 2.4, [12, 50, 180, 550]], ['dish', 'Dishes on the table', 'Guild Feast', 1.2, [5, 25, 90, 270]],
    ['gather', 'Evenings together', 'Gathering', .8, [4, 16, 55, 170]], ['allyhelp', 'Friends helped', 'Ally Help', 3, [15, 60, 220, 650]], ['quiz', 'Quiz answers', 'Sky Quiz', 3.5, [18, 70, 250, 750]]],
  give: [{ coins: 80, fund: 500, items: { chest1: 1 } }, { coins: 160, fund: 1000, items: { chest2: 1 } }, { coins: 320, fund: 2000, items: { gembox: 1 } }, { coins: 640, fund: 4000, items: { chest3: 1 } }],
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  frac(str) { return this.hash(str) / 4294967296; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  foods() { return typeof Garden === 'undefined' ? [] : this.shops.flatMap(id => Garden.shop(id).recipes.map(r => r.out)); },
  feast(s, now = Date.now()) {
    const d = this.day(now), id = s.guild?.id; if (!id) return null;
    const v = s.gfeast && s.gfeast.d === d && s.gfeast.id === id ? s.gfeast : { d, id, m: [], e: 0 }; return v;
  },
  // dishes of the AI members that have arrived by `now`: [{who, id, at}]
  aiDishes(s, now = Date.now()) {
    const g = s.guild, d = this.day(now), all = typeof Garden === 'undefined' ? [] : Garden.dishes().map(x => x.out); if (!g || !all.length) return [];
    const out = [], [a, b] = this.hours;
    for (const who of g.members || []) for (let k = 0; k < (this.frac('gl2' + g.id + who + d) < this.more ? 2 : 1); k++) {
      const h = 'glf' + g.id + who + d + '#' + k, at = d * 864e5 + (a + (b - a) * this.frac(h)) * 36e5; if (at <= now) out.push({ who, id: all[this.hash(h + 'x') % (all.length - 1)], at });
    }
    return out.sort((x, y) => x.at - y.at);
  },
  table(s, now = Date.now()) { const v = this.feast(s, now); return v ? [...this.aiDishes(s, now), ...v.m.map(id => ({ who: 'me', id }))] : []; },
  step(s, now = Date.now()) { const n = this.table(s, now).length; return this.steps.filter(x => n >= x[0]).length; },
  mul(s, now = Date.now()) { const k = s.guild ? this.step(s, now) : 0; return 1 + (k ? this.steps[k - 1][1] : 0) / 100; },
  worth(id) { const p = Garden.goods[id]?.sell || 0; return { contrib: 20 + Math.round(p / 10), coins: 8 + Math.round(p / 25) }; },
  bringWhy(s, id, now = Date.now()) {
    const v = this.feast(s, now); if (!v) return 'Join a guild first.'; if (!this.foods().includes(id)) return 'Only food goes on the table.';
    if (v.m.length >= this.mine) return `You brought ${this.mine} dishes today. The table is set again at 00:00 UTC.`; return Garden.have(s, id) > 0 ? '' : 'None in your barn: cook one in the Sky Garden.';
  },
  bring(s, id, now = Date.now()) {
    if (this.bringWhy(s, id, now)) return null; const v = this.feast(s, now), w = this.worth(id); Garden.take(s, id, 1); v.m = [...v.m, id]; s.gfeast = v;
    s.guild.contrib = (s.guild.contrib || 0) + w.contrib; s.guild.coins = (s.guild.coins || 0) + w.coins; return w;
  },
  canEat(s, now = Date.now()) { const v = this.feast(s, now); return !!v && !v.e && this.table(s, now).length > 0; },
  eat(s, now = Date.now()) { if (!this.canEat(s, now)) return null; const v = this.feast(s, now), g = this.eatGift[this.step(s, now)]; v.e = 1; s.gfeast = v; s.gold = (s.gold || 0) + g.gold; for (const [id, n] of Object.entries(g.items)) globalThis.WonderGear?.bagAdd?.(s, id, n); return g; },
  // ---- deeds ----
  book(s, now = Date.now()) { const id = s.guild?.id; if (!id) return null; if (!s.gdeeds || s.gdeeds.id !== id) s.gdeeds = { id, at: now, c: {}, got: {} }; return s.gdeeds; },
  tick(s, key, n = 1, now = Date.now()) { if (!s.guild || !(n > 0) || !this.deeds.some(d => d[0] === key)) return; const v = this.book(s, now); v.c[key] = Math.min(1e7, (v.c[key] || 0) + Math.floor(n)); },
  deedList(s, now = Date.now()) {
    const v = s.gdeeds && s.gdeeds.id === s.guild?.id ? s.gdeeds : { at: now, c: {}, got: {} }, ai = s.guild?.members?.length || 0, heads = ai + 1, days = Math.max(0, now - v.at) / 864e5;
    return this.deeds.map(([key, name, where, per, steps]) => { const mine = v.c[key] || 0, sum = mine + Math.floor(ai * per * days), got = v.got[key] || 0, goal = steps[got] ? steps[got] * heads : 0; return { key, name, where, mine, sum, got, goal, ready: !!goal && sum >= goal && mine > 0 }; });
  },
  stars(s) { return Object.values(s.gdeeds?.id === s.guild?.id && s.gdeeds?.got || {}).reduce((a, b) => a + b, 0); },
  starMax() { return this.deeds.length * this.give.length; },
  claimDeed(s, key, now = Date.now()) {
    const d = this.deedList(s, now).find(x => x.key === key); if (!d || !d.ready) return null; const v = this.book(s, now), g = this.give[d.got];
    v.got[key] = d.got + 1; s.guild.coins = (s.guild.coins || 0) + g.coins; s.guild.fund = (s.guild.fund || 0) + g.fund; for (const [id, n] of Object.entries(g.items)) globalThis.WonderGear?.bagAdd?.(s, id, n); return g;
  },
  deedDue(s, now = Date.now()) { return !!s.guild && this.deedList(s, now).some(d => d.ready); },
  feastDue(s, now = Date.now()) { return !!s.guild && (this.canEat(s, now) || (this.feast(s, now).m.length < this.mine && this.foods().some(id => Garden.have(s, id) > 0))); },
  due(s, now = Date.now()) { return this.feastDue(s, now) || this.deedDue(s, now); },
  valid(f, d) {
    const int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max, obj = o => !!o && typeof o === 'object' && !Array.isArray(o), str = x => typeof x === 'string' && x.length <= 24, foods = typeof Garden === 'undefined' ? null : this.foods();
    return (f === undefined || obj(f) && int(f.d, 1e6) && str(f.id) && Array.isArray(f.m) && f.m.length <= this.mine && f.m.every(x => foods ? foods.includes(x) : str(x)) && int(f.e, 1))
      && (d === undefined || obj(d) && str(d.id) && int(d.at, 1e15) && obj(d.c) && Object.entries(d.c).every(([k, n]) => this.deeds.some(x => x[0] === k) && int(n, 1e7)) && obj(d.got) && Object.entries(d.got).every(([k, n]) => this.deeds.some(x => x[0] === k) && int(n, this.give.length)));
  }
};
if (typeof globalThis !== 'undefined') globalThis.GuildLife = GuildLife;

// Hunter's Pick (same day, user: guaranteed, growing progress in dungeons): every guardian beaten (fight or sweep) fills it, at `need` she CHOOSES one of the
// rare things herself. Never resets by a day. Optional `S.hpick` = guardians counted (at most `need` x `keep`).
const HunterPick = {
  need: 20, keep: 5, list: ['petegg', 'rebirthStone', 'mythPlume', 'divineSpark', 'setMoon', 'relicChest', 'chest3'],
  n(s) { return Number.isSafeInteger(s.hpick) ? s.hpick : 0; },
  add(s) { s.hpick = Math.min(this.need * this.keep, this.n(s) + 1); },
  ready(s) { return Math.floor(this.n(s) / this.need); },
  open(s) { const G = globalThis.WonderGear, U = globalThis.Unlocks; return this.list.filter(id => { const g = G?.rareGate?.(id); return !g || !U || globalThis.WOW_NO_GATE || U.open(s, g); }); },
  take(s, id) { if (!this.ready(s) || !this.open(s).includes(id)) return false; s.hpick = this.n(s) - this.need; globalThis.WonderGear.bagAdd(s, id, 1); return true; },
  valid(v) { return v === undefined || Number.isSafeInteger(v) && v >= 0 && v <= this.need * this.keep; }
};
if (typeof globalThis !== 'undefined') globalThis.HunterPick = HunterPick;

// GUILDLIFE_UI -----------------------------------------------------------------------------------------------------
function glfButtons() {
  if (!S.guild) return ''; const n = GuildLife.table(S).length, st = GuildLife.stars(S);
  return `<button class="ah-gbtn" onclick="guildFeastPop()">${denPlain}<img class="ah-badge" src="${artPath('garden-d-feast')}" alt=""><b>Guild Feast</b><small>${n} dish${n === 1 ? '' : 'es'} today</small></button><button class="ah-gbtn" onclick="guildDeedsPop()">${denPlain}<img class="ah-badge" src="${artPath('hud-rank')}" alt=""><b>Guild Deeds</b><small>★ ${st} / ${GuildLife.starMax()}</small></button>`;
}
function guildFeastPop() {
  const G = GuildLife, v = G.feast(S); if (!v) return; const t = G.table(S), k = G.step(S), top = G.steps[G.steps.length - 1][0], full = v.m.length >= G.mine;
  const have = [...new Set(G.foods())].filter(id => Garden.have(S, id) > 0).sort((a, b) => Garden.goods[b].sell - Garden.goods[a].sell);
  const dish = x => `<span class="glf-dish ${x.who === 'me' ? 'me' : ''}"><img src="${gdGood(x.id)}" alt="${esc(Garden.goods[x.id].name)}"><small>${x.who === 'me' ? 'You' : esc(folk(x.who)?.name || '') + ' <i>AI</i>'}</small></span>`;
  popup(`<div class="glf-pop"><h2>Guild Feast</h2><p>Every dish makes the whole guild stronger against the Guild Beast.</p>
    <div class="glf-table">${t.length ? t.map(dish).join('') : '<p>The table is being laid. The first dishes come in the morning.</p>'}</div>
    <div class="glf-steps"><i style="width:${Math.min(100, t.length / top * 100)}%"></i>${G.steps.map(([n, p], i) => `<b class="${i < k ? 'on' : ''}" style="left:${n / top * 100}%">+${p}%</b>`).join('')}</div>
    <p class="glf-now">${t.length} dish${t.length === 1 ? '' : 'es'} · Beast damage <b>+${k ? G.steps[k - 1][1] : 0}%</b></p>
    <div class="den-actions"><button class="den-gold" ${G.canEat(S) ? '' : 'disabled'} onclick="guildFeastEat()">${denPlain}${v.e ? 'You ate today' : 'Sit down and eat'}</button></div>
    <h3>Bring a dish <small>${v.m.length} / ${G.mine} today</small></h3>
    ${full ? '<p>Thank you! The table is laid again at 00:00 UTC.</p>' : have.length ? `<div class="glf-have">${have.map(id => { const w = G.worth(id); return `<button onclick="guildFeastBring('${id}')">${denPlain}<img src="${gdGood(id)}" alt=""><b>${esc(Garden.goods[id].name)} <small>×${Garden.have(S, id)}</small></b><em>+${w.contrib} contribution · +${w.coins} coins</em></button>`; }).join('')}</div>` : `<p>Nothing cooked in your barn yet.</p><div class="den-actions"><button class="den-gold" onclick="$('#modal').close();gardenTab='cook';go('garden')">${denPlain}Cook in the Sky Garden</button></div>`}</div>`);
}
function guildFeastBring(id) { const why = GuildLife.bringWhy(S, id); if (why) return toast(why); GuildLife.bring(S, id); if (typeof trailTick === 'function') trailTick('dish'); save(); glfRefresh(); guildFeastPop(); }
function guildFeastEat() {
  const g = GuildLife.eat(S); if (!g) return; save(); glfRefresh(); $('#modal').close(); bagArtVars?.();
  resultShow({ win: true, title: 'Delicious!', kicker: 'Guild Feast', stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] });
}
function glfRefresh() { if (screen === 'cityGuild') cityGuild(); }
function guildDeedsPop() {
  const G = GuildLife, l = G.deedList(S), GO = { dungeon: "go('dungeons')", guildhit: "guildGo('Beast')", dish: 'guildFeastPop()', gather: 'gatherOpen()', allyhelp: "allyHelpOpen('board','cityGuild')", quiz: "quizOpen('cityGuild')" };
  popup(`<div class="glf-pop"><h2>Guild Deeds</h2><p>What you all did together. Every star pays everyone.</p><p class="glf-now">★ <b>${G.stars(S)} / ${G.starMax()}</b></p>
    ${l.map(d => { const full = !d.goal, g = G.give[Math.min(d.got, G.give.length - 1)]; return `<div class="glf-deed"><b>${d.name}</b><span class="glf-st">${G.give.map((x, i) => `<i class="${i < d.got ? 'on' : ''}">★</i>`).join('')}</span>
      <div class="glf-bar"><i style="width:${full ? 100 : Math.min(100, d.sum / d.goal * 100)}%"></i><em>${full ? fmt(d.sum) : fmt(d.sum) + ' / ' + fmt(d.goal)}</em></div><small>You: ${fmt(d.mine)}${full ? '' : ` · ${g.coins} guild coins + ${WonderGear.bagItemById[Object.keys(g.items)[0]].name}`}</small>
      ${full ? '<u>All done</u>' : d.ready ? `<button class="den-gold" onclick="guildDeedClaim('${d.key}')">${denPlain}Claim</button>` : `<button class="glf-go" onclick="$('#modal').close();${GO[d.key]}">${denPlain}Go</button>`}</div>`; }).join('')}</div>`);
}
function guildDeedClaim(key) { const g = GuildLife.claimDeed(S, key); if (!g) return; save(); glfRefresh(); guildDeedsPop(); toast(`+${g.coins} guild coins · ` + Object.entries(g.items).map(([id, n]) => WonderGear.bagItemById[id].name + ' ×' + n).join(', ')); }
// Hunter's Pick: the pill in Guardian Hunt and its choice card
function hunterPickPill() { const H = HunterPick, r = H.ready(S), n = H.n(S) - r * H.need; return `<button class="hpk-pill" onclick="hunterPickPop()">${denPlain}<span><i class="w">Hunter's </i>Pick</span> <b>${r ? 'Ready!' : n + ' / ' + H.need}</b></button>`; }
function hunterPickPop() {
  const H = HunterPick, r = H.ready(S), n = Math.min(H.need, H.n(S)); bagArtVars();
  popup(`<div class="glf-pop"><h2>Hunter's Pick</h2><p>Every ${H.need} guardians you choose a rare find yourself. Sweeps count too.</p><div class="glf-bar"><i style="width:${n / H.need * 100}%"></i><em>${n} / ${H.need}</em></div>${r > 1 ? `<p class="glf-now"><b>${r}</b> picks ready</p>` : ''}
    <div class="hpk-list">${H.open(S).map(id => { const i = WonderGear.bagItemById[id]; return `<button style="--rarity:${bagHue(i.rarity)}" ${r ? '' : 'disabled'} onclick="hunterPickGo('${id}')">${denPlain}${bagIcon(id)}<b>${esc(i.name)}</b></button>`; }).join('')}</div><p>The count never expires.</p></div>`);
}
function hunterPickGo(id) { if (!HunterPick.take(S, id)) return; save(); $('#modal').close(); if (screen === 'dungeons') dungeonLobby(); bagArtVars(); resultShow({ win: true, title: 'Your choice!', kicker: "Hunter's Pick", stars: null, body: `<div class="bag-gains">${bagGain({ kind: 'item', id, n: 1 })}</div>`, buttons: [['Collect', 'gold', '']] }); }
