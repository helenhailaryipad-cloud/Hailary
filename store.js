// Maple’s Stall (2026-12-02): the home icon "Shop" had no screen behind it. Screen `shop`:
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
    ['petTreat', 10, 1200, 3], ['badgeOre', 3, 1500, 2], ['wingPlume', 3, 1800, 2], ['awakenCore', 3, 2900, 3],
    ['setAurora', 2, 2000, 2], ['relicDust', 5, 2500, 2], ['spiritEmber', 3, 2400, 2], ['sealbag', 1, 1600, 2], ['ascendShard', 1, 2600, 2],
    ['titanKey', 1, 2800, 1], ['matMount', 2, 1500, 2], ['matElf', 2, 1500, 2], ['matCloak', 2, 1500, 2], ['matBack', 2, 1500, 2], ['matFootprint', 2, 1500, 2], ['matTail', 2, 1500, 2],
    ['compStone', 2, 2200, 2], ['charmDust', 5, 1500, 2], ['charmMist', 5, 1500, 2], ['charmSun', 1, 3000, 1]
  ],
  // [bag item, count, prisms, limit a day]
  prismPool: [['chest3', 1, 90, 1], ['petegg', 1, 60, 1], ['mythPlume', 1, 80, 1], ['wingQuill', 1, 70, 1], ['ascendShard', 3, 85, 1],
    ['rebirthStone', 1, 60, 1], ['relicChest', 1, 120, 1], ['enchantScroll', 2, 50, 2], ['gearbox', 1, 80, 1]],
  // Material Market (2026-12-12, user: "materials are bought with bought currency; without top-ups you can play, only at the
  // slowest pace, limiting yourself in everything"): every core material is always on sale for PRISMS (the currency bought
  // with money), `matMax` a UTC day each; the n-th buy of the day costs price x matSteps[n]. [bag item, count, prisms]
  mats: [['stonebag', 2, 15], ['ascendShard', 1, 30], ['awakenCore', 4, 38], ['enchantScroll', 2, 30], 
    ['setAurora', 2, 20], ['setStar', 1, 60], ['petTreat', 10, 15], ['badgeOre', 3, 15], ['rebirthStone', 1, 40], ['spiritEmber', 3, 25],
    ['mythPlume', 1, 60], ['wingPlume', 3, 20], ['wingQuill', 1, 50], ['relicDust', 5, 20], ['compStone', 2, 25], ['compDust', 5, 20],
    ['compGearStone', 3, 30], ['compFire', 1, 40], ['matElf', 5, 15], ['matMount', 5, 15], ['matCloak', 5, 15], ['matBack', 5, 15],
    ['matFootprint', 5, 15], ['matTail', 5, 15], ['sfEssence', 10, 20], ['hwEssence', 10, 20], ['agEssence', 10, 20], ['paEssence', 10, 20],
    ['rxEssence', 10, 20], ['sdStone', 2, 40],
    ['mkStone1', 5, 20], ['mkStone2', 2, 30], ['frmDawn', 5, 20], ['frmMoon', 2, 30], ['vnDew', 5, 20], ['vnBloom', 2, 30]],
  // EXP Potions (2026-12-14): unlimited, [bag item, prisms]
  // all three for prisms (user 2026-12-14: "1.5, 2, 3 together, for prisms")
  potions: [['expPot15', 80], ['expPot2', 260], ['expPot3', 790]],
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
// ONE PAGE FOR EVERY SHOP (2026-12-30, five photos of hers and "all shops are of one plan, each for its own currency; ours, but by this principle"): the seller's painting with the shop's name and when new stock
// comes, one golden frame with the wares four a row (enamel square, name, how many are left, price button), and the golden wing bar that leads from shop to shop. Screen 'shop', the open one in `shopNow`.
// A shop = a row in SHOPS: { name, bar (short word), art, side ('rt' = the seller stands left), ico(), money() [[icon, amount]], time(), lock() (word while its system is not open), tabs, extra(), wares(), dot() }.
// A ware = { k, ico, hue, name, text, n (count on the square), left, lim, price, cur (icon), have (balance), off, lock (reason instead of the price), many (same price for each), buy() -> true or a refusal }.
let shopNow = 'market', shopTab = {}, shopBack = null, storeRet = '', shopTimer = 0, shopKey = '';
const STORE_SHORT = v => v >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? Math.round(v / 1000) + 'K' : fmt(v);
function storeTry(f, d = false) { try { return f(); } catch { return d; } }
function storeClock() { const ms = Math.max(0, Store.ends() - Date.now()), h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4); return h + 'h ' + String(m).padStart(2, '0') + 'm'; }
const shopDaily = () => `New stock in <b>${storeClock()}</b>`, shopWeekly = () => 'New stock every <b>Monday</b>';
const shopPrism = () => [[uiIcon('prism'), S.scales || 0]];
// a ware that is a bag item
function shopItem(id, o) { const i = WonderGear.bagItemById[id]; return { k: id, ico: bagIcon(id), hue: bagHue(i.rarity), name: i.name, text: i.text, own: WonderGear.bagCount(S, id), n: 1, ...o }; }
function shopDeco(kind, id) { const x = WonderGear.decoKinds[kind].list.find(f => f.id === id), c = WonderGear.decoCopies(S, kind, id); return { ico: `<span class="shp-deco">${kind === 'frame' ? frameArt(id, false) : bubbleArt(id, 'Hi!')}</span>`, name: (x?.name || id) + (kind === 'frame' ? ' Frame' : ' Bubble'), text: c ? `Yours. One more raises it to T${WonderGear.decoTier(S, kind, id) + 1}.` : 'The first one is worn at once, every further one makes it stronger.', own: c }; }
const shopRite = () => Rites.rite(Rites.period());
function shopTickets(rite, n, o) { return { ico: riteTicket(rite), hue: '#b784ff', name: rite.ticket, text: `${fmt(n)} tickets for ${rite.name}: ${fmt(Math.floor(n / Rites.cost))} pulls.`, own: Rites.tickets(S, rite.id), n, ...o }; }
const SHOPS = {
  market: { name: 'Maple’s Stall', bar: 'Maple', art: 'store-banner', ico: () => wico('casket'), time: shopDaily,
    money: () => [[uiIcon('gold'), S.gold || 0], ...shopPrism()], dot: () => Store.due(S), tabs: () => [['wares', 'Today'], ['mats', 'Materials']],
    extra: () => { const v = Store.state(S), c = Store.refreshCost(S); return `${v.gift ? '' : `<button class="shp-do" data-mk="1" onclick="storeGift()">${denPlain}Daily gift</button>`}<button class="shp-do" ${c ? '' : 'disabled'} onclick="storeRefresh()">${denPlain}<span class="w">Refresh</span>${c ? uiIcon('gold') + fmt(c) : ''}</button>`; },
    wares: tab => tab === 'mats'
      ? Store.potions.map(([id, price, cur], i) => shopItem(id, { k: 'pot' + i, price, many: true, cur: cur === 'pearls' ? uiIcon('pearl') : uiIcon('prism'), have: (cur === 'pearls' ? S.pearls : S.scales) || 0, buy: () => { const r = Store.potBuy(S, i); return r.ok || r.why; } }))
        .concat(Store.matList().map(m => { const w = Store.matWare(S, m.i); return shopItem(w.id, { k: 'm' + m.i, n: w.n, left: w.left, lim: Store.matMax, price: w.price, cur: uiIcon('prism'), have: S.scales || 0, note: w.left > 1 && w.got > 0 ? 'The next one costs more.' : '', buy: () => { const r = Store.matBuy(S, m.i); return r.ok || r.why; } }); }))
      : Store.wares(S).map(w => shopItem(w.id, { k: w.slot, n: w.n, left: w.left, lim: w.limit, price: w.price, many: true, off: w.off ? `-${Math.round(Store.off * 100)}%` : '', cur: uiIcon(w.cur === 'gold' ? 'gold' : 'prism'), have: Store.have(S, w.cur), buy: () => { const r = Store.buy(S, w.slot); return r.ok || r.why; } })) },
  secret: { name: 'Raccoon’s Nook', bar: 'Nook', art: 'comp-secret-shop', ico: () => riteTicket(shopRite()), money: () => [[riteTicket(shopRite()), Rites.tickets(S, shopRite().id)], ...shopPrism()],
    time: () => `${shopRite().name} ends in <b>${riteClock(Rites.ends(Rites.period()) - Date.now())}</b>`, tabs: () => [['tickets', 'Tickets'], ['prisms', 'Packs']],
    wares: tab => { const v = Rites.state(S), rite = shopRite();
      if (tab === 'prisms') { const pet = WonderGear.familiars.find(f => f.id === Rites.featuredPet(v.ev.period));
        return Rites.cashPacks.map((p, i) => ({ k: 'cash' + i, ico: `<img src="${artPath('topup-pile-' + Math.min(7, i + 2))}" alt="">`, hue: '#ff9ad5', name: `${fmt(p.prisms)} Prisms`, text: '', sub: `+${fmt(p.tickets)} ${riteTicket(rite)} +${p.pet} <img src="${pet.portrait}" alt="${esc(pet.name)}">`, n: 1, left: (v.ev.cash || []).includes(i) ? 0 : 1, lim: 1, price: '€' + p.eur.toFixed(2), cur: '', have: Infinity, act: `riteCash(${i})`,
          parts: [['#ff9ad5', riteTicket(rite), p.tickets], ['#ffb54a', `<img src="${pet.portrait}" alt="${esc(pet.name)}">`, p.pet], ['#b784ff', `<img src="${artPath('ui-prism')}" alt="Prisms">`, p.prisms]] })); }
      const deal = WonderAdventure.dealLeft(S) ? [shopItem(WonderAdventure.ENERGY_DEAL.item, { k: 'deal', n: WonderAdventure.ENERGY_DEAL.n, sub: `<b class="em-left">${energyDealClock()}</b>`, price: WonderAdventure.ENERGY_DEAL.price, cur: uiIcon('prism'), have: S.scales || 0, act: 'energyMerchant()' })] : [];
      const vn = Rites.vouchers(S), vou = vn ? [shopTickets(rite, vn, { k: 'vou', sub: 'for vouchers', price: vn, cur: riteVoucherIcon(), have: vn, buy: () => !!Rites.redeem(S, vn) || 'No Starlit Vouchers yet.' })] : [];
      return deal.concat(vou, Rites.packs.map((p, i) => shopTickets(rite, Rites.packTickets, { k: 'p' + i, left: v.ev.packs.includes(i) ? 0 : 1, lim: 1, price: p, off: `-${Math.round((1 - p / Rites.packTickets) * 100)}%`, cur: uiIcon('prism'), have: S.scales || 0, buy: () => !!Rites.buyPack(S, i) || 'Not enough prisms.' })).sort((a, b) => b.left - a.left),
        [shopTickets(rite, Rites.packTickets, { k: 'more', price: Rites.packMore, many: true, cur: uiIcon('prism'), have: S.scales || 0, buy: () => !!Rites.buyPack(S, Rites.packs.length) || 'Not enough prisms.' }), shopTickets(rite, Rites.cost, { k: 'one', price: Rites.cost, many: true, cur: uiIcon('prism'), have: S.scales || 0, buy: () => !!Rites.exchange(S, Rites.cost) || 'Not enough prisms.' }),
          shopTickets(rite, 10, { k: 'pearl', price: 10 * Topup.pearlTicket, many: true, cur: uiIcon('pearl'), have: S.pearls || 0, lock: Topup.canSwap(S) ? '' : 'SVIP ' + Topup.swapSvip, buy: () => !!Topup.pearlSwap(S, 10) || 'Not enough Moon Pearls.' })]); } },
  dream: { name: 'Ram’s Cloud', bar: 'Cloud', art: 'shop-dream', at: "mindOpen('home')", ico: () => bagIcon('mindEssence'), money: () => [[uiIcon('pearl'), S.pearls || 0]], time: shopDaily,
    wares: () => Mind.market.map(w => shopItem(w.item, { k: w.id, n: w.n, left: w.max - Mind.bought(S, w.id, Date.now()), lim: w.max, price: w.pearls, many: true, cur: uiIcon('pearl'), have: S.pearls || 0, lock: Mind.open(S) ? '' : 'Lv. ' + Mind.openLv, buy: () => Mind.buy(S, w.id) || Mind.buyWhy(S, w.id, Date.now()) })) },
  gems: { name: 'Magpie’s Glint', bar: 'Glint', art: 'shop-gems', ico: () => `<img src="${artPath('gem-Rb')}" alt="">`, money: () => [[uiIcon('pearl'), S.pearls || 0], ...shopPrism()], tabs: () => [['day', 'Daily'], ['week', 'Weekly']], time: () => shopTab.gems === 'week' ? shopWeekly() : shopDaily(), wares: tab => gemWares(tab) },
  scales: { name: 'Wyrm’s Hoard', bar: 'Hoard', art: 'shop-scales', shut: () => shopRite().extra !== 'dragon', ico: () => riteScaleIcon(), money: () => [[riteScaleIcon(), Rites.state(S).sc || 0]], time: () => `${Rites.scalesPerPull} scales with every pull of ${shopRite().name}`, wares: () => riteScaleWares() },
  svip: { name: 'Star Salon', bar: 'SVIP', art: 'patron-banner', side: 'rt', ico: () => `<img src="${artPath('patron-badge')}" alt="">`, money: shopPrism, tabs: () => [['week', 'Weekly'], ['day', 'Daily']], time: () => shopTab.svip === 'day' ? shopDaily() : shopWeekly(),
    wares: tab => tab === 'day'
      ? Patron.mats.map(w => { const m = WonderGear.materialDefs.find(x => x.id === w.mat), k = Patron.matBought(S, w.id), price = Patron.matPrice(S, w); return { k: w.id, ico: equipmentIcon(m.icon), hue: '#b784ff', name: m.name, text: m.text || 'For Gear Crafting.', own: WonderGear.state(S).materials[w.mat] || 0, n: w.n, left: Patron.matMax - k, lim: Patron.matMax, price: price ?? 0, off: price != null && Patron.matSteps[k] < 1 ? `-${Math.round((1 - Patron.matSteps[k]) * 100)}%` : '', cur: uiIcon('prism'), have: S.scales || 0, lock: Patron.level(S) < w.need ? 'SVIP ' + w.need : '', buy: () => Patron.matBuy(S, w.id) || 'Not enough prisms.' }; })
      : Patron.shop.map(w => shopItem(w.item, { k: w.id, n: w.n, left: Patron.shopLeft(S, w), lim: w.limit, price: w.price, many: true, cur: uiIcon('prism'), have: S.scales || 0, lock: Patron.level(S) < w.need ? 'SVIP ' + w.need : '', buy: () => Patron.shopBuy(S, w.id) || 'Not enough prisms.' })) },
  honor: { name: 'Owl’s Perch', bar: 'Perch', art: 'arena-shop', at: "go('cityGameplay')", ico: () => ladderHonor(), money: () => [[ladderHonor(), Ladder.state(S).honor]], time: shopDaily,
    wares: () => Ladder.shop.map(([id, price, lim]) => { const o = { k: id, left: Ladder.shopLeft(S, id), lim, price, many: true, cur: ladderHonor(), have: Ladder.state(S).honor, buy: () => Ladder.shopBuy(S, id) || 'Not enough Honor.' };
      return id.startsWith('pearls:') ? { ico: uiIcon('pearl'), hue: '#6fb4ff', name: 'Moon Pearls', text: 'For Summon and many shops.', own: S.pearls || 0, n: Number(id.slice(7)), ...o } : shopItem(id, o); }) },
  contest: { name: 'Badger’s Armory', bar: 'Armory', art: 'shop-contest', at: "go('cityContest')", ico: () => { warArtVars(); return warIcon(3); }, money: () => [[warIcon(3), WonderGear.contestState(S).medals]], time: shopWeekly,
    wares: () => { const v = WonderGear.contestState(S); return WonderGear.contestShop.map(w => shopItem(w.id, { left: WonderGear.wareLeft(S, 'contest', w), lim: w.limit, price: w.price, many: true, cur: warIcon(3), have: v.medals, buy: () => WonderGear.buyContest(S, w.id) || 'Not enough contest medals.' })); } },
  cloud: { name: 'Crane’s Deck', bar: 'Deck', art: 'shop-cloud', at: "go('cityCloudWar')", ico: () => cloudTokenIcon(), money: () => [[cloudTokenIcon(), WonderGear.cloudState(S).tokens || 0], ...shopPrism()], time: shopWeekly,
    wares: () => { const g = WonderGear, v = g.cloudState(S), C = g.cloudRules; return [{ k: 'flask', ico: bagIcon('potion'), hue: bagHue('r'), name: 'Carnage Flask', text: `+${C.flaskPoints} Carnage Points for the Cloud War.`, n: 1, left: C.flaskWeek - v.fw.n, lim: C.flaskWeek, price: C.flaskPrice, many: true, cur: uiIcon('prism'), have: S.scales || 0, buy: () => { const r = g.cloudFlask(S, 1); return r.ok || r.why; } }]
      .concat(g.cloudWares(S).map(w => shopItem(w.id, { left: g.wareLeft(S, 'cloud', w), lim: w.limit, price: w.price, many: true, cur: cloudTokenIcon(), have: v.tokens, buy: () => g.buyCloud(S, w.id) || 'Not enough Cloud Tokens.' }))); } },
  guild: { name: 'Stag’s Cellar', bar: 'Cellar', art: 'shop-guild', at: "go('cityGuild')", ico: () => { guildArtVars(); return gldIcon(5); }, money: () => [[gldIcon(5), WonderGear.guildState(S)?.coins || 0]], time: shopWeekly,
    extra: () => WonderGear.guildState(S) ? '' : `<button class="shp-do" onclick="go('cityGuild')">${denPlain}Join a guild</button>`,
    wares: () => { const v = WonderGear.guildState(S); return WonderGear.guildShop.map(w => shopItem(w.id, { left: w.limit - (v?.bought[w.id] || 0), lim: w.limit, price: w.price, many: true, cur: gldIcon(5), have: v?.coins || 0, lock: !v ? 'No guild' : v.lv < w.lv ? 'Guild Lv. ' + w.lv : '', buy: () => WonderGear.guildBuy(S, w.id) || 'Not enough guild coins.' })); } },
  trail: { name: 'Hare’s Cart', bar: 'Cart', art: 'shop-trail', ico: () => trailCoin(), money: () => [[trailCoin(), Trail.state(S).coins || 0]], time: () => 'New goods when all are sold',
    extra: () => `<button class="shp-do" onclick="trailRefresh()">${denPlain}Refresh ${trailCoin()}${Trail.shopRefresh}</button>`,
    wares: () => Trail.shop(S).map((w, i) => { const deco = w.kind === 'frame' || w.kind === 'bubble', b = deco ? shopDeco(w.kind, w.id) : w.kind === 'voucher' ? { ico: riteVoucherIcon(), name: 'Starlit Vouchers', text: 'Swap them 1:1 for tickets of any Star Rite.', own: Rites.vouchers(S) } : shopItem(w.id, {});
      return { ...b, k: 'w' + i, hue: b.hue || (w.rar === 'SSR' ? '#ffb54a' : '#b784ff'), n: deco ? 1 : w.n, left: w.sold ? 0 : 1, lim: 1, price: w.price, off: w.off ? `-${Math.round(Trail.shopOff * 100)}%` : '', cur: trailCoin(), have: Trail.state(S).coins || 0, buy: () => !!Trail.buy(S, i) || 'Not enough Wayfarer Coins.' }; }) },
  helper: { name: "Otter’s Shed", bar: 'Shed', art: 'help-shop', at: "allyHelpOpen('board')", ico: () => allyBadgeIcon(), money: () => [[allyBadgeIcon(), AllyHelp.badges(S)]], time: shopDaily,
    wares: () => AllyHelp.wares(S).filter(w => w.item !== 'pet' || w.pet).map(w => { const p = w.pet ? WonderGear.familiars.find(x => x.id === w.pet) : null, o = { k: w.id, n: w.n, left: w.left, lim: w.limit, price: w.price, many: true, cur: allyBadgeIcon(), have: AllyHelp.badges(S), buy: () => { const r = AllyHelp.buy(S, w.id); return r.ok || r.why; } };
      return p ? { ico: `<img src="${petPicture(p)}" alt="">`, hue: '#ffb54a', name: p.name + ' Shard', text: `${WonderGear.petShardNeed} shards make this pet yours; more raise its stars.`, own: WonderGear.petShards(S, p.id), ...o } : shopItem(w.item, o); }) },
  rally: { name: 'Turtle’s Den', bar: 'Den', art: 'shop-rally', at: "go('skyRally')", ico: () => wico('flag'), money: () => [[wico('flag'), SkyRally.read(S).pts]], time: shopWeekly,
    wares: () => SkyRally.shop.map(([id, kind, item, n, price, lim]) => ({ ...(kind === 'item' ? shopItem(item, {}) : kind === 'pearls' ? { ico: uiIcon('pearl'), hue: '#6fb4ff', name: 'Moon Pearls', text: 'For Summon and many shops.', own: S.pearls || 0 } : { hue: '#ffb54a', ...shopDeco(kind, item) }), k: id, n, left: SkyRally.wareLeft(S, id), lim, price, many: true, cur: wico('flag'), have: SkyRally.read(S).pts, buy: () => !!SkyRally.buy(S, id) || SkyRally.buyWhy(S, id) })) },
  mark: { name: 'Moth’s Attic', bar: 'Attic', art: 'shop-mark', at: "go('citySummon')", ico: () => { summonArtVars(); return markIcon('s'); }, money: () => { const m = WonderGear.summonState(S).marks; return ['s', 'e', 'r'].map(k => [markIcon(k), m[k]]); }, time: shopWeekly,
    tabs: () => [['Super Rare', 'S. Rare'], ['Epic', 'Epic'], ['Rare', 'Rare']],
    extra: () => { const why = WonderGear.familiars.filter(p => p.rarity === shopSel('mark')).map(p => WonderGear.markOffer(S, p.id).why).find(x => /^Summon/.test(x || '')); return why ? `<span class="shp-say"><span class="w">Opens at </span><b>${why}</b></span>` : ''; },
    wares: tab => { const g = WonderGear, v = g.summonState(S), key = g.markKinds.find(k => k[0] === tab)[1], rate = g.markOrbRate[key], hue = { r: '#6fb4ff', e: '#b784ff', s: '#ffb54a' }[key];
      return [{ k: 'orb', ico: sumIcon(0), hue, name: 'Star Orb', text: 'One Starlight Call.', own: v.orbs || 0, n: 1, price: rate, many: true, cur: markIcon(key), have: v.marks[key], buy: () => g.markToOrb(S, key) || 'Not enough marks.' }]
        .concat(g.familiars.filter(p => p.rarity === tab).map(p => { const o = g.markOffer(S, p.id), had = S.owned.includes(p.id); return { k: p.id, ico: `<img src="${petPicture(p)}" alt="">`, hue, name: p.name, text: had ? 'Yours already: this one is a spare copy.' : 'A new pet for you.', n: 1, left: o.left, lim: g.markLimit, price: o.price, tick: had, cur: markIcon(key), have: v.marks[key], lock: /^Summon/.test(o.why) ? o.why : '', buy: () => { const r = g.buyMarkPet(S, p.id); return r.ok || r.error; } }; })); } },
  talent: { name: 'Scroll Nest', bar: 'Nest', art: 'shop-talent', at: "go('cityPet')", ico: () => { petArtVars(); return denIcon('misc', 0, 4, 1); }, money: () => [[denIcon('misc', 0, 4, 1), WonderGear.talentState(S).seals || 0]], time: () => 'Scrolls for the pet you choose',
    tabs: () => [0, 1, 2].map(n => [String(n), 'Slot ' + (n + 1)]), extra: () => `<button class="shp-do" onclick="talentExchange()">${denPlain}Get seals</button>`,
    wares: tab => { const g = WonderGear, slot = +tab, st = g.talentState(S), v = st.slots[slot], empty = v.cells.some((x, n) => n < v.open && !x), cur = denIcon('misc', 0, 4, 1); talentSlotPick = slot;
      return [{ k: 'book', ico: denIcon('misc', 1, 4, 1), hue: '#ffb54a', name: 'Prophecy Book', text: 'Shows a Learn result first: keep it or let it go.', own: st.books, n: 1, price: g.talentBook, many: true, cur, have: st.seals, buy: () => g.buyTalentBook(S) || 'Not enough talent seals.' }]
        .concat(PetEvo.wares.map(w => shopItem(w.id, { n: w.n || 1, left: PetEvo.left(S, w.id), lim: w.week, price: w.seals, many: true, cur, have: st.seals, buy: () => { const r = PetEvo.buy(S, w.id); return r === true || r?.ok || r?.why || 'Not enough talent seals.'; } })),
          g.petTalents.map(t => { const has = v.cells.includes(t.id); return { k: t.id, ico: talentIcon(t.id), hue: t.top ? '#ff6b7d' : '#6fce86', name: t.name, text: t.text, n: 1, price: g.talentPrice(t.id), tick: has, cur, have: st.seals, lock: has ? 'Learned' : empty ? '' : 'No free cell', buy: () => g.buyTalentScroll(S, slot, t.id) || 'Not enough talent seals.' }; })); } },
  wish: { name: 'Fox’s Wishes', bar: 'Wishes', art: 'shop-wish', at: "go('wishwell')", ico: () => wellCoin(), money: () => [[wellCoin(), Wishwell.state(S).coins]], time: () => 'New stock with every rite',
    wares: () => Wishwell.wares.map(w => { const o = { k: w.id, n: w.n, left: Wishwell.left(S, w), lim: w.limit, price: w.price, many: true, cur: wellCoin(), have: Wishwell.state(S).coins, buy: () => { const r = Wishwell.buy(S, w.id); return r.ok || r.why; } };
      return w.kind === 'next' || w.kind === 'cur' ? shopTickets(Rites.rite(Rites.period() + (w.kind === 'next' ? 1 : 0)), w.n, o) : w.kind === 'orb' ? { ico: riteIcon(4), hue: '#ffb54a', name: 'Wish Orb', text: 'An orb you do not have yet.', ...o } : shopItem(w.id, o); }) },
  dust: { name: 'Stardust Jar', bar: 'Jar', art: 'shop-dust', ico: () => riteIcon(15), money: () => [[riteIcon(15), Rites.state(S).dust || 0]], time: () => 'Repeats turn into dust',
    wares: () => { const v = Rites.state(S), D = Rites.dust; return [shopTickets(shopRite(), Rites.cost, { k: 'pull', price: D.pull, many: true, cur: riteIcon(15), have: v.dust, buy: () => !!Rites.dustBuy(S, 'pull') || 'Not enough stardust.' })]
      .concat(Rites.orbs.map(([id, name]) => ({ k: id, ico: riteOrbIcon(id), hue: '#ffb54a', name, text: 'A Wish Orb for your collection.', n: 1, price: D.orbBuy, tick: !!v.orbs[id], lock: v.orbs[id] ? 'Yours' : '', cur: riteIcon(15), have: v.dust, buy: () => !!Rites.dustBuy(S, 'orb', id) || 'Not enough stardust.' }))); } },
  pact: { name: 'Squirrel Hollow', bar: 'Hollow', art: 'shop-pact', at: 'pactOpen()', ico: () => pcCoinIco(), money: () => [[pcCoinIco(), Pact.read(S).coin || 0]], time: shopWeekly,
    extra: () => { const n = Pact.annDue(S); return Pact.on(S) ? `<button class="shp-do" ${n > 0 ? 'data-mk="1"' : 'disabled'} onclick="pcAnn()">${denPlain}${n > 0 ? 'Anniversary gift' : `Gift in ${Pact.annDays - (Pact.days(S) - 1) % Pact.annDays} days`}</button>` : ''; },
    wares: () => Pact.wares.map(w => { const O = Pact.outfits[w.item], why = Pact.wareWhy(S, w), coins = why === 'Not enough Friendship Coins'; return { ...(w.item === 'mirShard' ? shopItem('mirShard', {}) : { ico: O ? `<img class="shp-fit" src="${artPath(heroPainted() ? heroPainted().art + '-look-' + w.item : 'fit-icon-' + w.item)}" alt="">` : pcIco(w.item), hue: O ? '#ffb54a' : '#ff9ac0', name: O ? O.name : Vow.names[w.item], text: O ? 'One more copy makes this outfit stronger.' : 'A treat for Two Wings.' }), k: w.id, n: w.n || 1, left: Pact.left(S, w), lim: w.limit, price: w.coin, many: true, cur: pcCoinIco(), have: Pact.read(S).coin || 0, lock: why && !coins && Pact.left(S, w) > 0 ? (O ? 'Outfit first' : 'Not yet') : '', no: why, buy: () => { const r = Pact.buy(S, w.id); return r.ok || r.why; } }; }) },
  furniture: { name: 'Beaver’s Lodge', bar: 'Lodge', at: "yardOpen('shop')", ico: () => `<img src="${artPath('yard-f-armchair')}" alt="">`, open: () => { yardOpen('shop'); if (screen === 'yard') ydShop(); }, screen: 'yard' },
  bazaar: { name: 'Prism Bazaar', bar: 'Prisms', art: 'topup-banner', big: 1, ico: () => uiIcon('prism'), dot: () => !!Topup.festDue?.(S), money: () => [...shopPrism(), [uiIcon('pearl'), S.pearls || 0]], time: () => topupTime(), tabs: () => topupTabs(),
    // the festival has its own icon on home; here only when a gift waits or home does not show it yet
    extra: () => { const due = !!Topup.festDue?.(S); return due || storeTry(() => Unlocks.why(S, 'festTop')) ? `<button class="shp-do"${due ? ' data-mk="1"' : ''} onclick="festOpen()">${denPlain}Fest</button>` : ''; },
    wares: tab => topupWares(tab) }
};
// not on the bar while its system is closed (home hides closed systems too)
function shopShut(id) { const at = SHOPS[id]?.at; if (SHOPS[id]?.shut && storeTry(SHOPS[id].shut)) return true; return !!at && typeof unlockOfCall === 'function' && !!storeTry(() => unlockOfCall(at)); }
// a flame for what can be bought with a currency one plays for; prisms and pearls never call
function shopDue(id) { const s = SHOPS[id]; if (s.dot) return !!storeTry(s.dot); if (['secret', 'svip', 'talent', 'dust', 'scales'].includes(id)) return false; return !!storeTry(() => s.wares(shopSel(id)).some(w => !w.lock && w.left !== 0 && w.price > 0 && w.price <= w.have && w.cur !== uiIcon('prism'))); }
const shopList = () => Object.keys(SHOPS).filter(id => !shopShut(id));
function shopSel(id) { const t = SHOPS[id].tabs?.(); return t ? (t.some(x => x[0] === shopTab[id]) ? shopTab[id] : (shopTab[id] = t[0][0])) : ''; }
// open a shop from anywhere; `back` = where its cross leads (else one step back like everywhere)
function storeOpen(id, back) {
  const s = SHOPS[id]; if (!s) return;
  if (shopShut(id)) { const u = storeTry(() => unlockOfCall(s.at)); if (u) return unlockCard(u.screens?.[0] || u.id); }
  if (s.open) { storeRet = ''; s.open(); if (screen === s.screen) storeRet = s.screen; return; }
  if ($('#modal')?.open) $('#modal').close();
  if (screen !== 'shop') shopBack = back || null;
  shopNow = id; if (screen === 'shop') showStore(); else go('shop');
}
function storeGo(tab) { shopNow = 'market'; shopTab.market = tab === 'mats' ? 'mats' : 'wares'; showStore(); }
function shopTabGo(tab) { shopTab[shopNow] = tab; showStore(); }
function shopLeave() { const f = shopBack; shopBack = null; if (f) f(); else go('home'); }
// Back on a room opened from the bar (Furniture, Prism Bazaar) comes back to the shops (once); leaving it another way forgets that.
function storeLeave(id) { if (id !== storeRet) storeRet = ''; if (id !== 'shop') { clearInterval(shopTimer); if (!storeRet) { shopNow = 'market'; shopBack = null; } } }
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('click', e => {
  if (!storeRet || screen !== storeRet || !e.target?.closest?.('[data-back]')) return;
  e.preventDefault(); e.stopImmediatePropagation(); storeRet = ''; go('shop');
}, true);
let shopWares = [];
// what stands on a locked square: a small lock and two words at most, the whole reason is on the card (user photo, 2027-01-01: "Summon Lv. 10" lay over the next square)
function shopLock(w) { const s = w.lock.replace(/^(Summon|Guild) (?=Lv)/, '').replace(/^Outfit first$/, 'Outfit'); return (/Lv|^SVIP|^Outfit/.test(s) ? wico('lock') : '') + s; }
const SHOP_BRIEF = { 'Gear Ascension Gem': 'Gear Gem', 'Dragon Ascension Stone': 'Dragon Stone' };   // three lines do not fit under a square; the card has the whole name
function shopCell(w, i) {
  const out = w.left === 0, low = !out && !w.lock && w.price > w.have;
  // a pack with several things in it: one row, everything in it side by side, the price at the end
  if (w.parts) return `<button class="shp-pk${out ? ' out' : ''}${w.parts.length > 4 ? ' many' : ''}" aria-label="${esc(w.name)}" onclick="${w.act}">${denPlain}${w.parts.map(([hue, ico, n, , badge]) => `<i class="shp-t" style="--rarity:${hue}">${ico}${n > 1 || w.parts.length < 4 ? `<b>${STORE_SHORT(n)}</b>` : ''}${badge ? `<em>${badge}</em>` : ''}</i>`).join('<em>+</em>')}<span class="shp-pr"><u>${out ? 'Sold out' : w.price}</u>${w.under ? `<small>${w.under}</small>` : ''}</span></button>`;
  return `<button class="shp-c${out ? ' out' : ''}${w.lock ? ' lock' : ''}" style="--rarity:${w.hue}" aria-label="${esc(w.name)}" onclick="${w.act && !out ? w.act : `shopAsk(${i})`}">${denPlain}<i class="shp-t">${w.ico}${w.n > 1 ? `<b>${STORE_SHORT(w.n)}</b>` : ''}${w.off && !out ? `<em>${w.off}</em>` : ''}${w.tick ? '<s></s>' : ''}</i>
    <strong>${esc(w.short || SHOP_BRIEF[w.name] || w.name)}</strong><small>${w.sub || (w.lim ? `Left <b>${w.left}</b>` : '')}</small><u class="${low ? 'low' : ''}${!w.lock && w.price >= 1e4 ? ' lg' : ''}">${out ? 'Sold out' : w.lock ? shopLock(w) : w.cur + (typeof w.price === 'number' ? fmt(w.price) : w.price)}</u></button>`;
}
// the golden bar that leads from shop to shop (Furniture stands in it too: yard.js)
function shopBar(now, ico = storeTry(SHOPS[now].ico, '')) { return `<div class="wing-bar shp-bar">${wingBar()}<div>${shopList().map(id => `<button class="${id === now ? 'on' : ''}" aria-pressed="${id === now}"${id !== now && shopDue(id) ? ' data-mk="1"' : ''} onclick="storeOpen('${id}')">${denPlain}<span class="wb-ic">${id === now ? ico : storeTry(SHOPS[id].ico, '')}</span><small>${SHOPS[id].bar}</small></button>`).join('')}</div></div>`; }
function shopBarLook(bx = 0) { const b = document.querySelector('.shp-bar>div'), on = b?.querySelector?.('.on'); if (b && on) { b.scrollLeft = bx; if (on.offsetLeft < bx || on.offsetLeft + on.offsetWidth > bx + b.clientWidth) b.scrollLeft = on.offsetLeft - b.clientWidth / 2 + on.offsetWidth / 2; } }
function showStore() {
  bagArtVars?.(); if (!SHOPS[shopNow] || SHOPS[shopNow].open || shopShut(shopNow)) shopNow = 'market';
  const s = SHOPS[shopNow], tab = shopSel(shopNow), ex = s.extra ? s.extra() : '', tabs = s.tabs?.() || [], key = shopNow + tab, keep = key === shopKey ? document.querySelector('.shp-g')?.scrollTop || 0 : 0, bx = document.querySelector('.shp-bar>div')?.scrollLeft || 0;
  shopKey = key; const ico = s.ico(); shopWares = s.wares(tab);
  $('#main').innerHTML = `<section class="shp ${s.side || ''}" style="--shpbg:url('${artPath(s.art)}');--shprm:url('${artPath('room-terrace')}')"><div class="shp-sc"></div>
    <div class="shp-w">${s.money().map(([i, n]) => `<span class="gml-w">${i}<b>${STORE_SHORT(n)}</b></span>`).join('')}</div><button data-back aria-label="Back" onclick="shopLeave()">‹</button>
    <h1>${s.name}</h1><p class="shp-time">${s.time()}</p>
    <div class="shp-f kit-plate">${tabs.length || ex ? `<div class="shp-row">${tabs.map(([id, n]) => `<button class="shp-tab ${id === tab ? 'on' : ''}" aria-pressed="${id === tab}" onclick="shopTabGo('${id}')">${denPlain}${n}</button>`).join('')}<i></i>${ex}</div>` : ''}<div class="shp-g${s.big && !shopWares[0]?.parts ? ' big' : ''}">${shopWares.map(shopCell).join('')}</div></div>
    ${shopBar(shopNow, ico)}</section>`;
  const g = document.querySelector('.shp-g'); if (g) g.scrollTop = keep; shopBarLook(bx);
  if (WonderAdventure.dealLeft(S)) storeTry(energyDealTick);
  clearInterval(shopTimer); shopTimer = setInterval(() => { const e = document.querySelector('.shp-time'); if (screen !== 'shop' || !e) return clearInterval(shopTimer); const t = SHOPS[shopNow].time(); if (e.dataset.t !== t) { e.innerHTML = t; e.dataset.t = t; } }, 15000);
}
// the ware's small card: what it is, how much she has, one gold button (and one for as many as she can take)
function shopAsk(i) {
  const w = shopWares[i]; if (!w) return;
  const max = w.many ? Math.min(w.left ?? 99, Math.floor(w.have / w.price), 99) : 1, no = w.left === 0 ? 'Sold out. ' + SHOPS[shopNow].time().replace(/<\/?b>/g, '') + '.' : w.lock ? (/^(SVIP|Guild Lv|Summon Lv)/.test(w.lock) ? 'Opens at ' + w.lock + '.' + (/^Summon/.test(w.lock) ? ` You have Lv. ${WonderGear.summonLevel(S).level}: Starlight Call raises it.` : '') : (w.no || w.lock) + '.') : w.price > w.have ? `You have ${fmt(w.have)}, it costs ${fmt(w.price)}.` : '';
  popup(`<div class="den-item shp-card"><div class="den-item-head bag-head" style="--rarity:${w.hue}"><i class="shp-t">${w.ico}${w.n > 1 ? `<b>${STORE_SHORT(w.n)}</b>` : ''}</i><div><b>${esc(w.name)}</b>${w.own === undefined ? '' : `<small>You have: ${fmt(w.own)}</small>`}${w.lim ? `<small>Left: ${w.left}</small>` : ''}</div></div>
    <p>${w.text || ''}${w.note ? ' ' + w.note : ''}</p>${no ? `<p class="den-why">${no}</p>` : ''}
    <div class="den-actions"><button class="den-gold" ${no ? 'disabled' : ''} onclick="shopBuy(${i},1)">${denPlain}Buy ${w.cur}${fmt(w.price)}</button>${max > 1 && !no ? `<button class="den-gold" onclick="shopBuy(${i},${max})">${denPlain}×${max} ${w.cur}${fmt(w.price * max)}</button>` : ''}</div></div>`);
}
function shopBuy(i, n) {
  const w = shopWares[i]; if (!w) return; let got = 0, why = '';
  while (got < n) { const r = w.buy(); if (r !== true) { why = typeof r === 'string' ? r : 'Not possible now.'; break; } got++; }
  if (!got) return toast(why); save(); wallet(); $('#modal')?.close?.(); if (screen === 'shop') showStore();
  toast(`${w.name}${w.n * got > 1 ? ' ×' + fmt(w.n * got) : ''}`);
}
function storeRefresh() { const r = Store.refresh(S); if (!r.ok) { toast(r.why); return; } save(); showStore(); }
function storeGift() {
  const g = Store.claimGift(S); if (!g) { toast('Already taken today'); return; }
  save(); if (screen === 'shop') showStore();
  resultShow({ title: 'Daily Gift', kicker: 'Maple’s Stall', win: true,
    body: `<div class="bag-gains">${bagGain({ kind: 'gold', n: g.gold })}${Object.entries(g.items).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('')}</div>`,
    buttons: [['Confirm', 'gold', '']] });
}
