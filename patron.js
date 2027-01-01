'use strict';
// VIP and SVIP (user photos of the reference's VIP room, 2026-11-27: "reward those who pay, not only with extras").
// - VIP 1-10 is free: it rises with Challenge stages cleared (S.exploreCleared, `vipSteps`, 144 = max). Each level is a
//   title with lasting stats (`vipTitles`, through `Patron.bonus` in stats()) and a one-time gift (`vipGift`).
// - SVIP 1-15 is for paying players (user 2026-12-14: "we could invent VIP 15"; the reference has 20, the free VIP stays 10): every EUR 1 of real top-up gives `perEur` 150 points (own number, user 2026-12-14) (`addEur`, called from
//   `Topup.grant`; real payment is NOT connected). Each level raises privileges that are wired into the game
//   (`perks`, read with `perk(s,key)`): EXP bonus, Devour EXP bonus, Daily Blessings x N, Oak Chests per guardian win,
//   boss energy cap, Resource Realm free entries and purchases, extra Boss Sweeps. A per-level "Exclusive Benefits"
//   pack for prisms at a deep discount (once), a daily SVIP gift, the Star Salon (weekly limits), an SVIP badge on the
//   home plate (can be hidden). Optional save field S.patron {xp, vip[], packs[], day, hide, shop{week,b{}}}.
// All numbers are placeholders.
const Patron = {
  perEur: 150,
  // Own ladder (user 2026-12-14: "think it over yourself"): 150 points a EUR, SVIP 9 = 1,000 EUR, 10 = 1,800, 15 = 20,000 EUR.
  // Every level shows what it needs (the reference hides levels above the next one).
  svipSteps: [160, 1600, 3750, 7500, 15000, 30000, 52500, 90000, 150000, 270000, 450000, 750000, 1200000, 1800000, 3000000],
  svipNames: ['Rising Petal', 'Rising Petal', 'Rising Petal', 'Starlit Patron', 'Starlit Patron', 'Starlit Patron', 'Starlit Patron', 'Sunwing Patron', 'Sunwing Patron', 'Sunwing Patron', 'Aurora Sovereign', 'Aurora Sovereign', 'Aurora Sovereign', 'Celestial Sovereign', 'Celestial Sovereign'],
  // value at SVIP 0..15
  perks: {
    exp: { text: n => `EXP Bonus +${n}%`, v: [0, 5, 10, 15, 20, 25, 32, 40, 48, 55, 60, 65, 70, 75, 80, 90] },
    devour: { text: n => `Devour EXP Bonus +${n}%`, v: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 45, 50, 50, 55, 55, 60] },
    checkin: { text: n => `Daily Blessings ${n}× rewards`, v: [1, 1, 2, 2, 2, 3, 3, 4, 5, 5, 5, 5, 6, 6, 6, 7] },
    chests: { text: n => `Oak Chests per guardian win: ${n}`, v: [1, 1, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8] },
    energy: { text: n => `Boss energy cap +${n}%`, v: [0, 2, 4, 6, 6, 8, 8, 10, 12, 12, 15, 16, 18, 20, 22, 25] },
    realmFree: { text: n => `Resource Realms and Treasure Gallop: free runs +${n}`, v: [0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3] },
    soloPlus: { text: n => `Solo Sanctum entries +${n} a day`, v: [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3] },
    expBuy: { text: n => `EXP Forest purchases +${n} a day`, v: [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 5] },
    matBuy: { text: n => `Material dungeon purchases +${n} a day`, v: [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 5, 6] },
    realmBuy: { text: n => `Resource Realm purchase attempts +${n}`, v: [0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3] },
    sweep: { text: n => `Boss Sweeps a day +${n}`, v: [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5] }
  },
  packs: [
    { was: 450, price: 65, items: { setAurora: 4, awakenCore: 6, chest2: 2 } },
    { was: 840, price: 105, items: { setAurora: 6, awakenCore: 10, chest3: 1 } },
    { was: 1250, price: 160, items: { setStar: 3, awakenCore: 12, gearbox: 1 } },
    { was: 2100, price: 255, items: { setStar: 5, awakenCore: 16, gearbox: 2 } },
    { was: 3200, price: 375, items: { setMoon: 2, awakenCore: 20, chest3: 3 } },
    { was: 4700, price: 510, items: { setMoon: 3, setStar: 5, gearbox: 3, compGearStone: 20 } },
    { was: 6300, price: 670, items: { museCard0: 1, wonderCard: 50, setMoon: 4, setSun: 1, awakenCore: 30, compFire: 6 } },
    { was: 8900, price: 860, items: { museCard1: 1, wonderCard: 50, setSun: 2, setMoon: 5, gearbox: 4, backTomePlus: 1 } },
    { was: 18500, price: 1780, items: { museCard2: 1, wonderCard: 50, setSun: 3, awakenCore: 50, chest3: 6 } },
    { was: 24500, price: 2200, items: { museCard3: 1, wonderCard: 60, setSun: 5, awakenCore: 80, gearbox: 8 } },
    { was: 32000, price: 2650, items: { museCard4: 1, wonderCard: 60, setSun: 6, awakenCore: 100, compFire: 12, gearbox: 8 } },
    { was: 42500, price: 3200, items: { museCard5: 1, wonderCard: 60, setSun: 8, awakenCore: 120, compGearStone: 60, chest3: 8 } },
    { was: 56000, price: 3800, items: { museCard6: 1, wonderCard: 80, setSun: 10, awakenCore: 150, backTomePlus: 2, gearbox: 10 } },
    { was: 75500, price: 4750, items: { museCard7: 1, wonderCard: 80, setSun: 12, awakenCore: 180, compFire: 20, chest3: 12 } },
    { was: 98000, price: 5800, items: { museCard8: 1, wonderCard: 80, setSun: 15, awakenCore: 240, backTomePlus: 3, gearbox: 15 } }],
  daily(lv) { return { pearls: 500 * lv, items: { awakenCore: lv, ...(lv >= 4 ? { setAurora: 2 } : {}), ...(lv >= 8 ? { setStar: 1 } : {}), ...(lv >= 12 ? { setMoon: 1 } : {}), ...(lv >= 15 ? { setSun: 1 } : {}) } }; },
  shop: [
    { id: 'ps1', need: 1, item: 'awakenCore', n: 5, price: 40, limit: 5 },
    { id: 'ps2', need: 2, item: 'setAurora', n: 4, price: 60, limit: 5 },
    { id: 'ps3', need: 3, item: 'chest3', n: 1, price: 80, limit: 3 },
    { id: 'ps4', need: 4, item: 'gearbox', n: 1, price: 120, limit: 3 },
    { id: 'ps5', need: 5, item: 'setStar', n: 2, price: 150, limit: 3 },
    { id: 'ps6', need: 7, item: 'setMoon', n: 1, price: 220, limit: 2 },
    { id: 'ps7', need: 9, item: 'setSun', n: 1, price: 380, limit: 1 },
    { id: 'ps8', need: 1, item: 'stam', n: 3, price: 30, limit: 7 },
    { id: 'ps12', need: 11, item: 'setSun', n: 2, price: 680, limit: 2 },
    { id: 'ps13', need: 13, item: 'compFire', n: 5, price: 520, limit: 2 },
    { id: 'ps14', need: 15, item: 'backTomePlus', n: 1, price: 880, limit: 1 }],
  vipSteps: [3, 9, 18, 30, 45, 63, 84, 108, 126, 144],
  vipTitles: ['Wandering Spark', 'Meadow Scout', 'Grove Guardian', 'Cloud Rambler', 'Moonlit Ranger', 'Starbound Seeker', 'Skyward Herald', 'Dawn Warden', 'Crown of Breezes', 'Lord of Wonders'],
  vipStats(lv) { return lv ? { defense: 8 * lv, attackPercent: Math.round(lv * .2 * 100) / 100 } : {}; },
  vipGift(lv) { return { gold: 2000 * lv, items: { awakenCore: lv, chest2: 1 + Math.floor(lv / 3) } }; },
  week(now = Date.now()) { return Math.floor((Math.floor(now / 864e5) + 3) / 7); },
  raw(s) { const p = s.patron || (s.patron = { xp: 0, vip: [], packs: [] }); p.vip ??= []; p.packs ??= []; return p; },
  xp(s) { return s.patron?.xp || 0; },
  level(s) { const x = Patron.xp(s); return Patron.svipSteps.filter(n => x >= n).length; },
  next(s) { return Patron.svipSteps[Patron.level(s)] || null; },
  perk(s, key) { const p = Patron.perks[key]; return p ? p.v[Patron.level(s)] : 0; },
  perkList(lv) { return Object.entries(Patron.perks).filter(([, p]) => p.v[lv] !== p.v[0]).map(([k, p]) => ({ text: p.text(p.v[lv]), up: lv > 0 && p.v[lv] !== p.v[lv - 1] })); },
  addEur(s, eur) { try { const h = typeof document !== 'undefined' && (document.querySelector('#modal[open] h2')?.textContent || document.querySelector('#modal[open] h3')?.textContent); globalThis.TestLog?.buy?.(s, eur, (h || (typeof screen !== 'undefined' ? screen : '')).trim()); } catch { } const p = Patron.raw(s); p.xp = Math.min(1e8, p.xp + Math.round(eur * Patron.perEur)); },
  vipLevel(s) { const n = s.exploreCleared || 0; return Patron.vipSteps.filter(x => n >= x).length; },
  vipClaim(s, lv) {
    const p = Patron.raw(s); if (lv < 1 || lv > Patron.vipLevel(s) || p.vip.includes(lv)) return null;
    p.vip.push(lv); const g = Patron.vipGift(lv); s.gold = (s.gold || 0) + g.gold; for (const [i, n] of Object.entries(g.items)) globalThis.WonderGear?.bagAdd?.(s, i, n); return g;
  },
  buyPack(s, lv) {
    const p = Patron.raw(s), pk = Patron.packs[lv - 1]; if (!pk || lv > Patron.level(s) || p.packs.includes(lv) || (s.scales || 0) < pk.price) return false;
    s.scales -= pk.price; p.packs.push(lv); for (const [i, n] of Object.entries(pk.items)) globalThis.WonderGear?.bagAdd?.(s, i, n); return true;
  },
  dailyReady(s, now = Date.now()) { return Patron.level(s) > 0 && s.patron?.day !== Math.floor(now / 864e5); },
  dailyClaim(s, now = Date.now()) {
    if (!Patron.dailyReady(s, now)) return null; const p = Patron.raw(s), g = Patron.daily(Patron.level(s));
    p.day = Math.floor(now / 864e5); s.pearls = (s.pearls || 0) + g.pearls; for (const [i, n] of Object.entries(g.items)) globalThis.WonderGear?.bagAdd?.(s, i, n); return g;
  },
  // Crafting stones a UTC day (user photo of the reference's Star Salon, 2026-12-10: "one a day at a discount, the next costs
  // more if you want more"): the n-th buy of a ware today costs base x matSteps[n] (-70%, -40%, then full), up to matMax a day.
  mats: [
    { id: 'pm1', need: 1, mat: 'synthesis', n: 1, base: 180 },
    { id: 'pm2', need: 1, mat: 'gem', n: 5, base: 200 },
    { id: 'pm3', need: 1, mat: 'essence', n: 10, base: 200 },
    { id: 'pm4', need: 1, mat: 'stone', n: 100, base: 150 }],
  matSteps: [.3, .6, 1, 1, 1], matMax: 5,
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  matBought(s, id, now = Date.now()) { const m = s.patron?.md; return m?.day === Patron.day(now) ? m.b[id] || 0 : 0; },
  matPrice(s, w, now = Date.now()) { const k = Patron.matBought(s, w.id, now); return k >= Patron.matMax ? null : Math.round(w.base * Patron.matSteps[k]); },
  matBuy(s, id, now = Date.now()) {
    const w = Patron.mats.find(x => x.id === id), price = w && Patron.matPrice(s, w, now); if (!w || price == null || Patron.level(s) < w.need || (s.scales || 0) < price) return false;
    const p = Patron.raw(s), d = Patron.day(now); if (p.md?.day !== d) p.md = { day: d, b: {} };
    const eq = globalThis.WonderGear?.state?.(s); if (!eq) return false; s.equipment = eq;
    s.scales -= price; p.md.b[id] = (p.md.b[id] || 0) + 1; eq.materials[w.mat] = (eq.materials[w.mat] || 0) + w.n; return true;
  },
  shopLeft(s, w, now = Date.now()) { const sh = s.patron?.shop; return w.limit - (sh?.week === Patron.week(now) ? sh.b[w.id] || 0 : 0); },
  shopBuy(s, id, now = Date.now()) {
    const w = Patron.shop.find(x => x.id === id); if (!w || Patron.level(s) < w.need || Patron.shopLeft(s, w, now) < 1 || (s.scales || 0) < w.price) return false;
    const p = Patron.raw(s), wk = Patron.week(now); if (p.shop?.week !== wk) p.shop = { week: wk, b: {} };
    s.scales -= w.price; p.shop.b[id] = (p.shop.b[id] || 0) + 1; globalThis.WonderGear?.bagAdd?.(s, w.item, w.n); return true;
  },
  due(s, now = Date.now()) { const v = Patron.vipLevel(s); return Patron.dailyReady(s, now) || Array.from({ length: v }, (_, i) => i + 1).some(l => !(s.patron?.vip || []).includes(l)); },
  bonus(s) { return Patron.vipStats(Patron.vipLevel(s)); },
  valid(p) {
    const lv = a => Array.isArray(a) && a.length <= Patron.svipSteps.length && a.every(n => Number.isInteger(n) && n >= 1 && n <= Patron.svipSteps.length);
    return p === undefined || !!p && Number.isSafeInteger(p.xp) && p.xp >= 0 && p.xp <= 1e8 && lv(p.vip || []) && lv(p.packs || [])
      && (p.day === undefined || Number.isSafeInteger(p.day)) && (p.hide === undefined || typeof p.hide === 'boolean')
      && (p.shop === undefined || !!p.shop && Number.isSafeInteger(p.shop.week) && !!p.shop.b && Object.entries(p.shop.b).every(([k, n]) => (Patron.shop.some(w => w.id === k) || ['ps9', 'ps10', 'ps11'].includes(k)) && Number.isInteger(n) && n >= 0 && n <= 99))
      && (p.md === undefined || !!p.md && Number.isSafeInteger(p.md.day) && !!p.md.b && Object.entries(p.md.b).every(([k, n]) => Patron.mats.some(w => w.id === k) && Number.isInteger(n) && n >= 0 && n <= Patron.matMax));
  }
};
globalThis.Patron = Patron;

// PATRON_UI ---------------------------------------------------------------------------------------------------------
let patronTab = 'svip', patronPage = 'vip', patronView = 0;   // patronView: the level whose card is open, 0 = the next one
function patronBadge(cls = '') {
  const lv = Patron.level(S); if (!lv || S.patron?.hide) return '';
  return `<span class="pt-badge ${cls}" role="button" onclick="event.stopPropagation();go('patron')"><img src="${artPath('patron-badge')}" alt=""><b>${lv}</b><i>SVIP</i></span>`;
}
// Home: the SVIP emblem sits where the Rank icon was, right of the power plate (user circled the spot). Rankings stay
// in the city drawer and the More menu. With "Hide SVIP badge" the number is not shown.
function patronHome() {
  const lv = Patron.level(S), hide = S.patron?.hide;
  return `<button class="city-rank pt-home ${lv ? '' : 'zero'}" onclick="go('patron')" aria-label="SVIP ${hide ? '' : lv}"><span class="pt-hemb"><img src="${artPath('patron-badge')}" alt="">${hide ? '' : `<b>${lv}</b>`}</span>${hide ? 'VIP' : 'SVIP' + lv}${Patron.due(S) ? '<i class="tp-dot"></i>' : ''}</button>`;
}
// One page for both ladders (2027-01-01): the priestess, the emblem with the level, below it the levels, what the chosen one gives and its pack.
const PT_PERK = { exp: ['EXP', '%'], devour: ['Devour EXP', '%'], checkin: ['Daily Blessings', '×'], chests: ['Oak Chests a boss', ''], energy: ['Boss energy', '%'], realmFree: ['Realm runs', '+'], soloPlus: ['Solo Sanctum', '+'], expBuy: ['Forest to buy', '+'], matBuy: ['Material to buy', '+'], realmBuy: ['Realms to buy', '+'], sweep: ['Boss Sweeps', '+'] };
function ptVal(k, n) { const u = PT_PERK[k][1]; return u === '%' ? n + '%' : u === '×' ? n + '×' : u + n; }
function ptTiles(g) { return (g.gold ? kitSq(uiIcon('gold'), g.gold, '#f0b43a', 'Gold') : '') + (g.pearls ? kitSq(uiIcon('pearl'), g.pearls, '#7fb4ea', 'Moon Pearls') : '') + kitItems(g.items); }
function ptSteps(n, view, mine) { return `<div class="svp-l">${Array.from({ length: n }, (_, i) => i + 1).map(i => `<button class="${i === view ? 'on' : ''}${i <= mine ? ' got' : ''}" aria-pressed="${i === view}" onclick="patronView=${i};showPatron()">${denPlain}${i}</button>`).join('')}</div>`; }
function patronGo(t) { patronTab = t; patronView = 0; showPatron(); }
function showPatron() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const sv = patronTab === 'svip', lv = sv ? Patron.level(S) : Patron.vipLevel(S), p = S.patron || {}, top = sv ? Patron.svipSteps.length : 10;
  const wait = sv ? 0 : Array.from({ length: lv }, (_, i) => i + 1).find(i => !(p.vip || []).includes(i)) || 0, view = Math.min(top, patronView || wait || lv + 1);
  let frame;
  if (sv) {
    const pk = Patron.packs[view - 1], need = Patron.svipSteps[view - 1], bought = (p.packs || []).includes(view), poor = (S.scales || 0) < pk.price;
    const rows = Object.entries(Patron.perks).filter(([, x]) => x.v[view] !== x.v[0]).map(([k, x]) => [PT_PERK[k][0], view > lv && x.v[lv] !== x.v[view] && x.v[lv] ? `${ptVal(k, x.v[lv])}<i class="tri"></i>` : '', ptVal(k, x.v[view]), view > lv && x.v[lv] !== x.v[view]]).sort((a, b) => b[3] - a[3]);
    frame = [`<h2 class="skp-nm">SVIP ${view} · ${Patron.svipNames[view - 1]}</h2>`, kitLine('', fmt(Patron.xp(S)), Patron.xp(S), need, view > lv ? `<button class="twg-b" onclick="topupTab='prisms';topupGo()">${denPlain}Top-up</button>` : ''), ptSteps(top, view, lv), ptRows(rows),
      `<div class="svp-k"><div class="skp-all">${ptTiles(pk)}</div>${bought ? '<span class="twg-done">✓</span>' : lv < view ? `<span class="svp-p"><span>${wico('lock')}</span>${uiIcon('prism')}${fmt(pk.price)}</span>` : `<button class="twg-b cup-b${poor ? ' pale no' : ''}" onclick="patronPack(${view})">${denPlain}${uiIcon('prism')}${fmt(pk.price)}</button>`}</div>`];
  } else {
    const got = (p.vip || []).includes(view), st = Patron.vipStats(view), now = Patron.vipStats(lv), need = Patron.vipSteps[view - 1], f = (k, n) => WonderGear.percentKeys.has(k) ? n + '%' : fmt(n);
    const rows = Object.entries(st).map(([k, n]) => [WonderGear.labels[k] || k, view > lv ? `${f(k, now[k] || 0)}<i class="tri"></i>` : '', f(k, n), view > lv]);
    frame = [`<h2 class="skp-nm">VIP ${view} · ${Patron.vipTitles[view - 1]}</h2>`, kitLine('', 'Stages', S.exploreCleared || 0, need, view > lv ? `<button class="twg-b" onclick="go('cityExplore')">${denPlain}Challenge</button>` : ''), ptSteps(top, view, lv), ptRows(rows),
      `<div class="svp-k"><div class="skp-all">${ptTiles(Patron.vipGift(view))}</div>${got ? '<span class="twg-done">✓</span>' : view <= lv ? `<button class="twg-b" data-mk="1" onclick="patronVip(${view})">${denPlain}Take</button>` : `<span class="svp-p"><span>${wico('lock')}</span></span>`}</div>`];
  }
  const day = Patron.dailyReady(S), vip = Array.from({ length: Patron.vipLevel(S) }, (_, i) => i + 1).some(l => !(p.vip || []).includes(l));
  gmLobby({ id: 'svp twg gml-side pt-room', title: sv ? 'SVIP' : 'VIP', rib: 1, bg: 'patron-banner', back: "go('home')", top: [[uiIcon('prism'), fmt(S.scales || 0)]],
    pic: `<div class="svp-s"><span class="svp-e"><img src="${artPath('patron-badge')}" alt=""><b>${lv}</b></span>${sv ? `<button class="svp-d" ${day ? 'data-mk="1"' : ''} onclick="patronDaily()">${denPlain}${wico('gift')}<small>${day || !lv ? 'Daily gift' : 'Taken'}</small></button>` : ''}</div>`, frame,
    bar: [['crown', 'SVIP', "patronGo('svip')", day, sv], ['medal', 'VIP', "patronGo('vip')", vip, !sv], ['purse', 'Salon', "storeOpen('svip')"]],
    steps: [[uiIcon('prism'), 'SVIP', `Every €1 you top up is ${Patron.perEur} points.`], [wico('swords'), 'VIP is free', 'It grows with every Challenge stage.'], [wico('gift'), 'It stays', 'What a level gives is yours for good.']], foot: 'Settings, Basic: show or hide the number on the main screen.' });
  const l = document.querySelector('#main .svp-l'), on = l?.querySelector?.('.on'); if (on && l.scrollWidth > l.clientWidth + 4) l.scrollLeft = on.offsetLeft - l.clientWidth / 2;
}
function ptRows(rows) { return `<div class="svp-r">${rows.map(([n, was, now, up]) => `<p><span>${n}</span>${was ? `<b>${was}</b>` : ''}<b class="${up ? 'up' : ''}">${now}</b></p>`).join('')}</div>`; }
function patronPack(lv) { if (Patron.buyPack(S, lv)) { save(); showPatron(); } else toast('Not enough prisms.'); }
function patronVip(lv) { if (Patron.vipClaim(S, lv)) { save(); patronView = 0; showPatron(); } }
function patronDaily() { const g = Patron.dailyClaim(S); if (g) { save(); showPatron(); popup(`<div class="ghl-got gqs-p"><h2>Daily gift</h2><div class="gqs-s">${ptTiles(g)}</div><p>For your bag</p></div>`); } else toast(Patron.level(S) ? 'Taken today. The next one comes at 00:00 UTC.' : 'The daily gift comes with SVIP 1.'); }
