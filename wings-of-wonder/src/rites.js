// Star Rites: our gacha (user, after reading her notes on the reference's gachas: "our own names, our own great prizes").
// Four rites take turns, 3.5 days each, four in two weeks (user: "4 gachas pass in 2 weeks") (Rites.list, from Rites.anchor). Each rite has its own ticket; tickets never
// expire. A pull costs 50 tickets (x10 = 500, same odds). Prizes, rarest first: the rite's exclusive WINGS (grand prize,
// NEVER guaranteed - user: "450 pulls in the reference gave one aura and small things"), the rite's AURA (a ring of light at her feet, real stats, copies raise its
// tier), one of ten WISH ORBS (a collection with set bonuses at 4 / 7 / 10), then bag items. Luck: within 15 pulls an
// orb is certain (never wings or an aura); it resets when one drops. Tickets of the NEXT rite for pulls here are the
// Wishwell goals (src/wishwell.js). Own rewards as in the reference (her ChatGPT chat, docs/reference-gachas.md): Moonwell and
// Dragon Hoard return their own tickets, Starfall Vault has no returns but lets her pick a prize at 360 / 720 / 800, Celestial
// Bloom climbs Jackpot Levels (tickets back, then 50 free pulls twice; better odds each level) plus small prism steps. Duplicates turn into stardust for the Dust Shop.
// Every number here is a placeholder. Rules are pure (node scripts/test-rites.mjs); the UI is below RITES_UI.
const Rites = {
  anchor: Date.UTC(2026, 10, 23), eventDays: 3.5, cost: 50,
  list: [
    { id: 'moon', name: 'Moonwell Rite', ticket: 'Moon Sigil', wings: 'fashion-wing-28', wingName: 'Moonwell Seraph', icon: 0, extra: 'returns', hue: '#b9a6ff' },
    // Dragon Hoard has NO wings (user photos of the reference's dragon gacha: "wings do not drop in this gacha"): its grand
    // prize is a Legendary pet, the left prize a Dragon Pearl, and every pull pays Dragon Scales (Exchange, Resonance below).
    // Since 2026-12-17 (user photos of the reference's new dragon gacha: SP blade wings, "Draw ×1800 Get!") its grand prize is the SP
    // wings Hoardblade Seraph (fashion-wing-45); the MR elf Goldcrest Drakelet became one of its Hoard Skins (still a Resonance blessing).
    { id: 'ember', name: 'Dragon Hoard', ticket: 'Ember Scale', wings: 'fashion-wing-45', wingName: 'Hoardblade Seraph', sp: true, pet: 'd54', petName: 'Hoardflame Dragon', elf: 'hoarddrake', elfName: 'Goldcrest Drakelet', icon: 1, extra: 'dragon', claim: true, hue: '#ff8a4a' },
    { id: 'star', name: 'Starfall Vault', ticket: 'Star Key', wings: 'fashion-wing-30', wingName: 'Starfall Comet', icon: 2, extra: 'choice', hue: '#5fd6c0' },
    { id: 'bloom', name: 'Celestial Bloom', ticket: 'Bloom Charm', wings: 'fashion-wing-31', wingName: 'Celestial Bloom', icon: 3, extra: 'jackpot', hue: '#ff8ac8' }
  ],
  // Wings that used to be a rite prize (Dragonfire Crest, Dragon Hoard before 2026-12-04): owners keep them and their tiers.
  legacyWings: { 'fashion-wing-29': 'Dragonfire Crest' },
  auras: { moon: 'Moonveil Halo', ember: 'Dragonfire Ring', star: 'Starfall Circle', bloom: 'Bloom Garden' },
  orbs: [['flame', 'Flame Orb'], ['tide', 'Tide Orb'], ['leaf', 'Leaf Orb'], ['storm', 'Storm Orb'], ['frost', 'Frost Orb'],
    ['sun', 'Sun Orb'], ['moon', 'Moon Orb'], ['star', 'Comet Orb'], ['bloom', 'Bloom Orb'], ['shadow', 'Shadow Orb']],
  // Chance of each tier for one pull; the rest is a common item.
  odds: { ultra: .00005, wings: .0001, skin: .0015, aura: .003, weapon: .002, orb: .05, rare: .15 },
  // Dragon Hoard (extra 'dragon'): no ultra wings; a Dragon Pearl band instead (user photos of the reference's dragon gacha).
  // Moonwell Rite is the WINGS rite (user 2026-12-06, photo of the reference's MagicRite with a row of MR / UR wings: "in magic
  // rite players win the wings mostly"): band `wingset` 1.5% = one of its MR wings (wingsBy.moon, five since 2026-12-17), skins halved.
  oddsBy: { moon: { ultra: .00005, wings: .0001, wingset: .003, pearl: 0, skin: .001, aura: .003, weapon: .002, orb: .05, relic: .0015, rare: .15 },
    // Soulforge relics (user 2026-12-06, Soulforge Morphing photos: "these are in the gacha"): band `relic` = one of `relicBy`.
    star: { ultra: .00005, wings: .0001, pearl: 0, skin: .0015, aura: .003, weapon: .002, orb: .05, relic: .002, rare: .15 },
    ember: { ultra: 0, wings: .0001, pearl: .004, skin: .002, aura: .003, weapon: .002, orb: .05, treasure: .005, relic: .001, rare: .15 },
    // Celestial Bloom: the MR companion looks (Dreamweave Veil cloak, Sunwatch Halo and Rosethorn Reliquary back items) drop only
    // here (user 2026-12-06: "the most beautiful attributes can ONLY be obtained from the gacha").
    bloom: { ultra: .00005, wings: .0001, pearl: 0, skin: .0015, aura: .003, weapon: .002, orb: .05, treasure: .0015, relic: .0008, rare: .15 } },
  // 2026-12-13 (user: "a free player makes a few dozen pulls a rite; they win nothing much, a few returns for the next rite"): skins,
  // Moonwell set wings, Soulforge relics and treasures cut to about a quarter (a free full-day bot made ~3,300 pulls in 180 days and
  // drew ~25 skins, ~13 set wings); 450 pulls now bring about one aura and one or two other showpieces. Rite Seals still buy copies.
  // Dragon Hoard treasures (user photos of every kind of prize in the reference's dragon gacha, good and bad): a 3-Star Red
  // coffer, a set stone, a soul and a feather with lasting stats. Rare pool also gives pet shards (2 of an Epic / Super Rare pet).
  // Soulforge relic copies per rite [item, weight]: UR (Moonlit Scepter, Phoenix Lantern, Dragonfang Twinblade) in Moonwell and
  // Starfall, MR one or more per rite (Starfall: Orrery, Rune Wheel, Scales; Moonwell: Valkyrie Helm; Hoard: Magma Talon; Bloom: Harp).
  relicBy: { moon: [['sfScepter', 3], ['sfLantern', 3], ['sfTwinblade', 3], ['sfHelm', 1], ['sfScythe', 1], ['agSeraph', 1], ['paChrono', 2], ['paAstral', 2], ['rxMoonveil', 2], ['rxSeraph', 1]], star: [['sfScepter', 3], ['sfLantern', 3], ['sfTwinblade', 3], ['sfOrrery', 1], ['sfRunewheel', 1], ['sfScales', 1], ['agSunlion', 3], ['agArcforge', 1], ['agTome3', 3], ['agTome4', 1], ['paTide', 3], ['paSunflare', 3], ['rxAurora', 2], ['rxEclipse', 1]], ember: [['sfTalon', 1], ['agDragon', 1], ['sdNight', 1], ['paPhoenix', 2], ['paAbyss', 1], ['rxEmber', 2]], bloom: [['sfHarp', 1], ['paAstral', 2], ['paChrono', 1], ['agAbyss', 2], ['agWildhorn', 2], ['agTome3', 2], ['agTome4', 1], ['rxAurora', 1], ['rxMoonveil', 1], ['rxSeraph', 1]] },
  // Hallowed Weapons (2026-12-16, user: "almost no weapons in the gacha; players go to dungeons for weapons; why can't a staff, bow
  // or sword drop in the gacha"): their own band `weapon` in every rite (no longer hidden among the relics). Each rite its own UR
  // weapon (Moonwell Magmaspire, Starfall Voidchain, Dragon Hoard Cinderbark, Celestial Bloom Petalstorm) and, rarer, the MR
  // Aurelian Dawn. The weapon takes the hero's class form (bow, greatsword, staff, daggers, warhammer, grimoire; holyweapon.js).
  weaponBy: { moon: [['hwMagma', 3], ['hwStarlace', 3], ['hwDawn', 1]], star: [['hwVoid', 3], ['hwComet', 3], ['hwDawn', 1]], ember: [['hwCinder', 3], ['hwWyrm', 3], ['hwDawn', 1]], bloom: [['hwBloom', 3], ['hwPrism', 3], ['hwDawn', 1]] },
  weaponPick(rite, x) { const l = this.weaponBy[rite.id] || [], t = l.reduce((a, [, w]) => a + w, 0); let a = 0; for (const [id, w] of l) { a += w / t; if (x < a) return id; } return l.at(-1)?.[0]; },
  weaponIds(rite) { return (this.weaponBy[rite.id] || []).map(([id]) => id); },
  isRelicItem(id) { return [this.relicBy, this.weaponBy].some(m => Object.values(m).some(l => l.some(([k]) => k === id))); },
  relicPick(rite, x) { const l = this.relicBy[rite.id] || [], t = l.reduce((a, [, w]) => a + w, 0); let a = 0; for (const [id, w] of l) { a += w / t; if (x < a) return id; } return l.at(-1)?.[0]; },
  treasureBy: { ember: ['hoardCoffer', 'setSun', 'shadeSoul', 'sparrowFeather'], bloom: ['cloakDream', 'backSunwatch', 'backRose'] },
  hoardMax: 20, hoardStats: { soul: { attack: 120, accuracy: .6 }, feather: { health: 1200, dodge: .4 } }, shardsN: 2,
  hoardUse(s, key) { const v = this.state(s); if (!this.hoardStats[key]) return false; v.hs ??= {}; if ((v.hs[key] || 0) >= this.hoardMax) return false; v.hs[key] = (v.hs[key] || 0) + 1; return true; },
  shardPets() { return (globalThis.WonderGear?.familiars || []).filter(f => f.family === 'Epic' || f.family === 'Super Rare'); },
  oddsOf(rite) { return this.oddsBy[rite.id] || { ...this.odds, pearl: 0 }; },
  // Dragon Hoard skins (user photos of the reference's dragon gacha: UR elf skins and mount skins with activation stats;
  // "all prizes are so-so"): four elf companions and two mounts only this rite gives (band `skin`, picked by weight `w`).
  // The first copy unlocks the look (Companion room / Fashion Mounts) and its stats; every copy is a tier (skinTiers) that
  // adds the stats again; past the top tier a copy is stardust. Copies in optional `S.rites.sk {id: n}`. Placeholders.
  // Every rite has its own skins (user 2026-12-04: "each gacha differs by loot, the way to get tickets is the same"):
  // Moonwell, Starfall Vault and Celestial Bloom got three UR elves, a UR and an SSR mount each, band `skin` .6%.
  skinsBy: {
    ember: [
      { id: 'hoarddrake', kind: 'elf', name: 'Goldcrest Drakelet', rar: 'mr', w: 1, grand: true },
      { id: 'hoardember', kind: 'elf', name: 'Emberwhelp Sprite', rar: 'ur', w: 1 },
      { id: 'hoardgold', kind: 'elf', name: 'Goldhoard Pixie', rar: 'ur', w: 1 },
      { id: 'hoardjade', kind: 'elf', name: 'Jadepearl Sprite', rar: 'ur', w: 1 },
      { id: 'hoardastral', kind: 'elf', name: 'Starwhelp Dreamer', rar: 'ur', w: 1 },
      { id: 'hoard-wyrm', kind: 'mount', name: 'Goldhoard Wyrm', rar: 'ur', w: 2 },
      { id: 'ember-salamander', kind: 'mount', name: 'Cinder Salamander', rar: 'ssr', w: 4 },
      { id: 'hoardflame', kind: 'cloak', name: 'Hoardflame Mantle', rar: 'ur', w: 1 },
      { id: 'cinder', kind: 'footprint', name: 'Cinderplume Trail', rar: 'ur', w: 1 }],
    moon: [
      { id: 'lunamoth', kind: 'elf', name: 'Lunamoth Sprite', rar: 'ur', w: 1 },
      { id: 'moonbun', kind: 'elf', name: 'Moonbun Dreamer', rar: 'ur', w: 1 },
      { id: 'moonwisp', kind: 'elf', name: 'Moonwell Wisp', rar: 'ur', w: 1 },
      { id: 'moon-swan', kind: 'mount', name: 'Moonwell Swan', rar: 'ur', w: 2 },
      { id: 'crescent-lynx', kind: 'mount', name: 'Crescent Lynx', rar: 'ssr', w: 4 },
      { id: 'moonhalo', kind: 'cloak', name: 'Moonhalo Vestment', rar: 'ur', w: 1 },
      { id: 'lullaby', kind: 'footprint', name: 'Lullaby Trail', rar: 'ur', w: 1 },
      { id: 'aurora', kind: 'footprint', name: 'Aurora Trail', rar: 'ur', w: 1 }],
    star: [
      { id: 'starcomet', kind: 'elf', name: 'Cometail Sprite', rar: 'ur', w: 1 },
      { id: 'starkey', kind: 'elf', name: 'Vaultkey Scholar', rar: 'ur', w: 1 },
      { id: 'starnova', kind: 'elf', name: 'Nova Pixie', rar: 'ur', w: 1 },
      { id: 'star-whale', kind: 'mount', name: 'Starfall Skywhale', rar: 'ur', w: 2 },
      { id: 'meteor-hound', kind: 'mount', name: 'Meteor Hound', rar: 'ssr', w: 4 },
      { id: 'starregalia', kind: 'cloak', name: 'Starfall Regalia', rar: 'ur', w: 1 },
      { id: 'comet', kind: 'footprint', name: 'Cometfall Trail', rar: 'ur', w: 1 },
      { id: 'storm', kind: 'footprint', name: 'Stormstride Trail', rar: 'ur', w: 1 }],
    bloom: [
      { id: 'bloomsakura', kind: 'elf', name: 'Sakura Sprite', rar: 'ur', w: 1 },
      { id: 'bloomlotus', kind: 'elf', name: 'Lotus Dreamer', rar: 'ur', w: 1 },
      { id: 'bloomhoney', kind: 'elf', name: 'Honeybloom Pixie', rar: 'ur', w: 1 },
      { id: 'petal-qilin', kind: 'mount', name: 'Petal Qilin', rar: 'ur', w: 2 },
      { id: 'bloom-capy', kind: 'mount', name: 'Blossom Capybara', rar: 'ssr', w: 4 },
      { id: 'bloomcrown', kind: 'cloak', name: 'Bloomcrown Mantle', rar: 'ur', w: 1 },
      { id: 'verdant', kind: 'footprint', name: 'Verdant Whirl', rar: 'ur', w: 1 },
      { id: 'papillon', kind: 'footprint', name: 'Papillon Trail', rar: 'ur', w: 1 }] },
  // Grand prize elves (user 2026-12-06, photo of the reference's dragon gacha: "the main prize is an elf", certain at pull
  // 1,800): not in the skin band, only the grand band, the 1,800 guarantee and a Dragon Resonance blessing. MR.
  // Since 2026-12-17 the elf is a Hoard Skin (skinsBy.ember, still bound: `grand` keeps it out of the Friendship Warehouse).
  grandSkins: [],
  skinsName: { ember: 'Hoard Skins', moon: 'Moonwell Skins', star: 'Starfall Skins', bloom: 'Bloom Skins' },
  get hoardSkins() { return this.skinsBy.ember; },
  get allSkins() { return [...Object.values(this.skinsBy).flat(), ...this.grandSkins]; },
  skinsOf(rite) { return this.skinsBy[rite?.id] || []; },
  skinRite(id) { return this.list.find(r => r.elf === id || this.skinsOf(r).some(k => k.id === id)); },
  skinStats: {
    // UR = 24x a gold SSR look a star + ATK% / HP% 3 (user photos of the reference's Morphing UR tab: ATK +28.8K, HP +288K,
    // ARP / DEF +14.4K, ATK% / HP% +3% a star, 10 stars); ours at 1/40 like CompUp.rars. Rite SSR mounts a step above gold SSR.
    'elf-ur': { attack: 720, health: 7200, penetration: 360, defense: 360, attackPercent: 3, healthPercent: 3, finalPercent: 2 },
    'mount-ur': { attack: 720, health: 7200, penetration: 360, defense: 360, attackPercent: 3, healthPercent: 3, finalPercent: 2 },
    'mount-ssr': { attack: 60, health: 600, penetration: 30, defense: 30, defensePercent: 1.5, finalPercent: 1 },
    // UR cloaks (user photos of the reference's Cloak Morphing UR "Coronation Ceremony": ATK +4,800, HP +48K, ELEM. ATK / DEF
    // +2,400, Cloak Stats +10% a star); the % is added by CompUp.slot (skinPct).
    // MR grand elf: 1.5x a UR elf a star.
    'elf-mr': { attack: 1080, health: 10800, penetration: 540, defense: 540, attackPercent: 4.5, healthPercent: 4.5, finalPercent: 18 },
    'cloak-ur': { attack: 120, health: 1200, elementalAttack: 60, elementalDefense: 60, finalPercent: 2 },
    // UR footprints (user photos of the reference's Footprint Morphing UR "Stellar Trace": HP +192K, ARP +9,600, Accuracy / Dodge
    // +14,400, ATK% / HP Bonus +3% a star); Accuracy / Dodge are percents here, so small.
    'footprint-ur': { health: 4800, penetration: 240, accuracy: .6, dodge: .4, attackPercent: 3, healthPercent: 3, finalPercent: 2 } },
  skinPct: { 'cloak-ur': 10 },
  skinTiers: 10, skinDust: { mr: 1200, ur: 600, ssr: 250 },
  skinOf(id) { return this.allSkins.find(k => k.id === id); },
  skinStatsOf(k) { return this.skinStats[k.kind + '-' + k.rar]; },
  skinTier(s, id) { return this.starsFrom(s.rites?.sk?.[id] || 0, this.skinTiers); },
  skinPick(rng, rite) { const all = this.skinsOf(rite || this.list[1]), sum = all.reduce((a, k) => a + k.w, 0); let r = rng() * sum; for (const k of all) { r -= k.w; if (r < 0) return k; } return all[all.length - 1]; },
  skinPrize(k) { return { kind: 'skin', id: k.id, name: k.name, sk: k.kind, rar: k.rar, rarity: k.rar === 'mr' ? 'legend' : k.rar === 'ur' ? 'mythic' : 'epic' }; },
  // The grand prize of a rite: its wings, or (Dragon Hoard) its Legendary pet.
  // The grand prize of a rite: its wings, or (Dragon Hoard) its grand elf (was the Hoardflame Dragon pet until 2026-12-06).
  grandOf(rite) { return rite.wings ? { kind: 'wings', id: rite.wings, name: rite.wingName, rarity: 'legend' } : rite.elf ? this.skinPrize(this.skinOf(rite.elf)) : { kind: 'pet', id: rite.pet, name: rite.petName, rarity: 'legend' }; },
  grandOwned(s, rite) { return rite.wings ? (s.reinaFashion?.wingSkins || []).includes(rite.wings) : rite.elf ? (s.companionSkins || []).includes('elf:' + rite.elf) : (s.owned || []).includes(rite.pet); },
  wingNameOf(id) { return (this.list.find(r => r.wings === id) || {}).wingName || (this.wingSet().find(w => w.id === id) || {}).name || this.legacyWings[id] || ''; },
  // A rite's set of MR wings besides its grand prize (Moonwell only): every copy is a star like the grand wings, smaller stats.
  // Gacha wings are MR (user photos of the reference's Wings Morphing MR tab, 2026-12-06: "these are in the gacha"): each has
  // its own lines like the reference's (ATK, ARP, DEF, HP Bonus, Crit RES; about 1/4 of the reference, the dungeon UR wings are
  // 1/4 too); every copy is a star that adds them again.
  wingsBy: { moon: [{ id: 'fashion-wing-33', name: 'Crimson Masquerade', stats: { attack: 900, penetration: 300, defense: 300, healthPercent: 1, critResistance: .9, finalPercent: 2 } },
    { id: 'fashion-wing-34', name: 'Nightbloom Nocturne', stats: { attack: 1050, penetration: 350, defense: 350, healthPercent: 1.5, critResistance: .5, finalPercent: 2 } },
    { id: 'fashion-wing-35', name: 'Lunar Lace', stats: { attack: 750, penetration: 250, defense: 250, healthPercent: 2.25, finalPercent: 2 } },
    { id: 'fashion-wing-36', name: 'Starveil Illusion', stats: { attack: 1200, penetration: 450, defense: 450, healthPercent: 2.25, critResistance: .9, finalPercent: 2 } },
    // Eclipse Covenant (2026-12-17, user photo of the reference's half-demon half-angel MR wings): a night wing of moon-dragon membrane and
    // a day wing of sun-gold feathers, joined by an eclipse jewel; the strongest of the five.
    { id: 'fashion-wing-43', name: 'Eclipse Covenant', stats: { attack: 1350, penetration: 450, defense: 450, critResistance: 1, healthPercent: 1.5, finalPercent: 2 } }] },
  wingsOf(rite) { return this.wingsBy[rite?.id] || []; },
  wingSet() { return Object.values(this.wingsBy).flat(); },
  get wingSetStats() { return this.wingSet()[0].stats; },
  wingStatsOf(id) { return (this.wingSet().find(w => w.id === id) || {}).stats || this.spWings[id] || this.wingStats; },
  // SP grand wings (Dragon Hoard's Hoardblade Seraph; reference SP GleamEdge: ATK 24K, HP 240K, ARP / DEF 12K, DEF Bonus 10%): a step
  // above the MR grand wings of the other rites.
  spWings: { 'fashion-wing-45': { attack: 1650, health: 16500, penetration: 550, defense: 550, defensePercent: 10, finalPercent: 18 } },
  grandRar(rite) { return rite?.sp ? 'SP' : 'MR'; },
  wingRite(id) { return this.list.find(r => r.wings === id || this.wingsOf(r).some(w => w.id === id)); },
  // every wing a rite can give (grand, wing set, old ones kept), not the ultra
  riteWingIds() { return [...this.list.filter(r => r.wings).map(r => r.wings), ...this.wingSet().map(w => w.id), ...Object.keys(this.legacyWings)]; },
  // Dragon Scales: every Dragon Hoard pull pays scalesPerPull (kept after the rite, user photo rules: "Dragon Scales and the
  // lit Dragon Pearls are kept after the event"); spent in the Dragon Scale Exchange (limits per rite).
  scalesPerPull: 10,
  // Rite Seals (user 2026-12-13: "at least give a feather on every pull, not just trash"; a rite costs her 15-30 EUR): every pull
  // pays sealPerPull, kept across rites in optional `S.rites.ps`; the exchange sells a COPY of any prize of the running rite
  // (grand prize at the 1,800-pull guarantee price, the golden ultra wings never). Placeholders.
  sealPerPull: 1, sealCost: { orb: 60, aura: 300, skin: 300, wing: 300, grand: 900 },
  sealShop(s, now = Date.now()) {
    const v = this.state(s, now), rite = this.rite(v.ev.period), c = this.sealCost, out = [];
    if (rite.wings) out.push({ kind: 'grand', id: rite.wings, name: rite.wingName + ' Wings', cost: c.grand, top: this.wingTier(s, rite.wings) >= this.wingTiers });
    for (const w of this.wingsOf(rite)) out.push({ kind: 'wing', id: w.id, name: w.name + ' Wings', cost: c.wing, top: this.wingTier(s, w.id) >= this.wingTiers });
    out.push({ kind: 'aura', id: rite.id, name: this.auras[rite.id], cost: c.aura, top: (v.auras[rite.id] || 0) >= this.copiesFor(this.auraTiers) });
    for (const k of this.skinsOf(rite)) out.push({ kind: 'skin', id: k.id, name: k.name, cost: c.skin, top: (v.sk?.[k.id] || 0) >= this.copiesFor(this.skinTiers) });
    for (const [id, name] of this.orbs) out.push({ kind: 'orb', id, name, cost: c.orb, top: (v.orbs[id] || 0) >= this.copiesFor(this.orbTiers) });
    return out;
  },
  sealBuy(s, kind, id, now = Date.now()) {
    const v = this.state(s, now), it = this.sealShop(s, now).find(x => x.kind === kind && x.id === id);
    if (!it || it.top || (v.ps || 0) < it.cost) return null;
    v.ps -= it.cost;
    const k = this.skinOf(id), r = kind === 'skin' || (kind === 'grand' && k) ? this.skinPrize(k)
      : kind === 'grand' || kind === 'wing' ? { kind: 'wings', id, name: it.name, rarity: kind === 'grand' ? 'legend' : 'mythic' }
      : kind === 'aura' ? { kind: 'aura', id, name: it.name, rarity: 'mythic' } : { kind: 'orb', id, name: it.name, rarity: 'epic' };
    r.copy = true; const got = this.give(s, v, r); got.seal = true; return got;
  },
  scaleShop: [{ kind: 'pet', price: 30000, limit: 1 }, { id: 'dragonPearl', n: 1, price: 2000, limit: 2 }, { id: 'relicDust', n: 10, price: 2300, limit: 5 },
    { id: 'relicChest', n: 1, price: 1950, limit: 5 }, { id: 'ascendShard', n: 5, price: 6000, limit: 5 }, { id: 'mythPlume', n: 1, price: 15000, limit: 5 },
    { id: 'evoOre', n: 10, price: 4000, limit: 5 }, { id: 'chest3', n: 1, price: 15000, limit: 2 },
    // SP Jadecrown Dragon (user photo of the reference's Dragon Scale Exchange: Emerald Dragon 30,000 scales, limit 1); appended so saved indices stay
    { id: 'sdJade', n: 1, price: 30000, limit: 1 }],
  // Dragon Resonance: light resNeed Dragon Pearls (bag item dragonPearl) on the stone dragon, choose a blessing, resonate.
  resNeed: 7,
  resTargets: [{ kind: 'pet' }, { kind: 'aura' }, { kind: 'orb' }, { id: 'chest3', n: 3 }, { id: 'mythPlume', n: 3 }, { id: 'divineSpark', n: 5 }, { kind: 'grand' }],
  dragonPet(d) { return { kind: 'pet', id: d.pet, name: d.petName, rarity: 'legend' }; },
  pct(x) { return String(+(x * 100).toFixed(3)) + '%'; },
  // The ultra prize of every rite (user: "golden wings on the main screen, something that will hardly ever drop but
  // everyone wants"): 0.005% a pull, no pity, never sold, never in a selection. Strong lasting stats once owned.
  ultra: { id: 'fashion-wing-32', name: 'Aurelian Sunwings', stats: { attack: 2400, health: 24000, penetration: 1200, defense: 1200, defensePercent: 10, attackPercent: 5, finalPercent: 28 } },
  // Second ultra (2026-12-17, user: on the oldest servers someone won wings that turn from white ice to fire as the hero turns;
  // "the coolest wings, everyone chased them"): Frostfire Paragon, two paintings of one silhouette (fashion-wing-42 ice,
  // fashion-wing-42-fire) that flow into each other on the hero. Celestial Bloom's ultra instead of the golden wings.
  ultraFrost: { id: 'fashion-wing-42', name: 'Frostfire Paragon', fire: 'fashion-wing-42-fire', stats: { attack: 2600, health: 26000, penetration: 1300, defense: 1300, attackPercent: 6, healthPercent: 6, finalPercent: 28 } },
  // Third ultra (2026-12-17, user: "rainbow wings that shimmer through every colour; launch them in the gacha as the coolest wings"):
  // Prismheart Aurora, glass rainbow feathers in layers; on the hero its colours flow round the rainbow (CSS "Rainbow wings").
  ultraPrism: { id: 'fashion-wing-44', name: 'Prismheart Aurora', rainbow: true, stats: { attack: 2700, health: 27000, penetration: 1350, defense: 1350, attackPercent: 6, critResistance: 2, finalPercent: 28 } },
  ultraBy: { bloom: 'ultraFrost', star: 'ultraPrism' },
  ultraOf(rite) { return this[this.ultraBy[rite?.id]] || this.ultra; },
  ultras() { return [this.ultra, this.ultraFrost, this.ultraPrism]; },
  isUltra(id) { return this.ultras().some(u => u.id === id); },
  ultraById(id) { return this.ultras().find(u => u.id === id) || this.ultra; },
  rare: ['chest2', 'wish'],   // small shared core of the Rare tier
  // Every rite has its own FOCUS (user 2026-12-05: "one gacha for upgrades, another for stones; invent the types, but they
  // must differ"): its rare prizes and one or two cheap common fillers come from that system only. Rose Shards (Titans
  // synthesis) and red rune stones (Sealed Rune Casket) come only from Starfall Vault.
  focus: { moon: 'Wings & gear upgrades', ember: 'Pets & companion gear', star: 'Stones', bloom: 'Companions & wings' },
  rareBy: {
    moon: ['wingPlume', 'wingQuill', 'ascendShard', 'evoOre', 'enchantScroll', 'divineSpark', 'awakenCore'],   // wings (Wing Ascension) + gear: tier-up, evolution, enchant, deify, awaken
    ember: ['petTreat', 'rebirthStone', 'spiritEmber', 'mythPlume', 'petegg', 'compGearStone', 'compFire', 'gearbox', 'gembox'], // pets + companion gear (user photos of the reference's dragon gacha: Elf Gear Tier-up Stone ×10)
    star: ['rosePouch', 'titanSeal', 'setStar', 'setMoon', 'gembox', 'agTome1', 'agTome2'],               // stones: rune stones, set stones, gems
    bloom: ['matMount', 'matElf', 'matCloak', 'wingPlume', 'wingQuill', 'relicChest', 'backTome', 'backTomePlus', 'agTome2'] // companions, wings, relics, Back Accessory skill tomes
  },
  commonBy: { moon: ['setAurora'], ember: ['badgeOre'], star: ['titanKey'], bloom: ['relicDust', 'matFootprint', 'backTome'] },
  // Items that drop as a stack (count per prize).
  rareN: { compGearStone: 10, compFire: 2 },
  rareOf(rite) { return [...this.rare, ...(this.rareBy[rite.id] || [])]; },
  commonOf(rite) { return [...this.common, ...(this.commonBy[rite.id] || [])]; },
  common: ['exp1', 'gold1', 'shardbag', 'stonebag', 'chest1'],
  luckMax: 15, auraTiers: 5,
  // The rite's wings are certain only at pull 1,800 of the event (user: "wings are 'guaranteed' at 1,800 pulls"); the
  // aura and the ultra prize are never guaranteed. 900 since 2026-12-18 (user: "1,800 pulls is ~1,140 EUR, not comparable with wings
  // sold for 13 EUR"); the Wing Atelier (wingshop.js) also sells showpiece wings week by week.
  grandAt: 900,
  // Celestial Bloom: every Jackpot Level above 1 raises the odds of orbs, skins, auras and wings by jackStep (placeholder).
  jackStep: .06,
  // Milestones of one event, by pulls made in it: cur = tickets of this rite back, prisms, pick = choose a prize. Only
  // some rites have them (Rites.list[].extra). Tickets of the NEXT rite for pulls here are the Wishwell's Goals
  // (src/wishwell.js, like the reference's Adventure Goals), claimed there by hand, not paid here.
  steps: [],
  extras: {
    // Dragon Hoard's Accumulative Rewards (user photos): its own tickets back, a Dragon Pearl at 300.
    dragon: [{ at: 120, cur: 750 }, { at: 250, cur: 1750 }, { at: 300, pearl: 1 }, { at: 400, cur: 2500 }, { at: 600, cur: 3000 }, { at: 950, cur: 4000 }, { at: 1350, cur: 4000 }, { at: 1800, cur: 4000 }],
    choice: [{ at: 360, pick: 1 }, { at: 720, pick: 1 }, { at: 800, pick: 1 }],
    // Moonwell's own returns (the reference's MagicRite: 80 / 160 / 250 / 385 / ~585 pulls).
    returns: [{ at: 80, cur: 800 }, { at: 160, cur: 1600 }, { at: 250, cur: 2400 }, { at: 385, cur: 3200 }, { at: 585, cur: 4000 }],
    // Celestial Bloom (the reference's GodGacha): Total Draw prisms at 1 / 20 / 35 / 50 pulls and Jackpot Levels 2-7 (jl): own
    // tickets back, 50 free pulls at Lv. 6 and Lv. 7 (fp, banked in ev.fp, used before tickets).
    jackpot: [{ at: 1, prisms: 20 }, { at: 10, cur: 500, jl: 2 }, { at: 20, prisms: 30 }, { at: 26, cur: 500, jl: 3 }, { at: 35, prisms: 50 }, { at: 50, prisms: 100 },
      { at: 70, prisms: 150, jl: 4 }, { at: 136, cur: 1000, jl: 5 }, { at: 241, fp: 50, jl: 6 }, { at: 409, fp: 50, jl: 7 }]
  },
  // Ticket packs for prisms, once each per event, each step dearer (user photos of the reference's Secret Shop: 500
  // tickets for 50, 100 ... 450 crystals), all cheaper than the 1:1 exchange; and the Dust Shop. Tickets are NEVER sold
  // for real money directly (user): when payments come, money buys prism packs with tickets only as a bonus.
  // After the nine dearer-each-time packs (50 ... 450), 500 tickets always cost packMore 500 prisms, no limit (user photos
  // 2026-12-04: "the more pulls the dearer; after 450 prisms it is always 500"). Index packs.length = that open row;
  // saves from before kept index 9 (the old once-only 500 pack): still valid (packsOld). Bought open rows: optional ev.more.
  packs: [50, 100, 150, 200, 250, 300, 350, 400, 450], packMore: 500, packsOld: 10, packTickets: 500,
  // Secret Shop prism packs (user: "you can also buy prisms for euros, with tickets and a few shards of some pet that
  // changes"): money buys PRISMS; tickets of the running rite and copies of the rite's featured pet come as a bonus.
  // Once per rite each. Real payment is not connected (cashBuy refuses), the rows only show the offer.
  cashPacks: [{ eur: 0.99, prisms: 60, tickets: 50, pet: 2 }, { eur: 4.99, prisms: 300, tickets: 150, pet: 4 }, { eur: 14.99, prisms: 980, tickets: 500, pet: 12 },
    { eur: 19.99, prisms: 1280, tickets: 650, pet: 16 }, { eur: 29.99, prisms: 1980, tickets: 1000, pet: 30 }, { eur: 49.99, prisms: 3280, tickets: 1680, pet: 50 }],
  // The featured pet of a rite: Super Rare familiars in turn (d34..d43), one per rite.
  featuredPet(period) { const ids = ['d34', 'd35', 'd36', 'd37', 'd38', 'd39', 'd40', 'd41', 'd42', 'd43']; return ids[((period % ids.length) + ids.length) % ids.length]; },
  // Pet copies: the first unlocks the pet if she lacks it, the rest are spare copies (Synthesize / star-up material).
  givePet(s, id, n) {
    if (!(n > 0)) return 0; let rest = n;
    if (!(s.owned || []).includes(id)) { s.owned = [...(s.owned || []), id]; rest--; }
    if (rest > 0) { if (typeof WonderGear !== 'undefined') WonderGear.addPetSpare(s, id, rest); else (s.petSpares ??= {})[id] = ((s.petSpares || {})[id] || 0) + rest; }
    return n;
  },
  // What a paid pack would grant (used by the payment flow when it exists, and by tests).
  cashGrant(s, i, now = Date.now()) {
    const v = this.state(s, now), p = this.cashPacks[i], rite = this.rite(v.ev.period);
    if (!p || (v.ev.cash || []).includes(i)) return null;
    v.ev.cash = [...(v.ev.cash || []), i]; s.scales = (s.scales || 0) + p.prisms; v.t[rite.id] = (v.t[rite.id] || 0) + p.tickets;
    this.givePet(s, this.featuredPet(v.ev.period), p.pet);
    // a real-money pack counts like any top-up: Top-up Fest progress, SVIP points, Starlight Grace sigils
    globalThis.Topup?.festRecord?.(s, p.eur, now, p.prisms); globalThis.Patron?.addEur?.(s, p.eur);
    const grace = typeof Grace !== 'undefined' ? Grace.thank(s, p.eur) : {};
    return { prisms: p.prisms, tickets: p.tickets, pet: p.pet, rite, grace };
  },
  dust: { ultra: 1000, wings: 300, aura: 100, orb: 20, pull: 40, orbBuy: 300 },
  // A repeat of wings she owns (user: "wings dropped 2-3 times and that gives almost nothing") raises THAT wing in Wing
  // Ascension at once: +lv levels (free) and Starlight Quills for its stars; levels past the cap become Wing Plumes.
  dup: { wings: { lv: 10, quill: 10 }, ultra: { lv: 15, quill: 22 }, plumePerLv: 6 },
  // a repeat of owned wings: one more copy toward the next star (copyNeed) until the top star, stardust after it
  wingCopy(s, v, r, max, dust) {
    v.wc ??= {}; const t = 1 + (v.wc[r.id] || 0);
    if (1 + t <= this.copiesFor(max)) { v.wc[r.id] = t; this.copyNote(r, 1 + t, max); } else { v.dust += dust; r.dust = dust; }
  },
  // Celestial Essence and the wing collection (2026-12-20, user's test plan "embed the proposed mechanics into Star Rites"): a repeat of
  // owned Star Rites wings gives Celestial Essence (`essRate`: MR set wings 10, grand / SP wings 25, ultra 50 = one copy of that kind),
  // spent on copies of ANY owned Star Rites wings (`essBuy`; a copy costs the target's rate). Rite Seals and the Friendship Warehouse
  // still give a copy straight away. The strongest pair counts in full, every other pair at `collShare` (`wingList`, read by `bonus`;
  // Wing Atelier packs are part of a pair's multiplier). Every `catchDays` days played she may pick one Star Rites wing pair she lacks
  // (set or grand wings, never the ultras; `gift`). Balance knobs can be overridden on a test device (`tune`, localStorage `wow-tune`).
  collShare: .25, essRate: { set: 10, grand: 25, ultra: 50 }, catchDays: 180,
  tuneKeys: ['collShare', 'catchDays'],
  tune(o) { for (const k of this.tuneKeys) if (typeof o?.[k] === 'number' && o[k] > 0) this[k] = o[k]; if (o?.essRate) for (const k of ['set', 'grand', 'ultra']) if (o.essRate[k] > 0) this.essRate[k] = o.essRate[k]; },
  wingKind(id) { return this.isUltra(id) ? 'ultra' : this.wingSet().some(w => w.id === id) ? 'set' : 'grand'; },
  essRateOf(id) { return this.essRate[this.wingKind(id)]; },
  wingBase(id) { return this.isUltra(id) ? this.ultraById(id).stats : this.wingStatsOf(id); },
  wingMax(id) { return this.isUltra(id) ? this.ultraTiers : this.wingTiers; },
  allWingIds() { return [...this.riteWingIds(), ...this.ultras().map(u => u.id)]; },
  // owned Star Rites wings, strongest first: mul = stars (first copy 1, +dupStep a star) + Wing Atelier extra packs
  wingList(s) {
    const A = globalThis.Atelier, score = (st, m) => m * ((st.finalPercent || 0) * 3 + (st.attackPercent || 0) + (st.healthPercent || 0) + (st.defensePercent || 0) + (st.attack || 0) / 1000);
    return this.allWingIds().map(id => { const t = this.wingTier(s, id); if (!t) return null; const mul = this.starMul(t) + (A ? A.extra(s, id) : 0), st = this.wingBase(id); return { id, t, mul, st, sc: score(st, mul) }; })
      .filter(Boolean).sort((a, b) => b.sc - a.sc).map((w, i) => ({ ...w, share: i ? this.collShare : 1, main: !i }));
  },
  mainWing(s) { return this.wingList(s)[0]?.id || ''; },
  essence(s) { return s.rites?.ce || 0; },
  // copies a wing still takes before its top star
  essRoom(s, id) { if (!this.wingTier(s, id)) return 0; return this.copiesFor(this.wingMax(id)) - 1 - (s.rites?.wc?.[id] || 0); },
  essToStar(s, id) { const t = this.wingTier(s, id), max = this.wingMax(id); if (!t || t >= max) return 0; return this.copiesFor(t + 1) - 1 - (s.rites?.wc?.[id] || 0); },
  essBuy(s, id, n = 1) {
    const v = s.rites; if (!v || !this.allWingIds().includes(id)) return null; n = Math.min(n, this.essRoom(s, id)); if (n < 1) return null;
    const cost = n * this.essRateOf(id); if ((v.ce || 0) < cost) return null;
    v.ce -= cost; v.wc ??= {}; v.wc[id] = (v.wc[id] || 0) + n; return { id, n, cost, tier: this.wingTier(s, id) };
  },
  // days played (a new UTC day seen by `state`) and the catch-up picks they give
  giftLeft(s) { const a = s.rites?.ad; return a ? Math.max(0, Math.floor(a.n / this.catchDays) - (a.u || 0)) : 0; },
  giftNext(s) { const a = s.rites?.ad || { n: 0 }; return this.catchDays - a.n % this.catchDays; },
  giftPool(s) { const own = s.reinaFashion?.wingSkins || []; return this.riteWingIds().filter(id => !own.includes(id) && !this.legacyWings[id]); },
  gift(s, id) {
    if (!this.giftLeft(s) || !this.giftPool(s).includes(id)) return null; s.rites.ad.u = (s.rites.ad.u || 0) + 1;
    s.reinaFashion ??= { owned: 0, equipped: 0 }; s.reinaFashion.wingSkins = [...(s.reinaFashion.wingSkins || []), id]; return { id };
  },
  copyNote(r, copies, max) { const p = this.starProg(copies, max); r.tier = p.star; if (p.need) r.next = p.have + '/' + p.need; },
  wingEss(v, r) { const n = this.essRateOf(r.id); v.ce = (v.ce || 0) + n; r.ess = n; },
  dupWing(s, r, d) {
    const W = globalThis.WingUp, max = W ? W.maxLv : 50; s.wingup ??= { lv: {}, st: {} }; s.wingup.lv ??= {}; s.wingup.st ??= {};
    const cur = s.wingup.lv[r.id] || 0, up = Math.min(d.lv, max - cur), plume = (d.lv - up) * this.dup.plumePerLv;
    if (up > 0) s.wingup.lv[r.id] = cur + up;
    s.bag ??= {}; s.bag.wingQuill = (s.bag.wingQuill || 0) + d.quill; if (plume) s.bag.wingPlume = (s.bag.wingPlume || 0) + plume;
    r.dup = { lv: up, to: cur + up, quill: d.quill, plume };
  },
  welcome: 1000,
  // Altar tiers (user photos of the reference's gacha: three reward rows, each pays "a selection reward" every N pulls of
  // the event; every item has its own limit per event, shown as left / limit). Items: [kind, id, n, limit].
  tiers: [
    { id: 'legend', name: 'Legendary', every: 500, items: [['aura', '', 1, 2], ['item', 'chest3', 1, 2], ['orb', '', 1, 2], ['item', 'chest3', 2, 3], ['item', 'gembox', 3, 3]] },
    { id: 'rare', name: 'Rare', every: 240, items: [['foot', '', 1, 2], ['item', 'chest2', 2, 4], ['item', 'petegg', 1, 3], ['item', 'sealbag', 2, 4], ['item', 'wish', 5, 4], ['item', 'gembox', 1, 4], ['item', 'essence', 2, 4]] },
    { id: 'ord', name: 'Ordinary', every: 60, items: [['item', 'exp1', 5, 12], ['item', 'gold1', 5, 12], ['item', 'shardbag', 2, 10], ['item', 'stonebag', 3, 10], ['item', 'chest1', 2, 10], ['item', 'stam', 3, 8]] }
  ],
  // Prism value of each prize, shown on the result card and as "This pull's value".
  values: { rxAurora: 2000, rxEmber: 2000, rxMoonveil: 2000, rxSeraph: 6000, rxEclipse: 2000, rxLotus: 600, rxAzure: 600, paChrono: 2000, paSunflare: 2000, paAstral: 2000, paTide: 2000, paPhoenix: 2000, paAbyss: 2000, paStarglint: 600, paRosebloom: 600, sdNight: 6000, sdJade: 6000, sfScepter: 2000, sfLantern: 2000, sfTwinblade: 2000, sfOrrery: 4000, sfRunewheel: 4000, sfHarp: 4000, sfTalon: 4000, sfHelm: 4000, sfScales: 4000, sfScythe: 5000, hwMagma: 2000, hwBloom: 2000, hwStarlace: 2000, hwComet: 2000, hwWyrm: 2000, hwPrism: 2000, hwDawn: 6000, hwVoid: 2000, hwCinder: 2000, hwVerdant: 600, hwLily: 600, agSunlion: 2000, agAbyss: 2000, agWildhorn: 2000, agArcforge: 4000, agSeraph: 4000, agDragon: 4000, agTome1: 80, agTome2: 160, agTome3: 400, agTome4: 1200, agGlacier: 600, agRose: 600, cloakDream: 2500, backSunwatch: 2500, backRose: 2500, backTome: 90, backTomePlus: 400, ultra: 20000, wings: 3000, pet: 3000, dragonPearl: 400, relicDust: 20, aura: 1200, orb: 300, chest3: 400, gembox: 240, petegg: 300, chest2: 160, sealbag: 120, wish: 60, rosePouch: 150, titanSeal: 260, titanKey: 120, relicChest: 220, ascendShard: 180, evoOre: 100, wingQuill: 200, divineSpark: 260, spiritEmber: 140, mythPlume: 320, petTreat: 60, essence: 90, awakenCore: 120, enchantScroll: 120, rebirthStone: 260, setAurora: 60, setStar: 300, setMoon: 600, badgeOre: 50, compGearStone: 100, compFire: 300, hoardCoffer: 2000, setSun: 1500, shadeSoul: 600, sparrowFeather: 600, shards: 180, matMount: 80, matElf: 80, matCloak: 80, matFootprint: 60, wingPlume: 90, exp1: 20, gold1: 30, shardbag: 60, stonebag: 40, chest1: 50, stam: 30, exp2: 120, gold2: 200, gearbox: 150 },
  value(r) { return r.kind === 'wings' && this.wingSet().some(w => w.id === r.id) ? 1800 : r.kind === 'skin' ? (r.rar === 'mr' ? 3000 : r.rar === 'ur' ? 2500 : 900) : (this.values[r.kind === 'item' ? r.id : r.kind] || 20) * (r.n || 1); },
  logMax: 50,
  // Win feed (user: "a feed of other people's wins is very important"): a deterministic stream of AI adventurers'
  // big prizes from the clock (same for everyone, same after a reload), one slot every feedSlot ms; a slot holds a
  // win with feedOdds.any. Shares among the wins: ultra / wings / aura / orb. Her own big prizes (from her log) join
  // the stream under her name. All placeholders; every other name is an AI adventurer and is labelled AI.
  feedSlot: 15000, feedKeep: 30,
  feedOdds: { any: .7, ultra: .002, wings: .08, aura: .35 },
  feedNames: ['Lyra', 'Kaelen', 'Mirabel', 'Thorne', 'Seraphine', 'Orrin', 'Elowen', 'Bram', 'Isolde', 'Fennick', 'Rowan',
    'Calla', 'Darian', 'Nimue', 'Perrin', 'Sylva', 'Tobiah', 'Wren', 'Aldric', 'Junie', 'Corwin', 'Maelis', 'Hollis', 'Aveline'],
  // Showpieces scale with the hero (economy pass 2026-12-13, user target "a premium prize must be a big jump against the power of a
  // player at that stage"): every gacha prize also carries All Stats Bonus (finalPercent: ATK, HP, DEF after every other bonus), so its
  // share of power stays about the same at any level (flat stats alone fell from ~6% of power on day 7 to ~1% on day 90 of the sim).
  // Minor prizes (auras, UR skins / cloaks / trails, Moonwell set wings) carry 2, not 5 (same day): over 180 days a free player piled
  // them up to 66% of power and growth sped up instead of slowing; the grand prizes keep their big jump.
  auraStats: { attack: 150, health: 1500, attackPercent: 3, healthPercent: 3, finalPercent: 2 },
  // Repeats are worth as much as the first copy (user: "a new item gives 30 million CP, a repeat only 1,500 ATK"): like the
  // Supreme Sets, every copy is a tier and each tier adds the item's full stats once more. Rite wings now have their own
  // activation stats (they gave none before Wing Ascension). Copies of wings live in optional `S.rites.wc {wingId: n}`.
  wingStats: { attack: 1500, penetration: 500, defense: 500, healthPercent: 3, critResistance: 1.2, finalPercent: 18 },   // the grand wings of a rite (MR)
  wingTiers: 10, ultraTiers: 5, orbTiers: 5,
  // Weak repeats like the reference (user 2026-12-13, photo of a 2-star MR look: the next star needs 2 copies and adds only ~20%;
  // "even with two of them the upgrade is almost nothing"): star n (n >= 2) needs copyNeed[n-2] more copies and adds dupStep of
  // the first copy's stats. Copy counts stay in the save (wc / sk / auras / orbs); only copies -> stars changed.
  copyNeed: [1, 2, 2, 3, 3, 4, 4, 5, 5], dupStep: .3,
  copiesFor(star) { let c = star > 0 ? 1 : 0; for (let i = 0; i < star - 1; i++) c += this.copyNeed[i]; return c; },
  starsFrom(copies, max) { let st = 0; while (st < max && copies >= this.copiesFor(st + 1)) st++; return st; },
  starMul(t) { return t ? 1 + this.dupStep * (t - 1) : 0; },
  // {star, have, need}: copies toward the next star (need 0 at the top)
  starProg(copies, max) { const st = this.starsFrom(copies, max); return st >= max ? { star: st, have: 0, need: 0 } : { star: st, have: copies - this.copiesFor(st), need: this.copiesFor(st + 1) - this.copiesFor(st) }; },
  wingTier(s, id) { const own = (s.reinaFashion?.wingSkins || []).includes(id); if (!own) return 0; return this.starsFrom(1 + (s.rites?.wc?.[id] || 0), this.isUltra(id) ? this.ultraTiers : this.wingTiers); },
  orbTier(s, id) { return this.starsFrom(s.rites?.orbs?.[id] || 0, this.orbTiers); },
  orbStats: { attack: 40, health: 400 },
  orbSets: [[4, { attackPercent: 2 }], [7, { attackPercent: 2, healthPercent: 3 }], [10, { damageBonus: 5 }]],

  period(now = Date.now()) { return Math.floor((now - this.anchor) / (this.eventDays * 864e5)); },
  rite(period) { const n = this.list.length; return this.list[((period % n) + n) % n]; },
  ends(period) { return this.anchor + (period + 1) * this.eventDays * 864e5; },
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  orbName(id) { return (this.orbs.find(o => o[0] === id) || [, id])[1]; },
  jackLevel(v, rite) { return rite.extra === 'jackpot' ? 1 + this.milestones(rite).filter(m => m.jl && v.ev.got.includes(m.at)).length : 1; },
  milestones(rite) { return [...this.steps, ...(this.extras[rite.extra] || [])].sort((a, b) => a.at - b.at); },

  // The save part, with the event clock applied: a new event starts a fresh counter (tickets stay).
  state(s, now = Date.now()) {
    const p = this.period(now);
    let v = s.rites;
    if (!v) { v = s.rites = { t: {}, auras: {}, aura: '', orbs: {}, dust: 0, ev: null }; v.t[this.rite(p).id] = this.welcome; }
    // The finished event's pull count stays in `prev` for the Wishwell (goals left unclaimed, coins; src/wishwell.js).
    if (v.ev && v.ev.period !== p && v.ev.pulls > 0) { v.prev = { period: v.ev.period, pulls: v.ev.pulls }; if (v.ev.pulls >= this.favMin && !v.ev.nw) v.fav = p; }
    const dn = Math.floor(now / 864e5); v.ad ??= { d: 0, n: 0, u: 0 }; if (v.ad.d !== dn) { v.ad.d = dn; v.ad.n++; }
    if (!v.ev || v.ev.period !== p) v.ev = { period: p, pulls: 0, luck: 0, got: [], picks: 0, grand: false, packs: [], free: '' };
    return v;
  },
  tickets(s, id) { return (s.rites?.t?.[id]) || 0; },
  freeReady(s, now = Date.now()) { return this.state(s, now).ev.free !== this.day(now); },

  // One prize. Luck is checked after chance.
  // Novelty (user 2026-12-16: "a month of duplicates and nothing new, people give up; keep the interest, balanced by the wallet"):
  // a skin / set wings / relic band picks one she lacks with `preferNew` odds; a rite gives one item she lacks at pull `newAt`
  // if nothing new came before (`newAtFav` when the previous rite gave her nothing new after `favMin` pulls), and one rare item
  // she lacks (rite skin or aura) at pull `rareAt`. Copies of owned prizes stay copies; the 1,800 grand prize is unchanged.
  preferNew: .7, newAt: 150, newAtFav: 60, favMin: 100, rareAt: 300, rareShare: .5,
  // hidden (user 2026-12-16: "the gacha is not about promises; the only promise is pull 1,800"): nothing about newAt / rareAt is
  // shown; `preferNew` applies only when her last showpiece was a duplicate (`v.ln` 0), so new and repeats take turns; the
  // rare gift comes in `rareShare` of the rites (seeded by the period).
  relicIds(rite) { return (this.relicBy[rite.id] || []).map(([id]) => id); },
  owns(s, v, kind, id) {
    if (kind === 'skin') return (v.sk?.[id] || 0) > 0; if (kind === 'aura') return (v.auras?.[id] || 0) > 0;
    if (kind === 'wings') return (s?.reinaFashion?.wingSkins || []).includes(id); if (kind === 'relic') return (v.rel?.[id] || 0) > 0; return true;
  },
  lacking(s, v, rite, kinds) { const out = [];
    if (kinds.includes('relic')) for (const id of this.relicIds(rite)) if (!this.owns(s, v, 'relic', id)) out.push({ kind: 'item', id, n: 1, rarity: 'epic' });
    if (kinds.includes('weapon')) for (const id of this.weaponIds(rite)) if (!this.owns(s, v, 'relic', id)) out.push({ kind: 'item', id, n: 1, rarity: 'epic' });
    if (kinds.includes('wings')) for (const w of this.wingsOf(rite)) if (!this.owns(s, v, 'wings', w.id)) out.push({ kind: 'wings', id: w.id, name: w.name, rarity: 'mythic' });
    if (kinds.includes('skin')) for (const k of this.skinsOf(rite)) if (!this.owns(s, v, 'skin', k.id)) out.push(this.skinPrize(k));
    if (kinds.includes('aura') && this.auras[rite.id] && !this.owns(s, v, 'aura', rite.id)) out.push({ kind: 'aura', id: rite.id, name: this.auras[rite.id], rarity: 'mythic' });
    return out; },
  novelty(s, v, rite, rng) { const ev = v.ev, at = ev.pulls + 1;
    if (at === (v.fav === ev.period ? this.newAtFav : this.newAt) && !ev.nw) { const l = this.lacking(s, v, rite, ['relic', 'weapon', 'wings']); const m = l.length ? l : this.lacking(s, v, rite, ['skin', 'aura']); if (m.length) return { ...m[Math.floor(rng() * m.length)], gift: 'new' }; }
    if (at === this.rareAt && this.feedRand(ev.period, 77) < this.rareShare) { const l = this.lacking(s, v, rite, ['skin', 'aura']); if (l.length) return { ...l[Math.floor(rng() * l.length)], gift: 'rare' };
      const sk = this.skinsOf(rite).filter(k => (v.sk?.[k.id] || 0) < this.copiesFor(this.skinTiers)).sort((a, b) => (v.sk?.[a.id] || 0) - (v.sk?.[b.id] || 0))[0]; if (sk) return { ...this.skinPrize(sk), gift: 'rare' }; }
    return null; },
  roll(v, rite, rng, s) {
    if (s) { const g = this.novelty(s, v, rite, rng); if (g) { v.ev.pulls++; v.ev.luck = 0; return g; } }
    // No pity for the big prizes: full luck only turns a small prize into a Wish Orb.
    const ev = v.ev, forceLuck = ev.luck + 1 >= this.luckMax, forceGrand = !ev.grand && ev.pulls + 1 >= this.grandAt;
    let tier;
    if (forceGrand) tier = 'wings';
    else {
      const r = rng(), jb = 1 + (this.jackLevel(v, rite) - 1) * this.jackStep, o0 = this.oddsOf(rite), o = jb > 1 ? Object.fromEntries(Object.entries(o0).map(([k, x]) => [k, k === 'rare' ? x : x * jb])) : o0;
      let a = 0; tier = 'common';
      for (const k of ['ultra', 'wings', 'wingset', 'pearl', 'skin', 'aura', 'weapon', 'orb', 'relic', 'treasure', 'rare']) { a += o[k] || 0; if (r < a) { tier = k; break; } }
      if (forceLuck && (tier === 'rare' || tier === 'common')) tier = 'orb';
    }
    ev.pulls++; ev.luck = tier === 'rare' || tier === 'common' ? ev.luck + 1 : 0;
    if (tier === 'ultra') { const u = this.ultraOf(rite); return { kind: 'ultra', id: u.id, name: u.name, rarity: 'ultra' }; }
    if (tier === 'wings') { ev.grand = true; return this.grandOf(rite); }
    const fresh = k => { if (!s || v.ln === 1) return null; const l = this.lacking(s, v, rite, [k]); return l.length && rng() < this.preferNew ? l[Math.floor(rng() * l.length)] : null; };
    if (tier === 'wingset') { const f = fresh('wings'); if (f) return f; const ws = this.wingsOf(rite), w = ws[Math.min(ws.length - 1, Math.floor(rng() * ws.length))]; return { kind: 'wings', id: w.id, name: w.name, rarity: 'mythic' }; }
    if (tier === 'pearl') return { kind: 'item', id: 'dragonPearl', n: 1, rarity: 'epic' };
    if (tier === 'skin') return fresh('skin') || this.skinPrize(this.skinPick(rng, rite));
    if (tier === 'aura') return { kind: 'aura', id: rite.id, name: this.auras[rite.id], rarity: 'mythic' };
    if (tier === 'orb') { const o = this.orbs[Math.floor(rng() * this.orbs.length)]; return { kind: 'orb', id: o[0], name: o[1], rarity: 'epic' }; }
    if (tier === 'weapon') return fresh('weapon') || { kind: 'item', id: this.weaponPick(rite, rng()), n: 1, rarity: 'epic' };
    if (tier === 'relic') return fresh('relic') || { kind: 'item', id: this.relicPick(rite, rng()), n: 1, rarity: 'epic' };
    if (tier === 'treasure') { const t = this.treasureBy[rite.id] || ['chest3']; return { kind: 'item', id: t[Math.floor(rng() * t.length)], n: 1, rarity: 'epic' }; }
    // Dragon Hoard's rare tier: one more slot = pet shards; the same random number picks the pet (no extra draw).
    const pool = tier === 'rare' ? this.rareOf(rite) : this.commonOf(rite), pets = tier === 'rare' && rite.id === 'ember' ? this.shardPets() : [], x = rng() * (pool.length + (pets.length ? 1 : 0)), i = Math.floor(x);
    if (i >= pool.length) { const p = pets[Math.min(pets.length - 1, Math.floor((x - i) * pets.length))]; return { kind: 'shards', id: p.id, name: p.name + ' Shards', n: this.shardsN, rarity: 'rare' }; }
    const id = pool[i]; return { kind: 'item', id, n: this.rareN[id] || 1, rarity: tier };
  },
  // Gives one prize to the save. Returns what was added (duplicates become stardust).
  give(s, v, r) {
    if (r.kind === 'ultra') {
      s.reinaFashion ??= { owned: 0, equipped: 0 }; const own = s.reinaFashion.wingSkins || [];
      if (own.includes(r.id)) { if (r.copy) this.wingCopy(s, v, r, this.ultraTiers, this.dust.ultra); else this.wingEss(v, r); this.dupWing(s, r, this.dup.ultra); } else { s.reinaFashion.wingSkins = [...own, r.id]; r.tier = 1; }
    } else if (r.kind === 'wings') {
      s.reinaFashion ??= { owned: 0, equipped: 0 }; const own = s.reinaFashion.wingSkins || [];
      if (own.includes(r.id)) { if (r.copy) this.wingCopy(s, v, r, this.wingTiers, this.dust.wings); else this.wingEss(v, r); this.dupWing(s, r, this.dup.wings); }
      else { s.reinaFashion.wingSkins = [...own, r.id]; r.tier = 1; r.isNew = true; }
    } else if (r.kind === 'pet') {
      // a new pet joins her; a repeat gives a whole set of its shards (stars in the Pets room)
      const need = globalThis.WonderGear?.petShardNeed || 50;
      if (!(s.owned || []).includes(r.id)) { s.owned = [...(s.owned || []), r.id]; r.isNew = true; }
      else { if (globalThis.WonderGear?.addPetShards) WonderGear.addPetShards(s, r.id, need); else (s.petShards ??= {})[r.id] = (s.petShards?.[r.id] || 0) + need; r.shards = need; }
    } else if (r.kind === 'skin') {
      const k = this.skinOf(r.id), c = v.sk?.[r.id] || 0;
      if (c >= this.copiesFor(this.skinTiers)) { const d = this.skinDust[k.rar]; v.dust += d; r.dust = d; }
      else {
        v.sk = { ...(v.sk || {}), [r.id]: c + 1 }; this.copyNote(r, c + 1, this.skinTiers);
        if (!c) {
          r.isNew = true;
          if (k.kind === 'elf' || k.kind === 'cloak' || k.kind === 'footprint') { const e = k.kind + ':' + k.id; if (!(s.companionSkins || []).includes(e)) s.companionSkins = [...(s.companionSkins || []), e]; }
          else if (!(s.mountsOwned || []).includes(k.id)) s.mountsOwned = [...(s.mountsOwned || []), k.id];
        }
      }
    } else if (r.kind === 'aura') {
      const c = v.auras[r.id] || 0; if (!c) r.isNew = true; if (c >= this.copiesFor(this.auraTiers)) { v.dust += this.dust.aura; r.dust = this.dust.aura; } else { v.auras[r.id] = c + 1; this.copyNote(r, c + 1, this.auraTiers); }
      if (!v.aura) v.aura = r.id;
    } else if (r.kind === 'orb') {
      const c = v.orbs[r.id] || 0; if (c >= this.copiesFor(this.orbTiers)) { v.dust += this.dust.orb; r.dust = this.dust.orb; } else this.copyNote(r, c + 1, this.orbTiers); v.orbs[r.id] = c + 1;
    } else if (r.kind === 'item') { s.bag ??= {}; s.bag[r.id] = (s.bag[r.id] || 0) + r.n; if (this.isRelicItem(r.id)) { if (!(v.rel?.[r.id])) r.isNew = true; v.rel = { ...(v.rel || {}), [r.id]: Math.min(9999, (v.rel?.[r.id] || 0) + 1) }; } }
    else if (r.kind === 'shards') { const isNew = globalThis.WonderGear?.addPetShards ? WonderGear.addPetShards(s, r.id, r.n) : ((s.petShards ??= {})[r.id] = (s.petShards[r.id] || 0) + r.n, false); if (isNew) r.isNew = true; }
    return r;
  },
  // Pays every milestone the counter has passed. Returns the list of paid rows.
  // Rites with claim: true (Dragon Hoard, user photos of the reference's Accumulative Rewards: "Claim" per row) keep
  // their rows until she claims them by hand (claimStep); the others pay as they are reached.
  settle(s, v, rite, rng, only) {
    const next = this.rite(v.ev.period + 1), paid = [];
    if (rite.claim && only == null) return paid;
    for (const m of this.milestones(rite)) {
      if (v.ev.pulls < m.at || v.ev.got.includes(m.at) || (only != null && m.at !== only)) continue;
      v.ev.got.push(m.at); const row = { at: m.at };
      if (m.next) { v.t[next.id] = (v.t[next.id] || 0) + m.next; row.next = m.next; row.nextId = next.id; }
      if (m.cur) { v.t[rite.id] = (v.t[rite.id] || 0) + m.cur; row.cur = m.cur; }
      if (m.prisms) { s.scales = (s.scales || 0) + m.prisms; row.prisms = m.prisms; }
      if (m.pearl) { s.bag ??= {}; s.bag.dragonPearl = (s.bag.dragonPearl || 0) + m.pearl; row.pearl = m.pearl; }
      if (m.orb) { const missing = this.orbs.filter(o => !v.orbs[o[0]]), o = (missing.length ? missing : this.orbs)[Math.floor(rng() * (missing.length || this.orbs.length))]; row.orb = this.give(s, v, { kind: 'orb', id: o[0], name: o[1], rarity: 'epic' }); }
      if (m.fp) { v.ev.fp = (v.ev.fp || 0) + m.fp; row.fp = m.fp; }
      if (m.jl) row.jl = m.jl;
      if (m.pick) row.pick = 1;
      paid.push(row);
    }
    return paid;
  },
  claimable(s) { const v = s.rites; if (!v?.ev) return []; const rite = this.rite(v.ev.period); return rite.claim ? this.milestones(rite).filter(m => v.ev.pulls >= m.at && !v.ev.got.includes(m.at)) : []; },
  // Claims one reached row (at) or all of them (at null). Returns the paid rows.
  claimStep(s, at = null, rng = Math.random, now = Date.now()) {
    const v = this.state(s, now), rite = this.rite(v.ev.period); if (!rite.claim) return [];
    return this.claimable(s).filter(m => at == null || m.at === at).flatMap(m => this.settle(s, v, rite, rng, m.at));
  },
  picksOpen(s) { const v = s.rites; if (!v?.ev) return 0; const rite = this.rite(v.ev.period); return this.milestones(rite).filter(m => m.pick && v.ev.got.includes(m.at)).length - v.ev.picks; },
  // count = 1 or 10; free = the daily free pull.
  pull(s, count, rng = Math.random, now = Date.now(), free = false) {
    const v = this.state(s, now), rite = this.rite(v.ev.period);
    if (free) { if (count !== 1 || v.ev.free === this.day(now)) return { ok: false, err: 'free' }; v.ev.free = this.day(now); }
    else if ((v.ev.fp || 0) >= count) v.ev.fp -= count;
    else {
      const need = this.cost * count, short = need - this.tickets(s, rite.id);
      // Auto-purchase: the missing tickets are bought 1:1 with prisms when she turned it on.
      if (short > 0 && v.auto && (s.scales || 0) >= short) { s.scales -= short; v.t[rite.id] = (v.t[rite.id] || 0) + short; }
      if (this.tickets(s, rite.id) < need) return { ok: false, err: 'tickets', need };
      v.t[rite.id] -= need;
    }
    const results = []; for (let i = 0; i < count; i++) { const r = this.give(s, v, this.roll(v, rite, rng, s)); if (r.isNew && r.kind !== 'shards' && r.kind !== 'pet') v.ev.nw = (v.ev.nw || 0) + 1; if (r.kind === 'skin' || r.kind === 'wings' || r.kind === 'aura' || (r.kind === 'item' && v.rel?.[r.id])) v.ln = r.isNew ? 1 : 0; results.push(r); }
    const paid = this.settle(s, v, rite, rng);
    this.record(v, results, now);
    const scales = rite.extra === 'dragon' ? this.scalesPerPull * count : 0; if (scales) v.sc = (v.sc || 0) + scales;
    const seals = this.sealPerPull * count; v.ps = (v.ps || 0) + seals;
    return { ok: true, results, paid, rite, scales, seals, value: results.reduce((a, r) => a + this.value(r), 0) };
  },
  feedRand(n, k) { let x = (Math.imul(n, 2654435761) ^ Math.imul(k + 1, 1597334677)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; x = Math.imul(x, 3266489917) >>> 0; x ^= x >>> 16; return (x >>> 0) / 4294967296; },
  // The AI win in slot n, or null.
  feedAt(n) {
    const r = k => this.feedRand(n, k), o = this.feedOdds;
    if (r(0) >= o.any) return null;
    const t = n * this.feedSlot + Math.floor(r(1) * this.feedSlot), rite = this.rite(this.period(t)), q = r(2);
    const kind = q < o.ultra ? 'ultra' : q < o.ultra + o.wings ? 'wings' : q < o.ultra + o.wings + o.aura ? 'aura' : 'orb';
    let id = kind === 'ultra' ? this.ultraOf(rite).id : kind === 'wings' ? rite.wings : kind === 'aura' ? rite.id : this.orbs[Math.floor(r(3) * this.orbs.length)][0], k = kind;
    if (kind === 'ultra' && !this.ultraBy[rite.id] && rite.extra === 'dragon') { k = 'wings'; id = rite.wings; }   // Dragon Hoard has no ultra: its SP wings
    if (kind === 'aura' && this.wingsOf(rite).length && r(7) < .75) { k = 'wings'; id = this.wingsOf(rite)[Math.floor(r(8) * this.wingsOf(rite).length)].id; }   // Moonwell: mostly its wings
    else if (kind === 'aura' && this.skinsOf(rite).length && r(7) < .6) { k = 'skin'; id = this.skinPick(() => r(8), rite).id; }   // every rite has skins
    return { t, name: this.feedNames[Math.floor(r(4) * this.feedNames.length)], server: 1 + Math.floor(r(5) * 40), ai: true, kind: k, id, rite: rite.id, pulls: 1 + Math.floor(r(6) * 300) };
  },
  feedPrize(w) {
    return w.kind === 'ultra' ? this.ultraById(w.id).name : w.kind === 'pet' ? ((this.list.find(r => r.pet === w.id) || {}).petName || 'Legendary pet') : w.kind === 'wings' ? (this.wingNameOf(w.id) || 'Rite') + ' Wings'
      : w.kind === 'skin' ? (this.skinOf(w.id) || {}).name || 'Rite skin' : w.kind === 'aura' ? this.auras[w.id] : w.kind === 'item' ? null : this.orbName(w.id);
  },
  // Newest first: AI wins up to `now` plus her own aura / wings / ultra / orb prizes from the log.
  feed(s, now = Date.now(), count = this.feedKeep) {
    const out = [];
    for (let n = Math.floor(now / this.feedSlot), seen = 0; out.length < count && seen < count * 6; n--, seen++) { const w = this.feedAt(n); if (w && w.t <= now) out.push(w); }
    for (const e of (s?.rites?.log || [])) if (['ultra', 'wings', 'pet', 'skin', 'aura', 'orb'].includes(e.kind) && e.t <= now) {
      const rite = e.kind === 'aura' ? e.id : this.rite(this.period(e.t)).id; out.push({ t: e.t, name: s.name || 'Reina', me: true, kind: e.kind, id: e.id, rite });
    }
    return out.sort((a, b) => b.t - a.t).slice(0, count);
  },
  // Faction Record (user photo of the reference's History: "who won what in the faction; each faction has its own
  // results"): per Cloud War faction f a deterministic stream of AI members' prizes in the RUNNING rite only, small
  // prizes included ("Ancient Spirit Stone ×10"), one slot every factionSlot ms; members come from the faction's own
  // servers (S-(f*10+1) ... S-(f*10+10)). Her own prizes of this rite join faction `mine`. Placeholders.
  factionSlot: 20000, factionKeep: 40,
  factionOdds: { any: .85, grand: .006, wingset: .06, aura: .02, skin: .03, orb: .1, rare: .32 },
  factionAt(f, n, rite, start) {
    const r = k => this.feedRand(n * 4 + f, k + 11), o = this.factionOdds;
    if (r(0) >= o.any) return null;
    const t = n * this.factionSlot + Math.floor(r(1) * this.factionSlot); if (t < start) return null;
    const q = r(2), base = { t, name: this.feedNames[Math.floor(r(4) * this.feedNames.length)], server: f * 10 + 1 + Math.floor(r(5) * 10), ai: true, rite: rite.id, n: 1 };
    let c = o.grand;
    if (q < c) return rite.wings ? { ...base, kind: 'wings', id: rite.wings } : rite.elf ? { ...base, kind: 'skin', id: rite.elf } : { ...base, kind: 'pet', id: rite.pet };
    if (this.wingsOf(rite).length && q < (c += o.wingset)) return { ...base, kind: 'wings', id: this.wingsOf(rite)[Math.floor(r(8) * this.wingsOf(rite).length)].id };
    if (q < (c += o.aura)) return { ...base, kind: 'aura', id: rite.id };
    if (q < (c += o.skin) && this.skinsOf(rite).length) return { ...base, kind: 'skin', id: this.skinPick(() => r(8), rite).id };
    if (q < (c += o.orb)) return { ...base, kind: 'orb', id: this.orbs[Math.floor(r(3) * this.orbs.length)][0] };
    const rare = q < c + o.rare, pool = rare ? this.rareOf(rite) : this.commonOf(rite);
    return { ...base, kind: 'item', id: pool[Math.floor(r(3) * pool.length)], n: rare ? 1 + Math.floor(r(6) * 2) : [1, 2, 5, 10][Math.floor(r(6) * 4)], rarity: rare ? 'rare' : 'common' };
  },
  factionFeed(s, f, mine = 0, now = Date.now(), count = this.factionKeep) {
    const p = this.period(now), rite = this.rite(p), start = this.ends(p - 1), out = [];
    for (let n = Math.floor(now / this.factionSlot), seen = 0; out.length < count && seen < count * 3 && n * this.factionSlot + this.factionSlot > start; n--, seen++) { const w = this.factionAt(f, n, rite, start); if (w && w.t <= now) out.push(w); }
    if (f === mine) for (const e of (s?.rites?.log || [])) if (e.t >= start && e.t <= now && e.kind !== 'dust') out.push({ t: e.t, name: s.name || 'Reina', me: true, kind: e.kind, id: e.id, n: e.n || 1, rite: rite.id });
    return out.sort((a, b) => b.t - a.t).slice(0, count);
  },
  record(v, results, now = Date.now()) { v.log = [...results.map(r => ({ t: now, kind: r.kind, id: r.id, n: r.n || 1, rarity: r.rarity })), ...(v.log || [])].slice(0, this.logMax); },
  // Altar tiers: selections earned = pulls / every; each item has a per-event limit.
  grandProgress(s, now = Date.now()) { const v = this.state(s, now); return v.ev.grand ? 100 : Math.min(100, v.ev.pulls / this.grandAt * 100); },
  tierOpen(s, tid, now = Date.now()) { const v = this.state(s, now), t = this.tiers.find(x => x.id === tid); return Math.floor(v.ev.pulls / t.every) - ((v.ev.sel || {})[tid] || 0); },
  tierLeft(s, tid, i, now = Date.now()) { const v = this.state(s, now), t = this.tiers.find(x => x.id === tid); return t.items[i][3] - ((v.ev.taken || {})[tid + ':' + i] || 0); },
  // What an altar item means for this rite and save (wings of the running rite, its aura, an orb she lacks first).
  tierPrize(s, tid, i, rng = Math.random) {
    const v = s.rites, rite = this.rite(v.ev.period), [kind, id, n] = this.tiers.find(x => x.id === tid).items[i];
    if (kind === 'wings') return this.grandOf(rite);
    if (kind === 'aura') return { kind, id: rite.id, name: this.auras[rite.id], rarity: 'mythic' };
    // The rite's own UR footprint (user 2026-12-06: the reference's Rare row holds its trails); the one with the fewest copies.
    if (kind === 'foot') { const fs = this.skinsOf(rite).filter(k => k.kind === 'footprint'); if (!fs.length) return { kind: 'item', id: 'chest2', n: 1, rarity: 'rare' }; const f = fs.reduce((a, k) => (v.sk?.[k.id] || 0) < (v.sk?.[a.id] || 0) ? k : a, fs[0]); return this.skinPrize(f); }
    if (kind === 'orb') { const missing = this.orbs.filter(o => !v.orbs[o[0]]), pool = missing.length ? missing : this.orbs, o = pool[Math.floor(rng() * pool.length)]; return { kind, id: o[0], name: o[1], rarity: 'epic' }; }
    return { kind: 'item', id, n, rarity: tid === 'ord' ? 'common' : 'rare' };
  },
  tierTake(s, tid, i, rng = Math.random, now = Date.now()) {
    const v = this.state(s, now), t = this.tiers.find(x => x.id === tid);
    if (!t || !t.items[i] || this.tierOpen(s, tid, now) < 1 || this.tierLeft(s, tid, i, now) < 1) return null;
    if (t.items[i][0] === 'wings' && this.grandOwned(s, this.rite(v.ev.period))) return null;
    v.ev.sel = { ...(v.ev.sel || {}), [tid]: ((v.ev.sel || {})[tid] || 0) + 1 }; v.ev.taken = { ...(v.ev.taken || {}), [tid + ':' + i]: ((v.ev.taken || {})[tid + ':' + i] || 0) + 1 };
    const r = this.give(s, v, this.tierPrize(s, tid, i, rng)); this.record(v, [r], now); return r;
  },

  // Starfall Vault picks: an aura copy of any rite or an orb of her choice (never wings: no guaranteed wings).
  choose(s, kind, id) {
    if (this.picksOpen(s) <= 0) return null; const v = s.rites;
    let r = null;
    if (kind === 'aura') { if (!this.auras[id] || (v.auras[id] || 0) >= this.copiesFor(this.auraTiers)) return null; r = { kind, id, name: this.auras[id], rarity: 'mythic' }; }
    else if (kind === 'orb') { if (!this.orbs.some(o => o[0] === id)) return null; r = { kind, id, name: this.orbName(id), rarity: 'epic' }; }
    if (!r) return null; v.ev.picks++; return this.give(s, v, r);
  },
  buyPack(s, i, now = Date.now()) {
    const v = this.state(s, now), more = i === this.packs.length, price = more ? this.packMore : this.packs[i], rite = this.rite(v.ev.period);
    if (price === undefined || (!more && v.ev.packs.includes(i)) || (s.scales || 0) < price) return null;
    s.scales -= price; if (more) v.ev.more = (v.ev.more || 0) + 1; else v.ev.packs.push(i); v.t[rite.id] = (v.t[rite.id] || 0) + this.packTickets; return { tickets: this.packTickets, rite };
  },
  // 1 prism = 1 ticket of the running rite.
  exchange(s, n, now = Date.now()) {
    const v = this.state(s, now), rite = this.rite(v.ev.period);
    if (!(n > 0) || (s.scales || 0) < n) return null; s.scales -= n; v.t[rite.id] = (v.t[rite.id] || 0) + n; return n;
  },
  dustBuy(s, what, id, now = Date.now()) {
    const v = this.state(s, now), rite = this.rite(v.ev.period);
    if (what === 'pull') { if (v.dust < this.dust.pull) return null; v.dust -= this.dust.pull; v.t[rite.id] = (v.t[rite.id] || 0) + this.cost; return { tickets: this.cost }; }
    if (what === 'orb') { if (v.dust < this.dust.orbBuy || !this.orbs.some(o => o[0] === id) || v.orbs[id]) return null; v.dust -= this.dust.orbBuy; return this.give(s, v, { kind: 'orb', id, name: this.orbName(id), rarity: 'epic' }); }
    return null;
  },
  // Starlit Vouchers: universal tickets (boss wheel, dungeon guardians) kept in v.v, swapped 1:1 for tickets of the
  // running rite whenever she likes, so she can save them for the rite she wants.
  vouchers(s) { return s.rites?.v || 0; },
  addVouchers(s, n, now = Date.now()) { if (!(n > 0)) return 0; const v = this.state(s, now); v.v = (v.v || 0) + n; return n; },
  redeem(s, n, now = Date.now()) {
    const v = this.state(s, now), rite = this.rite(v.ev.period); n = Math.floor(n);
    if (!(n > 0) || (v.v || 0) < n) return null; v.v -= n; v.t[rite.id] = (v.t[rite.id] || 0) + n; return { n, rite };
  },
  // Dragon Scale Exchange (Dragon Hoard only): limits per rite in ev.sx {index: bought}.
  scaleLeft(s, i, now = Date.now()) { const v = this.state(s, now), w = this.scaleShop[i]; return w ? w.limit - ((v.ev.sx || {})[i] || 0) : 0; },
  scaleBuy(s, i, now = Date.now()) {
    const v = this.state(s, now), w = this.scaleShop[i], rite = this.rite(v.ev.period), dragon = this.list.find(r => r.extra === 'dragon');
    if (!w || rite.extra !== 'dragon' || this.scaleLeft(s, i, now) < 1 || (v.sc || 0) < w.price) return null;
    v.sc -= w.price; v.ev.sx = { ...(v.ev.sx || {}), [i]: ((v.ev.sx || {})[i] || 0) + 1 };
    if (w.kind === 'pet') return this.give(s, v, this.dragonPet(dragon));
    s.bag ??= {}; s.bag[w.id] = (s.bag[w.id] || 0) + w.n; return { kind: 'item', id: w.id, n: w.n, rarity: 'rare' };
  },
  // Dragon Resonance: v.dl pearls lit on the statue (kept), v.dt the chosen blessing (index of resTargets).
  pearls(s) { return s.bag?.dragonPearl || 0; },
  resLight(s, all = false) {
    const v = s.rites ?? this.state(s); let n = 0;
    while ((v.dl || 0) < this.resNeed && this.pearls(s) > 0 && (all || !n)) { s.bag.dragonPearl--; if (!s.bag.dragonPearl) delete s.bag.dragonPearl; v.dl = (v.dl || 0) + 1; n++; }
    return n;
  },
  resPick(s, i) { const v = s.rites ?? this.state(s); if (!this.resTargets[i]) return false; v.dt = i; return true; },
  resPrize(s, i, rng = Math.random) {
    const t = this.resTargets[i], dragon = this.list.find(r => r.extra === 'dragon'), v = s.rites;
    if (t.kind === 'pet') return this.dragonPet(dragon);
    if (t.kind === 'grand') return this.skinPrize(this.skinOf(dragon.elf));   // the elf (the rite's grand prize until 2026-12-17)
    if (t.kind === 'aura') return { kind: 'aura', id: dragon.id, name: this.auras[dragon.id], rarity: 'mythic' };
    if (t.kind === 'orb') { const missing = this.orbs.filter(o => !v?.orbs?.[o[0]]), pool = missing.length ? missing : this.orbs, o = pool[Math.floor(rng() * pool.length)]; return { kind: 'orb', id: o[0], name: o[1], rarity: 'epic' }; }
    return { kind: 'item', id: t.id, n: t.n, rarity: 'rare' };
  },
  resonate(s, rng = Math.random, now = Date.now()) {
    const v = this.state(s, now);
    if ((v.dl || 0) < this.resNeed || v.dt === undefined || !this.resTargets[v.dt]) return null;
    const t = this.resPrize(s, v.dt, rng); if (t.kind === 'aura' && (v.auras[t.id] || 0) >= this.copiesFor(this.auraTiers)) return null;
    v.dl = 0; const r = t.kind === 'item' ? (s.bag ??= {}, s.bag[t.id] = (s.bag[t.id] || 0) + t.n, t) : this.give(s, v, t);
    this.record(v, [r], now); return r;
  },
  wear(s, id) { const v = s.rites; if (!v || (id && !v.auras[id])) return false; v.aura = id || ''; return true; },
  auraTier(s, id) { return this.starsFrom(s.rites?.auras?.[id] || 0, this.auraTiers); },
  orbCount(s) { return Object.keys(s.rites?.orbs || {}).length; },
  // Stats: every owned aura (tier x the base), every orb, and the set bonuses.
  bonus(s) {
    const out = {}, add = (o, k = 1) => { for (const [key, n] of Object.entries(o)) out[key] = Math.round(((out[key] || 0) + n * k) * 100) / 100; };
    const v = s.rites; if (!v) return out;
    for (const id of Object.keys(this.auras)) { const t = this.auraTier(s, id); if (t) add(this.auraStats, this.starMul(t)); }
    const n = this.orbCount(s); for (const id of Object.keys(v.orbs || {})) add(this.orbStats, this.starMul(this.orbTier(s, id)));
    for (const w of this.wingList(s)) add(w.st, w.mul * w.share);
    for (const [k, b] of this.orbSets) if (n >= k) add(b);
    for (const k of this.allSkins) { const t = this.skinTier(s, k.id); if (t) add(this.skinStatsOf(k), this.starMul(t)); }
    for (const [k, n] of Object.entries(v.hs || {})) if (this.hoardStats[k]) add(this.hoardStats[k], n);
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e9, obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    if (!obj(v) || !obj(v.t) || !obj(v.auras) || !obj(v.orbs) || !int(v.dust) || typeof v.aura !== 'string' || !(v.v === undefined || int(v.v))) return false;
    if (!Object.entries(v.t).every(([k, n]) => this.list.some(r => r.id === k) && int(n))) return false;
    if (!Object.entries(v.auras).every(([k, n]) => Object.hasOwn(this.auras, k) && int(n) && n >= 1 && n <= this.copiesFor(this.auraTiers))) return false;
    if (!Object.entries(v.orbs).every(([k, n]) => this.orbs.some(o => o[0] === k) && int(n) && n >= 1)) return false;
    if (v.ce !== undefined && !int(v.ce)) return false;
    if (v.ad !== undefined && !(obj(v.ad) && int(v.ad.d) && int(v.ad.n) && int(v.ad.u || 0) && (v.ad.u || 0) <= v.ad.n)) return false;
    if (v.wc !== undefined && !(obj(v.wc) && Object.entries(v.wc).every(([k, n]) => (this.riteWingIds().includes(k) || this.isUltra(k)) && Number.isInteger(n) && n >= 1 && n < this.copiesFor(this.isUltra(k) ? this.ultraTiers : this.wingTiers)))) return false;
    if (v.aura && !v.auras[v.aura]) return false;
    if (!(v.ps === undefined || int(v.ps)) || !(v.fav === undefined || Number.isSafeInteger(v.fav)) || !(v.ln === undefined || v.ln === 0 || v.ln === 1)) return false;
    if (v.rel !== undefined && !(obj(v.rel) && Object.entries(v.rel).every(([k, n]) => this.isRelicItem(k) && int(n) && n >= 1))) return false;
    if (!(v.sc === undefined || int(v.sc)) || !(v.dl === undefined || Number.isInteger(v.dl) && v.dl >= 0 && v.dl <= this.resNeed) || !(v.dt === undefined || Number.isInteger(v.dt) && v.dt >= 0 && v.dt < this.resTargets.length)) return false;
    if (v.hs !== undefined && !(obj(v.hs) && Object.entries(v.hs).every(([k, n]) => !!this.hoardStats[k] && Number.isInteger(n) && n >= 0 && n <= this.hoardMax))) return false;
    if (v.sk !== undefined && !(obj(v.sk) && Object.entries(v.sk).every(([k, n]) => !!this.skinOf(k) && Number.isInteger(n) && n >= 1 && n <= this.copiesFor(this.skinTiers)))) return false;
    if (!(v.auto === undefined || typeof v.auto === 'boolean') || !(v.log === undefined || Array.isArray(v.log) && v.log.length <= this.logMax)) return false;
    if (v.prev !== undefined && !(obj(v.prev) && Number.isSafeInteger(v.prev.period) && int(v.prev.pulls))) return false;
    const e = v.ev; if (e === null || e === undefined) return true;
    return obj(e) && Number.isSafeInteger(e.period) && int(e.pulls) && int(e.luck) && e.luck < this.luckMax && Array.isArray(e.got) && e.got.every(int)
      && int(e.picks) && typeof e.grand === 'boolean' && Array.isArray(e.packs) && e.packs.every(i => Number.isInteger(i) && i >= 0 && i < this.packsOld) && (e.more === undefined || int(e.more)) && (e.nw === undefined || int(e.nw)) && (e.sx === undefined || obj(e.sx) && Object.entries(e.sx).every(([k, n]) => this.scaleShop[k] && Number.isInteger(n) && n >= 1 && n <= this.scaleShop[k].limit)) && (e.cash === undefined || Array.isArray(e.cash) && e.cash.every(i => Number.isInteger(i) && i >= 0 && i < this.cashPacks.length)) && typeof e.free === 'string' && (e.fp === undefined || int(e.fp));
  }
};
try { if (globalThis.localStorage) Rites.tune(JSON.parse(localStorage.getItem('wow-tune') || 'null')); } catch (e) { }

// RITES_UI ------------------------------------------------------------------------------------------------------
let ritesTimer = 0, ritesBusy = false;
const RITE_RAR = { ultra: 'Ultra', legend: 'Legendary', mythic: 'Mythic', epic: 'Epic', rare: 'Rare', common: 'Common' };
function ritesArtVars() {
  const root = document.documentElement; if (!root?.style?.setProperty || root.style.getPropertyValue('--rites-icons')) return;
  root.style.setProperty('--rites-icons', 'url("' + artPath('comp-rites-icons') + '")');
}
// Icon atlas 4 x 4: tickets 0-3, orbs 4-13, luck chest 14, stardust 15.
// Frostfire Paragon: the ice painting with the fire painting over it, fading in and out (CSS "Frostfire wings").
function riteUltraArt(u, cls = '') { return u.fire ? `<span class="ff-pair ${cls}"><img src="${artPath(u.id)}" alt=""><img class="ff-fire" src="${artPath(u.fire)}" alt=""></span>` : `<img class="${cls}" src="${artPath(u.id)}" alt="">`; }
function riteIcon(n, cls = '') { ritesArtVars(); return `<i class="rt-ico ${cls}" style="background-position:${(n % 4) / 3 * 100}% ${Math.floor(n / 4) / 3 * 100}%"></i>`; }
const riteOrbIcon = id => riteIcon(4 + Rites.orbs.findIndex(o => o[0] === id));
const riteTicket = rite => riteIcon(rite.icon);
function riteClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return (d ? d + 'd ' : '') + h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function riteWingArt(rite, cls = 'rt-wings') { return !rite.wings ? riteGrandArt(rite, cls) : `<img class="${cls}" src="${artPath(rite.wings)}" alt="${rite.wingName}">`; }
function ritePetSrc(id) { const p = WonderGear.familiars.find(f => f.id === id); return p?.portrait || artPath('familiar-' + id.slice(1)); }
// The grand prize picture: the rite's wings, or (Dragon Hoard) its Legendary pet.
function riteGrandArt(rite, cls = '') { return rite.wings ? `<img class="${cls}" src="${artPath(rite.wings)}" alt="${rite.wingName}">` : rite.elf ? riteSkinArt(rite.elf, cls) : rite.pet ? `<img class="${cls} rt-petart" src="${ritePetSrc(rite.pet)}" alt="${rite.petName}">` : `<img class="${cls}" src="${artPath(rite.wings)}" alt="${rite.wingName}">`; }
function ritePetArt(rite, cls = '') { return `<img class="${cls} rt-petart" src="${ritePetSrc(rite.pet)}" alt="${rite.petName}">`; }
function riteGrandName(rite) { return rite.wings ? rite.wingName + ' Wings' : rite.elf ? rite.elfName : rite.petName; }
function riteScaleIcon(cls = '') { return `<img class="rt-scico ${cls}" src="${artPath('rite-dragon-scale')}" alt="Dragon Scale">`; }
function riteAuraArt(id, cls = 'rt-aura') { return `<img class="${cls}" src="${artPath('comp-rites-aura-' + id)}" alt="${Rites.auras[id]}">`; }
function riteStop() { clearInterval(ritesTimer); ritesTimer = 0; }
function riteTick() { if (screen !== 'rites') return riteStop(); const t = document.querySelector('.rt-time b, .ra-time b'); if (t) t.textContent = riteClock(Rites.ends(Rites.period()) - Date.now()); }
function riteWallet() {
  const v = Rites.state(S), rite = Rites.rite(v.ev.period);
  return `${rite.extra === 'dragon' ? `<span class="rt-chip" onclick="riteGo('exchange')">${riteScaleIcon()}<b>${fmt(v.sc || 0)}</b></span>` : ''}<span class="rt-chip" onclick="riteShop()">${riteTicket(rite)}<b>${fmt(Rites.tickets(S, rite.id))}</b><i>+</i></span><span class="rt-chip" onclick="riteVoucher()">${riteVoucherIcon()}<b>${fmt(Rites.vouchers(S))}</b></span><span class="rt-chip" onclick="riteShop()">${uiIcon('prism')}<b>${fmt(S.scales || 0)}</b></span>`;
}
// The altar (user photos of the reference's gacha): three prizes on show, grand prize progress, three reward tiers with
// a selection chest each, luck bar, Pull x1 / x10 with ticket-or-prism costs and auto-purchase, record, bottom tabs.
function riteTierArt(tid, i) {
  const rite = Rites.rite(Rites.period()), [kind, id] = Rites.tiers.find(t => t.id === tid).items[i];
  if (kind === 'foot') { const r = Rites.tierPrize(S, tid, i, () => 0); return r.kind === 'skin' ? riteSkinArt(r.id, '') : bagIcon(r.id); }
  return kind === 'wings' ? riteGrandArt(rite, '') : kind === 'aura' ? riteAuraArt(rite.id, '') : kind === 'orb' ? riteIcon(4) : bagIcon(id);
}
let riteView = 'altar';
function riteGo(view) { riteView = view; showRites(); }
function riteNav(here, picks) {
  const rite = Rites.rite(Rites.period());
  return `<div class="ra-nav"><button class="ra-back" data-back onclick="go('home')" aria-label="Back">‹</button>
    <button class="${here === 'altar' ? 'on' : ''}" onclick="riteGo('altar')">${denPlain}${riteTicket(rite)}<span>Altar</span></button>${rite.extra === 'dragon' ? `<button class="${here === 'exchange' ? 'on' : ''}" onclick="riteGo('exchange')">${denPlain}${riteScaleIcon()}<span>Exchange</span></button><button class="${here === 'resonance' ? 'on' : ''}" onclick="riteGo('resonance')">${denPlain}${bagIcon('dragonPearl')}<span>Resonance</span>${Rites.pearls(S) && (S.rites?.dl || 0) < Rites.resNeed || (S.rites?.dl || 0) >= Rites.resNeed ? '<em></em>' : ''}</button>` : ''}<button class="${here === 'shop' ? 'on' : ''}" onclick="riteGo('shop')">${denPlain}${uiIcon('prism')}<span>Secret Shop</span></button><button onclick="riteCollection()">${denPlain}${riteIcon(4)}<span>Collection</span></button><button onclick="riteSteps()">${denPlain}${riteIcon(14)}<span>Rewards</span>${picks > 0 || Rites.claimable(S).length ? '<em></em>' : ''}</button><button onclick="riteSchedule()">${denPlain}${uiIcon('calendar')}<span>Rotation</span></button></div>`;
}
// Secret Shop (user photos): prism packs for money with rite tickets and featured-pet copies as a bonus, then the
// nine 500-ticket packs for 50 ... 450 prisms (once each per rite, "Sold out" stamps), then 500 tickets for 500 prisms
// without limit, then the prism packs for money, then exchange and stardust.
function riteSecret() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const v = Rites.state(S), rite = Rites.rite(v.ev.period), pet = WonderGear.familiarById?.[Rites.featuredPet(v.ev.period)] || WonderGear.familiars.find(f => f.id === Rites.featuredPet(v.ev.period));
  const petTile = n => `<span class="ss-tile pet" title="${esc(pet.name)} copies"><img src="${pet.portrait}" alt=""><b>${n}</b></span>`;
  const cash = Rites.cashPacks.map((p, i) => { const done = (v.ev.cash || []).includes(i); return `<div class="ss-row ${done ? 'out' : ''}"><div class="ss-tiles"><span class="ss-tile pr">${`<img class="ss-prism" src="${artPath('ui-prism')}" alt="prisms">`}<b>${fmt(p.prisms)}</b></span><span class="ss-tile tk">${riteTicket(rite)}<b>${fmt(p.tickets)}</b></span>${petTile(p.pet)}</div>
    <div class="ss-buy">${done ? '<i class="ss-sold">Sold out</i>' : `<button class="ss-price" onclick="riteCash(${i})">${denPlain}€${p.eur.toFixed(2)}</button>`}<small>Limit ${done ? 1 : 0}/1</small></div></div>`; }).join('');
  const tick = Rites.packs.map((p, i) => { const done = v.ev.packs.includes(i); return `<div class="ss-row ${done ? 'out' : ''}"><div class="ss-tiles"><span class="ss-tile tk">${riteTicket(rite)}<b>${fmt(Rites.packTickets)}</b></span><span class="ss-note">${Rites.packTickets / Rites.cost} pulls of ${rite.name}${p < Rites.packTickets ? ` · <em>-${Math.round((1 - p / Rites.packTickets) * 100)}%</em>` : ''}</span></div>
    <div class="ss-buy">${done ? '<i class="ss-sold">Sold out</i>' : `<button class="ss-price pr" onclick="riteBuyPack(${i})">${denPlain}${`<img class="ss-prism" src="${artPath('ui-prism')}" alt="prisms">`}${p}</button>`}<small>Limit ${done ? 1 : 0}/1</small></div></div>`; }).join('');
  const moreRow = `<div class="ss-row ss-open"><div class="ss-tiles"><span class="ss-tile tk">${riteTicket(rite)}<b>${fmt(Rites.packTickets)}</b></span><span class="ss-note">${Rites.packTickets / Rites.cost} pulls of ${rite.name} · after the packs above</span></div>
    <div class="ss-buy"><button class="ss-price pr" onclick="riteBuyPack(${Rites.packs.length})">${denPlain}<img class="ss-prism" src="${artPath('ui-prism')}" alt="prisms">${Rites.packMore}</button><small>No limit${v.ev.more ? ' · bought ' + v.ev.more : ''}</small></div></div>`;
  $('#main').innerHTML = `<section class="ra-room ss-room rt-${rite.id}" style="--ssbg:url('${artPath('comp-secret-shop')}')">
   <div class="ss-banner"><span class="ra-time">⏱ <b>${riteClock(Rites.ends(v.ev.period) - Date.now())}</b></span><div class="rt-wallet">${riteWallet()}</div><h1>Secret Shop</h1></div>
   <div class="ss-list">
    ${WonderAdventure.dealOn() ? (() => { const d = WonderAdventure.ENERGY_DEAL, done = S.adventure?.energyDeal === WonderProgress.day(); return `<p class="ss-head">Today's Deal <small>· shows up on some days only</small></p><div class="ss-row ss-deal ${done ? 'out' : ''}"><div class="ss-tiles"><span class="ss-tile en">${uiIcon('exp')}<b>${d.n}</b></span><span class="ss-note">Boss energy · <s>${d.was}</s> <b class="ss-off">−90%</b></span></div><div class="ss-buy">${done ? '<i class="ss-sold">Sold out</i>' : `<button class="ss-price pr" onclick="energyDeal()">${denPlain}${`<img class="ss-prism" src="${artPath('ui-prism')}" alt="prisms">`}${d.price}</button>`}<small>Limit ${done ? 1 : 0}/1</small></div></div>`; })() : ''}
    <p class="ss-head">Ticket Packs <small>· ${Rites.packTickets} ${rite.ticket}s each; every pack dearer, then always ${Rites.packMore}</small></p>${tick}${moreRow}
    <p class="ss-head">Prism Packs <small>· bonus ${rite.ticket}s and ${esc(pet.name)} copies (featured pet of this rite)</small></p>${cash}
    <button class="ss-more" onclick="riteMore()">${denPlain}Exchange, vouchers and stardust ›</button>
   </div>${riteNav('shop', Rites.picksOpen(S))}</section>`;
  riteStop(); ritesTimer = setInterval(riteTick, 1000);
}
function riteCash(i) {
  const p = Rites.cashPacks[i], rite = Rites.rite(Rites.period()), pet = WonderGear.familiars.find(f => f.id === Rites.featuredPet(Rites.period()));
  popup(`<div class="rt-pop"><h2>Prism Pack · €${p.eur.toFixed(2)}</h2><p>${uiIcon('prism')}<b>${fmt(p.prisms)}</b> prisms, with a bonus of ${riteTicket(rite)}<b>${fmt(p.tickets)}</b> ${rite.ticket}s and <b>${p.pet}</b> ${esc(pet.name)} copies (the first one unlocks the pet).</p>
   ${typeof Grace !== 'undefined' ? `<p class="tp-grace-line"><img src="${artPath('grace-seal')}" alt="">Thank-you gift: ${esc(Grace.promise(p.eur))} for Starlight Grace</p>` : ''}
   <p class="rt-small">Real-money payments are not connected in this prototype yet. Prisms can still buy every ticket pack below.</p>${(typeof wowTestPay === 'function' && wowTestPay()) ? `<button class="tp-buy" onclick="riteCashPay(${i})">${denPlain}Test purchase</button>` : ''}</div>`);
}
function riteCashPay(i) {
  const r = Rites.cashGrant(S, i); if (!r) { toast('Already bought for this rite'); return; }
  document.querySelector('#modal')?.close?.(); save(); wallet(); toast('+' + fmt(r.prisms) + ' prisms · +' + fmt(r.tickets) + ' tickets'); showRites();
}
function showRites() {
  if (riteView === 'shop') return riteSecret();
  if (riteView === 'exchange' || riteView === 'resonance') { if (Rites.rite(Rites.period()).extra === 'dragon') return riteView === 'exchange' ? riteScaleShop() : riteResonance(); riteView = 'altar'; }
  if (typeof bagArtVars === 'function') bagArtVars();
  const v = Rites.state(S), rite = Rites.rite(v.ev.period), ev = v.ev, free = Rites.freeReady(S), picks = Rites.picksOpen(S), fp = ev.fp || 0;
  const owned = Rites.grandOwned(S, rite), odds = Rites.oddsOf(rite);
  const tierRow = t => {
    const open = Rites.tierOpen(S, t.id), more = t.every - ev.pulls % t.every, pct = (ev.pulls % t.every) / t.every * 100;
    const chest = { legend: 'chest3', rare: 'chest2', ord: 'chest1' }[t.id];
    return `<div class="ra-tier t-${t.id}"><p><b>${t.name}</b><span>${open > 0 ? `<em>${open} selection reward${open > 1 ? 's' : ''} ready!</em>` : `Pull <em>${more}</em> more times for a selection reward`}</span></p>
      <div class="ra-row"><div class="ra-items">${t.items.map((it, i) => { const left = Rites.tierLeft(S, t.id, i); return `<button class="ra-it ${left < 1 ? 'out' : ''}" onclick="riteTier('${t.id}')">${denPlain}<span class="ra-ico">${riteTierArt(t.id, i)}${it[2] > 1 ? `<b>${it[2]}</b>` : ''}</span><small>${left}/${it[3]}</small></button>`; }).join('')}</div>
      <button class="ra-chest ${open > 0 ? 'ready' : ''}" style="--p:${open > 0 ? 100 : pct}" onclick="riteTier('${t.id}')" aria-label="${t.name} selection reward">${denPlain}${bagIcon(chest)}<small class="ra-left">${open > 0 ? 'Ready!' : more}</small></button></div></div>`;
  };
  // Rarity badge and CP right on the bubble (user photos of the reference altar: bright cards, stats shown at once).
  // Only ONE wings bubble (2026-12-07, user: "not two pairs of wings, put the aura"): Moonwell's four MR wings open from the
  // grand bubble (kind 'wingsplus' -> riteWingSet) and its tag says so.
  const orbRar = { wingsplus: 'MR', wings: Rites.grandRar(rite), wingset: 'MR', aura: 'MR', skins: rite.extra === 'dragon' ? 'MR' : 'UR', pet: 'UR', pearl: 'SR', grand: 'MR' }, sk0 = Rites.skinsOf(rite)[0];
  const orbCp = { grand: riteCP(Rites.skinStats['elf-mr']), wings: riteCP(Rites.wingStatsOf(rite.wings)), wingsplus: riteCP(Rites.wingStats), wingset: Math.max(...Rites.wingSet().map(w => riteCP(w.stats))), aura: riteCP(Rites.auraStats), skins: riteCP(Rites.skinStatsOf(sk0)) };
  const prize = (art, label, cls, kind) => `<button class="ra-orb ${cls}" onclick="${kind === 'wingsplus' ? 'riteWingSet()' : `riteInfo('${kind}')`}">${denPlain}<span>${art}<i class="ra-rar r-${orbRar[kind].toLowerCase()}">${orbRar[kind]}</i>${orbCp[kind] ? `<b class="ra-cp">⚔ ${fmt(orbCp[kind])}</b>` : ''}${(kind === 'wings' || kind === 'wingsplus') && rite.wings && typeof supWingFx === 'function' ? supWingFx(supWingFxKind(rite.wings), [.04, .08, .92, .8], 14) : ''}</span><small>${label}</small><em>${kind === 'wingsplus' ? 'GRAND PRIZE · +' + Rites.wingsOf(rite).length + ' MR WINGS' : kind === 'wings' ? (rite.sp ? 'SP WINGS · GRAND PRIZE' : 'WINGS · GRAND PRIZE') : kind === 'pet' ? 'LEGENDARY PET' : kind === 'grand' ? 'ELF · GRAND PRIZE' : kind === 'wingset' ? Rites.wingsOf(rite).length + ' MR WINGS' : kind === 'skins' ? riteSkinCount(rite) : kind === 'aura' ? 'AURA' : 'RESONANCE PEARL'}</em></button>`;
  $('#main').innerHTML = `<section class="ra-room rt-${rite.id}" style="--rtbg:url('${artPath('comp-rites-bg-' + rite.id)}');--rthue:${rite.hue}">
   <div class="ra-top"><button class="ra-help" onclick="riteRates()" aria-label="Rates and rules">${denPlain}<span>?</span></button><span class="ra-time">⏱ <b class="rt-time-b">${riteClock(Rites.ends(ev.period) - Date.now())}</b></span>${riteFeedStrip('altar')}<div class="rt-wallet">${riteWallet()}</div></div>
   <div class="ra-head"><h1><small>STAR RITES</small>${rite.name}</h1><button class="ra-rec" onclick="riteRecord()">${denPlain}${uiIcon('book')}<span>Record</span></button></div>
   <div class="ra-show">${rite.pet ? prize(bagIcon('dragonPearl'), 'Dragon Pearl', 'side l pearl', 'pearl') + prize(riteWingArt(rite, ''), rite.wingName + ' Wings', 'mid grand', 'wings') : prize(riteAuraArt(rite.id, ''), Rites.auras[rite.id], 'side l aura', 'aura') + prize(riteWingArt(rite, ''), rite.wingName + ' Wings', 'mid grand', Rites.wingsOf(rite).length ? 'wingsplus' : 'wings')}${prize(riteSkinArt(sk0.id, ''), Rites.skinsName[rite.id], 'side r skins', 'skins')}</div>
   ${rite.extra === 'jackpot' ? riteJackRow(v, rite) : rite.claim ? riteAccRow(v, rite) : ''}<div class="ra-tiers">${Rites.tiers.map(tierRow).join('')}</div>
   <div class="ra-luck"><span>${bagIcon('chest3')}</span><b>Luck</b><i><s style="width:${ev.luck / Rites.luckMax * 100}%"></s><em>${ev.luck}/${Rites.luckMax}</em></i>${picks > 0 ? `<button class="ra-pick" onclick="ritePick()">${denPlain}✨ ${picks}</button>` : ''}<button class="ra-seal${riteSealDue() ? ' due' : ''}" onclick="riteSeals()">${denPlain}✦ Seals ${fmt(v.ps || 0)}</button><button class="ra-seal ra-ess${riteEssDue() ? ' due' : ''}" onclick="riteEssence()">${denPlain}✧ Essence ${fmt(v.ce || 0)}</button></div>
   <div class="ra-btns">
    <div><small>${free ? 'Free today' : fp ? '🎁 free pull · ' + fp + ' left' : riteTicket(rite) + Rites.cost + ' or ' + uiIcon('prism') + Rites.cost}</small><button class="ra-pull one" onclick="ritePull(1${free ? ',true' : ''})">${denPlain}${free || fp ? 'Free Pull' : 'Pull ×1'}</button></div>
    <div><small>${fp >= 10 ? '🎁 10 free pulls · ' + fp + ' left' : riteTicket(rite) + (Rites.cost * 10) + ' or ' + uiIcon('prism') + (Rites.cost * 10)}</small><button class="ra-pull ten" onclick="ritePull(10)">${denPlain}Pull ×10</button></div>
   </div>
   <label class="ra-auto"><input type="checkbox" ${v.auto ? 'checked' : ''} onchange="riteAuto(this.checked)"><span>Use prisms when tickets run short</span></label>
   ${riteNav('altar', picks)}
  </section>`;
  riteStop(); ritesTimer = setInterval(riteTick, 1000);
}
// Skins tag on the altar (user: "how is this 5 elves?"): elves and mounts counted apart.
function riteSkinCount(rite) {
  // one short line under the bubble (four kinds did not fit): elves and mounts by name, the rest as "+N"
  const k = Rites.skinsOf(rite), e = k.filter(x => x.kind === 'elf').length, m = k.filter(x => x.kind === 'mount').length, o = k.length - e - m;
  return [e ? e + (e === 1 ? ' ELF' : ' ELVES') : '', m ? m + (m === 1 ? ' MOUNT' : ' MOUNTS') : '', o ? '+' + o + ' MORE' : ''].filter(Boolean).join(' · ');
}
// Prize card (user photos: tap a prize on the altar for a big picture, its CP and Activation Stats).
const RITE_STAT = { critResistance: 'Crit RES', attack: 'ATK', health: 'HP', penetration: 'ARP', defense: 'DEF', attackPercent: 'ATK%', healthPercent: 'HP Bonus', defensePercent: 'DEF Bonus', finalPercent: 'All Stats Bonus' };
// Prize CP = the real power this hero gains from the prize (economy pass 2026-12-13): stats() with the prize's stats added minus without
// (percent and All Stats Bonus lines then show their true worth at her stage). Falls back to a fixed estimate outside the game.
function riteCPFixed(st) { return Math.round(((st.critResistance || 0) * 300 + (st.attack || 0) * 5 + (st.defense || 0) * 4 + (st.health || 0) / 3 + (st.penetration || 0) * 3 + ((st.attackPercent || 0) + (st.healthPercent || 0) + (st.defensePercent || 0)) * 400)*(globalThis.WonderScale?.mul||1)); }
function riteCP(st) {
  try { if (typeof S !== 'undefined' && S && typeof WonderGear !== 'undefined') { const k = JSON.stringify(st), c = riteCP.c || (riteCP.c = {}), base = WonderGear.stats(S).power; if (c.b !== base) { riteCP.c = { b: base }; } const m = riteCP.c; if (m[k] == null) m[k] = Math.max(0, WonderGear.stats(S, st).power - base); return m[k]; } } catch (e) {}
  return riteCPFixed(st);
}
function riteInfo(kind, rid) {
  if (kind === 'grand') { const g = Rites.list.find(r => r.elf) ; return riteInfo('skin', g.elf); }
  if (kind === 'skins') return riteSkins();
  if (kind === 'wingset') return riteWingSet();
  const ws = kind === 'wing' && Rites.wingSet().find(w => w.id === rid), wr = ws && Rites.wingRite(rid);
  const sk = kind === 'skin' && Rites.skinOf(rid);
  const rite = rid ? Rites.list.find(r => r.id === rid) || Rites.rite(Rites.period()) : Rites.rite(Rites.period()), own = S.reinaFashion?.wingSkins || [];
  const U = Rites.ultraOf(rite), it = kind === 'ultra' ? { art: riteUltraArt(U), name: U.name, type: 'Wings Skin · Ultra', rar: 'SP', stats: U.stats, note: U.fire ? `Celestial Bloom's ultra prize: ice and fire wings that flow into each other. Never sold.` : U.rainbow ? `Starfall Vault's ultra prize: glass rainbow wings whose colours flow round the whole rainbow. Never sold.` : 'Can come from a pull of Moonwell Rite. Never sold.', tier: Rites.wingTier(S, U.id), max: Rites.ultraTiers }
    : sk ? { art: riteSkinArt(sk.id, ''), name: sk.name, type: (sk.kind === 'elf' ? 'Elf Skin' : sk.kind === 'cloak' ? 'Cloak Skin' : sk.kind === 'footprint' ? 'Footprint Skin' : 'Mount Skin') + ' · ' + sk.rar.toUpperCase(), rar: sk.rar.toUpperCase(), stats: Rites.skinStatsOf(sk), note: `Exclusive to ${(Rites.skinRite(sk.id) || {}).name}${sk.grand ? ': its rarest Hoard Skin (the grand prize until the SP wings came), also a Dragon Resonance blessing' : ''}. ${sk.kind === 'elf' ? 'Wear it in the Companion room (Elf).' : sk.kind === 'footprint' ? 'Wear it in the Companion room (Footprint). The Rare selection row of its rite offers it too.' : sk.kind === 'cloak' ? 'Wear it in the Companion room (Cloak).' : 'Ride it from Fashion → Mounts or the Companion room.'} Its stats count even when not worn.`, tier: Rites.skinTier(S, sk.id), max: Rites.skinTiers }
    : ws ? { art: `<img src="${artPath(ws.id)}" alt="">`, name: ws.name + ' Wings', type: 'Wings Skin · MR', rar: 'MR', stats: ws.stats, note: `Exclusive to ${wr.name}: one of its ${Rites.wingsOf(wr).length} MR wings (${Rites.pct(Rites.oddsOf(wr).wingset / Rites.wingsOf(wr).length)} a pull). Wear them in Fashion (Wings); Wing Ascension raises them too.`, tier: Rites.wingTier(S, ws.id), max: Rites.wingTiers }
    : kind === 'pet' || kind === 'pearl' ? null
    : kind === 'wings' ? { art: riteWingArt(rite, ''), name: rite.wingName + ' Wings', type: 'Wings Skin · ' + Rites.grandRar(rite), rar: Rites.grandRar(rite), stats: Rites.wingStatsOf(rite.wings), note: `Exclusive to ${rite.name}: the grand prize of this rite, yours for sure by pull ${fmt(Rites.grandAt)}.`, tier: Rites.wingTier(S, rite.wings), max: Rites.wingTiers }
    : { art: riteAuraArt(rite.id, ''), name: Rites.auras[rite.id], type: 'Aura · Mythic', rar: 'MR', stats: Rites.auraStats, note: `Exclusive to ${rite.name}. The worn aura glows under your feet; every owned aura gives its stats.`, tier: Rites.auraTier(S, rite.id), max: Rites.auraTiers };
  if (!it) return riteInfoDragon(kind);
  // Stars like the reference's Morphing card: a star needs copyNeed copies and adds dupStep (20%) of the first copy's stats.
  const cps = kind === 'ultra' ? 1 + (S.rites?.wc?.[U.id] || 0) : sk ? S.rites?.sk?.[sk.id] || 0 : ws ? 1 + (S.rites?.wc?.[ws.id] || 0) : kind === 'wings' ? 1 + (S.rites?.wc?.[rite.wings] || 0) : S.rites?.auras?.[rite.id] || 0;
  const t = it.tier, pg = Rites.starProg(t ? cps : 0, it.max), now = Math.max(1, Rites.starMul(t)), up = t && t < it.max, d = Rites.dupStep, v = (k, n) => /Percent/.test(k) ? (+n.toFixed(2)) + '%' : /^(accuracy|dodge|critResistance)$/.test(k) ? (+n.toFixed(2)) + '%' : fmt(n);
  const st = Object.entries(it.stats).map(([k, n]) => `<p class="ri-st"><span>${/Percent/.test(k) ? '★ ' : ''}${RITE_STAT[k] || ({ accuracy: 'Accuracy', dodge: 'Dodge' })[k] || k}</span><b>+${v(k, n * now)}</b>${up ? `<em class="ri-up">▲ ${v(k, n * d)}</em>` : ''}</p>`).join('');
  const stars = `<div class="ri-stars">${Array.from({ length: it.max }, (_, i) => `<i class="${i < t ? 'on' : ''}">★</i>`).join('')}</div>`;
  popup(`<div class="ri-card k-${kind}${sk ? ' r-' + sk.rar : it.rar === 'SP' && kind === 'wings' ? ' r-sp' : ''}"><div class="ri-stage"><i class="ri-rays"></i>${it.art}<i class="ri-rar">${it.rar}</i><b class="ri-cp">⚔ ${fmt(riteCP(it.stats) * now)}</b></div>
   <div class="ri-head"><span class="ri-ico">${it.art}</span><div><b>${t ? t + '-star ' : ''}${it.name}</b><small>Type: <em>${it.type}</em></small></div></div>
   <div class="ri-body">${stars}<p class="ri-act">Activated CP <b>⚔ ${fmt(riteCP(it.stats) * now)}</b></p>
   <h4>◆ ${t ? 'Stats now' : 'Activation Stats'}${up ? ' <small>▲ next star</small>' : ''}</h4><div class="ri-sts">${st}</div>${t ? `<p class="ri-own">✓ Owned · ${t}/${it.max} stars${t >= it.max ? ' · repeats now give stardust' : ` · next star: copies ${pg.have}/${pg.need}`}</p>` : ''}
   <p class="ri-note">${it.note}</p>${(kind === 'ultra' || kind === 'wings' || ws) ? `<button class="ri-try" onclick="wingTryOn('${kind === 'ultra' ? U.id : ws ? ws.id : rite.wings}')">${denPlain}Try on at home</button>` : ''}<p class="ri-rule">${(kind === 'ultra' || kind === 'wings' || ws) ? riteWingRule(kind === 'ultra' ? U.id : ws ? ws.id : rite.wings, it.max) : `Repeats are copies: each star (up to ${it.max}) needs ${Rites.copyNeed[0]}-${Rites.copyNeed[Rites.copyNeed.length - 1]} copies and adds ${Math.round(d * 100)}% of the first copy's stats: <em>+${fmt(riteCP(it.stats) * d)} CP</em>.`}</p></div></div>`);
}
function riteAuto(on) { const v = Rites.state(S); v.auto = !!on; save(); toast(on ? 'Missing tickets will be bought with prisms' : 'Auto-purchase off'); }
function riteTier(tid) {
  const t = Rites.tiers.find(x => x.id === tid), open = Rites.tierOpen(S, tid), v = Rites.state(S), more = t.every - v.ev.pulls % t.every;
  const own = Rites.grandOwned(S, Rites.rite(v.ev.period));
  popup(`<div class="rt-pop ra-tpop"><h2>${t.name} selection</h2><p>${open > 0 ? `Choose <b>${open}</b> reward${open > 1 ? 's' : ''}.` : `Every ${t.every} pulls of this rite open one choice. ${more} to go.`}</p>
   <div class="ra-tgrid">${t.items.map((it, i) => { const left = Rites.tierLeft(S, tid, i), r = Rites.tierPrize(S, tid, i, () => 0), no = left < 1 || (it[0] === 'wings' && own);
    const name = r.kind === 'item' ? riteItemName(r.id) : r.kind === 'wings' ? r.name + ' Wings' : r.kind === 'pet' ? r.name : r.kind === 'orb' ? 'A Wish Orb' : r.name;
    return `<button class="ra-tc ${no ? 'out' : ''}" ${open > 0 && !no ? `onclick="riteTake('${tid}',${i})"` : ''}>${denPlain}<span class="ra-ico">${riteTierArt(tid, i)}${it[2] > 1 ? `<b>${it[2]}</b>` : ''}</span><strong>${name}</strong><small>${no && it[0] === 'wings' && own ? 'Owned' : 'Left ' + left + '/' + it[3]}</small></button>`; }).join('')}</div></div>`);
}
function riteSealDue() { const v = S.rites; return !!v && Rites.sealShop(S).some(x => !x.top && x.cost <= (v.ps || 0) && x.kind !== 'orb'); }
function riteSealArt(x, rite) { return x.kind === 'grand' ? riteGrandArt(rite, '') : x.kind === 'wing' ? `<img src="${artPath(x.id)}" alt="">` : x.kind === 'aura' ? riteAuraArt(x.id, '') : x.kind === 'skin' ? riteSkinArt(x.id, '') : riteOrbIcon(x.id); }
function riteSealStars(x) { const t = x.kind === 'grand' && !Rites.skinOf(x.id) || x.kind === 'wing' ? Rites.wingTier(S, x.id) : x.kind === 'aura' ? Rites.auraTier(S, x.id) : x.kind === 'orb' ? Rites.orbTier(S, x.id) : Rites.skinTier(S, x.id); return t ? t + '★' : 'New'; }
function riteSeals() {
  const v = Rites.state(S), rite = Rites.rite(v.ev.period), have = v.ps || 0;
  const cards = Rites.sealShop(S).map(x => `<button class="rs-card${x.top ? ' top' : have < x.cost ? ' short' : ''}" ${x.top || have < x.cost ? 'disabled' : ''} onclick="riteSealBuy('${x.kind}','${x.id}')">${denPlain}<span class="rs-art">${riteSealArt(x, rite)}</span><b>${esc(x.name)}</b><small>${x.top ? 'Top star' : riteSealStars(x)}</small><em>✦ ${fmt(x.cost)}</em></button>`).join('');
  popup(`<div class="rt-pop rs-pop"><h2>Rite Seals · ${rite.name}</h2><p>Every pull gives ${Rites.sealPerPull} seal; seals stay between rites. Choose a copy of any prize of this rite. You have <b>✦ ${fmt(have)}</b>.</p><div class="rs-grid">${cards}</div></div>`);
}
function riteSealBuy(kind, id) {
  const r = Rites.sealBuy(S, kind, id); if (!r) return toast('Not enough seals'); save(); $('#modal').close(); showRites();
  riteShow({ results: [r], paid: [], rite: Rites.rite(Rites.period()), value: Rites.value(r), pick: true, seal: true });
}
// Celestial Essence (2026-12-20): repeats of Star Rites wings, spent on copies of any owned Star Rites wings; the strongest pair counts in full.
function riteWingName(id) { return Rites.isUltra(id) ? Rites.ultraById(id).name : Rites.wingNameOf(id); }
function riteWingRule(id, max) {
  const own = Rites.wingTier(S, id), main = Rites.mainWing(S) === id, share = Math.round(Rites.collShare * 100);
  return `A repeat gives ✦ ${Rites.essRateOf(id)} Celestial Essence; essence buys copies of any of your Star Rites wings. Each star (up to ${max}) adds ${Math.round(Rites.dupStep * 100)}% of the first copy's stats. ${own ? (main ? '<em>Your strongest pair: counts in full.</em>' : `<em>Counts at ${share}%; only your strongest pair counts in full.</em>`) : `Your strongest pair counts in full, every other pair at ${share}%.`}`;
}
function riteEssDue() {
  const v = S.rites; if (!v) return false; if (Rites.giftLeft(S) && Rites.giftPool(S).length) return true;
  const m = Rites.mainWing(S), n = m ? Rites.essToStar(S, m) : 0; return n > 0 && (v.ce || 0) >= n * Rites.essRateOf(m);
}
function riteEssence() {
  const v = Rites.state(S), ce = v.ce || 0, list = Rites.wingList(S), share = Math.round(Rites.collShare * 100), pool = Rites.giftPool(S);
  const gift = Rites.giftLeft(S) && pool.length ? `<div class="ce-gift"><b>Celestial Gift</b><span>Choose one Star Rites wing pair you do not have yet.</span><div class="ce-gpick">${pool.map(id => `<button onclick="riteGift('${id}')">${denPlain}<img src="${artPath(id)}" alt=""><small>${esc(riteWingName(id))}</small></button>`).join('')}</div></div>`
    : `<p class="ce-next">Celestial Gift: a wing pair of your choice in ${Rites.giftNext(S)} days played.</p>`;
  const rows = list.length ? list.map(w => {
    const max = Rites.wingMax(w.id), pg = Rites.starProg(1 + (v.wc?.[w.id] || 0), max), rate = Rites.essRateOf(w.id), k = Rites.essToStar(S, w.id);
    return `<div class="ce-row${w.main ? ' main' : ''}"><img src="${artPath(w.id)}" alt=""><div class="ce-mid"><b>${esc(riteWingName(w.id))}</b>${pipRow(w.t, max)}<small>${w.main ? 'Strongest pair · counts in full' : 'Counts at ' + share + '%'}</small>${pg.need ? `<i class="ce-bar"><s style="width:${pg.have / pg.need * 100}%"></s><em>${pg.have}/${pg.need} copies to ${w.t + 1}★</em></i>` : '<i class="ce-top">Top star</i>'}</div>${pg.need ? `<div class="ce-btns"><button ${ce < rate ? 'disabled' : ''} onclick="riteEssBuy('${w.id}',1)">${denPlain}+1 copy<em>✧ ${rate}</em></button><button ${ce < k * rate ? 'disabled' : ''} onclick="riteEssBuy('${w.id}',${k})">${denPlain}${w.t + 1}★<em>✧ ${k * rate}</em></button></div>` : ''}</div>`;
  }).join('') : '<p class="ce-none">Win a pair of Star Rites wings first.</p>';
  popup(`<div class="rt-pop ce-pop"><h2>Celestial Essence <em>✧ ${fmt(ce)}</em></h2><p>A repeat of Star Rites wings you own gives essence: MR wings ${Rites.essRate.set}, grand wings ${Rites.essRate.grand}, ultra ${Rites.essRate.ultra}. Spend it on copies of any of your Star Rites wings. Your strongest pair counts in full, every other pair at ${share}%.</p>${gift}<div class="ce-list">${rows}</div></div>`);
}
function riteEssBuy(id, n) { const r = Rites.essBuy(S, id, n); if (!r) return toast('Not enough essence'); save(); riteEssence(); }
function riteGift(id) {
  const r = Rites.gift(S, id); if (!r) return; save(); $('#modal').close(); showRites();
  resultShow({ title: 'Celestial Gift', kicker: 'Star Rites', win: true, body: `<div class="atl-res"><img src="${artPath(id)}" alt=""></div><p>${esc(riteWingName(id))} Wings are yours.</p>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function riteTake(tid, i) { const r = Rites.tierTake(S, tid, i); if (!r) return toast('Not available'); save(); $('#modal').close(); showRites(); riteShow({ results: [r], paid: [], rite: Rites.rite(Rites.period()), value: Rites.value(r), pick: true }); }
// Record (user photo of the reference's "Lottery record": Server Record / Personal Record tabs, inside the gacha only).
let riteRecTab = 'faction', riteRecFac = null;
function riteRecord(tab = riteRecTab, fac) {
  riteRecTab = tab; if (fac != null) riteRecFac = fac;
  const v = Rites.state(S), log = v.log || [];
  const name = r => r.kind === 'shards' ? (WonderGear.familiars.find(f => f.id === r.id)?.name || r.id) + ' Shards ×' + r.n : r.kind === 'item' ? riteItemName(r.id) + (r.n > 1 ? ' ×' + r.n : '') : r.kind === 'wings' ? Rites.wingNameOf(r.id) + ' Wings' : r.kind === 'pet' ? (WonderGear.familiars.find(f => f.id === r.id)?.name || r.id) : r.kind === 'aura' ? Rites.auras[r.id] : r.kind === 'skin' ? (Rites.skinOf(r.id) || {}).name : r.kind === 'ultra' ? Rites.ultra.name : Rites.orbName(r.id);
  const facs = typeof cloudFactions !== 'undefined' ? cloudFactions : [['Galewing', '', '', '#67dfd9'], ['Embercrest', '', '', '#ffa2a6'], ['Moonveil', '', '', '#dab6ff'], ['Thornhart', '', '', '#a5edb0']];
  const mine = typeof cloudMine !== 'undefined' ? cloudMine : 0, f = riteRecFac == null ? mine : riteRecFac, rite = Rites.rite(Rites.period());
  const prize = w => w.kind === 'item' ? riteItemName(w.id) : Rites.feedPrize(w);
  const body = tab === 'faction'
    ? `<div class="rf-facs">${facs.map((x, i) => `<button class="${i === f ? 'on' : ''}" style="--fc:${x[3]}" onclick="riteRecord('faction',${i})">${denPlain}${x[0]}${i === mine ? '<small>Yours</small>' : ''}</button>`).join('')}</div>
      <ol class="rf-list rf-hist">${Rites.factionFeed(S, f, mine).map(w => `<li class="k-${w.kind} ${w.me ? 'me' : ''}"><span class="rf-art">${w.kind === 'item' ? bagIcon(w.id) : riteFeedArt(w)}</span><span class="rf-txt"><span class="rf-who">${riteFeedWho(w)}</span> obtained <em>${prize(w)}${w.n > 1 ? ' ×' + w.n : ''}</em> in <u>${rite.name}</u><small class="rf-meta">${riteFeedAgo(w.t)}</small></span></li>`).join('') || '<li>No prizes yet in this rite.</li>'}</ol>
      <p><small>${esc(facs[f][0])} members' prizes in ${rite.name}; every faction has its own record. Every other adventurer is an AI.</small></p>`
    : tab === 'server'
    ? `<ol class="rf-list">${Rites.feed(S, Date.now(), Rites.feedKeep).map(w => `<li class="k-${w.kind} ${w.me ? 'me' : ''}"><span class="rf-art">${riteFeedArt(w)}</span><span class="rf-txt"><span class="rf-who">Congratulations to ${riteFeedWho(w)}</span><em>${Rites.feedPrize(w)}</em><small class="rf-meta">${riteFeedAgo(w.t)}</small></span></li>`).join('')}</ol><p><small>Every other adventurer here is an AI.</small></p>`
    : log.length ? `<div class="ra-log">${log.map(r => `<p class="r-${r.rarity}"><span>${new Date(r.t).toISOString().slice(5, 16).replace('T', ' ')}</span><b>${name(r)}</b><em>${RITE_RAR[r.rarity] || ''}</em></p>`).join('')}</div><p><small>The last ${Rites.logMax} prizes.</small></p>` : '<p>No pulls yet.</p>';
  popup(`<div class="rt-pop rf-pop"><h2>Record</h2>${body}<div class="rf-tabs"><button class="${tab === 'faction' ? 'on' : ''}" onclick="riteRecord('faction')">${denPlain}Faction Record</button><button class="${tab === 'server' ? 'on' : ''}" onclick="riteRecord('server')">${denPlain}Server Record</button><button class="${tab === 'me' ? 'on' : ''}" onclick="riteRecord('me')">${denPlain}Personal Record</button></div></div>`);
}
function riteFeedPop() { riteRecord('server'); }
function riteStepText(m, rite) {
  const next = Rites.rite(Rites.period() + 1), bits = [];
  if (m.next) bits.push(riteTicket(next) + fmt(m.next));
  if (m.cur) bits.push(riteTicket(rite) + fmt(m.cur));
  if (m.orb) bits.push(riteIcon(4) + 'new orb');
  if (m.prisms) bits.push(uiIcon('prism') + fmt(m.prisms));
  if (m.pearl) bits.push(bagIcon('dragonPearl') + 'Dragon Pearl ×' + m.pearl);
  if (m.fp) bits.push('🎁 ' + m.fp + ' free pulls');
  if (m.jl) bits.push('<em class="rt-jl">Jackpot Lv. ' + m.jl + '</em>');
  if (m.pick) bits.push('✨ prize of your choice');
  return bits.join(' ');
}
// Celestial Bloom's Jackpot Level row on the altar: level, odds bonus, pulls to the next level and its reward.
function riteJackRow(v, rite) {
  const lv = Rites.jackLevel(v, rite), next = Rites.milestones(rite).find(m => m.jl && !v.ev.got.includes(m.at));
  return `<div class="ra-jack" onclick="riteSteps()"><b>Jackpot Lv. ${lv}</b><span>${lv > 1 ? 'Odds +' + Math.round((lv - 1) * Rites.jackStep * 100) + '%' : 'Odds rise each level'}</span>${next ? `<small>Lv. ${next.jl} in <em>${next.at - v.ev.pulls}</em> pulls: ${riteStepText({ ...next, jl: 0 }, rite)}</small>` : '<small>Top level reached</small>'}</div>`;
}
// Dragon Hoard's Accumulative Rewards row on the altar (user photos: "Accumulative Rewards 7/120", claimed by hand).
function riteAccRow(v, rite) {
  const due = Rites.claimable(S), next = Rites.milestones(rite).find(m => v.ev.pulls < m.at);
  return `<div class="ra-jack ra-acc ${due.length ? 'due' : ''}" onclick="riteSteps()"><b>Accumulative Rewards</b><span>${fmt(v.ev.pulls)}${next ? '/' + fmt(next.at) : ''}</span>${due.length ? `<small class="ra-accgo">${due.length} to claim<i></i></small>` : next ? `<small>Next: ${riteStepText(next, rite)}</small>` : '<small>All reached</small>'}</div>`;
}
function riteClaim(at) {
  const paid = Rites.claimStep(S, at); if (!paid.length) return toast('Nothing to claim');
  save(); showRites(); const rite = Rites.rite(Rites.period()), tiles = [];
  for (const p of paid) { if (p.cur) tiles.push([riteTicket(rite), p.cur, rite.ticket]); if (p.pearl) tiles.push([bagIcon('dragonPearl'), p.pearl, 'Dragon Pearl']); if (p.prisms) tiles.push([uiIcon('prism'), p.prisms, 'Prisms']); }
  $('#modal').close();
  resultShow({ title: 'Claimed!', kicker: 'Accumulative Rewards', body: `<div class="bag-gains ra-accgot">${tiles.map(t => `<span class="bag-gain" style="--rarity:#f0b848">${t[0]}<b>+${fmt(t[1])}</b><small>${t[2]}</small></span>`).join('')}</div>`, win: true, buttons: [['Confirm', 'gold', '']] });
}
function ritePull(count, free = false) {
  if (ritesBusy) return;
  const res = Rites.pull(S, count, Math.random, Date.now(), free);
  if (!res.ok) {
    if (res.err === 'tickets') { const rite = Rites.rite(Rites.period()), short = res.need - Rites.tickets(S, rite.id);
      return popup(`<div class="rt-pop"><h2>Not enough ${rite.ticket}s</h2><p>${count} pull${count > 1 ? 's' : ''} cost ${riteTicket(rite)}${fmt(res.need)}. You need ${fmt(short)} more.</p>
       <div class="rt-row"><button class="primary" onclick="riteExchange(${short},${count})">${denPlain}Exchange ${uiIcon('prism')}${fmt(short)} prisms and pull</button><button onclick="riteShop()">${denPlain}Ticket packs</button></div></div>`); }
    return toast('The free pull is back tomorrow');
  }
  if (typeof trailTick === 'function') trailTick('pull', res.results.length);
  save(); showRites(); riteShow(res);
}
function riteExchange(n, count) { $('#modal').close(); if (!Rites.exchange(S, n)) return toast('Not enough prisms'); ritePull(count); }
// Result window: cards turn up one by one; legendary and mythic ones get a burst.
function riteCard(r, i) {
  const art = r.kind === 'wings' ? `<img src="${artPath(r.id)}" alt="">` : r.kind === 'pet' || r.kind === 'shards' ? `<img class="rt-petart" src="${ritePetSrc(r.id)}" alt="">` : r.kind === 'aura' ? `<img src="${artPath('comp-rites-aura-' + r.id)}" alt="">` : r.kind === 'skin' ? riteSkinArt(r.id, '') : r.kind === 'orb' ? riteOrbIcon(r.id) : (typeof bagIcon === 'function' ? bagIcon(r.id) : '');
  const name = (r.kind === 'item' ? riteItemName(r.id) : r.kind === 'wings' ? r.name + ' Wings' : r.name) + ((r.kind === 'item' || r.kind === 'shards') && r.n > 1 ? ' ×' + r.n : '');
  return `<div class="rt-card r-${r.rarity}${r.isNew && r.kind !== 'item' || r.gift ? ' rt-isnew' : ''}" style="--d:${.12 + i * .11}s">${r.isNew ? '<em class="rt-newtag">NEW</em>' : ''}<span class="rt-cart">${art}</span><b>${name}</b><small>${RITE_RAR[r.rarity]}${r.tier > 1 ? ' · ' + r.tier + '★' : ''}${r.next ? ' · ' + r.next + ' to next ★' : ''}${r.dust ? ' · +' + r.dust + ' dust' : ''}${r.ess ? ' · +' + r.ess + ' essence' : ''}${r.kind === 'pet' ? (r.isNew ? ' · New pet!' : ' · +' + r.shards + ' shards') : ''}${r.kind === 'skin' ? (r.isNew ? ' · New ' + (r.sk === 'mount' ? 'mount' : r.sk) + '!' : '') : ''}</small>${r.dup ? `<small class="rt-dup">Repeat: ${r.dup.lv ? 'wing Lv.' + r.dup.to + ' (+' + r.dup.lv + ')' : 'max level'} · +${r.dup.quill} Quills${r.dup.plume ? ' · +' + r.dup.plume + ' Plumes' : ''}</small>` : ''}</div>`;
}
function riteShow(res) {
  if (typeof bagArtVars === 'function') bagArtVars();
  const big = res.results.find(r => r.rarity === 'legend') || res.results.find(r => r.rarity === 'mythic');
  const value = res.value ?? res.results.reduce((a, r) => a + Rites.value(r), 0), n = res.results.length, rite = res.rite, perfect = big || res.results.some(riteGood);
  const auto = !res.pick && n === 1 && !big && !res.paid.length;
  const paid = res.paid.length ? `<div class="rt-paid"><small>Rewards reached</small>${res.paid.map(p => `<span>${p.at} ${p.at === 1 ? "pull" : "pulls"}: ${[p.next ? riteTicket(Rites.list.find(x => x.id === p.nextId)) + fmt(p.next) : '', p.cur ? riteTicket(rite) + fmt(p.cur) : '', p.prisms ? uiIcon('prism') + fmt(p.prisms) : '', p.pearl ? bagIcon('dragonPearl') + 'Dragon Pearl' : '', p.orb ? riteOrbIcon(p.orb.id) + p.orb.name : '', p.fp ? '🎁 ' + p.fp + ' free pulls' : '', p.jl ? 'Jackpot Lv. ' + p.jl + '!' : '', p.pick ? '✨ choose a prize' : ''].filter(Boolean).join(' ')}</span>`).join('')}</div>` : '';
  popup(`<div class="rt-result ra-res ${big ? 'big r-' + big.rarity : ''}"><div class="ra-rhead"><i></i><h2>Congratulations</h2></div>${big ? `<div class="rt-burst"><i></i><b>${big.rarity === 'legend' ? 'GRAND PRIZE!' : big.kind === 'wings' ? 'MR WINGS!' : big.kind === 'skin' ? (big.rar || 'ur').toUpperCase() + ' ' + ({ elf: 'ELF', cloak: 'CLOAK', footprint: 'FOOTPRINT' }[big.sk] || 'MOUNT') + '!' : 'MYTHIC AURA!'}</b></div>` : ''}
   <p class="ra-kicker ${perfect ? 'perf' : ''}">${res.seal ? 'Bought with Rite Seals' : res.pick ? 'Selection reward' : perfect ? 'Perfect reward' : 'All rewards'}</p>
   <div class="rt-cards n${n}">${res.results.map((r, i) => riteCard(r, i).replace('</small></div>', `</small><em class="ra-val">${uiIcon('prism')}${fmt(Rites.value(r))}</em></div>`).replace('class="rt-card ', `class="rt-card ${riteGood(r) ? 'perf ' : ''}`)).join('')}</div>${paid}
   ${res.scales ? `<p class="ra-scales">${riteScaleIcon()} +${fmt(res.scales)} Dragon Scales <small>(${fmt(S.rites?.sc || 0)} · Exchange)</small></p>` : ''}
   <div class="ra-value"><small>This pull's value</small><b>${uiIcon('prism')}${fmt(value)}</b></div>
   <div class="rt-row ra-rbtn"><button class="ra-confirm" onclick="$('#modal').close()">${denPlain}Confirm</button>${res.pick ? '' : `<button class="ra-again" onclick="$('#modal').close();ritePull(${n})">${denPlain}<span>Pull ×${n}</span><small>${riteTicket(rite)}${Rites.cost * n} or ${uiIcon('prism')}${Rites.cost * n}</small></button>`}</div>${auto ? `<p class="ra-auto-close">Auto closes in <b>${RITE_AUTO_CLOSE}</b>s</p>` : ''}</div>`);
  clearInterval(riteCloseTimer);
  if (auto) { const box = $('#modal .ra-res'); let left = RITE_AUTO_CLOSE;
    box.addEventListener('pointerdown', () => { clearInterval(riteCloseTimer); box.querySelector('.ra-auto-close')?.remove(); }, { once: true });
    riteCloseTimer = setInterval(() => { if (!box.isConnected || !$('#modal').open) return clearInterval(riteCloseTimer); left--; const b = box.querySelector('.ra-auto-close b'); if (b) b.textContent = left; if (left <= 0) { clearInterval(riteCloseTimer); $('#modal').close(); } }, 1000); }
}
// A small x1 pull closes on its own (user photos: "Auto closes in 8s"); a tap anywhere on the window keeps it open.
const RITE_AUTO_CLOSE = 8; let riteCloseTimer = 0;
function riteGood(r) { return r.kind !== 'item' && r.kind !== 'shards' || r.rarity === 'epic' || Rites.value(r) >= 300; }
function riteItemName(id) { const m = typeof HolyRoom !== 'undefined' && HolyRoom.getLook(id); if (m) return HolyRoom.lookName(m.id); return WonderGear.bagItems.find(b => b.id === id)?.name || id; }
function riteRates() {
  const rite = Rites.rite(Rites.period()), o = Rites.oddsOf(rite), common = 1 - o.ultra - o.wings - (o.wingset || 0) - (o.pearl || 0) - (o.skin || 0) - o.aura - o.orb - (o.relic || 0) - (o.treasure || 0) - o.rare, pct = x => Rites.pct(x);
  popup(`<div class="rt-pop"><h2>Rates · ${rite.name}</h2><table class="rt-rates">
   ${o.ultra ? `<tr class="r-legend"><td>Ultra</td><td>${Rites.ultraOf(rite).name}</td><td>${pct(o.ultra)}</td></tr>` : ''}
   <tr class="r-legend"><td>Legendary</td><td>${riteGrandName(rite)}</td><td>${pct(o.wings)}</td></tr>
   ${o.wingset ? `<tr class="r-mythic"><td>MR Wings</td><td>${Rites.wingsOf(rite).map(w => w.name + ' ' + pct(o.wingset / Rites.wingsOf(rite).length)).join(', ')}</td><td>${pct(o.wingset)}</td></tr>` : ''}
   ${o.pearl ? `<tr class="r-epic"><td>Epic</td><td>Dragon Pearl</td><td>${pct(o.pearl)}</td></tr>` : ''}
   ${o.skin ? `<tr class="r-mythic"><td>UR / SSR</td><td>${Rites.skinsName[rite.id]}: ${Rites.skinsOf(rite).map(k => k.name + ' ' + pct(riteSkinOdds(k))).join(', ')}</td><td>${pct(o.skin)}</td></tr>` : ''}
   <tr class="r-mythic"><td>Mythic</td><td>${Rites.auras[rite.id]} (aura)</td><td>${pct(o.aura)}</td></tr>
   <tr class="r-epic"><td>Epic</td><td>One of ten Wish Orbs</td><td>${pct(o.orb)}</td></tr>
   ${o.weapon ? `<tr class="r-mythic"><td>Hallowed Weapons (your class's form)</td><td>${(Rites.weaponBy[rite.id] || []).map(([id, w]) => riteItemName(id) + ' ' + pct(o.weapon * w / Rites.weaponBy[rite.id].reduce((a, [, x]) => a + x, 0))).join(', ')}</td><td>${pct(o.weapon)}</td></tr>` : ''}
   ${o.relic ? `<tr class="r-mythic"><td>Soulforge, Shields, Dragons, Auras, Radiance, Crowns, Hearts, Lanterns, Grimoires, Zodiac</td><td>${(Rites.relicBy[rite.id] || []).map(([id, w]) => riteItemName(id) + ' ' + pct(o.relic * w / Rites.relicBy[rite.id].reduce((a, [, x]) => a + x, 0))).join(', ')}</td><td>${pct(o.relic)}</td></tr>` : ''}
   ${o.treasure ? `<tr class="r-epic"><td>Treasure</td><td>${[...new Set(Rites.treasureBy[rite.id] || [])].map(riteItemName).join(', ')}</td><td>${pct(o.treasure)}</td></tr>` : ''}
   <tr class="r-rare"><td>Rare</td><td>${Rites.rare.map(riteItemName).join(', ')}<br><b>${Rites.focus[rite.id]}:</b> ${(Rites.rareBy[rite.id] || []).map(id => riteItemName(id) + (Rites.rareN[id] > 1 ? ' ×' + Rites.rareN[id] : '')).join(', ')}${Rites.treasureBy[rite.id] ? ', shards of an Epic or Super Rare pet ×' + Rites.shardsN : ''}</td><td>${pct(o.rare)}</td></tr>
   <tr class="r-common"><td>Common</td><td>${Rites.commonOf(rite).map(riteItemName).join(', ')}</td><td>${pct(common)}</td></tr></table>
   <p>Luck: a full luck bar turns the next small prize into a Wish Orb. ${riteGrandName(rite)} ${rite.wings ? 'are' : 'is'} certain only at pull ${fmt(Rites.grandAt)} of the rite; the aura${o.ultra ? ' and the ultra prize are' : ' is'} never guaranteed. One pull or ten, the odds are the same. Every pull also gives ${Rites.sealPerPull} Rite Seal: in Seals they buy a copy of the prize you choose (grand prize ${fmt(Rites.sealCost.grand)}, aura / skin / wings ${Rites.sealCost.aura}, orb ${Rites.sealCost.orb}); seals are kept between rites.${rite.pet ? ` No wings drop in ${rite.name}; every pull also gives ${Rites.scalesPerPull} Dragon Scales.` : ''}</p></div>`);
}
function riteSteps() {
  const v = Rites.state(S), rite = Rites.rite(v.ev.period);
  if (rite.claim) return riteAcc();
  popup(`<div class="rt-pop"><h2>Rewards · ${rite.name}</h2><p>${Rites.milestones(rite).length ? 'This rite\'s own rewards, paid automatically as you reach them.' : 'This rite has no pull rewards of its own.'} Tickets for <b>${Rites.rite(v.ev.period + 1).name}</b> (the next rite) are claimed on the Wishwell.</p>
   <ol class="rt-steps">${Rites.milestones(rite).map(m => `<li class="${v.ev.got.includes(m.at) ? 'done' : v.ev.pulls >= m.at ? 'due' : ''}"><b>${m.at}</b><span>${riteStepText(m, rite)}</span><i>${v.ev.got.includes(m.at) ? '✓' : fmt(Math.max(0, m.at - v.ev.pulls)) + ' to go'}</i></li>`).join('')}<li class="${v.ev.grand ? 'done' : ''}"><b>${fmt(Rites.grandAt)}</b><span>${riteGrandName(rite)}, certain (if ${rite.pet ? 'it did' : 'they did'} not drop earlier)</span><i>${v.ev.grand ? '✓' : fmt(Math.max(0, Rites.grandAt - v.ev.pulls)) + ' to go'}</i></li></ol>
   ${Rites.picksOpen(S) > 0 ? `<button class="primary" onclick="ritePick()">${denPlain}Choose your prize</button>` : ''}<button class="primary" onclick="go('wishwell')">${denPlain}Wishwell goals</button></div>`);
}
// Accumulative Rewards pop-up (user photos of the reference's dragon gacha): rows by total pulls, Claim / Claimed.
function riteAcc() {
  const v = Rites.state(S), rite = Rites.rite(v.ev.period), due = Rites.claimable(S);
  const row = m => { const got = v.ev.got.includes(m.at), ok = v.ev.pulls >= m.at;
    return `<li class="${got ? 'done' : ok ? 'due' : ''}"><b>Accumulated<small class="${ok ? 'ok' : ''}">${fmt(v.ev.pulls)}/${fmt(m.at)}</small></b><span>${riteStepText(m, rite)}</span>${got ? '<i class="ra-acck">Claimed</i>' : ok ? `<button class="ra-accb" onclick="riteClaim(${m.at})">${denPlain}Claim<b class="ra-accd"></b></button>` : `<button class="ra-accb off" disabled>${denPlain}Claim</button>`}</li>`; };
  popup(`<div class="rt-pop ra-accpop"><h2>Accumulative Rewards</h2><p>Pulls in ${rite.name} so far: <b>${fmt(v.ev.pulls)}</b>. Claim each reward when you reach it, before the rite ends.</p>
   <ol class="rt-steps ra-accl">${Rites.milestones(rite).map(row).join('')}<li class="${v.ev.grand ? 'done' : ''}"><b>Accumulated<small class="${v.ev.pulls >= Rites.grandAt ? 'ok' : ''}">${fmt(v.ev.pulls)}/${fmt(Rites.grandAt)}</small></b><span>${riteGrandName(rite)}, certain (if it did not drop earlier)</span><i class="${v.ev.grand ? 'ra-acck' : ''}">${v.ev.grand ? 'Owned' : 'Auto'}</i></li></ol>
   ${due.length > 1 ? `<button class="primary" onclick="riteClaim()">${denPlain}Claim all (${due.length})</button>` : ''}<button onclick="go('wishwell')">${denPlain}Wishwell goals</button></div>`);
}
function ritePick() {
  const v = Rites.state(S), own = S.reinaFashion?.wingSkins || [];
  popup(`<div class="rt-pop"><h2>Choose your Starfall prize</h2><p>${Rites.picksOpen(S)} choice${Rites.picksOpen(S) > 1 ? 's' : ''} open.</p>
   <h3>Auras</h3><div class="rt-pick">${Rites.list.map(r => `<button ${Rites.auraTier(S, r.id) >= Rites.auraTiers ? 'disabled' : ''} onclick="riteChoose('aura','${r.id}')">${denPlain}${riteAuraArt(r.id, '')}<small>${Rites.auras[r.id]} · T${Rites.auraTier(S, r.id)}</small></button>`).join('')}</div>
   <h3>Wish Orbs</h3><div class="rt-pick orbs">${Rites.orbs.map(([id, name]) => `<button onclick="riteChoose('orb','${id}')">${denPlain}${riteOrbIcon(id)}<small>${name}${v.orbs[id] ? ' ✓' : ''}</small></button>`).join('')}</div></div>`);
}
function riteChoose(kind, id) { const r = Rites.choose(S, kind, id); if (!r) return toast('Not available'); save(); showRites(); riteShow({ results: [r], paid: [], rite: Rites.rite(Rites.period()) }); }
function riteShop() { if ($('#modal')?.open) $('#modal').close(); riteView = 'shop'; if (screen !== 'rites') go('rites'); else showRites(); }
function riteMore() {
  const v = Rites.state(S), rite = Rites.rite(v.ev.period);
  popup(`<div class="rt-pop"><h2>Rite Shop</h2><p>Packs refresh with every rite. ${riteTicket(rite)} ${rite.ticket}: <b>${fmt(Rites.tickets(S, rite.id))}</b> · ${uiIcon('prism')} <b>${fmt(S.scales || 0)}</b></p>
   <div class="rt-packs">${Rites.packs.map((p, i) => `<button ${v.ev.packs.includes(i) ? 'disabled' : ''} onclick="riteBuyPack(${i})">${denPlain}${riteTicket(rite)}<b>${fmt(Rites.packTickets)}</b><small>${v.ev.packs.includes(i) ? 'Bought' : uiIcon('prism') + p}</small>${p < Rites.packTickets ? `<em>-${Math.round((1 - p / Rites.packTickets) * 100)}%</em>` : ''}</button>`).join('')}<button onclick="riteBuyPack(${Rites.packs.length})">${denPlain}${riteTicket(rite)}<b>${fmt(Rites.packTickets)}</b><small>${uiIcon('prism') + Rites.packMore} · no limit</small></button></div>
   <div class="rt-vbar">${riteVoucherIcon()}<span><b>${fmt(Rites.vouchers(S))} Starlit Vouchers</b><small>Universal: swap 1:1 for ${rite.ticket}s</small></span><button ${Rites.vouchers(S) ? '' : 'disabled'} onclick="riteRedeem()">${denPlain}Swap all</button></div>
   <div class="rt-row"><button onclick="riteExchangeOnly(${Rites.cost})">${denPlain}${uiIcon('prism')}${Rites.cost} → ${riteTicket(rite)}${Rites.cost}</button><button onclick="riteExchangeOnly(${Rites.cost * 10})">${denPlain}${uiIcon('prism')}${Rites.cost * 10} → ${riteTicket(rite)}${Rites.cost * 10}</button></div>
   <h3>Dust Shop · ${riteIcon(15)} ${fmt(v.dust)} stardust</h3><p class="rt-small">Repeats are copies toward stars: a star needs 1-5 copies and adds ${Math.round(Rites.dupStep * 100)}% of the first copy's stats; a repeat of Star Rites wings gives Celestial Essence instead (copies of any of your Star Rites wings) (wings up to ${Rites.wingTiers}★, golden wings ${Rites.ultraTiers}★, auras ${Rites.auraTiers}★, orbs ${Rites.orbTiers}★); repeat wings also give +${Rites.dup.wings.lv} Ascension levels and ${Rites.dup.wings.quill} Starlight Quills. Past the top tier a repeat turns into stardust: wings ${Rites.dust.wings}, an aura ${Rites.dust.aura}, an orb ${Rites.dust.orb}.</p>
   <div class="rt-row"><button ${v.dust < Rites.dust.pull ? 'disabled' : ''} onclick="riteDust('pull')">${denPlain}${riteIcon(15)}${Rites.dust.pull} → ${riteTicket(rite)}${Rites.cost}</button><button ${v.dust < Rites.dust.orbBuy ? 'disabled' : ''} onclick="riteDustOrb()">${denPlain}${riteIcon(15)}${Rites.dust.orbBuy} → an orb you choose</button></div></div>`);
}
function riteVoucherIcon(cls = '') { return `<img class="rt-vico ${cls}" src="${artPath('comp-rites-voucher')}" alt="Starlit Voucher">`; }
// Item card of the universal ticket, like the reference's item tooltips (the .den-item card).
function riteVoucher() {
  const v = Rites.state(S), rite = Rites.rite(v.ev.period), n = Rites.vouchers(S);
  popup(`<div class="den-item rt-vcard"><div class="den-item-head">${riteVoucherIcon('big')}<div><b>Starlit Voucher</b><small>Usable at: any level</small><small>Type: <em>Universal ticket</em></small></div></div>
   <h3>Item Description</h3><p>Won on the boss wheel and from dungeon guardians. Swap it 1:1 for tickets of the Star Rite that is running, whenever you like: save them for the rite you love.</p>
   <p>You have <b>${fmt(n)}</b>. Running now: ${riteTicket(rite)} <b>${rite.name}</b>.</p>
   <div class="rt-row"><button class="primary" ${n ? '' : 'disabled'} onclick="riteRedeem()">${denPlain}Swap ${fmt(n)} for ${rite.ticket}s</button></div></div>`);
}
function riteRedeem() { const r = Rites.redeem(S, Rites.vouchers(S)); if (!r) return toast('No Starlit Vouchers yet'); save(); $('#modal').close(); if (screen === 'rites') showRites(); toast('+' + fmt(r.n) + ' ' + r.rite.ticket + 's'); }
function riteBuyPack(i) { if (!Rites.buyPack(S, i)) return toast('Not enough prisms'); save(); if (screen === 'rites' && riteView === 'shop') riteSecret(); else riteMore(); showRitesKeep(); toast('+' + Rites.packTickets + ' tickets'); }
function riteExchangeOnly(n) { if (!Rites.exchange(S, n)) return toast('Not enough prisms'); save(); riteMore(); showRitesKeep(); toast('+' + n + ' tickets'); }
function riteDust(what) { if (!Rites.dustBuy(S, what)) return toast('Not enough stardust'); save(); riteMore(); showRitesKeep(); }
function riteDustOrb() { popup(`<div class="rt-pop"><h2>Choose an orb you do not have yet</h2><div class="rt-pick orbs">${Rites.orbs.map(([id, name]) => `<button ${S.rites.orbs[id] ? 'disabled' : ''} onclick="riteDustBuyOrb('${id}')">${denPlain}${riteOrbIcon(id)}<small>${name}${S.rites.orbs[id] ? ' ✓ owned' : ''}</small></button>`).join('')}</div></div>`); }
function riteDustBuyOrb(id) { const r = Rites.dustBuy(S, 'orb', id); if (!r) return toast('Not enough stardust'); save(); showRites(); riteShow({ results: [r], paid: [], rite: Rites.rite(Rites.period()) }); }
// Keeps the room behind a pop-up current without closing the pop-up.
function showRitesKeep() { const top = document.querySelector('.rt-wallet'); if (top) top.innerHTML = riteWallet(); }
function riteCollection() {
  const v = Rites.state(S), n = Rites.orbCount(S), b = Rites.bonus(S), stat = o => Object.entries(o).map(([k, x]) => `${{ attack: 'ATK', health: 'HP', penetration: 'ARP', defense: 'DEF', attackPercent: 'ATK %', healthPercent: 'HP %', defensePercent: 'DEF %', damageBonus: 'DMG %' }[k] || k} +${fmt(x)}`).join(' · ');
  popup(`<div class="rt-pop rt-coll"><h2>Star Rites Collection</h2>
   <h3>Auras <small>(wear one; every aura you own gives stats)</small></h3><div class="rt-pick">${Rites.list.map(r => { const t = Rites.auraTier(S, r.id); return `<button class="${v.aura === r.id ? 'on' : ''} ${t ? '' : 'locked'}" onclick="riteWear('${r.id}')">${denPlain}${riteAuraArt(r.id, '')}<small>${Rites.auras[r.id]}<br>${t ? 'T' + t + (v.aura === r.id ? ' · worn' : ' · tap to wear') : 'From ' + r.name}</small></button>`; }).join('')}</div>
   <h3>Wish Orbs ${n} / ${Rites.orbs.length}</h3><div class="rt-pick orbs">${Rites.orbs.map(([id, name]) => `<span class="${v.orbs[id] ? '' : 'locked'}">${riteOrbIcon(id)}<small>${name}${v.orbs[id] ? ' · ' + Rites.orbTier(S, id) + '★' : ''}</small></span>`).join('')}</div>
   <p class="rt-small">Orb set: ${Rites.orbSets.map(([k, o]) => `<b class="${n >= k ? 'on' : ''}">${k}: ${stat(o)}</b>`).join(' · ')}</p>
   <h3>Grand prizes</h3><div class="rt-pick">${Rites.list.map(r => { const has = Rites.grandOwned(S, r); return !r.wings && r.elf ? `<button class="${has ? '' : 'locked'}" onclick="riteInfo('skin','${r.elf}')">${denPlain}${riteGrandArt(r, '')}<small>${r.elfName}${has ? ' · ' + Rites.skinTier(S, r.elf) + '★' : ''}</small></button>` : !r.wings && r.pet ? `<button class="${has ? '' : 'locked'}" onclick="riteInfo('pet','${r.id}')">${denPlain}${riteGrandArt(r, '')}<small>${r.petName}${has ? ' · owned' : ''}</small></button>` : `<button class="${has ? '' : 'locked'}" onclick="riteInfo('wings','${r.id}')">${denPlain}${riteWingArt(r, '')}<small>${r.wingName}${has ? ' · ' + Rites.wingTier(S, r.wings) + '★' : ''}</small></button>`; }).join('')}${Object.entries(Rites.legacyWings).filter(([id]) => Rites.wingTier(S, id)).map(([id, nm]) => `<span><img src="${artPath(id)}" alt=""><small>${nm} · ${Rites.wingTier(S, id)}★</small></span>`).join('')}</div>
   ${typeof HolyRoom !== 'undefined' ? `<h3>Hallowed Weapons <small>(your class's form; copies Ascend them in the Hallowed Weapon room)</small></h3><div class="rt-pick">${[...new Set(Object.values(Rites.weaponBy).flat().map(([id]) => id))].map(id => { const m = HolyRoom.getLook(id), st = HolyRoom.stars(S, m.id), from = Rites.list.filter(r => Rites.weaponIds(r).includes(id)).map(r => r.name); return `<button class="${st ? '' : 'locked'}" onclick="holyRoomOpen('morph','rites')">${denPlain}<img src="${hwArt(m.id)}" alt=""><small>${HolyRoom.lookName(m.id)} · ${m.rar}${st ? ' · ' + st + '★' : '<br>' + (from.length > 1 ? 'any rite' : from[0])}</small></button>`; }).join('')}</div>` : ''}
   <h3>Ultra prizes <small>(tap to see; "Try on at home" shows them on your hero)</small></h3><div class="rt-pick">${[['moon', Rites.ultra], ['bloom', Rites.ultraFrost], ['star', Rites.ultraPrism]].map(([rid, u]) => { const t = Rites.wingTier(S, u.id); return `<button class="${t ? '' : 'locked'}" onclick="riteInfo('ultra','${rid}')">${denPlain}<img src="${artPath(u.id)}" alt=""><small>${u.name}${t ? ' · ' + t + '★' : ''}</small></button>`; }).join('')}</div>
   <h3>Rite wings</h3><div class="rt-pick">${Rites.wingSet().map(w => { const t = Rites.wingTier(S, w.id); return `<button class="${t ? '' : 'locked'}" onclick="riteInfo('wing','${w.id}')">${denPlain}<img src="${artPath(w.id)}" alt=""><small>${w.name}${t ? ' · ' + t + '★' : ' · ' + Rites.wingRite(w.id).name}</small></button>`; }).join('')}</div>
   <p class="rt-total">Total from Star Rites: ${stat(b) || 'nothing yet'}</p></div>`);
}
function riteWear(id) { const v = S.rites; if (!v.auras[id]) return toast('Win this aura in ' + Rites.list.find(r => r.id === id).name); Rites.wear(S, v.aura === id ? '' : id); save(); riteCollection(); }
function riteSchedule() {
  const p = Rites.period();
  popup(`<div class="rt-pop"><h2>Rite rotation</h2><p>Each rite runs ${Rites.eventDays} days; the four take turns. Tickets never expire, so save them for the rite you love.</p>
   <ol class="rt-steps">${[0, 1, 2, 3].map(k => { const r = Rites.rite(p + k); return `<li class="${k ? '' : 'due'}">${riteTicket(r)}<span><b>${r.name}</b> · ${riteGrandName(r)} · ${Rites.auras[r.id]}<br><small class="rt-own"><b>${Rites.focus[r.id]}</b> · ${(Rites.rareBy[r.id] || []).map(riteItemName).join(', ')}</small><br><small>${k ? 'Starts in ' + riteClock(Rites.ends(p + k - 1) - Date.now()) : 'Now · ends in ' + riteClock(Rites.ends(p) - Date.now())} · ${fmt(Rites.tickets(S, r.id))} ${r.ticket}s</small></span></li>`; }).join('')}</ol></div>`);
}
function riteRules() {
  popup(`<div class="rt-pop"><h2>Star Rites</h2><ol class="rt-rules"><li>Four rites take turns, ${Rites.eventDays} days each. Each has its own ticket; tickets never expire.</li>
   <li>A pull costs ${Rites.cost} tickets. Ten pulls cost ${Rites.cost * 10}; the odds are the same. One free pull a day.</li>
   <li>Luck rises with every pull: a full luck bar turns the next small prize into a Wish Orb.</li>
   <li>Each rite has its own grand prize, certain only at pull ${fmt(Rites.grandAt)} of the rite: exclusive wings, or in Dragon Hoard the Legendary pet Hoardflame Dragon (no wings drop there). Auras and the ultra prize are never guaranteed.</li>
   <li>Dragon Hoard: every pull gives ${Rites.scalesPerPull} Dragon Scales for the Dragon Scale Exchange; Dragon Pearls drop now and then; light ${Rites.resNeed} of them on the stone dragon (Resonance) and choose the blessing you want. Scales, pearls and lit pearls are kept after the rite.</li>
   <li>Pull goals on the Wishwell give tickets of the next rite (15, 30, 60, 135 and 240 pulls). Moonwell Rite returns its own tickets at 80, 160, 250, 385 and 585 pulls; Dragon Hoard at 120, 250 and on to 1,800 (Accumulative Rewards, claimed by hand). Starfall Vault returns nothing but lets you choose a prize at 360, 720 and 800 pulls. Celestial Bloom climbs Jackpot Levels: tickets back at Lv. 2, 3 and 5, 50 free pulls at Lv. 6 and Lv. 7, and every level raises the odds of its prizes by ${Math.round(Rites.jackStep * 100)}%.</li>
   <li>Wings, auras and orbs give stats for good. Every repeat is a tier that adds the full stats again (like a Supreme Set piece); repeat wings also give +${Rites.dup.wings.lv} Ascension levels and ${Rites.dup.wings.quill} Starlight Quills. Past the top tier a repeat becomes stardust for the Dust Shop.</li>
   <li>Tickets come from the free pull, rewards, the Rite Shop (prisms) and the welcome gift.</li></ol></div>`);
}

// Win feed UI (user: "the feed of other people's wins is very important"): a strip on the altar and a line on the home
// card show the newest win, sliding in when a new one arrives (one shared 3 s timer, riteFeedTick); tapping opens the
// Lucky Winners list. Wings and the ultra prize get a gold strip with a light sweep.
function riteFeedArt(w) {
  return w.kind === 'pet' ? `<img src="${ritePetSrc(w.id)}" alt="">` : w.kind === 'ultra' || w.kind === 'wings' ? `<img src="${artPath(w.id)}" alt="">` : w.kind === 'aura' ? riteAuraArt(w.id, '') : w.kind === 'skin' ? riteSkinArt(w.id, '') : riteOrbIcon(w.id);
}
function riteFeedWho(w) { return w.me ? '<b class="me">You</b>' : `<b>${esc(w.name)}</b><small>S-${w.server}</small><i class="ai">AI</i>`; }
function riteFeedLine(w) {
  if (!w) return '<span class="rf-line">The altar is waiting for its first winner…</span>';
  const rite = Rites.list.find(r => r.id === w.rite) || Rites.rite(Rites.period(w.t));
  return `<span class="rf-line k-${w.kind}"><span class="rf-art">${riteFeedArt(w)}</span><span class="rf-txt">${riteFeedWho(w)} ${w.me ? 'won' : 'won'} <em>${Rites.feedPrize(w)}</em> <small>in ${rite.name}</small></span></span>`;
}
function riteFeedKey(w) { return w ? w.t + ':' + w.name + ':' + w.kind : ''; }
function riteFeedStrip(where) {
  const w = Rites.feed(S, Date.now(), 1)[0];
  const tag = where === 'altar' ? 'button' : 'div';
  return `<${tag} class="rite-feed rf-${where} ${w && (w.kind === 'wings' || w.kind === 'ultra' || w.kind === 'pet') ? 'big' : ''}" data-rite-feed="${riteFeedKey(w)}" onclick="event.stopPropagation();riteFeedPop()" role="button" aria-label="Lucky winners">${tag === 'button' ? denPlain : ''}<i class="rf-horn">📣</i><span class="rf-win">${riteFeedLine(w)}</span></${tag}>`;
}
function riteFeedTick() {
  const els = document.querySelectorAll('[data-rite-feed]'); if (!els.length || typeof S === 'undefined') return;
  const w = Rites.feed(S, Date.now(), 1)[0], k = riteFeedKey(w);
  els.forEach(el => {
    if (el.dataset.riteFeed === k) return;
    el.dataset.riteFeed = k; el.classList.toggle('big', !!w && (w.kind === 'wings' || w.kind === 'ultra' || w.kind === 'pet'));
    const box = el.querySelector('.rf-win'); if (!box) return;
    box.innerHTML = riteFeedLine(w); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
  });
}
if (typeof setInterval !== 'undefined' && typeof document !== 'undefined') setInterval(riteFeedTick, 3000);
function riteFeedAgo(t) { const m = Math.max(0, Math.floor((Date.now() - t) / 60000)); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.floor(m / 60) + ' h ago'; }

// DRAGON HOARD (2026-12-04, user photos of the reference's dragon gacha: "wings do not drop in this gacha"): the grand prize
// is the Legendary pet Hoardflame Dragon, the left prize a Dragon Pearl; every pull pays Dragon Scales for the Dragon Scale
// Exchange; seven Dragon Pearls lit on the stone dragon (Resonance) give the blessing she chose. Light pages like the Secret
// Shop (CSS "Dragon Hoard" at the end of stage.css).
// the Resonance page shows the top RES_SHOW share of the statue picture (sockets end at 48%)
const RES_SHOW = 58;
const RES_SOCKETS = [[51.8, 7.8], [15.6, 24.5], [85, 24.5], [50, 31], [16.6, 37.4], [83.6, 37.4], [50, 47.9]];
// Lighting order like a constellation (user photos: pearls go in one after another, joined by gold lines): left wing top,
// left wing low, chest, head, right wing top, right wing low, belly. RES_PLATE = the painted platform (target tile).
const RES_PATH = [1, 4, 3, 0, 2, 5, 6], RES_PLATE = [50, 86.5];
function riteResonanceGo() { if (Rites.rite(Rites.period()).extra !== 'dragon') { toast('Dragon Resonance opens while Dragon Hoard runs (Rotation)'); return; } riteView = 'resonance'; if (screen !== 'rites') go('rites'); else showRites(); }
function riteInfoDragon(kind) {
  const rite = Rites.list.find(r => r.extra === 'dragon'), o = Rites.oddsOf(rite);
  if (kind === 'pearl') return popup(`<div class="den-item rt-vcard"><div class="den-item-head">${bagIcon('dragonPearl')}<div><b>Dragon Pearl</b><small>Type: <em>Resonance material</em></small><small>You have <b>${fmt(Rites.pearls(S))}</b> · lit ${S.rites?.dl || 0}/${Rites.resNeed}</small></div></div>
   <h3>Item Description</h3><p>Light ${Rites.resNeed} Dragon Pearls on the stone dragon and choose the blessing you want, even ${esc(rite.petName)} itself. Drops in ${rite.name}, one comes at 300 pulls, two a rite in the Dragon Scale Exchange. Pearls and lit pearls are kept after the rite.</p>
   <div class="rt-row"><button class="primary" onclick="$('#modal').close();riteGo('resonance')">${denPlain}Dragon Resonance</button></div></div>`);
  const p = WonderGear.familiars.find(f => f.id === rite.pet), own = (S.owned || []).includes(rite.pet), sh = WonderGear.petShards(S, rite.pet);
  popup(`<div class="ri-card k-pet"><div class="ri-stage"><i class="ri-rays"></i>${ritePetArt(rite, '')}<b class="ri-cp">⚔ ${fmt(WonderGear.petAttack(S, rite.pet))} ATK</b></div>
   <div class="ri-head"><span class="ri-ico">${ritePetArt(rite, '')}</span><div><b>${esc(p.name)}</b><small>Type: <em>Pet · Legendary</em></small></div></div>
   <div class="ri-body"><p>Exclusive to ${rite.name}: never in Pet Summon. Comes from the Dragon Scale Exchange and as a Dragon Resonance blessing (the rite's grand prize is the SP wings ${esc(rite.wingName)}).</p>
   <p class="ri-rule">A repeat gives <em>${WonderGear.petShardNeed} ${esc(p.name)} shards</em> for its stars in the Pets room.</p>
   ${own ? `<p class="ri-own">✓ Owned · ${petStarCount(rite.pet)}★ · ${sh} shards</p><div class="rt-row"><button class="primary" onclick="$('#modal').close();petOpen('Gallery','${rite.pet}')">${denPlain}Open in Pets</button></div>` : ''}</div></div>`);
}
function riteScaleShop() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const v = Rites.state(S), rite = Rites.rite(v.ev.period), dragon = rite;
  const cards = Rites.scaleShop.map((w, i) => { const left = Rites.scaleLeft(S, i), pet = w.kind === 'pet', own = pet && (S.owned || []).includes(dragon.pet), no = left < 1 || (v.sc || 0) < w.price;
    return `<button class="dx-card ${pet ? 'pet' : ''} ${left < 1 ? 'out' : ''}" ${left < 1 ? 'disabled' : ''} onclick="riteScaleAsk(${i})">${denPlain}<b class="dx-name">${pet ? esc(dragon.petName) : esc(riteItemName(w.id))}</b><span class="dx-ico">${pet ? ritePetArt(dragon, '') : bagIcon(w.id)}${w.n > 1 ? `<i>${w.n}</i>` : ''}</span><small>${pet && own ? 'Owned: gives 50 shards · ' : ''}Limited: ${left}/${w.limit}</small><span class="dx-price ${no && left ? 'low' : ''}">${riteScaleIcon()}${fmt(w.price)}</span></button>`; });
  const jade = Rites.scaleShop.findIndex(w => w.id === 'sdJade'); if (jade > 0) cards.splice(1, 0, cards.splice(jade, 1)[0]);   // the SP dragon beside the pet
  $('#main').innerHTML = `<section class="ra-room ss-room dx-room rt-${rite.id}" style="--ssbg:url('${artPath('comp-rites-bg-' + rite.id)}')">
   <div class="ss-banner dx-banner"><span class="ra-time">⏱ <b>${riteClock(Rites.ends(v.ev.period) - Date.now())}</b></span><div class="rt-wallet">${riteWallet()}</div><h1>Dragon Scale Exchange</h1><p class="dx-sub">${riteScaleIcon()} ${Rites.scalesPerPull} with every pull of ${rite.name} · kept after the rite</p></div>
   <div class="ss-list dx-grid">${cards.join('')}</div>${riteNav('exchange', Rites.picksOpen(S))}</section>`;
  riteStop(); ritesTimer = setInterval(riteTick, 1000);
}
function riteScaleAsk(i) {
  const w = Rites.scaleShop[i], rite = Rites.rite(Rites.period()), pet = w.kind === 'pet', left = Rites.scaleLeft(S, i), have = S.rites?.sc || 0;
  const name = pet ? rite.petName : riteItemName(w.id) + (w.n > 1 ? ' ×' + w.n : ''), text = pet ? ((S.owned || []).includes(rite.pet) ? `You own it: this gives ${WonderGear.petShardNeed} of its shards for stars.` : 'The Legendary pet of Dragon Hoard joins your pets.') : (WonderGear.bagItemById[w.id]?.text || '');
  popup(`<div class="den-item rt-vcard"><div class="den-item-head">${pet ? ritePetArt(rite, 'big') : bagIcon(w.id)}<div><b>${esc(name)}</b><small>Limited: ${left}/${w.limit} this rite</small><small>Price: ${riteScaleIcon()} ${fmt(w.price)} · you have ${fmt(have)}</small></div></div>
   <h3>Item Description</h3><p>${esc(text)}</p>
   ${have < w.price ? `<p class="rt-small">Need ${fmt(w.price - have)} more Dragon Scales: every pull of ${rite.name} gives ${Rites.scalesPerPull}.</p>` : ''}
   <div class="rt-row"><button class="primary" ${left < 1 || have < w.price ? 'disabled' : ''} onclick="riteScaleBuy(${i})">${denPlain}Exchange · ${riteScaleIcon()}${fmt(w.price)}</button></div></div>`);
}
function riteScaleBuy(i) {
  const r = Rites.scaleBuy(S, i); if (!r) return toast('Not enough Dragon Scales');
  save(); $('#modal').close(); riteScaleShop();
  if (r.kind === 'pet') riteShow({ results: [r], paid: [], rite: Rites.rite(Rites.period()), pick: true }); else toast('+' + r.n + ' ' + riteItemName(r.id));
}
function riteResTarget(i) {
  const t = Rites.resTargets[i], rite = Rites.list.find(r => r.extra === 'dragon');
  return t.kind === 'grand' ? { art: riteSkinArt(rite.elf, ''), name: rite.elfName + ' (MR elf)' } : t.kind === 'pet' ? { art: `<img class="rt-petart" src="${ritePetSrc(rite.pet)}" alt="">`, name: rite.petName } : t.kind === 'aura' ? { art: riteAuraArt(rite.id, ''), name: Rites.auras[rite.id] + ' (aura copy)' } : t.kind === 'orb' ? { art: riteIcon(4), name: 'A Wish Orb you lack' } : { art: bagIcon(t.id), name: riteItemName(t.id) + ' ×' + t.n };
}
function riteResonance() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const v = Rites.state(S), rite = Rites.rite(v.ev.period), lit = v.dl || 0, have = Rites.pearls(S), tg = v.dt !== undefined ? riteResTarget(v.dt) : null, ready = lit >= Rites.resNeed;
  // Full statue picture (1024 x 1536): sockets in picture %, gold lines between lit sockets in path order, the stone
  // turns gold around each lit pearl, the next socket has a gold ring (+ red dot with a pearl in the bag) and lights on a tap.
  const pt = k => RES_SOCKETS[k], line = [];
  for (let i = 1; i < Math.min(lit, RES_PATH.length); i++) { const a = pt(RES_PATH[i - 1]), b = pt(RES_PATH[i]); line.push(`<line x1="${a[0]}" y1="${a[1] * 1.5}" x2="${b[0]}" y2="${b[1] * 1.5}"/>`); }
  const socks = RES_PATH.map((k, i) => { const [x, y] = pt(k), on = i < lit, next = i === lit && !ready;
    return `${on ? `<i class="dr-gold" style="left:${x}%;top:${y}%"></i>` : ''}<${next ? `button class="dr-sock next" onclick="riteResLight(false)" aria-label="Light a pearl here"` : `i class="dr-sock ${on ? 'lit' : ''}"`} style="left:${x}%;top:${y}%">${on ? bagIcon('dragonPearl') : ''}${next && have ? '<b class="dr-dot">!</b>' : ''}</${next ? 'button' : 'i'}>`; }).join('');
  $('#main').innerHTML = `<section class="ra-room dr-room rt-${rite.id}" style="--drbg:url('${artPath('rite-dragon-resonance')}')">
   <div class="ra-top"><button class="ra-help" onclick="riteResHelp()" aria-label="Rules">${denPlain}<span>?</span></button><span class="ra-time">⏱ <b>${riteClock(Rites.ends(v.ev.period) - Date.now())}</b></span><div class="rt-wallet">${riteWallet()}</div></div>
   <h1 class="dr-title">Dragon Resonance</h1>
   <div class="dr-stage"><div class="dr-pic"><svg class="dr-lines" viewBox="0 0 100 150" preserveAspectRatio="none">${line.join('')}</svg>${socks}
     <span class="dr-tlabel" style="left:${RES_PLATE[0]}%;top:${RES_PLATE[1] - 9}%">Resonance Target</span>
     <button class="dr-target ${tg ? 'set' : ''}" style="left:${RES_PLATE[0]}%;top:${RES_PLATE[1]}%" onclick="riteResPickPop()" aria-label="Resonance Target">${denPlain}${tg ? tg.art : '<b>+</b>'}</button></div></div>
   <div class="dr-panel"><p class="dr-head">Resonance Rewards</p>
    <div class="dr-rew">${tg ? `<span class="dr-rtile">${tg.art}</span><b>${esc(tg.name)}</b>` : `<span class="dr-rtile empty">?</span><b>Tap <em>+</em> on the platform to choose a blessing</b>`}</div>
    <p class="dr-count"><b>${lit}/${Rites.resNeed}</b> pearls lit · ${bagIcon('dragonPearl')} <b>${fmt(have)}</b> in the bag</p>
    <div class="dr-btns">${ready ? `<button class="ra-pull ten" ${tg ? '' : 'disabled'} onclick="riteResonate()">${denPlain}Dragon Resonance</button>` : `<button class="ra-pull ten" ${have ? '' : 'disabled'} onclick="riteResLight(true)">${denPlain}${have > 1 && Rites.resNeed - lit > 1 ? 'Light all' : 'Light a pearl'}</button>`}</div>
    ${!have && !ready ? `<p class="rt-small">Dragon Pearls: ${Rites.pct(Rites.oddsOf(rite).pearl)} a pull, one at 300 pulls (Accumulative Rewards), two in the Exchange.</p>` : ''}</div>
   ${riteNav('resonance', Rites.picksOpen(S))}</section>`;
  riteStop(); ritesTimer = setInterval(riteTick, 1000);
}
function riteResHelp() { popup(`<div class="rt-pop"><h2>Dragon Resonance</h2><ol class="rt-rules"><li>Every pull of Dragon Hoard gives ${Rites.scalesPerPull} Dragon Scales for the Dragon Scale Exchange.</li><li>Dragon Pearls drop from pulls (${Rites.pct(Rites.oddsOf(Rites.list.find(r => r.extra === 'dragon')).pearl)}), one comes at 300 pulls and the Exchange sells two a rite.</li><li>Light ${Rites.resNeed} pearls on the stone dragon, choose the blessing you want and resonate. You can change the target until you resonate.</li><li>Pearls in the bag, lit pearls and Dragon Scales are kept after the rite.</li></ol></div>`); }
function riteResPickPop() {
  const v = Rites.state(S);
  popup(`<div class="rt-pop"><h2>Resonance Target</h2><p>Choose the blessing the stone dragon grants.</p><div class="rt-pick">${Rites.resTargets.map((t, i) => { const r = riteResTarget(i); return `<button class="${v.dt === i ? 'on' : ''}" onclick="riteResPick(${i})">${denPlain}${r.art}<small>${esc(r.name)}</small></button>`; }).join('')}</div></div>`);
}
function riteResPick(i) { Rites.resPick(S, i); save(); $('#modal').close(); riteResonance(); }
function riteResLight(all) { const n = Rites.resLight(S, all); if (!n) return toast('No Dragon Pearls: they drop in Dragon Hoard'); save(); riteResonance(); toast(n + ' pearl' + (n > 1 ? 's' : '') + ' lit'); }
function riteResonate() {
  const r = Rites.resonate(S); if (!r) return toast(S.rites?.dt === undefined ? 'Choose a target first' : 'Not available (that aura is at its top tier)');
  save(); riteResonance(); riteShow({ results: [r], paid: [], rite: Rites.rite(Rites.period()), pick: true });
}

// Rite skins (user photos of the reference's dragon gacha: UR elf skins and mount skins with Activation Stats); every rite has its own.
function riteSkinArt(id, cls) { const k = Rites.skinOf(id); return k ? `<img class="${cls}" src="${artPath((k.kind === 'elf' ? 'comp-elf-' : k.kind === 'cloak' ? 'comp-icon-cloak-' : k.kind === 'footprint' ? 'comp-step-' : 'mount-icon-') + id)}" alt="">` : ''; }
function riteSkinOdds(k) { const rite = Rites.skinRite(k.id), all = Rites.skinsOf(rite), sum = all.reduce((a, x) => a + x.w, 0); return (Rites.oddsOf(rite).skin || 0) * k.w / sum; }
// Moonwell's wing set (user photo of the reference's MagicRite: a row of wings is what players win there).
function riteWingSet() {
  const rite = Rites.wingRite(Rites.wingSet()[0].id), cur = Rites.rite(Rites.period()), aura = Rites.auraTier(S, rite.id), stars = (t, m) => `<span class="hs-stars">${Array.from({ length: m }, (_, i) => `<i class="${i < t ? 'on' : ''}">★</i>`).join('')}</span>`;
  const card = (id, name, rar, st, onclick) => { const t = Rites.wingTier(S, id); return `<button class="hs-card r-${rar.toLowerCase()} ${t ? 'own' : ''}" onclick="${onclick}">${denPlain}<i class="hs-rar">${rar}</i><span class="hs-art"><img src="${artPath(id)}" alt=""></span><b>${name}</b><small>Wings</small><em>⚔ +${fmt(riteCP(st))} CP</em>${stars(t, Rites.wingTiers)}</button>`; };
  const cards = Rites.wingsOf(rite).map(w => card(w.id, w.name, 'MR', w.stats, `riteInfo('wing','${w.id}')`)).join('') + card(rite.wings, rite.wingName, 'GRAND', Rites.wingStats, `riteInfo('wings','${rite.id}')`);
  const auraCard = `<button class="hs-card r-ur ${aura ? 'own' : ''}" onclick="riteInfo('aura','${rite.id}')">${denPlain}<i class="hs-rar">AURA</i><span class="hs-art">${riteAuraArt(rite.id, '')}</span><b>${Rites.auras[rite.id]}</b><small>Aura</small><em>⚔ +${fmt(riteCP(Rites.auraStats))} CP</em>${stars(aura, Rites.auraTiers)}</button>`;
  popup(`<div class="rt-pop hs-pop"><h2>${rite.name} · Wings</h2><p>${rite.name} is the wings rite: ${Rites.wingsOf(rite).length} MR wings drop here (${Rites.pct(Rites.oddsOf(rite).wingset)} a pull together), and the ${rite.wingName} wings are its grand prize. The first copy unlocks the wings and their stats for good; repeats are copies toward stars (up to ${Rites.wingTiers}); a star adds 20% of the first copy's stats.${cur.id === rite.id ? '' : ' Running again when its turn comes.'}</p><div class="hs-grid">${cards}${auraCard}</div></div>`);
}
function riteSkins() {
  const rite = Rites.rite(Rites.period()), aura = Rites.auraTier(S, rite.id);
  const cards = Rites.skinsOf(rite).map(k => { const t = Rites.skinTier(S, k.id), st = Rites.skinStatsOf(k);
    return `<button class="hs-card r-${k.rar} ${t ? 'own' : ''}" onclick="riteInfo('skin','${k.id}')">${denPlain}<i class="hs-rar">${k.rar.toUpperCase()}</i><span class="hs-art">${riteSkinArt(k.id, '')}</span><b>${k.name}</b><small>${({ elf: 'Elf Skin', cloak: 'Cloak Skin', footprint: 'Footprint Skin' })[k.kind] || 'Mount Skin'}</small><em>⚔ +${fmt(riteCP(st))} CP</em><span class="hs-stars">${Array.from({ length: Rites.skinTiers }, (_, i) => `<i class="${i < t ? 'on' : ''}">★</i>`).join('')}</span></button>`; }).join('');
  const auraCard = `<button class="hs-card r-ur ${aura ? 'own' : ''}" onclick="riteInfo('aura')">${denPlain}<i class="hs-rar">AURA</i><span class="hs-art">${riteAuraArt(rite.id, '')}</span><b>${Rites.auras[rite.id]}</b><small>Aura</small><em>⚔ +${fmt(riteCP(Rites.auraStats))} CP</em><span class="hs-stars">${Array.from({ length: Rites.auraTiers }, (_, i) => `<i class="${i < aura ? 'on' : ''}">★</i>`).join('')}</span></button>`;
  popup(`<div class="rt-pop hs-pop"><h2>${Rites.skinsName[rite.id]}</h2><p>Only ${rite.name} gives these elves, mounts, cloaks and trails. The first copy unlocks the look and its stats for good; repeats are copies toward stars (up to ${Rites.skinTiers}); a star adds 20% of the first copy's stats.</p><div class="hs-grid">${cards}${auraCard}</div></div>`);
}
