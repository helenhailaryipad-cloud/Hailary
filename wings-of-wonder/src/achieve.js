'use strict';
// Achievements (2026-12-10, user photos of the reference's Achievements tab on the Character page: "tiny rewards you
// collect over and over, they give only a small bonus"). Lifetime goals in stages: each row shows its current stage
// ("Defeat guardians ×100 (73/100)"), a small reward (Moon Pearls / prisms) and Go or Claim; every claim is one
// achievement point toward the Phase Goal, whose chest pays a little more. Tabs Activity / Growth / Companion / Gear.
// Activity counters come from trailTick (lifetime totals); the rest is read from the save. Optional save field
// S.ach {c{key:n}, st{id:stage}, pts, ph} (Achieve.valid). All numbers are placeholders.
const Achieve = {
  phaseNeed: 20,
  steps: [1, 3, 6, 10, 20, 35, 50, 80, 120, 200, 300, 500, 800, 1200, 2000],
  tabs: [['act', 'Achievement Points'], ['grow', 'Growth'], ['comp', 'Companion'], ['gear', 'Gear']],
  phaseGive: [['pearls', 1000], ['ascendShard', 1], ['chest3', 1]],
  list: [
    // Activity: lifetime counts of trailTick keys
    { id: 'dungeon', tab: 'act', key: 'dungeon', name: 'Guardian Hunter', line: 'Defeat dungeon guardians', base: 10, give: ['pearls', 100], go: "go('dungeons')" },
    { id: 'expdun', tab: 'act', key: 'expdun', name: 'EXP Forest', line: 'Complete EXP Forest', base: 5, give: ['pearls', 100], go: "go('expLobby')" },
    { id: 'realm', tab: 'act', key: 'realm', name: 'Realm Raider', line: 'Run Resource Realms', base: 5, give: ['pearls', 100], go: "go('realms')" },
    { id: 'matdun', tab: 'act', key: 'matdun', name: 'Material Dungeons', line: 'Raid Material Dungeons', base: 5, give: ['pearls', 100], go: "go('cityGameplay')" },
    { id: 'arena', tab: 'act', key: 'arena', name: 'Sky Arena', line: 'Fight in the Sky Arena', base: 5, give: ['pearls', 100], go: "go('cityGameplay');playSection=3;cityGameplay()" },
    { id: 'contest', tab: 'act', key: 'contest', name: 'Sky Contest', line: 'Fight in the Sky Contest', base: 3, give: ['pearls', 100], go: "go('cityContest')" },
    { id: 'carnage', tab: 'act', key: 'carnage', name: 'Cloud War', line: 'Spend Carnage Points', base: 300, give: ['pearls', 100], go: "go('cloudWar')" },
    { id: 'cloudhunt', tab: 'act', key: 'cloudhunt', name: 'Cloud Hunt', line: 'Hunt sky beasts', base: 3, give: ['pearls', 100], go: "go('cloudWar')" },
    { id: 'summon', tab: 'act', key: 'summon', name: 'Pet Summoner', line: 'Summon pets', base: 10, give: ['pearls', 100], go: "go('citySummon')" },
    { id: 'pull', tab: 'act', key: 'pull', name: 'Star Rites', line: 'Pull in the Star Rites', base: 10, give: ['pearls', 100], go: "go('rites')" },
    { id: 'wheel', tab: 'act', key: 'wheel', name: 'Boss Roulette', line: 'Spin the Boss Roulette', base: 3, give: ['pearls', 100], go: "typeof openBossWheel==='function'&&openBossWheel()" },
    { id: 'fish', tab: 'act', key: 'fish', name: 'Angler', line: 'Cast at Moonwater Lake', base: 10, give: ['pearls', 100], go: "go('fishing')" },
    { id: 'harvest', tab: 'act', key: 'harvest', name: 'Sky Gardener', line: 'Harvest in the Sky Garden', base: 10, give: ['pearls', 100], go: "go('garden')" },
    { id: 'arcade', tab: 'act', key: 'arcade', name: 'Mini Games', line: 'Play the featured mini game', base: 3, give: ['pearls', 100], go: "go('games')" },
    { id: 'allyhelp', tab: 'act', key: 'allyhelp', name: 'Helping Hand', line: 'Help allies in dungeons', base: 3, give: ['pearls', 100], go: "go('allyHelp')" },
    { id: 'guildhit', tab: 'act', key: 'guildhit', name: 'Guild Beast', line: 'Attack the Guild Beast', base: 3, give: ['pearls', 100], go: "go('cityGuild')" },
    // Growth: read from the save
    { id: 'level', tab: 'grow', get: 'level', name: 'Adventurer', line: 'Reach hero level', goals: [10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 500, 650, 800, 1000, 1200, 1500], give: ['pearls', 100], go: "go('dungeons')" },
    { id: 'power', tab: 'grow', get: 'power', name: 'Rising Power', line: 'Reach power', goals: [2e5, 5e5, 1e6, 2e6, 5e6, 1e7, 2e7, 5e7, 1e8, 2e8, 5e8, 1e9, 2e9, 5e9, 1e10], give: ['pearls', 100], go: "go('character')" },
    { id: 'rank', tab: 'grow', get: 'rank', name: 'Rank Advance', line: 'Reach rank', goals: Array.from({ length: 28 }, (_, i) => i + 1), give: ['pearls', 100], go: "go('advance')" },
    { id: 'titles', tab: 'grow', get: 'titles', name: 'Titled', line: 'Activate titles', goals: [1, 2, 3, 5, 8, 12, 16, 20], give: ['pearls', 100], go: "typeof openTitles==='function'&&openTitles('character')" },
    { id: 'garden', tab: 'grow', get: 'garden', name: 'Green Thumb', line: 'Total Sky Garden harvests', goals: [10, 30, 60, 100, 200, 400, 700, 1000, 2000, 5000], give: ['pearls', 100], go: "go('garden')" },
    // Companion
    { id: 'pets', tab: 'comp', get: 'pets', name: 'Pet Collector', line: 'Own pets', goals: [2, 3, 5, 8, 12, 16, 20, 25, 30, 35, 40, 45, 50, 54], give: ['pearls', 100], go: "go('cityPet')" },
    { id: 'petlv', tab: 'comp', get: 'petlv', name: 'Pet Trainer', line: 'Total level of deployed pets', goals: [15, 30, 45, 60, 90, 120, 180, 240, 300, 360], give: ['pearls', 100], go: "go('cityPet')" },
    { id: 'complv', tab: 'comp', get: 'complv', name: 'Companions', line: 'Total companion levels', goals: [10, 20, 40, 60, 100, 150, 250, 400, 600, 900, 1200, 1800], give: ['pearls', 100], go: "go('cityCompanion')" },
    { id: 'wings', tab: 'comp', get: 'wings', name: 'Winged', line: 'Own wings', goals: [1, 2, 3, 5, 8, 12, 16, 20, 25, 30], give: ['pearls', 100], go: "go('fashion')" },
    { id: 'mounts', tab: 'comp', get: 'mounts', name: 'Rider', line: 'Own mounts', goals: [2, 3, 5, 8, 12, 16, 20, 25], give: ['pearls', 100], go: "go('cityCompanion')" },
    // Gear
    { id: 'enh', tab: 'gear', get: 'enh', name: 'Enhancer', line: 'Total enhance level of worn gear', goals: [10, 20, 40, 60, 80, 100, 130, 160, 200], give: ['pearls', 100], go: "go('cityBag')" },
    { id: 'gems', tab: 'gear', get: 'gems', name: 'Gem Setter', line: 'Total gem levels in worn gear', goals: [4, 8, 16, 30, 50, 80, 120, 160, 200, 240], give: ['pearls', 100], go: "typeof gemsOpen==='function'?gemsOpen():go('cityForge')" },
    { id: 'awaken', tab: 'gear', get: 'awaken', name: 'Awakened', line: 'Total Awaken levels', goals: [5, 10, 20, 40, 60, 90, 120, 160, 200], give: ['pearls', 100], go: "typeof forgeGo==='function'&&forgeGo('Awaken','Awaken')" },
    { id: 'tier', tab: 'gear', get: 'tier', name: 'Gear Tier', line: 'Wear gear of tier', goals: Array.from({ length: 31 }, (_, i) => i + 1), give: ['pearls', 100], go: "go('cityCraft')" }
  ],
  byId(id) { return Achieve.list.find(a => a.id === id); },
  goals(a) { return a.goals || Achieve.steps.map(k => a.base * k); },
  state(s) {
    const v = (s.ach ??= { c: {}, st: {}, pts: 0, ph: 0 }); v.c ??= {}; v.st ??= {}; v.pts ??= 0; v.ph ??= 0;
    if (!v.seed) { v.seed = 1; if (!v.c.dungeon && s.dungeonWins > 0) v.c.dungeon = s.dungeonWins; }
    return v;
  },
  tick(s, key, n = 1) { if (!s || !(n > 0) || !Achieve.list.some(a => a.key === key)) return; const v = Achieve.state(s); v.c[key] = Math.min(1e12, (v.c[key] || 0) + n); },
  sum(o) { return Object.values(o || {}).reduce((t, n) => t + (Number(n) || 0), 0); },
  value(s, a) {
    if (a.key) return Achieve.state(s).c[a.key] || 0;
    const G = globalThis.WonderGear;
    try {
      switch (a.get) {
        case 'level': return globalThis.WonderProgress?.level(s.xp || 0) || 1;
        case 'power': return G?.stats ? Math.round(G.stats(s).power || 0) : 0;
        case 'rank': return s.advance?.r || 0;
        case 'titles': return s.titles?.on?.length || 0;
        case 'garden': return s.garden?.harvests || 0;
        case 'pets': return G?.familiars ? G.familiars.filter(p => s.owned?.includes(p.id)).length + ['d0', 'd1', 'd2', 'd3'].filter(id => s.owned?.includes(id)).length : 0;
        case 'petlv': return G?.petTeam ? G.petTeam(s).filter(Boolean).reduce((t, id) => t + (G.petLevel?.(s, id) || 0), 0) : 0;
        case 'complv': return Object.values(s.companions || {}).reduce((t, c) => t + (c?.level || 0), 0);
        case 'wings': return new Set([...(s.reinaFashion?.wingSkins || []), s.reinaFashion?.wingSkin].filter(Boolean)).size;
        case 'mounts': return 1 + (s.mountsOwned?.length || 0);
        case 'enh': case 'gems': case 'tier': {
          if (!G?.state) return 0; const eq = G.state(s), worn = Object.values(eq.equipped || {}).map(uid => eq.items.find(e => e.uid === uid)).filter(Boolean);
          if (a.get === 'enh') return worn.reduce((t, e) => t + (e.enhance || 0), 0);
          if (a.get === 'gems') return worn.reduce((t, e) => t + (e.sk || []).reduce((u, c) => u + (c ? Number(String(c).slice(1)) || 0 : 0), 0), 0);
          return worn.reduce((t, e) => Math.max(t, G.catalog?.[e.template]?.tier || 0), 0);
        }
        case 'awaken': return Achieve.sum(s.forge?.aw);
      }
    } catch { }
    return 0;
  },
  // Row view: stage index, goal, value, done (all stages claimed), ready (goal reached, claimable).
  row(s, a) {
    const v = Achieve.state(s), gs = Achieve.goals(a), st = Math.min(v.st[a.id] || 0, gs.length), done = st >= gs.length;
    const goal = gs[Math.min(st, gs.length - 1)], have = Achieve.value(s, a);
    return { a, st, goal, have, done, ready: !done && have >= goal, of: gs.length };
  },
  rows(s, tab) {
    return Achieve.list.filter(a => a.tab === tab).map(a => Achieve.row(s, a))
      .sort((x, y) => (y.ready - x.ready) || (x.done - y.done) || (y.have / y.goal - x.have / x.goal));
  },
  pay(s, give, n = 1) {
    const [k, c] = give;
    if (k === 'pearls') s.pearls = (s.pearls || 0) + c * n;
    else if (k === 'prisms') s.scales = (s.scales || 0) + c * n;
    else if (k === 'gold') s.gold = (s.gold || 0) + c * n;
    else globalThis.WonderGear?.bagAdd?.(s, k, c * n);
  },
  claim(s, id) {
    const a = Achieve.byId(id); if (!a) return null; const r = Achieve.row(s, a); if (!r.ready) return null;
    const v = Achieve.state(s); v.st[id] = r.st + 1; v.pts++; Achieve.pay(s, a.give); return { a, give: a.give, stage: r.st + 1 };
  },
  claimAll(s, tab) {
    const out = []; let r;
    for (const a of Achieve.list.filter(x => !tab || x.tab === tab)) while ((r = Achieve.claim(s, a.id))) out.push(r);
    return out;
  },
  phase(s) { const v = Achieve.state(s), into = v.pts - v.ph * Achieve.phaseNeed; return { n: v.ph + 1, have: Math.max(0, Math.min(into, Achieve.phaseNeed)), need: Achieve.phaseNeed, ready: into >= Achieve.phaseNeed }; },
  phaseClaim(s) { const p = Achieve.phase(s); if (!p.ready) return null; Achieve.state(s).ph++; for (const g of Achieve.phaseGive) Achieve.pay(s, g); return Achieve.phaseGive; },
  due(s, tab) { try { return (!tab && Achieve.phase(s).ready) || Achieve.list.some(a => (!tab || a.tab === tab) && Achieve.row(s, a).ready); } catch { return false; } },
  valid(v) {
    if (v === undefined) return true;
    const num = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e12;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (v.c !== undefined && (typeof v.c !== 'object' || !v.c || Object.entries(v.c).some(([k, n]) => !Achieve.list.some(a => a.key === k) || !num(n)))) return false;
    if (v.st !== undefined && (typeof v.st !== 'object' || !v.st || Object.entries(v.st).some(([k, n]) => { const a = Achieve.byId(k); return !a || !num(n) || n > Achieve.goals(a).length; }))) return false;
    if (v.pts !== undefined && !num(v.pts)) return false;
    if (v.ph !== undefined && (!num(v.ph) || v.ph * Achieve.phaseNeed > (v.pts || 0))) return false;
    if (v.seed !== undefined && v.seed !== 1) return false;
    return true;
  }
};
globalThis.Achieve = Achieve;

// ACHIEVE_UI: drawn inside the Character page's Achievements tab (reinaCharacter(true) in gear-ui.js).
let achTab = 'act';
const ACH_NUM = n => n >= 1e9 ? (n / 1e9).toFixed(n % 1e9 ? 1 : 0) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M' : n >= 1e4 && n % 1e3 === 0 ? n / 1e3 + 'K' : (typeof fmt === 'function' ? fmt(n) : String(n));
function achGiveTile(g, locked) {
  const [k, n] = g, icon = k === 'pearls' ? `<img src="${artPath('ui-pearl')}" alt="">` : k === 'prisms' ? `<img src="${artPath('ui-prism')}" alt="">` : k === 'gold' ? uiIcon('gold') : (typeof bagIcon === 'function' ? bagIcon(k) : '');
  const name = k === 'pearls' ? 'Moon Pearls' : k === 'prisms' ? 'Prisms' : k === 'gold' ? 'Gold' : (WonderGear.bagItemById?.[k]?.name || k);
  return `<span class="ach-give${locked ? ' lk' : ''}" title="${esc(name)}">${icon}<b>${ACH_NUM(n)}</b></span>`;
}
function achPanel() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const ph = Achieve.phase(S), rows = Achieve.rows(S, achTab);
  const list = rows.map(r => `<div class="ach-row${r.ready ? ' ready' : ''}${r.done ? ' done' : ''}"><div class="ach-txt"><strong>${esc(r.a.name)}</strong><span>${esc(r.a.line)} ${r.a.get === 'rank' ? 'R' + r.goal : r.a.get === 'tier' ? 'T' + r.goal : r.a.get === 'level' || r.a.get === 'power' ? ACH_NUM(r.goal) : '×' + ACH_NUM(r.goal)}</span><em>${r.done ? 'Completed' : `(${ACH_NUM(Math.min(r.have, r.goal))}/${ACH_NUM(r.goal)})`}</em><small>Stage ${Math.min(r.st + 1, r.of)}/${r.of}</small></div>
   ${achGiveTile(r.a.give, !r.ready)}
   ${r.done ? '<i class="ach-stamp">✓</i>' : r.ready ? `<button class="ach-claim" onclick="achClaim('${r.a.id}')">${denPlain}Claim</button>` : `<button class="ach-go" onclick="${r.a.go.replace(/"/g, '&quot;')}">${denPlain}Go</button>`}</div>`).join('');
  return `<div class="ach-panel"><div class="ach-phase"><div class="ach-badge" style="--p:${ph.have / ph.need * 100}%"><img src="${artPath('ui-prism')}" alt=""></div><div class="ach-pinfo"><b>Phase ${ph.n} Goal: ${ph.have}/${ph.need}</b><div class="ach-pgives">${Achieve.phaseGive.map(g => achGiveTile(g, !ph.ready)).join('')}</div></div><button class="ach-claim${ph.ready ? '' : ' off'}" ${ph.ready ? '' : 'disabled'} onclick="achPhase()">${denPlain}Claim</button></div>
   <div class="ach-list">${list}</div>
   <div class="ach-tabs">${Achieve.tabs.map(([id, label]) => `<button aria-pressed="${achTab === id}" onclick="achTab='${id}';reinaCharacter(true)">${denPlain}${label}${Achieve.due(S, id) ? '<em class="reina-dot"></em>' : ''}</button>`).join('')}</div></div>`;
}
function achKeepScroll(fn) { const l = document.querySelector('.ach-list'), y = l ? l.scrollTop : 0; fn(); const n = document.querySelector('.ach-list'); if (n) n.scrollTop = y; }
function achClaim(id) { if (!Achieve.claim(S, id)) return; save(); achKeepScroll(() => reinaCharacter(true)); }
function achPhase() { const g = Achieve.phaseClaim(S); if (!g) return; save(); achKeepScroll(() => reinaCharacter(true)); resultShow({ title: 'Phase Goal Reached!', kicker: 'Achievements', body: `<div class="bag-gains">${g.map(x => x[0] === 'pearls' || x[0] === 'prisms' ? `<span class="bag-gain">${achGiveTile(x)}<small>${x[0] === 'pearls' ? 'Moon Pearls' : 'Prisms'}</small></span>` : bagGain({ kind: 'item', id: x[0], n: x[1] })).join('')}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']], win: true }); }
