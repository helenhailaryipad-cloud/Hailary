'use strict';
// Gems and sigils (2026-12-07, user photos of the reference's Ruby / Sapphire / two engravings in its gem shops): every
// equipment piece has 4 gem sockets (Ruby on offense pieces, Sapphire on defense pieces, the necklace takes both) and 2
// sigil sockets (Emberwyrm offense, Galeray defense). Kinds, stats and bag items live in gear-data.js (`gemKinds`,
// `gemStats`, items gem<K><lv>); a piece keeps its gems in the optional field `sk`. Three of one level make the next.
// Gem Shop: Lv.1 for Moon Pearls (daily), Lv.4 for prisms (weekly, SVIP 4). All numbers are placeholders.
const Gems = {
  shop: [
    { id: 'pR', item: 'gemR1', cur: 'pearls', price: 1000, limit: 10, per: 'day' },
    { id: 'pS', item: 'gemS1', cur: 'pearls', price: 1000, limit: 10, per: 'day' },
    { id: 'pW', item: 'gemW1', cur: 'pearls', price: 1500, limit: 5, per: 'day' },
    { id: 'pG', item: 'gemG1', cur: 'pearls', price: 1500, limit: 5, per: 'day' },
    { id: 'wR', item: 'gemR4', cur: 'prisms', price: 368, old: 613, limit: 10, per: 'week', svip: 4 },
    { id: 'wS', item: 'gemS4', cur: 'prisms', price: 368, old: 613, limit: 10, per: 'week', svip: 4 },
    { id: 'wW', item: 'gemW4', cur: 'prisms', price: 368, old: 613, limit: 10, per: 'week', svip: 4 },
    { id: 'wG', item: 'gemG4', cur: 'prisms', price: 368, old: 613, limit: 10, per: 'week', svip: 4 }],
  weekAnchor: Date.UTC(2026, 10, 30),
  day(now) { return Math.floor(now / 864e5); },
  week(now) { return Math.floor((now - Gems.weekAnchor) / (7 * 864e5)); },
  state(s, now = Date.now()) {
    const v = s.gems && typeof s.gems === 'object' ? s.gems : {}, d = Gems.day(now), w = Gems.week(now);
    if (v.day !== d) { v.day = d; v.d = {}; }
    if (v.week !== w) { v.week = w; v.w = {}; }
    v.d = v.d || {}; v.w = v.w || {};
    s.gems = v; return v;
  },
  valid(v) {
    if (v === undefined) return true;
    const cnt = o => !!o && typeof o === 'object' && Object.entries(o).every(([k, n]) => Gems.shop.some(x => x.id === k) && Number.isInteger(n) && n >= 0 && n <= 99);
    return !!v && typeof v === 'object' && Number.isInteger(v.day) && Number.isInteger(v.week) && cnt(v.d) && cnt(v.w);
  },
  sockets(e) { return Array.isArray(e?.sk) && e.sk.length === WonderGear.gemRules.sockets ? e.sk : Array(WonderGear.gemRules.sockets).fill(''); },
  slotOf(e) { return WonderGear.catalog[e.template].slot; },
  // Gem codes in the bag that fit socket n of this piece, best first.
  options(s, e, n) {
    const G = WonderGear, out = [];
    for (const g of G.gemKinds) for (let lv = G.gemRules.maxLv; lv >= 1; lv--) { const c = g.k + lv; if (G.gemFits(c, Gems.slotOf(e), n) && G.bagCount(s, 'gem' + c) > 0) out.push(c); }
    return out.sort((a, b) => Number(b.slice(1)) - Number(a.slice(1)));
  },
  find(s, uid) { const eq = WonderGear.state(s); return { eq, e: eq.items.find(x => x.uid === uid) }; },
  embed(s, uid, n, code) {
    const G = WonderGear, { eq, e } = Gems.find(s, uid);
    if (!e || e.stored || !G.gemFits(code, Gems.slotOf(e), n) || !G.bagTake(s, 'gem' + code, 1)) return false;
    const sk = [...Gems.sockets(e)];
    if (sk[n]) G.bagAdd(s, 'gem' + sk[n], 1);
    sk[n] = code; e.sk = sk; s.equipment = eq; return true;
  },
  remove(s, uid, n) {
    const G = WonderGear, { eq, e } = Gems.find(s, uid);
    if (!e || !Gems.sockets(e)[n]) return false;
    const sk = [...Gems.sockets(e)]; G.bagAdd(s, 'gem' + sk[n], 1); sk[n] = '';
    if (sk.every(c => !c)) delete e.sk; else e.sk = sk;
    s.equipment = eq; return true;
  },
  // Quick Embed: every socket of the piece gets the best fitting gem of the bag when it is better than the one inside.
  quick(s, uid) {
    const { e } = Gems.find(s, uid); if (!e) return 0; let n = 0;
    for (let i = 0; i < WonderGear.gemRules.sockets; i++) {
      const best = Gems.options(s, e, i)[0], cur = Gems.sockets(e)[i];
      if (best && (!cur || Number(best.slice(1)) > Number(cur.slice(1))) && Gems.embed(s, uid, i, best)) n++;
    }
    return n;
  },
  // does any worn piece have a better gem waiting in the bag? (nothing is changed)
  anyBetter(s, one) {
    const eq = WonderGear.state(s);
    return (one ? [one] : Object.values(eq.equipped)).some(uid => { const { e } = Gems.find(s, uid); if (!e) return false; const now = Gems.sockets(e);
      return Array.from({ length: WonderGear.gemRules.sockets }, (_, i) => i).some(i => { const best = Gems.options(s, e, i)[0]; return best && (!now[i] || Number(best.slice(1)) > Number(now[i].slice(1))); }); });
  },
  quickAll(s) { const eq = WonderGear.state(s); let n = 0; for (const uid of Object.values(eq.equipped)) if (uid) n += Gems.quick(s, uid); return n; },
  synthCost(lv) { return WonderGear.gemRules.synthGold[lv] || 0; },
  synthWhy(s, k, lv) {
    const G = WonderGear;
    if (lv >= G.gemRules.maxLv) return 'Highest level';
    if (G.bagCount(s, 'gem' + k + lv) < G.gemRules.synth) return 'Need ' + G.gemRules.synth;
    if ((s.gold || 0) < Gems.synthCost(lv)) return 'Not enough gold';
    return '';
  },
  synth(s, k, lv, times = 1) {
    const G = WonderGear; let made = 0;
    while (made < times && !Gems.synthWhy(s, k, lv)) { G.bagTake(s, 'gem' + k + lv, G.gemRules.synth); s.gold -= Gems.synthCost(lv); G.bagAdd(s, 'gem' + k + (lv + 1), 1); made++; }
    return made;
  },
  // Synthesize all of one kind, from the lowest level up (a new Lv.2 can join the next Lv.3).
  synthAll(s, k) { const out = {}; for (let lv = 1; lv < WonderGear.gemRules.maxLv; lv++) { const m = Gems.synth(s, k, lv, 999); if (m) out[lv + 1] = m; } return out; },
  synthDue(s) { return WonderGear.gemKinds.some(g => { for (let lv = 1; lv < WonderGear.gemRules.maxLv; lv++) if (!Gems.synthWhy(s, g.k, lv)) return true; return false; }); },
  embedDue(s) {
    const eq = WonderGear.state(s);
    return Object.values(eq.equipped).some(uid => { const e = eq.items.find(x => x.uid === uid); if (!e) return false; return Gems.sockets(e).some((c, i) => { const b = Gems.options(s, e, i)[0]; return b && (!c || Number(b.slice(1)) > Number(c.slice(1))); }); });
  },
  due(s) { return Gems.embedDue(s) || Gems.synthDue(s); },
  ware(id) { return Gems.shop.find(x => x.id === id); },
  left(s, id, now = Date.now()) { const w = Gems.ware(id), v = Gems.state(s, now); return w.limit - ((w.per === 'week' ? v.w : v.d)[id] || 0); },
  svip(s) { return typeof Patron !== 'undefined' ? Patron.level(s) : 0; },
  buyWhy(s, id, n = 1, now = Date.now()) {
    const w = Gems.ware(id); if (!w) return 'Unknown';
    if (w.svip && Gems.svip(s) < w.svip) return 'Needs SVIP ' + w.svip;
    if (Gems.left(s, id, now) < n) return 'Sold out';
    const have = w.cur === 'pearls' ? (s.pearls || 0) : (s.scales || 0);
    if (have < w.price * n) return 'Not enough ' + (w.cur === 'pearls' ? 'Moon Pearls' : 'prisms');
    return '';
  },
  buy(s, id, n = 1, now = Date.now()) {
    if (Gems.buyWhy(s, id, n, now)) return false;
    const w = Gems.ware(id), v = Gems.state(s, now), box = w.per === 'week' ? v.w : v.d;
    if (w.cur === 'pearls') s.pearls -= w.price * n; else s.scales -= w.price * n;
    box[id] = (box[id] || 0) + n; WonderGear.bagAdd(s, w.item, n); return true;
  },
};
globalThis.Gems = Gems;

// GEMS_UI ---------------------------------------------------------------------------------------------------------
let gmKind = 'R';
function gemIcon(code, cls = '') { const p = WonderGear.gemParse(code); return p ? `<span class="gm-ico ${cls}"><img src="${artPath('gem-' + p.g.k + (p.lv >= 4 ? 'b' : 'a'))}" alt=""><em>${p.lv}</em></span>` : ''; }
function gemCurIco(cur) { return `<img class="gm-cur-ico" src="${artPath(cur === 'pearls' ? 'ui-pearl' : 'ui-prism')}" alt="">`; }
function gemStatText(code) { const r = WonderGear; return Object.entries(r.gemStats(code)).map(([k, v]) => `${k === 'penetration' ? 'ARP' : r.labels[k] || k} +${r.percentKeys.has(k) ? v + '%' : fmt(v)}`).join(' · '); }
function gemsView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  Gems.state(S);
  if (smithMode === 'Synthesize') return gemsSynthView();
  if (smithMode === 'Gem Shop') return gemsShopView();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, sk = piece ? Gems.sockets(piece) : [];
  const socket = i => {
    const c = sk[i], sig = i >= r.gemRules.gemSockets, opt = piece ? Gems.options(S, piece, i) : [], up = opt[0] && (!c || Number(opt[0].slice(1)) > Number(c.slice(1)));
    return `<button class="gm-sock s${i} ${sig ? 'sig' : ''} ${c ? 'full' : ''}" onclick="gemSocketPop(${i})">${denPlain}${c ? gemIcon(c) : '<b>+</b>'}${up ? '<i class="gm-dot"></i>' : ''}<small>${c ? 'Lv.' + c.slice(1) : sig ? 'Sigil' : 'Gem'}</small></button>`;
  };
  const sum = {};
  for (const c of sk) if (c) for (const [k, v] of Object.entries(r.gemStats(c))) sum[k] = (sum[k] || 0) + v;
  const stats = Object.entries(sum).map(([k, v]) => `<p><span>${r.labels[k] || k}</span><b class="up">+${r.percentKeys.has(k) ? Math.round(v * 100) / 100 + '%' : fmt(Math.round(v))}</b></p>`).join('') || '<p class="gm-none">No gems in this piece yet. Tap a socket.</p>';
  const rail = r.slots.map(x => { const p = Forge.piece(S, x.id), n = p ? Gems.sockets(p).filter(Boolean).length : 0, due = p && Gems.sockets(p).some((c, i) => { const b = Gems.options(S, p, i)[0]; return b && (!c || Number(b.slice(1)) > Number(c.slice(1))); }); return fgTile(S, x.id, [p ? n + '/6' + (due ? ' ●' : '') : 'Empty', due ? 'warn' : n ? 'ok' : ''], `fgSlot='${x.id}';gemsView()`); });
  fgFrame('Gem', 'Embed', `<h3 class="fg-name">${t ? esc(t.name.replace(/ Ascendant \d+/, '')) : 'No piece worn'}</h3><div class="fg-aw gm-stats">${stats}</div>
   <p class="fg-note">Round = gems, diamond = sigils. They stay with the piece.</p>`,
    `<div class="gm-orbit">${Array.from({ length: r.gemRules.sockets }, (_, i) => socket(i)).join('')}<span class="fg-big" style="--q:${piece ? r.gearRanks[r.gearRank(piece)].color : '#9ab'}">${t ? gearArt(t) + '<b>T' + t.tier + '</b>' : '<em>Empty</em>'}</span></div>`, rail,
    `<button class="fg-go" onclick="gemQuick(false)">${denPlain}Quick Embed</button><button class="fg-all" onclick="gemQuick(true)">${denPlain}Embed all gear</button>`);
}
function gemQuick(all) {
  const piece = Forge.piece(S, fgSlot), n = all ? Gems.quickAll(S) : piece ? Gems.quick(S, piece.uid) : 0;
  if (n) { save(); toast(n + ' gem' + (n > 1 ? 's' : '') + ' embedded.'); } else toast('No better gems in the bag. Synthesize or visit the Gem Shop.');
  gemsView();
}
function gemSocketPop(i) {
  const r = WonderGear, piece = Forge.piece(S, fgSlot); if (!piece) return;
  const c = Gems.sockets(piece)[i], opt = Gems.options(S, piece, i), sig = i >= r.gemRules.gemSockets;
  const kinds = r.gemKinds.filter(g => g.sigil === sig && g.slots.includes(Gems.slotOf(piece))).map(g => g.name).join(' or ');
  const rows = opt.map(o => `<button class="gm-row" onclick="gemPut(${i},'${o}')">${denPlain}${gemIcon(o)}<span><b>${esc(r.bagItemById['gem' + o].name)}</b><small>${gemStatText(o)}</small></span><em>×${r.bagCount(S, 'gem' + o)}</em></button>`).join('');
  popup(`<h2>${sig ? 'Sigil' : 'Gem'} socket ${sig ? i - r.gemRules.gemSockets + 1 : i + 1}</h2><p class="gm-sub">Fits: ${kinds}</p>
   ${c ? `<div class="gm-cur">${gemIcon(c)}<span><b>${esc(r.bagItemById['gem' + c].name)}</b><small>${gemStatText(c)}</small></span><button class="gm-off" onclick="gemOff(${i})">${denPlain}Remove</button></div>` : ''}
   <div class="gm-list">${rows || '<p class="gm-none">No fitting ' + (sig ? 'sigils' : 'gems') + ' in the bag.</p>'}</div>
   <div class="den-actions"><button class="den-gold" onclick="$('#modal').close();smithTab('Gem','Gem Shop')">${denPlain}Gem Shop</button></div>`);
  $('#modal').classList.add('bw-pop', 'gm-pop');
}
function gemPut(i, code) { const p = Forge.piece(S, fgSlot); if (p && Gems.embed(S, p.uid, i, code)) { save(); toast(WonderGear.bagItemById['gem' + code].name + ' embedded.'); } $('#modal').close(); gemsView(); }
function gemOff(i) { const p = Forge.piece(S, fgSlot); if (p && Gems.remove(S, p.uid, i)) { save(); toast('Back in the bag.'); } $('#modal').close(); gemsView(); }
function gemsSynthView() {
  const r = WonderGear, g = r.gemKind(gmKind);
  const tabs = r.gemKinds.map(x => `<button class="${x.k === gmKind ? 'on' : ''}" onclick="gmKind='${x.k}';gemsView()">${denPlain}${gemIcon(x.k + '4')}<span>${esc(x.name)}</span>${(() => { for (let lv = 1; lv < r.gemRules.maxLv; lv++) if (!Gems.synthWhy(S, x.k, lv)) return '<i class="gm-dot"></i>'; return ''; })()}</button>`).join('');
  const rows = Array.from({ length: r.gemRules.maxLv - 1 }, (_, j) => {
    const lv = j + 1, have = r.bagCount(S, 'gem' + g.k + lv), why = Gems.synthWhy(S, g.k, lv), can = Math.min(Math.floor(have / r.gemRules.synth), Math.floor((S.gold || 0) / Math.max(1, Gems.synthCost(lv))));
    return `<div class="gm-syn ${why ? '' : 'ok'}">${gemIcon(g.k + lv)}<b class="${have < 3 ? 'low' : ''}">${have}/3</b><i>➜</i>${gemIcon(g.k + (lv + 1))}<span><small>${gemStatText(g.k + (lv + 1))}</small><small>${uiIcon('gold')}${fmt(Gems.synthCost(lv))}</small></span>${why ? `<button class="off" disabled>${denPlain}${why}</button>` : `<button onclick="gemSynth('${g.k}',${lv},1)">${denPlain}×1</button>${can > 1 ? `<button onclick="gemSynth('${g.k}',${lv},${can})">${denPlain}×${can}</button>` : ''}`}</div>`;
  }).join('');
  fgFrame('Gem', 'Synthesize', `<div class="gm-tabs">${tabs}</div><div class="gm-synlist">${rows}</div>
   <p class="fg-note">Three gems of one level make one of the next.</p>
   <button class="fg-go" onclick="gemSynthAll()">${denPlain}Synthesize all ${esc(g.name)}</button>`);
}
function gemSynth(k, lv, n) { const m = Gems.synth(S, k, lv, n); if (m) { save(); resultShow({ title: 'Synthesized!', body: `<div class="bag-gains">${bagGain({ kind: 'item', id: 'gem' + k + (lv + 1), n: m })}</div>`, buttons: [['Confirm', 'gold', '']], win: true }); } gemsView(); }
function gemSynthAll() {
  const out = Gems.synthAll(S, gmKind), keys = Object.keys(out);
  if (!keys.length) { toast('Nothing to synthesize yet.'); return; }
  save(); resultShow({ title: 'Synthesized!', body: `<div class="bag-gains">${keys.map(lv => bagGain({ kind: 'item', id: 'gem' + gmKind + lv, n: out[lv] })).join('')}</div>`, buttons: [['Confirm', 'gold', '']], win: true }); gemsView();
}
function gemsShopView() {
  const r = WonderGear, card = w => {
    const why = Gems.buyWhy(S, w.id), left = Gems.left(S, w.id), it = r.bagItemById[w.item];
    return `<button class="gm-ware ${why && why !== 'Sold out' && !why.startsWith('Not enough') ? 'lock' : ''}" onclick="gemWare('${w.id}')">${denPlain}${w.svip ? `<em class="gm-sv">SVIP ${w.svip}</em>` : ''}${w.old ? `<em class="gm-off40">-${Math.round((1 - w.price / w.old) * 100)}%</em>` : ''}<b>${esc(it.name)}</b>${gemIcon(w.item.slice(3))}<small>Limited: ${left}/${w.limit}</small><span class="gm-price">${gemCurIco(w.cur)}${fmt(w.price)}</span></button>`;
  };
  fgFrame('Gem', 'Gem Shop', `<h3 class="fg-name">Daily · Moon Pearls</h3><div class="gm-shop">${Gems.shop.filter(w => w.per === 'day').map(card).join('')}</div>
   <h3 class="fg-name">Weekly · prisms <small>new on Monday</small></h3><div class="gm-shop">${Gems.shop.filter(w => w.per === 'week').map(card).join('')}</div>`);
}
function gemWare(id) {
  const r = WonderGear, w = Gems.ware(id), it = r.bagItemById[w.item], why = Gems.buyWhy(S, id);
  bagCard(gemIcon(w.item.slice(3)), bagHue(it.rarity), it.name, it.kind, r.bagCount(S, w.item), it.text + '<br><br>Price: ' + fmt(w.price) + (w.cur === 'pearls' ? ' Moon Pearls' : ' prisms') + ' · ' + Gems.left(S, id) + '/' + w.limit + (w.per === 'week' ? ' this week' : ' today') + '.',
    why ? `<button class="den-gold off" disabled>${denPlain}${why}</button>` : `<button class="den-gold" onclick="gemBuy('${id}',1)">${denPlain}Buy 1</button>` + (Gems.buyWhy(S, id, 5) ? '' : `<button class="den-gold" onclick="gemBuy('${id}',5)">${denPlain}Buy 5</button>`));
}
function gemBuy(id, n) { if (Gems.buy(S, id, n)) { save(); toast('Bought ' + n + ' × ' + WonderGear.bagItemById[Gems.ware(id).item].name + '.'); } $('#modal').close(); gemsView(); }
function gemsOpen() { forgeGo('Gem', 'Embed'); }
