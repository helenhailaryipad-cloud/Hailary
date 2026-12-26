// General Store (2026-12-02): the home icon "Shop" had no screen behind it. Screen `shop`:
// - Market (first tab): six wares for gold and two for prisms, drawn each UTC day from existing bag items, the same for the
//   whole day (seeded by the day and the refresh count); one gold ware is "Today's discount" at -50%; a small free gift once
//   a UTC day; Refresh redraws all eight for gold (200, 400, 800 ... up to `refreshMax` 5 a day). Optional save field
//   `S.store {day, b{slot:n}, refresh, gift}` (`Store.valid`).
// - Shops: one light card per shop the game already has (its currency balance, a red dot when something can be bought);
//   a card OPENS that shop, and its Back button returns here (`storeRet`, a capture-phase click on `[data-back]`).
// Rules first (pure), UI below STORE_UI. Own names and wording. All numbers are placeholders.
const Store = {
  goldSlots: 6, prismSlots: 2,
  off: .5,                                 // today's discount
  refreshBase: 200, refreshMax: 5,         // gold for the first refresh of the day, doubling
  // [bag item, count, gold price, limit a day]
  pool: [
    ['exp1', 5, 600, 3], ['exp2', 1, 1500, 2], ['chest1', 2, 900, 3], ['chest2', 1, 2400, 2], ['stam', 1, 1200, 2],
    ['wish', 1, 1800, 3], ['stonebag', 2, 800, 3], ['shardbag', 1, 1400, 2], ['essence', 2, 1600, 2], ['gembox', 1, 3000, 1],
    ['petTreat', 10, 1200, 3], ['badgeOre', 3, 1500, 2], ['wingPlume', 3, 1800, 2], ['evoOre', 2, 2000, 2], ['awakenCore', 2, 2200, 2],
    ['setAurora', 2, 2000, 2], ['relicDust', 5, 2500, 2], ['spiritEmber', 3, 2400, 2], ['sealbag', 1, 1600, 2], ['ascendShard', 1, 2600, 2],
    ['titanKey', 1, 2800, 1], ['matMount', 2, 1500, 2], ['matElf', 2, 1500, 2], ['matCloak', 2, 1500, 2], ['matBack', 2, 1500, 2], ['matFootprint', 2, 1500, 2], ['matTail', 2, 1500, 2],
    ['compStone', 2, 2200, 2], ['charmDust', 5, 1500, 2], ['charmMist', 5, 1500, 2], ['charmSun', 1, 3000, 1]
  ],
  // [bag item, count, prisms, limit a day]
  prismPool: [['chest3', 1, 90, 1], ['petegg', 1, 60, 1], ['mythPlume', 1, 80, 1], ['wingQuill', 1, 70, 1], ['divineSpark', 1, 90, 1],
    ['rebirthStone', 1, 60, 1], ['relicChest', 1, 120, 1], ['enchantScroll', 2, 50, 2], ['gearbox', 1, 80, 1]],
  // Material Market (2026-12-12, user: "materials are bought with bought currency; without top-ups you can play, only at the
  // slowest pace, limiting yourself in everything"): every core material is always on sale for PRISMS (the currency bought
  // with money), `matMax` a UTC day each; the n-th buy of the day costs price x matSteps[n]. [bag item, count, prisms]
  mats: [['stonebag', 2, 15], ['ascendShard', 1, 30], ['awakenCore', 2, 20], ['evoOre', 2, 20], ['enchantScroll', 2, 30], ['divineSpark', 1, 60],
    ['setAurora', 2, 20], ['setStar', 1, 60], ['petTreat', 10, 15], ['badgeOre', 3, 15], ['rebirthStone', 1, 40], ['spiritEmber', 3, 25],
    ['mythPlume', 1, 60], ['wingPlume', 3, 20], ['wingQuill', 1, 50], ['relicDust', 5, 20], ['compStone', 2, 25], ['compDust', 5, 20],
    ['compGearStone', 3, 30], ['compFire', 1, 40], ['matElf', 5, 15], ['matMount', 5, 15], ['matCloak', 5, 15], ['matBack', 5, 15],
    ['matFootprint', 5, 15], ['matTail', 5, 15], ['sfEssence', 10, 20], ['hwEssence', 10, 20], ['agEssence', 10, 20], ['paEssence', 10, 20],
    ['rxEssence', 10, 20], ['sdStone', 2, 40],
    ['mkStone1', 5, 20], ['mkStone2', 2, 30], ['frmDawn', 5, 20], ['frmMoon', 2, 30], ['vnDew', 5, 20], ['vnBloom', 2, 30]],
  // EXP Potions (2026-12-14, the reference's Spinel Shop): unlimited, [bag item, prisms]
  // all three for prisms (user 2026-12-14: "1.5, 2, 3 together, for prisms")
  potions: [['expPot15', 88], ['expPot2', 288], ['expPot3', 888]],
  potBuy(s, i, n = 1) { const w = this.potions[i]; if (!w) return { ok: false, why: 'Not on sale.' }; n = Math.max(1, Math.min(99, n | 0)); const p = w[1] * n, k = w[2] === 'pearls' ? 'pearls' : 'scales'; if ((s[k] || 0) < p) return { ok: false, why: k === 'pearls' ? 'Not enough Moon Pearls.' : 'Not enough prisms.' }; s[k] -= p; globalThis.WonderGear?.bagAdd?.(s, w[0], n); return { ok: true, id: w[0], n, price: p }; },
  matMax: 5, matSteps: [1, 1, 1.5, 2, 3],
  // the free gift of the day, in turn by UTC day number
  gifts: [{ gold: 300, items: { exp1: 2 } }, { gold: 300, items: { stonebag: 1 } }, { gold: 200, items: { petTreat: 5 } },
    { gold: 400, items: { chest1: 1 } }, { gold: 300, items: { shardbag: 1 } }, { gold: 200, items: { stam: 1 } }, { gold: 500, items: { exp1: 1 } }],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  dayNo(now = Date.now()) { return Math.floor(now / 864e5); },
  ends(now = Date.now()) { return (this.dayNo(now) + 1) * 864e5; },
  // a small seeded generator (mulberry32 over a string hash)
  rng(key) {
    let h = 2166136261; for (const c of String(key)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  },
  // the save part, reset at 00:00 UTC
  state(s, now = Date.now()) {
    const today = this.day(now);
    let v = s.store;
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.day !== today) v = s.store = { day: today, b: {}, refresh: 0, gift: false };
    if (!v.b || typeof v.b !== 'object') v.b = {};
    v.refresh = Number.isInteger(v.refresh) ? v.refresh : 0; v.gift = !!v.gift;
    return v;
  },
  pick(list, n, rng) { const pool = list.slice(), out = []; while (out.length < n && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]); return out; },
  // today's eight wares (the same all day until a refresh)
  wares(s, now = Date.now()) {
    const v = this.state(s, now), rng = this.rng(v.day + '|' + v.refresh);
    const gold = this.pick(this.pool, this.goldSlots, rng), prism = this.pick(this.prismPool, this.prismSlots, rng), deal = Math.floor(rng() * gold.length);
    const ware = (w, cur, i, off) => {
      const slot = (cur === 'gold' ? 'g' : 'p') + i, full = w[2], price = off ? Math.round(full * (1 - this.off) / 10) * 10 : full;
      return { slot, id: w[0], n: w[1], cur, full, price, off, limit: w[3], left: Math.max(0, w[3] - (v.b[slot] || 0)) };
    };
    return gold.map((w, i) => ware(w, 'gold', i, i === deal)).concat(prism.map((w, i) => ware(w, 'prisms', i, false)));
  },
  ware(s, slot, now = Date.now()) { return this.wares(s, now).find(w => w.slot === slot) || null; },
  have(s, cur) { return cur === 'gold' ? s.gold || 0 : s.scales || 0; },
  why(s, slot, now = Date.now()) {
    const w = this.ware(s, slot, now);
    if (!w) return 'Not on sale today.';
    if (w.left < 1) return 'Sold out for today.';
    if (this.have(s, w.cur) < w.price) return w.cur === 'gold' ? 'Not enough gold.' : 'Not enough prisms.';
    return '';
  },
  buy(s, slot, now = Date.now()) {
    const why = this.why(s, slot, now); if (why) return { ok: false, why };
    const w = this.ware(s, slot, now), v = this.state(s, now);
    if (w.cur === 'gold') s.gold -= w.price; else s.scales -= w.price;
    v.b[slot] = (v.b[slot] || 0) + 1;
    globalThis.WonderGear?.bagAdd?.(s, w.id, w.n);
    return { ok: true, id: w.id, n: w.n, cur: w.cur, price: w.price };
  },
  matList() { const B = globalThis.WonderGear?.bagItemById || {}; return this.mats.map((w, i) => ({ i, id: w[0], n: w[1], base: w[2] })).filter(w => B[w.id]); },
  matWare(s, i, now = Date.now()) {
    const w = this.matList().find(x => x.i === i); if (!w) return null;
    const got = this.state(s, now).b['m' + i] || 0, left = Math.max(0, this.matMax - got);
    return { ...w, got, left, price: left ? Math.ceil(w.base * this.matSteps[got] / 5) * 5 : 0 };
  },
  matWhy(s, i, now = Date.now()) {
    const w = this.matWare(s, i, now);
    if (!w) return 'Not on sale.'; if (w.left < 1) return 'Sold out for today.'; if ((s.scales || 0) < w.price) return 'Not enough prisms.'; return '';
  },
  matBuy(s, i, now = Date.now()) {
    const why = this.matWhy(s, i, now); if (why) return { ok: false, why };
    const w = this.matWare(s, i, now); s.scales -= w.price; this.state(s, now).b['m' + i] = w.got + 1;
    globalThis.WonderGear?.bagAdd?.(s, w.id, w.n);
    return { ok: true, id: w.id, n: w.n, price: w.price };
  },
  refreshCost(s, now = Date.now()) { const v = this.state(s, now); return v.refresh >= this.refreshMax ? 0 : this.refreshBase * 2 ** v.refresh; },
  refresh(s, now = Date.now()) {
    const v = this.state(s, now), cost = this.refreshCost(s, now);
    if (!cost) return { ok: false, why: 'No refreshes left today.' };
    if ((s.gold || 0) < cost) return { ok: false, why: 'Not enough gold.' };
    s.gold -= cost; v.refresh++; for (const k of Object.keys(v.b)) if (k[0] !== 'm') delete v.b[k];
    return { ok: true, cost };
  },
  gift(now = Date.now()) { return this.gifts[this.dayNo(now) % this.gifts.length]; },
  claimGift(s, now = Date.now()) {
    const v = this.state(s, now); if (v.gift) return null;
    const g = this.gift(now); v.gift = true; s.gold = (s.gold || 0) + g.gold;
    for (const [id, n] of Object.entries(g.items)) globalThis.WonderGear?.bagAdd?.(s, id, n);
    return g;
  },
  due(s, now = Date.now()) { const v = s.store; return !(v && v.day === this.day(now) && v.gift); },
  valid(v) {
    if (v === undefined) return true;
    const max = Math.max(this.matMax, ...this.pool.concat(this.prismPool).map(w => w[3]));
    return !!v && typeof v === 'object' && !Array.isArray(v) && /^\d{4}-\d{2}-\d{2}$/.test(v.day)
      && !!v.b && typeof v.b === 'object' && !Array.isArray(v.b)
      && Object.entries(v.b).every(([k, n]) => new RegExp('^(g[0-' + (this.goldSlots - 1) + ']|p[0-' + (this.prismSlots - 1) + ']|m\\d{1,2})$').test(k) && Number.isInteger(n) && n >= 0 && n <= max)
      && Number.isInteger(v.refresh) && v.refresh >= 0 && v.refresh <= this.refreshMax && typeof v.gift === 'boolean';
  }
};
globalThis.Store = Store;
if (typeof module !== 'undefined') module.exports = { Store };

// --------------------------------------------------------------------------------------------------------- STORE_UI
// Light full-screen room: top bar (Back home, title, gold / prisms), the painted banner with the red panda shopkeeper,
// tabs Market / All Shops. Market: gift row, refresh row, eight ware cards; a tap opens the item card (Buy there).
let storeTab = 'market', storeRet = '';
const STORE_SHORT = v => v >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'K' : fmt(v);
function storeTry(f, d = false) { try { return f(); } catch { return d; } }
// Every shop of the game: [id, name, where, currency icon, balance, red dot, open, screen it opens on]
function storeShops() {
  const g = WonderGear;
  const prisms = () => S.scales || 0;
  return [
    { id: 'contest', name: 'Contest Shop', where: 'Sky Contest', cur: 'Contest medals', ico: () => { warArtVars(); return warIcon(3); }, bal: () => g.contestState(S).medals,
      dot: () => { const v = g.contestState(S); return g.contestShop.some(w => v.medals >= w.price && g.wareLeft(S, 'contest', w) > 0); }, open: () => contestGo('Shop'), screen: 'cityContest' },
    { id: 'honor', name: 'Honor Shop', where: 'Sky Arena', cur: 'Honor', ico: () => ladderHonor(), bal: () => S.arena?.honor || 0,
      dot: () => !!S.arena && Ladder.shop.some(w => (S.arena.honor || 0) >= w[1] && Ladder.shopLeft(S, w[0]) > 0),
      open: () => { go('cityGameplay'); playSection = 3; ladderPage = 'shop'; cityGameplay(); }, screen: 'cityGameplay' },
    { id: 'guild', name: 'Guild Shop', where: 'Guild', cur: 'Guild coins', ico: () => { guildArtVars(); return gldIcon(5); }, bal: () => g.guildState(S)?.coins || 0,
      note: () => g.guildState(S) ? '' : 'Join a guild first',
      dot: () => { const v = g.guildState(S); return !!v && g.guildShop.some(w => v.lv >= w.lv && (v.bought[w.id] || 0) < w.limit && v.coins >= w.price); }, open: () => guildGo('Shop'), screen: 'cityGuild' },
    { id: 'trail', name: 'Wayfarer Shop', where: 'Wayfarer Quests', cur: 'Wayfarer Coins', ico: () => trailCoin(), bal: () => Trail.state(S).coins || 0,
      dot: () => { const v = Trail.state(S); return Array.isArray(v.shop) && v.shop.some(w => !w.sold && (v.coins || 0) >= w.price); }, open: () => { trailPage = 'shop'; go('cityTrail'); }, screen: 'cityTrail' },
    { id: 'mark', name: 'Mark Shop', where: 'Summon', cur: 'Spirit Marks', ico: () => { summonArtVars(); return markIcon('r'); }, bal: () => { const m = g.summonState(S).marks; return m.r + m.e + m.s; },
      dot: () => g.familiars.some(p => !S.owned?.includes(p.id) && storeTry(() => { const o = g.markOffer(S, p.id); return !!o && !o.why; })), open: () => summonGo('Shop'), screen: 'citySummon' },
    { id: 'dust', name: 'Dust Shop', where: 'Star Rites', cur: 'Stardust', ico: () => riteIcon(15), bal: () => Rites.state(S).dust || 0,
      dot: () => (Rites.state(S).dust || 0) >= Rites.dust.pull, open: () => { riteView = 'altar'; go('rites'); riteMore(); }, screen: 'rites' },
    { id: 'cloud', name: 'Cloud Shop', where: 'Cloud War', cur: 'Cloud Tokens', ico: () => cloudTokenIcon(), bal: () => g.cloudState(S).tokens || 0,
      dot: () => { const v = g.cloudState(S); return g.cloudShop.some(w => v.tokens >= w.price && g.wareLeft(S, 'cloud', w) > 0); }, open: () => storePopShop(cloudShopShow), screen: '' },
    { id: 'talent', name: 'Talent Shop', where: 'Pets · Pet Talent', cur: 'Talent seals', ico: () => { petArtVars(); return denIcon('misc', 0, 4, 1); }, bal: () => g.talentState(S).seals || 0,
      dot: () => (g.talentState(S).seals || 0) >= g.talentBook, open: () => petOpen('TalentShop'), screen: 'cityPet' },
    { id: 'svip', name: 'SVIP Shop', where: 'VIP & SVIP', cur: 'Prisms', ico: () => uiIcon('prism'), bal: prisms,
      note: () => Patron.level(S) ? '' : 'Opens at SVIP 1',
      dot: () => Patron.shop.some(w => Patron.level(S) >= w.need && Patron.shopLeft(S, w) > 0 && prisms() >= w.price), open: () => { patronPage = 'shop'; go('patron'); }, screen: 'patron' },
    { id: 'secret', name: 'Secret Shop', where: 'Star Rites', cur: 'Prisms', ico: () => uiIcon('prism'), bal: prisms,
      dot: () => { const v = Rites.state(S); return Rites.packs.some((p, i) => !v.ev.packs.includes(i) && prisms() >= p); }, open: () => riteShop(), screen: 'rites' },
    { id: 'helper', name: "Helper's Exchange", where: 'Ally Help', cur: 'Help Badges', ico: () => allyBadgeIcon(), bal: () => AllyHelp.badges(S),
      dot: () => AllyHelp.shopDue(S), open: () => allyHelpOpen('shop', 'shop'), screen: 'allyHelp' },
    { id: 'furniture', name: 'Furniture', where: 'The Yard', cur: 'Gold, pearls, prisms', ico: () => `<img src="${artPath('yard-f-armchair')}" alt="" style="width:100%;height:100%;object-fit:contain">`, bal: () => S.gold || 0,
      note: () => typeof unlockOfCall === 'function' && unlockOfCall("yardOpen('shop')") ? 'Opens at Lv. 20' : '', dot: () => false, open: () => { yardOpen('shop'); if (screen === 'yard') ydShop('sea'); }, screen: 'yard' },
    { id: 'bazaar', name: 'Prism Bazaar', where: 'Top-up', cur: 'Moon Pearls', ico: () => typeof pearlIcon === 'function' ? pearlIcon() : uiIcon('prism'), bal: () => S.pearls || 0,
      dot: () => !!Topup.festDue?.(S), open: () => { topupTab = 'prisms'; go('topup'); }, screen: 'topup' }
  ];
}
// a shop that is only a pop-up opens over the Store; the Store redraws when it closes
function storePopShop(f) { f(); const m = $('#modal'); m?.addEventListener?.('close', () => { if (screen === 'shop') showStore(); }, { once: true }); }
function storeOpen(id) {
  const x = storeShops().find(k => k.id === id); if (!x) return;
  storeRet = ''; x.open(); if (x.screen && screen === x.screen) storeRet = x.screen;
}
// Back on a shop opened from here comes back to the Store (once); leaving that screen any other way forgets it.
function storeLeave(id) { if (id !== storeRet) storeRet = ''; }
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('click', e => {
  if (!storeRet || screen !== storeRet || !e.target?.closest?.('[data-back]')) return;
  e.preventDefault(); e.stopImmediatePropagation(); storeRet = ''; go('shop');
}, true);
function storeGo(tab) { storeTab = tab; showStore(); }
function storeWareTile(w) {
  const i = WonderGear.bagItemById[w.id], cur = w.cur === 'gold' ? uiIcon('gold') : uiIcon('prism'), can = w.left > 0 && Store.have(S, w.cur) >= w.price;
  return `<button class="gs-ware${w.left < 1 ? ' out' : ''}${w.off ? ' deal' : ''}" style="--rarity:${bagHue(i.rarity)}" onclick="storeWare('${w.slot}')" aria-label="${esc(i.name)}">${denPlain}
    ${w.off ? `<em class="gs-deal">Today's discount</em>` : ''}<span class="gs-wico">${bagIcon(w.id)}${w.n > 1 ? `<b>×${w.n}</b>` : ''}</span>
    <strong>${esc(i.name)}</strong><small>Left ${w.left}/${w.limit}</small>
    <span class="gs-price${can ? '' : ' low'}">${cur}${w.off ? `<s>${fmt(w.full)}</s>` : ''}<b>${fmt(w.price)}</b>${w.off ? `<i>-${Math.round(Store.off * 100)}%</i>` : ''}</span>
    ${w.left < 1 ? '<i class="gs-sold">Sold out</i>' : ''}</button>`;
}
function storeMatTile(w) {
  const i = WonderGear.bagItemById[w.id], can = w.left > 0 && (S.scales || 0) >= w.price;
  return `<button class="gs-ware${w.left < 1 ? ' out' : ''}" style="--rarity:${bagHue(i.rarity)}" onclick="storeMat(${w.i})" aria-label="${esc(i.name)}">${denPlain}
    <span class="gs-wico">${bagIcon(w.id)}${w.n > 1 ? `<b>×${w.n}</b>` : ''}</span><strong>${esc(i.name)}</strong><small>Left ${w.left}/${Store.matMax}</small>
    ${w.left ? `<span class="gs-price${can ? '' : ' low'}">${uiIcon('prism')}<b>${fmt(w.price)}</b></span>` : '<i class="gs-sold">Sold out</i>'}</button>`;
}
function storePotTile(i) {
  const [id, price, cur] = Store.potions[i], it = WonderGear.bagItemById[id], pl = cur === 'pearls', can = ((pl ? S.pearls : S.scales) || 0) >= price, ic = pl ? `<img class="gs-pearl" src="${artPath('ui-pearl')}" alt="">` : uiIcon('prism');
  return `<button class="gs-ware" style="--rarity:${bagHue(it.rarity)}" onclick="storePot(${i})" aria-label="${esc(it.name)}">${denPlain}
    <span class="gs-wico">${bagIcon(id)}</span><strong>${esc(it.name)}</strong><small>Unlimited · 1 hour</small>
    <span class="gs-price${can ? '' : ' low'}">${ic}<b>${fmt(price)}</b></span></button>`;
}
function storePot(i) {
  const [id, price, cur] = Store.potions[i], it = WonderGear.bagItemById[id], pl = cur === 'pearls', why = ((pl ? S.pearls : S.scales) || 0) < price ? (pl ? 'Not enough Moon Pearls.' : 'Not enough prisms.') : '', ic = pl ? `<img class="gs-pearl" src="${artPath('ui-pearl')}" alt="">` : uiIcon('prism');
  popup(`<div class="den-item gs-card"><div class="den-item-head bag-head" style="--rarity:${bagHue(it.rarity)}">${bagIcon(id)}<div><b>${esc(it.name)}</b><small>Type: <u>${esc(it.kind)}</u></small><small>You have: ${fmt(WonderGear.bagCount(S, id))}</small></div></div>
    <h3>◆ Item Description</h3><p>${it.text}</p><p class="gs-cline">Unlimited purchase. Use it from the Bag.</p>
    ${why ? `<p class="den-why">${why}</p>` : ''}
    <div class="den-actions"><button class="den-gold" ${why ? 'disabled' : ''} onclick="storePotBuy(${i})">${denPlain}Buy · ${ic}${fmt(price)}</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'gs-pop');
}
function storePotBuy(i) { const r = Store.potBuy(S, i); if (!r.ok) { toast(r.why); return; } save(); $('#modal')?.close?.(); if (screen === 'shop') showStore(); }
function storeMat(i) {
  const w = Store.matWare(S, i); if (!w) return;
  const it = WonderGear.bagItemById[w.id], why = Store.matWhy(S, i);
  popup(`<div class="den-item gs-card"><div class="den-item-head bag-head" style="--rarity:${bagHue(it.rarity)}">${bagIcon(w.id)}<div><b>${esc(it.name)}${w.n > 1 ? ' ×' + w.n : ''}</b><small>Type: <u>${esc(it.kind)}</u></small><small>You have: ${fmt(WonderGear.bagCount(S, w.id))}</small></div></div>
    <h3>◆ Item Description</h3><p>${it.text}</p>
    <p class="gs-cline">Left today: <b>${w.left}/${Store.matMax}</b>${w.left > 1 ? ` · next after this: ${uiIcon('prism')}${fmt(Math.ceil(w.base * Store.matSteps[w.got + 1] / 5) * 5)}` : ''}</p>
    ${why ? `<p class="den-why">${why}</p>` : ''}
    <div class="den-actions"><button class="den-gold" ${why ? 'disabled' : ''} onclick="storeMatBuy(${i})">${denPlain}Buy · ${uiIcon('prism')}${fmt(w.price || 0)}</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'gs-pop');
}
function storeMatBuy(i) { const r = Store.matBuy(S, i); if (!r.ok) { toast(r.why); return; } save(); $('#modal')?.close?.(); if (screen === 'shop') showStore(); }
function storeClock() { const ms = Math.max(0, Store.ends() - Date.now()), h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4); return h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function showStore() {
  bagArtVars?.();
  const v = Store.state(S), wares = Store.wares(S), gift = Store.gift(), cost = Store.refreshCost(S);
  let body = '';
  if (storeTab === 'market') {
    const tiles = [`<span class="gs-gtile">${uiIcon('gold')}<b>${fmt(gift.gold)}</b></span>`].concat(Object.entries(gift.items).map(([id, n]) => `<span class="gs-gtile" style="--rarity:${bagHue(WonderGear.bagItemById[id].rarity)}">${bagIcon(id)}<b>×${n}</b></span>`)).join('');
    body = `<div class="gs-gift${v.gift ? ' got' : ''}"><div class="gs-gtxt"><b>Daily gift</b><small>${v.gift ? 'Taken · a new gift at 00:00 UTC' : 'Free once a day'}</small></div><div class="gs-gtiles">${tiles}</div>
        ${v.gift ? '<i class="gs-stamp">Claimed</i>' : `<button class="gs-gold" onclick="storeGift()">${denPlain}Claim</button>`}${v.gift ? '' : '<i class="gs-dot"></i>'}</div>
      <div class="gs-restock"><span>New stock in <b>${storeClock()}</b></span><button class="gs-refresh" ${cost ? '' : 'disabled'} onclick="storeRefresh()">${denPlain}${cost ? `Refresh ${uiIcon('gold')}${fmt(cost)}` : 'Refresh'}<small>${Store.refreshMax - v.refresh}/${Store.refreshMax} left</small></button></div>
      <h3 class="gs-head">Wares for gold</h3><div class="gs-grid">${wares.filter(w => w.cur === 'gold').map(storeWareTile).join('')}</div>
      <h3 class="gs-head">Prism corner</h3><div class="gs-grid two">${wares.filter(w => w.cur === 'prisms').map(storeWareTile).join('')}</div>`;
  } else if (storeTab === 'mats') {
    body = `<p class="gs-note">${Store.matMax} of each a day. From the 3rd one the price grows.</p>
      <h3 class="gs-head">EXP Potions · no limit</h3><div class="gs-grid">${Store.potions.map((w, i) => storePotTile(i)).join('')}</div>
      <h3 class="gs-head">Materials</h3><div class="gs-grid">${Store.matList().map(m => storeMatTile(Store.matWare(S, m.i))).join('')}</div>`;
  } else {
    body = `<p class="gs-note">Every shop in the Sky Garden. Tap one to go there; Back brings you here.</p><div class="gs-shops">${storeShops().map(x => {
      const dot = storeTry(x.dot), note = x.note ? storeTry(x.note, '') : '';
      return `<button class="gs-shop" onclick="storeOpen('${x.id}')">${denPlain}<span class="gs-sico">${storeTry(x.ico, '')}</span><span class="gs-stxt"><b>${x.name}</b><small>${x.where}</small>
        <em>${note || `${x.cur}: <u>${STORE_SHORT(storeTry(x.bal, 0))}</u>`}</em></span>${dot ? '<i class="gs-dot"></i>' : ''}</button>`;
    }).join('')}</div>`;
  }
  const shopsDot = storeShops().some(x => storeTry(x.dot));
  $('#main').innerHTML = `<section class="gs-room">
    <div class="gs-top"><button class="gs-back" data-back aria-label="Back" onclick="go('home')">‹</button><h2>General Store</h2>
      <div class="gs-wallet"><span>${uiIcon('gold')}${STORE_SHORT(S.gold || 0)}</span><span>${uiIcon('prism')}${STORE_SHORT(S.scales || 0)}</span></div></div>
    <div class="gs-banner" style="--sh-bg:url('${artPath('store-banner')}')"><div class="gs-hello"><b>Maple's Sky Market</b><small>Fresh wares every morning!</small></div></div>
    <div class="gs-tabs">${[['market', 'Market', !v.gift], ['mats', 'Materials', false], ['shops', 'All Shops', shopsDot]].map(([id, n, d]) => `<button class="${storeTab === id ? 'on' : ''}" onclick="storeGo('${id}')">${denPlain}${n}${d ? '<i class="gs-dot"></i>' : ''}</button>`).join('')}</div>
    <div class="gs-body">${body}</div>
  </section>`;
}
function storeWare(slot) {
  const w = Store.ware(S, slot); if (!w) return;
  const i = WonderGear.bagItemById[w.id], why = Store.why(S, slot), cur = w.cur === 'gold' ? uiIcon('gold') : uiIcon('prism');
  popup(`<div class="den-item gs-card"><div class="den-item-head bag-head" style="--rarity:${bagHue(i.rarity)}">${bagIcon(w.id)}<div><b>${esc(i.name)}${w.n > 1 ? ' ×' + w.n : ''}</b><small>Type: <u>${esc(i.kind)}</u></small><small>You have: ${fmt(WonderGear.bagCount(S, w.id))}</small></div></div>
    <h3>◆ Item Description</h3><p>${i.text}</p>
    <p class="gs-cline">Left today: <b>${w.left}/${w.limit}</b>${w.off ? ` · Today's discount <s>${fmt(w.full)}</s>` : ''}</p>
    ${why ? `<p class="den-why">${why}</p>` : ''}
    <div class="den-actions"><button class="den-gold" ${why ? 'disabled' : ''} onclick="storeBuy('${slot}')">${denPlain}Buy · ${cur}${fmt(w.price)}</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'gs-pop');
}
function storeBuy(slot) {
  const r = Store.buy(S, slot); if (!r.ok) { toast(r.why); return; }
  save(); $('#modal')?.close?.(); if (screen === 'shop') showStore();
  toast(WonderGear.bagItemById[r.id].name + (r.n > 1 ? ' ×' + r.n : '') + ' sent to the bag');
}
function storeRefresh() { const r = Store.refresh(S); if (!r.ok) { toast(r.why); return; } save(); showStore(); toast('New wares on the shelves'); }
function storeGift() {
  const g = Store.claimGift(S); if (!g) { toast('Already taken today'); return; }
  save(); if (screen === 'shop') showStore();
  resultShow({ title: 'Daily Gift', kicker: "Maple's Sky Market", win: true,
    body: `<div class="bag-gains">${bagGain({ kind: 'gold', n: g.gold })}${Object.entries(g.items).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('')}</div>`,
    buttons: [['Confirm', 'gold', '']] });
}
