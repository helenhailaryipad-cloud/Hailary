'use strict';
// Companion growth (2026-12-05, user photos of the reference's Elf room: Upgrade with an essence bar and three symbol
// items that each have a usage limit, Tier-up with stones and a "Elf Stats %" line, Looks with SR / SSR / UR skins and
// stars, Equip with six gear pieces, set bonus, Star Line, Smelt / Fast Equip / Synthesize). Own names and numbers.
// Works for every companion slot (Elf, Mount, Cloak, Back Accessory, Footprint, Tail). Level and tier stay in
// S.companions[key] (gear-data.js); everything new is in the optional save field S.compup. Pure rules first, UI below
// COMPUP_UI. All numbers are placeholders.
const CompUp = {
  keys: ['elf', 'mount', 'cloak', 'back', 'footprint', 'tail'],
  lvMax: 1000, tierMax: 15,
  essPts: 10,                                  // Glow Points one slot essence (matElf ...) gives
  need(lv) { return 10 * (1 + Math.floor(lv / 10)) * (1 + Math.floor(lv / 100)); },   // points for the next level (x2 from Lv. 100, x3 from 200 ...)
  goldUnder: 10,                               // below Lv. 10 a level can be paid with gold (100 x level) instead
  tierLv(t) { return t * 20; },                // level needed to leave tier t
  stonePts: 20, tierNeed(t) { return 40 * t; }, // Spirit Tierstone points per tier
  tierPct: 2,                                  // slot stats % per tier above T1
  charms: [
    { id: 'charmDust', name: 'Stardust Charm', give: { attack: 5 }, limit: (lv, t) => 6 * lv, why: 'level' },
    { id: 'charmMist', name: 'Mistveil Charm', give: { health: 50 }, limit: (lv, t) => 6 * lv, why: 'level' },
    { id: 'charmSun', name: 'Sunblessed Charm', give: { attack: 20, health: 200 }, pct: 1, limit: (lv, t) => 2 * t, why: 'tier' }
  ],
  // A companion with its own three feeds (user photos of the reference's Mount page: three fruits with "In use n/limit").
  // Same three slots as the charms (counts stay in ch[key][i]); the Mount dungeon pays these instead of charms.
  charmsBy: {
    mount: [
      { id: 'fruitWind', name: 'Windbell Fruit', give: { health: 60 }, limit: (lv, t) => 6 * lv, why: 'level' },
      { id: 'fruitDusk', name: 'Duskglow Fruit', give: { defense: 3 }, limit: (lv, t) => 6 * lv, why: 'level' },
      { id: 'fruitDrake', name: 'Drakeblood Fruit', give: { health: 240, defense: 12 }, pct: 1, limit: (lv, t) => 2 * t, why: 'tier' }
    ],
    // Cloak (user photos of the reference's Cloak page: Frost Cloak ELEM. ATK +120, Undercurrent Cloak ELEM. DEF +120,
    // Oracle Cloak ELEM. ATK / DEF +240 and Cloak Stats +2%, a much lower limit). Ours at 1/40, own names.
    cloak: [
      { id: 'capeRime', name: 'Rimefrost Mantlet', give: { elementalAttack: 3 }, limit: (lv, t) => 6 * lv, why: 'level' },
      { id: 'capeTide', name: 'Tidewhisper Mantlet', give: { elementalDefense: 3 }, limit: (lv, t) => 6 * lv, why: 'level' },
      { id: 'capeSeer', name: "Seer's Mantlet", give: { elementalAttack: 6, elementalDefense: 6 }, pct: 2, limit: (lv, t) => 2 * t, why: 'tier' }
    ],
    // Footprint (user photos of the reference's Footprint page 2026-12-06: Sea Beast Clawmark ELEM. ATK +120 and Sand Beast
    // Clawmark ELEM. DEF +120 "In use 200/200", Holy Beast Clawmark ELEM. ATK / DEF +240 and Trail Stats +2%). Ours at 1/40.
    footprint: [
      { id: 'clawTide', name: 'Tidefang Clawmark', give: { elementalAttack: 3 }, limit: (lv, t) => 6 * lv, why: 'level' },
      { id: 'clawDune', name: 'Dunefang Clawmark', give: { elementalDefense: 3 }, limit: (lv, t) => 6 * lv, why: 'level' },
      { id: 'clawSun', name: 'Sunfang Clawmark', give: { elementalAttack: 6, elementalDefense: 6 }, pct: 2, limit: (lv, t) => 2 * t, why: 'tier' }
    ]
  },
  charmsOf(key) { return this.charmsBy[key] || this.charms; },
  // Tier forms (user photos of the reference's Mount Tier-up: every tier has its own creature, Preview + Transform): a tier
  // reached unlocks that mount for good (ownsMount in app.js reads formOwned). [tier, mount id] in order.
  // One form every tier (user: three more preview photos, T6 / T7 / T8, each tier its own creature); frames by band like the
  // reference's strip: T1-5 purple, T6-10 orange, T11-15 red (formRar).
  forms: {
    // Elf forms (user photos of the reference's Elf Preview, T1 Meose ... T8 Black Flame Demon): gold elves from cute to grand.
    elf: ['dreamveil', 'bluebell', 'firefly', 'leafling', 'acorn', 'bubble', 'mushroom', 'candy', 'snowdrop', 'sunny', 'moonmoth', 'spark', 'crystal', 'starwisp', 'prism'].map((id, i) => [i + 1, id]),
    mount: ['silver-tabby', 'moon-rabbit', 'honey-bear', 'bamboo-panda', 'frost-wolf', 'emerald-stag', 'cloud-ram', 'amethyst-panther', 'sunfire-lion', 'thunder-tiger', 'azure-drake', 'golden-gryphon', 'star-kirin', 'midnight-steed', 'rainbow-phoenix'].map((id, i) => [i + 1, id]) },
  formRar(t) { return t <= 5 ? 'e' : t <= 10 ? 'o' : 'r'; },
  formsOf(key) { return this.forms[key] || []; },
  formAt(key, tier) { const f = this.formsOf(key); let i = 0; f.forEach((x, k) => { if (x[0] <= tier) i = k; }); return i; },
  formOwned(s, id, key = 'mount') { const f = this.formsOf(key).find(x => x[1] === id); return !!f && this.comp(s, key).tier >= f[0]; },
  // Flat stats every tier above T1 (user photos of the reference's Elf Tier-up: ATK +70, HP +1,400, ARP +30, DEF +30 a tier);
  // added before the slot % like the growth. Placeholders.
  tierGive: { attack: 7, health: 140, penetration: 3, defense: 3 },
  // Looks: every owned appearance gives stats; stars 1-10 (1 = owned), each star the same again.
  // Looks per star (user photos of the reference's Looks tabs SSR / UR / MR / SP: SSR ATK +1,200, HP +12K, ARP / DEF +600,
  // Mount Stats +5% a star; UR 24x the flat stats + ATK% / HP% 3; SP 80x + 7.5%). Ours at 1/40 of the reference; UR = Star Rites
  // skins (Rites.skinStats, same scale). Placeholders.
  rars: { SR: { atk: 12, hp: 120, pen: 6, def: 6, pct: 3 }, SSR: { atk: 30, hp: 300, pen: 15, def: 15, pct: 5 } },
  // Cloak looks (user photos of the reference's Cloak Looks: SSR Pink Phantom ATK +731, HP +7,310, ELEM. ATK / DEF +366,
  // Cloak Stats +5% a star; SSR Cyberwatch ATK +2,500, HP +10K, ELEM. ATK +1,000, ELEM. DEF +500, +10% a star): elemental
  // stats instead of ARP / DEF, ours at 1/40 (gold SR = the Pink Phantom kind, gold SSR = the Cyberwatch kind).
  // MR (user photo of the reference's MR cloak "Dreams Come True": ATK +3,600, HP +36K, ELEM. ATK / DEF +1,800, Cloak Stats
  // +15% a star): a copy item instead of gold (useSkinItem).
  rarsBy: { back: { SR: { atk: 8, hp: 150, pen: 3, def: 3, pct: 0 }, SSR: { atk: 20, hp: 400, pen: 8, def: 8, pct: 0 }, MR: { atk: 212, hp: 4250, pen: 88, def: 88, pct: 0 } },
    cloak: { SR: { atk: 18, hp: 183, ea: 9, ed: 9, pct: 5 }, SSR: { atk: 62, hp: 250, ea: 25, ed: 12, pct: 10 }, MR: { atk: 90, hp: 900, ea: 45, ed: 45, pct: 15 } },
    // Footprint looks (user photo of the reference's SSR Frost Trace: HP +8,000, ARP +400, Accuracy / Dodge +600 a star, no
    // ATK and no Trail Stats %). HP / ARP at 1/40; Accuracy and Dodge are percents here, so small. SR half of SSR.
    footprint: { SR: { hp: 100, pen: 5, acc: .05, dod: .05, pct: 0 }, SSR: { hp: 200, pen: 10, acc: .1, dod: .1, pct: 0 } } },
  rarsOf(key) { return this.rarsBy[key] || this.rars; },
  // ---- Back Accessory (user photos of the reference's Back Accessory page: every look has its OWN tier, T147 Dino Backpack,
  // raised with three essences Basic / Fine / Advanced = 200 / 1,000 / 3,000 Glow Points; a tier adds ATK +11, HP +219,
  // ARP / DEF +4 on an SR look, ATK +117, HP +2,336, ARP / DEF +48 on an MR one; activation SR ATK +300, HP +6,000, ARP / DEF
  // +120 a star, MR ATK +8,500, HP +170K, ARP / DEF +3,500; each look a Special Skill, Lv.1 Flourishing Vitality HP +6,720,
  // DEF +144; tabs Exquisite (SR / SSR) and Ancestral (MR)). Ours: stats at 1/40, essence points at 1/10. Placeholders.
  back: {
    ess: [['matBack', 20], ['backEssFine', 100], ['backEssAdv', 300]],
    max: 200, need: { SR: 9, SSR: 15, MR: 38 },
    per: { SR: { attack: .28, health: 5.5, penetration: .1, defense: .1 }, SSR: { attack: .7, health: 14, penetration: .25, defense: .25 }, MR: { attack: 2.9, health: 58, penetration: 1.2, defense: 1.2 } },
    // Special Skills (user photos of the reference's Special Skill window: SR / SSR looks have two skills, MR looks three; the
    // first raised with the orange Skill Tome (cost 4 / 5 / 6 at Lv. 6 / 8 / 10), the bonus skills with the red Premium
    // tome (1 at Lv. 0); both come from the gacha). Own names; flat stats at 1/40 of the reference, percents as there.
    sk: {
      verdant: { name: 'Verdant Vigor', art: 0, tome: 'backTome', max: 20, fx: { health: 420, defense: 9 } },
      stone: { name: 'Stoneheart', art: 1, tome: 'backTome', max: 20, fx: { health: 300, defense: 14 } },
      keen: { name: 'Keen Strap', art: 2, tome: 'backTome', max: 20, fx: { attack: 18, penetration: 8 } },
      lucky: { name: 'Lucky Charm', art: 3, tome: 'backTome', max: 20, fx: { attack: 12, accuracy: .4, dodge: .3 } },
      sunforged: { name: 'Sunforged Body', art: 4, tome: 'backTome', max: 20, fx: { health: 690, defense: 17, dodge: .2 } },
      rampart: { name: 'Rampart Ward', art: 5, tome: 'backTomePlus', max: 10, fx: { defensePercent: 1 } },
      plate: { name: 'Plate Breaker', art: 6, tome: 'backTomePlus', max: 10, fx: { penetrationPercent: 1 } },
      phoenix: { name: 'Phoenix Pulse', art: 7, tome: 'backTomePlus', max: 10, fx: { healthPercent: .5 } },
      blaze: { name: 'Blazing Edge', art: 8, tome: 'backTomePlus', max: 10, fx: { damageBonus: .5 } }
    },
    mains: ['verdant', 'stone', 'keen', 'lucky'], extras: ['rampart', 'plate', 'phoenix'],
    skillMul: { SR: 1, SSR: 1.5, MR: 1 },
    groups: [['Everyday', ['SR', 'SSR']], ['Heirloom', ['MR']]],
    // Tier skills (user photos of the reference's Back Accessory: four passives open at look tier T20 / 30 / 40 / 50; the first two
    // are flat HP + DEF and ATK + ARP scaled by rarity, the last two are percents that differ by look kind). Own names; flat at 1/40.
    tierAt: [18, 28, 38, 48], tierMul: { SR: 1, SSR: 1.25, MR: 3.4 },
    tierFlat: [{ health: 175, defense: 4 }, { attack: 9, penetration: 4 }],
    tierPct: { SR: [{ penetrationPercent: 5 }, { defensePercent: 6 }], SSR: [{ healthPercent: 2.5 }, { attackPercent: 3 }], MR: [{ healthPercent: 5 }, { attackPercent: 6 }] },
    tierNames: [['Lifespring'], ['Wildblade'], ['Breaker\'s Edge', 'Starforged Vigor'], ['Ironclad', 'Dawnlit Fury']]
  },
  // The four tier skills of a look: [{at, name, art, fx}], read by backTierSkFx / the skill row.
  backTierSk(skin) {
    const B = this.back, rar = this.rarOf(skin) || 'SR', m = B.tierMul[rar] || 1, sr = rar === 'SR';
    return B.tierAt.map((at, i) => {
      const fx = {};
      if (i < 2) for (const [k, n] of Object.entries(B.tierFlat[i])) fx[k] = +(n * m).toFixed(2); else Object.assign(fx, B.tierPct[rar]?.[i - 2] || B.tierPct.SR[i - 2]);
      return { at, art: i, fx, name: B.tierNames[i][i >= 2 && !sr ? 1 : 0] };
    });
  },
  backTierSkOn(s, skin, i) { return this.backTier(s, skin.id) >= this.back.tierAt[i]; },
  backTierSkFx(s, skin) { const o = {}; for (const [i, k] of this.backTierSk(skin).entries()) if (this.backTierSkOn(s, skin, i)) for (const [n, v] of Object.entries(k.fx)) o[n] = +((o[n] || 0) + v).toFixed(2); return o; },
  backTier(s, id) { return s.compup?.bt?.[id] || 0; },
  backPts(s, id) { return s.compup?.bp?.[id] || 0; },
  backNeed(rar, t) { return this.back.need[rar] * (t + 1); },
  backEssPts(s) { return this.back.ess.reduce((a, [id, v]) => a + WonderGear.bagCount(s, id) * v, 0); },
  backSkills(skin) {   // skill keys of a look: SR / SSR [main, bonus], MR [Sunforged Body, Phoenix Pulse, Blazing Edge]
    if (this.rarOf(skin) === 'MR') return ['sunforged', 'phoenix', 'blaze'];
    const i = Math.max(0, (WonderGear.companionSkins.back || []).findIndex(x => x.id === skin.id)), B = this.back;
    return [B.mains[i % B.mains.length], B.extras[i % B.extras.length]];
  },
  backSkillLv(s, id, i) { return s.compup?.bk?.[id]?.[i] || 0; },
  backSkillFx(skin, key, lv) { const k = this.back.sk[key], m = k.tome === 'backTome' ? (this.back.skillMul[this.rarOf(skin)] || 1) : 1, o = {}; if (!lv) return o; for (const [n, v] of Object.entries(k.fx)) o[n] = +(v * m * lv).toFixed(2); return o; },
  backSkillCost(key, lv) { return this.back.sk[key].tome === 'backTome' ? 1 + Math.floor(lv / 2) : 1 + Math.floor(lv / 3); },
  backSkillWhy(s, skin, i) {
    const key = this.backSkills(skin)[i], k = this.back.sk[key], lv = this.backSkillLv(s, skin.id, i);
    if (!key) return 'No such skill';
    if (!WonderGear.ownsCompanionSkin(s, 'back', skin.id)) return 'Activate this look first';
    if (lv >= k.max) return 'Highest level reached';
    const need = this.backSkillCost(key, lv), have = WonderGear.bagCount(s, k.tome);
    if (have < need) return 'Need ' + need + ' ' + WonderGear.bagItems.find(x => x.id === k.tome).name + (need > 1 ? 's' : '') + ' (have ' + have + ')';
    return '';
  },
  backSkillUp(s, skin, i) {
    if (this.backSkillWhy(s, skin, i)) return false;
    const key = this.backSkills(skin)[i], lv = this.backSkillLv(s, skin.id, i), v = this.state(s);
    WonderGear.bagTake(s, this.back.sk[key].tome, this.backSkillCost(key, lv));
    v.bk ??= {}; const row = v.bk[skin.id] ||= []; while (row.length <= i) row.push(0); row[i] = lv + 1;
    return true;
  },
  backTierStats(skin, t) { const p = this.back.per[this.rarOf(skin)] || {}, o = {}; for (const [k, n] of Object.entries(p)) o[k] = +(n * t).toFixed(2); return t ? o : {}; },
  backWhy(s, skin) {
    if (!WonderGear.ownsCompanionSkin(s, 'back', skin.id)) return 'Activate this look first';
    if (this.backTier(s, skin.id) >= this.back.max) return 'Highest tier! Raise another look now';
    if (!this.backEssPts(s) && this.backPts(s, skin.id) < this.backNeed(this.rarOf(skin), this.backTier(s, skin.id))) return 'No Back Accessory essence';
    return '';
  },
  // Spends essences (Basic first) toward the next tier of one look; points past the tier stay on the bar.
  backUp(s, skin) {
    if (this.backWhy(s, skin)) return 0;
    const v = this.state(s), rar = this.rarOf(skin), t = this.backTier(s, skin.id), need = this.backNeed(rar, t);
    let pts = this.backPts(s, skin.id);
    for (const [id, val] of this.back.ess) while (pts < need && WonderGear.bagCount(s, id)) { WonderGear.bagTake(s, id, 1); pts += val; }
    v.bt ??= {}; v.bp ??= {};
    if (pts >= need) { v.bt[skin.id] = t + 1; pts -= need; }
    if (pts) v.bp[skin.id] = pts; else delete v.bp[skin.id];
    return (v.bt[skin.id] || 0) > t ? 1 : 0;
  },
  backStats(s) {   // tiers and Special Skills of every owned back look (added like looks, after the slot %)
    const o = {}, add = x => { for (const [k, n] of Object.entries(x)) o[k] = +((o[k] || 0) + n).toFixed(2); };
    for (const x of this.ownedSkins(s, 'back')) { add(this.backTierStats(x, this.backTier(s, x.id))); add(this.backTierSkFx(s, x)); this.backSkills(x).forEach((key, i) => add(this.backSkillFx(x, key, this.backSkillLv(s, x.id, i)))); }
    return o;
  },
  backDue(s) { return this.back.ess.some(([id]) => rushHave(s, id) > 0) && this.ownedSkins(s, 'back').some(x => this.backTier(s, x.id) < this.back.max); },
  backSkillDue(s) { return this.ownedSkins(s, 'back').some(x => this.backSkills(x).some((k, i) => !this.backSkillWhy(s, x, i))); },
  starMax: 10,
  rarOf(skin) { return skin.mr ? 'MR' : skin.rite ? null : skin.season ? 'SR' : skin.cost >= 1000 ? 'SSR' : 'SR'; },   // Star Rites skins count through Rites
  ascendGold(skin, star) { return Math.max(500, Number.isFinite(skin.cost) ? skin.cost : 600) * 2 * star; },
  // Equip: six pieces a slot; quality Purple / Orange / Red; drops in the slot's Material Dungeon.
  pieces: {
    elf: ['Collar', 'Bell', 'Hood', 'Claw', 'Charm Pouch', 'Cape'],
    mount: ['Saddle', 'Rein', 'Horseshoe', 'Barding', 'Stirrup', 'Plume Crest'],
    cloak: ['Moon Clasp', 'Star Lining', 'Hem Chain', 'Brooch', 'Cowl', 'Tassel'],
    back: ['Strap', 'Buckle', 'Leaf Pouch', 'Pack Frame', 'Lantern Charm', 'Ribbon'],
    footprint: ['Anklet', 'Rune Sole', 'Lace', 'Spur', 'Toe Ring', 'Stardust Vial'],
    tail: ['Tail Ring', 'Tip Gem', 'Bow', 'Tail Bell', 'Fur Cuff', 'Streamer']
  },
  offense: [true, false, true, true, false, true],
  quals: [{ name: 'Purple', col: '#a45cf0', mul: 1, cap: 20, smelt: 4 }, { name: 'Orange', col: '#f08a1c', mul: 1.6, cap: 40, smelt: 10 }, { name: 'Red', col: '#e0393a', mul: 2.4, cap: 80, smelt: 25 }],
  // Piece stats like the reference's Mount gear (user photos 2026-12-06: T23 Red Rein ATK +24,000 and ELEM. ATK +96,000, enhance
  // +77 only +4%): ours at 1/40, offense ATK 10 / ELEM. ATK 40, defense HP 100 / ELEM. DEF 40 per tier x quality; enhance small.
  enhStep: .001,                               // +0.1% of the base stats per enhance level
  // Advance (user photos of the reference's Elf Gear window): a Red piece goes up one tier for Gear Ascension Gems
  // (new tier = gems), up to her gear tier; smelting a Red piece gives 2 gems + every gem it took. Kindle: Spirit
  // Firestones (level + 1), 5 levels, each +10% of the piece's stats and two percent stats; smelting gives them back.
  subMax: 5, subPct: .1, subOff: { penetrationPercent: .6, attackPercent: .2 }, subDef: { defensePercent: .6, healthPercent: .2 },
  gearStoneBack: 2,
  enhCost(e) { return 2 + 2 * Math.floor(e / 5); },  // Spirit Dust per level
  // Starlight Set (reference: [2] ELEM. ATK +1,826, DEF Bonus +1.8%, gear +17%; [4] ELEM. DEF +2,738, HP Bonus +1.35%, gear +25.5%).
  setTiers: [{ n: 2, gear: 16, give: { elementalAttack: 46, defensePercent: .9 } }, { n: 4, gear: 27, give: { elementalDefense: 68, healthPercent: .68 } }],
  get sets() { return this.setTiers.map(x => [x.n, x.gear]); },
  setName: 'Starlight Set',
  bagMax: 400,
  dropOdds: [[.7, .27, .03], [.55, .37, .08], [.42, .43, .15], [.3, .45, .25]],   // by difficulty: Purple / Orange / Red
  dungeon: { charms: [2, 3, 4, 5], stone: [.45, .65, .75, .8], sun: [.05, .08, .1, .12], gem: [.1, .17, .22, .25], fire: [.02, .05, .08, .1] },
  rng: Math.random,

  state(s) {
    const v = s.compup && typeof s.compup === 'object' ? s.compup : {};
    v.x ??= {}; v.tp ??= {}; v.ch ??= {}; v.bt ??= {}; v.bp ??= {}; v.bk ??= {}; v.st ??= {}; v.eq ??= {}; v.bag ??= []; v.uid ??= 0;
    s.compup = v; return v;
  },
  comp(s, key) { return WonderGear.companionState(s, key); },
  put(s, key, c) { (s.companions ??= {})[key] = c; },
  // ---- Upgrade
  upgradeWhy(s, key) {
    const c = this.comp(s, key); if (c.level >= this.lvMax) return 'Max level';
    const have = WonderGear.bagCount(s, WonderGear.companionMat[key]);
    if (!have && !(c.level < this.goldUnder && (s.gold || 0) >= 100 * c.level)) return c.level < this.goldUnder ? 'Not enough gold' : 'No ' + WonderGear.bagItemById[WonderGear.companionMat[key]].name;
    return '';
  },
  // One tap = up to one level: essences fill the bar (the rest of a level stays as points); gold below Lv. 10.
  upgrade(s, key, times = 1) {
    let up = 0;
    for (let k = 0; k < times; k++) {
      if (this.upgradeWhy(s, key)) break;
      const v = this.state(s), c = this.comp(s, key), mat = WonderGear.companionMat[key], have = WonderGear.bagCount(s, mat);
      if (have) {
        const need = this.need(c.level) - (v.x[key] || 0), use = Math.min(have, Math.ceil(need / this.essPts));
        WonderGear.bagTake(s, mat, use); v.x[key] = (v.x[key] || 0) + use * this.essPts;
        if (v.x[key] >= this.need(c.level)) { v.x[key] -= this.need(c.level); c.level++; up++; } else { this.put(s, key, c); break; }
      } else { s.gold -= 100 * c.level; c.level++; up++; }
      if (c.level >= this.lvMax) v.x[key] = 0;
      this.put(s, key, c);
    }
    return up;
  },
  // ---- Tier-up
  tierWhy(s, key) {
    const c = this.comp(s, key);
    if (c.tier >= this.tierMax) return 'Max tier';
    if (c.level < this.tierLv(c.tier)) return 'Needs Lv. ' + this.tierLv(c.tier);
    if (!WonderGear.bagCount(s, 'compStone')) return 'No Spirit Tierstone';
    return '';
  },
  tierUp(s, key) {
    if (this.tierWhy(s, key)) return 0;
    const v = this.state(s), c = this.comp(s, key), have = WonderGear.bagCount(s, 'compStone');
    const use = Math.min(have, Math.ceil((this.tierNeed(c.tier) - (v.tp[key] || 0)) / this.stonePts));
    WonderGear.bagTake(s, 'compStone', use); v.tp[key] = (v.tp[key] || 0) + use * this.stonePts;
    if (v.tp[key] < this.tierNeed(c.tier)) return 0;
    v.tp[key] = 0; c.tier++; this.put(s, key, c); return 1;
  },
  // ---- Charms
  charm(id) { return [...this.charms, ...Object.values(this.charmsBy).flat()].find(c => c.id === id); },
  used(s, key, i) { return s.compup?.ch?.[key]?.[i] || 0; },
  limit(s, key, i) { const c = this.comp(s, key); return this.charmsOf(key)[i].limit(c.level, c.tier); },
  charmWhy(s, key, i) {
    if (this.used(s, key, i) >= this.limit(s, key, i)) return 'Limit reached: raise the ' + this.charmsOf(key)[i].why;
    if (!WonderGear.bagCount(s, this.charmsOf(key)[i].id)) return 'No ' + this.charmsOf(key)[i].name;
    return '';
  },
  useCharm(s, key, i, n = 1) {
    if (this.charmWhy(s, key, i)) return 0;
    const v = this.state(s), k = Math.min(n, WonderGear.bagCount(s, this.charmsOf(key)[i].id), this.limit(s, key, i) - this.used(s, key, i));
    WonderGear.bagTake(s, this.charmsOf(key)[i].id, k); (v.ch[key] ??= [0, 0, 0])[i] += k; return k;
  },
  // ---- Looks (appearances bought with gold or free; Star Rites ones are counted in Rites.bonus)
  skins(s, key, list) {   // list: [{id, cost, rite}] (the UI passes companionChoices(key); bonus() builds its own)
    return list.filter(x => !x.rite && this.rarOf(x));
  },
  stars(s, key, id) { return 1 + (s.compup?.st?.[key + ':' + id] || 0); },
  morphStats(rar, stars, key) {
    const r = this.rarsOf(key)[rar]; if (!stars || !r) return {};
    const o = {}; if (r.atk) o.attack = r.atk * stars; o.health = r.hp * stars;
    if (r.pen) o.penetration = r.pen * stars; if (r.def) o.defense = r.def * stars;
    if (r.ea) o.elementalAttack = r.ea * stars; if (r.ed) o.elementalDefense = r.ed * stars;
    if (r.acc) o.accuracy = +(r.acc * stars).toFixed(2); if (r.dod) o.dodge = +(r.dod * stars).toFixed(2);
    if (r.pct) o.pct = r.pct * stars; return o;
  },
  // MR looks: the first copy item activates the look ("key:id" in s.companionSkins), every further one lights a star.
  useSkinItem(s, key, skin) {
    if (!skin?.mr || !WonderGear.bagCount(s, skin.item)) return false;
    const tag = key + ':' + skin.id;
    if (!(s.companionSkins || []).includes(tag)) { WonderGear.bagTake(s, skin.item, 1); s.companionSkins = [...(s.companionSkins || []), tag]; return true; }
    const st = this.stars(s, key, skin.id); if (st >= this.starMax) return false;
    WonderGear.bagTake(s, skin.item, 1); this.state(s).st[key + ':' + skin.id] = st; return true;
  },
  ritePct(s, key) {   // Cloak Stats % of the Star Rites looks of this slot
    if (typeof Rites === 'undefined' || !Rites.skinPct) return 0;
    return Rites.allSkins.filter(k => k.kind === key).reduce((a, k) => a + (Rites.skinPct[k.kind + '-' + k.rar] || 0) * Rites.starMul(Rites.skinTier(s, k.id)), 0);
  },
  ascend(s, key, skin, owns) {
    if (!owns || skin.rite || skin.mr) return false;
    const st = this.stars(s, key, skin.id), gold = this.ascendGold(skin, st);
    if (st >= this.starMax || (s.gold || 0) < gold) return false;
    s.gold -= gold; const v = this.state(s); v.st[key + ':' + skin.id] = st; return true;
  },
  ownedSkins(s, key) {   // without app.js: the free first look + gold looks owned
    if (key === 'mount') {
      const own = ['silver-tabby', ...(s.mountsOwned || []).filter(id => id !== 'silver-tabby' && !(typeof Rites !== 'undefined' && Rites.skinOf?.(id)))];
      return [...new Set(own)].map(id => ({ id, cost: id === 'silver-tabby' ? 0 : 1500 }));
    }
    return (WonderGear.companionSkins[key] || []).filter(x => !x.rite && WonderGear.ownsCompanionSkin(s, key, x.id));
  },
  morphPct(s, key) { return this.ownedSkins(s, key).reduce((a, x) => a + (this.morphStats(this.rarOf(x), this.stars(s, key, x.id), key).pct || 0), 0); },
  // ---- Equip
  pieceStats(p) {
    const q = this.quals[p.q], m = q.mul * p.t * (1 + this.enhStep * p.e) * (1 + this.subPct * (p.s || 0)), o = { };
    // halved 2026-12-13 (economy pass: 36 pieces were 17-26% of all power); ratio as the reference Orange T1: HP 20,000 vs ATK 1,000
    if (this.offense[p.i]) { o.attack = Math.round(5 * m); o.elementalAttack = Math.round(20 * m); }
    else { o.health = Math.round(100 * m); o.elementalDefense = Math.round(20 * m); }
    return o;
  },
  pieceBase(p) { return this.pieceStats({ ...p, e: 0, s: 0 }); },
  subStats(p, lv = p.s || 0) { if (!lv) return {}; const o = {}; for (const [k, n] of Object.entries(this.offense[p.i] ? this.subOff : this.subDef)) o[k] = +(n * lv).toFixed(2); return o; },
  advanceWhy(s, u) {
    const f = this.find(s, u); if (!f) return 'Gone'; const p = f.p;
    if (p.q < 2) return 'Only Red gear can advance';
    if (p.t >= Math.max(1, WonderGear.unlockedTier(s))) return 'Already at your gear tier (T' + p.t + ')';
    if (WonderGear.bagCount(s, 'compGearStone') < p.t + 1) return 'Not enough Gear Ascension Gems';
    return '';
  },
  advance(s, u) { if (this.advanceWhy(s, u)) return false; const p = this.find(s, u).p, n = p.t + 1; WonderGear.bagTake(s, 'compGearStone', n); p.a = (p.a || 0) + n; p.t++; return true; },
  sublimeWhy(s, u) {
    const f = this.find(s, u); if (!f) return 'Gone'; const p = f.p;
    if (p.q < 2) return 'Only Red gear can be sublimed';
    if ((p.s || 0) >= this.subMax) return 'Kindled to the top';
    if (WonderGear.bagCount(s, 'compFire') < (p.s || 0) + 1) return 'Not enough Spirit Firestones';
    return '';
  },
  sublime(s, u) { if (this.sublimeWhy(s, u)) return false; const p = this.find(s, u).p; WonderGear.bagTake(s, 'compFire', (p.s || 0) + 1); p.s = (p.s || 0) + 1; return true; },
  // Two Perfect lines (reference T23: ATK% +2.84 and DEF Bonus +5.68, or HP Bonus +2.84 and ARP Bonus +5.68; T22 2.72 / 5.44).
  // Orange has the second line only (reference Orange T1: DEF Bonus +0.40% or ARP Bonus +0.40%).
  perfect(p) { if (p.q < 1) return null; const n = +(0.04 + 0.06 * p.t).toFixed(2), n2 = +(2 * n).toFixed(2); if (p.q === 1) return this.offense[p.i] ? { defensePercent: n2 } : { penetrationPercent: n2 }; return this.offense[p.i] ? { attackPercent: n, defensePercent: n2 } : { healthPercent: n, penetrationPercent: n2 }; },
  score(p) { return p.t * this.quals[p.q].mul * (1 + this.enhStep * p.e) * 100 + p.q; },
  power(p) { const st = this.pieceStats(p); return Math.round(((st.attack || 0) * 5 + (st.health || 0) / 3 + ((st.elementalAttack || 0) + (st.elementalDefense || 0)) * 3 + (p.q === 2 ? 400 * p.t : 0))*(globalThis.WonderScale?.mul||1)); },
  worn(s, key) { return this.state(s).eq[key] ||= [null, null, null, null, null, null]; },
  setCount(s, key) { return (s.compup?.eq?.[key] || []).filter(p => p && p.q === 2).length; },
  setPct(s, key) { const n = this.setCount(s, key); return this.setTiers.reduce((a, x) => a + (n >= x.n ? x.gear : 0), 0); },
  setGive(s, key) { const n = this.setCount(s, key), o = {}; for (const x of this.setTiers) if (n >= x.n) for (const [k, v] of Object.entries(x.give)) o[k] = (o[k] || 0) + v; return o; },
  make(s, key, t, q, i) { const v = this.state(s); return { u: ++v.uid, k: key, i, t, q, e: 0 }; },
  // A new piece goes to the companion gear bag. A full bag smelts the weakest spare nobody needs, and the new piece only when it is the weaker one
  // (2026-12-26: a casual player's bag was full after a week, and from then on every better piece was smelted unseen).
  addPiece(s, p) {
    const v = this.state(s);
    if (v.bag.length >= this.bagMax) {
      const better = x => { const w = this.worn(s, x.k)[x.i]; return !w || this.score(x) > this.score(w); }, inv = x => x.a || x.s || x.e;
      const weak = v.bag.filter(x => !inv(x) && !better(x)).sort((a, b) => this.score(a) - this.score(b))[0];
      if (weak && (better(p) || this.score(p) > this.score(weak))) this.smelt(s, [weak.u]);
    }
    if (v.bag.length >= this.bagMax) { WonderGear.bagAdd(s, 'compDust', this.smeltValue(p)); return false; }
    v.bag.push(p); return true;
  },
  dropGear(s, key, diff, rng = this.rng) {
    const odds = this.dropOdds[diff] || this.dropOdds[0], r = rng(); let q = 0, acc = 0;
    for (let k = 0; k < 3; k++) { acc += odds[k]; if (r < acc) { q = k; break; } q = k; }
    if (this.privOn(s)) q = Math.max(q, 1);   // Companion Privilege: Orange or better guaranteed
    const t = Math.max(1, WonderGear.unlockedTier(s)), p = this.make(s, key, t, q, Math.floor(rng() * 6) % 6);
    this.addPiece(s, p); return p;
  },
  equip(s, u) {
    const v = this.state(s), k = v.bag.findIndex(p => p.u === u); if (k < 0) return false;
    const p = v.bag[k], w = this.worn(s, p.k), old = w[p.i];
    // The enhance level belongs to the slot (user photos of the reference's Mount Gear Enhance: "when changing gear, the enhance
    // level transfers without any loss"): the new piece takes the worn one's level, the old one leaves with the new one's.
    if (old && old.e > p.e) { const a = old.e, b = p.e; p.e = Math.min(a, this.quals[p.q].cap); old.e = Math.min(this.quals[old.q].cap, b + (a - p.e)); }
    v.bag.splice(k, 1); w[p.i] = p; if (old) v.bag.push(old); return true;
  },
  unequip(s, key, i) {
    const v = this.state(s), w = this.worn(s, key); if (!w[i] || v.bag.length >= this.bagMax) return false;
    v.bag.push(w[i]); w[i] = null; return true;
  },
  fastEquip(s, key) {
    const v = this.state(s), w = this.worn(s, key); let n = 0;
    for (let i = 0; i < 6; i++) {
      const best = v.bag.filter(p => p.k === key && p.i === i).sort((a, b) => this.score(b) - this.score(a))[0];
      if (best && (!w[i] || this.score(best) > this.score(w[i]))) { this.equip(s, best.u); n++; }
    }
    return n;
  },
  smeltValue(p) { let d = this.quals[p.q].smelt + p.t; for (let e = 0; e < p.e; e++) d += this.enhCost(e); return d; },
  smelt(s, us) {
    const v = this.state(s), set = new Set(us); let d = 0, n = 0;
    let gems = 0, fire = 0;
    v.bag = v.bag.filter(p => { if (!set.has(p.u)) return true; d += this.smeltValue(p); n++; if (p.q === 2) gems += this.gearStoneBack + (p.a || 0); fire += (p.s || 0) * ((p.s || 0) + 1) / 2; return false; });
    WonderGear.bagAdd(s, 'compDust', d); WonderGear.bagAdd(s, 'compGearStone', gems); WonderGear.bagAdd(s, 'compFire', fire); return { n, dust: d, gems, fire };
  },
  // Spare pieces worse than what is worn in their place (Smelt picks them first).
  spares(s, key) { const w = this.worn(s, key); return this.state(s).bag.filter(p => p.k === key && p.q < 2 && w[p.i] && this.score(p) <= this.score(w[p.i])); },
  find(s, u) { const v = this.state(s); for (const k of this.keys) { const w = v.eq[k] || []; const i = w.findIndex(p => p && p.u === u); if (i >= 0) return { p: w[i], worn: true }; } const p = v.bag.find(p => p.u === u); return p ? { p, worn: false } : null; },
  enhanceWhy(s, u) { const f = this.find(s, u); if (!f) return 'Gone'; if (f.p.e >= this.quals[f.p.q].cap) return 'Max enhance'; if (WonderGear.bagCount(s, 'compDust') < this.enhCost(f.p.e)) return 'Not enough Spirit Dust'; return ''; },
  enhance(s, u, times = 1) { let n = 0; while (n < times && !this.enhanceWhy(s, u)) { const f = this.find(s, u); WonderGear.bagTake(s, 'compDust', this.enhCost(f.p.e)); f.p.e++; n++; } return n; },
  // Synthesize: three spare pieces of one slot, tier and quality (below Red) make one of the next quality.
  synthGroups(s) {
    const g = {};
    for (const p of this.state(s).bag) if (p.q < 2) (g[p.k + '|' + p.t + '|' + p.q] ??= []).push(p);
    return Object.entries(g).filter(([, l]) => l.length >= 3).map(([id, l]) => { const [k, t, q] = id.split('|'); return { id, k, t: +t, q: +q, n: l.length }; });
  },
  synth(s, id) {
    const v = this.state(s), [k, t, q] = id.split('|'), l = v.bag.filter(p => p.k === k && p.t === +t && p.q === +q && p.q < 2).sort((a, b) => a.e - b.e);
    if (l.length < 3) return null;
    const use = l.slice(0, 3), gone = new Set(use.map(p => p.u)); v.bag = v.bag.filter(p => !gone.has(p.u));
    WonderGear.bagAdd(s, 'compDust', use.reduce((a, p) => a + this.smeltValue(p) - this.quals[p.q].smelt - p.t, 0));   // enhancement comes back as dust
    const out = this.make(s, k, +t, +q + 1, use[0].i); v.bag.push(out); return out;
  },
  // Crafting like the reference's Synthesize window: three spare pieces of one companion, tier and quality, ANY slots, make one
  // piece of the next quality in the slot she chooses. Places 6 (3 needed, the rest locked, as in the photos).
  synthNeed: 3, synthPlaces: 6,
  synthInputs(s, k, t, q) { const w = this.worn(s, k); return this.state(s).bag.filter(p => p.k === k && p.t === t && p.q === q && q < 2).sort((a, b) => (w[a.i] && this.score(a) <= this.score(w[a.i]) ? 0 : 1) - (w[b.i] && this.score(b) <= this.score(w[b.i]) ? 0 : 1) || a.e - b.e); },
  synthOptions(s) { const g = {}; for (const p of this.state(s).bag) if (p.q < 2) { const id = p.k + '|' + p.t + '|' + p.q; (g[id] ??= { k: p.k, t: p.t, q: p.q, n: 0 }).n++; } return Object.values(g).sort((a, b) => this.keys.indexOf(a.k) - this.keys.indexOf(b.k) || b.q - a.q || b.t - a.t); },
  synthMake(s, k, t, q, slot, uids) {
    const v = this.state(s), ids = [...new Set(uids)], use = v.bag.filter(p => ids.includes(p.u) && p.k === k && p.t === t && p.q === q && q < 2);
    if (use.length !== this.synthNeed || ids.length !== this.synthNeed || !(slot >= 0 && slot < 6)) return null;
    const gone = new Set(use.map(p => p.u)); v.bag = v.bag.filter(p => !gone.has(p.u));
    WonderGear.bagAdd(s, 'compDust', use.reduce((a, p) => a + this.smeltValue(p) - this.quals[p.q].smelt - p.t, 0));
    const out = this.make(s, k, t, q + 1, slot); v.bag.push(out); return out;
  },
  // Material Dungeon of a companion slot: charms, a Tierstone chance, a Sunblessed Charm chance and one gear piece a run.
  dungeonPay(s, key, diff, mul, rng = this.rng) {
    const items = {}, add = (id, n) => { if (n) { WonderGear.bagAdd(s, id, n); items[id] = (items[id] || 0) + n; } };
    const cs = this.charmsOf(key); add(cs[0].id, this.dungeon.charms[diff] * mul); add(cs[1].id, this.dungeon.charms[diff] * mul);
    let st = 0, sun = 0, gem = 0, fire = 0; for (let k = 0; k < mul; k++) { if (rng() < this.dungeon.stone[diff]) st++; if (rng() < this.dungeon.sun[diff]) sun++; if (rng() < this.dungeon.gem[diff]) gem++; if (rng() < this.dungeon.fire[diff]) fire++; }
    add('compStone', st); add(cs[2].id, sun); add('compGearStone', gem); add('compFire', fire);
    if (key === 'back') { add('backEssFine', (diff + 1) * mul); add('backEssAdv', sun); }
    const gear = []; for (let k = 0; k < mul; k++) gear.push(this.dropGear(s, key, diff, rng));
    return { items, gear };
  },
  // ---- Skills: five per companion, opened by its level; a skill's level rises every skillStep levels after it opens.
  // Stats only (added to the slot, not multiplied by the slot %). Icons: atlas compup-skills (row = slot, column = skill).
  skillAt: [5, 20, 60, 120, 200], skillStep: 20, skillMax: 10,
  skills: {
    // Elf: one active strike open at once, then four passives that simply switch on (no levels), like the reference's elf page.
    elf: [['Sparkstrike', {}], ['Lifebloom Blessing', { health: 125 }], ['Comet Might', { attack: 8 }], ['Stormspirit', { attackPercent: 9 }], ['Emberbody', { healthPercent: 11 }]],
    // Mount: two healing passives, two stat passives and a last stand, all switched on by the Mount's level (no levelling).
    mount: [['Hearthmane', {}], ['Verdant Stride', {}], ['Starwatch', { healthPercent: 4.5 }], ['Beastblood Aegis', { damageReduction: 3.5 }], ['Valiant Thorns', {}]],
    // Cloak: three stat passives, one percent passive and a proc (Riptide Cloak), opened by the Cloak's level.
    cloak: [['Tidewoven Might', { attack: 12 }], ['Cloudsong Veil', { health: 1250 }], ['Mistveil Ward', { elementalDefensePercent: 1.5 }], ['Starwhirl', { elementalAttackPercent: 2.5 }], ['Riptide Cloak', {}]],
    back: [['Pack Charm', { healthPercent: .2 }], ['Bramble Strap', { defensePercent: .3 }], ['Lucky Buckle', { accuracy: 3 }], ["Hunter's Quiver", { attackPercent: .2 }], ['Spirit Satchel', { penetrationPercent: .3, healthPercent: .2 }]],
    // Footprint: flat ELEM. ATK / DEF, a crit-rate proc (Fury Trail), then two of our own stat passives.
    footprint: [['Ember Pawprint', { elementalAttack: 5 }], ['Warding Pawprint', { elementalDefense: 5 }], ['Fury Trail', {}], ['Trailwind Vigor', { healthPercent: 2 }], ['Comet Stride', { attackPercent: 2 }]],
    tail: [['Swish', { dodge: 30 }], ['Ember Tip', { attackPercent: 2 }], ['Fluff Guard', { healthPercent: 2 }], ['Tail Whip', {}], ['Crown Tail', { attackPercent: 2, defensePercent: 2 }]]
  },
  // Fixed skills (the Elf's): opened once by the companion level, never levelled. skillAtBy / skillText per slot.
  skillAtBy: { elf: [1, 18, 36, 55, 80], mount: [1, 20, 38, 58, 85], cloak: [45, 85, 170, 260, 350], footprint: [1, 80, 165, 255, 345], tail: [1, 75, 160, 250, 340] },
  skillText: { cloak: ['Passive: flat ATK.', 'Passive: flat HP.', 'Passive: ELEM. DEF Bonus % (multiplies the hero\'s ELEM. DEF).', 'Passive: ELEM. ATK Bonus % (multiplies the hero\'s ELEM. ATK).', 'Passive: when a blow lands, 12% chance to take 45% less damage for 3 s (cooldown 55 s).'],
    tail: ['Passive: flat Dodge.', 'Passive: base ATK % (multiplies the hero\'s ATK).', 'Passive: base HP % (multiplies the hero\'s HP).', 'Passive: when a blow lands, 12% chance to stagger the enemy for 1.5 s (cooldown 30 s).', 'Passive: base ATK % and DEF % (multiply the hero\'s ATK and DEF).'],
    footprint: ['Passive: flat ELEM. ATK.', 'Passive: flat ELEM. DEF.', 'Passive: when she attacks, 12% chance of +9% Crit Rate for 6 s (cooldown 55 s).', 'Passive: base HP % (multiplies the hero\'s HP).', 'Passive: base ATK % (multiplies the hero\'s ATK).'],
    mount: ['Passive: every 9 s in a fight the hero recovers 4.5% of her max HP.', 'Passive: every 9 s in a fight the hero recovers HP equal to the Mount\'s level x 2.', 'Passive: base HP % (multiplies the hero\'s HP).', 'Passive: the hero takes 3.5% less damage.', 'Passive: while her HP is under 25%, a fifth of the damage she takes strikes the enemy back.'],
    elf: ['Active: every second the Elf hits one enemy for 100% of its own ATK.', 'Passive: flat HP.', 'Passive: flat ATK.', 'Passive: base ATK % (multiplies the hero\'s ATK).', 'Passive: base HP % (multiplies the hero\'s HP).'] },
  sparkPace: 1, sparkShare: 1,   // Sparkstrike: seconds between strikes, share of the Elf's ATK
  mountEvery: 9, mountHealShare: .045, mountRegenPerLv: 2,   // Mount heals: seconds between ticks, share of max HP, HP per Mount level
  thornsBelow: .25, thornsShare: .2,                          // Valiant Thorns: HP share under which blows are returned, share returned
  mountOn(s, i) { return !!this.skillLv(this.comp(s, 'mount').level, i, 'mount'); },
  mountHeal(s, maxhp) { return Math.round((this.mountOn(s, 0) ? maxhp * this.mountHealShare : 0) + (this.mountOn(s, 1) ? this.comp(s, 'mount').level * this.mountRegenPerLv : 0)); },
  tideChance: .12, tideCut: .45, tideSecs: 3, tideCd: 55,        // Riptide Cloak: chance per blow, damage cut, seconds, cooldown
  furyChance: .12, furyCrit: 9, furySecs: 6, furyCd: 55,        // Fury Trail: chance per attack, Crit Rate added, seconds, cooldown
  whipChance: .12, whipStun: 1.5, whipCd: 30,                    // Tail Whip: chance per blow taken, seconds the enemy is staggered, cooldown
  procOn(s, key, i) { return !!this.skillLv(this.comp(s, key).level, i, key); },
  sparkAtk(s) { return this.slot(s, 'elf').stats.attack || 0; },
  fixed(key) { return !!this.skillAtBy[key]; },
  skillAtOf(key, i) { return (this.skillAtBy[key] || this.skillAt)[i]; },
  skillMaxOf(key) { return this.fixed(key) ? 1 : this.skillMax; },
  skillLv(lv, i, key) { if (key && this.fixed(key)) return lv >= this.skillAtBy[key][i] ? 1 : 0; return lv < this.skillAt[i] ? 0 : Math.min(this.skillMax, 1 + Math.floor((lv - this.skillAt[i]) / this.skillStep)); },
  skillFx(key, i, n) { const o = {}; if (n) for (const [k, v] of Object.entries(this.skills[key][i][1])) o[k] = +(v * n).toFixed(2); return o; },
  skillNext(lv, i, key) { const n = this.skillLv(lv, i, key); return n >= this.skillMaxOf(key) ? 0 : n ? this.skillAt[i] + n * this.skillStep : this.skillAtOf(key, i); },
  privPct: 7,   // Companion Privilege: +7% to every companion's stats (Privilege Bonus on the Upgrade page)
  // ---- Offers (reference: Companion Privileges / Spinel Pack). Real-money payment is NOT connected; privGrant / packGrant
  // are called by a future payment (and ?debug=1). Prism packs work now.
  priv: { eur: 3.19, days: 7, daily: [{ compGearStone: 3, compDust: 20 }, { compFire: 1, compDust: 20 }, { charmSun: 1, compStone: 2 }, { compGearStone: 5 }, { compFire: 1, compStone: 3 }, { charmSun: 2, compDust: 40 }, { compGearStone: 8, compFire: 2 }] },
  packs: [
    { id: 'red1', name: 'Red Companion Gear Pack', prisms: 95, was: 190, red: 1 },
    { id: 'gem1', name: 'Gear Ascension Gem Pack', eur: 3.19, was: 6.39, give: { compGearStone: 30, compFire: 3 } },
    { id: 'red2', name: 'Red Companion Gear Pack II', prisms: 180, was: 360, red: 2 },
    { id: 'gem2', name: 'Gear Ascension Gem Pack II', eur: 6.59, was: 13.19, give: { compGearStone: 70, compFire: 6 } }
  ],
  day(now) { return Math.floor(now / 864e5); },
  privOn(s) { return Number.isInteger(s?.compup?.pv); },
  privGrant(s, now = Date.now()) { if (this.privOn(s)) return false; const v = this.state(s); v.pv = this.day(now); v.pc = []; return true; },
  privDay(s, now = Date.now()) { if (!this.privOn(s)) return -1; const i = this.day(now) - s.compup.pv; return i >= 0 && i < this.priv.days ? i : -1; },
  privWhy(s, now = Date.now()) {
    if (!this.privOn(s)) return 'Privilege not active'; const i = this.privDay(s, now);
    if (i < 0) return 'All ' + this.priv.days + ' days are over'; if ((s.compup.pc || []).includes(i)) return 'Claimed today'; return '';
  },
  privClaim(s, now = Date.now()) {
    if (this.privWhy(s, now)) return null; const v = this.state(s), i = this.privDay(s, now), g = this.priv.daily[i];
    for (const [id, n] of Object.entries(g)) WonderGear.bagAdd(s, id, n); (v.pc ||= []).push(i); return g;
  },
  pack(id) { return this.packs.find(p => p.id === id); },
  packLeft(s, id) { return 1 - ((s.compup?.sp || {})[id] || 0); },
  packWhy(s, id) { const p = this.pack(id); if (!p) return 'Gone'; if (this.packLeft(s, id) <= 0) return 'Sold out'; if (p.eur) return 'Real-money payment is not connected'; if ((s.scales || 0) < p.prisms) return 'Not enough prisms'; return ''; },
  // A prism pack: Red pieces of this companion at her gear tier, in random places.
  buyPack(s, id, key, rng = this.rng) {
    if (this.packWhy(s, id)) return null; const p = this.pack(id); s.scales -= p.prisms; return this.packGive(s, p, key, rng);
  },
  packGrant(s, id, key = 'elf', rng = this.rng) { const p = this.pack(id); if (!p || this.packLeft(s, id) <= 0) return null; return this.packGive(s, p, key, rng); },
  packGive(s, p, key, rng) {
    const v = this.state(s); (v.sp ||= {})[p.id] = 1; const out = { items: {}, gear: [] };
    for (const [id, n] of Object.entries(p.give || {})) { WonderGear.bagAdd(s, id, n); out.items[id] = n; }
    const t = Math.max(1, WonderGear.unlockedTier(s));
    for (let k = 0; k < (p.red || 0); k++) { const g = this.make(s, key, t, 2, Math.floor(rng() * 6) % 6); this.addPiece(s, g); out.gear.push(g); }
    return out;
  },
  offersDue(s, now = Date.now()) { return !this.privWhy(s, now); },
  // Dismantle: Red pieces in the bag; everything spent comes back (gems, firestones, enhancement dust) plus the base value.
  dismantleList(s, key) { return this.state(s).bag.filter(p => p.k === key && p.q === 2); },
  // ---- Stats
  slot(s, key) {   // this slot's own stats: level / tier growth + charms, times its slot %; plus gear and looks
    const t = WonderGear.companionTypes[key], c = this.comp(s, key), pts = WonderScale.grow(WonderGear.companionPoints(c)), o = {};
    const add = (k, n) => { if (n) o[k] = (o[k] || 0) + n; };
    for (const [k, n] of Object.entries(t.growth)) add(k, n * pts);
    for (const [k, n] of Object.entries(this.tierGive)) add(k, n * (c.tier - 1));
    let pct = this.tierPct * (c.tier - 1);
    this.charmsOf(key).forEach((ch, i) => { const u = this.used(s, key, i); for (const [k, n] of Object.entries(ch.give)) add(k, n * u); pct += (ch.pct || 0) * u; });
    pct += this.morphPct(s, key) + this.ritePct(s, key); if (this.privOn(s)) pct += this.privPct;
    const own = { ...o }, mult = pct / 100;
    for (const k of Object.keys(o)) o[k] = +(o[k] * (1 + mult)).toFixed(1);
    for (const x of this.ownedSkins(s, key)) { const m = this.morphStats(this.rarOf(x), this.stars(s, key, x.id), key); for (const [k, n] of Object.entries(m)) if (k !== 'pct') add(k, n); }
    const gp = 1 + this.setPct(s, key) / 100;
    for (const p of s.compup?.eq?.[key] || []) {
      if (!p) continue;
      for (const [k, n] of Object.entries(this.pieceStats(p))) add(k, +(n * gp).toFixed(1));
      for (const [k, n] of Object.entries(this.perfect(p) || {})) add(k, n);
      for (const [k, n] of Object.entries(this.subStats(p))) add(k, n);
    }
    for (const [k, n] of Object.entries(this.setGive(s, key))) add(k, n);
    if (key === 'back') for (const [k, n] of Object.entries(this.backStats(s))) add(k, n);
    for (let i = 0; i < 5; i++) for (const [k, n] of Object.entries(this.skillFx(key, i, this.skillLv(c.level, i, key)))) add(k, n);
    return { stats: o, pct, own };
  },
  // Part of the slot's stats that bonuses() (gear-data.js) does not already give: everything but the plain growth.
  bonus(s) {
    const b = {};
    for (const key of this.keys) {
      const t = WonderGear.companionTypes[key], pts = WonderScale.grow(WonderGear.companionPoints(this.comp(s, key))), st = this.slot(s, key).stats;
      for (const [k, n] of Object.entries(st)) { const extra = n - (t.growth[k] || 0) * pts; if (extra) b[k] = +((b[k] || 0) + extra).toFixed(2); }
    }
    return b;
  },
  due(s, key) {
    const keys = key ? [key] : this.keys;
    return keys.some(k => (k === 'back' ? this.backDue(s) || this.backSkillDue(s) : !this.upgradeWhy(s, k) && rushHave(s, WonderGear.companionMat[k]) > 0 || !this.tierWhy(s, k) || this.charmsOf(k).some((_, i) => !this.charmWhy(s, k, i)))
      || this.gearDue(s, k) || this.lookDue(s, k));
  },
  // Equip: a better spare piece, or Advance / Kindle / Enhance possible on a worn one
  gearDue(s, key) {
    if (!s.compup) return false; const w = this.worn(s, key);
    return w.some(p => p && (!this.advanceWhy(s, p.u) || !this.sublimeWhy(s, p.u) || !this.enhanceWhy(s, p.u))) || this.spareBetter(s, key);
  },
  spareBetter(s, key) { if (!s.compup) return false; const w = this.worn(s, key); return this.state(s).bag.some(p => p.k === key && (!w[p.i] || this.score(p) > this.score(w[p.i]))); },
  // Looks: a copy item of an MR look in the bag that can still light a star
  lookDue(s, key) { return (WonderGear.companionSkins[key] || []).some(x => x.mr && x.item && WonderGear.bagCount(s, x.item) > 0 && (!(s.companionSkins || []).includes(key + ':' + x.id) || this.stars(s, key, x.id) < this.starMax)); },
  valid(v) {
    if (v === undefined) return true;
    const obj = x => x && typeof x === 'object' && !Array.isArray(x), int = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
    const keyed = (o, f) => obj(o) && Object.entries(o).every(([k, n]) => this.keys.includes(k) && f(n));
    const piece = p => obj(p) && int(p.u, 1, 1e9) && this.keys.includes(p.k) && int(p.i, 0, 5) && int(p.t, 1, 99) && int(p.q, 0, 2) && int(p.e, 0, this.quals[p.q].cap) && int(p.a ?? 0, 0, 1e6) && int(p.s ?? 0, 0, this.subMax);
    return obj(v) && keyed(v.x ?? {}, n => int(n, 0, 1e6)) && keyed(v.tp ?? {}, n => int(n, 0, 1e6))
      && keyed(v.ch ?? {}, a => Array.isArray(a) && a.length === 3 && a.every(n => int(n, 0, 1e6)))
      && obj(v.st ?? {}) && Object.entries(v.st ?? {}).every(([k, n]) => this.keys.includes(k.split(':')[0]) && int(n, 1, this.starMax - 1))
      && keyed(v.eq ?? {}, a => Array.isArray(a) && a.length === 6 && a.every((p, i) => p === null || piece(p) && p.i === i))
      && Array.isArray(v.bag ?? []) && (v.bag ?? []).length <= this.bagMax && (v.bag ?? []).every(piece)
      && int(v.uid ?? 0, 0, 1e9) && (v.pv === undefined || int(v.pv, 0, 1e6))
      && (v.pc === undefined || Array.isArray(v.pc) && v.pc.length <= this.priv.days && new Set(v.pc).size === v.pc.length && v.pc.every(n => int(n, 0, this.priv.days - 1)))
      && (v.sp === undefined || obj(v.sp) && Object.entries(v.sp).every(([k, n]) => this.pack(k) && int(n, 0, 1)))
      && obj(v.bt ?? {}) && Object.values(v.bt ?? {}).every(n => int(n, 0, this.back.max)) && obj(v.bp ?? {}) && Object.values(v.bp ?? {}).every(n => int(n, 0, 1e6)) && obj(v.bk ?? {}) && Object.values(v.bk ?? {}).every(r => Array.isArray(r) && r.length <= 3 && r.every(n => int(n, 0, 20)));
  }
};
if (typeof module !== 'undefined') module.exports = CompUp;

// COMPUP_UI ------------------------------------------------------------------------------------------------------------
const CU_LABEL = { attack: 'ATK', health: 'HP', defense: 'DEF', penetration: 'ARP', elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', elementalAttackPercent: 'ELEM. ATK Bonus %', elementalDefensePercent: 'ELEM. DEF Bonus %', accuracy: 'Accuracy', dodge: 'Dodge', attackPercent: 'ATK Bonus %', damageReduction: 'DMG Reduction %', healthPercent: 'HP Bonus %', defensePercent: 'DEF Bonus %', finalPercent: 'All Stats Bonus %', penetrationPercent: 'ARP Bonus %', damageBonus: 'DMG Bonus %' };
function cuGearArt(key, i) { const r = CompUp.keys.indexOf(key); return `<i class="cu-g" style="--cg:url('${artPath('compup-gear')}');background-position:${i * 20}% ${r * 20}%"></i>`; }
function cuTile(p, extra = '') { return `<span class="cu-tile q${p.q}" style="--qc:${CompUp.quals[p.q].col}">${cuGearArt(p.k, p.i)}<b>T${p.t}</b>${p.e ? `<em>+${p.e}</em>` : ''}${extra}</span>`; }
function cuNum(n) { return typeof fmtCompanion === 'function' ? fmtCompanion(n) : String(n); }
function cuRows(now, next) {
  const keys = [...new Set([...Object.keys(now), ...Object.keys(next || {})])];
  const pc = k => /Percent/.test(k), v = (k, n) => pc(k) ? +n.toFixed(2) + '%' : cuNum(n >= 100 ? Math.round(n) : n);
  return keys.map(k => { const d = next ? +((next[k] || 0) - (now[k] || 0)).toFixed(pc(k) ? 2 : 1) : 0; return `<div><b>${(CU_LABEL[k] || k).replace(/ %$/, '')}</b><span>${v(k, now[k] || 0)}</span><em>${d > 0 ? '↑ ' + v(k, d) : ''}</em></div>`; }).join('');
}
// Stats of the slot now and after one more level / tier (for the ↑ column).
// Mount tier forms on the Tier-up page (user photos): browse with ‹ ›, Preview lists every form, Transform rides one reached.
let cuForm = {};
function cuMountArt(id, cls = '') {
  const at = typeof RIDE_AT !== 'undefined' && RIDE_AT.mounts?.[id];
  if (!at) return `<img class="${cls}" src="${mountedLookPath(id)}" alt="">`;
  return `<span class="cu-mart ${cls}" style="background-image:url('${artPath('male-mounts-' + at[0])}');background-position:${(at[1] % 4) * 100 / 3}% ${Math.floor(at[1] / 4) * 100}%" role="img" aria-label="${esc((mounts.find(x => x.id === id) || {}).name || id)}"></span>`;
}
// One form per tier (Mount, Elf): name, picture, whether it is in use, and Transform.
function cuFormInfo(key, id, cls = '') {
  if (key === 'mount') { const m = mounts.find(x => x.id === id) || mounts[0]; return { name: m.name, art: cuMountArt(id, cls), icon: artPath(m.icon), used: chosenMount().id === id, usedTxt: 'Riding' }; }
  const sk = WonderGear.companionSkins[key].find(x => x.id === id) || {}; return { name: sk.name || id, art: `<img class="${cls} cu-felf" src="${companionIcon(key, id)}" alt="">`, icon: companionIcon(key, id), used: companionWorn(key) === id, usedTxt: 'Transformed' };
}
function cuTransform(key, id) {
  if (!CompUp.formOwned(S, id, key) && !(key === 'mount' ? ownsMount(id) : WonderGear.ownsCompanionSkin(S, key, id))) return toast('Reach its tier first');
  if (key === 'mount') S.mountPick = id;
  else { if (!WonderGear.ownsCompanionSkin(S, key, id)) S.companionSkins = [...new Set([...(S.companionSkins || []), key + ':' + id])]; WonderGear.useCompanionSkin(S, key, id); }
  save(); cityCompanion();
}
function cuPreview(key, f) { const t = JSON.parse(JSON.stringify(S)); f(t); return CompUp.slot(t, key); }
// Back Accessory: the look's own tier (three essences) and its Special Skill.
function cuBackTierCard(id, i) {
  const C = CompUp, skin = (WonderGear.companionSkins.back || []).find(x => x.id === id); if (!skin) return;
  const k = C.backTierSk(skin)[i], t = C.backTier(S, id), on = companionOwns('back', id) && t >= k.at;
  popup(`<div class="den-item cu-card cu-skcard"><div class="den-item-head">${cuSkillArt('back', k.art)}<div><strong>${esc(k.name)}</strong><small>Passive · ${on ? 'Open' : 'Opens at tier T' + k.at}</small></div></div>
    <h4>Effect</h4><p><b class="cu-g2">${cuFx(k.fx)}</b></p>
    <h4>Activation</h4><p>${esc(skin.name)} reaches tier T${k.at}${on ? '' : ' (now T' + t + ')'}.</p>
    <p class="cu-off">Its stats count for good, even when the Back Accessory is hidden.</p></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
let cuBs = null;   // chosen look and skill in the Special Skill window: {id, i}
function cuBsArt(key) { return `<i class="cu-bsart" style="--bs:url('${artPath('compup-bskills')}');background-position:${CompUp.back.sk[key].art * 12.5}% 0"></i>`; }
function cuBsFx(fx) { return Object.entries(fx).map(([k, n]) => [CU_LABEL[k] || k, n, /Percent|damageBonus|accuracy|dodge/.test(k)]); }
function cuBackSkills(id, i) {
  const C = CompUp, all = (WonderGear.companionSkins.back || []).filter(x => !x.rite);
  if (id) cuBs = { id, i: i || 0 };
  const own = x => companionOwns('back', x.id);
  const list = [...all].sort((a, b) => (own(b) - own(a)) || (own(a) ? C.backTier(S, b.id) - C.backTier(S, a.id) : 0));
  if (!cuBs || !all.some(x => x.id === cuBs.id)) { const w = companionWorn('back'); cuBs = { id: (list.find(x => x.id === w && own(x)) || list[0]).id, i: 0 }; }
  const rows = list.map(x => {
    const o = own(x), sel = x.id === cuBs.id;
    const discs = C.backSkills(x).map((key, i) => { const lv = C.backSkillLv(S, x.id, i); return `<button class="cu-bsd${o ? '' : ' off'}${sel && i === cuBs.i ? ' sel' : ''}" onclick="cuBackSkills('${x.id}',${i})" aria-label="${esc(C.back.sk[key].name)}">${denPlain}${cuBsArt(key)}<b>Lv.${lv}</b>${o && !C.backSkillWhy(S, x, i) ? '<i class="cu-dot"></i>' : ''}</button>`; }).join('');
    return `<div class="cu-bsrow${sel ? ' sel' : ''}${o ? '' : ' off'}"><img class="r-${C.rarOf(x).toLowerCase()}" src="${companionIcon('back', x.id)}" alt=""><span><b>${esc(x.name)}</b><i>${o ? 'T' + C.backTier(S, x.id) : 'Not activated'}</i></span><div class="cu-bsds">${discs}</div></div>`;
  }).join('');
  const skin = all.find(x => x.id === cuBs.id), keys = C.backSkills(skin), key = keys[cuBs.i] || keys[0], k = C.back.sk[key];
  const lv = C.backSkillLv(S, skin.id, cuBs.i), now = C.backSkillFx(skin, key, lv), nx = lv < k.max ? C.backSkillFx(skin, key, lv + 1) : null;
  const fmtv = (n, pct) => n ? '+' + (pct ? cuNum(n) + '%' : fmt(Math.round(n * 10) / 10)) : (pct ? '+0%' : '+0');
  const stats = cuBsFx(nx || now).map(([lab, n, pct], j) => { const key2 = Object.keys(nx || now)[j]; return `<div><b>${esc(lab.replace(/ %$/, ''))}</b><span>${fmtv(now[key2] || 0, pct)}</span>${nx ? `<em>→ ${fmtv(n, pct)}</em>` : '<em>Max</em>'}</div>`; }).join('');
  const why = C.backSkillWhy(S, skin, cuBs.i), need = lv < k.max ? C.backSkillCost(key, lv) : 0, have = WonderGear.bagCount(S, k.tome);
  popup(`<div class="cu-bskills"><h2>Special Skill</h2><div class="cu-bslist">${rows}</div>
    <div class="cu-bsdet"><h3>${esc(k.name)} <small>Lv.${lv}/${k.max}</small></h3><p class="cu-bskhint">${esc(skin.name)} · ${k.tome === 'backTome' ? 'main skill' : 'bonus skill'}</p><div class="cu-bsstats">${stats}</div>
    <div class="cu-bsact"><button class="cu-bstome${k.tome === 'backTomePlus' ? ' plus' : ''}" onclick="cuBsTome('${k.tome}')">${denPlain}${bagIcon(k.tome)}<b class="${have >= need ? '' : 'low'}">${fmt(have)}/${need || '—'}</b></button><button class="cu-bsgo" onclick="cuBsUp()" ${why ? 'disabled' : ''}>${denPlain}Upgrade</button></div>
    <small class="cu-why">${why ? esc(why) : 'Uses ' + need + ' ' + esc(WonderGear.bagItemById[k.tome].name) + (need > 1 ? 's' : '')}</small></div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop', 'cu-bspop');
  document.querySelector('.cu-bsrow.sel')?.scrollIntoView?.({ block: 'nearest' });
}
function cuBsUp() {
  const skin = (WonderGear.companionSkins.back || []).find(x => x.id === cuBs?.id);
  if (!skin || !CompUp.backSkillUp(S, skin, cuBs.i)) return;
  save(); toast(CompUp.back.sk[CompUp.backSkills(skin)[cuBs.i]].name + ' Lv.' + CompUp.backSkillLv(S, skin.id, cuBs.i));
  if (screen === 'cityCompanion') cityCompanion();
  cuBackSkills();
}
// Tome card with where it comes from (reference: Acquisition · Events = the gacha).
function cuBsTome(id) {
  const it = WonderGear.bagItemById[id];
  bagCard(bagIcon(id), bagHue(it.rarity), it.name, it.kind, WonderGear.bagCount(S, id), esc(it.text),
    `<button class="spirit-gold" onclick="$('#modal').close();go('rites')">${denPlain}Star Rites</button><button onclick="cuBackSkills()">${denPlain}Back</button>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
// The wear / buy button of the old Looks page, kept inside Looks.
function cuRarOf(key, x) { return x.rite ? (Rites.skinOf?.(x.id)?.rar || 'ur').toUpperCase() : CompUp.rarOf(x); }

// ---- Equip page (replaces the stage, cards and panel of the room)
function cuPiece(u) {
  const f = CompUp.find(S, u); if (!f) return; const p = f.p, q = CompUp.quals[p.q], base = CompUp.pieceBase(p), st = CompUp.pieceStats(p), pf = CompUp.perfect(p), key = p.k;
  const w = CompUp.worn(S, key)[p.i], ewhy = CompUp.enhanceWhy(S, u);
  const lines = Object.entries(base).map(([k, n]) => `<p>${CU_LABEL[k]} +${cuNum(n)}${st[k] > n ? ` <span class="cu-g2">(Enhance +${cuNum(+(st[k] - n).toFixed(1))})</span>` : ''}</p>`).join('');
  const sets = CompUp.setTiers.map(x => `<div class="cu-setrow ${CompUp.setCount(S, key) >= x.n ? 'cu-g2' : 'cu-off'}"><b>[${x.n} Pieces]</b><span>${Object.entries(x.give).map(([k, v]) => `${(CU_LABEL[k] || k).replace(/ %$/, '')} +${/Percent/.test(k) ? v + '%' : cuNum(v)}`).concat(`${esc(WonderGear.companionTypes[key].name)} Gear +${x.gear}%`).join('<br>')}</span></div>`).join('');
  popup(`<div class="den-item cu-card cu-gear"><div class="den-item-head" style="--qc:${q.col}">${cuTile(p)}<div><strong>T${p.t} · ${esc(CompUp.pieces[key][p.i])}${p.e ? ' +' + p.e : ''}</strong><small>Gear Power ${fmt(wgCP(CompUp.pieceStats(p)))} · ${q.name} · Enhance ${p.e}/${q.cap}</small></div></div>
    <h4>Base Stats</h4>${lines}${pf ? `<h4>Star Line</h4>${Object.entries(pf).map(([k, n]) => `<p class="cu-pf">★ ${CU_LABEL[k].replace(/ %$/, '')} +${n}%</p>`).join('')}` : ''}
    ${p.s ? `<h4>Spirit Accumulation Stat · Kindle ${p.s}/${CompUp.subMax}</h4>${Object.entries(CompUp.subStats(p)).map(([k, n]) => `<p class="cu-g2">${(CU_LABEL[k] || k).replace(/ %$/, '')} +${n}%</p>`).join('')}<p class="cu-g2">${esc(WonderGear.companionTypes[key].name)} Bonus +${Math.round(CompUp.subPct * p.s * 100)}%</p>` : ''}
    ${p.q === 2 ? `<h4>Red · ${CompUp.setName} (${CompUp.setCount(S, key)}/4)</h4>${sets}` : ''}
    <p class="cu-foot">${esc(WonderGear.companionTypes[key].name)} <b>${p.t} Tier ${esc(CompUp.pieces[key][p.i])}</b></p>
    <div class="den-item-buy">${f.worn ? `<button onclick="cuUnequip('${key}',${p.i})">${denPlain}Unequip</button>` : `<button class="spirit-gold" onclick="cuEquip(${u})">${denPlain}${w ? 'Replace' : 'Equip'}</button>`}
    <button class="spirit-gold" onclick="cuEnh(${u},1)" ${ewhy ? 'disabled' : ''}>${denPlain}Enhance · ${bagIcon('compDust')}${CompUp.enhCost(p.e)}</button><button onclick="cuEnh(${u},10)" ${ewhy ? 'disabled' : ''}>${denPlain}×10</button>${p.q === 2 ? `<button onclick="cuGearPop('Advance',${u})">${denPlain}Advance</button><button onclick="cuGearPop('Kindle',${u})">${denPlain}Kindle</button>` : ''}${f.worn ? '' : `<button onclick="cuSmeltOne(${u})">${denPlain}Smelt +${CompUp.smeltValue(p)}</button>`}</div>${ewhy && ewhy !== 'Max enhance' ? `<p class="cu-red">${ewhy}</p>` : ''}</div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
function cuEquip(u) { if (CompUp.equip(S, u)) save(); document.querySelector('#modal')?.close?.(); cityCompanion(); }
function cuUnequip(key, i) { if (CompUp.unequip(S, key, i)) save(); else toast('Gear bag is full'); document.querySelector('#modal')?.close?.(); cityCompanion(); }
function cuEnh(u, n) { const k = CompUp.enhance(S, u, n); if (k) { save(); toast('+' + k); } cityCompanion(); cuPiece(u); }
function cuSmeltOne(u, ok) {
  const p = CompUp.find(S, u)?.p; if (!p) return;
  if (!ok && (p.q === 2 || p.e > 0)) return sureAsk('Smelt this piece?', [['lose', `The ${CompUp.quals[p.q].name} T${p.t} piece${p.e ? ' +' + p.e : ''}.`], ['keep', `${fmt(CompUp.smeltValue(p))} Spirit Dust${p.q === 2 ? ', its gems and firestones' : ''} come back.`]], 'Smelt', () => cuSmeltOne(u, true), { back: () => cuPiece(u) });
  const r = CompUp.smelt(S, [u]); save(); toast('Spirit Dust +' + r.dust); document.querySelector('#modal')?.close?.(); cityCompanion(); }
function cuFast() { const n = CompUp.fastEquip(S, companionKey); save(); toast(n ? n + ' piece' + (n > 1 ? 's' : '') + ' equipped' : 'Already wearing the best'); cityCompanion(); }
let cuSmeltQ = 1;
function cuSmeltPop() {
  const key = companionKey, v = CompUp.state(S), list = v.bag.filter(p => p.k === key && p.q <= cuSmeltQ && !(CompUp.worn(S, key)[p.i] == null && false));
  const pick = list.filter(p => { const w = CompUp.worn(S, key)[p.i]; return w && CompUp.score(p) <= CompUp.score(w); });
  const dust = pick.reduce((a, p) => a + CompUp.smeltValue(p), 0);
  popup(`<div class="cu-smelt"><h2>Smelt</h2><div class="cu-qs">${['Purple', 'Orange'].map((n, q) => `<button aria-pressed="${q === cuSmeltQ}" onclick="cuSmeltQ=${q};cuSmeltPop()">${denPlain}${n} or below</button>`).join('')}</div>
    <p>Pieces no better than the one worn in their place: <b>${pick.length}</b></p><div class="cu-grid">${moreTiles(pick.map(p => cuTile(p)), 'smelt' + key) || '<small>Nothing to smelt</small>'}</div>
    <p>Smelt to get ${bagIcon('compDust')} <b>${fmt(WonderGear.bagCount(S, 'compDust'))} + ${fmt(dust)}</b> Spirit Dust</p><div class="den-item-buy"><button class="spirit-gold" onclick="cuSmeltGo(${cuSmeltQ})" ${pick.length ? '' : 'disabled'}>${denPlain}Smelt</button></div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
function cuSmeltGo(q) {
  const key = companionKey, pick = CompUp.state(S).bag.filter(p => { const w = CompUp.worn(S, key)[p.i]; return p.k === key && p.q <= q && w && CompUp.score(p) <= CompUp.score(w); });
  const r = CompUp.smelt(S, pick.map(p => p.u)); save(); toast(r.n + ' smelted · Spirit Dust +' + r.dust); document.querySelector('#modal')?.close?.(); cityCompanion();
}
// Synthesize window (user photos of the reference's Synthesize: companion list with "Red T1" entries on the left, the result in a rune
// circle, "At least 3 pieces", six places (three open), Add / Synthesize, the six slots below with how many pieces can go in).
let cuSy = null;
function cuSynthPop(k = companionKey) {
  const opts = CompUp.synthOptions(S);
  if (!cuSy || !opts.some(o => o.k === cuSy.k && o.t === cuSy.t && o.q === cuSy.q)) { const o = opts.find(o => o.k === k && o.n >= 3) || opts.find(o => o.k === k) || opts[0]; cuSy = o ? { k: o.k, t: o.t, q: o.q, slot: 0, picks: [], open: o.k } : { k, t: 1, q: 1, slot: 0, picks: [], open: k }; }
  const sy = cuSy, ins = CompUp.synthInputs(S, sy.k, sy.t, sy.q), Q = CompUp.quals, need = CompUp.synthNeed;
  sy.picks = sy.picks.filter(u => ins.some(p => p.u === u));
  const list = CompUp.keys.map(key => { const os = opts.filter(o => o.k === key), on = sy.open === key;
    return `<button class="cu-sy-k ${on ? 'on' : ''}" onclick="cuSy.open=cuSy.open==='${key}'?'':'${key}';cuSynthPop()">${denPlain}${esc(WonderGear.companionTypes[key].name)} Gear<i>${on ? '▴' : '▾'}</i>${os.some(o => o.n >= need) ? '<em class="cu-dot"></em>' : ''}</button>`
      + (on ? (os.map(o => `<button class="cu-sy-o ${o.k === sy.k && o.t === sy.t && o.q === sy.q ? 'on' : ''}" style="--qc:${Q[o.q + 1].col}" onclick="cuSy={k:'${o.k}',t:${o.t},q:${o.q},slot:cuSy.slot,picks:[],open:'${o.k}'};cuSynthPop()">${denPlain}${Q[o.q + 1].name} T${o.t}${o.n >= need ? '<em class="cu-dot"></em>' : ''}</button>`).join('') || '<small class="cu-sy-none">No spare pieces</small>') : ''); }).join('');
  const out = { k: sy.k, i: sy.slot, t: sy.t, q: sy.q + 1, e: 0 }, base = CompUp.pieceBase(out), pf = CompUp.perfect(out) || {};
  const picked = sy.picks.map(u => ins.find(p => p.u === u)).filter(Boolean);
  const place = j => j < picked.length ? `<button class="cu-sy-p" onclick="cuSy.picks.splice(${j},1);cuSynthPop()" aria-label="Remove">${denPlain}${cuTile(picked[j])}</button>` : j < need ? `<button class="cu-sy-p add" onclick="cuSyAdd()" aria-label="Add a piece">${denPlain}<b>+</b></button>` : '<span class="cu-sy-p lock">' + wico('lock') + '</span>';
  const slots = CompUp.pieces[sy.k].map((nm, i) => { const n = ins.filter(p => p.i === i).length;
    return `<button class="cu-sy-s ${i === sy.slot ? 'on' : ''}" onclick="cuSy.slot=${i};cuSynthPop()">${denPlain}${cuTile({ k: sy.k, i, t: sy.t, q: sy.q + 1, e: 0 })}<b class="${n ? '' : 'zero'}">${n}</b><small>${esc(nm)}</small></button>`; }).join('');
  const ok = picked.length >= need;
  popup(`<div class="cu-sy"><h2>Synthesize</h2><p class="cu-sy-hint">Choose the piece to craft</p>
   <div class="cu-sy-wrap"><div class="cu-sy-list">${list}</div>
    <div class="cu-sy-main"><div class="cu-sy-ring">${cuTile(out)}</div>
     <p class="cu-sy-name">${Q[out.q].name} T${out.t} ${esc(CompUp.pieces[sy.k][sy.slot])}</p>
     <p class="cu-sy-stat">${Object.entries(base).map(([k, n]) => `${CU_LABEL[k]} +${cuNum(n)}`).join(' · ')}${Object.keys(pf).length ? '<br>★ ' + Object.entries(pf).map(([k, n]) => `${CU_LABEL[k].replace(/ %$/, '')} +${n}%`).join(' · ') : ''}</p>
     <p class="cu-sy-need ${ok ? 'ok' : ''}">${ok ? '100% success' : 'At least ' + need + ' pieces'}</p>
     <div class="cu-sy-places">${Array.from({ length: CompUp.synthPlaces }, (_, j) => place(j)).join('')}</div>
     <p class="cu-sy-from">Any ${esc(WonderGear.companionTypes[sy.k].name)} gear: ${Q[sy.q].name} T${sy.t} · you have ${ins.length}</p>
     <div class="cu-sy-btns"><button class="cu-sy-add" onclick="cuSyAdd(true)">${denPlain}Add</button><button class="cu-sy-go" ${ok ? '' : 'disabled'} onclick="cuSyGo()">${denPlain}Synthesize</button></div></div></div>
   <div class="cu-sy-slots">${slots}</div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop', 'cu-sypop');
}
function cuSyAdd(all) {
  const sy = cuSy, ins = CompUp.synthInputs(S, sy.k, sy.t, sy.q).filter(p => !sy.picks.includes(p.u));
  if (!ins.length) return toast('No more ' + CompUp.quals[sy.q].name + ' T' + sy.t + ' pieces');
  for (const p of ins) { if (sy.picks.length >= CompUp.synthNeed) break; sy.picks.push(p.u); if (!all) break; }
  cuSynthPop();
}
function cuSyGo() {
  const sy = cuSy, p = CompUp.synthMake(S, sy.k, sy.t, sy.q, sy.slot, sy.picks); if (!p) return toast('Add ' + CompUp.synthNeed + ' pieces');
  sy.picks = []; save(); document.querySelector('#modal')?.close?.(); cityCompanion();
  resultShow({ win: true, title: 'Synthesized!', kicker: CompUp.quals[p.q].name + ' gear', stars: p.q + 1, body: `<div class="bag-gains">${cuTile(p)}</div><p>T${p.t} ${esc(CompUp.pieces[p.k][p.i])}</p>`, buttons: [['Confirm', 'gold', ''], ['Again', 'violet', 'cuSynthPop()']] });
}
function cuSynth(id) { const p = CompUp.synth(S, id); if (!p) return; save(); cityCompanion(); }

// ---- Gear window (user photos of the reference's "Elf Gear": Advance / Kindle / Enhance around the worn pieces)
let cuGearTab = 'Advance', cuGearU = 0;
function cuOpDue(key, t) { return CompUp.worn(S, key).some(p => p && !(t === 'Advance' ? CompUp.advanceWhy(S, p.u) : t === 'Kindle' ? CompUp.sublimeWhy(S, p.u) : CompUp.enhanceWhy(S, p.u))); }
function cuGearPop(tab = cuGearTab, u) {
  const key = companionKey, w = CompUp.worn(S, key), names = CompUp.pieces[key], kname = WonderGear.companionTypes[key].name;
  cuGearTab = tab; if (u !== undefined) cuGearU = u;
  if (!CompUp.find(S, cuGearU) || CompUp.find(S, cuGearU).p.k !== key) cuGearU = (w.find(p => p && (tab === 'Enhance' || p.q === 2)) || w.find(Boolean) || {}).u || 0;
  const f = CompUp.find(S, cuGearU), p = f && f.p;
  const ring = i => { const x = w[i]; return `<button class="cu-rslot r${i}${x && x.u === cuGearU ? ' on' : ''}" onclick="${x ? `cuGearPop('${tab}',${x.u})` : `toast('No ${esc(names[i])} worn')`}">${denPlain}${x ? cuTile(x) : `<span class="cu-tile empty">${cuGearArt(key, i)}</span>`}</button>`; };
  let body = '';
  if (!p) body = `<p class="cu-off cu-center">Wear ${esc(kname)} gear first (Equip, Fast Equip).</p>`;
  else if (tab === 'Advance') {
    const why = CompUp.advanceWhy(S, p.u), nx = { ...p, t: p.t + 1 }, now = CompUp.pieceStats(p), nxt = CompUp.pieceStats(nx), pf = CompUp.perfect(p) || {}, pf2 = CompUp.perfect(nx) || {};
    body = `<div class="cu-band">T${p.t} <b>➜</b> T${p.t + 1}</div><div class="cu-two">${cuRows({ ...now, ...pf }, { ...nxt, ...pf2 })}</div>
      <div class="cu-cost">${cuCostTile('compGearStone', p.t + 1)}</div><p class="cu-why2 ${why ? 'cu-red' : ''}">${why || 'Advance keeps enhancement and sublime'}</p>
      <div class="cu-gbtns"><button class="spirit-gold" onclick="cuAdvance()" ${why ? 'disabled' : ''}>${denPlain}Tier Up</button></div>`;
  } else if (tab === 'Kindle') {
    const why = CompUp.sublimeWhy(S, p.u), lv = p.s || 0, now = CompUp.subStats(p, lv), nx = lv < CompUp.subMax ? CompUp.subStats(p, lv + 1) : null;
    const rows = Object.keys(CompUp.offense[p.i] ? CompUp.subOff : CompUp.subDef).map(k => `<div><b>${CU_LABEL[k]}</b><span>${now[k] || 0}%</span><em>${nx ? '↑ ' + +((nx[k] - (now[k] || 0)).toFixed(2)) + '%' : ''}</em></div>`).join('')
      + `<div><b>${esc(kname)} Gear</b><span>${Math.round(CompUp.subPct * lv * 100)}%</span><em>${nx ? '↑ ' + Math.round(CompUp.subPct * 100) + '%' : ''}</em></div>`;
    body = `<div class="cu-band">Kindle <b>${lv}</b> / ${CompUp.subMax}</div><div class="cu-two">${rows}</div>
      <div class="cu-cost">${lv < CompUp.subMax ? cuCostTile('compFire', lv + 1) : ''}</div><p class="cu-why2 ${why ? 'cu-red' : ''}">${why || 'Spirit Firestones come back when the piece is smelted'}</p>
      <div class="cu-gbtns"><button class="spirit-gold" onclick="cuSublime()" ${why ? 'disabled' : ''}>${denPlain}Spiritualize</button></div>`;
  } else {
    const why = CompUp.enhanceWhy(S, p.u), now = CompUp.pieceStats(p), nx = p.e < CompUp.quals[p.q].cap ? CompUp.pieceStats({ ...p, e: p.e + 1 }) : null;
    body = `<div class="cu-band">T${p.t} · ${esc(names[p.i])} <b>Lv.${p.e}</b> / ${CompUp.quals[p.q].cap}</div><h4 class="cu-h">Gear Stats</h4><div class="cu-two">${cuRows(now, nx)}</div>
      <div class="cu-cost">${nx ? cuCostTile('compDust', CompUp.enhCost(p.e)) : ''}</div><p class="cu-why2 ${why && why !== 'Max enhance' ? 'cu-red' : ''}">${why || 'Smelt spare gear for Spirit Dust'}</p>
      <div class="cu-gbtns"><button onclick="document.querySelector('#modal')?.close?.();cuSmeltPop()">${denPlain}Smelt</button><button class="spirit-gold" onclick="cuGearEnh(1)" ${why ? 'disabled' : ''}>${denPlain}Enhance</button><button onclick="cuGearEnh(1e6)" ${why ? 'disabled' : ''}>${denPlain}Auto</button></div>`;
  }
  popup(`<div class="cu-gw"><h2>${esc(kname)} Gear</h2><div class="cu-ring">${[0, 1, 2, 3, 4, 5].map(ring).join('')}<span class="cu-core">${p ? cuTile(p) : ''}</span></div>${body}
    <button class="cu-q" onclick="toast('${tab === 'Advance' ? '1. Red gear tiers up with Gear Ascension Gems (the new tier in gems), up to your gear tier. 2. Smelting or dismantling a tiered piece gives every gem back.' : tab === 'Kindle' ? '1. Spirit Firestones raise the premium stats of Red gear. 2. The more Kindle levels, the greater the bonus (+10% gear and two percent stats a level, up to 5).' : '1. Enhancing uses Spirit Dust, success 100%. 2. When you change gear, the enhance level moves to the new piece without loss. Smelt spare gear for dust.'}')">${denPlain}?</button>
    <div class="cu-gtabs">${['Advance', 'Kindle', 'Enhance'].map(t => `<button aria-pressed="${t === tab}" onclick="cuGearPop('${t}')">${denPlain}${t}${cuOpDue(key, t) ? '<i class="cu-dot"></i>' : ''}</button>`).join('')}<button class="cu-offer-btn" onclick="cuOffers()">${denPlain}<i class="cu-offer-ico" style="--cp:url('${artPath('compup-priv')}')"></i><span>Offers</span>${CompUp.offersDue(S) ? '<i class="cu-dot"></i>' : ''}</button></div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop', 'cu-gpop');
}
function cuCostTile(id, need) { const have = WonderGear.bagCount(S, id); return `<button class="cu-ctile" onclick="bagOpen('i:${id}')">${denPlain}${bagIcon(id)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${fmt(need)}</b></button>`; }
function cuAdvance() { if (CompUp.advance(S, cuGearU)) { save(); toast('Tier up · T' + CompUp.find(S, cuGearU).p.t); cityCompanion(); } cuGearPop('Advance'); }
function cuSublime() { if (CompUp.sublime(S, cuGearU)) { save(); toast('Kindle ' + CompUp.find(S, cuGearU).p.s); cityCompanion(); } cuGearPop('Kindle'); }
function cuGearEnh(n) { const k = CompUp.enhance(S, cuGearU, n); if (k) { save(); toast('+' + k + ' · Lv.' + CompUp.find(S, cuGearU).p.e); cityCompanion(); } cuGearPop('Enhance'); }

// ---- Offers: Companion Privilege (7 daily claims + Orange gear guaranteed) and Companion Gear Packs (lifetime 1 each)
let cuOfferTab = 'priv', cuDisOff = new Set();
const cuEur = n => '€' + n.toFixed(2);
const cuDebug = () => typeof wowTestPay === 'function' && wowTestPay();
function cuGive(o) { return Object.entries(o).map(([id, n]) => `<span class="cu-otile">${bagIcon(id)}<b>${fmt(n)}</b></span>`).join(''); }
function cuOffers(tab = cuOfferTab) {
  cuOfferTab = tab; const C = CompUp, now = Date.now(), key = companionKey || 'elf';
  let body;
  if (tab === 'priv') {
    const on = C.privOn(S), d = C.privDay(S, now), why = C.privWhy(S, now), pc = S.compup?.pc || [];
    const days = C.priv.daily.map((g, i) => `<div class="cu-oday${i === d ? ' now' : ''}${pc.includes(i) ? ' got' : ''}"><small>Day ${i + 1}</small><div>${cuGive(g)}</div>${pc.includes(i) ? '<em>✓</em>' : ''}</div>`).join('');
    body = `<h2 class="cu-otitle">Companion Privilege <span class="cu-operm">Permanent</span></h2><div class="cu-oban" style="background-image:url('${artPath('compup-priv')}')"></div>
      <div class="cu-operk"><b>Privilege 1</b><span>Companion Material Dungeons always drop <b class="q1">Orange</b> or better companion gear</span></div>
      <div class="cu-operk"><b>Privilege 2</b><span>Daily claim for ${C.priv.days} days in a row from the day of purchase (a missed day is gone)</span></div>
      <div class="cu-otitlerow" onclick="document.querySelector('#modal').close();openTitles('cityCompanion')">${titlePlate(Titles.byId('wildcrown'), 'cu-omark')}<span><b>Privilege 3 · Title Wildcrown Sovereign</b>${cuRows(Titles.byId('wildcrown').stats)}</span></div>
      <div class="cu-odays">${days}</div>
      ${on ? `<p class="cu-oown">Activated${d < 0 ? ' · all daily claims are over' : ''}</p><div class="cu-obuy"><button class="spirit-gold" onclick="cuPrivClaim()" ${why ? 'disabled' : ''}>${denPlain}${why || 'Claim today'}</button></div>`
        : `<div class="cu-obuy"><button class="spirit-gold" onclick="cuPrivPay()">${denPlain}${cuEur(C.priv.eur)}</button></div><p class="cu-osmall">Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>`}`;
  } else {
    const rows = C.packs.map(p => {
      const left = C.packLeft(S, p.id), why = C.packWhy(S, p.id), tiles = p.red ? Array.from({ length: p.red }, (_, k) => cuTile({ k: key, i: (k * 3) % 6, t: Math.max(1, WonderGear.unlockedTier(S)), q: 2, e: 0 })).join('') : cuGive(p.give);
      const price = p.eur ? cuEur(p.eur) : `<img class="cu-pz" src="${artPath('ui-prism')}" alt="">${fmt(p.prisms)}`, was = p.eur ? cuEur(p.was) : fmt(p.was);
      return `<div class="cu-opack${left <= 0 ? ' sold' : ''}"><div class="cu-ohead"><span>${esc(p.name)}</span><i>-50%</i></div>
        <div class="cu-obody"><div class="cu-otiles">${tiles}</div><div class="cu-oprice"><s>${was}</s><button class="spirit-gold" onclick="cuPackBuy('${p.id}')" ${left <= 0 ? 'disabled' : ''}>${denPlain}${left <= 0 ? 'Sold out' : price}</button><small>Lifetime limit: ${1 - left}/1</small></div></div>
        ${p.red ? `<p class="cu-osmall">${p.red} Red ${esc(WonderGear.companionTypes[key].name)} gear piece${p.red > 1 ? 's' : ''} at your gear tier (T${Math.max(1, WonderGear.unlockedTier(S))})</p>` : ''}${!left || !why || p.eur ? '' : `<p class="cu-red">${why}</p>`}</div>`;
    }).join('');
    body = `<h2 class="cu-otitle">Companion Gear Packs</h2><div class="cu-oban packs" style="background-image:url('${artPath('compup-packs')}')"></div><div class="cu-opacks">${rows}</div>`;
  }
  popup(`<div class="cu-offers">${body}<div class="cu-otabs"><button aria-pressed="${tab === 'priv'}" onclick="cuOffers('priv')">${denPlain}Companion Privilege${C.offersDue(S) ? '<i class="cu-dot"></i>' : ''}</button><button aria-pressed="${tab === 'packs'}" onclick="cuOffers('packs')">${denPlain}Gear Packs</button></div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-opop');
}
function cuPaid(eur) { const n = Date.now(); globalThis.Topup?.festRecord?.(S, eur, n, 0); globalThis.Patron?.addEur?.(S, eur); globalThis.Grace?.thank?.(S, eur); }
function cuPrivPay() {
  if (!cuDebug()) { toast('Payment is not connected yet'); return; }
  if (CompUp.privGrant(S)) { cuPaid(CompUp.priv.eur); if (typeof titleGrant === 'function') titleGrant('wildcrown'); save(); toast('Companion Privilege activated'); cityCompanion(); } cuOffers('priv');
}
function cuPrivClaim() {
  const g = CompUp.privClaim(S); if (!g) return; document.querySelector('#modal')?.close?.(); save(); cityCompanion();
  resultShow({ win: true, title: 'Daily claim', kicker: 'Companion Privilege · Day ' + ((S.compup.pc || []).slice(-1)[0] + 1), body: `<div class="bag-gains">${cuGive(g)}</div>`, buttons: [['Confirm', 'gold', '']] });
}
function cuPackBuy(id) {
  const p = CompUp.pack(id), key = companionKey || 'elf'; let r;
  if (p.eur) { if (!cuDebug()) { toast('Payment is not connected yet'); return; } r = CompUp.packGrant(S, id, key); if (r) cuPaid(p.eur); }
  else { const why = CompUp.packWhy(S, id); if (why) { toast(why); return; } r = CompUp.buyPack(S, id, key); }
  if (!r) return; save(); document.querySelector('#modal')?.close?.(); cityCompanion();
  resultShow({ win: true, title: 'Pack opened!', kicker: p.name, body: `<div class="bag-gains">${r.gear.map(g => cuTile(g)).join('')}${cuGive(r.items)}</div>`, buttons: [['Confirm', 'gold', '']] });
}
// Dismantle: Red spare pieces; every material spent on them comes back
function cuDisPop() {
  const key = companionKey, list = CompUp.dismantleList(S, key), pick = list.filter(p => !cuDisOff.has(p.u));
  let dust = 0, gems = 0, fire = 0; for (const p of pick) { dust += CompUp.smeltValue(p); gems += CompUp.gearStoneBack + (p.a || 0); fire += (p.s || 0) * ((p.s || 0) + 1) / 2; }
  popup(`<div class="cu-smelt"><h2>Dismantle</h2><p>Red pieces in the bag. Everything spent on them comes back: Gear Ascension Gems, Spirit Firestones and the Spirit Dust of their enhancement. Tap a piece to keep it.</p>
    <div class="cu-grid">${list.map(p => `<button class="cu-cell${cuDisOff.has(p.u) ? ' off' : ''}" onclick="cuDisToggle(${p.u})">${denPlain}${cuTile(p, cuDisOff.has(p.u) ? '' : '<i class="cu-tick">✓</i>')}</button>`).join('') || '<small>No Red pieces in the bag</small>'}</div>
    <div class="cu-dret">${cuGive(Object.fromEntries([['compDust', dust], ['compGearStone', gems], ['compFire', fire]].filter(x => x[1])))}</div>
    <div class="den-item-buy"><button class="spirit-gold" onclick="cuDisGo()" ${pick.length ? '' : 'disabled'}>${denPlain}Dismantle ${pick.length || ''}</button></div></div>`);
  document.querySelector('#modal')?.classList.add('bw-pop', 'cu-pop');
}
function cuDisToggle(u) { cuDisOff.has(u) ? cuDisOff.delete(u) : cuDisOff.add(u); cuDisPop(); }
function cuDisGo() {
  const pick = CompUp.dismantleList(S, companionKey).filter(p => !cuDisOff.has(p.u)); if (!pick.length) return;
  const r = CompUp.smelt(S, pick.map(p => p.u)); save(); cuDisOff.clear(); document.querySelector('#modal')?.close?.(); cityCompanion();
  resultShow({ win: true, title: 'Dismantled', kicker: r.n + ' Red piece' + (r.n > 1 ? 's' : ''), body: `<div class="bag-gains">${cuGive(Object.fromEntries([['compDust', r.dust], ['compGearStone', r.gems], ['compFire', r.fire]].filter(x => x[1])))}</div>`, buttons: [['Confirm', 'gold', '']] });
}

// ---- Skills (Upgrade page)
function cuSkillArt(key, i) { return `<i class="cu-sk" style="--sk:url('${artPath('compup-skills')}');background-position:${i * 25}% ${CompUp.keys.indexOf(key) * 20}%"></i>`; }
function cuFx(o) { return Object.entries(o).map(([k, n]) => `${(CU_LABEL[k] || k).replace(/ %$/, '')} +${n}${/Percent|damageReduction/.test(k) ? '%' : ''}`).join(', ') || '—'; }
function cuHide(key, on) { const c = CompUp.comp(S, key); CompUp.put(S, key, { ...c, hidden: !!on }); save(); cityCompanion(); }
// COMPANIONS IN THE ONE FORMAT (2027-01-02, her photo of the Elf page: things ran over the frame, round skills, half the page empty): the same page as the spirit rooms (kit.js, grm*): the companion big in the middle,
// five skills at the left, its three feeds, dungeon and Sky Cup day at the right, one low frame: Upgrade | Tier-up | Looks | Equip, now and the gain, one button. CSS .gml-frg.grm.cmp.
const cmpName = key => WonderGear.companionTypes[key].name;
const cmpO = key => ({ stat: k => k === 'pct' ? 'Bonus' : (CU_LABEL[k] || k).replace(/ %$/, ''), val: (k, n) => k === 'pct' || /Percent|damageReduction|damageBonus|accuracy|dodge/.test(k) ? +n.toFixed(2) + '%' : n >= 1e6 ? fgShort(Math.round(n)) : cuNum(n >= 100 ? Math.round(n) : n) });
function cmpBig(key, id, alone) {
  const look = registeredLook(), bow = S.atelier?.weapon || ((S.reinaFashion?.equipped & 4) ? 12 : 13), img = src => `<img class="grm-big" src="${src}" alt="">`;
  // while it is raised the thing stands there alone (a cloak behind her was only seen as a rim); only in Looks she wears it
  if (alone) return key === 'mount' ? cuMountArt(id, 'cmp-mart') : img(key === 'back' ? artPath('comp-big-back-' + id) : companionIcon(key, id));
  if (key === 'elf') return img(companionIcon(key, id));
  if (key === 'mount') return img(mountedLookPath(id));
  if (key === 'footprint') return `<span class="cmp-foot"><img src="${registeredLookPath(look.dress, look.hair, bow, '', '')}" alt="">${stepTrack(id, 'room-steps')}</span>`;
  return img(registeredLookPath(look.dress, look.hair, bow, '', wardrobeExtrasTag({ [key]: id })));
}
// three feeds at the left; the dungeon, the Sky Cup day (and the special skills of a back accessory) at the right; the skills are tiny balls under the thing
function cmpRail(key, pick) {
  const C = CompUp, lv = C.comp(S, key).level, R = WonderGear, back = key === 'back', d = typeof MatDun !== 'undefined' && MatDun.list.find(x => x.comp === key);
  const feeds = back ? C.back.ess.map(([id]) => grmTile(bagIcon(id), fgShort(R.bagCount(S, id)), `bagOpen('i:${id}')`, R.bagItemById[id].name, { hue: bagHue(R.bagItemById[id].rarity), cls: R.bagCount(S, id) ? '' : 'none' }))
    : C.charmsOf(key).map((ch, i) => { const n = R.bagCount(S, ch.id), why = C.charmWhy(S, key, i); return grmTile(bagIcon(ch.id), fgShort(n), why ? `cuCharmCard('${key}',${i})` : `cuCharmUse('${key}',${i},${Math.min(n, C.limit(S, key, i) - C.used(S, key, i))})`, ch.name, { mk: !why, hue: bagHue(R.bagItemById[ch.id].rarity), cls: n ? '' : 'none' }); });
  const balls = back ? C.backTierSk(pick).map((k, i) => grmBall(cuSkillArt('back', k.art), companionOwns('back', pick.id) && C.backTierSkOn(S, pick, i), `cuBackTierCard('${pick.id}',${i})`, k.name)) : C.skills[key].map((sk, i) => grmBall(cuSkillArt(key, i), C.skillLv(lv, i, key), `cuSkillCard('${key}',${i})`, sk[0]));
  return { left: feeds.length, balls, rail: [...feeds, ...grmDun(d && d.id), ...grmCup(back ? 'matBack' : R.companionMat[key]), ...(back ? [grmTile(cuBsArt(C.backSkills(pick)[0]), '', 'cuBackSkills()', 'Special Skills', { cls: 'grm-k', hue: '#b0553f', mk: C.backSkillDue(S) })] : [])] };
}
const CMP_ORDER = ['tail', 'cloak', 'elf', 'footprint', 'mount', 'back'];   // our own order, not that of another game
const cmpTabDue = (key, m) => { const C = CompUp; return m === 'Upgrade' ? C.due(S, key) && (!C.upgradeWhy(S, key) && rushHave(S, WonderGear.companionMat[key]) > 0 || C.charmsOf(key).some((_, i) => !C.charmWhy(S, key, i))) : m === 'Tier-up' ? key === 'back' ? C.backDue(S) || C.backSkillDue(S) : !C.tierWhy(S, key) : m === 'Equip' ? C.gearDue(S, key) : C.lookDue(S, key); };
const cmpTabs = key => `<div class="gml-tabs">${companionModes(key).map(m => `<button class="${m === companionMode ? 'on' : ''}" aria-pressed="${m === companionMode}"${m !== companionMode && cmpTabDue(key, m) ? ' data-mk="1"' : ''} onclick="companionTab('${key}','${m}')">${denPlain}${m}</button>`).join('')}</div>`;

const cmpStrip = tiles => `<div class="frg-bag grm-ls">${tiles.map(l => `<button class="twg-t frg-t ${l.on ? 'on' : ''}${l.got ? '' : ' none'}" style="--rarity:${l.hue}" aria-label="${esc(l.name)}" aria-pressed="${!!l.on}"${l.mk ? ' data-mk="1"' : ''} onclick="${l.act}">${denPlain}<img src="${l.pic}" alt="">${l.em ? `<em>${l.em}</em>` : ''}${l.used ? '<i class="grm-on"></i>' : ''}</button>`).join('')}</div>`;
const cmpSlot = st => ({ ...st.stats, pct: st.pct });
function cmpUpgrade(key) {
  const C = CompUp, c = C.comp(S, key), o = cmpO(key), now = cmpSlot(C.slot(S, key)), mat = WonderGear.companionMat[key], name = cmpName(key);
  if (c.level >= C.lvMax) return [`<h2 class="frg-h">${name} <b>Lv.${c.level}</b></h2>`, grmRows(o, now), '<p class="frg-why"><span>The highest level there is.</span></p>'];
  const x = C.state(S).x[key] || 0, need = C.need(c.level), have = WonderGear.bagCount(S, mat), n = Math.ceil((need - x) / C.essPts), price = 100 * c.level, gold = !have && c.level < C.goldUnder && S.gold >= price, why = C.upgradeWhy(S, key);
  const next = cmpSlot(cuPreview(key, t => { t.companions = { ...(t.companions || {}), [key]: { ...C.comp(t, key), level: c.level + 1 } }; }));
  return [`<h2 class="frg-h">${fgStep(name, 'Lv.' + c.level, 'Lv.' + (c.level + 1))}</h2>`, grmRows(o, now, next), grmPts(x, need, grmKeep(mat)),
    grmGo(gold ? `<span class="frg-c" role="button" onclick="goldInfo()">${fgCost(uiIcon('gold'), S.gold, price)}</span>` : grmCost(mat, have, n), why ? grmBtn('Get more', `bagOpen('i:${mat}')`) : grmBtn('Upgrade', 'cuUpgrade()', !S.rkeep?.[mat]))];
}
function cmpTier(key) {
  const C = CompUp, c = C.comp(S, key), o = cmpO(key), now = cmpSlot(C.slot(S, key)), name = cmpName(key), forms = C.formsOf(key), at = forms.length ? cuForm[key] ?? C.formAt(key, c.tier) : -1, out = [];
  if (at >= 0) out.push(cmpStrip(forms.map(([t, id], i) => { const f = cuFormInfo(key, id), got = c.tier >= t; return { on: i === at, got, hue: { e: '#a45cf0', o: '#f0a23e', r: '#ef5a5a' }[C.formRar(t)], name: f.name, pic: f.icon, em: (got ? '' : wico('lock')) + 'T' + t, used: f.used, act: `cuForm['${key}']=${i};cityCompanion()` }; })));
  const side = at < 0 || c.tier < forms[at][0] ? '' : cuFormInfo(key, forms[at][1]).used ? '<span class="grm-w">In use</span>' : `<button class="gml-2" onclick="cuTransform('${key}','${forms[at][1]}')">${denPlain}<span>Use</span></button>`;
  const form = at < 0 ? '' : `<small class="cmp-f">${esc(cuFormInfo(key, forms[at][1]).name)}</small>`;
  if (c.tier >= C.tierMax) return [...out, `<h2 class="frg-h">${name} <b>T${c.tier}</b>${form}</h2>`, grmRows(o, now), grmGo('', '<i></i>', side)];
  const x = C.state(S).tp[key] || 0, need = C.tierNeed(c.tier), have = WonderGear.bagCount(S, 'compStone'), at2 = C.tierLv(c.tier), low = c.level < at2, why = C.tierWhy(S, key);
  const next = cmpSlot(cuPreview(key, t => { t.companions = { ...(t.companions || {}), [key]: { ...C.comp(t, key), tier: c.tier + 1 } }; }));
  return [...out, `<h2 class="frg-h">${fgStep(name, 'T' + c.tier, 'T' + (c.tier + 1))}${form}</h2>`, grmRows(o, now, next), low ? `<p class="frg-why"><span>Opens at ${name} Lv.${at2}, now Lv.${c.level}</span></p>` : grmPts(x, need),
    grmGo(grmCost('compStone', have, Math.ceil((need - x) / C.stonePts)), low ? grmBtn('To Upgrade', `companionTab('${key}','Upgrade')`) : why ? grmBtn('Get more', "bagOpen('i:compStone')") : grmBtn('Tier up', 'cuTier()', 1), side)];
}
const cmpHue = (key, x) => GRM_RAR[cuRarOf(key, x)] || '#a45cf0';
const cmpStars = (key, x) => x.rite ? Rites.skinOf?.(x.id) ? Rites.skinTier(S, x.id) : 0 : companionOwns(key, x.id) ? CompUp.stars(S, key, x.id) : 0;
// every look in one row; the chosen one stands big above
function cmpLooks(key, pick, tier) {
  const worn = companionWorn(key);
  const at = x => (companionOwns(key, x.id) ? 0 : 10) + Object.keys(GRM_RAR).indexOf(cuRarOf(key, x)) + (x.rite || x.ed || x.season ? 5 : 0);   // her own first, then what gold buys, then the rare ones
  return cmpStrip([...companionChoices(key)].sort((a, b) => at(a) - at(b)).map(x => { const st = cmpStars(key, x), own = companionOwns(key, x.id); return { on: x.id === pick.id, got: own, hue: cmpHue(key, x), name: x.name, pic: companionIcon(key, x.id), em: tier ? own ? 'T' + CompUp.backTier(S, x.id) : '' : st ? pipBadge(st) : '', used: worn === x.id, mk: tier ? own && !CompUp.backWhy(S, x) && rushHave(S, 'matBack') > 0 : x.mr && x.item && WonderGear.bagCount(S, x.item) > 0 && st < CompUp.starMax, act: `pickCompanion('${x.id}')` }; }));
}
function cmpUse(key, pick) {
  if (!companionOwns(key, pick.id)) return '';
  if (companionWorn(key) !== pick.id) return `<button class="gml-2" onclick="companionAction('use')">${denPlain}<span>${key === 'mount' ? 'Ride' : 'Use'}</span></button>`;
  if (key === 'mount') return `<button class="gml-2" onclick="companionAction('remove')">${denPlain}<span>Dismount</span></button>`;
  const off = !!CompUp.comp(S, key).hidden; return `<button class="gml-2" onclick="cuHide('${key}',${!off})">${denPlain}<span>${off ? 'Show' : 'Hide'}</span></button>`;
}
function cmpLook(key, pick) {
  const C = CompUp, o = cmpO(key), own = companionOwns(key, pick.id), rar = cuRarOf(key, pick), st = cmpStars(key, pick), side = cmpUse(key, pick), sk = pick.rite && Rites.skinOf?.(pick.id), max = sk ? Rites.skinTiers : C.starMax;
  const head = `<h2 class="frg-h"><i class="grm-r" style="--rarity:${cmpHue(key, pick)}">${rar}</i>${st && !pick.ed ? fgStep(esc(pick.name), pipBadge(st), st < max ? pipBadge(st + 1) : '') : esc(pick.name)}</h2>`, gain = next => !next ? 0 : pick.rite ? 0 : grmPower(t => { if (!own) { if (key === 'mount') t.mountsOwned = [...(t.mountsOwned || []), pick.id]; else t.companionSkins = [...(t.companionSkins || []), key + ':' + pick.id]; } else { const v = C.state(t); v.st = { ...(v.st || {}), [key + ':' + pick.id]: st }; } }), page = (now, next, go) => [cmpLooks(key, pick), head, grmRows(o, now, next, gain(next)), go];
  if (pick.rite) {
    const base = sk ? { ...Rites.skinStatsOf(sk), ...(Rites.skinPct?.[sk.kind + '-' + sk.rar] ? { pct: Rites.skinPct[sk.kind + '-' + sk.rar] } : {}) } : {}, by = m => Object.fromEntries(Object.entries(base).map(([k, n]) => [k, n * m]));
    return page(st ? by(Rites.starMul(st)) : null, st < max ? by(Rites.starMul(st + 1)) : null, grmGo('', grmBtn('Star Rites', "go('rites')"), side));
  }
  const now = own ? C.morphStats(rar, st, key) : null, next = st < max ? C.morphStats(rar, st + 1, key) : null;
  if (pick.mr) { const have = WonderGear.bagCount(S, pick.item); return page(now, next, st >= max ? grmGo('', '<i></i>', side) : grmGo(grmCost(pick.item, have, 1), have ? grmBtn(own ? 'Light up' : 'Activate', 'cuSkinItem()', 1) : grmBtn('Get more', `bagOpen('i:${pick.item}')`), side)); }
  const pay = n => `<span class="frg-c" role="button" onclick="goldInfo()">${fgCost(uiIcon('gold'), S.gold, n)}</span>`;
  if (!own && pick.ed) return page(now, next, grmGo('', grmBtn('Limited Editions', "editionsOpen('cityCompanion')")));
  if (!own && pick.season) return page(now, next, grmGo('', grmBtn('Holiday Shop', "seasonOpen('cityCompanion')")));
  if (!own) return page(now, next, grmGo(pay(pick.cost), S.gold >= pick.cost ? grmBtn('Buy', "companionAction('use')") : grmBtn('Get more', 'goldInfo()')));
  const g = C.ascendGold(pick, st); return page(now, next, st >= max ? grmGo('', '<i></i>', side) : grmGo(pay(g), S.gold >= g ? grmBtn('Light up', 'cuAscend()') : grmBtn('Get more', 'goldInfo()'), side));
}
function cmpBack(pick) {
  const C = CompUp, o = cmpO('back'), own = companionOwns('back', pick.id), rar = C.rarOf(pick), t = C.backTier(S, pick.id), strip = cmpLooks('back', pick, 1), ess = C.back.ess[0];
  if (!own) return [strip, `<h2 class="frg-h"><i class="grm-r" style="--rarity:${cmpHue('back', pick)}">${rar}</i>${esc(pick.name)}</h2>`, grmRows(o, null, C.backTierStats(pick, 1)), grmGo('', grmBtn('To Looks', "companionTab('back','Looks')"))];
  const now = C.backTierStats(pick, t), pts = C.backPts(S, pick.id), need = C.backNeed(rar, t), why = C.backWhy(S, pick), max = t >= C.back.max;
  return [strip, `<h2 class="frg-h">${fgStep(esc(pick.name), 'T' + t, max ? '' : 'T' + (t + 1))}</h2>`, grmRows(o, now, max ? null : C.backTierStats(pick, t + 1)), max ? '' : grmPts(pts, need, grmKeep('matBack')),
    max ? grmGo('', '<i></i>') : grmGo(grmCost(ess[0], Math.floor(C.backEssPts(S) / ess[1]), Math.ceil((need - pts) / ess[1])), why ? grmBtn('Get more', `bagOpen('i:${ess[0]}')`) : grmBtn('Tier up', 'cuBackUp()', !S.rkeep?.matBack))];
}
function cmpEquipRail(key) {
  const w = CompUp.worn(S, key), bag = CompUp.state(S).bag;
  return CompUp.pieces[key].map((n, i) => { const p = w[i], up = bag.some(x => x.k === key && x.i === i && (!p || CompUp.score(x) > CompUp.score(p))); return grmTile(cuGearArt(key, i), p ? p.e ? '+' + p.e : '' : '', p ? `cuPiece(${p.u})` : up ? 'cuFast()' : `cmpNoGear('${key}',${i})`, n, { n: p ? 'T' + p.t : '', hue: p ? CompUp.quals[p.q].col : '#a9b3c4', cls: p ? 'cmp-g' : 'cmp-g none', mk: up }); });
}
function cmpNoGear(key, i) { const d = MatDun.list.find(x => x.comp === key); popup(`<h2>${esc(CompUp.pieces[key][i])}</h2><p>It drops in the ${esc(d.name)}, one piece a run.</p><div class="den-actions"><button class="den-gold" onclick="document.querySelector('#modal').close();skinDunGo('${d.id}')">${denPlain}Go</button></div>`); }
function cmpEquip(key) {
  const C = CompUp, w = C.worn(S, key), bag = C.state(S).bag.filter(p => p.k === key).sort((a, b) => C.score(b) - C.score(a)), red = w.some(p => p && p.q === 2), set = C.setCount(S, key), best = C.spareBetter(S, key), d = MatDun.list.find(x => x.comp === key);
  const op = (pic, t, act, mk) => `<button onclick="${act}"${mk ? ' data-mk="1"' : ''}>${denPlain}${pic}<span>${t}</span></button>`, cells = bag.map(p => `<button class="twg-t frg-t cmp-g" style="--rarity:${C.quals[p.q].col}" aria-label="${esc(C.pieces[key][p.i])}" onclick="cuPiece(${p.u})">${denPlain}${cuGearArt(key, p.i)}<b>T${p.t}</b>${!w[p.i] || C.score(p) > C.score(w[p.i]) ? '<em class="ok">▲</em>' : p.e ? `<em>+${p.e}</em>` : ''}</button>`);
  return [`<h2 class="frg-h">${cmpName(key)} gear${set ? ` <small class="cmp-f">${C.setName} ${set}/4</small>` : ''}</h2>`, bag.length ? `<div class="frg-bag cmp-bag">${moreTiles(cells, 'cu' + key)}</div>` : '<p class="frg-why"><span>No spare pieces. Each dungeon run drops one.</span></p>',
    `<div class="cmp-ops">${w.some(Boolean) ? op(bagIcon('compDust'), 'Enhance', "cuGearPop('Enhance')", cuOpDue(key, 'Enhance')) : ''}${red ? op(bagIcon('compGearStone'), 'Advance', "cuGearPop('Advance')", cuOpDue(key, 'Advance')) + op(bagIcon('compFire'), 'Kindle', "cuGearPop('Kindle')", cuOpDue(key, 'Kindle')) : ''}${bag.length ? op(wico('renew'), 'Smelt', 'cuSmeltPop()') : ''}${bag.some(p => p.q === 2) ? op(wico('hammer'), 'Dismantle', 'cuDisPop()') : ''}${op(wico('gift'), 'Offers', 'cuOffers()', C.offersDue(S))}</div>`,
    grmGo('', best ? grmBtn('Equip best', 'cuFast()', 1) : grmBtn(d ? 'Dungeon' : 'Close', d ? `skinDunGo('${d.id}')` : "go('home')"))];
}
function cityCompanion() {
  const key = companionKey, mode = companionMode, R = WonderGear, pick = companionPicked(key), keep = document.querySelector('#main .grm-ls')?.scrollLeft || 0, same = document.querySelector('#main .cmp')?.dataset?.k === key + mode;
  const forms = mode === 'Tier-up' && key !== 'back' ? CompUp.formsOf(key) : [], own = companionChoices(key).find(x => x.id === (key === 'mount' ? chosenMount().id : R.companionSkin(S, key)?.id)) || pick;
  const shown = forms.length ? forms[cuForm[key] ?? CompUp.formAt(key, CompUp.comp(S, key).tier)][1] : mode === 'Looks' || key === 'back' && mode !== 'Equip' ? pick.id : own.id;
  const body = mode === 'Equip' ? cmpEquip(key) : mode === 'Looks' ? cmpLook(key, pick) : key === 'back' ? cmpBack(pick) : mode === 'Tier-up' ? cmpTier(key) : cmpUpgrade(key);
  const r = mode === 'Equip' ? null : cmpRail(key, pick);
  fgRoom({ id: 'grm cmp cmp-' + mode.toLowerCase(), title: cmpName(key).replace(' Accessory', ''), bg: 'room-forge', back: "go('home')", ...(mode === 'Equip' ? { rail: cmpEquipRail(key) } : { rail: r.rail, left: r.left }), mid: `<div class="grm-m${mode === 'Upgrade' || mode === 'Tier-up' ? ' up' : ''}">${cmpBig(key, shown, mode === 'Upgrade' || mode === 'Tier-up' || key === 'back' && mode !== 'Equip')}</div>${r && mode !== 'Looks' ? grmBalls(r.balls) : ''}`, frame: [cmpTabs(key), ...body],
    bar: CMP_ORDER.map(k => [k, R.companionTypes[k]]).map(([k, x]) => `<button class="${k === key ? 'on' : ''}"${k !== key && CompUp.due(S, k) ? ' data-mk="1"' : ''} onclick="companionTab('${k}',companionMode)">${denPlain}<img src="${companionIcon(k, k === 'mount' ? chosenMount().id : R.companionSkin(S, k).id)}" alt=""><span>${x.name}</span></button>`).join('') });
  const sec = document.querySelector('#main .cmp'), ls = document.querySelector('#main .grm-ls'), on = ls?.querySelector?.('.on'); if (sec?.dataset) sec.dataset.k = key + mode;
  if (ls) { ls.scrollLeft = same ? keep : 0; if (on && (on.offsetLeft < ls.scrollLeft || on.offsetLeft + on.offsetWidth > ls.scrollLeft + ls.clientWidth)) ls.scrollLeft = on.offsetLeft - ls.clientWidth / 2; }
}
function cuUpgrade() { fgDo(() => { const a = JSON.stringify([CompUp.state(S).x, S.companions, S.gold]); CompUp.upgrade(S, companionKey, 1); return a !== JSON.stringify([CompUp.state(S).x, S.companions, S.gold]); }, cityCompanion, null, 'star'); }
function cuTier() { fgDo(() => { const a = WonderGear.bagCount(S, 'compStone'); if (CompUp.tierUp(S, companionKey)) cuForm[companionKey] = undefined; return WonderGear.bagCount(S, 'compStone') !== a; }, cityCompanion, null, 'star'); }
function cuBackUp() { fgDo(() => { const a = CompUp.backEssPts(S); CompUp.backUp(S, companionPicked('back')); return CompUp.backEssPts(S) !== a; }, cityCompanion, null, 'star'); }
function cuSkinItem() { fgDo(() => CompUp.useSkinItem(S, companionKey, companionPicked(companionKey)), cityCompanion, null, 'star'); }
function cuAscend() { const pick = companionPicked(companionKey); fgDo(() => CompUp.ascend(S, companionKey, pick, companionOwns(companionKey, pick.id)), cityCompanion, null, 'star'); }
function cuCharmUse(key, i, n) { const why = CompUp.charmWhy(S, key, i); if (why) return cuCharmCard(key, i); fgDo(() => CompUp.useCharm(S, key, i, n) > 0, () => { const m = document.querySelector('#modal'); if (m?.open) m.close(); cityCompanion(); }, null, 'star'); }
function cuCharmCard(key, i) {
  const C = CompUp, ch = C.charmsOf(key)[i], why = C.charmWhy(S, key, i), have = WonderGear.bagCount(S, ch.id), n = Math.min(have, C.limit(S, key, i) - C.used(S, key, i)), o = cmpO(key);
  popup(`<h2>${esc(ch.name)}</h2><div class="grm-pop"><span class="twg-t" style="--rarity:${bagHue(WonderGear.bagItemById[ch.id].rarity)}">${bagIcon(ch.id)}<b>${fgShort(have)}</b></span><div>${Object.entries(ch.give).map(([k, x]) => `<p><span>${o.stat(k)}</span><b>+${o.val(k, x)}</b></p>`).join('')}${ch.pct ? `<p><span>${o.stat('pct')}</span><b>+${ch.pct}%</b></p>` : ''}<p><span>In use</span><b>${fmt(C.used(S, key, i))}/${fmt(C.limit(S, key, i))}</b></p></div></div>${why ? '' : `<div class="den-actions"><button class="den-gold" onclick="cuCharmUse('${key}',${i},${n})">${denPlain}Use ${fmt(n)}</button></div>`}${have && why ? `<p>${esc(why)}</p>` : ''}${getRow(ch.id)}`);
}
function cuSkillCard(key, i) {
  const C = CompUp, lv = C.comp(S, key).level, n = C.skillLv(lv, i, key), sk = C.skills[key][i], o = cmpO(key), at = C.skillNext(lv, i, key);
  popup(`<h2>${esc(sk[0])}</h2><div class="grm-pop"><span class="twg-t" style="--rarity:#6f7fd8">${cuSkillArt(key, i)}</span><div>${C.fixed(key) ? `<p class="cmp-tx">${esc(C.skillText[key][i])}</p>` : Object.entries(C.skillFx(key, i, Math.max(1, n))).map(([k, x]) => `<p><span>${o.stat(k)}</span><b>+${o.val(k, x)}</b></p>`).join('')}</div></div><p>${n && C.fixed(key) ? 'It works now.' : at ? `${n ? 'Grows' : 'Opens'} at ${cmpName(key)} <b>Lv.${at}</b>, now Lv.${lv}` : 'The highest level.'}</p>`);
}
// end of the companions
