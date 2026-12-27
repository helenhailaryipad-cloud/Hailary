'use strict';
// Sky Garden (2026-11-27, user: "let's make a garden", then "do it your way"). Own design: six garden beds (three open,
// the rest for gold), eight seeds bought with gold that grow on the real clock, watering (5 free a UTC day) that cuts
// the time left, watering AI friends' gardens for a bonus, harvest -> gold / XP / materials / bag items, Garden EXP and
// chests for total harvests. All numbers are placeholders. Optional save field S.garden (Garden.valid).
const Garden = {
  beds: 6,
  openFree: 3,
  bedPrice: [0, 0, 0, 2000, 5000, 10000],
  waterDaily: 5,
  waterCut: 0.25,          // a watering takes 25% of the time left (at least 10 minutes), once per planting
  waterMin: 30e3,             // at least 30 s sooner
  friendDaily: 5,          // friend gardens watered a day
  friendGift: { gold: 60, gexp: 5 },
  // seeds: id, name, minutes, price (gold), harvest
  // feed crops (user: "carrot, potato ... wheat the simplest and fastest, for hens"): harvest goes to the barn as feed
  seeds: [
    { id: 'wheat', name: 'Wheat', min: 1, price: 10, give: { feed: { wheat: 3 } }, gexp: 1, lv: 1 },   // every bed is chosen by hand again after a harvest (user 2026-12-10; regrow removed)
    { id: 'carrot', name: 'Carrot', min: 5, price: 30, give: { feed: { carrot: 3 } }, gexp: 2, lv: 1 },
    { id: 'potato', name: 'Potato', min: 15, price: 50, give: { feed: { potato: 3 } }, gexp: 3, lv: 2 },
    { id: 'corn', name: 'Corn', min: 90, price: 80, give: { feed: { corn: 3 } }, gexp: 5, lv: 3 },
    // second pass (2026-12-05): crops for the workshops and the Cookhouse, kept in the barn store (give.crop)
    { id: 'beet', name: 'Sugar Beet', min: 20, price: 60, give: { crop: { beet: 3 } }, gexp: 3, lv: 3 },
    { id: 'berry', name: 'Berry Bush', min: 40, price: 90, give: { crop: { berry: 3 } }, gexp: 4, lv: 4 },
    { id: 'apple', name: 'Apple Tree', min: 120, price: 150, give: { crop: { apple: 3 } }, gexp: 7, lv: 6 },
    { id: 'pumpkin', name: 'Pumpkin', min: 180, price: 200, give: { crop: { pumpkin: 2 } }, gexp: 9, lv: 8 },
    { id: 'sunpetal', name: 'Sunpetal', min: 30, price: 50, give: { gold: 180, xp: 20 }, gexp: 5, lv: 1 },
    { id: 'moonbell', name: 'Moonbell', min: 60, price: 90, give: { gold: 220, xp: 45, stone: 6 }, gexp: 8, lv: 1 },
    { id: 'dewleaf', name: 'Dewleaf', min: 120, price: 140, give: { xp: 80, stone: 15, items: { exp1: 1 } }, gexp: 12, lv: 2 },
    { id: 'starberry', name: 'Starberry', min: 180, price: 200, give: { gold: 300, gem: 2 }, gexp: 16, lv: 3 },
    { id: 'emberroot', name: 'Emberroot', min: 240, price: 260, give: { gold: 200, essence: 4, items: { shardbag: 1 } }, gexp: 20, lv: 4 },
    { id: 'lotus', name: 'Dream Lotus', min: 360, price: 380, give: { xp: 200, items: { sealbag: 1 } }, gexp: 28, rare: { petegg: 0.2 }, lv: 5 },
    { id: 'wishblossom', name: 'Wishblossom', min: 480, price: 500, give: { gold: 200, items: { wish: 1 } }, gexp: 36, rare: { chest2: 0.25 }, lv: 6 },
    { id: 'goldmelon', name: 'Goldmelon', min: 480, price: 450, give: { gold: 1600 }, gexp: 36, rare: { gold2: 0.3 }, lv: 6 },
  ],
  // the shop shows a seed once the garden reaches its level (every seed carries `lv` since the second pass; kept for old code)
  seedLevel: [1, 1, 2, 3, 4, 5, 6, 6],
  feeds: [{ id: 'wheat', name: 'Wheat', eats: 'hen' }, { id: 'carrot', name: 'Carrot', eats: 'cow' }, { id: 'potato', name: 'Potato', eats: 'sheep' }, { id: 'corn', name: 'Corn', eats: 'pig' }],
  levelExp(lv) { return 60 * lv; },
  chests: [{ at: 5, id: 'chest1' }, { at: 15, id: 'chest2' }, { at: 30, id: 'chest2' }, { at: 60, id: 'chest3' }, { at: 100, id: 'chest3' }],
  // Farm (user: "a simple pretty farm where they open in turn: hens 1-6, then cows, then sheep"): animals are bought one
  // by one in this order; each brings its goods on its own clock, tap to collect. farm = [{k, at}] in buying order.
  animals: [
    { k: 'hen', prod: 'egg', eat: 'wheat', name: 'Hen', good: 'Egg basket', min: 60, price: i => 500 * (i + 1), give: { gold: 80, xp: 15 }, gexp: 2 },
    { k: 'cow', prod: 'milk', eat: 'carrot', name: 'Cow', good: 'Fresh milk', min: 180, price: i => 4000 + 1500 * i, give: { gold: 260, stone: 6, xp: 30 }, gexp: 5 },
    { k: 'sheep', prod: 'wool', eat: 'potato', name: 'Sheep', good: 'Soft wool', min: 360, price: i => 9000 + 3000 * i, give: { gold: 420, essence: 3, xp: 50 }, gexp: 8 },
    { k: 'pig', prod: 'truffle', eat: 'corn', name: 'Piglet', good: 'Truffle basket', min: 480, price: i => 16000 + 4000 * i, give: { gold: 650, gem: 2, xp: 70 }, gexp: 12 },
  ],
  perKind: 6,
  nextAnimal(s) { const n = (Garden.state(s).farm || []).length; if (n >= Garden.animals.length * Garden.perKind) return null; const a = Garden.animals[Math.floor(n / Garden.perKind)], i = n % Garden.perKind; return { ...a, i, cost: a.price(i) }; },
  buyAnimal(s, now = Date.now()) { const v = Garden.state(s, now), a = Garden.nextAnimal(s); if (!a || s.gold < a.cost) return null; s.gold -= a.cost; v.farm.push({ k: a.k, at: now + Garden.farmMs(s, a) }); return a; },
  animal(k) { return Garden.animals.find(a => a.k === k); },
  collect(s, idx, now = Date.now()) {
    const v = Garden.state(s, now), f = v.farm[idx]; if (!f || !f.at || now < f.at) return null; const a = Garden.animal(f.k);
    Garden.give(s, a.give); f.at = 0; v.exp += a.gexp; v.goods = (v.goods || 0) + 1; v.store[a.prod] = (v.store[a.prod] || 0) + 1; Garden.feed(s, idx, now); return a;
  },
  // an animal works only when fed: one portion of its food starts its clock; at = 0 means hungry
  hungry(f) { return !!f && !f.at; },
  feed(s, idx, now = Date.now()) {
    const v = Garden.state(s, now), f = v.farm[idx]; if (!Garden.hungry(f)) return false; const a = Garden.animal(f.k);
    if (!(v.feed[a.eat] > 0)) return false; v.feed[a.eat]--; f.at = now + Garden.farmMs(s, a); return true;
  },
  collectAll(s, now = Date.now()) { const v = Garden.state(s, now), sum = { gold: 0, xp: 0, stone: 0, essence: 0, n: 0 };
    v.farm.forEach((f, i) => { if (Garden.hungry(f)) Garden.feed(s, i, now); else if (now >= f.at) { const a = Garden.collect(s, i, now); for (const k of ['gold', 'xp', 'stone', 'essence']) sum[k] += a.give[k] || 0; sum.n++; } }); return sum; },
  // Workshops and orders (user: "like FarmVille: lots to craft so the player stays busy"). Crops (barn feed) and animal
  // goods (store) are made into products in workshops (a queue of 3 jobs each, one after another, collect when done);
  // the Order Board asks for mixes of goods and pays gold, Garden EXP and now and then a Crystal Bundle. Goods can also be sold.
  // goods: every crop, animal good, product and dish has a barn sell price (`art` = picture id when not garden-<id>)
  goods: {
    wheat: { name: 'Wheat', sell: 2, art: 'i-wheat' }, carrot: { name: 'Carrot', sell: 4, art: 'i-carrot' }, potato: { name: 'Potato', sell: 6, art: 'i-potato' }, corn: { name: 'Corn', sell: 10, art: 'i-corn' },
    egg: { name: 'Egg basket', sell: 20 }, milk: { name: 'Milk', sell: 45 }, wool: { name: 'Wool', sell: 80 }, truffle: { name: 'Truffles', sell: 140 },
    flour: { name: 'Flour', sell: 12 }, cornmeal: { name: 'Cornmeal', sell: 28 }, bread: { name: 'Bread', sell: 60 }, cake: { name: 'Carrot cake', sell: 110 },
    butter: { name: 'Butter', sell: 110 }, cheese: { name: 'Cheese', sell: 170 }, yarn: { name: 'Yarn', sell: 190 }, scarf: { name: 'Scarf', sell: 420 },
    pie: { name: 'Potato pie', sell: 200 }, soup: { name: 'Truffle soup', sell: 360 },
    // second pass: crops (store), new products, Cookhouse dishes (cook: true)
    beet: { name: 'Sugar beet', sell: 8, art: 'i-beet' }, berry: { name: 'Berries', sell: 14, art: 'i-berry' }, apple: { name: 'Apples', sell: 30, art: 'i-apple' }, pumpkin: { name: 'Pumpkin', sell: 55, art: 'i-pumpkin' },
    sugar: { name: 'Sugar', sell: 40 }, malt: { name: 'Malt', sell: 70 },
    bun: { name: 'Sweet bun', sell: 95 }, tart: { name: 'Berry tart', sell: 260 }, puff: { name: 'Cream puffs', sell: 520 },
    cream: { name: 'Cream', sell: 120 }, yogurt: { name: 'Berry yogurt', sell: 150 }, icecream: { name: 'Ice cream', sell: 330 },
    mittens: { name: 'Mittens', sell: 480 }, blanket: { name: 'Patchwork blanket', sell: 1150 },
    berryjam: { name: 'Berry jam', sell: 120 }, applejam: { name: 'Apple jam', sell: 190 }, pumpsoup: { name: 'Pumpkin soup', sell: 280 },
    omelette: { name: 'Veggie Omelette', sell: 120, art: 'd-omelette', cook: true }, stew: { name: 'Hearty Stew', sell: 190, art: 'd-stew', cook: true },
    toast: { name: 'Cheesy Toast', sell: 420, art: 'd-toast', cook: true }, pancakes: { name: 'Berry Pancakes', sell: 260, art: 'd-pancakes', cook: true },
    chowder: { name: 'Golden Corn Chowder', sell: 340, art: 'd-chowder', cook: true }, porridge: { name: "Scholar's Porridge", sell: 290, art: 'd-porridge', cook: true },
    roast: { name: 'Pumpkin Roast', sell: 450, art: 'd-roast', cook: true }, crumble: { name: 'Apple Crumble', sell: 380, art: 'd-crumble', cook: true },
    risotto: { name: 'Truffle Risotto', sell: 720, art: 'd-risotto', cook: true }, feast: { name: 'Starlight Feast', sell: 2200, art: 'd-feast', cook: true },
    // from outside the garden (2026-12-27): fish lie in the basket of Moonwater Lake (lake.js), herbs come home from the Walk (forage.js, kept with the dyes; `herb` = not for sale here)
    fish: { name: 'Fish', sell: 25, pic: 'lake-basket' }, dewleaf: { name: 'Dewleaf', sell: 4, art: 'dewleaf', herb: true }, lotus: { name: 'Lotus', sell: 4, art: 'lotus', herb: true }, sunpetal: { name: 'Sunpetal', sell: 4, art: 'sunpetal', herb: true },
    fingers: { name: 'Fish Fingers', sell: 150, art: 'd-fingers', cook: true }, grill: { name: 'Grilled Fish', sell: 160, art: 'd-grill', cook: true }, fishsoup: { name: "Fisherman's Soup", sell: 210, art: 'd-fishsoup', cook: true },
    fishpie: { name: 'Fish Pie', sell: 340, art: 'd-fishpie', cook: true }, burger: { name: 'Fish Burger', sell: 400, art: 'd-burger', cook: true }, salad: { name: 'Herb Salad', sell: 110, art: 'd-salad', cook: true },
    tea: { name: 'Lotus Tea', sell: 140, art: 'd-tea', cook: true }, herring: { name: 'Winter Herring', sell: 420, art: 'd-herring', cook: true },
  },
  // Recipe ladder (second pass, user: "with levels new buildings open and each building's recipes rise: wheat, then
  // bread, then a bun, then a cake"): every recipe has `lv` (Garden level). Job `r` is the index in this list, so new
  // recipes are only appended (old saves keep their jobs); the Workshop shows them sorted by `lv`.
  shopsList: [
    { id: 'mill', name: 'Mill', lv: 1, price: 800, recipes: [{ out: 'flour', min: 2, need: { wheat: 3 }, lv: 1 }, { out: 'cornmeal', min: 6, need: { corn: 2 }, lv: 3 },
      { out: 'sugar', min: 5, need: { beet: 3 }, lv: 3 }, { out: 'malt', min: 12, need: { wheat: 4, corn: 1 }, lv: 6 }] },
    { id: 'bakery', name: 'Bakery', lv: 2, price: 2500, recipes: [{ out: 'bread', min: 8, need: { flour: 2, egg: 1 }, lv: 2 }, { out: 'cake', min: 20, need: { flour: 1, carrot: 2, egg: 2 }, lv: 4 },
      { out: 'bun', min: 12, need: { flour: 2, egg: 1, milk: 1 }, lv: 3 }, { out: 'tart', min: 30, need: { flour: 2, berry: 3, sugar: 1, butter: 1 }, lv: 6 }, { out: 'puff', min: 45, need: { flour: 2, sugar: 2, cream: 1, egg: 2 }, lv: 8 }] },
    { id: 'dairy', name: 'Dairy', lv: 3, price: 5000, recipes: [{ out: 'butter', min: 10, need: { milk: 2 }, lv: 3 }, { out: 'cheese', min: 25, need: { milk: 3 }, lv: 4 },
      { out: 'cream', min: 8, need: { milk: 2 }, lv: 5 }, { out: 'yogurt', min: 20, need: { milk: 2, berry: 2 }, lv: 7 }, { out: 'icecream', min: 35, need: { cream: 1, sugar: 1, berry: 2 }, lv: 9 }] },
    { id: 'loom', name: 'Weaver', lv: 4, price: 8000, recipes: [{ out: 'yarn', min: 15, need: { wool: 2 }, lv: 4 }, { out: 'scarf', min: 40, need: { yarn: 2 }, lv: 5 },
      { out: 'mittens', min: 50, need: { yarn: 2, wool: 1 }, lv: 6 }, { out: 'blanket', min: 90, need: { yarn: 4, wool: 2 }, lv: 8 }] },
    { id: 'kitchen', name: 'Kitchen', lv: 5, price: 12000, recipes: [{ out: 'pie', min: 30, need: { potato: 3, flour: 1, butter: 1 }, lv: 5 }, { out: 'soup', min: 45, need: { truffle: 1, potato: 2, milk: 1 }, lv: 6 },
      { out: 'berryjam', min: 20, need: { berry: 3, sugar: 1 }, lv: 5 }, { out: 'applejam', min: 30, need: { apple: 3, sugar: 1 }, lv: 7 }, { out: 'pumpsoup', min: 40, need: { pumpkin: 1, milk: 1, butter: 1 }, lv: 8 }] },
    // Cookhouse (second pass): dishes open by Cooking level (`clv`), give Cooking EXP (`cexp`) when collected; a dish is
    // eaten for a timed buff (`buff`: k = one buff per kind, fx = stats() keys, h = hours) or sold in the barn
    { id: 'cook', name: 'Cookhouse', lv: 2, price: 1500, cook: true, recipes: [
      { out: 'omelette', min: 5, need: { egg: 2, carrot: 2 }, clv: 1, cexp: 10, buff: { k: 'atk', fx: { attackPercent: 5 }, h: 2, text: 'ATK +5%' } },
      { out: 'stew', min: 10, need: { potato: 2, carrot: 2, bread: 1 }, clv: 2, cexp: 16, buff: { k: 'hp', fx: { healthPercent: 6 }, h: 2, text: 'HP +6%' } },
      { out: 'toast', min: 12, need: { bread: 1, cheese: 1, butter: 1 }, clv: 3, cexp: 22, buff: { k: 'def', fx: { defensePercent: 6 }, h: 2, text: 'DEF +6%' } },
      { out: 'pancakes', min: 15, need: { flour: 2, egg: 1, berry: 2, sugar: 1 }, clv: 4, cexp: 28, buff: { k: 'crit', fx: { crit: 3 }, h: 2, text: 'Crit +3%' } },
      { out: 'chowder', min: 20, need: { corn: 2, milk: 2, butter: 1 }, clv: 5, cexp: 34, buff: { k: 'gold', fx: { goldPct: 15 }, h: 2, text: 'Gold +15%' } },
      { out: 'porridge', min: 20, need: { malt: 1, milk: 1, berry: 1 }, clv: 5, cexp: 34, buff: { k: 'exp', fx: { expBonus: 10 }, h: 2, text: 'EXP +10%' } },
      { out: 'roast', min: 25, need: { pumpkin: 1, potato: 2, cheese: 1 }, clv: 6, cexp: 42, buff: { k: 'guard', fx: { damageReduction: 3 }, h: 2, text: 'DMG taken −3%' } },
      { out: 'crumble', min: 25, need: { apple: 2, flour: 1, butter: 1, sugar: 1 }, clv: 7, cexp: 50, buff: { k: 'cdmg', fx: { critDamage: 15 }, h: 2, text: 'Crit DMG +15%' } },
      { out: 'risotto', min: 30, need: { truffle: 1, cheese: 1, cream: 1, corn: 1 }, clv: 8, cexp: 60, buff: { k: 'dmg', fx: { damageBonus: 4 }, h: 2, text: 'DMG +4%' } },
      { out: 'feast', min: 45, need: { pumpsoup: 1, tart: 1, puff: 1, soup: 1 }, clv: 10, cexp: 90, buff: { k: 'feast', fx: { attackPercent: 4, healthPercent: 4, defensePercent: 4 }, h: 3, text: 'ATK, HP, DEF +4%' } },
      // fish and herbs (2026-12-27); no meat: the animals of the farm live. A dish with `month` opens for good with the first guest of that month
      { out: 'fingers', min: 8, need: { fish: 3, flour: 1, egg: 1 }, clv: 1, cexp: 12, buff: { k: 'acc', fx: { accuracy: 3 }, h: 2, text: 'Accuracy +3%' } },
      { out: 'grill', min: 10, need: { fish: 3, potato: 2, carrot: 1 }, clv: 2, cexp: 16, buff: { k: 'elem', fx: { elementalAttackPercent: 5 }, h: 2, text: 'ELEM. ATK +5%' } },
      { out: 'salad', min: 6, need: { dewleaf: 3, carrot: 2 }, clv: 2, cexp: 14, buff: { k: 'dodge', fx: { dodge: 3 }, h: 2, text: 'Dodge +3%' } },
      { out: 'fishsoup', min: 15, need: { fish: 3, potato: 2, carrot: 1, milk: 1 }, clv: 3, cexp: 22, buff: { k: 'eldef', fx: { elementalDefensePercent: 6 }, h: 2, text: 'ELEM. DEF +6%' } },
      { out: 'tea', min: 10, need: { lotus: 2, sunpetal: 1, sugar: 1 }, clv: 4, cexp: 24, buff: { k: 'cres', fx: { critResistance: 4 }, h: 2, text: 'Crit RES +4%' } },
      { out: 'fishpie', min: 20, need: { fish: 3, flour: 2, butter: 1, egg: 1 }, clv: 5, cexp: 34, buff: { k: 'arp', fx: { penetrationPercent: 5 }, h: 2, text: 'ARP +5%' } },
      { out: 'burger', min: 20, need: { fish: 3, bread: 1, cheese: 1, beet: 1 }, clv: 6, cexp: 42, buff: { k: 'block', fx: { block: 4 }, h: 2, text: 'Block +4%' } },
      { out: 'herring', min: 25, need: { fish: 5, beet: 2, potato: 2, egg: 1 }, clv: 1, month: 1, cexp: 40, buff: { k: 'guest', fx: { attackPercent: 3, healthPercent: 3 }, h: 3, text: 'ATK, HP +3%' } },
    ] },
  ],
  queue: 3, orderSlots: 6, orderWait: 2 * 60e3,
  // `orderBundles` marked orders a UTC day pay a Crystal Bundle on top (prisms until 2026-12-27: no free prisms any more; the order's flag is still called `prisms`) (turning the board over had no end), and the gold of an order grows with
  // the hero (`orderGrow` levels = once more its worth), or a day's cooking is worth nothing beside one dungeon
  orderBundles: 2, orderGrow: 100,
  bundleLeft(s, now = Date.now()) { const t = Garden.state(s, now).today; return Math.max(0, Garden.orderBundles - (t.p || 0)); },
  orderPay(s, o, now = Date.now()) { const lv = globalThis.WonderProgress?.level ? WonderProgress.level(s.xp || 0) : 1; return { gold: Math.round((40 + (o.gold - 40) * (1 + lv / Garden.orderGrow)) * (1 + Garden.perk(s, 'orders'))), bundle: o.prisms && Garden.bundleLeft(s, now) ? 1 : 0 }; },
  herbs(s, w) { const D = globalThis.Dyes; return D ? (w ? D.state(s) : D.look(s)).f : {}; },
  have(s, id) { if (id === 'fish') return globalThis.Lake?.basket(s) || 0; if (Garden.goods[id]?.herb) return Garden.herbs(s)[id] || 0; const v = Garden.state(s); return Garden.feeds.some(f => f.id === id) ? v.feed[id] || 0 : v.store[id] || 0; },
  take(s, id, n) { if (id === 'fish') { Lake.state(s).k -= n; return; } if (Garden.goods[id]?.herb) { const f = Garden.herbs(s, true); f[id] = (f[id] || 0) - n; return; } const v = Garden.state(s), box = Garden.feeds.some(f => f.id === id) ? v.feed : v.store; box[id] = (box[id] || 0) - n; },
  put(s, id, n) { const v = Garden.state(s), box = Garden.feeds.some(f => f.id === id) ? v.feed : v.store; box[id] = (box[id] || 0) + n; },
  shop(id) { return Garden.shopsList.find(x => x.id === id); },
  buyShop(s, id) { const v = Garden.state(s), w = Garden.shop(id); if (!w || v.shops[id] || Garden.level(s).lv < w.lv || s.gold < w.price) return false; s.gold -= w.price; v.shops[id] = { jobs: [] }; return true; },
  // jobs run one after another: a new job starts when the last one in the queue ends (or now)
  make(s, id, r, now = Date.now()) {
    const v = Garden.state(s, now), w = Garden.shop(id), q = v.shops[id], rc = w?.recipes[r];
    if (!q || !rc || Garden.recipeWhy(s, w, rc) || q.jobs.length >= Garden.queue || Object.entries(rc.need).some(([k, n]) => Garden.have(s, k) < n)) return false;
    for (const [k, n] of Object.entries(rc.need)) Garden.take(s, k, n);
    const start = Math.max(now, ...q.jobs.map(j => j.at)); q.jobs.push({ r, at: start + Garden.jobMs(s, rc) }); return true;
  },
  collectShop(s, id, now = Date.now()) {
    const v = Garden.state(s, now), w = Garden.shop(id), q = v.shops[id]; if (!q) return [];
    const done = q.jobs.filter(j => now >= j.at); q.jobs = q.jobs.filter(j => now < j.at);
    for (const j of done) { const rc = w.recipes[j.r]; Garden.put(s, rc.out, 1); v.exp += 2; if (w.cook) v.cook.exp += rc.cexp || 0; } return done.map(j => w.recipes[j.r].out);
  },
  sell(s, id, n = 1) { const g = Garden.goods[id]; n = Math.min(n, Garden.have(s, id)); if (!g || n < 1) return 0; Garden.take(s, id, n); s.gold += g.sell * n; return g.sell * n; },
  // the goods she can make or grow now decide what orders ask for
  known(s) {
    const v = Garden.state(s), L = Garden.level(s).lv, ids = new Set();
    Garden.seeds.forEach((sd, i) => { if (L >= Garden.seedLv(i)) for (const box of [sd.give.feed, sd.give.crop]) Object.keys(box || {}).forEach(k => ids.add(k)); });
    for (const f of v.farm) ids.add(Garden.animal(f.k).prod);
    // a product is asked for once its workshop is built and its recipe is open (dishes are not ordered)
    for (const w of Garden.shopsList) if (v.shops[w.id] && !w.cook) w.recipes.forEach(rc => { if ((rc.lv || w.lv) <= L && Object.keys(rc.need).every(k => ids.has(k) || Garden.goods[k])) ids.add(rc.out); });
    if (s.fishCards && globalThis.Lake) ids.add('fish');   // neighbours like fish too
    return [...ids].filter(id => Garden.goods[id]);
  },
  newOrder(s, n, now = Date.now()) {
    const ids = Garden.known(s); let h = (n * 2654435761) >>> 0; const rnd = () => (h = (h * 1103515245 + 12345) >>> 0) / 4294967296;
    const kinds = 1 + Math.floor(rnd() * Math.min(3, ids.length)), need = {}, pool = [...ids];
    for (let i = 0; i < kinds && pool.length; i++) { const id = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; const cheap = Garden.goods[id].sell < 30; need[id] = cheap ? 3 + Math.floor(rnd() * 6) : 1 + Math.floor(rnd() * 3); }
    const worth = Object.entries(need).reduce((a, [k, c]) => a + Garden.goods[k].sell * c, 0);
    return { need, gold: Math.round(worth * 1.6 + 40), gexp: 4 + Math.round(worth / 40), prisms: n % 5 === 4 ? 10 : 0, at: now };
  },
  board(s, now = Date.now()) {
    const v = Garden.state(s, now);
    while (v.orders.length < Garden.orderSlots) v.orders.push(Garden.newOrder(s, v.oseq++, now));
    return v.orders;
  },
  deliver(s, i, now = Date.now()) {
    const v = Garden.state(s, now), o = Garden.board(s, now)[i]; if (!o || now < o.at || Object.entries(o.need).some(([k, n]) => Garden.have(s, k) < n)) return null;
    for (const [k, n] of Object.entries(o.need)) Garden.take(s, k, n);
    const { gold, bundle } = Garden.orderPay(s, o, now); if (bundle) { v.today.p = (v.today.p || 0) + 1; globalThis.WonderGear?.bagAdd?.(s, 'stonebag', bundle); }
    s.gold += gold; v.exp += o.gexp; v.odone++;
    v.orders[i] = { ...Garden.newOrder(s, v.oseq++, now), at: now + Garden.orderWait }; return { ...o, gold, bundle };
  },
  skipOrder(s, i, now = Date.now()) { const v = Garden.state(s, now); Garden.board(s, now); if (!v.orders[i] || now < v.orders[i].at) return false; v.orders[i] = { ...Garden.newOrder(s, v.oseq++, now), at: now + Garden.orderWait }; return true; },
  canDeliver(s, o, now = Date.now()) { return now >= o.at && Object.entries(o.need).every(([k, n]) => Garden.have(s, k) >= n); },
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  seed(id) { return Garden.seeds.find(x => x.id === id); },
  state(s, now = Date.now()) {
    const v = s.garden ??= {};
    v.open ??= Garden.openFree; v.plots ??= Array.from({ length: Garden.beds }, () => null); v.exp ??= 0; v.harvests ??= 0; v.got ??= []; v.farm ??= []; v.feed ??= {}; v.store ??= {}; v.shops ??= {}; v.orders ??= []; v.oseq ??= 0; v.odone ??= 0; v.cook ??= { exp: 0 }; v.buffs ??= {}; v.pets ??= []; v.out ??= [];
    const d = Garden.day(now); if (!v.today || v.today.d !== d) v.today = { d, water: 0, friends: [] };
    return v;
  },
  level(s) { const v = Garden.state(s); let lv = 1, e = v.exp; while (e >= Garden.levelExp(lv)) { e -= Garden.levelExp(lv); lv++; } return { lv, exp: e, need: Garden.levelExp(lv) }; },
  seedLv(i) { const sd = Garden.seeds[i]; return sd.lv ?? Garden.seedLevel[i - Garden.feeds.length]; },
  unlocked(s, i) { return Garden.level(s).lv >= Garden.seedLv(i); },
  left(p, now = Date.now()) { return p ? Math.max(0, p.at - now) : 0; },
  ripe(p, now = Date.now()) { return !!p && now >= p.at; },
  buyBed(s) { const v = Garden.state(s), i = v.open, price = Garden.bedPrice[i]; if (i >= Garden.beds || s.gold < price) return false; s.gold -= price; v.open++; return true; },
  plant(s, bed, id, now = Date.now()) {
    const v = Garden.state(s, now), sd = Garden.seed(id), i = Garden.seeds.indexOf(sd);
    if (!sd || bed < 0 || bed >= v.open || v.plots[bed] || !Garden.unlocked(s, i) || s.gold < sd.price) return false;
    s.gold -= sd.price; v.plots[bed] = { seed: id, at: now + sd.min * 60e3, set: now }; return true;
  },
  // a crop that grows again by itself (wheat) stays until she digs it up to plant something else
  dig(s, bed, now = Date.now()) { const v = Garden.state(s, now), p = v.plots[bed]; if (!p || !Garden.seed(p.seed)?.regrow) return false; v.plots[bed] = null; return true; },
  water(s, bed, now = Date.now()) {
    const v = Garden.state(s, now), p = v.plots[bed];
    if (!p || p.w || Garden.ripe(p, now) || v.today.water >= Garden.waterMax(s)) return 0;
    const cut = Math.max(Garden.waterMin, Garden.left(p, now) * (Garden.waterCut + Garden.perk(s, 'water'))); p.at = Math.max(now, p.at - cut); p.w = 1; v.today.water++; return cut;
  },
  harvest(s, bed, now = Date.now(), rng = Math.random) {
    const v = Garden.state(s, now), p = v.plots[bed]; if (!Garden.ripe(p, now)) return null;
    const sd = Garden.seed(p.seed), out = { ...sd.give, items: { ...(sd.give.items || {}) } };
    for (const [id, ch] of Object.entries(sd.rare || {})) if (rng() < ch) out.items[id] = (out.items[id] || 0) + 1;
    // Twilight Harvest (Daily Must-Do, Time Limited): gold, XP, materials and feed of a harvest x mul while it is live
    // the garden pup out in the garden adds `perk('harvest')` on top
    const m = (typeof MustDo !== 'undefined' ? MustDo.timedMul('harvest', now) : 1) * (1 + Garden.perk(s, 'harvest'));
    if (m !== 1) { for (const k of ['gold', 'xp', 'stone', 'gem', 'essence']) if (out[k]) out[k] = Math.round(out[k] * m); for (const box of ['feed', 'crop']) if (out[box]) out[box] = Object.fromEntries(Object.entries(out[box]).map(([k, n]) => [k, Math.round(n * m)])); }
    Garden.give(s, out); v.plots[bed] = null; v.harvests++; v.exp += sd.gexp;
    const card = typeof Album !== 'undefined' ? Album.drop(s, 'garden', 0, rng) : null; // Wonder Album: Garden Friends cards
    return { seed: sd, ...out, card };
  },
  give(s, r) {
    s.gold += r.gold || 0;
    if (r.feed) { const v = Garden.state(s); for (const [k, n] of Object.entries(r.feed)) v.feed[k] = (v.feed[k] || 0) + n; }
    if (r.crop) { const v = Garden.state(s); for (const [k, n] of Object.entries(r.crop)) v.store[k] = (v.store[k] || 0) + n; }
    if (r.xp && globalThis.WonderProgress?.award) WonderProgress.award(s, r.xp);
    if ((r.stone || r.gem || r.essence) && globalThis.WonderGear?.state) { const eq = WonderGear.state(s); s.equipment = eq; for (const k of ['stone', 'gem', 'essence']) if (r[k]) eq.materials[k] = (eq.materials[k] || 0) + r[k]; }
    for (const [id, n] of Object.entries(r.items || {})) if (n && globalThis.WonderGear?.bagAdd) WonderGear.bagAdd(s, id, n);
  },
  friendWater(s, id, now = Date.now()) {
    const v = Garden.state(s, now); if (v.today.friends.includes(id) || v.today.friends.length >= Garden.friendDaily) return null;
    v.today.friends.push(id); s.gold += Garden.friendGift.gold; v.exp += Garden.friendGift.gexp; return Garden.friendGift;
  },
  chestClaim(s, i) { const v = Garden.state(s), c = Garden.chests[i]; if (!c || v.got.includes(i) || v.harvests < c.at) return null; if (globalThis.WonderGear?.bagAdd) WonderGear.bagAdd(s, c.id, 1); v.got.push(i); return c; },
  due(s, now = Date.now()) { const v = Garden.state(s, now); return v.farm.some(f => f.at ? now >= f.at : v.feed[Garden.animal(f.k).eat] > 0) || Object.values(v.shops).some(q => q.jobs.some(j => now >= j.at)) || v.orders.some(o => Garden.canDeliver(s, o, now)) || v.plots.some(p => Garden.ripe(p, now)) || Garden.chests.some((c, i) => v.harvests >= c.at && !v.got.includes(i)); },
  // ---- second pass (2026-12-05): recipe gates, Cooking, buffs, garden pets ----
  // why a recipe cannot be started now ('' = it can): Garden level for workshop recipes, Cooking level for dishes
  recipeWhy(s, w, rc) { if (w.cook) { const c = Garden.cookLevel(s).lv; return c < (rc.clv || 1) ? 'Cooking Lv. ' + rc.clv : rc.month && !globalThis.Lake?.had(s, rc.month) ? `Catch a ${LK_MONTHS[rc.month]} guest` : ''; } const L = Garden.level(s).lv, need = rc.lv || w.lv; return L < need ? 'Garden Lv. ' + need : ''; },
  jobMs(s, rc) { return Math.round(rc.min * 60e3 * (1 - Garden.perk(s, 'work'))); },
  farmMs(s, a) { return Math.round(a.min * 60e3 * (1 - Garden.perk(s, 'farm'))); },
  waterMax(s) { return Garden.waterDaily + Garden.perk(s, 'wet'); },
  dish(id) { const w = Garden.shop('cook'); return w.recipes.find(rc => rc.out === id) || null; },
  dishes() { return Garden.shop('cook').recipes; },
  // Cooking level: separate EXP (`S.garden.cook.exp`) from collected dishes; each level past 1 adds a lasting stat
  cookNeed(lv) { return 30 * lv; },
  cookMax: 15,
  cookPerLv: { attack: 6, health: 50 },
  cookLevel(s) { let lv = 1, e = s?.garden?.cook?.exp || 0; while (lv < Garden.cookMax && e >= Garden.cookNeed(lv)) { e -= Garden.cookNeed(lv); lv++; } return { lv, exp: e, need: Garden.cookNeed(lv), max: lv >= Garden.cookMax }; },
  // eat a dish from the barn: its buff (one per kind) runs `h` hours from now; eating again refreshes it
  eat(s, id, now = Date.now()) {
    const v = Garden.state(s, now), d = Garden.dish(id); if (!d || Garden.have(s, id) < 1) return null;
    Garden.take(s, id, 1); for (const [k, t] of Object.entries(v.buffs)) if (t <= now) delete v.buffs[k];
    v.buffs[d.buff.k] = now + d.buff.h * 3600e3; return d;
  },
  buffKinds() { return Garden.dishes().map(d => d.buff.k); },
  activeBuffs(s, now = Date.now()) { const b = s?.garden?.buffs || {}; return Garden.dishes().filter(d => b[d.buff.k] > now).map(d => ({ dish: d, until: b[d.buff.k], left: b[d.buff.k] - now })); },
  // lasting Cooking stats + active dish buffs, added in stats() (gear-data.js). goldPct is read by goldMul, not stats().
  bonus(s, now = Date.now()) {
    const v = s?.garden, b = {}; if (!v) return b; const lv = Garden.cookLevel(s).lv - 1;
    for (const [k, n] of Object.entries(Garden.cookPerLv)) if (lv > 0) b[k] = n * lv;
    for (const x of Garden.activeBuffs(s, now)) for (const [k, n] of Object.entries(x.dish.buff.fx)) if (k !== 'goldPct') b[k] = (b[k] || 0) + n;
    return b;
  },
  goldMul(s, now = Date.now()) { const g = Garden.activeBuffs(s, now).find(x => x.dish.buff.fx.goldPct); return 1 + (g ? g.dish.buff.fx.goldPct / 100 : 0); },
  // Garden pets: bought once (gold or prisms, from a Garden level); up to `outMax` are out in the garden and only those
  // give their perk (`perk(s, key)` = the sum of the perks of the pets out)
  petsList: [
    { id: 'dog', name: 'Biscuit', kind: 'Garden Pup', lv: 2, gold: 3000, perk: 'harvest', val: 0.15, text: 'Guards the beds: harvests +15%' },
    { id: 'cat', name: 'Marmalade', kind: 'Barn Cat', lv: 2, gold: 3000, perk: 'work', val: 0.15, text: 'Workshop and Cookhouse jobs 15% faster' },
    { id: 'bunny', name: 'Clover', kind: 'Meadow Bunny', lv: 3, gold: 5000, perk: 'water', val: 0.15, text: 'Watering cuts 40% of the time left (not 25%)' },
    { id: 'duck', name: 'Puddle', kind: 'Duckling', lv: 3, prisms: 40, perk: 'wet', val: 2, text: '+2 waterings a day' },
    { id: 'hedgehog', name: 'Bramble', kind: 'Hedgehog', lv: 4, gold: 8000, perk: 'farm', val: 0.1, text: 'Farm animals bring their goods 10% sooner' },
    { id: 'fox', name: 'Ember', kind: 'Fox Cub', lv: 5, prisms: 60, perk: 'orders', val: 0.1, text: 'Orders pay 10% more gold' },
    // Friendship pups (2026-12-15, user: "in another game a union let you keep one or two dogs in the garden"): free while a friendship
    // holds (pact.js), always out, not counted in `outMax`; their perks work only while the friendship holds.
    { id: 'pupl', name: 'Lumi', kind: 'Friendship Pup', lv: 1, pact: true, perk: 'harvest', val: 0.05, text: 'Harvests +5% (while your friendship holds)' },
    { id: 'pupc', name: 'Comet', kind: 'Friendship Pup', lv: 1, pact: true, perk: 'orders', val: 0.05, text: 'Orders pay 5% more gold (while your friendship holds)' },
  ],
  pactOn(s) { return typeof Pact !== 'undefined' && Pact.on(s); },
  outCount(v) { return (v.out || []).filter(id => !Garden.pet(id)?.pact).length; },
  outMax: 3,
  pet(id) { return Garden.petsList.find(p => p.id === id) || null; },
  perk(s, key) { const out = s?.garden?.out || [], pa = Garden.pactOn(s); return Garden.petsList.reduce((a, p) => a + (p.perk === key && out.includes(p.id) && (!p.pact || pa) ? p.val : 0), 0); },
  adoptWhy(s, id) { const p = Garden.pet(id), v = s?.garden; if (!p) return 'Unknown'; if (v?.pets?.includes(id)) return 'Already yours'; if (p.pact && !Garden.pactOn(s)) return 'Needs a friendship'; if (Garden.level(s).lv < p.lv) return 'Garden Lv. ' + p.lv; if (p.gold && s.gold < p.gold) return 'Not enough gold'; if (p.prisms && (s.scales || 0) < p.prisms) return 'Not enough prisms'; return ''; },
  adopt(s, id, now = Date.now()) {
    const v = Garden.state(s, now), p = Garden.pet(id); if (Garden.adoptWhy(s, id)) return null;
    if (p.gold) s.gold -= p.gold; if (p.prisms) s.scales -= p.prisms; v.pets.push(id); if (p.pact || Garden.outCount(v) < Garden.outMax) v.out.push(id); return p;
  },
  // out = true sends a pet into the garden (refused when `outMax` are out), false lets it rest in the cottage
  setOut(s, id, out) { const v = Garden.state(s); if (!v.pets.includes(id)) return false; const on = v.out.includes(id); if (out === on) return true; if (out) { if (!Garden.pet(id)?.pact && Garden.outCount(v) >= Garden.outMax) return false; v.out.push(id); } else v.out = v.out.filter(x => x !== id); return true; },
  valid(v) {
    const int = n => Number.isSafeInteger(n) && n >= 0;
    return v === undefined || (!!v && typeof v === 'object' && (v.open === undefined || int(v.open) && v.open <= Garden.beds)
      && (v.plots === undefined || Array.isArray(v.plots) && v.plots.length === Garden.beds && v.plots.every(p => p === null || !!p && !!Garden.seed(p.seed) && int(p.at) && (p.set === undefined || int(p.set)) && (p.w === undefined || p.w === 1)))
      && (v.farm === undefined || Array.isArray(v.farm) && v.farm.length <= Garden.animals.length * Garden.perKind && v.farm.every((f, i) => !!f && f.k === Garden.animals[Math.floor(i / Garden.perKind)].k && int(f.at))) && (v.goods === undefined || int(v.goods))
      && (v.store === undefined || !!v.store && typeof v.store === 'object' && Object.entries(v.store).every(([k, n]) => !!Garden.goods[k] && int(n)))
      && (v.shops === undefined || !!v.shops && typeof v.shops === 'object' && Object.entries(v.shops).every(([k, q]) => !!Garden.shop(k) && !!q && Array.isArray(q.jobs) && q.jobs.length <= Garden.queue && q.jobs.every(j => int(j.r) && j.r < Garden.shop(k).recipes.length && int(j.at))))
      && (v.orders === undefined || Array.isArray(v.orders) && v.orders.length <= Garden.orderSlots && v.orders.every(o => !!o && !!o.need && Object.entries(o.need).every(([k, n]) => !!Garden.goods[k] && int(n)) && int(o.gold) && int(o.gexp) && int(o.prisms) && int(o.at)))
      && (v.oseq === undefined || int(v.oseq)) && (v.odone === undefined || int(v.odone))
      && (v.feed === undefined || !!v.feed && typeof v.feed === 'object' && Object.entries(v.feed).every(([k, n]) => Garden.feeds.some(x => x.id === k) && int(n)))
      && (v.exp === undefined || int(v.exp)) && (v.harvests === undefined || int(v.harvests))
      && (v.got === undefined || Array.isArray(v.got) && v.got.every(i => int(i) && i < Garden.chests.length) && new Set(v.got).size === v.got.length)
      && (v.today === undefined || !!v.today && /^\d{4}-\d{2}-\d{2}$/.test(v.today.d) && int(v.today.water) && (v.today.p === undefined || int(v.today.p)) && Array.isArray(v.today.friends) && v.today.friends.length <= Garden.friendDaily)
      && (v.cook === undefined || !!v.cook && typeof v.cook === 'object' && int(v.cook.exp) && v.cook.exp <= 1e9)
      && (v.buffs === undefined || !!v.buffs && typeof v.buffs === 'object' && !Array.isArray(v.buffs) && Object.entries(v.buffs).every(([k, t]) => Garden.buffKinds().includes(k) && int(t) && t <= 1e15))
      && (v.pets === undefined || Array.isArray(v.pets) && new Set(v.pets).size === v.pets.length && v.pets.every(id => !!Garden.pet(id)))
      && (v.out === undefined || Array.isArray(v.out) && v.out.filter(id => !Garden.pet(id)?.pact).length <= Garden.outMax && new Set(v.out).size === v.out.length && v.out.every(id => (v.pets || []).includes(id))));
  },
};
globalThis.Garden = Garden;

// GARDEN_UI
let gardenTimer = 0, gardenPick = -1, gardenTab = 'beds';
const gdArt = n => artPath('garden-' + n);
const gdClock = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? h + 'h ' + String(m).padStart(2, '0') + 'm' : m + 'm ' + String(s % 60).padStart(2, '0') + 's'; };
function gdStage(p, now = Date.now()) {
  if (Garden.ripe(p, now)) return gdArt(p.seed);
  const t = 1 - Garden.left(p, now) / Math.max(1, p.at - (p.set || p.at - 1));
  return gdArt((t < .5 ? 'sprout-' : 'young-') + p.seed);
}
function gdBed(i, v, now) {
  if (i >= v.open) return `<button class="gd-bed locked" onclick="gardenBuyBed(${i})">${denPlain}<img class="gd-soil" src="${gdArt('plot')}" alt=""><span class="gd-lock">${wico('lock')}<b>${i === v.open ? fmt(Garden.bedPrice[i]) + ' gold' : 'Locked'}</b></span></button>`;
  const p = v.plots[i];
  if (!p) return `<button class="gd-bed" onclick="gardenSeeds(${i})">${denPlain}<img class="gd-soil" src="${gdArt('plot')}" alt=""><span class="gd-plus">+</span><small class="gd-tag">Plant</small></button>`;
  const ripe = Garden.ripe(p, now), sd = Garden.seed(p.seed);
  return `<button class="gd-bed ${ripe ? 'ripe' : ''}" onclick="gardenTap(${i})">${denPlain}<img class="gd-soil" src="${gdArt('plot')}" alt=""><img class="gd-plant" src="${gdStage(p, now)}" alt="${sd.name}">${ripe ? '<small class="gd-tag ready">Harvest!</small>' : `<small class="gd-tag" data-left="${i}">${gdClock(Garden.left(p, now))}</small>${p.w ? '<i class="gd-wet">💧</i>' : ''}`}</button>`;
}
function showGarden() {
  clearInterval(gardenTimer); const keep = document.querySelector('.gd-farmscroll,.gd-workscroll')?.scrollTop;
  const v = Garden.state(S), now = Date.now(), L = Garden.level(S), chest = Garden.chests.find((c, i) => !v.got.includes(i));
  const ci = Garden.chests.indexOf(chest), chestReady = chest && v.harvests >= chest.at, worky = ['work', 'orders', 'cook'].includes(gardenTab);
  const cookDue = !!v.shops.cook?.jobs.some(j => now >= j.at), workDue = Object.entries(v.shops).some(([id, q]) => id !== 'cook' && q.jobs.some(j => now >= j.at));
  $('#main').innerHTML = `<section class="gd-room ${gardenTab === 'farm' ? 'farm' : ''} ${worky ? 'work' : ''} ${gardenTab === 'pets' ? 'petsview' : ''}" style="--gdbg:url('${gdArt(gardenTab === 'farm' ? 'farm-bg' : worky ? 'work-bg' : 'bg')}');--gdfence:url('${gdArt('farm-fence')}')">
   <div class="gd-top"><button data-back aria-label="Back" onclick="go('home')">‹</button><div class="gd-title"><b>Sky Garden</b><small>Garden Lv. ${L.lv} · <i style="--p:${Math.round(L.exp / L.need * 100)}%"></i> ${L.exp}/${L.need}</small></div><span class="gd-rg">${typeof yardOpen==='function'&&(typeof Unlocks==='undefined'||globalThis.WOW_NO_GATE||Unlocks.open(S,Unlocks.list.find(u=>u.id==='yard')))?`<button class="gd-tohome" onclick="yardOpen('garden')" aria-label="Home">${denPlain}<img src="${artPath('drawer-yard')}" alt=""><span>Home</span></button>`:''}<span class="gd-gold">${uiIcon('gold')}${fmt(S.gold)}</span></span></div>
   <div class="gd-tabs"><button class="${gardenTab === 'beds' ? 'on' : ''}" onclick="gardenTab='beds';showGarden()">${denPlain}<em class="gd-te">${wico('sprout')}</em><span class="gd-tl">Garden</span></button><button class="${gardenTab === 'farm' ? 'on' : ''}" onclick="gardenTab='farm';showGarden()">${denPlain}<em class="gd-te">${wico('hen')}</em><span class="gd-tl">Farm</span>${v.farm.some(f => now >= f.at) ? '<i></i>' : ''}</button><button class="${gardenTab === 'work' ? 'on' : ''}" onclick="gardenTab='work';showGarden()">${denPlain}<em class="gd-te">${wico('hammer')}</em><span class="gd-tl">Workshop</span>${workDue ? '<i></i>' : ''}</button><button class="${gardenTab === 'orders' ? 'on' : ''}" onclick="gardenTab='orders';showGarden()">${denPlain}<em class="gd-te">${wico('scroll')}</em><span class="gd-tl">Orders</span>${Garden.board(S, now).some(o => Garden.canDeliver(S, o, now)) ? '<i></i>' : ''}</button><button class="${gardenTab === 'cook' ? 'on' : ''}" onclick="gardenTab='cook';showGarden()">${denPlain}<em class="gd-te">${wico('pot')}</em><span class="gd-tl">Cooking</span>${cookDue ? '<i></i>' : ''}</button><button class="${gardenTab === 'pets' ? 'on' : ''}" onclick="gardenTab='pets';showGarden()">${denPlain}<em class="gd-te">${wico('paw')}</em><span class="gd-tl">Pets</span></button></div>
   ${gdBuffStrip(now)}
   ${gardenTab === 'work' ? gdWork(v, now) : gardenTab === 'orders' ? gdOrders(v, now) : gardenTab === 'cook' ? gdCook(v, now) : gardenTab === 'pets' ? gdPets(v) : gardenTab === 'farm' ? gdFarm(v, now) : `<div class="gd-beds">${Array.from({ length: Garden.beds }, (_, i) => gdBed(i, v, now)).join('')}</div>${gdPetLayer(v, 'beds')}`}
   <div class="gd-bar">
    <span class="gd-pill"><img src="${gdArt('can')}" alt="">Water <b>${Math.max(0, Garden.waterMax(S) - v.today.water)}/${Garden.waterMax(S)}</b></span>
    <button class="gd-btn" onclick="gardenFriends()">${denPlain}Friends' gardens <b>${v.today.friends.length}/${Garden.friendDaily}</b></button>
    ${chest ? `<button class="gd-btn ${chestReady ? 'due' : ''}" onclick="gardenChest(${ci})">${denPlain}${bagIcon(chest.id)}<span>${Math.min(v.harvests, chest.at)}/${chest.at}</span></button>` : ''}
    <button class="gd-help" onclick="gardenRules()">${denPlain}?</button>
   </div>
  </section>`;
  bagArtVars(); if (keep != null) { const sc = document.querySelector('.gd-farmscroll,.gd-workscroll'); if (sc) sc.scrollTop = keep; }
  gardenTimer = setInterval(() => {
    if (screen !== 'garden' || !document.querySelector('.gd-room')) { clearInterval(gardenTimer); return; }
    const v2 = Garden.state(S), t = Date.now(); let redo = false;
    document.querySelectorAll('[data-left]').forEach(el => { const p = v2.plots[+el.dataset.left]; if (!p || Garden.ripe(p, t)) redo = true; else el.textContent = gdClock(Garden.left(p, t)); });
    document.querySelectorAll('[data-job]').forEach(el => { const ms = +el.dataset.job - t; if (ms <= 0) redo = true; else el.textContent = gdClock(ms); });
    document.querySelectorAll('[data-farm]').forEach(el => { const f = v2.farm[+el.dataset.farm]; if (!f || t >= f.at) redo = true; else el.textContent = gdClock(f.at - t); });
    document.querySelectorAll('[data-buff]').forEach(el => { const ms = +el.dataset.buff - t; if (ms <= 0) redo = true; else el.textContent = gdClock(ms); });
    if (redo) showGarden();
  }, 1000);
}
const gdLast = {};   // the seed each bed grew last (this visit): "Plant again" at the top of the seed list
function gardenSeeds(bed) {
  const L = Garden.level(S);
  popup(`<div class="gd-pop"><h2>Choose a seed</h2><p>It grows while you are away. Harvest when it is ripe.</p>${(() => { const sd = gdLast[bed] && Garden.seed(gdLast[bed]), i = sd ? Garden.seeds.indexOf(sd) : -1; return sd && Garden.unlocked(S, i) && S.gold >= sd.price ? `<button class="gd-again-btn" onclick="gardenPlant(${bed},'${sd.id}')">${denPlain}<img src="${gdArt(sd.id)}" alt="">Plant ${sd.name} again · ${uiIcon('gold')}${fmt(sd.price)}</button>` : ''; })()}<div class="gd-seeds">${Garden.seeds.map((sd, i) => { const ok = Garden.unlocked(S, i), cash = S.gold >= sd.price;
    return `<button class="gd-seed ${ok ? '' : 'off'} ${sd.regrow ? 'regrow' : ''}" ${ok && cash ? `onclick="gardenPlant(${bed},'${sd.id}')"` : 'disabled'}>${denPlain}<img src="${gdArt(sd.id)}" alt=""><b>${sd.name}${sd.regrow ? ' <i class="gd-again">♻ plant once</i>' : ''}</b><small>${sd.min >= 60 ? sd.min / 60 + ' h' : sd.min + ' min'}${sd.regrow ? ', again and again' : ''} · ${gdGive(sd)}</small><em>${ok ? uiIcon('gold') + fmt(sd.price) : 'Garden Lv. ' + Garden.seedLv(i)}</em></button>`; }).join('')}</div><p class="gd-note">Garden Lv. ${L.lv}: harvests raise it and open new seeds.</p></div>`); $('#modal').classList.add('bw-pop');
}
function gdGive(sd) {
  const g = sd.give, out = [];
  for (const [k, n] of Object.entries(g.feed || {})) { const an = Garden.animal(Garden.feeds.find(x => x.id === k).eats); out.push(n + ' ' + k + ' (feed for ' + (an.k === 'sheep' ? 'sheep' : an.name.toLowerCase() + 's') + ')'); }
  for (const [k, n] of Object.entries(g.crop || {})) out.push(n + ' ' + Garden.goods[k].name.toLowerCase() + ' (for the workshops)');
  if (g.gold) out.push(fmt(g.gold) + ' gold'); if (g.xp) out.push(g.xp + ' XP'); if (g.stone) out.push(g.stone + ' crystals'); if (g.gem) out.push(g.gem + ' gems'); if (g.essence) out.push(g.essence + ' essence');
  for (const id of Object.keys(g.items || {})) out.push(WonderGear.bagItemById[id].name);
  for (const id of Object.keys(sd.rare || {})) out.push('maybe ' + WonderGear.bagItemById[id].name);
  return out.join(', ');
}
function gardenPlant(bed, id) { if (!Garden.plant(S, bed, id)) { toast('Not enough gold'); return; } save(); wallet(); $('#modal').close(); showGarden(); }
function gardenTap(bed) {
  const v = Garden.state(S), p = v.plots[bed]; if (!p) return gardenSeeds(bed);
  if (Garden.ripe(p)) {
    const r = Garden.harvest(S, bed); if (!r) return; gdLast[bed] = r.seed.id; if (typeof trailTick === 'function') trailTick('harvest'); save(); wallet(); showGarden();
    return;
  }
  const sd = Garden.seed(p.seed), canWater = !p.w && v.today.water < Garden.waterMax(S), cutPct = Math.round((Garden.waterCut + Garden.perk(S, 'water')) * 100);
  popup(`<div class="gd-pop"><div class="gd-head"><img src="${gdArt(sd.id)}" alt=""><div><h2>${sd.name}</h2><p>Ripe in <b>${gdClock(Garden.left(p))}</b></p><p>${gdGive(sd)}</p></div></div>
   <button class="gd-big" ${canWater ? '' : 'disabled'} onclick="gardenWater(${bed})">${denPlain}<img src="${gdArt('can')}" alt="">${p.w ? 'Already watered' : canWater ? 'Water (−' + cutPct + '% time)' : 'No water left today'}</button>${sd.regrow ? `<p class="gd-note">♻ ${sd.name} grows again after every harvest. Dig it up to plant something else here.</p><button class="gd-dig" onclick="gardenDig(${bed})">${denPlain}Dig up · plant another seed</button>` : ''}</div>`); $('#modal').classList.add('bw-pop');
}
function gardenDig(bed) { if (!Garden.dig(S, bed)) return; save(); $('#modal').close(); gardenSeeds(bed); }
function gardenWater(bed) { const cut = Garden.water(S, bed); if (!cut) return; save(); $('#modal').close(); showGarden(); }
function gardenBuyBed(i) {
  const v = Garden.state(S); if (i !== v.open) return;
  popup(`<div class="gd-pop"><h2>New garden bed</h2><p>Open bed ${i + 1} for <b>${fmt(Garden.bedPrice[i])}</b> gold?</p><button class="gd-big" onclick="gardenBedBuy()">${denPlain}${uiIcon('gold')} ${fmt(Garden.bedPrice[i])}</button></div>`); $('#modal').classList.add('bw-pop');
}
function gardenBedBuy() { if (!Garden.buyBed(S)) { toast('Not enough gold'); return; } save(); wallet(); $('#modal').close(); showGarden(); }
function gardenFriends() {
  const v = Garden.state(S), friends = (WonderGear.socialState(S).friends || []).map(id => WonderGear.socialById[id]).filter(Boolean);
  popup(`<div class="gd-pop"><h2>Friends' gardens</h2><p>Water a friend's garden: <b>+${Garden.friendGift.gold} gold</b> and Garden EXP. ${v.today.friends.length}/${Garden.friendDaily} today. (All friends are AI.)</p>
   ${friends.length ? friends.map(f => { const done = v.today.friends.includes(f.id); return `<div class="gd-friend">${portrait(f.face, 'gd-face')}<span><b>${esc(f.name)}</b> <small>AI</small><small>${1 + (f.id.length * 7) % 5} beds growing</small></span><button class="gd-mini" ${done || v.today.friends.length >= Garden.friendDaily ? 'disabled' : ''} onclick="gardenFriendWater('${f.id}')">${denPlain}${done ? 'Watered ✓' : 'Water'}</button></div>`; }).join('') : '<p>Add friends in the Social room first.</p>'}</div>`); $('#modal').classList.add('bw-pop');
}
function gardenFriendWater(id) { if (!Garden.friendWater(S, id)) return; save(); wallet(); showGarden(); gardenFriends(); }
function gardenChest(i) {
  const v = Garden.state(S), c = Garden.chests[i];
  if (v.harvests >= c.at) { if (!Garden.chestClaim(S, i)) return; save(); showGarden(); resultShow({ title: 'Garden chest!', kicker: c.at + ' harvests', win: true, body: `<div class="bag-gains">${cloudItems({ [c.id]: 1 })}</div>`, buttons: [['Confirm', 'gold', '']] }); return; }
  popup(`<div class="gd-pop"><h2>Harvest chests</h2>${Garden.chests.map((x, j) => `<div class="gd-friend"><span class="gd-ci">${bagIcon(x.id)}</span><span><b>${x.at} harvests</b><small>${WonderGear.bagItemById[x.id].name}</small></span><em>${v.got.includes(j) ? '✓' : Math.min(v.harvests, x.at) + '/' + x.at}</em></div>`).join('')}</div>`); $('#modal').classList.add('bw-pop');
}
function gardenRules() {
  howPop('Sky Garden', [
    [howPic('garden-wheat'), 'Plant and harvest', 'Seeds grow on the real clock.'],
    [howPic('garden-hen'), 'Feed the farm', 'Animals bring eggs, milk and wool.'],
    [howPic('garden-bakery'), 'Craft and sell', 'Workshops make goods for orders.'],
    [howPic('garden-d-stew'), 'Cook dishes', 'Eat one for a timed buff.']],
    `${Garden.waterDaily} waterings a day (25% sooner) · refill 00:00 UTC`);
}

// Farm view: pens on the painted terraces of a tall map that scrolls (user: "not all on one page, let it scroll").
const GD_PENS = [[17.5, 13], [31.5, 14], [47.5, 15], [64.5, 17]];
// Farm view: three pens (hens, cows, sheep), six places each, opened in order.
function gdFarm(v, now) {
  const next = Garden.nextAnimal(S), ready = v.farm.filter(f => f.at ? now >= f.at : v.feed[Garden.animal(f.k).eat] > 0).length;
  const pens = Garden.animals.map((a, ai) => {
    const base = ai * Garden.perKind, have = v.farm.slice(base, base + Garden.perKind), open = v.farm.length >= base;
    const slots = Array.from({ length: Garden.perKind }, (_, i) => {
      const idx = base + i, f = v.farm[idx];
      if (f && Garden.hungry(f)) { const has = v.feed[a.eat] > 0; return `<button class="gd-ani hungry" onclick="gardenFeed(${idx})">${denPlain}<img class="gd-good" src="${gdArt('i-' + a.eat)}" alt=""><img class="gd-beast" src="${gdArt(a.k)}" alt="${a.name}" style="--d:${(idx * .37) % 2}s"><small class="gd-tag ${has ? 'feed' : 'need'}">${has ? 'Feed' : 'Hungry'}</small></button>`; }
      if (f) { const ok = now >= f.at; return `<button class="gd-ani ${ok ? 'ready' : ''}" onclick="gardenCollect(${idx})">${denPlain}<img class="gd-beast" src="${gdArt(a.k)}" alt="${a.name}" style="--d:${(idx * .37) % 2}s">${ok ? `<img class="gd-good" src="${gdArt({ hen: 'egg', cow: 'milk', sheep: 'wool', pig: 'truffle' }[a.k])}" alt="">` : `<small class="gd-tag" data-farm="${idx}">${gdClock(f.at - now)}</small>`}</button>`; }
      if (next && idx === v.farm.length) return `<button class="gd-ani buy" onclick="gardenBuyAnimal()">${denPlain}<img class="gd-beast ghost" src="${gdArt(a.k)}" alt=""><small class="gd-tag">+ ${fmt(next.cost)}</small></button>`;
      return `<span class="gd-ani empty"></span>`;
    }).join('');
    return `<div class="gd-pen ${open ? '' : 'shut'}" style="top:${GD_PENS[ai][0]}%;height:${GD_PENS[ai][1]}%"><div class="gd-pen-head"><b>${a.k === 'sheep' ? 'Sheep' : a.name + 's'}</b><small>${have.length}/${Garden.perKind} · eats ${a.eat} · ${a.good} every ${a.min >= 60 ? a.min / 60 + ' h' : a.min + ' min'}</small></div><div class="gd-pen-row">${slots}</div>${open ? '' : `<p class="gd-shut">${wico('lock')} Opens after 6 ${Garden.animals[ai - 1].k === 'sheep' ? 'sheep' : Garden.animals[ai - 1].name.toLowerCase() + 's'}</p>`}</div>`;
  }).join('');
  const barn = `<div class="gd-barn">${Garden.feeds.map(x => `<button class="gd-feedchip" onclick="gardenTab='beds';showGarden()" title="Grow ${x.name} in the Garden">${denPlain}<img src="${gdArt('i-' + x.id)}" alt="">${v.feed[x.id] || 0}</button>`).join('')}<p class="gd-feedhint">Feed: plant Wheat, Carrots, Potatoes or Corn in the Garden, the harvest goes to the barn above. A hungry animal shows <b>Feed</b>, tap it. <b>Collect all</b> feeds them by itself.</p></div>`;
  return `${barn}<div class="gd-farmwrap"><div class="gd-farmscroll"><div class="gd-farmmap" style="--gdfarm:url('${gdArt('farm-bg')}')">${pens}${gdPetLayer(v, 'farm')}</div></div>${ready ? `<button class="gd-collect" onclick="gardenCollectAll()">${denPlain}Collect all · ${ready}</button>` : ''}</div>`;
}
function gardenBuyAnimal() {
  const a = Garden.nextAnimal(S); if (!a) return;
  popup(`<div class="gd-pop"><div class="gd-head"><img src="${gdArt(a.k)}" alt=""><div><h2>${a.name} ${a.i + 1}</h2><p>Brings <b>${a.good}</b> every ${a.min >= 60 ? a.min / 60 + ' h' : a.min + ' min'}: ${fmt(a.give.gold)} gold, ${xpFmt(a.give.xp)} XP${a.give.stone ? ', ' + a.give.stone + ' crystals' : ''}${a.give.essence ? ', ' + a.give.essence + ' essence' : ''}.</p></div></div><button class="gd-big" ${S.gold < a.cost ? 'disabled' : ''} onclick="gardenAnimalBuy()">${denPlain}${uiIcon('gold')} ${fmt(a.cost)}</button></div>`); $('#modal').classList.add('bw-pop');
}
function gardenAnimalBuy() { const a = Garden.buyAnimal(S); if (!a) { toast('Not enough gold'); return; } save(); wallet(); $('#modal').close(); showGarden(); }
function gardenCollect(idx) {
  const v = Garden.state(S), f = v.farm[idx], a = Garden.animal(f.k);
  if (Date.now() < f.at) return;
  Garden.collect(S, idx); save(); wallet(); showGarden();
}
function gardenCollectAll() { const r = Garden.collectAll(S); save(); wallet(); showGarden(); }

function gdFeedTiles(feed) { return Object.entries(feed || {}).map(([k, n]) => `<span class="bag-gain" style="--rarity:#e8b84a"><img class="bag-ico" src="${gdArt('i-' + k)}" alt=""><b>+${n}</b><small>${Garden.feeds.find(x => x.id === k).name}</small></span>`).join(''); }
function gardenFeed(idx) {
  const v = Garden.state(S), f = v.farm[idx], a = Garden.animal(f.k);
  if (!Garden.feed(S, idx)) { toast('No ' + a.eat + ' in the barn: grow it in the Garden'); return; }
  save(); showGarden();
}

// Workshop and Order Board views
const gdGood = id => Garden.goods[id]?.pic ? artPath(Garden.goods[id].pic) : gdArt(Garden.goods[id]?.art || id);
function gdNeed(need) { return Object.entries(need).map(([k, n]) => { const h = Garden.have(S, k); return `<span class="gd-need ${h >= n ? 'ok' : ''}" role="button" tabindex="0" aria-label="Where to get ${Garden.goods[k].name}" onclick="event.stopPropagation();ydSource('${k}','',${n})"><img src="${gdGood(k)}" alt="">${h}/${n}</span>`; }).join(''); }
function gdStoreStrip(v) {
  const ids = Object.keys(Garden.goods).filter(k => !Garden.goods[k].herb && Garden.have(S, k) > 0);
  return `<div class="gd-store"><button class="gd-btn" onclick="gardenBarn()">${denPlain}${wico('hammer')} Barn · sell</button>${ids.map(k => `<span class="gd-chip"><img src="${gdGood(k)}" alt="">${Garden.have(S, k)}</span>`).join('')}</div>`;
}
function gdWork(v, now) {
  const L = Garden.level(S).lv;
  return `${gdStoreStrip(v)}<div class="gd-workscroll">${Garden.shopsList.filter(w => !w.cook).map(w => gdShopCard(w, v, now, L)).join('')}</div>`;
}
// one workshop card: building, job queue, recipes sorted by level; locked recipes greyed with "Garden Lv. N" (dishes: "Cooking Lv. N")
function gdShopCard(w, v, now, L) {
  const q = v.shops[w.id], order = w.recipes.map((rc, r) => ({ rc, r })).sort((x, y) => (x.rc.clv || x.rc.lv || 0) - (y.rc.clv || y.rc.lv || 0) || x.r - y.r);
  if (!q) return `<div class="gd-shop locked"><img class="gd-house" src="${gdArt(w.id === 'cook' ? 'cookhouse' : w.id)}" alt=""><div class="gd-shop-body"><b>${w.name}</b>${L < w.lv ? `<p>Opens at Garden Lv. ${w.lv}</p>` : `<button class="gd-mini2" onclick="gardenShopBuy('${w.id}')">${denPlain}Build · ${fmt(w.price)} gold</button>`}<div class="gd-recipes gd-peeks">${order.map(({ rc }) => `<span class="gd-rc-peek"><img src="${gdGood(rc.out)}" alt="">${Garden.goods[rc.out].name}</span>`).join('')}</div></div></div>`;
  const slots = Array.from({ length: Garden.queue }, (_, i) => { const j = q.jobs[i]; if (!j) return '<span class="gd-slot"></span>'; const ok = now >= j.at, out = w.recipes[j.r].out; return `<button class="gd-slot ${ok ? 'ready' : ''}" onclick="gardenShopCollect('${w.id}')">${denPlain}<img src="${gdGood(out)}" alt="">${ok ? '<small>Collect</small>' : `<small data-job="${j.at}">${gdClock(j.at - now)}</small>`}</button>`; }).join('');
  const recs = order.map(({ rc, r }) => {
    const why = Garden.recipeWhy(S, w, rc), can = !why && q.jobs.length < Garden.queue && Object.entries(rc.need).every(([k, n]) => Garden.have(S, k) >= n), mins = Math.round(Garden.jobMs(S, rc) / 6e4);
    if (why) return `<div class="gd-rc off"><img class="gd-out" src="${gdGood(rc.out)}" alt=""><div><b>${Garden.goods[rc.out].name}</b>${rc.buff ? `<small class="gd-bf">${rc.buff.text}</small>` : ''}<div class="gd-needs">${gdNeed(rc.need)}</div></div><span class="gd-lockchip">${wico('lock')} ${why}</span></div>`;
    return `<div class="gd-rc"><img class="gd-out" src="${gdGood(rc.out)}" alt=""><div><b>${Garden.goods[rc.out].name}</b><small>${mins} min</small>${rc.buff ? `<small class="gd-bf">${rc.buff.text} · ${rc.buff.h} h</small>` : ''}<div class="gd-needs">${gdNeed(rc.need)}</div></div><button class="gd-mini2" ${can ? '' : 'disabled'} onclick="gardenMake('${w.id}',${r})">${denPlain}${w.cook ? 'Cook' : 'Make'}</button></div>`;
  }).join('');
  return `<div class="gd-shop"><img class="gd-house" src="${gdArt(w.id === 'cook' ? 'cookhouse' : w.id)}" alt=""><div class="gd-shop-body"><b>${w.name}</b><div class="gd-slots">${slots}</div><div class="gd-recipes">${recs}</div></div></div>`;
}
function gdOrders(v, now) {
  const board = Garden.board(S, now);
  const cards = board.map((o, i) => {
    if (now < o.at) return `<div class="gd-order wait"><img src="${gdArt('board')}" alt=""><small>New order in</small><b data-job="${o.at}">${gdClock(o.at - now)}</b></div>`;
    const ok = Garden.canDeliver(S, o, now);
    const pay = Garden.orderPay(S, o); return `<div class="gd-order ${ok ? 'ready' : ''}"><div class="gd-needs">${gdNeed(o.need)}</div><div class="gd-pay"><span>${uiIcon('gold')}${fmt(pay.gold)}</span><span>${wico('sprout')} +${o.gexp}</span>${pay.bundle ? `<span>${bagIcon('stonebag')}${pay.bundle}</span>` : ''}</div><div class="gd-obtns"><button class="gd-mini2" ${ok ? '' : 'disabled'} onclick="gardenDeliver(${i})">${denPlain}Deliver</button><button class="gd-skip" onclick="gardenSkipOrder(${i})" title="Swap for another order">${denPlain}↻</button></div></div>`;
  }).join('');
  return `${gdStoreStrip(v)}<div class="gd-workscroll"><p class="gd-ohead">Order Board · ${v.odone} delivered · ${Garden.bundleLeft(S) ? `${Garden.bundleLeft(S)} more with crystals today` : 'crystals again tomorrow'}</p><div class="gd-orders">${cards}</div></div>`;
}
function gardenShopBuy(id) { if (!Garden.buyShop(S, id)) { toast('Not enough gold'); return; } save(); wallet(); showGarden(); }
function gardenMake(id, r) { if (!Garden.make(S, id, r)) { toast('Not enough goods'); return; } save(); showGarden(); }
function gardenShopCollect(id) {
  const w = Garden.shop(id), c0 = Garden.cookLevel(S).lv, out = Garden.collectShop(S, id); if (!out.length) return; save(); showGarden();
}
function gardenDeliver(i) { const o = Garden.deliver(S, i); if (!o) return; save(); wallet(); showGarden(); }
function gardenSkipOrder(i) { if (Garden.skipOrder(S, i)) { save(); showGarden(); } }
function gardenBarn() {
  const ids = Object.keys(Garden.goods).filter(k => !Garden.goods[k].herb && Garden.have(S, k) > 0);
  popup(`<div class="gd-pop"><h2>Barn</h2><p>Everything you have grown, collected and made. Sell what you do not need.</p>${ids.length ? ids.map(k => `<div class="gd-friend"><span class="gd-ci"><img src="${gdGood(k)}" alt="" style="width:40px;height:40px;object-fit:contain"></span><span><b>${Garden.goods[k].name}</b><small>×${Garden.have(S, k)} · ${Garden.goods[k].sell} gold each</small></span>${Garden.dish(k) ? `<button class="gd-mini gd-eat" onclick="gardenEat('${k}',1)">${denPlain}Eat</button>` : ''}<button class="gd-mini" onclick="gardenSell('${k}',1)">${denPlain}Sell 1</button><button class="gd-mini" onclick="gardenSell('${k}',${Garden.have(S, k)})">${denPlain}All</button></div>`).join('') : '<p>The barn is empty.</p>'}</div>`); $('#modal').classList.add('bw-pop');
}
function gardenSell(id, n) { const g = Garden.sell(S, id, n); if (!g) return; save(); wallet(); showGarden(); gardenBarn(); }

// ---- Sky Garden, second pass UI (2026-12-05): Cooking tab, Pets tab, pets out in the garden, buff chips ----
// active dish buffs with time left, shown under the tabs on every garden page
function gdBuffStrip(now) {
  const b = Garden.activeBuffs(S, now); if (!b.length) return '';
  return `<div class="gd-buffs">${b.map(x => `<button class="gd-buff" onclick="gardenBuffInfo('${x.dish.out}')" title="${Garden.goods[x.dish.out].name}">${denPlain}<img src="${gdGood(x.dish.out)}" alt=""><b>${x.dish.buff.text}</b><small data-buff="${x.until}">${gdClock(x.left)}</small></button>`).join('')}</div>`;
}
function gardenBuffInfo(id) { const d = Garden.dish(id), x = Garden.activeBuffs(S).find(y => y.dish === d); popup(`<div class="gd-pop"><div class="gd-head"><img src="${gdGood(id)}" alt=""><div><h2>${Garden.goods[id].name}</h2><p><b>${d.buff.text}</b> for ${x ? gdClock(x.left) + ' more' : d.buff.h + ' h'}.</p><p>Eating the same dish again starts its time anew. One buff of each kind at a time.</p></div></div></div>`); $('#modal').classList.add('bw-pop'); }
function gdGoodTile(k, n) { return `<span class="bag-gain" style="--rarity:#e8b84a"><img class="bag-ico" src="${gdGood(k)}" alt=""><b>+${n}</b><small>${Garden.goods[k].name}</small></span>`; }
function gdCropTiles(crop) { return Object.entries(crop || {}).map(([k, n]) => gdGoodTile(k, n)).join(''); }
// Cooking tab: Cooking level, the Cookhouse (queue + dishes by Cooking level), the pantry (Eat / Sell)
function gdCook(v, now) {
  const c = Garden.cookLevel(S), L = Garden.level(S).lv, w = Garden.shop('cook');
  const pantry = Garden.dishes().filter(d => Garden.have(S, d.out) > 0);
  const lvl = `<div class="gd-cooklv"><img src="${gdArt('cookhouse')}" alt=""><div><b>Cooking Lv. ${c.lv}</b><span class="gd-cookbar"><i style="width:${c.max ? 100 : Math.round(c.exp / c.need * 100)}%"></i></span><small>${c.max ? 'Top level' : c.exp + '/' + c.need + ' EXP'} · lasting ATK +${Garden.cookPerLv.attack * (c.lv - 1)}, HP +${Garden.cookPerLv.health * (c.lv - 1)}</small></div></div>`;
  const pan = `<div class="gd-pantry"><p class="gd-ohead">Pantry · eat a dish for a buff, or sell it</p>${pantry.length ? pantry.map(d => `<div class="gd-dish"><img src="${gdGood(d.out)}" alt=""><span><b>${Garden.goods[d.out].name} ×${Garden.have(S, d.out)}</b><small>${d.buff.text} · ${d.buff.h} h · sells for ${Garden.goods[d.out].sell}</small></span><button class="gd-mini2 gd-eat" onclick="gardenEat('${d.out}')">${denPlain}Eat</button><button class="gd-mini2" onclick="gardenSellDish('${d.out}')">${denPlain}Sell</button></div>`).join('') : '<p class="gd-empty">No dishes yet: cook one in the Cookhouse.</p>'}</div>`;
  return `${gdStoreStrip(v)}<div class="gd-workscroll">${lvl}${gdShopCard(w, v, now, L)}${pan}</div>`;
}
function gardenEat(id, ok) {
  const run = Garden.activeBuffs(S).find(b => b.dish.out === id), barn = !!document.querySelector('#modal .gd-pop');
  if (run && !ok && run.left > 6e5) return sureAsk('Eat another one now?', [['know', `Still working for ${sureTime(run.left)}. The time starts again at ${run.dish.buff.h} h, it does not add up.`]], 'Eat', () => { gardenEat(id, true); if (barn) gardenBarn(); }, { back: barn ? gardenBarn : null });
  const d = Garden.eat(S, id); if (!d) { toast('No ' + Garden.goods[id].name + ' in the barn'); return; }
  const inBarn = !!document.querySelector('#modal .gd-pop'); save(); wallet(); showGarden(); if (inBarn) gardenBarn();
}
function gardenSellDish(id) { const g = Garden.sell(S, id, 1); if (!g) return; save(); wallet(); showGarden(); }
// Pets tab: every garden pet, adopt (gold / prisms), out in the garden or resting
function gdPets(v) {
  const L = Garden.level(S).lv;
  return `<div class="gd-workscroll"><p class="gd-ohead">Garden pets · ${Garden.outCount(v)}/${Garden.outMax} out in the garden · only pets out give their perk</p><div class="gd-petgrid">${Garden.petsList.map(p => {
    const own = v.pets.includes(p.id), out = v.out.includes(p.id), why = Garden.adoptWhy(S, p.id), price = p.gold ? `${uiIcon('gold')}${fmt(p.gold)}` : `<img src="${artPath('ui-prism')}" alt="">${p.prisms}`;
    const btn = own ? `<button class="gd-mini2 ${out ? 'on' : ''}" ${!out && !p.pact && Garden.outCount(v) >= Garden.outMax ? 'disabled' : ''} onclick="gardenPetOut('${p.id}',${!out})">${denPlain}${out ? 'In the garden ✓' : 'Send out'}</button>` : p.pact && !Garden.pactOn(S) ? `<button class="gd-lockchip" onclick="pactOpen('pact','garden')">${denPlain}${wico('friends')} With a friendship</button>` : L < p.lv ? `<span class="gd-lockchip">${wico('lock')} Garden Lv. ${p.lv}</span>` : `<button class="gd-mini2 gd-adopt" ${why ? 'disabled' : ''} onclick="gardenAdopt('${p.id}')">${denPlain}Adopt · ${p.pact ? 'Free' : price}</button>`;
    return `<div class="gd-petcard ${own ? 'own' : ''} ${out ? 'out' : ''}"><button class="gd-petpic" onclick="gardenPetCard('${p.id}')">${denPlain}<img src="${gdArt('pet-' + p.id)}" alt="${p.kind}"></button><b>${p.name}</b><small class="gd-kind">${p.kind}</small><small class="gd-perk">${p.text}</small>${btn}</div>`;
  }).join('')}</div></div>`;
}
// pets out stand on the garden / farm pictures with a gentle idle sway (pictures, not buttons: animation is fine).
// beds: [left %, bottom %] of the room; farm: [left %, top %] of the tall farm map
const GD_PET_SPOTS = { beds: [[0.5, 10], [86.5, 10], [44.5, 30.5], [20, 2], [68, 2]], farm: [[47, 5.5], [28, 77.5], [56, 78.5], [36, 40], [62, 40]] };
function gdPetLayer(v, view) {
  const spots = GD_PET_SPOTS[view] || [], pa = Garden.pactOn(S), outs = v.out.filter(id => pa || !Garden.pet(id)?.pact); if (!spots.length || !outs.length) return '';
  return `<div class="gd-petlayer ${view}">${outs.slice(0, spots.length).map((id, i) => `<button class="gd-walker" style="left:${spots[i][0]}%;${view === 'farm' ? 'top' : 'bottom'}:${spots[i][1]}%;--d:${(i * .9).toFixed(1)}s" onclick="gardenPetCard('${id}')" aria-label="${Garden.pet(id).name}">${denPlain}<img src="${gdArt('pet-' + id)}" alt=""></button>`).join('')}</div>`;
}
function gardenPetCard(id) {
  const p = Garden.pet(id), v = Garden.state(S), own = v.pets.includes(id), out = v.out.includes(id), why = Garden.adoptWhy(S, id);
  popup(`<div class="gd-pop gd-petpop"><div class="gd-head"><img src="${gdArt('pet-' + id)}" alt=""><div><h2>${p.name}</h2><p class="gd-kind">${p.kind}${own ? (out ? ' · in the garden' : ' · resting in the cottage') : ''}</p><p><b>${p.text}</b>${own && !out ? ' (only while out in the garden)' : ''}</p></div></div>
   <div class="gd-petbtns">${own ? `<button class="gd-mini gd-pat" onclick="gardenPetPat('${id}')">${denPlain}♥ Pet ${p.name}</button><button class="gd-mini" ${!out && !p.pact && Garden.outCount(v) >= Garden.outMax ? 'disabled' : ''} onclick="gardenPetOut('${id}',${!out},true)">${denPlain}${out ? 'Let rest' : 'Send out'}</button>` : `<button class="gd-big" ${why ? 'disabled' : ''} onclick="gardenAdopt('${id}')">${denPlain}${why || 'Adopt · ' + (p.pact ? 'Free' : p.gold ? fmt(p.gold) + ' gold' : p.prisms + ' prisms')}</button>`}</div></div>`); $('#modal').classList.add('bw-pop');
}
const GD_PAT = { pupl: 'wags happily', pupc: 'does a little spin', dog: 'wags happily', cat: 'purrs', bunny: 'wiggles its nose', duck: 'peeps', hedgehog: 'snuffles', fox: 'swishes its tail' };
function gardenPetPat(id) {
  const img = document.querySelector('#modal .gd-petpop .gd-head img'); if (img) { img.classList.remove('gd-patted'); void img.offsetWidth; img.classList.add('gd-patted'); }
  const box = document.querySelector('#modal .gd-petpop'); if (box) { const h = document.createElement('i'); h.className = 'gd-heart'; h.textContent = '♥'; box.appendChild(h); setTimeout(() => h.remove(), 1200); }

}
function gardenAdopt(id) {
  const p = Garden.adopt(S, id); if (!p) { toast(Garden.adoptWhy(S, id) || 'Cannot adopt'); return; } save(); wallet(); if ($('#modal').open) $('#modal').close(); showGarden();
  resultShow({ title: 'Pet adopted!', kicker: p.kind, win: true, body: `<img class="gd-win" src="${gdArt('pet-' + id)}" alt=""><p class="wr-note"><b>${p.name}</b> moves into your garden. ${p.text}.${Garden.state(S).out.includes(id) ? '' : ' Send it out in the Pets tab to use its perk.'}</p>`, buttons: [['Welcome!', 'gold', '']] });
}
function gardenPetOut(id, out, card) { if (!Garden.setOut(S, id, out)) { toast('Only ' + Garden.outMax + ' pets can be out at once'); return; } save(); showGarden(); if (card) gardenPetCard(id); }
