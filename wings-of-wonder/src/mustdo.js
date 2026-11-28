'use strict';
// Daily Must-Do (user 2026-11-28 pointed at the home "Daily" button and sent photos of the reference's Daily: an
// Activeness bar with five chests (60 ... 300), one card per daily activity with a picture, a tag (EXP / Material /
// Gear / Honor), Times x/y, Activity x/y and Completed; bottom tabs, one of them Auto Sweep: every material dungeon at
// its best difficulty, attempts +, drops, "Sweep not available", Auto-purchase / Double Raid, Auto Sweep).
// Own names and wording. Counts come from the systems themselves (Material dungeons, EXP Forest, Resource Realms,
// Challenge) or from `trailTick` hooks (`MustDo.tick`). Rules first, UI below MUSTDO_UI. All numbers are placeholders.
const MustDo = {
  // [id, name, tag, times, activity, picture, go]; counted keys in `count`.
  rows: [
    ['arena', 'Sky Arena', 'Honor', 5, 20, 'arena-bg', "go('cityGameplay');playSection=3;cityGameplay()"],
    ['dungeon', 'Guardian Hunt', 'Gear', 15, 40, 'guardian-t15', "go('dungeons')"],
    ['exp', 'EXP Forest', 'EXP', 2, 20, 'challenge-training', "go('expLobby')"],
    ['realms', 'Resource Realms', 'Material', 6, 30, 'realm-hub', "go('realms')"],
    ['challenge', 'Challenge stages', 'EXP', 3, 20, 'challenge-bg-blossom', "go('cityExplore')"],
    ['carnage', 'Cloud War', 'Gear', 600, 30, 'cloud-war-citadel', "go('cloudWar')"],
    ['wheel', 'Boss Roulette', 'Gear', 3, 20, 'realm-gem', 'openBossWheel()'],
    ['arcade', 'Featured mini game', 'Fun', 2, 20, 'comp-minigames-icon', "go('games')"],
    ['contest', 'Sky Contest', 'Honor', 2, 20, 'comp-war-field', "go('cityContest')"],
    ['siege', 'Pet Siege', 'Honor', 1, 10, 'comp-siege-map', "go('siege')"],
    ['pull', 'Star Rites', 'Fun', 1, 10, 'comp-rites-bg-moon', "go('rites')"],
    ['summon', 'Pet Summon', 'Pet', 1, 10, 'comp-summon-glade', "go('citySummon')"],
    ['guildsign', 'Guild sign-in', 'Guild', 1, 10, 'comp-guild-hall', "go('cityGuild')"],
    ['flower', 'Send flowers', 'Friends', 3, 10, 'comp-social-banner', "go('citySocial')"]
  ],
  matTimes: 2, matAct: 10,                     // each material dungeon: 2 runs = 10 activity
  track: [[60, { gold: 3000, items: { exp1: 3 } }], [120, { prisms: 20, items: { chest1: 2 } }], [180, { items: { stonebag: 2, chest2: 1 } }],
    [240, { prisms: 30, items: { shardbag: 2 } }], [300, { prisms: 50, items: { chest3: 1 } }]],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  state(s, now = Date.now()) {
    const v = s.mustdo && typeof s.mustdo === 'object' ? s.mustdo : {};
    if (v.day !== this.day(now)) { v.day = this.day(now); v.c = {}; v.got = []; }
    v.c ??= {}; v.got ??= []; s.mustdo = v; return v;
  },
  tick(s, key, n = 1, now) { if (!this.rows.some(r => r[0] === key) || !(n > 0)) return; const v = this.state(s, now); v.c[key] = (v.c[key] || 0) + Math.round(n); },
  count(s, id, now = Date.now()) {
    const v = this.state(s, now), today = this.day(now);
    if (id === 'exp') return typeof WonderProgress !== 'undefined' ? WonderProgress.daily(s).used || 0 : 0;
    if (id === 'realms') { if (typeof Realms === 'undefined') return 0; const r = Realms.state(s, now); return Object.values(r.used || {}).reduce((a, n) => a + n, 0); }
    if (id === 'challenge') return s.challenge?.day?.d === today ? s.challenge.day.clears || 0 : 0;
    if (id.startsWith('md-')) return typeof MatDun !== 'undefined' ? MatDun.state(s, now).used[id.slice(3)] || 0 : 0;
    return v.c[id] || 0;
  },
  // Every row of the day: the fixed ones and one per material dungeon (locked ones show their level).
  list(s, lv, now) {
    const out = this.rows.map(([id, name, tag, times, act, art, go]) => ({ id, name, tag, times, act, art, go }));
    if (typeof MatDun !== 'undefined') for (const d of MatDun.list) out.push({ id: 'md-' + d.id, name: d.name, tag: 'Material', times: this.matTimes, act: this.matAct, mat: d.mat, go: `go('cityGameplay');matPick='${d.id}';matDiff=0;cityGameplay()`, lock: lv < d.open[0] ? d.open[0] : 0 });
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
    return g;
  },
  due(s, lv, now) { const p = this.points(s, lv, now), v = this.state(s, now); return this.track.some((t, k) => p >= t[0] && !v.got.includes(k)); },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.day !== 'string') return false;
    const keys = new Set(this.rows.map(r => r[0]));
    return (v.c === undefined || (v.c && typeof v.c === 'object' && Object.entries(v.c).every(([k, n]) => keys.has(k) && Number.isInteger(n) && n >= 0 && n <= 1e6)))
      && (v.got === undefined || (Array.isArray(v.got) && v.got.length <= this.track.length && v.got.every(k => Number.isInteger(k) && k >= 0 && k < this.track.length)));
  }
};
if (typeof globalThis !== 'undefined') globalThis.MustDo = MustDo;

// MUSTDO_UI ---------------------------------------------------------------------------------------------------------
let mustTab = 'daily';
function showMustDo() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const lv = level(), v = MustDo.state(S), pts = MustDo.points(S, lv), top = MustDo.track[MustDo.track.length - 1][0];
  const nav = `<div class="mu-nav">${[['daily', 'Daily', '📜'], ['sweep', 'Auto Sweep', '⚔']].map(([k, n, i]) => `<button class="${mustTab === k ? 'on' : ''}" onclick="mustTab='${k}';showMustDo()">${denPlain}<i>${i}</i>${n}</button>`).join('')}</div>`;
  const back = `<button class="mu-back" data-back aria-label="Back to the city" onclick="go('home')">‹</button>`;
  const wallet = `<span class="mu-chip">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="mu-chip">${typeof pearlIcon === 'function' ? pearlIcon() : ''}${fmt(S.pearls || 0)}</span><span class="mu-chip">${uiIcon('crystals')}${fmt(S.scales || 0)}</span>`;
  if (mustTab === 'sweep') { $('#main').innerHTML = `<section class="mu-room">${mustSweep(back, wallet)}${nav}</section>`; return; }
  const chests = MustDo.track.map(([need], k) => { const got = v.got.includes(k), ready = !got && pts >= need;
    return `<button class="mu-chest ${got ? 'got' : ready ? 'ready' : ''}" style="left:${need / top * 100}%" onclick="mustClaim(${k})">${denPlain}${bagIcon(k < 2 ? 'chest1' : k < 4 ? 'chest2' : 'chest3')}<small>${need}</small></button>`; }).join('');
  const cards = MustDo.list(S, lv).map(r => `<div class="mu-card ${r.done ? 'done' : ''} ${r.lock ? 'lock' : ''}">
      <span class="mu-pic">${r.mat ? `<span class="mu-matpic">${bagIcon(r.mat)}</span>` : `<img src="${artPath(r.art)}" alt="">`}<em class="t-${r.tag.toLowerCase()}">${r.tag}</em></span>
      <div class="mu-txt"><b>${esc(r.name)}</b><span>Times <i>${fmt(r.n)}/${fmt(r.times)}</i></span><span>Activity <i>${r.pts}/${r.act}</i></span></div>
      ${r.lock ? `<span class="mu-lock">Lv. ${r.lock}</span>` : r.done ? '<span class="mu-stamp">Completed</span>' : `<button class="mu-go" onclick="${r.go}">${denPlain}Go</button>`}</div>`).join('');
  $('#main').innerHTML = `<section class="mu-room">
    <div class="mu-banner"><img src="${artPath('mustdo-banner')}" alt="">${back}<div class="mu-wallet">${wallet}</div><h2>Daily Must-Do</h2>
      <div class="mu-track"><span class="mu-act"><b>${pts}</b><small>Activeness</small></span><div class="mu-bar"><i style="width:${Math.min(100, pts / top * 100)}%"></i>${chests}</div></div></div>
    <div class="mu-list">${cards}</div>${nav}</section>`;
}
function mustClaim(k) {
  const t = MustDo.track[k], v = MustDo.state(S);
  if (v.got.includes(k)) return toast('Already claimed today');
  const g = MustDo.claim(S, k, level());
  if (!g) return mustChestPop(k);
  save(); showMustDo();
  resultShow({ win: true, title: 'Activeness ' + t[0], kicker: 'Daily Must-Do', stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['OK', 'gold', 'resultClose()']] });
}
function mustGains(g) { return (g.gold ? bagGain({ kind: 'gold', n: g.gold }) : '') + (g.prisms ? `<span class="bag-gain" style="--rarity:#a35ee8">${uiIcon('crystals')}<b>+${g.prisms}</b><small>Prisms</small></span>` : '') + Object.entries(g.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join(''); }
function mustChestPop(k) { const t = MustDo.track[k]; popup(`<div class="md-pop"><h2>Activeness ${t[0]}</h2><p>Reach ${t[0]} Activeness today to open this chest. Resets at 00:00 UTC.</p><div class="bag-gains">${mustGains(t[1])}</div></div>`); }
// Auto Sweep page.
function mustSweep(back, wallet) {
  const lv = level(), o = MatDun.state(S).opt || {}, plan = MatDun.plan(S, lv, Date.now(), { buy: !!o.buy, double: !!o.dbl });
  const rows = MatDun.list.map(d => {
    const best = MatDun.best(S, d.id, lv), left = MatDun.left(S, d.id), v = MatDun.state(S), p = plan.rows.find(r => r.id === d.id), l = MatDun.loot(Math.max(0, best));
    const locked = lv < d.open[0];
    return `<div class="mu-sw ${p ? 'ok' : ''}"><div class="mu-swh"><b>${esc(d.name)}${best >= 0 ? ' (' + MatDun.diffs[best] + ')' : ''}</b><span class="mu-swa">Challenge Attempts: <i class="${left > 0 ? '' : 'no'}">${Math.max(0, left)}/${MatDun.free + (v.bought[d.id] || 0)}</i>${locked ? '' : `<button onclick="matBuyPop('${d.id}')">${denPlain}+</button>`}</span></div>
      <div class="mu-swb"><span class="mu-drops">${[[bagIcon(d.mat), l.mat], [uiIcon('gold'), l.gold], [bagIcon('exp1'), l.exp1]].map(([i, n]) => `<span>${i}<b>${fmt(n)}</b></span>`).join('')}</span>
      ${p ? `<span class="mu-ready">Ready<b>×${p.runs}</b>${p.doubles ? `<small>${p.doubles} double</small>` : ''}</span>` : `<span class="mu-not">${locked ? 'Unlocks at Lv. ' + d.open[0] : best < 0 ? 'Sweep not available' : 'No attempts left'}</span>`}</div></div>`;
  }).join('');
  const box = (k, label, on) => `<button class="mu-check ${on ? 'on' : ''}" onclick="mustOpt('${k}')">${denPlain}<i>${on ? '✓' : ''}</i>${label}</button>`;
  return `<div class="mu-banner sw"><img src="${artPath('mustdo-banner')}" alt="">${back}<div class="mu-wallet">${wallet}</div><h2>Sweep</h2><p>Every material dungeon at its best 3-star difficulty</p></div>
    <div class="mu-list">${rows}</div>
    <div class="mu-swfoot"><div>${box('buy', 'Auto-purchase', o.buy)}${box('dbl', 'Double Raid', o.dbl)}</div>
      <div class="mu-cost">${plan.prisms ? `<span>${uiIcon('crystals')}${fmt(plan.prisms)}</span>` : ''}${plan.pearls ? `<span>${typeof pearlIcon === 'function' ? pearlIcon() : ''}${fmt(plan.pearls)}</span>` : ''}${!plan.prisms && !plan.pearls ? '<span>Free</span>' : ''}
      <button class="mu-sweep" ${plan.runs ? '' : 'disabled'} onclick="mustSweepGo()">${denPlain}Auto Sweep${plan.runs ? ' ×' + plan.runs : ''}</button></div>
      <p>A new difficulty can be swept after you clear it with 3 stars. Auto-purchase buys the extra attempts of the day (${MatDun.buyPrice} prisms each), Double Raid makes each sweep ×3 for ${fmt(MatDun.doublePrice)} Moon Pearls.</p></div>`;
}
function mustOpt(k) { const v = MatDun.state(S); v.opt = { ...(v.opt || {}), [k]: !(v.opt || {})[k] }; save(); showMustDo(); }
function mustSweepGo() {
  const o = MatDun.state(S).opt || {}, all = MatDun.autoSweep(S, level(), Date.now(), { buy: !!o.buy, double: !!o.dbl });
  for (let k = 0; k < all.length; k++) if (typeof trailTick === 'function') trailTick('matdun');
  save(); showMustDo(); matSweepShow(all);
}
