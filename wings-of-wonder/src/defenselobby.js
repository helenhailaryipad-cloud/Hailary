// Castle Defense lobby (2026-12-09, user photos of the reference's CastleDef start screen: title and Start, a bottom bar
// Rewards / Rankings / Gift Pack / Gallery, "Ranking Rewards" and "Single Match Point Rewards" pop-ups, the pass
// "Gifts from Sky" with Base / Advanced / Premium columns, a hero Gallery). Own names, own art and numbers.
// Rules `DefLobby` (pure); UI below DEFLOBBY_UI. The week (UTC, Monday 00:00, `anchor`) counts: the best single run's
// points (Single Match Point Rewards, claimed by hand), the TOTAL points of every run (the pass track). Advanced
// (EUR 1.09) and Premium (EUR 5.49) are real-money passes: payment is NOT connected, so the price opens an info card;
// `?debug=1` has a test purchase. Premium and Advanced hold materials only (never showpiece looks).
// Optional save `S.deflobby {week, best, total, pts[], base[], adv[], prem[], hasAdv, hasPrem}` (`DefLobby.valid`).
// All numbers are placeholders.
'use strict';
const DefLobby = {
  anchor: Date.UTC(2026, 10, 30),
  weekMs: 6048e5,
  // single run points (the run's score: 10 x wave per defeated foe, boss 200)
  ptsTiers: [
    [1000, { gold: 5000, items: { exp1: 5, stonebag: 2 } }],
    [3000, { items: { chest1: 3, shardbag: 1 } }],
    [7000, { items: { petTreat: 10, essence: 3 } }],
    [14000, { items: { chest2: 2, wish: 2 } }],
    [25000, { items: { ascendShard: 3, relicDust: 10 } }],
    [40000, { prisms: 100, items: { chest3: 2 } }]
  ],
  // pass track: the week's total points; one base reward, one Advanced reward, two Premium rewards
  rows: [
    { at: 3000, base: { items: { exp1: 6 } }, adv: { items: { stonebag: 3 } }, prem: { items: { chest1: 3, shardbag: 1 } } },
    { at: 8000, base: { items: { gold1: 4 } }, adv: { items: { petTreat: 10 } }, prem: { items: { essence: 4, wish: 1 } } },
    { at: 15000, base: { items: { stonebag: 4 } }, adv: { items: { badgeOre: 6 } }, prem: { items: { chest2: 2, rebirthStone: 1 } } },
    { at: 25000, base: { items: { chest1: 4 } }, adv: { items: { ascendShard: 2 } }, prem: { items: { chest2: 3, relicDust: 10 } } },
    { at: 40000, base: { items: { gold2: 3 } }, adv: { items: { wingPlume: 6 } }, prem: { items: { chest3: 2, wish: 3 } } },
    { at: 60000, base: { items: { chest2: 2 } }, adv: { items: { wish: 3 } }, prem: { items: { chest3: 4, petegg: 1 } } }
  ],
  passes: {
    adv: { name: 'Advanced', eur: 1.09, value: 7000, back: 60 },
    prem: { name: 'Premium', eur: 5.49, value: 29000, back: 300 }
  },
  week(now = Date.now()) { return Math.floor((now - this.anchor) / this.weekMs); },
  ends(now = Date.now()) { return this.anchor + (this.week(now) + 1) * this.weekMs; },
  state(s, now = Date.now()) {
    const w = this.week(now);
    if (!s.deflobby || s.deflobby.week !== w) s.deflobby = { week: w, best: 0, total: 0, pts: [], base: [], adv: [], prem: [], hasAdv: false, hasPrem: false };
    return s.deflobby;
  },
  record(s, score, now = Date.now()) {
    const v = this.state(s, now), n = Math.max(0, Math.floor(score || 0));
    v.total = Math.min(1e9, v.total + n); v.best = Math.min(1e9, Math.max(v.best, n));
    return v;
  },
  has(v, track) { return track === 'base' || (track === 'adv' ? v.hasAdv : v.hasPrem); },
  readyPts(v) { return this.ptsTiers.map((t, k) => k).filter(k => !v.pts.includes(k) && v.best >= this.ptsTiers[k][0]); },
  readyPass(v) {
    const out = [];
    this.rows.forEach((r, k) => { for (const tr of ['base', 'adv', 'prem']) if (this.has(v, tr) && v.total >= r.at && !v[tr].includes(k)) out.push([tr, k]); });
    return out;
  },
  merge(list) {
    const g = { gold: 0, prisms: 0, items: {} };
    for (const x of list) { g.gold += x.gold || 0; g.prisms += x.prisms || 0; for (const [id, n] of Object.entries(x.items || {})) g.items[id] = (g.items[id] || 0) + n; }
    if (!g.gold) delete g.gold; if (!g.prisms) delete g.prisms; return g;
  },
  pay(s, g) {
    if (g.gold) s.gold = (s.gold || 0) + g.gold;
    if (g.prisms) s.scales = (s.scales || 0) + g.prisms;
    for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n);
  },
  claimPts(s, k, now = Date.now()) {
    const v = this.state(s, now), t = this.ptsTiers[k];
    if (!t || v.pts.includes(k) || v.best < t[0]) return null;
    v.pts.push(k); this.pay(s, t[1]); return t[1];
  },
  claimPass(s, tr, k, now = Date.now()) {
    const v = this.state(s, now), r = this.rows[k];
    if (!r || !r[tr] || !this.has(v, tr) || v.total < r.at || v[tr].includes(k)) return null;
    v[tr].push(k); this.pay(s, r[tr]); return r[tr];
  },
  claimAll(s, now = Date.now()) {
    const v = this.state(s, now), got = [];
    for (const k of this.readyPts(v)) got.push(this.claimPts(s, k, now));
    for (const [tr, k] of this.readyPass(v)) got.push(this.claimPass(s, tr, k, now));
    return got.length ? this.merge(got) : null;
  },
  // A purchase (a future payment, and ?debug=1): turns the pass on, returns `back` prisms at once.
  buy(s, id, now = Date.now()) {
    const p = this.passes[id], v = this.state(s, now), key = id === 'adv' ? 'hasAdv' : 'hasPrem';
    if (!p || v[key]) return null;
    v[key] = true; s.scales = (s.scales || 0) + p.back; return { prisms: p.back };
  },
  due(s, now = Date.now()) { try { const v = this.state(s, now); return this.readyPts(v).length > 0 || this.readyPass(v).length > 0; } catch { return false; } },
  valid(v) {
    if (v === undefined) return true;
    const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
    if (!v || typeof v !== 'object' || Array.isArray(v) || !int(v.week, 1e5) || !int(v.best, 1e9) || !int(v.total, 1e9) || v.best > v.total
      || typeof v.hasAdv !== 'boolean' || typeof v.hasPrem !== 'boolean') return false;
    const list = (a, n) => Array.isArray(a) && a.length <= n && new Set(a).size === a.length && a.every(k => int(k, n - 1));
    return list(v.pts, this.ptsTiers.length) && list(v.base, this.rows.length) && list(v.adv, this.rows.length) && list(v.prem, this.rows.length);
  }
};
if (typeof globalThis !== 'undefined') globalThis.DefLobby = DefLobby;

// ---------------------------------------------------------------------------------------------------- DEFLOBBY_UI
// Screen `defenseLobby` (opened by go('defense'); Start opens the run itself, `openScreen('defense')`). A light room on
// the Castle Defense cover: back, title, week clock, best / total points, a big Start plate, bottom bar Rewards /
// Rankings / Gift Pack / Gallery. The Gift Pack is a page of the same room (`dflPage`).
let dflPage = 'home';
function dflPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'dfl-pop'); }
function dflPrism() { return typeof prismIcon === 'function' ? prismIcon() : uiIcon('crystals'); }
function dflGains(g) {
  if (typeof bagArtVars === 'function') bagArtVars();
  return (g.gold ? bagGain({ kind: 'gold', n: g.gold }) : '')
    + (g.prisms ? `<span class="bag-gain" style="--rarity:#a35ee8">${dflPrism()}<b>+${fmt(g.prisms)}</b><small>Prisms</small></span>` : '')
    + Object.entries(g.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('');
}
function dflClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function dflDebug() { return typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1'; }
function dflLeft() { const left = typeof runsLeft === 'function' ? runsLeft('defense') : 0; return left; }
function showDefenseLobby() {
  const now = Date.now(), v = DefLobby.state(S, now), due = DefLobby.due(S, now);
  const left = dflLeft(), best = S.defenseBest ? clockText(S.defenseBest) : '—';
  const nav = [['Rewards', 'gift', "dflRewards('pts')", DefLobby.readyPts(v).length > 0], ['Rankings', 'ranking', 'dflRankings()', false],
    ['Gift Pack', 'chest', "dflGo('pass')", DefLobby.readyPass(v).length > 0], ['Gallery', 'star', 'dflGallery()', false]];
  const navHtml = `<div class="dfl-nav">${nav.map(([n, ic, act, dot]) => `<button onclick="${act}" class="${dflPage === 'pass' && n === 'Gift Pack' ? 'on' : ''}">${denPlain}${dot ? '<i class="dfl-dot"></i>' : ''}${uiIcon(ic)}<span>${n}</span></button>`).join('')}</div>`;
  const top = `<div class="dfl-top"><button class="dfl-back" data-back aria-label="Back" onclick="${dflPage === 'pass' ? "dflGo('home')" : "go('games')"}">‹</button>
    <span class="dfl-time">⏳ <b>${dflClock(DefLobby.ends(now) - now)}</b></span><span class="dfl-chip">${dflPrism()}${fmt(S.scales || 0)}</span></div>`;
  let body;
  if (dflPage === 'pass') body = dflPassPage(v);
  else body = `<div class="dfl-center">
      <h1 class="dfl-title">Guard the Grove</h1><small class="dfl-sub">Castle Defense · ${TD_WAVES} waves</small>
      <div class="dfl-stats"><div><small>Best run</small><b>${fmt(v.best)}</b><em>points</em></div><div><small>Fastest ${fmt(DEFENSE_TARGET)}</small><b>${best}</b><em>time</em></div><div><small>This week</small><b>${fmt(v.total)}</b><em>total points</em></div></div>
      <button class="dfl-start" onclick="dflStart()">${denPlain}<b>Start</b><small>Rewarded runs today: ${left} / ${RUN_DAILY}${left ? '' : ' · practice only'}</small></button>
      ${due ? '<button class="dfl-claim" onclick="dflClaimAll()">' + denPlain + 'Claim all rewards</button>' : ''}</div>`;
  $('#main').innerHTML = `<section class="dfl-room p-${dflPage}"><img class="dfl-bg" src="${artPath('cover-castle-v2')}" alt="">${top}${body}${navHtml}</section>`;
}
function dflGo(p) { dflPage = p; showDefenseLobby(); }
function dflStart() { dflPage = 'home'; openScreen('defense'); }
function dflClaimAll() {
  const g = DefLobby.claimAll(S); if (!g) return;
  save(); wallet(); showDefenseLobby();
  resultShow({ title: 'Rewards!', kicker: 'Castle Defense', win: true, stars: 3, body: `<div class="bag-gains">${dflGains(g)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function dflPassPage(v) {
  const cell = (tr, r, k) => {
    const open = DefLobby.has(v, tr), ok = v.total >= r.at, got = v[tr].includes(k);
    const act = got ? '' : open && ok ? ` onclick="dflPassClaim('${tr}',${k})"` : '';
    return `<div class="dfl-cell ${tr}${got ? ' got' : ''}${open && ok && !got ? ' ready' : ''}"${act}>${open ? '' : '<i class="dfl-lock">🔒</i>'}<div class="dfl-gains">${dflGains(r[tr])}</div>${got ? '<i class="dfl-tick">✓</i>' : ''}</div>`;
  };
  const rows = DefLobby.rows.map((r, k) => `<div class="dfl-prow${v.total >= r.at ? ' on' : ''}">${cell('base', r, k)}<span class="dfl-at"><b>${fmt(r.at)}</b></span>${cell('adv', r, k)}${cell('prem', r, k)}</div>`).join('');
  const p = DefLobby.passes;
  return `<div class="dfl-pass"><h1 class="dfl-ptitle">Grove Gifts</h1>
    <div class="dfl-phead"><span>Base</span><span></span><span>Advanced${v.hasAdv ? ' ✓' : ' 🔒'}</span><span>Premium${v.hasPrem ? ' ✓' : ' 🔒'}</span></div>
    <div class="dfl-plist">${rows}</div>
    <div class="dfl-ptotal">Total points this week: <b>${fmt(v.total)}</b></div>
    <div class="dfl-buys"><button class="adv" ${v.hasAdv ? 'disabled' : ''} onclick="dflBuyAsk('adv')">${denPlain}<b>Advanced</b><small>${v.hasAdv ? 'Owned' : euro(p.adv.eur)}</small></button>
      <button class="prem" ${v.hasPrem ? 'disabled' : ''} onclick="dflBuyAsk('prem')">${denPlain}<b>Premium</b><small>${v.hasPrem ? 'Owned' : euro(p.prem.eur)}</small></button></div></div>`;
}
function dflPassClaim(tr, k) {
  const g = DefLobby.claimPass(S, tr, k); if (!g) return;
  save(); wallet(); showDefenseLobby();
  resultShow({ title: 'Gift!', kicker: 'Grove Gifts', win: true, stars: 3, body: `<div class="bag-gains">${dflGains(g)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function dflBuyAsk(id) {
  const p = DefLobby.passes[id], v = DefLobby.state(S), rows = DefLobby.rows;
  const all = DefLobby.merge(rows.map(r => r[id])), now = DefLobby.merge(rows.filter(r => v.total >= r.at).map(r => r[id]));
  dflPop(`<h2>${p.name} Grove Gifts</h2><p class="dfl-val">Value ${dflPrism()} <b>${fmt(p.value)}</b></p>
    <h3>All rewards this week</h3><div class="dfl-gains">${dflGains(all)}</div>
    <h3>Rewards for your points now</h3><div class="dfl-gains">${dflGains(now)}</div>
    <p class="dfl-ret">Returned at once after purchase ${dflPrism()} <b>${p.back}</b></p>
    <button class="dfl-price" onclick="dflBuy('${id}')">${denPlain}${euro(p.eur)}</button>
    <p class="dfl-small">Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>`);
}
function dflBuy(id) {
  if (!dflDebug()) { toast('Payment is not connected yet'); return; }
  const g = DefLobby.buy(S, id); if (!g) return;
  if (typeof cuPaid === 'function') cuPaid(DefLobby.passes[id].eur);
  save(); wallet(); $('#modal').close?.(); showDefenseLobby(); toast(DefLobby.passes[id].name + ' Grove Gifts unlocked');
}
function dflRewards(tab) {
  const v = DefLobby.state(S);
  const tabs = `<div class="dfl-tabs"><button class="${tab === 'rank' ? 'on' : ''}" onclick="dflRewards('rank')">${denPlain}Ranking Rewards</button><button class="${tab === 'pts' ? 'on' : ''}" onclick="dflRewards('pts')">${denPlain}Single Run Rewards</button></div>`;
  let body;
  if (tab === 'rank') {
    const me = typeof arcadeMine === 'function' ? arcadeMine() : { best: 0, rank: 0 }, feat = ARCADE.game(ARCADE.slot()) === 'defense';
    let from = 1;
    const rows = ARCADE.ranks.map(([to, g]) => { const head = to >= 1e9 ? 'No.' + from + '+' : from === to ? 'No.' + from : 'No.' + from + '-' + to; from = to + 1; return `<div class="dfl-tier"><b>${head}</b><div class="dfl-gains">${dflGains({ gold: g.gold, items: g.items })}</div></div>`; }).join('');
    body = `${rows}<p class="dfl-note">Paid when Castle Defense's featured turn ends. ${feat ? 'It is the featured game now.' : 'It returns in ' + dflClock(ARCADE.nextStart('defense') - Date.now()) + '.'}</p>
      <div class="dfl-me"><span>My Rank: <b>${me.rank || '—'}</b></span><span>My time: <b>${me.best ? clockText(me.best) : '—'}</b></span></div>`;
  } else {
    body = DefLobby.ptsTiers.map(([at, g], k) => {
      const got = v.pts.includes(k), ok = v.best >= at, to = DefLobby.ptsTiers[k + 1] ? fmt(DefLobby.ptsTiers[k + 1][0]) : '∞';
      const btn = got ? '<span class="dfl-done">Claimed ✓</span>' : ok ? `<button class="dfl-cl" onclick="dflPtsClaim(${k})">${denPlain}Claim</button>` : `<span class="dfl-need">${fmt(at)} pts</span>`;
      return `<div class="dfl-tier${ok && !got ? ' ready' : ''}"><b>${fmt(at)}-${to}</b><div class="dfl-gains">${dflGains(g)}</div>${btn}</div>`;
    }).join('') + `<div class="dfl-me"><span>Best run this week: <b>${fmt(v.best)}</b> points</span></div>`;
  }
  dflPop(`<h2>Rewards</h2>${tabs}<div class="dfl-list">${body}</div>`);
}
function dflPtsClaim(k) {
  const g = DefLobby.claimPts(S, k); if (!g) return;
  save(); wallet(); dflRewards('pts'); if (screen === 'defenseLobby') showDefenseLobby();
  toast('Reward claimed');
}
function dflRankings() {
  if (ARCADE.game(ARCADE.slot()) === 'defense') { arcadeRanks(); return; }
  dflPop(`<h2>Rankings</h2><p class="dfl-note">Castle Defense is not the featured game right now. Its ranking opens in ${dflClock(ARCADE.nextStart('defense') - Date.now())}. Your best time so far: <b>${S.defenseBest ? clockText(S.defenseBest) : '—'}</b>.</p><p class="dfl-note">Rankings are by the fastest time to ${fmt(DEFENSE_TARGET)} points. The other adventurers are simulated (AI).</p>`);
}
function dflGallery() {
  const rows = TOWERS.map((t, i) => [1, 2, 3, 4].map(L => `<div class="dfl-gal"><span class="dfl-gname">Lv.${L} ${esc(t.name)}</span><span class="dfl-gpic${t.pet ? '' : ' sheet'}" style="--g:url('${artPath(t.pet ? t.pic : TD_ART.units[i])}')"></span><span class="dfl-gfx">${esc(TOWER_ROLES[i])} · damage ×${TD_STAR[L - 1]}</span></div>`).join('')).join('');
  dflPop(`<h2>Gallery</h2><div class="dfl-list">${rows}</div><p class="dfl-note">Three equal heroes merge into one of the next level.</p>`);
}
