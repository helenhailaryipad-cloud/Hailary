'use strict';
// Ancient Titans (2026-12-02): the reference's "OldGods" (user photos: carved stone tablet 5 x 8, shaped "Divine Forms"
// placed into it, a quality mix awakens the god, summoned gods assist, Bag / Stat tabs, Preview / Enhance / Synthesize /
// Smelt / Restore / Quick Unequip / Summon, Tomb Searching, a timed boss hall that drops the pieces). Own names, art and
// wording: the Titan Shrine holds 25 titans; each has its own tablet (a 5 x 8 cell mask, tint, carving made from its
// painting) and a quality mix that awakens it. Rune stones (pieces) = kind (8 stats) + quality (12 steps White .. Sunlit
// III) + tier (T1-T3, level cap 20 / 30 / 60) + level + a shape (each kind has one 8-cell form, better qualities trim it).
// Summoned titans (slot 1 free, 2-3 need hero level + Titan Summon Cards) give Reina their base stats + their placed stones, raised by the Titan's Chorus aura and the stones' Perfect
// Stat, plus their own two passives (`Titans.bonus` in `stats()`). Sources: Tomb Searching (Seeker's Compasses), the
// Forgotten Realm (Tue / Thu / Sat 20:45-21:25 UTC, 2 entries a window, AI damage ranking), the Dust Shop, Sealed Rune
// Caskets and Seeker's Compasses as rare guardian drops (`bossRare`). Optional save `S.titans` (`Titans.valid`). Rules first
// (pure), UI below TITANS_UI. All numbers are placeholders in named constants.
const Titans = {
  W: 5, H: 8,
  // qualities: `mul` = base stat vs Orange (reference: Red = Orange x 5/3, Pink x 1.65, then +270 of 1620 a step),
  // `pf` = Perfect Stat scale vs Orange (Red x 4/3, Pink x 1.2, 1-Moon x 1.08, linear to 3-Sun), `mark` = corner mark
  quals: [
    { id: 'white', name: 'White', col: '#c9d3df', mul: .35, pf: 0 },
    { id: 'blue', name: 'Blue', col: '#4f9cf0', mul: .5, pf: 0 },
    { id: 'purple', name: 'Purple', col: '#a35cf0', mul: .7, pf: 0 },
    { id: 'orange', name: 'Orange', col: '#f39a2b', mul: 1, pf: 1 },
    { id: 'red', name: 'Red', col: '#e8414f', mul: 5 / 3, pf: 4 / 3 },
    { id: 'pink', name: 'Pink', col: '#f064b4', mul: 2.75, pf: 1.6 },
    { id: 'moon1', name: 'Moonlit I', col: '#8f86f2', mul: 2.917, pf: 1.729, mark: '☾' },
    { id: 'moon2', name: 'Moonlit II', col: '#7d78ef', mul: 3.083, pf: 1.862, mark: '☾☾' },
    { id: 'moon3', name: 'Moonlit III', col: '#6b6bec', mul: 3.25, pf: 1.996, mark: '☾☾☾' },
    { id: 'sun1', name: 'Sunlit I', col: '#f2b81e', mul: 3.417, pf: 2.129, mark: '☀' },
    { id: 'sun2', name: 'Sunlit II', col: '#f0a617', mul: 3.583, pf: 2.262, mark: '☀☀' },
    { id: 'sun3', name: 'Sunlit III', col: '#ec9212', mul: 3.75, pf: 2.396, mark: '☀☀☀' }
  ],
  // eight stone kinds (atlas columns); `base` = stat at Orange T1 Lv. 1; `pair` picks the Perfect Stat lines
  kinds: [
    { id: 'atk', stat: 'attack', name: 'Blade', base: 8, pair: 0 },
    { id: 'hp', stat: 'health', name: 'Heart', base: 160, pair: 0 },
    { id: 'arp', stat: 'penetration', name: 'Claw', base: .6, pair: 1 },
    { id: 'def', stat: 'defense', name: 'Aegis', base: 5, pair: 1 },
    { id: 'hit', stat: 'accuracy', name: 'Eye', base: .3, pair: 2 },
    { id: 'dodge', stat: 'dodge', name: 'Wing', base: .3, pair: 2 },
    { id: 'eatk', stat: 'elementalAttack', name: 'Storm', base: 4, pair: 3 },
    { id: 'edef', stat: 'elementalDefense', name: 'Leaf', base: 4, pair: 3 }
  ],
  // Perfect Stat lines (Orange+, x quals[q].pf): [all summoned titans' stat %, Reina stat, from quality]
  perfect: [
    [['attack', .48, 'all'], ['penetration', .54, 'me'], ['attackPercent', .269, 'me', 5]],
    [['penetration', .96, 'all'], ['penetration', .54, 'me'], ['attackPercent', .269, 'me', 5]],
    [['health', .48, 'all'], ['defensePercent', .54, 'me'], ['healthPercent', .269, 'me', 5]],
    [['defense', .96, 'all'], ['defensePercent', .54, 'me'], ['healthPercent', .269, 'me', 5]]
  ],
  // stat curve per level, shared by every kind and tier (reference T2 Red: 369, 406, 444, 483 ... a gain of +37 rising ~1 a
  // level), scaled so Lv. 1 = 1; levels run 1-60 across the tiers: T1 up to Lv. 20, T2 to 30, T3 to 60 (`lvCap`), Tier-up
  // keeps the level; `tierMul` only scales the smelt value
  curve: l => (108 + 53 * l + l * l) / 162,
  tierMul: [1, 1.5, 2], maxTier: 3, maxLv: 60, lvCap: [20, 30, 60],
  // shapes: every kind has ONE base form of 8 cells (White / Blue / Purple); higher qualities trim cells from it
  // (`sizes`: Orange 7, Red 6, Pink 5, Moonlit 5-3, Sunlit 3-1), so a better stone takes less room. Each kind has two
  // growth orders (copies vary a little): the first n cells of an order are the shape of n cells (always joined).
  // Shape index = kind x 16 + (cells - 1) x 2 + variant.
  forms: [
    [[[1, 1], [1, 0], [0, 0], [2, 0], [1, 2], [1, 3], [0, 1], [2, 1]], [[1, 1], [1, 0], [0, 0], [2, 0], [1, 2], [0, 1], [2, 1], [1, 3]]],   // Blade: T
    [[[1, 1], [1, 2], [0, 2], [2, 2], [1, 0], [0, 1], [2, 1], [3, 2]], [[1, 1], [1, 2], [2, 2], [2, 1], [0, 2], [1, 0], [3, 2], [0, 1]]],   // Heart: stepped pyramid
    [[[1, 2], [0, 2], [0, 1], [1, 1], [2, 2], [3, 2], [0, 0], [3, 1]], [[1, 2], [2, 2], [1, 1], [0, 2], [3, 2], [0, 1], [3, 1], [0, 0]]],   // Claw: L-step
    [[[1, 1], [2, 1], [1, 0], [2, 0], [0, 0], [3, 0], [1, 2], [2, 2]], [[1, 1], [1, 0], [2, 0], [2, 1], [1, 2], [0, 0], [3, 0], [2, 2]]],   // Aegis: top bar + body
    [[[0, 2], [0, 1], [0, 3], [1, 3], [0, 0], [2, 3], [1, 2], [1, 1]], [[0, 2], [0, 3], [1, 3], [0, 1], [2, 3], [0, 0], [1, 2], [2, 2]]],   // Eye: vertical L
    [[[2, 1], [1, 1], [2, 0], [1, 2], [3, 1], [3, 0], [2, 2], [0, 2]], [[2, 1], [2, 2], [1, 2], [3, 1], [2, 0], [0, 2], [1, 1], [3, 0]]],   // Wing: reversed step
    [[[0, 1], [1, 1], [0, 2], [1, 2], [0, 0], [1, 0], [0, 3], [1, 3]], [[0, 1], [0, 2], [1, 1], [0, 0], [1, 2], [0, 3], [1, 0], [1, 3]]],   // Storm: 2-wide column
    [[[1, 2], [0, 2], [1, 1], [0, 3], [1, 0], [0, 1], [1, 3], [0, 4]], [[1, 2], [1, 1], [0, 2], [1, 3], [0, 3], [1, 0], [0, 4], [0, 1]]]    // Leaf: offset column
  ],
  sizes: [[8], [8], [8], [7], [6], [5], [4, 5], [4], [3, 4], [3], [2, 3], [1, 2]],
  // cell masks on the 5 x 8 tablet (blocked cell indexes y*5+x)
  masks: { full: [], c1: [0], c4: [0, 4, 35, 39], cols: [0, 4, 25, 29, 30, 34, 35, 39] },
  tints: { grey: ['#eef1f4', '#cfd6de'], warm: ['#f4ece2', '#dccbb6'], moss: ['#eef2dc', '#cfdcae'], blue: ['#e9f0f8', '#c6d4e6'] },
  chorusIcon: 0,
  // passive kinds -> Reina stat (pct = shown with %), atlas icon in titan-passives
  pas: {
    attackPercent: { icon: 1, pct: 1, label: 'ATK' }, healthPercent: { icon: 2, pct: 1, label: 'HP' }, defensePercent: { icon: 3, pct: 1, label: 'DEF' },
    penetration: { icon: 4, pct: 0, label: 'Armor Piercing' }, critResistance: { icon: 5, pct: 1, label: 'Crit Resistance' }, armor: { icon: 6, pct: 0, label: 'Armor' },
    damageBonus: { icon: 7, pct: 1, label: 'Damage Amplification' }, damageReduction: { icon: 8, pct: 1, label: 'DMG Reduction' }, crit: { icon: 9, pct: 1, label: 'Crushing Blow chance' },
    dodge: { icon: 11, pct: 1, label: 'Dodge' }
  },
  // 25 titans: art id, name, mask, tint, awakening mix [[quality, at least n], ...] (a stone of a higher quality also
  // counts), the Chorus aura % and two own passives [stat, value, name]
  list: [
    ['tortoise', 'Mossback, the Walking Isle', 'full', 'moss', [[0, 2], [1, 1]], 4, ['healthPercent', 2, 'Mountain Shell'], ['defensePercent', 4, 'Rooted Calm']],
    ['eagle', 'Galecrest, Lord of Updrafts', 'full', 'grey', [[1, 2], [2, 1]], 4, ['crit', 2, 'Diving Talon'], ['attackPercent', 2, 'Gale Edge']],
    ['stag', 'Grovehorn, Keeper of Groves', 'c1', 'moss', [[2, 3]], 4, ['healthPercent', 3, 'Evergreen Pulse'], ['critResistance', 4, 'Bark Ward']],
    ['bear', 'Ironpelt, the Old Sentinel', 'full', 'warm', [[2, 2], [3, 1]], 4, ['armor', 1, 'Iron Pelt'], ['defensePercent', 4, 'Den Guard']],
    ['lion', 'Stonemane, Temple Warden', 'c4', 'warm', [[3, 3]], 4, ['penetration', 3, 'Sandstone Fang'], ['attackPercent', 2, 'Pride Roar']],
    ['wolf', 'Frostfang, Howl of Winter', 'full', 'blue', [[3, 3], [4, 1]], 4, ['crit', 3, 'Rime Bite'], ['damageReduction', 2.5, 'Snowdrift Coat']],
    ['serpent', 'Tidecoil, the Deep Song', 'c1', 'blue', [[3, 2], [4, 2]], 4, ['damageBonus', 3, 'Undertow'], ['healthPercent', 3, 'Pearl Scales']],
    ['ram', 'Cragspire, Horn of Peaks', 'c4', 'grey', [[4, 4]], 4, ['penetration', 4.5, 'Summit Charge'], ['armor', 1.5, 'Crag Hide']],
    ['owl', 'Moonwatch, the Silent Seer', 'full', 'grey', [[4, 4], [5, 1]], 8, ['critResistance', 4, 'Night Sight'], ['dodge', 2, 'Hush Wings']],
    ['tiger', 'Thunderstripe, Storm Prowler', 'c4', 'warm', [[4, 3], [5, 2]], 8, ['damageBonus', 4.5, 'Thunder Pounce'], ['crit', 4, 'Static Claws']],
    ['mammoth', 'Rimetusk, the Glacier Father', 'cols', 'blue', [[5, 4]], 8, ['healthPercent', 4.5, 'Glacier Heart'], ['damageReduction', 4, 'Permafrost']],
    ['golem', 'Quartzheart, the Living Hill', 'c4', 'warm', [[5, 5]], 8, ['defensePercent', 6, 'Crystal Bulwark'], ['armor', 1.5, 'Rose Quartz Skin']],
    ['phoenix', 'Cinderplume, Ever-Rising', 'full', 'warm', [[5, 6]], 10, ['attackPercent', 3, 'Rekindle'], ['damageBonus', 4.5, 'Sunflare Plume']],
    ['moth', 'Lunaveil, the Moon Moth', 'c4', 'grey', [[5, 4], [6, 2]], 10, ['dodge', 3, 'Phase Dust'], ['critResistance', 5, 'Moonlit Veil']],
    ['behemoth', 'Duskhorn, the Ember Behemoth', 'cols', 'warm', [[6, 6]], 10, ['penetration', 6, 'Four-Horn Rend'], ['attackPercent', 3.6, 'Ember Hide']],
    ['kirin', 'Cloudmane, Treader of Mists', 'c4', 'moss', [[6, 4], [7, 2]], 10, ['healthPercent', 4.5, 'Cloud Step'], ['damageReduction', 5.4, 'Jade Calm']],
    ['griffin', 'Sungriff, the Dawn Sentinel', 'cols', 'warm', [[7, 6]], 12, ['attackPercent', 3.6, 'Solar Dive'], ['penetration', 9, 'Gilded Talon']],
    ['whale', 'Deepsong, the Sky Leviathan', 'c4', 'blue', [[7, 4], [8, 4]], 12, ['healthPercent', 6, 'Floating Garden'], ['defensePercent', 8, 'Abyssal Hide']],
    ['unicorn', 'Starhorn, the Nebula Mare', 'cols', 'grey', [[7, 2], [8, 5]], 12, ['damageBonus', 6, 'Starlance'], ['critResistance', 6, 'Nebula Mane']],
    ['steed', 'Stormhoof, Rider of Thunder', 'c4', 'blue', [[8, 8]], 12, ['crit', 4, 'Thunder Stomp'], ['attackPercent', 4, 'Charging Storm']],
    ['hydra', 'Trimaw, the Tide Hydra', 'cols', 'moss', [[9, 8]], 14, ['healthPercent', 7, 'Threefold Life'], ['damageReduction', 6, 'Tidewall']],
    ['scarab', 'Dawnshell, the Sun Bearer', 'c4', 'warm', [[8, 2], [9, 8]], 14, ['defensePercent', 8, 'Sunshell'], ['damageBonus', 6, 'Dawn Orb']],
    ['drake', 'Skyfather, the Cloud Drake', 'cols', 'grey', [[10, 8]], 14, ['attackPercent', 4.5, 'Skyfire'], ['penetration', 12, 'Heaven Rend']],
    ['fox', 'Ninefold, the Star Vixen', 'c4', 'blue', [[9, 4], [10, 6]], 14, ['dodge', 4, 'Ninefold Mirage'], ['critResistance', 8, 'Starlit Tails']],
    ['dragon', 'Aurelion, the First Flame', 'cols', 'warm', [[10, 5], [11, 6]], 14, ['attackPercent', 5, 'First Flame'], ['healthPercent', 7, 'Golden Coil']]
  ].map(([id, name, mask, tint, need, chorus, p1, p2], i) => ({ id, name, mask, tint, need, chorus, pas: [p1, p2], i, gold: i >= 12 })),
  // titan base stats: ATK +10% a titan, HP 30x, DEF ATK / 2, Armor Piercing ATK / 20
  baseAtk: 20, atkStep: 1.1,
  slotLv: [1, 60, 150],                     // hero level for summon slot 1 / 2 / 3
  slotCards: [0, 3, 6],                     // Titan Summon Cards (bag item `titanCard`, Forgotten Realm drop) to unlock slot 2 / 3
  pasLvEvery: 100,                          // passive Lv. +1 for every 100 levels of the titan's placed stones (max 5)
  pasLvStep: .2,
  needExp: l => Math.round(340 + 58 * l + .1 * l * l),   // EXP Lv. l -> l + 1, same for every kind (ref. Lv10 932, Lv17 1347, Lv35 2474)
  tierUpDust: [0, 300, 800],                // Titan Dust x (quality + 1) for T1 -> T2, T2 -> T3
  smeltExp: [50, 150, 400, 600, 1000, 1600, 2200, 2800, 3400, 4000, 4600, 5200],   // Rune Essence of a T1 stone (x tierMul) + its EXP back
  autoMax: 3,                               // Automatic Smelt reaches up to Orange
  // synthesis of quality q from q-1 pieces (any kinds, same tier): n inputs, Rose Shards, places shown (rest locked)
  synth: q => q <= 0 ? null : { from: q - 1, n: q <= 5 ? 3 : 2, shard: q >= 5 ? 50 : 0 },
  places: 10,
  bagMax: 240,
  // Tomb Searching (user photos 2026-12-02): five chambers on the sunken temple map (titan-tomb2), lit one at a time.
  // A Seeker's Compass (bag item `titanKey`, id kept for saves) opens the chest of the lit chamber: `n` stones of up to
  // `top` quality (capped by the Exploration level, `tombCap`), Titan Dust, `exp` Exploration EXP. Then the light moves
  // to the next / previous chamber or stays (`tombMove` [prev, stay, next]). While the Mossy Wing or the Front Court is
  // lit, an Ember Torch (bag `titanTorch`, used first) or `jumpPrice` prisms light the Grand Hall at once.
  // x, y = chest centre in % of the 1024 x 1536 painting (measured); `way` = walkway points from this chamber to the next.
  chambers: [
    { id: 'moss', name: 'Mossy Wing', exp: 10, top: 0, n: 1, dust: 5, x: 19, y: 57, way: [[30, 59.5], [41, 59.5]] },
    { id: 'court', name: 'Front Court', exp: 20, top: 1, n: 1, dust: 8, x: 52, y: 60, way: [[65, 60.3], [76, 60.3], [76, 50]] },
    { id: 'grand', name: 'Grand Hall', exp: 40, top: 2, n: 2, dust: 15, x: 75.5, y: 44, way: [[64, 43.4], [39, 43.4], [39, 38], [27.3, 37.5], [27.3, 33]] },
    { id: 'vault', name: 'Gilded Vault', exp: 100, top: 3, n: 2, dust: 30, x: 27, y: 27, way: [[37.8, 23], [37.8, 17.4], [52, 17.4]] },
    { id: 'altar', name: 'Sun Altar', exp: 200, top: 4, n: 3, dust: 60, x: 70, y: 16, way: [] }
  ],
  tombEntry: { x: 51.5, y: 78.5, way: [[51.5, 66]] },   // the round entry plate, joined to the Front Court
  tombMove: [[0, .45, .55], [.3, .3, .4], [.35, .3, .35], [.4, .3, .3], [.7, .3, 0]],
  tombBest: .35, tombBestStep: .03,          // chance of the chamber's best quality, + per Exploration level
  tombCap: lv => lv < 3 ? 2 : lv < 5 ? 3 : 4, // best quality any chest gives at this Exploration level (Purple / Orange / Red)
  tombLvExp: n => 100 * n, tombMaxLv: 10,
  awakenLv: i => Math.min(10, 1 + Math.floor(i / 3)),   // Exploration level a titan needs before it can be summoned
  jumpTo: 2, jumpPrice: 20,                 // Grand Hall, prisms when no torch is left
  freeDaily: 2,                             // free chest openings a UTC day (no compass needed)
  starterCompass: 5, starterTorch: 1,       // given once with the first Titans data
  shop: [
    { id: 'blue', name: 'Blue Rune Stone', q: 1, dust: 80, day: 3 },
    { id: 'purple', name: 'Purple Rune Stone', q: 2, dust: 200, day: 2 },
    { id: 'orange', name: 'Orange Rune Stone', q: 3, dust: 600, day: 1 },
    { id: 'chisel', name: 'Rune Essence ×500', ch: 500, dust: 50, day: 10 },
    { id: 'shard', name: 'Rose Shard ×10', rs: 10, dust: 150, day: 2 },
    { id: 'key', name: "Seeker's Compass", key: 1, dust: 300, day: 2 },
    { id: 'torch', name: 'Ember Torch', torch: 1, dust: 120, day: 1 }
  ],
  // Forgotten Realm: windows on UTC days (0 = Sunday), minutes from 00:00
  realmDays: [2, 4, 6], realmFrom: 20 * 60 + 45, realmTo: 21 * 60 + 25, realmEntries: 2,
  bosses: [
    { id: 'f1', art: 'guardian-t27', name: 'Fallen Titan Gloomcrest', tier: 'fallen', lv: 700, need: 3.2 },
    { id: 'f2', art: 'guardian-t31', name: 'Fallen Titan Nightspire', tier: 'fallen', lv: 720, need: 3.6 },
    { id: 'f3', art: 'guardian-t26', name: 'Fallen Titan Duskwing', tier: 'fallen', lv: 740, need: 4 },
    { id: 'w1', art: 'guardian-t18', name: 'Rune Wraith of Obsidian', tier: 'wraith', lv: 600, need: 1.6 },
    { id: 'w2', art: 'guardian-t24', name: 'Rune Wraith of Copper', tier: 'wraith', lv: 620, need: 1.8 },
    { id: 'w3', art: 'guardian-t21', name: 'Rune Wraith of Ivory', tier: 'wraith', lv: 640, need: 2 }
  ],
  realmLoot: { fallen: { odds: [[3, .7], [4, .3]], ch: 1500, rs: 10, card: .2, key: .5, torch: .2 }, wraith: { odds: [[2, .55], [3, .45]], ch: 800, rs: 0, card: .08, key: .25, torch: .1 } },
  realmAi: 24,
  // rank rewards of a closed window (paid once, only with damage dealt): stones `n` of quality `q`, Titan Dust, Seeker's
  // Compasses, Ember Torches, Titan Summon Cards. Stones and dust go straight into the shrine, the bag items by mail.
  realmRanks: [
    { top: 1, label: 'No.1', q: 5, n: 1, dust: 600, key: 3, torch: 2, card: 1 },
    { top: 3, label: 'No.2-3', q: 4, n: 2, dust: 400, key: 2, torch: 1, card: 0 },
    { top: 10, label: 'No.4-10', q: 3, n: 2, dust: 250, key: 1, torch: 1, card: 0 },
    { top: 25, label: 'No.11-25', q: 2, n: 2, dust: 120, key: 1, torch: 0, card: 0 }
  ],
  realmFromName: 'Realm Warden',
  // starter stones so the first titan can be awakened at once
  starter: [[0, 0], [1, 0], [0, 1], [7, 0], [1, 1], [5, 1], [3, 1], [6, 1]],

  // ---------------------------------------------------------------- pure helpers
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  get(id) { return this.list.find(t => t.id === id) || null; },
  q(i) { return this.quals[i]; },
  kind(k) { return this.kinds[k]; },
  hash(str) { let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; },
  rngOf(seed) { let a = this.hash(seed) || 1; return () => { a = Math.imul(a ^ (a >>> 15), a | 1) ^ (a + Math.imul(a ^ (a >>> 7), a | 61)); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }; },
  blocked(t) { return new Set(this.masks[t.mask] || []); },
  cellsOf(t) { const b = this.blocked(t); let n = 0; for (let i = 0; i < this.W * this.H; i++) if (!b.has(i)) n++; return n; },
  base(t) { const a = Math.round(this.baseAtk * Math.pow(this.atkStep, t.i)); return { attack: a, health: a * 30, defense: Math.round(a / 2), penetration: Math.round(a / 2) / 10 }; },
  shape(s, r = 0) {
    let c = this.shapes[s].map(p => p.slice());
    for (let k = 0; k < ((r % 4) + 4) % 4; k++) c = c.map(([x, y]) => [-y, x]);
    const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1]));
    return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  },
  shapeIx(k, n, v = 0) { return k * 16 + (n - 1) * 2 + v; },
  rollShape(k, q, rng) { const z = this.sizes[q], n = z[Math.min(z.length - 1, Math.floor(rng() * z.length))]; return this.shapeIx(k, n, rng() < .5 ? 0 : 1); },
  lvMul(p) { return this.curve(p.l); },
  round(v) { return Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 100) / 100; },
  // stat of one stone
  stat(p) { const k = this.kinds[p.k]; return { [k.stat]: this.round(k.base * this.quals[p.q].mul * this.lvMul(p)) }; },
  power(p) { return Math.round(this.quals[p.q].mul * this.lvMul(p) * 2700); },
  perfectOf(p) {
    const f = this.quals[p.q].pf; if (!f) return [];
    return this.perfect[this.kinds[p.k].pair].filter(l => !l[3] || p.q >= l[3]).map(([stat, v, to]) => ({ stat, v: Math.round(v * f * 100) / 100, to }));
  },
  name(p) { return this.quals[p.q].name + ' ' + this.kinds[p.k].name + ' Rune'; },

  // ---------------------------------------------------------------- save
  data(s) {
    let v = s.titans;
    if (!v || typeof v !== 'object' || Array.isArray(v)) {
      v = { n: 1, p: [], g: {}, on: [], ch: 2000, dust: 0, rs: 0 };
      for (const [k, q] of this.starter) v.p.push(this.make(v, k, q, 1, this.rngOf('starter' + v.n)));
      globalThis.WonderGear?.bagAdd?.(s, 'titanKey', this.starterCompass); globalThis.WonderGear?.bagAdd?.(s, 'titanTorch', this.starterTorch);
    }
    v.p = Array.isArray(v.p) ? v.p : []; v.g = v.g && typeof v.g === 'object' && !Array.isArray(v.g) ? v.g : {};
    v.on = Array.isArray(v.on) ? v.on : [];
    for (const k of ['n', 'ch', 'dust', 'rs']) if (!Number.isSafeInteger(v[k]) || v[k] < 0) v[k] = k === 'n' ? 1 : 0;
    if (!Number.isSafeInteger(v.sl) || v.sl < 0) v.sl = 0;
    s.titans = v; return v;
  },
  make(v, k, q, t = 1, rng = Math.random) { return { i: v.n++, k, q, t, l: 1, x: 0, s: this.rollShape(k, q, rng) }; },
  // a new stone: Automatic Smelt (v.au = highest quality smelted, up to `autoMax`) or a full bag turn it into essence
  // at once; it is returned with `sm` = the essence it gave
  add(s, k, q, t = 1, rng = Math.random) {
    const v = this.data(s), p = this.make(v, k, q, t, rng);
    if ((Number.isInteger(v.au) && q <= v.au) || v.p.length >= this.bagMax) { p.sm = this.smeltValue(p); v.ch += p.sm; return p; }
    v.p.push(p); return p;
  },
  piece(s, id) { return this.data(s).p.find(p => p.i === id) || null; },
  // where a stone sits: {tid, x, y, r} or null
  where(s, id) { const g = this.data(s).g; for (const [tid, list] of Object.entries(g)) for (const e of list) if (e[0] === id) return { tid, x: e[1], y: e[2], r: e[3] }; return null; },
  free(s) { const used = new Set(); for (const l of Object.values(this.data(s).g)) for (const e of l) used.add(e[0]); return this.data(s).p.filter(p => !used.has(p.i)); },
  // grid of one titan: array of 40 = piece id, -1 blocked, 0 empty
  grid(s, tid) {
    const t = this.get(tid), b = this.blocked(t), out = Array.from({ length: this.W * this.H }, (_, i) => b.has(i) ? -1 : 0);
    for (const [id, x, y, r] of this.data(s).g[tid] || []) { const p = this.piece(s, id); if (!p) continue; for (const [cx, cy] of this.shape(p.s, r)) out[(y + cy) * this.W + x + cx] = id; }
    return out;
  },
  fits(s, tid, p, x, y, r) {
    const g = this.grid(s, tid);
    return this.shape(p.s, r).every(([cx, cy]) => { const X = x + cx, Y = y + cy; return X >= 0 && Y >= 0 && X < this.W && Y < this.H && g[Y * this.W + X] === 0; });
  },
  // place stone `id` so that it covers cell (cx, cy): tries every anchor of the rotated shape, nearest the shape's middle first
  place(s, tid, id, cx, cy, r = 0) {
    const p = this.piece(s, id), t = this.get(tid); if (!p || !t || this.where(s, id)) return null;
    const c = this.shape(p.s, r), mx = c.reduce((a, q) => a + q[0], 0) / c.length, my = c.reduce((a, q) => a + q[1], 0) / c.length;
    const order = c.slice().sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my));
    for (const [ax, ay] of order) { const x = cx - ax, y = cy - ay; if (this.fits(s, tid, p, x, y, r)) { const v = this.data(s); (v.g[tid] = v.g[tid] || []).push([id, x, y, r]); return { x, y, r }; } }
    return null;
  },
  unplace(s, id) { const v = this.data(s); for (const tid of Object.keys(v.g)) { v.g[tid] = v.g[tid].filter(e => e[0] !== id); if (!v.g[tid].length) delete v.g[tid]; } this.fix(s); },
  placed(s, tid) { return (this.data(s).g[tid] || []).map(e => this.piece(s, e[0])).filter(Boolean); },
  // the quality mix: requirements from the highest quality down, each served by the lowest stones that still count
  progress(s, tid) {
    const t = this.get(tid), qs = this.placed(s, tid).map(p => p.q).sort((a, b) => a - b), used = new Array(qs.length).fill(false);
    return t.need.slice().sort((a, b) => b[0] - a[0]).map(([q, n]) => { let got = 0; for (let i = 0; i < qs.length && got < n; i++) if (!used[i] && qs[i] >= q) { used[i] = true; got++; } return { q, n, got }; })
      .sort((a, b) => a.q - b.q);
  },
  meets(s, tid) { return this.progress(s, tid).every(r => r.got >= r.n); },
  slots(s) { return 1 + Math.min(this.slotLv.length - 1, this.data(s).sl); },
  cards(s) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, 'titanCard') : 0; },
  // unlocking the next summon slot: hero level + Titan Summon Cards
  unlockWhy(s, lv) {
    const n = this.slots(s); if (n >= this.slotLv.length) return 'All summon slots are open.';
    if (lv < this.slotLv[n]) return 'Summon slot ' + (n + 1) + ' opens at hero Lv. ' + this.slotLv[n] + '.';
    if (this.cards(s) < this.slotCards[n]) return 'Needs ' + this.slotCards[n] + ' Titan Summon Cards.';
    return '';
  },
  unlock(s, lv) { if (this.unlockWhy(s, lv)) return false; const n = this.slots(s); globalThis.WonderGear.bagTake(s, 'titanCard', this.slotCards[n]); this.data(s).sl++; return true; },
  isOn(s, tid) { return this.data(s).on.includes(tid); },
  // a summoned titan keeps its slot while its stones are moved (it only assists while the mix is met; Restore puts the
  // layout of the last summoning back); Quick Unequip cancels the summoning
  fix(s) { const v = this.data(s); v.on = v.on.filter(tid => this.get(tid)); },
  summonWhy(s, tid, lv) {
    if (!this.get(tid)) return 'Unknown titan.';
    if (this.isOn(s, tid)) return '';
    if (!this.meets(s, tid)) return 'Its rune mix is not complete yet.';
    const need = this.awakenLv(this.get(tid).i); if (this.tombLv(s).lv < need) return 'Needs Exploration Lv. ' + need + ' (Tomb Searching).';
    if (this.data(s).on.length >= this.slots(s)) return 'All summon slots are taken: cancel a summoning or unlock the next slot.';
    return '';
  },
  summon(s, tid, lv) { if (this.isOn(s, tid) || this.summonWhy(s, tid, lv)) return false; const v = this.data(s); v.on.push(tid); v.lay = v.lay || {}; v.lay[tid] = (v.g[tid] || []).map(e => e.slice()); return true; },
  cancel(s, tid) { const v = this.data(s), n = v.on.length; v.on = v.on.filter(x => x !== tid); return v.on.length < n; },
  // Restore (summoned titans only): its tablet goes back to the layout saved at the last summoning; stones smelted since
  // or now on another tablet are skipped
  restoreWhy(s, tid) {
    const v = this.data(s), lay = v.lay && v.lay[tid]; if (!this.isOn(s, tid)) return 'Restore works for summoned titans only.';
    if (!lay) return 'No saved layout.';
    if (JSON.stringify(lay) === JSON.stringify(v.g[tid] || [])) return 'The tablet already matches the last summoning.';
    return '';
  },
  restore(s, tid) {
    if (this.restoreWhy(s, tid)) return 0; const v = this.data(s), lay = v.lay[tid];
    delete v.g[tid]; let n = 0;
    for (const [id, x, y, r] of lay) { const p = this.piece(s, id); if (!p || this.where(s, id) || !this.fits(s, tid, p, x, y, r)) continue; (v.g[tid] = v.g[tid] || []).push([id, x, y, r]); n++; }
    return n;
  },
  // Quick Unequip: every stone back to the bag; a summoned titan is cancelled first
  clear(s, tid) { const v = this.data(s), n = (v.g[tid] || []).length; delete v.g[tid]; this.cancel(s, tid); return n; },
  pieceStats(s, tid) { const o = {}; for (const p of this.placed(s, tid)) for (const [k, n] of Object.entries(this.stat(p))) o[k] = this.round((o[k] || 0) + n); return o; },
  pasLv(s, tid) { return Math.min(5, 1 + Math.floor(this.placed(s, tid).reduce((a, p) => a + p.l, 0) / this.pasLvEvery)); },
  pasVal(v, lv) { return Math.round(v * (1 + (lv - 1) * this.pasLvStep) * 100) / 100; },
  // everything the summoned titans give: {titan totals, reina}
  assist(s) {
    const v = this.data(s), on = v.on.filter(tid => this.get(tid) && this.meets(s, tid));
    let chorus = 0; const all = {}, me = {};
    const addTo = (o, k, n) => { o[k] = Math.round(((o[k] || 0) + n) * 100) / 100; };
    for (const tid of on) {
      const t = this.get(tid), lv = this.pasLv(s, tid); chorus += this.pasVal(t.chorus, lv);
      for (const [k, val] of t.pas) addTo(me, k, this.pasVal(val, lv));
      for (const p of this.placed(s, tid)) for (const l of this.perfectOf(p)) addTo(l.to === 'all' ? all : me, l.stat, l.v);
    }
    const tot = {};
    for (const tid of on) {
      const t = this.get(tid), b = this.base(t), ps = this.pieceStats(s, tid);
      for (const k of new Set([...Object.keys(b), ...Object.keys(ps)])) addTo(tot, k, ((b[k] || 0) + (ps[k] || 0)) * (1 + (chorus + (all[k] || 0)) / 100));
    }
    return { on, chorus: Math.round(chorus * 100) / 100, all, me, tot };
  },
  bonus(s) {
    if (!s || !s.titans) return {};
    try { const a = this.assist(s), b = {}; for (const o of [a.tot, a.me]) for (const [k, n] of Object.entries(o)) b[k] = Math.round(((b[k] || 0) + n) * 100) / 100; for (const k of ['attack', 'health', 'defense']) if (b[k]) b[k] = Math.round(b[k]); return b; } catch { return {}; }
  },
  // the titan's own panel: base, what its stones add (green) and the total with the aura
  view(s, tid) {
    const t = this.get(tid), b = this.base(t), ps = this.pieceStats(s, tid), keys = ['attack', 'health', 'penetration', 'defense', 'accuracy', 'dodge', 'elementalAttack', 'elementalDefense'];
    return keys.map(k => ({ k, base: b[k] || 0, add: ps[k] || 0 }));
  },

  // ---------------------------------------------------------------- enhance / tier-up / smelt / restore
  cap(p) { return this.lvCap[p.t - 1]; },
  enhanceWhy(s, id) { const p = this.piece(s, id); if (!p) return 'Unknown stone.'; if (p.l >= this.cap(p)) return p.t >= this.maxTier ? 'Fully enhanced.' : 'Reach Lv. ' + this.cap(p) + ': Tier-up next.'; if (this.data(s).ch < 1) return 'No Rune Essence: smelt spare stones.'; return ''; },
  // spend Rune Essence (= Enhancement EXP): 'next' = up to the next level (Enhance), 'all' = as far as it goes (Quick
  // Enhance), a number = that much; returns levels gained
  enhance(s, id, n = 'next') {
    const p = this.piece(s, id), v = this.data(s); if (!p || this.enhanceWhy(s, id)) return 0;
    const cap = this.cap(p); let want = n === 'next' ? this.needExp(p.l) - p.x : n, up = 0;
    if (n === 'all') { want = -p.x; for (let l = p.l; l < cap; l++) want += this.needExp(l); }
    want = Math.max(0, Math.min(want, v.ch)); v.ch -= want; p.x += want;
    while (p.l < cap && p.x >= this.needExp(p.l)) { p.x -= this.needExp(p.l); p.l++; up++; }
    if (p.l >= cap) { v.ch += p.x; p.x = 0; }
    return up;
  },
  canLevel(s, p) { return p.l < this.cap(p) && this.data(s).ch >= this.needExp(p.l) - p.x; },
  spent(p) { let e = p.x; for (let l = 1; l < p.l; l++) e += this.needExp(l); return e; },
  tierCost(p) { return p.t >= this.maxTier ? null : this.tierUpDust[p.t] * (p.q + 1); },
  tierWhy(s, id) { const p = this.piece(s, id); if (!p) return 'Unknown stone.'; if (p.t >= this.maxTier) return 'Already T' + this.maxTier + '.'; if (p.l < this.cap(p)) return 'Reach Lv. ' + this.cap(p) + ' to tier up.'; if (this.data(s).dust < this.tierCost(p)) return 'Not enough Titan Dust.'; return ''; },
  tierUp(s, id) { if (this.tierWhy(s, id)) return false; const p = this.piece(s, id); this.data(s).dust -= this.tierCost(p); p.t++; return true; },
  // Smelt: bag stones (never ones on a tablet) -> Rune Essence, the Enhancement EXP material
  smeltValue(p) { return Math.round(this.smeltExp[p.q] * this.tierMul[p.t - 1]) + this.spent(p); },
  smeltWhy(s, ids) { if (!ids.length) return 'Choose stones to smelt.'; if (ids.some(id => !this.piece(s, id) || this.where(s, id))) return 'Only stones in the bag can be smelted.'; return ''; },
  smelt(s, ids) {
    ids = [...new Set([].concat(ids))]; if (this.smeltWhy(s, ids)) return 0; const v = this.data(s);
    let got = 0; for (const id of ids) got += this.smeltValue(this.piece(s, id));
    v.p = v.p.filter(p => !ids.includes(p.i)); v.ch += got; return got;
  },
  // the filter pill: every bag stone of quality <= q
  smeltUpTo(s, q) { return this.free(s).filter(p => p.q <= q).map(p => p.i); },
  setAuto(s, q) { const v = this.data(s); if (q === null || q === undefined || q < 0) delete v.au; else v.au = Math.min(this.autoMax, q); },

  // ---------------------------------------------------------------- synthesize
  synthInputs(s, q, t) { const sp = this.synth(q); if (!sp) return []; return this.free(s).filter(p => p.q === sp.from && p.t === t).sort((a, b) => a.l - b.l || a.i - b.i); },
  synthWhy(s, q, t, ids) {
    const sp = this.synth(q); if (!sp || q >= this.quals.length) return 'Cannot be synthesized.';
    const ok = ids.filter(id => { const p = this.piece(s, id); return p && !this.where(s, id) && p.q === sp.from && p.t === t; });
    if (new Set(ok).size < sp.n || ok.length !== ids.length) return 'At least ' + sp.n + ' ' + this.quals[sp.from].name + ' T' + t + ' stones.';
    if (this.data(s).rs < sp.shard) return 'Needs ' + sp.shard + ' Rose Shards.';
    return '';
  },
  // how many syntheses of quality q, tier t her free stones and Rose Shards allow now
  synthCount(s, q, t) { const sp = this.synth(q); if (!sp || q >= this.quals.length) return 0; const n = Math.floor(this.synthInputs(s, q, t).length / sp.n); return sp.shard ? Math.min(n, Math.floor(this.data(s).rs / sp.shard)) : n; },
  // the forms a stone of kind k and quality q can come out with (distinct results of rollShape)
  synthForms(k, q) { const seen = new Map(); for (const n of new Set(this.sizes[q])) for (const o of [0, 1]) { const sh = this.shapeIx(k, n, o); seen.set(JSON.stringify(sh), sh); } return [...seen.values()]; },
  synthesize(s, q, t, k, ids, rng = Math.random) {
    if (this.synthWhy(s, q, t, ids)) return null; const v = this.data(s), sp = this.synth(q);
    let back = 0; for (const id of ids) { const p = this.piece(s, id); back += this.spent(p); }
    v.p = v.p.filter(p => !ids.includes(p.i)); v.rs -= sp.shard; v.ch += back;
    const p = this.make(v, k, q, t, rng); v.p.push(p); return p;
  },

  // ---------------------------------------------------------------- Tomb Searching
  // v.tb = today's counters {d, used = free openings, bought (old builds), shop}; v.tc = {a: lit chamber 0-4, h: where the
  // hero stands (-1 = entry plate), n: chests opened, j: jumps, skip / auto 0|1 (both on by default)}
  tomb(s, now = Date.now()) {
    const v = this.data(s), d = this.day(now);
    if (!v.tb || v.tb.d !== d) v.tb = { d, used: 0, bought: 0, shop: {} };
    v.tx = Number.isSafeInteger(v.tx) && v.tx >= 0 ? v.tx : 0;
    return v.tb;
  },
  tc(s) { const v = this.data(s); if (!v.tc || typeof v.tc !== 'object') v.tc = { a: 0, h: -1, n: 0, j: 0 }; return v.tc; },
  tombLv(s) { let e = this.data(s).tx || 0, lv = 1; while (lv < this.tombMaxLv && e >= this.tombLvExp(lv)) { e -= this.tombLvExp(lv); lv++; } return { lv, exp: e, need: lv < this.tombMaxLv ? this.tombLvExp(lv) : 0 }; },
  bag(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : 0; },
  keys(s) { return this.bag(s, 'titanKey'); },
  torches(s) { return this.bag(s, 'titanTorch'); },
  freeLeft(s, now = Date.now()) { return Math.max(0, this.freeDaily - this.tomb(s, now).used); },
  compasses(s, now = Date.now()) { return this.keys(s) + this.freeLeft(s, now); },
  lit(s) { return this.chambers[this.tc(s).a]; },
  // the best quality the lit chamber can give now (the "can yield up to" line)
  tombTop(s, c = this.tc(s).a) { return Math.min(this.chambers[c].top, this.tombCap(this.tombLv(s).lv)); },
  opt(s, k) { const o = this.tc(s)[k]; return o === undefined ? true : !!o; },
  setOpt(s, k, on) { this.tc(s)[k] = on ? 1 : 0; },
  jumpWhy(s) {
    if (this.tc(s).a >= this.jumpTo) return 'The light is already past the Front Court.';
    if (this.torches(s) < 1 && (s.scales || 0) < this.jumpPrice) return 'Needs an Ember Torch or ' + this.jumpPrice + ' prisms.';
    return '';
  },
  // light the Grand Hall at once: a torch first, else prisms
  jump(s) {
    if (this.jumpWhy(s)) return null; const c = this.tc(s), torch = this.torches(s) > 0;
    if (torch) globalThis.WonderGear.bagTake(s, 'titanTorch', 1); else s.scales -= this.jumpPrice;
    c.a = this.jumpTo; c.j = (c.j || 0) + 1; return { torch, prisms: torch ? 0 : this.jumpPrice };
  },
  // one chest of the lit chamber: a free opening first, else a compass
  open(s, rng = Math.random, now = Date.now()) {
    const b = this.tomb(s, now), c = this.tc(s), v = this.data(s);
    if (this.freeLeft(s, now) > 0) b.used++; else if (this.keys(s) > 0) globalThis.WonderGear.bagTake(s, 'titanKey', 1); else return null;
    const ch = this.chambers[c.a], lv0 = this.tombLv(s).lv, top = this.tombTop(s, c.a), best = this.tombBest + this.tombBestStep * (lv0 - 1), got = [];
    for (let k = 0; k < ch.n; k++) { const q = rng() < best ? top : Math.max(0, top - 1); got.push(this.add(s, Math.floor(rng() * 8), q, 1, rng)); }
    v.dust += ch.dust; v.tx += ch.exp; c.n = (c.n || 0) + 1;
    const from = c.a, m = this.tombMove[from], x = rng(), step = x < m[0] ? -1 : x < m[0] + m[1] ? 0 : 1;
    c.h = from; c.a = Math.max(0, Math.min(this.chambers.length - 1, from + step));
    return { c: from, to: c.a, got, dust: ch.dust, exp: ch.exp, lv0, lv1: this.tombLv(s).lv };
  },
  // Open all: every compass (and the free openings); with `auto` a torch / prisms light the Grand Hall first whenever the
  // Mossy Wing or the Front Court is lit. One merged result.
  openAll(s, auto = true, rng = Math.random, now = Date.now()) {
    const out = { runs: 0, got: [], dust: 0, exp: 0, jumps: 0, torches: 0, prisms: 0, lv0: this.tombLv(s).lv, lv1: 0, cs: [0, 0, 0, 0, 0] };
    while (this.compasses(s, now) > 0 && out.runs < 999) {
      if (auto && !this.jumpWhy(s)) { const j = this.jump(s); out.jumps++; if (j.torch) out.torches++; out.prisms += j.prisms; }
      const r = this.open(s, rng, now); if (!r) break;
      out.runs++; out.got.push(...r.got); out.dust += r.dust; out.exp += r.exp; out.cs[r.c]++;
    }
    out.lv1 = this.tombLv(s).lv; return out;
  },
  // walkway points from chamber i to chamber j (i = -1: the entry plate), along the chain moss - court - grand - vault - altar
  route(i, j) {
    const P = c => c < 0 ? this.tombEntry : this.chambers[c], pts = [[P(i).x, P(i).y]];
    if (i === j) return pts;
    if (i < 0) { pts.push(...this.tombEntry.way, [this.chambers[1].x, this.chambers[1].y]); if (j === 1) return pts; i = 1; }
    const d = j > i ? 1 : -1;
    for (let c = i; c !== j; c += d) { const w = d > 0 ? this.chambers[c].way : this.chambers[c - 1].way.slice().reverse(); pts.push(...w, [this.chambers[c + d].x, this.chambers[c + d].y]); }
    return pts;
  },
  shopLeft(s, id, now = Date.now()) { const w = this.shop.find(x => x.id === id), b = this.tomb(s, now); return w ? w.day - (b.shop[id] || 0) : 0; },
  shopBuy(s, id, rng = Math.random, now = Date.now()) {
    const w = this.shop.find(x => x.id === id), v = this.data(s); if (!w || this.shopLeft(s, id, now) < 1 || v.dust < w.dust) return null;
        v.dust -= w.dust; const b = this.tomb(s, now); b.shop[id] = (b.shop[id] || 0) + 1;
    if (w.q !== undefined) return { p: this.add(s, Math.floor(rng() * 8), w.q, 1, rng) };
    if (w.ch) v.ch += w.ch; if (w.rs) v.rs += w.rs; if (w.key) globalThis.WonderGear?.bagAdd?.(s, 'titanKey', w.key); if (w.torch) globalThis.WonderGear?.bagAdd?.(s, 'titanTorch', w.torch);
    return { ok: true };
  },
  // a Sealed Rune Casket (bag item): one Purple / Orange stone, rarely Red
  sealRoll(s, rng = Math.random) { const x = rng(), q = x < .6 ? 2 : x < .95 ? 3 : 4; return this.add(s, Math.floor(rng() * 8), q, 1, rng); },

  // ---------------------------------------------------------------- Forgotten Realm
  realmWin(now = Date.now()) {
    const d0 = new Date(now); d0.setUTCHours(0, 0, 0, 0);
    for (let k = 0; k < 8; k++) {
      const day = new Date(d0.getTime() + k * 864e5); if (!this.realmDays.includes(day.getUTCDay())) continue;
      const start = day.getTime() + this.realmFrom * 6e4, end = day.getTime() + this.realmTo * 6e4;
      if (now < end) return { open: now >= start, start, end };
    }
    return { open: false, start: 0, end: 0 };
  },
  realm(s, now = Date.now()) { const v = this.data(s), w = this.realmWin(now); if (!v.fr || v.fr.w !== w.start) { this.realmSettle(s, v.fr, now); v.fr = { w: w.start, used: 0, dmg: 0, log: [] }; } return v.fr; },
  realmLen() { return (this.realmTo - this.realmFrom) * 6e4; },
  realmRank(rank) { return this.realmRanks.find(b => rank <= b.top) || this.realmRanks[this.realmRanks.length - 1]; },
  // a closed window with damage: rank it once (AI field of that window, her power when she first entered it), put the
  // stones and dust into the shrine, keep the last result in `frl` and the letter's part in `frd` (taken by `realmTake`)
  realmSettle(s, f, now = Date.now()) {
    const v = this.data(s); if (!f || !f.w || !(f.dmg > 0) || now < f.w + this.realmLen() || (v.frl && v.frl.w >= f.w)) return null;
    const rank = this.rankList(f.w, f.pw || 1, f.dmg, 1).find(x => x.me).rank, b = this.realmRank(rank), rng = this.rngOf('frp' + f.w), got = [];
    for (let k = 0; k < b.n; k++) got.push(this.add(s, Math.floor(rng() * 8), b.q, 1, rng).i);
    v.dust += b.dust;
    const items = {}; if (b.key) items.titanKey = b.key; if (b.torch) items.titanTorch = b.torch; if (b.card) items.titanCard = b.card;
    v.frl = { w: f.w, rank, dmg: f.dmg, q: b.q, n: b.n, dust: b.dust };
    v.frd = { w: f.w, rank, dmg: f.dmg, items };
    return v.frd;
  },
  // the letter part of a settled window, once (the UI mails it)
  realmTake(s, now = Date.now()) { const v = this.data(s); this.realm(s, now); const d = v.frd; if (!d) return null; delete v.frd; return d; },
  realmLeft(s, now = Date.now()) { const w = this.realmWin(now); return w.open ? this.realmEntries - this.realm(s, now).used : 0; },
  bossNeed(b, base) { return Math.round(b.need * base); },
  realmWhy(s, bid, now = Date.now()) { const w = this.realmWin(now); if (!this.bosses.find(b => b.id === bid)) return 'Unknown foe.'; if (!w.open) return 'The Forgotten Realm is sealed now.'; if (this.realmLeft(s, now) < 1) return 'No entries left in this window.'; return ''; },
  // a challenge: damage from her power, then the stones and the scrolls of that foe's tier
  challenge(s, bid, power, rng = Math.random, now = Date.now()) {
    if (this.realmWhy(s, bid, now)) return null;
    const b = this.bosses.find(x => x.id === bid), f = this.realm(s, now), v = this.data(s), L = this.realmLoot[b.tier];
    const dmg = Math.round(power * (24 + rng() * 12) / (b.tier === 'fallen' ? 1.4 : 1));
    if (!f.pw) f.pw = Math.max(1, Math.round(power)); f.used++; f.dmg += dmg; f.log = f.log.concat([[bid, dmg]]).slice(-6);
    const got = [], n = b.tier === 'fallen' ? 1 : 1 + (rng() < .5 ? 1 : 0);
    for (let k = 0; k < n; k++) { let x = rng(), q = L.odds[L.odds.length - 1][0]; for (const [qq, p] of L.odds) { if (x < p) { q = qq; break; } x -= p; } const p = this.add(s, Math.floor(rng() * 8), q, 1, rng); got.push(p); }
    v.ch += L.ch; v.rs += L.rs;
    const card = rng() < L.card ? 1 : 0; if (card) globalThis.WonderGear?.bagAdd?.(s, 'titanCard', 1);
    const key = rng() < L.key ? 1 : 0, torch = rng() < L.torch ? 1 : 0;
    if (key) globalThis.WonderGear?.bagAdd?.(s, 'titanKey', 1); if (torch) globalThis.WonderGear?.bagAdd?.(s, 'titanTorch', 1);
    return { dmg, got, ch: L.ch, rs: L.rs, card, key, torch };
  },
  // damage ranking of the window: AI hunters (seeded by the window) + her total
  ranking(s, power, now = Date.now()) {
    const w = this.realmWin(now), f = this.realm(s, now);
    const share = w.open ? Math.min(1, Math.max(.15, (now - w.start) / (w.end - w.start))) : 1;
    return this.rankList(w.start, f.pw || power, f.dmg, share);
  },
  // the field of window `start`: AI hunters scaled by `power` (her power when she entered), `share` of the window gone
  rankList(start, power, mine, share = 1) {
    const rng = this.rngOf('fr' + start);
    const names = ['Lyra', 'Bram', 'Sorrel', 'Ivo', 'Maren', 'Teo', 'Wynn', 'Calla', 'Rook', 'Elowen', 'Fenn', 'Isolde', 'Juniper', 'Kestrel', 'Orrin', 'Pell', 'Quill', 'Rhea', 'Soren', 'Tamsin', 'Ulric', 'Vale', 'Wren', 'Yara'];
    const list = names.slice(0, this.realmAi).map((n, i) => ({ name: n, ai: true, dmg: Math.round(power * (20 + rng() * 60) * (1.6 - i / this.realmAi) * share) }));
    list.push({ name: 'You', me: true, dmg: mine });
    return list.sort((a, b) => b.dmg - a.dmg).map((x, i) => ({ ...x, rank: i + 1 }));
  },

  // ---------------------------------------------------------------- red dots
  canUnlock(s, lv) { return !this.unlockWhy(s, lv); },
  canSummonAny(s, lv) { return this.list.some(t => !this.isOn(s, t.id) && !this.summonWhy(s, t.id, lv)); },
  dueOf(s, tid, lv) { return !this.isOn(s, tid) && !this.summonWhy(s, tid, lv); },
  due(s, lv = 1, now = Date.now()) { try { if (!s.titans) return true; return this.compasses(s, now) > 0 || this.canSummonAny(s, lv) || this.canUnlock(s, lv) || this.realmLeft(s, now) > 0; } catch { return false; } },

  // ---------------------------------------------------------------- validation (all fields optional)
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const int = (x, max = 1e12) => Number.isSafeInteger(x) && x >= 0 && x <= max;
    if (v.sl !== undefined && !int(v.sl, this.slotLv.length - 1)) return false;
    if (v.au !== undefined && !int(v.au, this.autoMax)) return false;
    for (const k of ['n', 'ch', 'dust', 'rs', 'tx']) if (v[k] !== undefined && !int(v[k])) return false;
    const okP = p => p && typeof p === 'object' && int(p.i) && p.i >= 1 && (v.n === undefined || p.i < v.n) && int(p.k, 7) && int(p.q, this.quals.length - 1) && int(p.t, this.maxTier) && p.t >= 1 && int(p.l, this.lvCap[p.t - 1]) && p.l >= 1 && int(p.x, 1e6) && int(p.s, this.shapes.length - 1) && p.s >> 4 === p.k;
    if (v.p !== undefined && (!Array.isArray(v.p) || v.p.length > this.bagMax + 10 || !v.p.every(okP) || new Set(v.p.map(p => p.i)).size !== v.p.length)) return false;
    const ids = new Set((v.p || []).map(p => p.i)), seen = new Set();
    if (v.g !== undefined) {
      if (!v.g || typeof v.g !== 'object' || Array.isArray(v.g)) return false;
      for (const [tid, list] of Object.entries(v.g)) {
        const t = this.get(tid); if (!t || !Array.isArray(list) || list.length > 40) return false;
        const b = this.blocked(t), cells = new Set();
        for (const e of list) {
          if (!Array.isArray(e) || e.length !== 4 || !ids.has(e[0]) || seen.has(e[0]) || !int(e[3], 3) || !Number.isInteger(e[1]) || !Number.isInteger(e[2])) return false;
          seen.add(e[0]); const p = v.p.find(x => x.i === e[0]);
          for (const [cx, cy] of this.shape(p.s, e[3])) { const X = e[1] + cx, Y = e[2] + cy, k = Y * this.W + X; if (X < 0 || Y < 0 || X >= this.W || Y >= this.H || b.has(k) || cells.has(k)) return false; cells.add(k); }
        }
      }
    }
    if (v.on !== undefined && (!Array.isArray(v.on) || v.on.length > 1 + (v.sl || 0) || new Set(v.on).size !== v.on.length || !v.on.every(id => this.get(id)))) return false;
    if (v.lay !== undefined) {
      if (!v.lay || typeof v.lay !== 'object' || Array.isArray(v.lay)) return false;
      for (const [tid, list] of Object.entries(v.lay)) if (!this.get(tid) || !Array.isArray(list) || list.length > 40 || !list.every(e => Array.isArray(e) && e.length === 4 && e.every(Number.isInteger))) return false;
    }
    if (v.tb !== undefined && (!v.tb || typeof v.tb.d !== 'string' || !int(v.tb.used, 99) || !int(v.tb.bought, 99) || !v.tb.shop || typeof v.tb.shop !== 'object' || !Object.entries(v.tb.shop).every(([k, n]) => this.shop.some(w => w.id === k) && int(n, 99)))) return false;
    if (v.tc !== undefined && (!v.tc || typeof v.tc !== 'object' || Array.isArray(v.tc) || !int(v.tc.a, this.chambers.length - 1) || !Number.isInteger(v.tc.h) || v.tc.h < -1 || v.tc.h >= this.chambers.length
      || (v.tc.n !== undefined && !int(v.tc.n)) || (v.tc.j !== undefined && !int(v.tc.j)) || ['skip', 'auto'].some(k => v.tc[k] !== undefined && v.tc[k] !== 0 && v.tc[k] !== 1))) return false;
    if (v.fr !== undefined && (!v.fr || !int(v.fr.w, 1e15) || !int(v.fr.used, this.realmEntries) || !int(v.fr.dmg) || !Array.isArray(v.fr.log) || v.fr.log.length > 6 || (v.fr.pw !== undefined && !int(v.fr.pw, 1e15)))) return false;
    const rk = this.realmRanks[this.realmRanks.length - 1].top;
    if (v.frl !== undefined && (!v.frl || typeof v.frl !== 'object' || !int(v.frl.w, 1e15) || !int(v.frl.rank, rk) || v.frl.rank < 1 || !int(v.frl.dmg) || !int(v.frl.q, this.quals.length - 1) || !int(v.frl.n, 9) || !int(v.frl.dust, 1e6))) return false;
    if (v.frd !== undefined && (!v.frd || typeof v.frd !== 'object' || !int(v.frd.w, 1e15) || !int(v.frd.rank, rk) || !int(v.frd.dmg) || !v.frd.items || typeof v.frd.items !== 'object' || Array.isArray(v.frd.items)
      || !Object.entries(v.frd.items).every(([k, n]) => ['titanKey', 'titanTorch', 'titanCard'].includes(k) && int(n, 99)))) return false;
    return true;
  }
};
Titans.shapes = Titans.forms.flatMap(two => Array.from({ length: 16 }, (_, j) => two[j % 2].slice(0, (j >> 1) + 1)));
if (typeof globalThis !== 'undefined') globalThis.Titans = Titans;

// ---------------------------------------------------------------------------------------------------- TITANS_UI
// Screen `titans` (light, full screen). Pages: shrine (the tablet of the chosen titan, side tools, Bag / Stat panel,
// titan strip), synth (Synthesize), tomb (Tomb Searching map), realm (Forgotten Realm hall, `.rl-v2` layout). Bottom
// tabs: Titan Shrine / Tomb Searching / Forgotten Realm. Placement: choose a stone in the Bag, Rotate, tap a cell.
let tiPage = 'shrine', tiTab = 'bag', tiSel = 'tortoise', tiPick = 0, tiRot = 0, tiFrom = 'home',
  tiSq = 3, tiSt = 1, tiSk = 0, tiIn = [], tiTimer = 0, tiBoss = 'w1', tiPq = 0, tiSmSel = [], tiSmQ = -1, tiNoTip = {};
const tiLv = () => globalThis.WonderProgress.level(S.xp);
const tiPow = () => stats().power;
const tiN = v => typeof fmt === 'function' ? (Math.abs(v) >= 100 || Number.isInteger(v) ? fmt(v) : (+v).toFixed(2).replace(/0$/, '').replace(/\.0$/, '')) : String(v);
const tiShort = v => v >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : v >= 1e4 ? +(v / 1e3).toFixed(1) + 'K' : tiN(v);
const TI_PCT = new Set(['accuracy', 'dodge', 'crit', 'critResistance', 'damageBonus', 'damageReduction', 'attackPercent', 'healthPercent', 'defensePercent']);
function tiLabel(k) { return ({ penetration: 'ARP', accuracy: 'Hit', elementalAttack: 'Elem ATK', elementalDefense: 'Elem DEF', attackPercent: 'ATK Bonus', healthPercent: 'HP Bonus', defensePercent: 'DEF Bonus' })[k] || (WonderGear.labels && WonderGear.labels[k]) || k; }
function tiVal(k, v) { return TI_PCT.has(k) ? tiN(v) + '%' : tiN(v); }
// atlas pictures: rune stones (8 kinds x 12 qualities), passives 4 x 3, tools 4 x 2, items 3 x 2
const tiIco = (k, q, cls = '') => `<i class="ti-ico ${cls}" style="background-image:url('${artPath('titan-pieces')}');background-position:${k / 7 * 100}% ${q / 11 * 100}%"></i>`;
const tiPas = (n, cls = '') => `<i class="ti-pas ${cls}" style="background-image:url('${artPath('titan-passives')}');background-position:${(n % 4) / 3 * 100}% ${Math.floor(n / 4) / 2 * 100}%"></i>`;
const tiTool = n => `<i class="ti-tl" style="background-image:url('${artPath('titan-tools')}');background-position:${(n % 4) / 3 * 100}% ${Math.floor(n / 4) * 100}%"></i>`;
const tiItem = n => `<i class="ti-it" style="background-image:url('${artPath('titan-items')}');background-position:${(n % 3) / 2 * 100}% ${Math.floor(n / 3) * 100}%"></i>`;
function tiShapeSvg(s, r = 0, col = '#8a6bd6') {
  const c = Titans.shape(s, r), w = Math.max(...c.map(p => p[0])) + 1, h = Math.max(...c.map(p => p[1])) + 1, u = 10, m = Math.max(w, h);
  return `<svg class="ti-shp" viewBox="0 0 ${m * u} ${m * u}" aria-hidden="true">${c.map(([x, y]) => `<rect x="${x * u + (m - w) * u / 2 + .8}" y="${y * u + (m - h) * u / 2 + .8}" width="${u - 1.6}" height="${u - 1.6}" rx="2" fill="${col}"/>`).join('')}</svg>`;
}
function tiMini(p) { // the shape on a 5 x 5 mini grid (item card)
  const c = Titans.shape(p.s, 0), set = new Set(c.map(([x, y]) => x + ',' + y)), col = Titans.quals[p.q].col;
  return `<div class="ti-mini">${Array.from({ length: 25 }, (_, i) => `<i style="${set.has((i % 5) + ',' + Math.floor(i / 5)) ? 'background:' + col : ''}"></i>`).join('')}</div>`;
}
function tiTile(p, extra = '', act = '', on = p.i === tiPick) {
  const Q = Titans.quals[p.q];
  return `<button class="ti-tile${on ? ' on' : ''}" style="--qc:${Q.col}" onclick="${act || `tiPickStone(${p.i})`}" aria-label="${esc(Titans.name(p))}">${denPlain}${tiIco(p.k, p.q)}${Q.mark ? `<em class="ti-mk">${Q.mark}</em>` : ''}<b class="ti-t">T${p.t}</b><small>Lv.${p.l}</small>${tiShapeSvg(p.s, 0, '#fff')}${extra}</button>`;
}
function titanOpen(page, from) { tiFrom = from || 'home'; tiPage = page || 'shrine'; Titans.data(S); if (!Titans.get(tiSel)) tiSel = Titans.list[0].id; go('titans'); }
function titanBack() { clearInterval(tiTimer); go(({ realms: 'realms', bag: 'cityBag', dungeons: 'dungeons', mustdo: 'mustdo' })[tiFrom] || 'home'); }
function tiGo(page) { tiPage = page; showTitans(); }
function showTitans() {
  Titans.data(S); clearInterval(tiTimer); titansRealmState();
  if (tiPage === 'tomb') return tiTomb();
  if (tiPage === 'realm') return tiRealm();
  if (tiPage === 'synth') return tiSynth();
  tiShrine();
}
function tiTop(title) {
  const v = Titans.data(S);
  return `<div class="ti-top"><button class="ti-back" data-back aria-label="Back" onclick="${tiPage === 'synth' ? "tiGo('shrine')" : 'titanBack()'}">‹</button><div class="ti-ribbon">${title}</div>
   <div class="ti-wallet"><span title="Titan Dust">${tiItem(0)}${tiShort(v.dust)}</span><span title="Rune Essence (Enhancement EXP)">${tiItem(1)}${tiShort(v.ch)}</span><span title="Rose Shards">${tiItem(2)}${tiShort(v.rs)}</span></div></div>`;
}
function tiNav() {
  const lv = tiLv(), t = Titans.compasses(S), rl = Titans.realmLeft(S);
  const b = (p, label, dot) => `<button class="${tiPage === p || (p === 'shrine' && tiPage === 'synth') ? 'on' : ''}" onclick="tiGo('${p}')">${denPlain}<span>${label}</span>${dot ? '<i class="ti-dot"></i>' : ''}</button>`;
  return `<div class="ti-nav">${b('shrine', 'Titan Shrine', Titans.canSummonAny(S, lv))}${b('tomb', 'Tomb Searching', t > 0)}${b('realm', 'Forgotten Realm', rl > 0)}</div>`;
}
// the tablet: stone cells (tinted per titan), the carving, the awakened painting when summoned, the stones
function tiTablet(t) {
  const g = Titans.grid(S, t.id), on = Titans.isOn(S, t.id), [c1, c2] = Titans.tints[t.tint];
  const cells = g.map((id, i) => {
    const x = i % 5, y = Math.floor(i / 5);
    if (id === -1) return `<b class="ti-c blk"></b>`;
    if (!id) return `<button class="ti-c" onclick="tiCell(${x},${y})" aria-label="Cell ${x + 1}, ${y + 1}">${denPlain}</button>`;
    const p = Titans.piece(S, id), same = (dx, dy) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < 5 && Y < 8 && g[Y * 5 + X] === id; };
    const Q = Titans.quals[p.q];
    return `<button class="ti-c st${same(0, -1) ? ' nt' : ''}${same(1, 0) ? ' nr' : ''}${same(0, 1) ? ' nb' : ''}${same(-1, 0) ? ' nl' : ''}" style="--qc:${Q.col}" onclick="tiCell(${x},${y})" aria-label="${esc(Titans.name(p))}">${denPlain}${tiIco(p.k, p.q)}${Q.mark && !same(-1, 0) && !same(0, -1) ? `<em class="ti-mk">${Q.mark}</em>` : ''}</button>`;
  }).join('');
  return `<div class="ti-tab${on ? ' on' : ''}${t.gold ? ' gold' : ''}" style="--t1:${c1};--t2:${c2}">
    <img class="ti-carve" src="${artPath('titan-carve-' + t.id)}" alt="">${on ? `<img class="ti-awake" src="${artPath('titan-' + t.id)}" alt="">` : ''}
    <div class="ti-grid">${cells}</div></div>`;
}
function tiNeedLine(t) {
  return Titans.progress(S, t.id).map(r => `<b class="${r.got >= r.n ? 'ok' : ''}" style="--qc:${Titans.quals[r.q].col}">${r.got}/${r.n} ${Titans.quals[r.q].name}</b>`).join(' + ');
}
function tiShrine() {
  const t = Titans.get(tiSel), v = Titans.data(S), lv = tiLv(), on = Titans.isOn(S, t.id), why = Titans.summonWhy(S, t.id, lv), meets = Titans.meets(S, t.id);
  if (tiPick && (!Titans.piece(S, tiPick) || Titans.where(S, tiPick))) tiPick = 0;
  const tool = (n, label, act, dot = false, dis = false) => `<button class="ti-tool" onclick="${act}" ${dis ? 'disabled' : ''}>${denPlain}${tiTool(n)}<span>${label}</span>${dot ? '<i class="ti-dot"></i>' : ''}</button>`;
  const free = Titans.free(S).sort((a, b) => b.q - a.q || b.t - a.t || b.l - a.l || a.k - b.k);
  const held = tiPick ? Titans.piece(S, tiPick) : null;
  const bag = `<div class="ti-held">${held ? `${tiIco(held.k, held.q, 'mid')}<span style="--qc:${Titans.quals[held.q].col}"><b>${esc(Titans.name(held))}</b><small>T${held.t} · Lv.${held.l} · tap a free cell</small></span>${tiShapeSvg(held.s, tiRot, Titans.quals[held.q].col)}<button class="ti-rot" onclick="tiRotate()" aria-label="Rotate">${denPlain}${tiTool(7)}<small>Rotate</small></button><button class="ti-sm" onclick="tiCard(${held.i})">${denPlain}Card</button>`
    : `<span class="ti-hint">Choose a rune stone, then tap the tablet · ${free.length} in the bag</span>`}</div>
    <div class="ti-bag">${free.length ? free.map(p => tiTile(p)).join('') : '<p class="ti-empty">No free rune stones. Search the tomb or challenge the Forgotten Realm.</p>'}</div>`;
  const view = Titans.view(S, t.id).filter(r => r.base || r.add);
  const plv = Titans.pasLv(S, t.id), pasList = [[t.gold ? 10 : 0, "Titan's Chorus"], ...t.pas.map(([k, , name]) => [Titans.pas[k].icon, name])];
  const stat = `<div class="ti-stat"><ul>${view.map(r => `<li><span>${tiLabel(r.k)}</span><b>${tiVal(r.k, r.base)}</b>${r.add ? `<em>+${tiVal(r.k, r.add)}</em>` : ''}</li>`).join('')}</ul>
    <div class="ti-pasrow">${pasList.map(([ic, name], j) => `<button class="ti-pb" onclick="tiPasCard('${t.id}',${j})" aria-label="${esc(name)}">${denPlain}${tiPas(ic)}<small>Lv.${plv}</small></button>`).join('')}</div></div>`;
  const strip = Titans.list.map(x => `<button class="ti-card${x.id === t.id ? ' on' : ''}${x.gold ? ' gold' : ''}" onclick="tiPickTitan('${x.id}')" aria-label="${esc(x.name)}">${denPlain}<img src="${artPath('titan-' + x.id)}" alt="" loading="lazy"><small>${esc(x.name.split(',')[0])}</small>${Titans.isOn(S, x.id) ? '<em class="ti-assist">Assist</em>' : Titans.meets(S, x.id) ? '<em class="ti-ready">Ready</em>' : ''}${Titans.dueOf(S, x.id, lv) ? '<i class="ti-dot"></i>' : ''}</button>`).join('');
  $('#main').innerHTML = `<section class="ti-room">${tiTop('Titan Shrine')}
   <div class="ti-stage">
    <div class="ti-side l">${tool(0, 'Preview', 'tiPreview()')}${tool(1, 'Enhance', 'tiEnhance()', free.concat(Titans.placed(S, t.id)).some(p => Titans.canLevel(S, p)))}${tool(2, 'Synthesize', "tiGo('synth')")}</div>
    <div class="ti-mid"><div class="ti-name"><b>${esc(t.name)}</b><small>${t.gold ? 'Elder Titan' : 'Titan'} · No. ${t.i + 1}</small></div>${tiTablet(t)}
     <p class="ti-need">${on ? meets ? '<b class="ok">Assisting ' + esc(S.name) + '</b> · ' : '<b class="low">Mix broken: complete it or Restore</b> · ' : meets ? '<b class="ok">Ready to summon</b> · ' : 'Place at least '}${tiNeedLine(t)}</p></div>
    <div class="ti-side r">${tool(3, 'Smelt', 'tiSmeltPop()')}${tool(4, 'Restore', `tiRestoreAsk('${t.id}')`, false, !on)}${tool(5, 'Quick Unequip', `tiClearAsk('${t.id}')`, false, !Titans.placed(S, t.id).length)}
     <button class="ti-tool sum${on ? ' off' : ''}" onclick="${on ? `tiCancel('${t.id}')` : `tiSummon('${t.id}')`}">${denPlain}${tiTool(6)}<span>${on ? 'Cancel Summon' : 'Summon'}</span>${!on && !why ? '<i class="ti-dot"></i>' : ''}</button>
     <button class="ti-slots" onclick="tiSlotPop()">${denPlain}Summoned <b>${v.on.length}/${Titans.slots(S)}</b>${Titans.slots(S) < Titans.slotLv.length ? '<i class="ti-plus">+</i>' : ''}${Titans.canUnlock(S, lv) ? '<i class="ti-dot"></i>' : ''}</button></div>
   </div>
   <div class="ti-panel"><div class="ti-tabs"><button class="${tiTab === 'bag' ? 'on' : ''}" onclick="tiTab='bag';showTitans()">${denPlain}Bag</button><button class="${tiTab === 'stat' ? 'on' : ''}" onclick="tiTab='stat';showTitans()">${denPlain}Stat</button></div>
    <div class="ti-body">${tiTab === 'stat' ? stat : bag}</div></div>
   <div class="ti-strip">${strip}</div>${tiNav()}</section>`;
  const st = document.querySelector?.('.ti-strip'), o = st?.querySelector?.('.on'); if (st && o) st.scrollLeft = o.offsetLeft - st.clientWidth / 2 + o.offsetWidth / 2;
}
function tiPickTitan(id) { tiSel = id; tiPick = 0; showTitans(); }
function tiPickStone(id) { if (tiPick === id) return tiCard(id); tiPick = id; tiRot = 0; tiTab = 'bag'; showTitans(); }
function tiRotate() { tiRot = (tiRot + 1) % 4; showTitans(); }
function tiCell(x, y) {
  const g = Titans.grid(S, tiSel), id = g[y * 5 + x];
  if (id > 0) return tiCard(id);
  if (!tiPick) { toast('Choose a rune stone in the Bag first'); return; }
  const r = Titans.place(S, tiSel, tiPick, x, y, tiRot);
  if (!r) { toast('It does not fit there: try another cell or Rotate'); return; }
  tiPick = 0; save(); showTitans();
  if (Titans.meets(S, tiSel) && !Titans.isOn(S, tiSel)) toast(Titans.get(tiSel).name.split(',')[0] + ' can be summoned!');
}
function tiClear(tid) { const n = Titans.clear(S, tid); save(); showTitans(); if (n) toast(n + ' rune stones back in the bag'); }
// a Notice card (Cancel / Confirm) with "No more tips during this login" (remembered per kind for this page load)
function tiAsk(kind, title, text, act) {
  if (tiNoTip[kind]) return act();
  tiPop(`<h3>${title}</h3><p class="ti-l c">${text}</p><label class="ti-tip"><input type="checkbox" onchange="tiNoTip['${kind}']=this.checked"><span>No more tips during this login</span></label>
   <div class="ti-acts"><button class="ti-btn" onclick="$('#modal').close()">${denPlain}Cancel</button><button class="ti-btn gold" id="tiOk">${denPlain}Confirm</button></div>`);
  document.getElementById('tiOk').onclick = () => { $('#modal').close(); act(); };
}
function tiClearAsk(tid) {
  if (!Titans.isOn(S, tid)) return tiClear(tid);
  tiAsk('clear', 'Notice', esc(Titans.get(tid).name.split(',')[0]) + ' is <b class="ok">summoned</b>. Cancel the summoning and take off all its rune stones?', () => tiClear(tid));
}
function tiRestoreAsk(tid) {
  const why = Titans.restoreWhy(S, tid); if (why) { toast(why); return; }
  tiAsk('restore', 'Notice', 'Put the rune stones back where they were at the <b class="ok">last summoning</b>?<br><small>(Restore works for summoned titans only)</small>', () => { const n = Titans.restore(S, tid); save(); showTitans(); toast(n + ' rune stones restored'); });
}
function tiSlotPop() {
  const n = Titans.slots(S), lv = tiLv(), v = Titans.data(S);
  if (n >= Titans.slotLv.length) { tiPop(`<h3>Summon Slots</h3><p class="ti-l c">All ${n} summon slots are open. Current summon count <b>${v.on.length}/${n}</b>.</p>`); return; }
  const need = Titans.slotCards[n], have = Titans.cards(S), why = Titans.unlockWhy(S, lv);
  tiPop(`<h3>Notice</h3><p class="ti-l c">Unlocking summon slot ${n + 1} takes ${need} Titan Summon Cards<br><b class="${lv >= Titans.slotLv[n] ? 'ok' : 'low'}">(from hero Lv. ${Titans.slotLv[n]})</b></p>
   <button class="ti-cardic" onclick="tiCardInfo()">${denPlain}<img src="${artPath('forge-titanCard')}" alt=""><b class="${have >= need ? '' : 'low'}">${have}/${need}</b></button>
   <p class="ti-l c">Current summon count <b>${v.on.length}/${n}</b></p>${why ? `<p class="ti-why">${why}</p>` : ''}
   <div class="ti-acts"><button class="ti-btn" onclick="$('#modal').close()">${denPlain}Cancel</button><button class="ti-btn gold" ${why ? 'disabled' : ''} onclick="tiUnlock()">${denPlain}Confirm</button></div>`);
}
function tiCardInfo() { toast('Titan Summon Card: drops in the Forgotten Realm (Fallen Titans 20%, Rune Wraiths 8%)'); }
function tiUnlock() { if (!Titans.unlock(S, tiLv())) { toast(Titans.unlockWhy(S, tiLv())); return; } save(); $('#modal').close(); showTitans(); toast('Summon slot ' + Titans.slots(S) + ' unlocked'); }
function tiSummon(tid) {
  const why = Titans.summonWhy(S, tid, tiLv()); if (why) { toast(why); return; }
  Titans.summon(S, tid, tiLv()); save(); showTitans(); const t = Titans.get(tid);
  resultShow({ title: 'Titan Awakened!', kicker: esc(t.name) + ' now assists ' + esc(S.name), win: true,
    body: `<div class="ti-won${t.gold ? ' gold' : ''}"><img src="${artPath('titan-' + tid)}" alt=""></div><p class="ti-wonp">Its stats, its rune stones and its passives count for ${esc(S.name)} while it is summoned.</p>`, buttons: [['Confirm', 'gold', '']] });
}
function tiCancel(tid) { Titans.cancel(S, tid); save(); showTitans(); toast('Summon cancelled'); }
function tiPop(html) { popup(`<div class="ti-pop">${html}</div>`); $('#modal').classList.add('bw-pop', 'ti-modal'); }
function tiPasCard(tid, j) {
  const t = Titans.get(tid), lv = Titans.pasLv(S, tid);
  const [name, ic, text] = j === 0 ? ["Titan's Chorus", t.gold ? 10 : 0, `All stats of every assisting titan +${tiN(Titans.pasVal(t.chorus, lv))}% (their rune stones included)`]
    : (([k, val, nm]) => [nm, Titans.pas[k].icon, `${S.name}'s ${Titans.pas[k].label} +${tiN(Titans.pasVal(val, lv))}${Titans.pas[k].pct ? '%' : ''}`])(t.pas[j - 1]);
  tiPop(`<div class="ti-pc">${tiPas(ic, 'big')}<div><b>${esc(name)}</b><em>Passive · Lv.${lv}</em></div></div><h4>Skill Description</h4><p class="ti-l">${esc(text)}</p>
   <h4>Activation</h4><p class="ti-l">Summon ${esc(t.name.split(',')[0])} to receive it. Lv. rises with the levels of its rune stones (Lv. 5 max, +${Titans.pasLvStep * 100}% a level).</p>`);
}
function tiPreview() {
  const Q = Titans.quals[tiPq], n = Math.max(...Titans.sizes[tiPq]);
  const forms = Titans.kinds.map((K, k) => { const c = Titans.shape(Titans.shapeIx(k, n, 0)), set = new Set(c.map(([x, y]) => x + ',' + y));
    return `<div class="ti-form"><div class="ti-mini">${Array.from({ length: 25 }, (_, i) => `<i style="${set.has((i % 5) + ',' + Math.floor(i / 5)) ? 'background:' + Q.col : ''}"></i>`).join('')}</div><small>${tiIco(k, tiPq)}${K.name} Rune</small></div>`; }).join('');
  tiPop(`<h3>Rune Form Preview</h3><div class="ti-forms">${forms}</div>
   <div class="ti-qpick">${Titans.quals.map((x, q) => `<button class="${q === tiPq ? 'on' : ''}" style="--qc:${x.col}" onclick="tiPq=${q};tiPreview()" aria-label="${x.name}">${denPlain}</button>`).join('')}</div>
   <p class="ti-note c"><b class="ti-qn" style="--qc:${Q.col}">${Q.name}</b>: ${Titans.sizes[tiPq].join(' or ')} cells · the higher the quality, the fewer cells a stone takes</p>
   <div class="ti-acts"><button class="ti-btn gold" onclick="$('#modal').close();tiGo('tomb')">${denPlain}Obtain</button></div>`);
}
// item card of one stone: base stat, Perfect Stat, shape on a 5 x 5 grid, actions
function tiCard(id) {
  const p = Titans.piece(S, id); if (!p) return; const Q = Titans.quals[p.q], K = Titans.kinds[p.k], at = Titans.where(S, id);
  const base = Titans.stat(p), pf = Titans.perfectOf(p);
  const btn = (label, act, cls = '') => `<button class="ti-btn ${cls}" onclick="$('#modal').close();${act}">${denPlain}${label}</button>`;
  tiPop(`<div class="ti-ch" style="--qc:${Q.col}">${tiIco(p.k, p.q, 'big')}<div><b>${esc(Titans.name(p))}</b><small>${Q.name} · T${p.t} · Lv.${p.l}</small><small>Rune Power ${tiN(Titans.power(p))}</small></div></div>
   <h4>Base Stats</h4><p class="ti-l">${Object.entries(base).map(([k, n]) => `${tiLabel(k)} <b>+${tiVal(k, n)}</b>`).join('')}</p>
   <h4>Perfect Stat</h4>${pf.length ? pf.map(l => `<p class="ti-l">${l.to === 'all' ? `All assisting titans' ${tiLabel(l.stat)}` : esc(S.name) + "'s " + tiLabel(l.stat)} <b>+${tiN(l.v)}${l.to === 'all' || TI_PCT.has(l.stat) ? '%' : ''}</b></p>`).join('') : '<p class="ti-l off">From Orange quality on</p>'}
   <div class="ti-cardrow">${tiMini(p)}<p class="ti-foot">T${p.t} ${K.name} Rune Stone · ${Titans.shape(p.s).length} cells${at ? '<br>On ' + esc(Titans.get(at.tid).name.split(',')[0]) + "'s tablet" : ''}</p></div>
   <div class="ti-acts">${at ? btn('Remove', `tiRemove(${id})`) : btn('Place', `tiPick=${id};tiRot=0;tiPage='shrine';showTitans()`, 'gold')}${btn('Enhance', `tiEnhance(${id})`)}${at ? '' : btn('Smelt', `tiSmeltOne(${id})`)}</div>`);
}
function tiRemove(id) { Titans.unplace(S, id); save(); showTitans(); }
// Enhancement pop-up: the stone in a rune circle, stats now -> next, EXP bar, Rune Essence owned / needed, Enhance (one
// level) and Quick Enhance (as far as the essence goes, up to the tier's cap), Tier-up at the cap, strip of stones
function tiEnhance(id, flash) {
  const all = Titans.placed(S, tiSel).concat(Titans.free(S).sort((a, b) => b.q - a.q || b.l - a.l));
  id = id || (all.find(p => Titans.canLevel(S, p)) || all[0] || {}).i; const p = Titans.piece(S, id);
  if (!p) { toast('No rune stones yet'); return; }
  const v = Titans.data(S), cap = Titans.cap(p), need = Titans.needExp(p.l), why = Titans.enhanceWhy(S, id), tw = Titans.tierWhy(S, id), tc = Titans.tierCost(p), Q = Titans.quals[p.q];
  const now = Titans.stat(p), nx = p.l < cap ? Titans.stat({ ...p, l: p.l + 1 }) : null;
  const strip = all.slice(0, 40).map(x => tiTile(x, Titans.canLevel(S, x) ? '<i class="ti-dot"></i>' : '', `tiEnhance(${x.i})`, x.i === id)).join('');
  tiPop(`<h3>Enhancement</h3><div class="ti-ering" style="--qc:${Q.col}">${tiIco(p.k, p.q, 'big')}${flash ? '<em class="ti-enhd">Enhanced</em>' : ''}<b>Lv.${p.l}</b></div>
   <p class="ti-l c"><b class="ti-qn" style="--qc:${Q.col}">${esc(Titans.name(p))}</b> · T${p.t}${p.t < Titans.maxTier ? ` · Reach Lv.${cap} to tier up` : ''}</p>
   <p class="ti-l c">${Object.entries(now).map(([k, n]) => `${tiLabel(k)} <b>${tiVal(k, n)}</b>${nx ? ` <em>→ ${tiVal(k, nx[k])}</em>` : ''}`).join('')}</p>
   ${p.l < cap ? `<div class="ti-bar"><i style="width:${Math.min(100, p.x / need * 100)}%"></i><span>${tiN(p.x)} / ${tiN(need)}</span></div><p class="ti-have">${tiItem(1)} Rune Essence <b class="${v.ch >= need - p.x ? '' : 'low'}">${tiN(v.ch)}</b> / ${tiN(need - p.x)}</p>` : ''}
   <div class="ti-acts">${p.l < cap ? `<button class="ti-btn gold" ${why ? 'disabled' : ''} onclick="tiEnh(${id},'all')">${denPlain}Quick Enhance</button><button class="ti-btn gold" ${why ? 'disabled' : ''} onclick="tiEnh(${id},'next')">${denPlain}Enhance</button>`
    : p.t < Titans.maxTier ? `<button class="ti-btn gold" ${tw ? 'disabled' : ''} onclick="tiTier(${id})">${denPlain}Tier-up · ${tiItem(0)}${tiN(tc)}</button>` : '<b class="ok">Fully enhanced</b>'}</div>
   ${why && p.l < cap ? `<p class="ti-why">${why}</p>` : tw && p.l >= cap && p.t < Titans.maxTier ? `<p class="ti-why">${tw}</p>` : ''}
   <p class="ti-note c">Smelting an enhanced stone gives all its Enhancement EXP back.</p><div class="ti-estrip">${strip}</div>`);
}
// a short power flash over the room: "Power +N" (one-shot)
function tiFlash(gain) {
  if (!(gain > 0)) return; const room = document.querySelector?.('.ti-room') || document.body; const e = document.createElement('div');
  e.className = 'ti-flash'; e.innerHTML = `<span>Power</span><b>+${fmt(Math.round(gain))}</b>`; room.appendChild(e); setTimeout(() => e.remove(), 1700);
}
function tiEnh(id, n) {
  const before = tiPow(), up = Titans.enhance(S, id, n); save(); showTitans(); tiEnhance(id, up > 0);
  if (up) tiFlash(tiPow() - before); else toast('EXP added');
}
function tiTier(id) {
  if (!Titans.tierUp(S, id)) { toast(Titans.tierWhy(S, id)); return; } save(); $('#modal').close(); showTitans(); const p = Titans.piece(S, id);
  resultShow({ title: 'Tier Up!', kicker: esc(Titans.name(p)) + ' · T' + p.t + ' · levels up to ' + Titans.cap(p), win: true, body: `<div class="ti-won small" style="--qc:${Titans.quals[p.q].col}">${tiIco(p.k, p.q, 'big')}</div>`, buttons: [['Confirm', 'gold', '']] });
}
function tiSmeltPop() {
  const v = Titans.data(S), free = Titans.free(S).sort((a, b) => a.q - b.q || a.l - b.l || a.i - b.i);
  tiSmSel = tiSmSel.filter(id => free.some(p => p.i === id));
  const got = tiSmSel.reduce((a, id) => a + Titans.smeltValue(Titans.piece(S, id)), 0);
  const opts = [['-1', 'Clear selection']].concat(Titans.quals.slice(0, 6).map((Q, q) => [String(q), Q.name + ' or below']));
  const cells = free.map(p => { const on = tiSmSel.includes(p.i), Q = Titans.quals[p.q];
    return `<button class="ti-tile sm${on ? ' sel' : ''}" style="--qc:${Q.col}" onclick="tiSmTap(${p.i})" aria-label="${esc(Titans.name(p))}">${denPlain}${tiIco(p.k, p.q)}${Q.mark ? `<em class="ti-mk">${Q.mark}</em>` : ''}<b class="ti-t">T${p.t}</b><small>Lv.${p.l}</small>${on ? '<i class="ti-tick">✓</i>' : ''}</button>`; }).join('');
  tiPop(`<h3>Smelt</h3><div class="ti-smbar"><select class="ti-pill" onchange="tiSmFilter(+this.value)">${opts.map(([val, label]) => `<option value="${val}" ${+val === tiSmQ ? 'selected' : ''}>${label}</option>`).join('')}</select>
    <button class="ti-q" onclick="tiSmRules()" aria-label="Rules">${denPlain}?</button>
    <label class="ti-tip"><input type="checkbox" ${Number.isInteger(v.au) ? 'checked' : ''} onchange="tiAutoSmelt(this.checked)"><span>Automatic Smelt${Number.isInteger(v.au) ? ' · ' + Titans.quals[v.au].name + ' or below' : ''}</span></label></div>
   <div class="ti-smgrid">${cells || '<p class="ti-empty">No rune stones in the bag (stones on a tablet cannot be smelted).</p>'}</div>
   <p class="ti-have c">Smelt to get ${tiItem(1)} <b>${tiN(v.ch)}</b>${got ? ` <em>+ ${tiN(got)}</em>` : ''}</p>
   <div class="ti-acts"><button class="ti-btn gold" ${tiSmSel.length ? '' : 'disabled'} onclick="tiSmeltGo()">${denPlain}Smelt${tiSmSel.length ? ' · ' + tiSmSel.length : ''}</button></div>`);
}
function tiSmTap(id) { const k = tiSmSel.indexOf(id); if (k >= 0) tiSmSel.splice(k, 1); else tiSmSel.push(id); tiSmeltPop(); }
function tiSmFilter(q) { tiSmQ = q; tiSmSel = q < 0 ? [] : Titans.smeltUpTo(S, q); tiSmeltPop(); }
function tiAutoSmelt(on) { Titans.setAuto(S, on ? Math.max(0, Math.min(Titans.autoMax, tiSmQ < 0 ? 1 : tiSmQ)) : null); save(); tiSmeltPop(); }
function tiSmRules() { toast('Smelt turns bag stones into Rune Essence, the Enhancement EXP. Enhanced stones give all their EXP back. Automatic Smelt smelts new stones up to the chosen quality (Orange at most) as they drop.'); }
function tiSmeltGo() { const n = tiSmSel.length, got = Titans.smelt(S, tiSmSel); if (!got) return; if (tiSmSel.includes(tiPick)) tiPick = 0; tiSmSel = []; save(); showTitans(); tiSmeltPop(); toast(n + ' stones smelted · +' + fmt(got) + ' Rune Essence'); }
function tiSmeltOne(id) { tiSmSel = [id]; tiSmeltPop(); }
// Synthesize: quality list (with tiers), target in a rune circle, ten places (the needed ones open), kinds grid
const TI_SYN_STONES = 6; // stone places on the Synthesize page (the needed ones open)
function tiSynth() {
  const sp = Titans.synth(tiSq), v = Titans.data(S), cand = Titans.synthInputs(S, tiSq, tiSt);
  tiIn = tiIn.filter(id => cand.some(p => p.i === id)).slice(0, sp.n);
  const why = Titans.synthWhy(S, tiSq, tiSt, tiIn);
  const dot = '<i class="ti-dot"></i>', can = (q, t) => Titans.synthCount(S, q, t) > 0;
  const qlist = Titans.quals.map((Q, q) => q ? `<button class="ti-ql${q === tiSq ? ' on' : ''}" style="--qc:${Q.col}" onclick="tiSq=${q};tiIn=[];showTitans()">${denPlain}<span>${Q.name}</span>${[1, 2, 3].some(t => can(q, t)) ? dot : ''}</button>${q === tiSq ? `<div class="ti-tiers">${[1, 2, 3].map(t => `<button class="${t === tiSt ? 'on' : ''}" onclick="tiSt=${t};tiIn=[];showTitans()">${denPlain}T${t}${can(q, t) ? dot : ''}</button>`).join('')}</div>` : ''}` : '').join('');
  const crafts = Titans.synthCount(S, tiSq, tiSt);
  const lockPl = `<b class="ti-pl lock"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="2.5" y="7" width="11" height="8" rx="2" fill="currentColor"/></svg></b>`;
  // material row (4 places: Rose Shards when needed, the rest locked) over the stone row (6 places, the needed ones open)
  const mats = sp.shard ? `<b class="ti-pl full mat${v.rs >= sp.shard ? '' : ' short'}" title="Rose Shards">${tiItem(2)}<em>${tiN(v.rs)}/${sp.shard}</em></b>` + lockPl.repeat(3) : '';
  const places = Array.from({ length: TI_SYN_STONES }, (_, k) => {
    if (k >= sp.n) return lockPl;
    const id = tiIn[k], p = id && Titans.piece(S, id);
    return p ? `<button class="ti-pl full" style="--qc:${Titans.quals[p.q].col}" onclick="tiIn.splice(${k},1);showTitans()">${denPlain}${tiIco(p.k, p.q)}</button>` : `<button class="ti-pl" onclick="tiAdd()">${denPlain}+</button>`;
  }).join('');
  const kinds = Titans.kinds.map((K, k) => `<button class="ti-kd${k === tiSk ? ' on' : ''}" style="--qc:${Titans.quals[tiSq].col}" title="Can be made ${crafts} times" onclick="tiSk=${k};showTitans();tiSynCard(${k})">${denPlain}${tiIco(k, tiSq)}<small>${K.name}</small><b class="${crafts ? 'ok' : ''}">${crafts}</b></button>`).join('');
  $('#main').innerHTML = `<section class="ti-room syn">${tiTop('Synthesize')}
   <div class="ti-syn"><div class="ti-qcol">${qlist}</div>
    <div class="ti-work"><button class="ti-circle" style="--qc:${Titans.quals[tiSq].col}" aria-label="Result details" onclick="tiSynCard(${tiSk})">${denPlain}${tiIco(tiSk, tiSq, 'big')}</button>
     <b class="ti-tname ti-qn" style="--qc:${Titans.quals[tiSq].col}">${Titans.quals[tiSq].name} ${Titans.kinds[tiSk].name} Rune · T${tiSt}</b>
     <p class="ti-rate"><span class="${tiIn.length >= sp.n ? 'ok' : 'low'}">At least ${sp.n} ${Titans.quals[sp.from].name} T${tiSt} stones (${tiIn.length}/${sp.n})</span> · Success rate <b>100%</b></p>
     ${mats ? `<div class="ti-places mats">${mats}</div>` : ''}<div class="ti-places stones">${places}</div>
     <div class="ti-acts"><button class="ti-btn" onclick="tiAdd(true)">${denPlain}Add</button><button class="ti-btn gold${why ? ' pale' : ''}" ${why ? 'disabled' : ''} onclick="tiSyn()">${denPlain}Synthesize</button></div>
     ${why ? `<p class="ti-why">${why}</p>` : ''}
     <h4>Choose the kind <small>${cand.length} ${Titans.quals[sp.from].name} T${tiSt} stones free · each kind can be made ${crafts}×</small></h4><div class="ti-kinds">${kinds}</div></div></div>${tiNav()}</section>`;
}
// the stone a synthesis would make (Lv.1): base stats, Perfect Stat, the forms it can take; tap a kind or the circle
function tiSynCard(k) {
  const q = tiSq, t = tiSt, Q = Titans.quals[q], K = Titans.kinds[k], forms = Titans.synthForms(k, q);
  const p = { i: 0, k, q, t, l: 1, x: 0, s: forms[0] }, base = Titans.stat(p), pf = Titans.perfectOf(p);
  tiPop(`<div class="ti-ch" style="--qc:${Q.col}">${tiIco(k, q, 'big')}<div><b>${esc(Titans.name(p))}</b><small>${Q.name} · T${t} · Lv.1</small><small>Rune Power ${tiN(Titans.power(p))}</small></div></div>
   <h4>Base Stats</h4><p class="ti-l">${Object.entries(base).map(([a, n]) => `${tiLabel(a)} <b>+${tiVal(a, n)}</b>`).join('')}</p>
   <h4>Perfect Stat</h4>${pf.length ? pf.map(l => `<p class="ti-l">${l.to === 'all' ? `All assisting titans' ${tiLabel(l.stat)}` : esc(S.name) + "'s " + tiLabel(l.stat)} <b>+${tiN(l.v)}${l.to === 'all' || TI_PCT.has(l.stat) ? '%' : ''}</b></p>`).join('') : '<p class="ti-l off">From Orange quality on</p>'}
   <h4>Rune Form${forms.length > 1 ? ` <small>one of ${forms.length}, drawn when it is made</small>` : ''}</h4><div class="ti-cardrow c">${forms.slice(0, 4).map(s => tiMini({ ...p, s })).join('')}</div>
   <p class="ti-foot">Synthesis · T${t} ${K.name} Rune Stone</p>`);
}
function tiAdd(all) { const sp = Titans.synth(tiSq), cand = Titans.synthInputs(S, tiSq, tiSt).filter(p => !tiIn.includes(p.i)); if (!cand.length) { toast('No free ' + Titans.quals[sp.from].name + ' T' + tiSt + ' stones'); return; } for (const p of cand) { if (tiIn.length >= sp.n) break; tiIn.push(p.i); if (!all) break; } showTitans(); }
function tiSyn() {
  const p = Titans.synthesize(S, tiSq, tiSt, tiSk, tiIn); if (!p) { toast(Titans.synthWhy(S, tiSq, tiSt, tiIn)); return; } tiIn = []; save(); showTitans();
  resultShow({ title: 'Synthesized!', kicker: esc(Titans.name(p)) + ' · T' + p.t, win: true, body: `<div class="ti-won small" style="--qc:${Titans.quals[p.q].col}">${tiIco(p.k, p.q, 'big')}</div><div class="ti-cardrow c">${tiMini(p)}</div>`, buttons: [['Confirm', 'gold', ''], ['Place it', 'violet', `tiPick=${p.i};tiRot=0;tiGo('shrine')`]] });
}
// Tomb Searching (second look, 2026-12-02): the sunken temple map `titan-tomb2` (shown down to TZ_SHOW of its height, the
// foliage under it is cut), five chamber plates, a gold path from the hero (face token) to the lit chamber, the level card,
// Preview / Dust Shop / ?, then Exploring (torch / prisms -> Grand Hall) | Open all (N) | Tomb Chamber (one chest) with the
// Auto and Skip boxes (both on by default, kept in S.titans.tc). Open all = every compass at once, one merged result.
const TZ_SHOW = .853, TZ_STEP = 16;   // share of the painting shown; walk ms per % of the map
let tzBusy = false;
const tzY = y => y / TZ_SHOW;
const tzPts = list => list.map(([x, y]) => x + ',' + tzY(y).toFixed(2)).join(' ');
const tzPath = list => list.length > 1 ? ['tz-glow', 'tz-gold', 'tz-line'].map(c => `<polyline class="${c}" points="${tzPts(list)}"/>`).join('') : '';
function tzFace() { const f = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; if (!f) setTimeout(() => tzFaceRetry(0), 400); return `<img src="${f || artPath('reina-avatar')}" alt="">`; }
function tzFaceRetry(k) { if (screen !== 'titans' || tiPage !== 'tomb' || k > 8) return; const u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : '', img = document.querySelector('.tz-me img'); if (u && img) { img.src = u; return; } setTimeout(() => tzFaceRetry(k + 1), 500); }
function tiTomb() {
  const c = Titans.tc(S), L = Titans.tombLv(S), tor = Titans.torches(S), comp = Titans.compasses(S), free = Titans.freeLeft(S), top = Titans.quals[Titans.tombTop(S)];
  const auto = Titans.opt(S, 'auto'), skip = Titans.opt(S, 'skip'), canJump = c.a < Titans.jumpTo, why = Titans.jumpWhy(S);
  const here = c.h < 0 ? Titans.tombEntry : Titans.chambers[c.h];
  const plates = Titans.chambers.map((x, i) => `<button class="tz-ch${i === c.a ? ' lit' : ''}" style="left:${x.x}%;top:${tzY(x.y) + 5.2}%" onclick="tzChamber(${i})" aria-label="${x.name}">${denPlain}${i === c.a ? '<em>Lit now</em>' : ''}<b>${x.name}</b></button>`).join('');
  const route = Titans.route(c.h, c.a);
  $('#main').innerHTML = `<section class="ti-room tz">${tiTop('Tomb Searching')}
   <div class="tz-stage" style="--tzbg:url('${artPath('titan-tomb2')}')"><div class="tz-map" id="tzMap"><img src="${artPath('titan-tomb2')}" alt="">
     <svg class="tz-path" viewBox="0 0 100 100" preserveAspectRatio="none">${tzPath(route)}</svg>
     <i class="tz-ring" style="left:${Titans.chambers[c.a].x}%;top:${tzY(Titans.chambers[c.a].y)}%"></i>${plates}
     <i class="tz-me" id="tzMe" style="left:${here.x}%;top:${tzY(here.y)}%">${tzFace()}</i></div>
    <div class="tz-hud"><button class="tz-lv" onclick="tzLvPop()" aria-label="Exploration level">${denPlain}<b>${L.lv}</b><small>Level</small></button>
     <div class="tz-info"><p>${Titans.lit(S).name} can yield up to <b class="tz-q" style="--qc:${top.col}">${top.name}</b> runes</p>
      <div class="tz-bar"><i style="width:${L.need ? L.exp / L.need * 100 : 100}%"></i><span>${L.need ? tiN(L.exp) + ' / ' + tiN(L.need) + ' EXP' : 'Max level'}</span></div></div></div>
    <div class="tz-side"><button class="tz-pill" onclick="tzPreview()">${denPlain}${tiTool(0)}<span>Preview</span></button><button class="tz-pill" onclick="tiShopPop()">${denPlain}${tiItem(0)}<span>Dust Shop</span></button></div>
    <button class="tz-help" onclick="tzRules()" aria-label="Rules">${denPlain}?</button></div>
   <p class="tz-hint">Tap Open: each compass opens a chest of runes</p>
   <div class="tz-ctl">
    <div class="tz-col"><button class="tz-cnt" onclick="tzItem('titanTorch')" aria-label="Ember Torch">${denPlain}${tiItem(5)}<b class="${tor ? '' : 'none'}">${tor}</b>/1</button>
     <button class="tz-btn" ${canJump && !why ? '' : 'disabled'} onclick="tzJump()">${denPlain}<span>Exploring</span><small>${canJump ? (tor ? '1 torch' : Titans.jumpPrice + ' prisms') + ' → Grand Hall' : 'Grand Hall or further'}</small></button>
     <label class="tz-box"><input type="checkbox" ${auto ? 'checked' : ''} onchange="Titans.setOpt(S,'auto',this.checked);save()"><span>Auto to Grand Hall</span></label></div>
    <div class="tz-col mid"><button class="tz-all" ${comp ? '' : 'disabled'} onclick="tzOpenAll()">${denPlain}<span>Open all (${comp})</span>${comp ? '<i class="tz-dot"></i>' : ''}</button>
     <small class="tz-sub">${auto ? `Torches first, then ${Titans.jumpPrice} prisms a jump` : 'No jumps: chests where the light is'}</small></div>
    <div class="tz-col"><button class="tz-cnt" onclick="tzItem('titanKey')" aria-label="Seeker's Compass">${denPlain}${tiItem(3)}<b class="${comp ? 'ok' : 'none'}">${comp}</b>/1${free ? `<em>${free} free</em>` : ''}</button>
     <button class="tz-btn gold" ${comp ? '' : 'disabled'} onclick="tzOpen()">${denPlain}<span>Tomb Chamber</span><small>open 1 chest</small></button>
     <label class="tz-box"><input type="checkbox" ${skip ? 'checked' : ''} onchange="Titans.setOpt(S,'skip',this.checked);save()"><span>Skip</span></label></div>
   </div>${tiNav()}</section>`;
}
// the hero walks the walkway point by point (Skip off)
function tzWalk(pts, done) {
  const me = document.getElementById?.('tzMe'); if (!me || pts.length < 2) return done();
  let i = 1; const step = () => {
    if (i >= pts.length || !me.isConnected) return done();
    const [x0, y0] = pts[i - 1], [x, y] = pts[i], ms = Math.max(120, Math.hypot(x - x0, y - y0) * TZ_STEP);
    me.style.transition = `left ${ms}ms linear, top ${ms}ms linear`; me.style.left = x + '%'; me.style.top = tzY(y) + '%'; i++; setTimeout(step, ms);
  };
  me.classList.add('walk'); step();
}
function tzBurst(c) {
  const m = document.getElementById?.('tzMap'); if (!m) return; const ch = Titans.chambers[c], b = document.createElement('i');
  b.className = 'tz-burst'; b.style.left = ch.x + '%'; b.style.top = tzY(ch.y) + '%'; m.appendChild(b);
}
function tzJump() {
  if (tzBusy) return; const j = Titans.jump(S); if (!j) { toast(Titans.jumpWhy(S)); return; }
  save(); showTitans(); toast('Grand Hall lit' + (j.torch ? ' · 1 Ember Torch used' : ' · ' + j.prisms + ' prisms'));
}
function tzOpen() {
  if (tzBusy) return; if (Titans.compasses(S) < 1) { toast("No Seeker's Compass left"); return; }
  let jump = null; if (Titans.opt(S, 'auto') && !Titans.jumpWhy(S)) jump = Titans.jump(S);
  const c = Titans.tc(S), route = Titans.route(c.h, c.a), r = Titans.open(S); if (!r) { toast('No compass'); return; }
  tiTick(1, 'tomb'); save();
  const show = () => { tzBusy = false; showTitans(); tzResult({ runs: 1, got: r.got, dust: r.dust, exp: r.exp, lv0: r.lv0, lv1: r.lv1, jumps: jump ? 1 : 0, torches: jump && jump.torch ? 1 : 0, prisms: jump ? jump.prisms : 0, cs: Titans.chambers.map((_, i) => i === r.c ? 1 : 0) }); };
  if (Titans.opt(S, 'skip') || !document.getElementById?.('tzMe')) return show();
  tzBusy = true;
  if (jump) { const s = document.querySelector('.tz-path'), lit = document.querySelectorAll('.tz-ch');
    if (s) s.innerHTML = tzPath(route); lit.forEach((b, i) => { b.classList.toggle('lit', i === r.c); b.querySelector('em')?.remove(); if (i === r.c) b.insertAdjacentHTML('afterbegin', '<em>Lit now</em>'); }); const g = document.querySelector('.tz-ring'); if (g) { g.style.left = Titans.chambers[r.c].x + '%'; g.style.top = tzY(Titans.chambers[r.c].y) + '%'; } }
  tzWalk(route, () => { tzBurst(r.c); setTimeout(show, 650); });
}
function tzOpenAll() {
  if (tzBusy) return; const r = Titans.openAll(S, Titans.opt(S, 'auto'));
  if (!r.runs) { toast("No Seeker's Compass left"); return; }
  tiTick(r.runs, 'tomb'); save(); showTitans(); tzResult(r);
}
// stones grouped by kind + quality; smelted ones (Automatic Smelt / full bag) as one essence line
function tzGains(got) {
  const m = new Map(); let sm = 0;
  for (const p of got) { if (p.sm) { sm += p.sm; continue; } const k = p.q * 8 + p.k; m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((a, b) => b[0] - a[0]).map(([k, n]) => { const q = Math.floor(k / 8), kk = k % 8;
    return `<span class="ti-gain" style="--qc:${Titans.quals[q].col}">${tiIco(kk, q)}${n > 1 ? `<em class="tz-n">×${n}</em>` : ''}<small>${Titans.quals[q].name} ${Titans.kinds[kk].name}</small></span>`; }).join('')
    + (sm ? `<span class="ti-gain">${tiItem(1)}<small>Smelted +${fmt(sm)}</small></span>` : '');
}
function tzResult(r) {
  const lit = Titans.lit(S), where = Titans.chambers.map((x, i) => r.cs[i] ? `${x.name}${r.cs[i] > 1 ? ' ×' + r.cs[i] : ''}` : '').filter(Boolean).join(' · ');
  const best = r.got.reduce((a, p) => Math.max(a, p.q), 0);
  resultShow({ title: r.runs > 1 ? r.runs + ' Chests Opened!' : 'Chest Opened!', kicker: esc(where), win: true,
    body: `<div class="ti-gains tz-gains">${tzGains(r.got)}<span class="ti-gain">${tiItem(0)}<small>+${fmt(r.dust)} dust</small></span><span class="ti-gain tz-exp"><b>EXP</b><small>+${fmt(r.exp)} Exploration</small></span></div>
     ${r.lv1 > r.lv0 ? `<p class="ti-wonp tz-up">Exploration Lv. ${r.lv0} → <b>${r.lv1}</b>!</p>` : ''}
     ${r.jumps ? `<p class="ti-wonp">Grand Hall lit ${r.jumps}×${r.torches ? ' · ' + r.torches + ' Ember Torch' + (r.torches > 1 ? 'es' : '') : ''}${r.prisms ? ' · ' + r.prisms + ' prisms' : ''}</p>` : ''}
     <p class="ti-wonp">Now lit: <b>${lit.name}</b>${best >= 3 ? ' · a fine haul!' : ''}</p>`,
    buttons: [['Confirm', 'gold', ''], ['To the Shrine', 'violet', "tiGo('shrine')"]] });
}
function tzChamber(i) {
  const x = Titans.chambers[i], c = Titans.tc(S), q = Titans.quals[Titans.tombTop(S, i)], capped = Titans.tombTop(S, i) < x.top;
  tiPop(`<h3>${x.name}</h3><p class="tz-txt">${i === c.a ? '<b class="tz-ok">Lit now</b>: the next chest opens here.' : 'Not lit now. The light moves after every chest.'}</p>
   <p class="tz-txt">A chest: <b>${x.n}</b> rune stone${x.n > 1 ? 's' : ''}, up to <b class="tz-q" style="--qc:${q.col}">${q.name}</b>, <b>${x.exp}</b> Exploration EXP, <b>${x.dust}</b> Titan Dust.</p>
   ${capped ? `<p class="tz-txt">${Titans.quals[x.top].name} stones here from Exploration Lv. ${[3, 5][x.top - 3] || ''}.</p>` : ''}`);
}
function tzPreview() {
  const lvq = Titans.tombCap(Titans.tombLv(S).lv);
  const sec = i => { const x = Titans.chambers[i], q = x.top, Q = Titans.quals[q];
    return `<div class="tz-psec" style="--qc:${Q.col}"><h4>${x.name} Chest · <b>${Q.name}</b>${q > lvq ? ` <small>from Exploration Lv. ${q === 3 ? 3 : 5}</small>` : ''}</h4><div class="tz-pgrid">${Titans.kinds.map((K, k) => `<span>${tiIco(k, q)}<em>T1</em><small>${K.name} Rune</small></span>`).join('')}</div></div>`; };
  tiPop(`<h3>Chest Preview</h3>${[2, 3, 4].map(sec).join('')}<p class="ti-note c">Mossy Wing and Front Court chests hold White and Blue stones. Every chest can also give one quality lower.</p>`);
}
function tzRules() {
  const ch = Titans.chambers;
  tiPop(`<h3>Tomb Searching</h3><div class="tz-rules">
   <p><b>1.</b> One chamber of the sunken temple is lit. A Seeker's Compass opens its chest: rune stones and Exploration EXP every time.</p>
   <p><b>2.</b> Exploration EXP per chest: ${ch.map(x => `${x.name} ${x.exp}`).join(', ')}. EXP raises the Exploration Level.</p>
   <p><b>3.</b> A higher Exploration Level lets more titans awaken (later titans need Lv. 2 ... 9) and raises the best quality a chest can give.</p>
   <p><b>4.</b> After each chest the light moves to the next chamber, back to the previous one, or stays.</p>
   <p><b>5.</b> While the Mossy Wing or the Front Court is lit, Exploring lights the Grand Hall at once for ${Titans.jumpPrice} prisms.</p>
   <p><b>6.</b> An Ember Torch does the same for free and is always used first.</p>
   <p><b>Open all</b> uses every compass in one go (with "Auto to Grand Hall" it jumps first whenever it can). ${Titans.freeDaily} chests a day are free (00:00 UTC).</p></div>`);
}
function tzItem(id) {
  const it = WonderGear.bagItemById[id], n = Titans.bag(S, id), free = id === 'titanKey' ? Titans.freeLeft(S) : 0;
  tiPop(`<div class="tz-icard"><img src="${artPath('forge-' + id)}" alt=""><div><b>${esc(it.name)}</b><small>Usable at: any level</small><small>Type: <em>Tomb Searching Item</em></small></div></div>
   <h4>Item Description</h4><p class="ti-l">${esc(it.text)}</p><p class="ti-l">Owned: <b>${n}</b>${free ? ` · free chests today: <b>${free}</b>` : ''}</p>
   <div class="ti-acts"><button class="ti-btn" onclick="tiShopPop()">${denPlain}${tiItem(0)}Dust Shop</button></div>`);
}
function tzLvPop() {
  const L = Titans.tombLv(S), rows = [];
  for (let lv = 1; lv <= Titans.tombMaxLv; lv++) { const ts = Titans.list.filter(t => Titans.awakenLv(t.i) === lv), q = Titans.quals[Titans.tombCap(lv)];
    rows.push(`<div class="ti-rrow${lv === L.lv ? ' me' : ''}"><b class="ti-no">${lv}</b><span><b>${ts.length ? ts.map(t => esc(t.name.split(',')[0])).join(', ') : '—'}</b><small>chests up to <b class="tz-q" style="--qc:${q.col}">${q.name}</b></small></span></div>`); }
  tiPop(`<h3>Exploration Level ${L.lv}</h3><p class="ti-note">Titans that can awaken from each level, and the best chest quality.</p><div class="ti-rows">${rows.join('')}</div>`);
}
function tiGain(p) { return `<span class="ti-gain${p.sm ? ' smelted' : ''}" style="--qc:${Titans.quals[p.q].col}">${tiIco(p.k, p.q)}<small>${p.sm ? 'Smelted +' + fmt(p.sm) : Titans.quals[p.q].name + ' ' + Titans.kinds[p.k].name}</small></span>`; }
function tiTick(n, key = 'titans') { try { if (typeof trailTick === 'function') trailTick(key, n); } catch { } }
function tiShopPop() {
  const v = Titans.data(S), ic = w => w.q !== undefined ? tiIco(0, w.q) : w.ch ? tiItem(1) : w.rs ? tiItem(2) : w.torch ? tiItem(5) : tiItem(3);
  tiPop(`<h3>Dust Shop</h3><p class="ti-have">${tiItem(0)} Titan Dust <b>${tiN(v.dust)}</b> · restocks 00:00 UTC</p><div class="ti-rows">${Titans.shop.map(w => { const left = Titans.shopLeft(S, w.id);
    return `<div class="ti-rrow">${ic(w)}<span><b>${w.name}</b><small>${w.q !== undefined ? 'random kind and shape · ' : ''}${left}/${w.day} left today</small></span><button class="ti-btn" ${left > 0 && v.dust >= w.dust ? '' : 'disabled'} onclick="tiBuy('${w.id}')">${denPlain}${w.dust} dust</button></div>`; }).join('')}</div>`);
}
function tiBuy(id) { const r = Titans.shopBuy(S, id); if (!r) { toast('Not now'); return; } save(); tiShopPop(); toast(r.p ? Titans.name(r.p) + ' added' : 'Bought'); }
// Forgotten Realm: a boss hall like the hunting halls (`.rl-v2` layout): six foes in two tiers, timed windows
function tiRealmClock(ms) { const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3); return d ? d + 'd ' + h + 'h' : (h ? h + 'h ' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); }
function tiRealm() {
  const now = Date.now(), w = Titans.realmWin(now), f = Titans.realm(S, now), left = Titans.realmLeft(S, now), pw = tiPow();
  const B = Titans.bosses.find(b => b.id === tiBoss) || Titans.bosses[0], need = Titans.bossNeed(B, pw * .8), L = Titans.realmLoot[B.tier];
  const side = (icon, label, act) => `<button class="rl-ic" onclick="${act}">${denPlain}<i>${icon}</i><span>${label}</span></button>`;
  const cards = Titans.bosses.map(b => `<button class="rl-bc ${b.id === B.id ? 'on' : ''}" onclick="tiBoss='${b.id}';showTitans()">${denPlain}<i class="rl-tag ${b.tier === 'fallen' ? 'red' : 'vio'}">${b.tier === 'fallen' ? 'Fallen Titan' : 'Rune Wraith'}</i>
    <span class="rl-dia"><img src="${artPath(b.art)}" alt=""></span><i class="rl-lv">Lv.${b.lv}</i><b>${esc(b.name.replace(/^(Fallen Titan|Rune Wraith of) /, ''))}</b><em class="${w.open ? 'ready' : 'wait'}">${w.open ? 'Calm' : 'Not risen'}</em></button>`).join('');
  const rew = L.odds.map(([q]) => `<span class="rl-rt" style="--rarity:${Titans.quals[q].col}" title="${Titans.quals[q].name} rune stone">${tiIco(B.tier === 'fallen' ? 0 : 1, q)}<b>T1</b></span>`).join('') + `<span class="rl-rt" title="Rune Essence">${tiItem(1)}<b>${tiShort(L.ch)}</b></span>` + (L.rs ? `<span class="rl-rt" title="Rose Shards">${tiItem(2)}<b>${L.rs}</b></span>` : '');
  $('#main').innerHTML = `<section class="rl-room rl-v2 ti-realm" style="--rlbg:url('${artPath('titan-tomb')}')">
   <div class="rl-top"><button data-back aria-label="Back" onclick="titanBack()">‹</button><div class="rl-ribbon">Forgotten Realm</div>
    <span class="rl-chip">${tiItem(1)}${tiShort(Titans.data(S).ch)}</span><span class="rl-chip">${tiItem(2)}${tiShort(Titans.data(S).rs)}</span></div>
   <div class="rl-stage"><img class="rl-boss" src="${artPath(B.art)}" alt="">
    <div class="rl-head"><h2>${esc(B.name)} · Lv.${B.lv}</h2><p>HP <b class="ok">100%</b> · Recommended Power: <b class="${pw >= need ? 'ok' : 'low'}">${fmt(need)}</b></p></div>
    <div class="rl-side">${side(uiIcon('quests'), 'Boss Stats', `tiBossStats('${B.id}')`)}${side(uiIcon('attack'), 'DMG Ranking', 'tiRankPop()')}${side(uiIcon('equipment'), 'Loot Records', 'tiLootPop()')}</div>
    <aside class="rl-rew"><h3>Rewards</h3>${rew}</aside></div>
   <div class="rl-panel">
    <div class="rl-cards ti-rcards">${cards}</div>
    <div class="rl-line"><span>${w.open ? `Open now · closes in <b data-ti-until="${w.end}">${tiRealmClock(w.end - now)}</b>` : `Tue · Thu · Sat 20:45-21:25 UTC · opens in <b data-ti-until="${w.start}">${tiRealmClock(w.start - now)}</b>`}</span>
     <span>◆ Entries: <b class="${left ? '' : 'none'}">${w.open ? left : 0}</b>/${Titans.realmEntries}</span><span>Damage: <b>${tiShort(f.dmg)}</b></span></div>
    ${tiLastLine()}
    <div class="rl-act"><span></span><button class="rl-go" ${w.open && left ? '' : 'disabled'} onclick="tiChallenge()">${denPlain}${w.open ? left ? 'Challenge' : 'No entries left' : 'Sealed'}</button><button class="rl-help" onclick="tiRealmRules()" aria-label="Rules">${denPlain}?</button></div>
   </div>${tiNav()}</section>`;
  tiTimer = setInterval(() => { if (screen !== 'titans' || tiPage !== 'realm') return clearInterval(tiTimer); let again = false;
    document.querySelectorAll('[data-ti-until]').forEach(e => { const ms = +e.dataset.tiUntil - Date.now(); if (ms <= 0) again = true; else e.textContent = tiRealmClock(ms); }); if (again) showTitans(); }, 1000);
}
function tiChallenge() {
  const B = Titans.bosses.find(b => b.id === tiBoss), r = Titans.challenge(S, tiBoss, tiPow());
  if (!r) { toast(Titans.realmWhy(S, tiBoss)); return; }
  tiTick(1); save(); showTitans(); const rank = Titans.ranking(S, tiPow()).find(x => x.me).rank;
  resultShow({ title: 'Challenge Over', kicker: esc(B.name), win: true, score: r.dmg, label: 'Damage', body: `<p class="ti-wonp">Damage ranking of this window: <b>No. ${rank}</b></p><div class="ti-gains">${r.got.map(tiGain).join('')}<span class="ti-gain">${tiItem(1)}<small>+${fmt(r.ch)} essence</small></span>${r.rs ? `<span class="ti-gain">${tiItem(2)}<small>+${r.rs} Rose Shards</small></span>` : ''}${r.card ? `<span class="ti-gain"><img src="${artPath('forge-titanCard')}" alt=""><small>Titan Summon Card</small></span>` : ''}${r.key ? `<span class="ti-gain"><img src="${artPath('forge-titanKey')}" alt=""><small>Seeker's Compass</small></span>` : ''}${r.torch ? `<span class="ti-gain"><img src="${artPath('forge-titanTorch')}" alt=""><small>Ember Torch</small></span>` : ''}</div>`, buttons: [['Confirm', 'gold', '']] });
}
function tiRankPop() { const list = Titans.ranking(S, tiPow()), me = list.find(x => x.me);
  tiPop(`<h3>DMG Ranking</h3><p class="ti-note">Damage of this window. AI hunters are simulated.</p><div class="ti-rows rk">${list.slice(0, 20).map(x => `<div class="ti-rrow${x.me ? ' me' : ''}"><b class="ti-no">${x.rank}</b><span><b>${esc(x.name)}</b>${x.ai ? '<small>AI</small>' : ''}</span><em>${tiShort(x.dmg)}</em></div>`).join('')}</div>${me.rank > 20 ? `<div class="ti-rrow me"><b class="ti-no">${me.rank}</b><span><b>You</b></span><em>${tiShort(me.dmg)}</em></div>` : ''}`); }
function tiLootPop() { const f = Titans.realm(S); tiPop(`<h3>Loot Records</h3><div class="ti-rows">${f.log.length ? f.log.slice().reverse().map(([bid, d]) => `<div class="ti-rrow"><span><b>${esc(Titans.bosses.find(b => b.id === bid)?.name || bid)}</b><small>${tiShort(d)} damage</small></span></div>`).join('') : '<p class="ti-empty">No challenges in this window yet.</p>'}</div>`); }
function tiBossStats(bid) { const b = Titans.bosses.find(x => x.id === bid), L = Titans.realmLoot[b.tier];
  tiPop(`<h3>${esc(b.name)}</h3><p class="ti-l">Lv. <b>${b.lv}</b> · ${b.tier === 'fallen' ? 'Fallen Titan' : 'Rune Wraith'}</p><h4>Possible drops</h4>${L.odds.map(([q, p]) => `<p class="ti-l">${Titans.quals[q].name} rune stone (any kind) <b>${Math.round(p * 100)}%</b></p>`).join('')}<p class="ti-l">Rune Essence <b>×${fmt(L.ch)}</b> · Titan Summon Card <b>${Math.round(L.card * 100)}%</b> · Seeker's Compass <b>${Math.round(L.key * 100)}%</b> · Ember Torch <b>${Math.round(L.torch * 100)}%</b>${L.rs ? ` · Rose Shards <b>×${L.rs}</b>` : ''}</p>`); }
// rank rewards: a closed window with her damage is settled by `Titans.realm` (stones + dust into the shrine); the bag
// part goes out by mail from the Realm Warden, once, when she next opens the game (home) or the Titans
function titansRealmState() {
  try {
    if (typeof S === 'undefined' || !S || !S.titans) return; const d = Titans.realmTake(S); if (!d) return;
    const b = Titans.realmRank(d.rank), q = Titans.quals[b.q].name, when = new Date(d.w).toISOString().slice(0, 10);
    const text = `The Forgotten Realm window of ${when} is closed. Your damage: ${fmt(d.dmg)}, place No.${d.rank} (${b.label}). ${b.n} ${q} rune stone${b.n > 1 ? 's' : ''} and ${fmt(b.dust)} Titan Dust went straight to your Titan Shrine.`;
    if (WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Forgotten Realm: No.' + d.rank, from: Titans.realmFromName, text, items: { ...d.items } });
    else for (const [k, n] of Object.entries(d.items)) WonderGear.bagAdd(S, k, n);
    if (WonderGear.socialNote) WonderGear.socialNote(S, 'Forgotten Realm: No.' + d.rank + ', rewards sent by mail.');
    if (typeof toast === 'function') toast('Forgotten Realm: No.' + d.rank + ' · rewards sent by mail');
    save();
  } catch { }
}
function tiRankGive(b) {
  const Q = Titans.quals[b.q], it = (id, n, name) => n ? `<span class="ti-rg" title="${name}"><img src="${artPath('forge-' + id)}" alt=""><b>×${n}</b></span>` : '';
  return `<span class="ti-rg" style="--qc:${Q.col}" title="${Q.name} rune stone">${tiIco(0, b.q)}<b>×${b.n}</b></span><span class="ti-rg" title="Titan Dust">${tiItem(0)}<b>${fmt(b.dust)}</b></span>${it('titanKey', b.key, "Seeker's Compass")}${it('titanTorch', b.torch, 'Ember Torch')}${it('titanCard', b.card, 'Titan Summon Card')}`;
}
function tiRewardText(b) { return `${b.n} ${Titans.quals[b.q].name} stone${b.n > 1 ? 's' : ''}, ${fmt(b.dust)} dust${b.key ? ', ' + b.key + ' compass' + (b.key > 1 ? 'es' : '') : ''}${b.torch ? ', ' + b.torch + ' torch' + (b.torch > 1 ? 'es' : '') : ''}${b.card ? ', ' + b.card + ' Summon Card' : ''}`; }
// one tappable line in the hall: the last window's place and reward, opens Ranking Rewards
function tiLastLine() {
  const l = Titans.data(S).frl;
  return `<button class="ti-last" onclick="tiRankRewards()">${denPlain}<img src="${artPath('forge-titanCard')}" alt=""><span>${l ? `Last window: <b>place ${l.rank}</b> · ${tiRewardText(Titans.realmRank(l.rank))}` : 'Last window: no damage yet · rank rewards come by mail'}</span><em>Ranking Rewards ›</em></button>`;
}
function tiRankRewards() {
  const l = Titans.data(S).frl, me = l ? Titans.realmRank(l.rank) : null;
  tiPop(`<h3>Ranking Rewards</h3><p class="ti-note">After each window closes, the damage ranking pays once, if you dealt damage. Rune stones and Titan Dust go straight to the shrine; compasses, torches and cards come by mail from the ${Titans.realmFromName}.</p>
   <div class="ti-rows ti-rk">${Titans.realmRanks.map(b => `<div class="ti-rrow${me === b ? ' me' : ''}"><b class="ti-no">${b.label}</b><span class="ti-rgs">${tiRankGive(b)}</span></div>`).join('')}</div>
   ${l ? `<p class="ti-l c">Last window: <b>place ${l.rank}</b> with ${tiShort(l.dmg)} damage.</p>` : ''}`);
}
function tiRealmRules() { tiPop(`<h3>Forgotten Realm</h3><p class="ti-l">Open on Tuesday, Thursday and Saturday, 20:45-21:25 UTC.</p><p class="ti-l">${Titans.realmEntries} entries a window. Every challenge pays rune stones and Rune Essence; Fallen Titans also give Rose Shards. Titan Summon Cards (summon slots 2 and 3) drop here.</p><p class="ti-l">The window's damage is ranked against AI hunters. When the window closes the ranking pays once by place (No.1 / 2-3 / 4-10 / 11-25), if you dealt damage: see Ranking Rewards.</p><p class="ti-l">Seeker's Compasses and Ember Torches for Tomb Searching drop here too. More stones: Tomb Searching, the Dust Shop and Sealed Rune Caskets from dungeon guardians.</p>`); }
