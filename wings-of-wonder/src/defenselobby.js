// Castle Defense lobby (2026-12-09, user photos of the reference's CastleDef start screen: title and Start, a bottom bar
// Rewards / Rankings / Gift Pack / Gallery, "Ranking Rewards" and "Single Match Point Rewards" pop-ups, the pass
// "Gifts from Sky" with Base / Advanced / Premium columns, a hero Gallery). Own names, own art and numbers.
// Rules `DefLobby` (pure); UI below DEFLOBBY_UI. The week (UTC, Monday 00:00, `anchor`) counts: the best single run's
// points (Single Match Point Rewards, claimed by hand), the TOTAL points of every run (the pass track). Advanced
// (EUR 1.09) and Premium (EUR 5.49) are real-money passes: payment is NOT connected, so the price opens an info card;
// `?debug=1` has a test purchase. Premium and Advanced hold materials only (never showpiece looks).
// Second photo set (same day): the lobby has "Remaining chance(s) n/2" with a + (the attempt card, here the Grove Ticket),
// chances come back at 00:00 (full), 12:00 and 18:00 local time (+1 each, up to 2 stored; tickets may go above), "My Point /
// My Rank", a rules window, a Premium badge (the Grove Gifts pass) and Gift Pack = six Event Packs (EUR 1.09 ... 104.99, one
// of each a week) of three card kinds. Four cards help inside a run (Recruit: +1 hero pick, Reshuffle: free hero refresh,
// Insight: free skill refresh, Rally: mend the crystal), each with a limit per run; unused cards stay in the bag.
// Optional save `S.deflobby {week, best, total, pts[], base[], adv[], prem[], hasAdv, hasPrem, c, g, pk[]}` (`DefLobby.valid`).
// All numbers are placeholders.
'use strict';
const DefLobby = {
  anchor: Date.UTC(2026, 10, 30),
  weekMs: 6048e5,
  // single run points (the run's score: 10 x wave per defeated foe, boss 200)
  ptsTiers: [
    [1000, { gold: 5000, items: { exp1: 5, stonebag: 2 } }],
    [3000, { items: { chest1: 3, shardbag: 1, tdTicket: 1 } }],
    [7000, { items: { petTreat: 10, essence: 3 } }],
    [14000, { items: { chest2: 2, wish: 2 } }],
    [25000, { items: { ascendShard: 3, relicDust: 10 } }],
    [40000, { items: { chest3: 2, ascendShard: 4 } }]
  ],
  // pass track: the week's total points; one base reward, one Advanced reward, two Premium rewards
  rows: [
    { at: 3000, base: { items: { exp1: 6 } }, adv: { items: { stonebag: 3 } }, prem: { items: { chest1: 3, shardbag: 1 } } },
    { at: 8000, base: { items: { gold1: 4, tdTicket: 1 } }, adv: { items: { petTreat: 10 } }, prem: { items: { essence: 4, wish: 1 } } },
    { at: 15000, base: { items: { stonebag: 4 } }, adv: { items: { badgeOre: 6 } }, prem: { items: { chest2: 2, rebirthStone: 1 } } },
    { at: 25000, base: { items: { chest1: 4 } }, adv: { items: { ascendShard: 2 } }, prem: { items: { chest2: 3, relicDust: 10 } } },
    { at: 40000, base: { items: { gold2: 3 } }, adv: { items: { wingPlume: 6 } }, prem: { items: { chest3: 2, wish: 3 } } },
    { at: 60000, base: { items: { chest2: 2 } }, adv: { items: { wish: 3 } }, prem: { items: { chest3: 4, petegg: 1 } } }
  ],
  maxChances: 2,
  hours: [0, 12, 18],
  // inside a run: item id -> uses allowed per run
  cards: { tdRecruit: 3, tdReshuffle: 6, tdInsight: 6, tdRally: 2 },
  packs: [
    { name: 'Event Pack I', eur: 1.09, hot: true, items: { tdTicket: 6 } },
    { name: 'Event Pack II', eur: 5.49, hot: true, items: { tdTicket: 6, tdReshuffle: 10 } },
    { name: 'Event Pack III', eur: 15.99, hot: true, items: { tdTicket: 6, tdReshuffle: 10, tdRecruit: 3 } },
    { name: 'Event Pack IV', eur: 20.99, items: { tdTicket: 7, tdReshuffle: 13, tdRecruit: 3 } },
    { name: 'Event Pack V', eur: 54.99, items: { tdTicket: 20, tdReshuffle: 33, tdRecruit: 10 } },
    { name: 'Event Pack VI', eur: 104.99, items: { tdTicket: 39, tdReshuffle: 66, tdRecruit: 19 } }
  ],
  passes: {
    adv: { name: 'Advanced', eur: 1.09, value: 7000, back: 60 },
    prem: { name: 'Premium', eur: 5.49, value: 29000, back: 300 }
  },
  week(now = Date.now()) { return Math.floor((now - this.anchor) / this.weekMs); },
  ends(now = Date.now()) { return this.anchor + (this.week(now) + 1) * this.weekMs; },
  fresh(w, now) { return { week: w, best: 0, total: 0, pts: [], base: [], adv: [], prem: [], hasAdv: false, hasPrem: false, c: this.maxChances, g: now, pk: [] }; },
  state(s, now = Date.now()) {
    const w = this.week(now);
    if (!s.deflobby) s.deflobby = this.fresh(w, now);
    else if (s.deflobby.week !== w) { const c = s.deflobby.c, g = s.deflobby.g; s.deflobby = this.fresh(w, now); if (c !== undefined) { s.deflobby.c = c; s.deflobby.g = g; } }
    const v = s.deflobby;
    if (v.c === undefined) { v.c = this.maxChances; v.g = now; } if (!v.pk) v.pk = [];
    this.tick(v, now); return v;
  },
  // chances come back at the listed local hours: 00:00 refills to the stored maximum, the others add one (never above it)
  tick(v, now) {
    if (!(v.g > 0) || v.g > now) { v.g = now; return; }
    const d = new Date(v.g); d.setHours(0, 0, 0, 0);
    for (let n = 0; d.getTime() <= now && n < 400; n++, d.setDate(d.getDate() + 1)) {
      for (const h of this.hours) {
        const t = new Date(d); t.setHours(h, 0, 0, 0); const ms = t.getTime();
        if (ms > v.g && ms <= now) { if (h === 0) v.c = Math.max(v.c, this.maxChances); else if (v.c < this.maxChances) v.c++; }
      }
    }
    v.g = now;
  },
  chances(s, now = Date.now()) { return this.state(s, now).c; },
  take(s, now = Date.now()) { const v = this.state(s, now); if (v.c <= 0) return false; v.c--; return true; },
  bagN(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : 0; },
  useTickets(s, n, now = Date.now()) {
    const v = this.state(s, now), k = Math.min(Math.floor(n), this.bagN(s, 'tdTicket'));
    if (!(k > 0)) return 0;
    globalThis.WonderGear.bagTake(s, 'tdTicket', k); v.c = Math.min(9999, v.c + k); return k;
  },
  buyPack(s, k, now = Date.now()) {
    const v = this.state(s, now), p = this.packs[k];
    if (!p || v.pk.includes(k)) return null;
    v.pk.push(k); for (const [id, n] of Object.entries(p.items)) globalThis.WonderGear?.bagAdd?.(s, id, n);
    return p.items;
  },
  cardWhy(g, id) {
    if (!g || g.ended) return 'Run is over';
    if ((g.cards?.[id] || 0) >= this.cards[id]) return 'Limit reached';
    if (id === 'tdRecruit') return g.perk ? 'Choose a skill first' : '';
    if (id === 'tdReshuffle') return g.perk ? 'Choose a skill first' : '';
    if (id === 'tdInsight') return g.perk ? '' : 'No skill choice open';
    if (id === 'tdRally') return g.hp >= g.hpMax ? 'Crystal is whole' : '';
    return '';
  },
  recoverText() { return this.maxChances + ' chances a day · back at 12:00 and 18:00'; },
  practiceNote() { return '<p class="wr-practice">Practice run: no chances were left. Chances come back at 00:00, 12:00 and 18:00 (local time); a Grove Ticket adds one.</p>'; },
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
    if (v.c !== undefined && !int(v.c, 9999)) return false;
    if (v.g !== undefined && !(Number.isFinite(v.g) && v.g >= 0 && v.g <= 1e15)) return false;
    if (v.pk !== undefined && !(Array.isArray(v.pk) && v.pk.length <= this.packs.length && new Set(v.pk).size === v.pk.length && v.pk.every(k => int(k, this.packs.length - 1)))) return false;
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
function dflPrism() { return typeof prismIcon === 'function' ? prismIcon() : uiIcon('prism'); }
function dflGains(g) {
  if (typeof bagArtVars === 'function') bagArtVars();
  return (g.gold ? bagGain({ kind: 'gold', n: g.gold }) : '')
    + (g.prisms ? `<span class="bag-gain" style="--rarity:#a35ee8">${dflPrism()}<b>+${fmt(g.prisms)}</b><small>Prisms</small></span>` : '')
    + Object.entries(g.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('');
}
function dflClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function dflDebug() { return typeof wowTestPay === 'function' && wowTestPay(); }
let dflQty = 1, dflPause = false;
function dflRank() { return typeof arcadeMine === 'function' && ARCADE.game(ARCADE.slot()) === 'defense' ? (arcadeMine().rank || 0) : 0; }
function showDefenseLobby() {
  const now = Date.now(), v = DefLobby.state(S, now), due = DefLobby.due(S, now), c = v.c;
  const best = S.defenseClear ? clockText(S.defenseClear) : '—', rank = dflRank();
  const md = tdMode();
  const nav = [['Rewards', 'gift', "dflRewards('pts')", DefLobby.readyPts(v).length > 0], ['Rankings', 'ranking', 'dflRankings()', false],
    ['Gift Pack', 'chest', 'dflPacks()', false], ['Gallery', 'star', 'dflGallery()', false]];
  const navHtml = `<div class="dfl-nav">${nav.map(([n, ic, act, dot]) => `<button onclick="${act}">${denPlain}${dot ? '<i class="dfl-dot"></i>' : ''}${uiIcon(ic)}<span>${n}</span></button>`).join('')}</div>`;
  const top = `<div class="dfl-top"><button class="dfl-back" data-back aria-label="Back" onclick="${dflPage === 'pass' ? "dflGo('home')" : "go('games')"}">‹</button>
    <span class="dfl-time">${wico('time')} <b>${dflClock(DefLobby.ends(now) - now)}</b></span><span class="dfl-chip">${dflPrism()}${fmt(S.scales || 0)}</span></div>`;
  let body;
  if (dflPage === 'pass') body = dflPassPage(v);
  else body = `<div class="dfl-side"><button class="dfl-round" onclick="dflRules()" aria-label="Rules">${denPlain}?</button>
      <button class="dfl-prembadge" onclick="dflGo('pass')">${denPlain}${DefLobby.readyPass(v).length ? '<i class="dfl-dot"></i>' : ''}${uiIcon('laurel')}<span>Premium</span></button></div>
    <div class="dfl-center">
      <h1 class="dfl-title">Guard the Grove</h1><small class="dfl-sub">Castle Defense · ${TD_WAVES} waves</small>
      <div class="dfl-plate"><span>My points: <b>${fmt(v.total)}</b></span><span>My Rank: <b>${rank || '—'}</b></span></div>
      <div class="dfl-stats"><div><small>Best run</small><b>${fmt(v.best)}</b><em>points</em></div><div><small>Fastest clear</small><b>${best}</b><em>20 waves</em></div></div>
      <div class="dfl-chances">Chances today: <b class="${c ? '' : 'none'}">${c}/${DefLobby.maxChances}</b><button onclick="dflTicketPop()" aria-label="Use a Grove Ticket">${denPlain}+${DefLobby.bagN(S, 'tdTicket') ? '<i class="dfl-dot"></i>' : ''}</button></div>
      <div class="dfl-modes">${Object.keys(TD_MODES).map(k => `<button class="${md === k ? 'on' : ''}" onclick="dflMode('${k}')">${denPlain}<b>${TD_MODES[k].name}</b></button>`).join('')}</div>
      <small class="dfl-modeline">${TD_MODES[md].line}</small>
      ${S.defRun ? `<button class="dfl-start dfl-cont" onclick="dflStart(true)">${denPlain}<b>Continue</b><small>Wave ${S.defRun.w + 1} · ${TD_MODES[S.defRun.m].name}</small></button>` : ''}<button class="dfl-start ${S.defRun ? 'dfl-new' : ''}" onclick="dflStart()">${denPlain}<b>${S.defRun ? 'New run' : 'Start'}</b>${md === 'kid' ? '<small>Kids mode</small>' : c ? '' : '<small>No chances left · practice run</small>'}</button>
      ${due ? '<button class="dfl-claim" onclick="dflClaimAll()">' + denPlain + 'Claim all rewards</button>' : ''}</div>`;
  $('#main').innerHTML = `<section class="dfl-room p-${dflPage}"><img class="dfl-bg" src="${artPath('td2-cover')}" alt="">${top}${body}${navHtml}</section>`;
}
function dflGo(p) { dflPage = p; showDefenseLobby(); }
function dflStart(cont = false, ok = false) {
  if (!cont && S.defRun && !ok) { const kid = tdMode() === 'kid', c = DefLobby.state(S).c; return sureAsk('Start a new run?', [['lose', `Your open run at wave ${S.defRun.w + 1}. It pays nothing.`], kid ? null : ['know', c ? `A new run takes a chance of today (${c} left).` : 'No chances left today: a new run is practice.']], 'New run', () => dflStart(false, true), { no: 'Keep it' }); }
  dflPage = 'home'; defResume = !!cont; if (cont && S.defRun) { try { localStorage.setItem('wow-def-mode', S.defRun.m); } catch (e) {} } openScreen('defense'); }
function dflMode(k) { try { localStorage.setItem('wow-def-mode', k); } catch (e) {} showDefenseLobby(); }
function dflRules() {
  const pic = (n, w = 64, h = 64) => `<span class="dfr-pic td2" style="width:${w}px;height:${h}px;${td2CardBg(n, w, h)}"></span>`;
  howPop('How to play', [
    [pic('slug-walk', 92, 64), 'Stop the zombies', 'They walk to your gate.'],
    [pic('dwarf-1-shoot', 28, 40) + '<i>+</i>' + pic('dwarf-1-shoot', 28, 40) + '<i>=</i>' + pic('dwarf-2-shoot', 34, 48), 'Merge heroes', 'Two alike make a stronger one.'],
    [pic('goblin-1-shoot', 56, 60) + '<span class="dfr-coin"></span>', 'Win coins', 'Every cleared wave pays. Buy new cards.']],
    DefLobby.recoverText(), [['Kids', 'just for fun'], ['Normal', 'daily rewards'], ['Ranked', 'fastest 20 waves wins']]);
}
function dflTicketPop() {
  const have = DefLobby.bagN(S, 'tdTicket'); dflQty = Math.max(1, Math.min(dflQty, have || 1));
  dflPop(`<h2>Item Use</h2><div class="dfl-item">${bagIcon('tdTicket')}<b>Grove Ticket</b><small>You have ${have}</small></div><p class="dfl-note">Use to add chances to Castle Defense.</p>
    ${have ? `<div class="dfl-step"><span>Amount:</span><button onclick="dflStep(-1)">${denPlain}−</button><b>${dflQty}</b><button onclick="dflStep(1)">${denPlain}+</button><button onclick="dflStep(99)">${denPlain}Max</button></div>
    <button class="dfl-price" onclick="dflUse()">${denPlain}Use</button>` : `<button class="dfl-price" onclick="$('#modal').close();dflPacks()">${denPlain}Get tickets</button>`}`);
}
function dflStep(d) { const have = DefLobby.bagN(S, 'tdTicket'); dflQty = d === 99 ? have : Math.max(1, Math.min(have, dflQty + d)); dflTicketPop(); }
function dflUse() {
  const k = DefLobby.useTickets(S, dflQty); if (!k) return;
  save(); $('#modal').close?.(); showDefenseLobby(); toast('+' + k + ' chance' + (k === 1 ? '' : 's'));
}
function dflPacks() {
  const v = DefLobby.state(S);
  const rows = DefLobby.packs.map((p, k) => {
    const got = v.pk.includes(k);
    return `<div class="dfl-pack"><div class="dfl-phd"><b>${p.name}</b><small>Event Purchase Limit: ${got ? 1 : 0}/1</small></div><div class="dfl-prow2"><div class="dfl-gains">${dflGains({ items: p.items })}</div>
      <button class="dfl-pbuy${got ? ' got' : ''}" ${got ? 'disabled' : ''} onclick="dflPackAsk(${k})">${denPlain}${got ? 'Bought' : euro(p.eur)}${p.hot && !got ? '<i>Hot</i>' : ''}</button></div></div>`;
  }).join('');
  dflPop(`<h2>Gift Pack</h2><div class="dfl-list">${rows}</div><p class="dfl-note">Tickets add chances; Recruit and Reshuffle cards help during a run.</p>`);
}
function dflPackAsk(k) {
  const p = DefLobby.packs[k];
  dflPop(`<h2>${p.name}</h2><div class="dfl-gains">${dflGains({ items: p.items })}</div>
    <button class="dfl-price" onclick="dflPackBuy(${k})">${denPlain}${euro(p.eur)}</button>
    <p class="dfl-small">Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>`);
}
function dflPackBuy(k) {
  if (!dflDebug()) { toast('Payment is not connected yet'); return; }
  const g = DefLobby.buyPack(S, k); if (!g) return;
  if (typeof cuPaid === 'function') cuPaid(DefLobby.packs[k].eur);
  save(); dflPacks(); if (screen === 'defenseLobby') showDefenseLobby(); toast(DefLobby.packs[k].name + ' bought');
}
// ---- inside a run: the Cards window (button beside x2)
function defenseCards() {
  const g = game; if (!g || g.kind !== 'defense' || g.ended) return;
  const rows = Object.keys(DefLobby.cards).map(id => {
    const it = WonderGear.bagItemById[id], n = DefLobby.bagN(S, id), used = g.cards?.[id] || 0, max = DefLobby.cards[id], why = n ? DefLobby.cardWhy(g, id) : 'None in the bag';
    return `<div class="dfl-card"><span class="dfl-cico">${bagIcon(id)}</span><div><b>${it.name}</b><small>${it.text.replace(/^Castle Defense: /, '').replace(/^./, c => c.toUpperCase())}</small><em>Owned ${n} · used ${used}/${max} this run</em></div>
      <button ${why ? 'disabled' : ''} onclick="defenseCardUse('${id}')">${denPlain}Use</button></div>${why && n ? `<p class="dfl-why">${why}</p>` : ''}`;
  }).join('');
  if (!dflPause) { dflPause = !gamePaused; if (dflPause) { gamePaused = true; $('#modal').addEventListener('close', () => { if (dflPause) { dflPause = false; gamePaused = false; } }, { once: true }); } }
  dflPop(`<h2>Cards</h2><div class="dfl-list">${rows}</div><p class="dfl-note">The run waits while this window is open. Get cards in the Gift Pack and Rewards.</p>`);
}
function defenseCardUse(id) {
  const g = game; if (!g || g.kind !== 'defense' || DefLobby.bagN(S, id) < 1 || DefLobby.cardWhy(g, id)) return;
  let ok = false;
  if (id === 'tdRecruit') { g.hand.push(tdCardRoll(g)); ok = true; }
  else if (id === 'tdReshuffle') ok = defenseRefresh(g, true);
  else if (id === 'tdInsight') ok = defensePerkRefresh(g, true);
  else if (id === 'tdRally') { g.hp = Math.min(g.hpMax, g.hp + 4); ok = true; }
  if (!ok) return;
  WonderGear.bagTake(S, id, 1); (g.cards ??= {})[id] = (g.cards[id] || 0) + 1; save();
  updateDefenseHUD(); defenseCards();
}
function dflClaimAll() {
  const g = DefLobby.claimAll(S); if (!g) return;
  save(); wallet(); showDefenseLobby();
  resultShow({ title: 'Rewards!', kicker: 'Castle Defense', win: true, stars: 3, body: `<div class="bag-gains">${dflGains(g)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function dflPassPage(v) {
  const cell = (tr, r, k) => {
    const open = DefLobby.has(v, tr), ok = v.total >= r.at, got = v[tr].includes(k);
    const act = got ? '' : open && ok ? ` onclick="dflPassClaim('${tr}',${k})"` : '';
    return `<div class="dfl-cell ${tr}${got ? ' got' : ''}${open && ok && !got ? ' ready' : ''}"${act}>${open ? '' : '<i class="dfl-lock">' + wico('lock') + '</i>'}<div class="dfl-gains">${dflGains(r[tr])}</div>${got ? '<i class="dfl-tick">✓</i>' : ''}</div>`;
  };
  const rows = DefLobby.rows.map((r, k) => `<div class="dfl-prow${v.total >= r.at ? ' on' : ''}">${cell('base', r, k)}<span class="dfl-at"><b>${fmt(r.at)}</b></span>${cell('adv', r, k)}${cell('prem', r, k)}</div>`).join('');
  const p = DefLobby.passes;
  return `<div class="dfl-pass"><h1 class="dfl-ptitle">Grove Gifts</h1>
    <div class="dfl-phead"><span>Base</span><span></span><span>Advanced${v.hasAdv ? ' ✓' : ' ' + wico('lock')}</span><span>Premium${v.hasPrem ? ' ✓' : ' ' + wico('lock')}</span></div>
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
    <h3>Rewards for your points now</h3><div class="dfl-gains">${dflGains(now) || '<small>Nothing yet: play for points first.</small>'}</div>
    <p class="dfl-ret">Returned at once after purchase ${dflPrism()} <b>${p.back}</b></p>
    <p class="dfl-ret">Only for this week: it ends in ${dflClock(DefLobby.ends(Date.now()) - Date.now())}.</p>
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
  dflPop(`<h2>Rankings</h2><p class="dfl-note">Castle Defense is not the featured game right now. Its ranking opens in ${dflClock(ARCADE.nextStart('defense') - Date.now())}. Your fastest clear so far: <b>${S.defenseClear ? clockText(S.defenseClear) : '—'}</b>.</p><p class="dfl-note">Rankings are by the fastest time to clear all ${TD_WAVES} waves in Ranked mode. The other adventurers are simulated (AI).</p>`);
}
function dflGallery() {
  const rows = TOWERS.map((t, i) => [1, 2, 3, 4, 5].map(L => `<div class="dfl-gal"><span class="dfl-gname" style="color:${t.color}">Lv.${L} ${esc(t.name)}</span><span class="dfl-gpic td2" style="${td2CardBg(TD_HEROES[i] + '-' + L + '-shoot', 54, 54)}"></span><span class="dfl-gfx">${esc(TOWER_ROLES[i])}${t.damage ? ' · power ×' + TD_STAR[L - 1] : ''}</span></div>`).join('')).join('');
  dflPop(`<h2>Gallery</h2><div class="dfl-list">${rows}</div><p class="dfl-note">Two equal heroes merge into one of the next level, up to level 5.</p>`);
}
