'use strict';
// Gems and sigils (2026-12-07, user photos of the reference's Ruby / Sapphire / two engravings in its gem shops): every
// equipment piece has 4 gem sockets (Ruby on offense pieces, Sapphire on defense pieces, the necklace takes both) and 2
// sigil sockets (Emberwyrm offense, Galeray defense). Kinds, stats and bag items live in gear-data.js (`gemKinds`,
// `gemStats`, items gem<K><lv>); a piece keeps its gems in the optional field `sk`. Three of one level make the next.
// Magpie’s Glint (store.js, SHOPS.gems): Lv.1 for Moon Pearls (daily), Lv.4 for prisms (weekly, SVIP 4). All numbers are placeholders.
const Gems = {
  shop: [
    { id: 'pR', item: 'gemR1', cur: 'pearls', price: 1000, limit: 10, per: 'day' },
    { id: 'pS', item: 'gemS1', cur: 'pearls', price: 1000, limit: 10, per: 'day' },
    { id: 'pW', item: 'gemW1', cur: 'pearls', price: 1500, limit: 5, per: 'day' },
    { id: 'pG', item: 'gemG1', cur: 'pearls', price: 1500, limit: 5, per: 'day' },
    { id: 'wR', item: 'gemR4', cur: 'prisms', price: 340, limit: 10, per: 'week', svip: 4 },
    { id: 'wS', item: 'gemS4', cur: 'prisms', price: 340, limit: 10, per: 'week', svip: 4 },
    { id: 'wW', item: 'gemW4', cur: 'prisms', price: 340, limit: 10, per: 'week', svip: 4 },
    { id: 'wG', item: 'gemG4', cur: 'prisms', price: 340, limit: 10, per: 'week', svip: 4 }],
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
let gmKind = 'R', gmLv = 0, gmNew = -1;
const GEM_WORD = { R: 'ATK', S: 'HP', W: 'Crit', G: 'Dodge' };   // what a gem is good for, in one word under it
const GEM_HUE = { R: '#e8536a', S: '#4f86f5', W: '#f0a23e', G: '#4fbd72' };
function gemIcon(code, cls = '') { const p = WonderGear.gemParse(code); return p ? `<span class="gm-ico ${cls}"><img src="${artPath('gem-' + p.g.k + (p.lv >= 4 ? 'b' : 'a'))}" alt=""><em>${p.lv}</em></span>` : ''; }
function gemStatText(code) { const r = WonderGear; return Object.entries(r.gemStats(code)).map(([k, v]) => `${k === 'penetration' ? 'ARP' : r.labels[k] || k} +${r.percentKeys.has(k) ? v + '%' : fmt(v)}`).join(' · '); }
const gemSq = (code, n, fn, cls = '', name = '') => `<button class="twg-t ${cls}" style="--rarity:${GEM_HUE[code[0]]}" aria-label="${esc(name || WonderGear.bagItemById['gem' + code].name)}" onclick="${fn}">${denPlain}${gemIcon(code)}${n ? `<b>${n}</b>` : ''}</button>`;
function gemsView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  Gems.state(S);
  if (smithMode === 'Synthesize') return gemsSynthView();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, sk = piece ? Gems.sockets(piece) : Array(r.gemRules.sockets).fill('');
  // a socket is a square like every thing: the gem in it, or the faint picture of what fits
  const socket = i => { const c = sk[i], sig = i >= r.gemRules.gemSockets, fit = r.gemKinds.find(g => g.sigil === sig && g.slots.includes(fgSlot)), k = c ? c[0] : fit?.k || (sig ? 'W' : 'R');
    return `<button class="twg-t gm-sock ${c ? 'full' : 'free'}${i === gmNew ? ' new' : ''}" style="--rarity:${GEM_HUE[k]}" aria-label="${sig ? 'Sigil' : 'Gem'} socket ${i + 1}" onclick="gemSocketPop(${i})">${denPlain}${c ? gemIcon(c) : `<img src="${artPath('gem-' + k + 'b')}" alt=""><u>+</u>`}</button>`; };
  const sum = {}; for (const c of sk) if (c) for (const [k, v] of Object.entries(r.gemStats(c))) sum[k] = (sum[k] || 0) + v;
  const stats = Object.entries(sum).map(([k, v]) => `<p><span>${r.labels[k] || k}</span><b class="up">+${r.percentKeys.has(k) ? Math.round(v * 100) / 100 + '%' : fmt(Math.round(v))}</b></p>`).join('');
  const rail = r.slots.map(x => { const p = Forge.piece(S, x.id); return fgTile(S, x.id, [p ? Gems.sockets(p).map(c => `<s${c ? ` style="--gc:${GEM_HUE[c[0]]}"` : ''}></s>`).join('') : '', 'dots'], `fgSlot='${x.id}';gemsView()`); });
  const bag = piece ? [...new Set(sk.flatMap((_, i) => Gems.options(S, piece, i)))].sort((a, b) => b.slice(1) - a.slice(1)) : [];
  fgFrame('Gem', 'Embed', { mid: `<div class="gm-orbit">${[0, 1, 2, 3, 4, 5].map(socket).join('')}${fgBig(piece, t)}</div>`, head: fgStep('Gems in ' + fgName(t), sk.filter(Boolean).length + '/6'),
    body: bag.length ? `<div class="frg-bag">${bag.map(c => `<span class="gm-w">${gemSq(c, r.bagCount(S, 'gem' + c), `gemFit('${c}')`)}<em>${GEM_WORD[c[0]]}</em></span>`).join('')}</div>` : `<p class="frg-why"><span>No gems for this piece.</span><button class="get-more" onclick="gemShop()">${denPlain}Get some</button></p>`, stats,
    costs: gmlSide(`<img src="${artPath('gem-Rb')}" alt="">`, 'Magpie', 'gemShop()'), btn: fgPlay('Embed', 'gemQuick(false)', !piece || !Gems.anyBetter(S, piece.uid)), more: `<button class="gml-2" ${Gems.anyBetter(S) ? '' : 'disabled'} onclick="gemQuick(true)">${denPlain}<span>All gear</span></button>` }, rail);
}
const gmSum = () => { const p = Forge.piece(S, fgSlot), o = {}; if (p) for (const c of Gems.sockets(p)) if (c) for (const [k, v] of Object.entries(WonderGear.gemStats(c))) o[k] = (o[k] || 0) + v; return o; };
function gemQuick(all) { const piece = Forge.piece(S, fgSlot); fgDo(() => (all ? Gems.quickAll(S) : piece ? Gems.quick(S, piece.uid) : 0) > 0, gemsView, all ? null : gmSum, 'star'); }
// a gem of the bag is tapped: an empty socket first, else the weakest one it is better than
function gemFit(code) {
  const p = Forge.piece(S, fgSlot); if (!p) return; const sk = Gems.sockets(p), i = sk.map((c, n) => [c ? +c.slice(1) : 0, n]).filter(([lv, n]) => WonderGear.gemFits(code, Gems.slotOf(p), n) && lv < +code.slice(1)).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]?.[1];
  if (i === undefined) return toast('Nothing weaker to replace here.'); gemPut(i, code);
}
function gemSocketPop(i) {
  const r = WonderGear, piece = Forge.piece(S, fgSlot); if (!piece) return; const c = Gems.sockets(piece)[i], sig = i >= r.gemRules.gemSockets, name = `${sig ? 'Sigil' : 'Gem'} socket`, it = o => r.bagItemById['gem' + o];
  const items = [...(c ? [{ art: gemIcon(c), hue: GEM_HUE[c[0]], name: it(c).name, line: gemStatText(c) + '<br>In this socket now', acts: [['Take out', `gemOff(${i})`]] }] : []), ...Gems.options(S, piece, i).map(o => ({ art: gemIcon(o), hue: GEM_HUE[o[0]], n: r.bagCount(S, 'gem' + o), name: it(o).name, line: gemStatText(o), acts: [['Put it in', `gemPut(${i},'${o}')`]] }))];
  if (items.length) return riteSquares({ title: name, items, sel: c && items.length > 1 && +Gems.options(S, piece, i)[0].slice(1) > +c.slice(1) ? 1 : 0 });
  popup(`<h2>${name}</h2><p>Fits: ${r.gemKinds.filter(g => g.sigil === sig && g.slots.includes(Gems.slotOf(piece))).map(g => g.name).join(' or ')}.</p><p>None in the bag.</p><div class="den-actions"><button class="den-gold" onclick="gemShop()">${denPlain}Magpie’s Glint</button></div>`);
}
function gemPut(i, code) { const p = Forge.piece(S, fgSlot); if ($('#modal')?.open) $('#modal').close(); gmNew = i; fgDo(() => !!p && Gems.embed(S, p.uid, i, code), gemsView, gmSum, 'star'); gmNew = -1; }
function gemOff(i) { const p = Forge.piece(S, fgSlot); if (p && Gems.remove(S, p.uid, i)) save(); $('#modal').close(); gemsView(); }
// three of one level make one of the next: the three, the new one big; below it the four kinds and the seven steps
function gemsSynthView() {
  const r = WonderGear, k = gmKind, g = r.gemKind(k), N = r.gemRules.synth, steps = Array.from({ length: r.gemRules.maxLv - 1 }, (_, i) => i + 1), ok = (x, lv) => !Gems.synthWhy(S, x, lv);
  if (!gmLv) gmLv = steps.find(lv => ok(k, lv)) || steps.find(lv => r.bagCount(S, 'gem' + k + lv)) || 1;
  const lv = gmLv, have = r.bagCount(S, 'gem' + k + lv), why = Gems.synthWhy(S, k, lv), to = k + (lv + 1), cost = Gems.synthCost(lv), sq = (c, n, cls = '') => `<span class="twg-t ${cls}" style="--rarity:${GEM_HUE[c[0]]}">${gemIcon(c)}${n ? `<b>${n}</b>` : ''}</span>`;
  fgFrame('Gem', 'Synthesize', { mid: `<div class="gm-syn"><div>${[1, 2, 3].map(i => sq(k + lv, 0, have >= i ? '' : 'miss')).join('')}</div><i class="tri"></i>${sq(to, r.bagCount(S, 'gem' + to), 'frg-big')}</div>`, head: `${N} × <b>Lv.${lv}</b> <i class="tri"></i> 1 × <b class="up">Lv.${lv + 1}</b> ${g.name}`,
    body: `<div class="frg-bag frg-kinds">${r.gemKinds.map(g => `<span class="gm-w">${gemSq(g.k + '4', 0, `gmKind='${g.k}';gmLv=0;gemsView()`, (g.k === k ? 'on' : '') + (steps.some(x => ok(g.k, x)) ? '" data-mk="1' : ''), g.name)}<em>${GEM_WORD[g.k]}</em></span>`).join('')}</div><div class="frg-steps">${steps.map(x => { const n = r.bagCount(S, 'gem' + k + x); return `<span>${gemSq(k + (x + 1), 0, `gmLv=${x};gemsView()`, (x === lv ? 'on' : '') + (ok(k, x) ? '" data-mk="1' : ''))}<em class="${n >= N ? 'ok' : ''}">${n}/${N}</em></span>`; }).join('')}</div>`,
    stats: Object.entries(r.gemStats(to)).map(([s, v]) => `<p><span>${r.labels[s] || s}</span><b class="up">+${r.percentKeys.has(s) ? v + '%' : fmt(v)}</b></p>`).join(''),
    costs: fgCost(`<img src="${artPath('gem-' + k + (lv >= 4 ? 'b' : 'a'))}" alt="">`, have, N) + fgCost(uiIcon('gold'), S.gold || 0, cost), btn: fgPlay('Make one', `gemSynth('${k}',${lv},1)`, !!why), more: `<button class="gml-2" ${steps.some(x => ok(k, x)) ? '' : 'disabled'} onclick="gemSynthAll()">${denPlain}<span>Make all</span></button>` });
}
function gemSynth(k, lv, n) { fgDo(() => Gems.synth(S, k, lv, n), gemsView, () => ({}), 'star'); }
function gemSynthAll() { fgDo(() => { const out = Object.keys(Gems.synthAll(S, gmKind)); if (out.length) gmLv = Math.min(WonderGear.gemRules.maxLv - 1, Math.max(...out) - 1); return out.length > 0; }, gemsView, () => ({}), 'star'); }
function gemShop() { storeOpen('gems', () => forgeGo('Gem', 'Embed')); }
// the wares of Magpie's Glint (store.js)
function gemWares(tab) {
  return Gems.shop.filter(w => w.per === (tab === 'week' ? 'week' : 'day')).map(w => { const code = w.item.slice(3); return shopItem(w.item, { k: w.id, ico: gemIcon(code), hue: GEM_HUE[code[0]], name: WonderGear.bagItemById[w.item].name.replace(/^Lv\.\d+ /, ''), sub: '', left: Gems.left(S, w.id), lim: w.limit, price: w.price, many: true, cur: uiIcon(w.cur === 'pearls' ? 'pearl' : 'prism'), have: (w.cur === 'pearls' ? S.pearls : S.scales) || 0, lock: w.svip && Gems.svip(S) < w.svip ? 'SVIP ' + w.svip : '', buy: () => Gems.buy(S, w.id) || 'Not enough.' }); });
}
function gemsOpen() { forgeGo('Gem', 'Embed'); }
