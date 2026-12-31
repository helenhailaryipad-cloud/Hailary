'use strict';
// Level road (2026-12-07, plan step 2): systems open one after another by hero level and rank (Rank Advance), so a new
// player is not met by every room at once. A locked screen shows a light card "Opens at Lv. N"; home / menu buttons that lead
// there carry a padlock chip; when something opens, home shows "New system!" once. What a save already used stays open
// (snapshot `old` taken the first time a save is read, before any screen can create the keys). Numbers are placeholders.
const Unlocks = {
  list: [
    { id: 'fishing', name: 'Fishing', lv: 1, screens: ['fishing'], key: s => !!s.fishTackle || !!s.fishCards, text: 'Ten casts a day: every fish swims in your aquarium.' },
    { id: 'garden', name: 'Sky Garden', lv: 10, screens: ['garden'], key: s => !!s.garden, text: 'Grow crops, keep animals, cook dishes that raise your stats.' },
    { id: 'yard', name: 'Home', lv: 20, screens: ['yard', 'walk', 'dyes', 'museum'], key: s => !!s.yard, text: 'Five houses around a pond: build together, furnish your home, gather plants and dye your gowns.' },
    { id: 'guild', name: 'Guild', lv: 100, screens: ['cityGuild', 'guildQuests'], key: s => !!s.guild, text: 'Join a guild: Academy stats, Guild Beast, quests, war and the evening Gathering.' },
    { id: 'companion', name: 'Companions', lv: 15, screens: ['cityCompanion'], key: s => !!s.compup, text: 'Elf, Mount, Cloak, Back, Footprint and Tail: levels, tiers, looks and gear.' },
    { id: 'contest', name: 'Sky Contest', lv: 25, screens: ['cityContest'], key: s => !!(s.contest || s.duel || s.brawl || s.hunt), text: 'Totem War, Star Duel, Storm Brawl and Shadow Hunt: medals for the Badger’s Armory.' },
    { id: 'realms', name: 'Resource Realms', lv: 30, screens: ['realms'], key: s => !!s.realms, text: 'Eight boss realms, each paying one resource.' },
    { id: 'huntHall', name: 'Gear Hunt', lv: 30, screens: ['huntHall'], key: s => !!s.hunt2, text: 'Treasure and Royal Keys draw rare equipment.' },
    { id: 'gallop', name: 'Treasure Gallop', lv: 24, screens: ['gallop'], key: s => !!(s.gallop && s.gallop.runs), text: 'Ride over a meadow and open chests against the clock, then beat the boss for the last one.' },
    { id: 'isle', name: 'Isle Expedition', lv: 22, screens: ['isleArena'], key: () => false, text: 'Sail to the totem isles and fight for the totems with other adventurers.' },
    { id: 'cloud', name: 'Cloud War', lv: 35, screens: ['cloudWar', 'cloudModes'], key: s => !!(s.cloud || s.cloudWarHits), text: 'Factions fight for the sky islands four times a day. Take cities and open their chests.' },
    { id: 'rankRush', name: 'Sky Cup', lv: 40, screens: ['rankRush'], key: s => !!s.rrush, text: 'A daily upgrade race: a new theme every day of the week.' },
    { id: 'relics', name: 'Relics', lv: 45, screens: ['relics'], key: s => !!s.relics, text: 'Twelve magic artefacts with lasting stats.' },
    // gear halls (realms.js `gear`, opened by Realms.hallOpen at the same levels; listed here for the road and the news)
    { id: 'rally', name: 'Sky Rally', lv: 30, screens: ['skyRally'], key: s => !!s.rally, text: 'A shared boss three times a day: every faction fights it together. One reward a day for the first win you help.' },
    { id: 'hall-solo', name: 'Solo Sanctum', lv: 52, screens: [], act: "rlPick('solo');realmFrom='dungeons';go('realms')", key: () => false, text: 'A personal gear boss: better drop odds, one fight a run.' },
    { id: 'hall-deep', name: 'Moonless Deep', lv: 105, screens: [], act: "rlPick('deep');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Necklaces and Amulets of your tier.' },
    { id: 'hall-maze', name: 'Starwoven Labyrinth', lv: 210, screens: [], act: "rlPick('maze');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: set stones for the Forge.' },
    { id: 'hall-rune', name: 'Runebound Vault', lv: 315, screens: [], act: "rlPick('rune');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: rune caskets for the Ancient Titans.' },
    { id: 'hall-dawn', name: 'Dawnmind Ruins', lv: 905, screens: [], act: "rlPick('dawn');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: dream reliquaries.' },
    { id: 'hall-pet', name: 'Spirit Pet Haven', lv: 145, screens: [], act: "rlPick('pet');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Pet Treats, Badge Ore and star shards for pet gear.' },
    { id: 'hall-totem', name: 'Wildtotem Ruins', lv: 245, screens: [], act: "rlPick('totem');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Spirit Dust and Gear Ascension Gems for companion gear.' },
    { id: 'hall-element', name: 'Elemental Shoals', lv: 630, screens: [], act: "rlPick('element');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: elemental sigils for your gear sockets.' },
    { id: 'hall-mirage', name: 'Mirage Gallery', lv: 515, screens: [], act: "rlPick('mirage');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Relic Dust for the Relics.' },
    { id: 'hall-isle', name: 'Wildheart Isle', lv: 610, screens: [], act: "rlPick('isle');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Spirit Embers for Pet Evolution.' },
    { id: 'hall-wyrm', name: 'Wyrmsoul Ruins', lv: 1015, screens: [], act: "rlPick('wyrm');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Dragon Ascension Stones and crystals for the Spirit Dragon.' },
    { id: 'titans', name: 'Ancient Titans', rank: 12, screens: ['titans'], key: s => !!s.titans, text: 'Rune stones on stone tablets awaken titans who fight beside you.' },
    { id: 'mirage', name: 'Twin Mirage', lv: 190, screens: ['mirage'], key: s => !!s.mirage, text: 'A small daily team dungeon for two: you and a partner (any adventurer) beat a boss, then pick a keepsake. Matching picks double the rewards.' },
    { id: 'pact', name: 'Friendship', lv: 175, screens: ['pact'], key: s => !!s.pact, text: 'A friendship of two adventurers, any two: rites, matching outfits, friendship stages, a chest and a store.' },
    { id: 'wings', name: 'Wings room', lv: 95, screens: ['wingRoom', 'citySkin'], key: s => !!s.wingroom, text: 'One wings level for all wings, feathers, skills and looks.' },
    { id: 'aura', name: 'Pawlight', lv: 290, screens: ['auraRoom'], key: s => !!s.paura, text: 'A glowing circle under your pets with its own stats.' },
    { id: 'crown', name: 'Starcrown', lv: 1085, screens: ['crownRoom'], key: s => !!s.scrown, text: 'A crown floats over your hero: one level, crown gems, skills and looks.' },
    { id: 'heart', name: 'Primal Heart', lv: 1190, screens: ['heartRoom'], key: s => !!s.pheart, text: 'An elemental heart beats beside you: element power, cores, skills and looks.' },
    { id: 'lantern', name: 'Spirit Lantern', lv: 1290, screens: ['lanternRoom'], key: s => !!s.slantern, text: 'A spirit lantern lights your way: HP and guard, flames, skills and looks.' },
    { id: 'tome', name: 'Astral Grimoire', lv: 1385, screens: ['tomeRoom'], key: s => !!s.grimoire, text: 'A spellbook of stars: attack and armour piercing, pages, skills and looks.' },
    { id: 'zodiac', name: 'Zodiac Wheel', lv: 1480, screens: ['zodiacRoom'], key: s => !!s.zodiac, text: 'The last road: the twelve star signs turn behind you and raise every stat.' },
    { id: 'starmask', name: 'Starmask', rank: 15, screens: ['starmask'], key: s => !!s.starmask, text: 'Sixteen fox-spirit masks in four grades: activate them, tier them up and enhance them with soul stones.' },
    { id: 'loom', name: 'Starlit Loom', lv: 765, screens: ['loomRoom'], key: s => !!s.loom, text: 'A celestial loom: threads of light in five colours on nine cells; one colour in a row, column or diagonal lights a line.' },
    { id: 'skyship', name: 'Skyship Voyage', lv: 345, screens: ['shipRoom'], key: s => !!s.skyship, text: 'Your own cloud ship at a sky harbour: raise its five parts and send the crew on voyages to chart twelve sky islands.' },
    { id: 'rainbow', name: 'Rainbow Bridge', lv: 870, screens: ['bridgeRoom'], key: s => !!s.rainbow, text: 'Seven crystal arches climb from your island to a sky castle: light each with a Light Trial, feed them Rainbow Shards; one blooms every day.' },
    { id: 'atlas', name: 'Celestial Atlas', lv: 665, screens: ['atlasRoom'], key: s => !!s.atlas, text: 'A night-sky dome over a garden observatory: light the stars of six constellations along their lines and wake their spirits.' },
    { id: 'moonbloom', name: 'Moonbloom Terrace', lv: 545, screens: ['moonRoom'], key: s => !!s.moonbloom, text: 'A moonlit terrace in the clouds: plant Star Seeds, harvest glowing Moonblooms and fill the Moon Vase.' },
    { id: 'lumenvine', name: 'Wonder Bloom', rank: 16, screens: ['vineRoom'], key: s => !!s.lvine, text: 'A magical flower of light beside your hero: nectars, blossoms and five blooming passives.' },
    { id: 'zephyr', name: 'Zephyr Choir', lv: 440, screens: ['zephyrRoom'], key: s => !!s.zephyr, text: 'Five wind spirits sing on a cloud stage: feed them Breeze Essence, keep them in harmony and farm Gale Ridge every day.' },
    { id: 'starform', name: 'Starform', rank: 14, screens: ['starRoom'], key: s => !!s.starform, text: 'Your hero as a constellation: levels, draughts, crystals and skills.' },
    { id: 'rad', name: 'Sunring', lv: 595, screens: ['radRoom'], key: s => !!s.radiance, text: 'A ring of sunlight under your feet: levels, inscriptions and looks.' },
    { id: 'soul', name: 'Starforge', lv: 495, screens: ['soulRoom'], key: s => !!s.sforge, text: 'A floating relic: Starforge levels, lost souls and looks.' },
    { id: 'holy', name: 'Hallowed Weapon', lv: 705, screens: ['holyRoom'], key: s => !!s.holyw, text: 'The holy weapon: levels, emblems and looks.' },
    { id: 'aegis', name: 'Aegis', lv: 815, screens: ['aegisRoom'], key: s => !!s.aegis, text: 'The shield: Shield HP in every fight, skills and a daily rush.' },
    { id: 'dragon', name: 'Spirit Dragon', lv: 985, screens: ['dragonRoom'], key: s => !!s.sdragon, text: 'A spirit dragon at your side: tiers, crystals and looks.' },
    { id: 'talents', name: 'Star Talents', rank: 7, screens: ['citySkill'], key: s => Object.values(s.heroTalents || {}).some(v => v > 0), text: 'Four constellations of talents: a point for every level past rank 7.' },
    { id: 'mind', name: 'Dreamlight', rank: 17, screens: ['mind'], key: s => !!(s.mind && (s.mind.eq || []).some(Boolean)), text: 'Nine dream pieces on the goddess, sets and tempering.' },
    { id: 'glyphs', name: 'Elder Glyphs', lv: 935, screens: ['glyphs'], key: s => !!(s.glyph && (s.glyph.eq || []).some(Boolean)), text: 'Glyphs of ten kinds on a sky altar: set skills, Will Essence, the Elder Isle of the day and the Wishing Oak.' },
    // home events and shops open by level too (2026-12-21, user: "do not scare a new player with every system at once"); `late`: an older save
    // that already used one keeps it (checked once, `unl.v`)
    { id: 'season', name: 'Holiday Shop', lv: 10, late: 1, screens: ['season'], act: "seasonOpen('home')", key: s => !!(s.season && (s.season.own || []).length), text: 'A fair for every holiday: light it up, open presents, and find costumes in the shop.' },
    { id: 'summon', name: 'Summon', lv: 12, late: 1, screens: ['citySummon'], key: s => !!s.summon, text: 'Summon pets with Wish Tickets and Star Orbs; Spirit Marks buy the pet you want.' },
    { id: 'wishwell', name: 'Wishwell', lv: 12, late: 1, screens: ['wishwell'], key: s => !!s.wishwell, text: 'Pulls in Star Rites fill the well: tickets for the next rite.' },
    { id: 'elite', name: 'Crown Boutique', lv: 15, late: 1, screens: ['eliteSale', 'sale'], key: s => !!(s.supreme && s.supreme.own && Object.keys(s.supreme.own).length), text: 'Crown Sets: gowns, wings and bows sold piece by piece.' },
    { id: 'mrPets', name: 'Mythic Pets', lv: 15, late: 1, screens: ['mrPets'], act: "mrPetsOpen('','home')", key: s => !!s.mrpet, text: 'Two mythic pets with their own skills, on sale a few days at a time.' },
    { id: 'fest', name: 'Top-up Fest', lv: 20, late: 1, screens: ['festTop'], key: s => !!s.fest, text: 'Every top-up during the festival fills reward tracks and lottery draws.' },
    { id: 'editions', name: 'Limited Editions', lv: 20, late: 1, screens: ['editions'], act: "editionsOpen('home')", key: s => !!(s.ed && (s.ed.o || s.ed.p)), text: 'One-of-a-kind wings, mounts and elves: only one copy on the server.' },
    { id: 'siege', name: 'Pet Siege', lv: 28, late: 1, screens: ['siege'], key: s => !!s.siege, text: 'A week-long faction siege fought by your pets.' },
    { id: 'vow', name: 'Two Wings', lv: 32, late: 1, screens: ['vow'], key: s => !!s.vow, text: 'Every Saturday: win dungeons, find treats and share them with a friend.' },
    { id: 'treasure', name: 'Treasure Hunt', lv: 35, late: 1, screens: ['treasure'], key: s => !!s.treasure, text: 'A board game on Sunstone Isle: roll dice, dig, earn lap rewards.' },
  ],
  rankLv(r) { return typeof Advance !== 'undefined' ? Advance.levels[r - 1] || 0 : 0; },
  lv(s) { return typeof WonderProgress !== 'undefined' ? WonderProgress.level(s.xp || 0) : 1; },
  rank(s) { return typeof Advance !== 'undefined' ? Advance.rank(s) : 0; },
  get(id) { return this.list.find(u => u.id === id); },
  byScreen(screen) { return this.list.find(u => u.screens.includes(screen)); },
  // the save's road record; the first read grandfathers what the save already used
  st(s) {
    if (!s.unl || typeof s.unl !== 'object') {
      const old = this.list.filter(u => { try { return u.key(s); } catch { return false; } }).map(u => u.id);
      s.unl = { old, seen: [] };
      s.unl.seen = this.list.filter(u => this.reached(s, u) || old.includes(u.id)).map(u => u.id);
      s.unl.v = this.lv(s) <= 3 && !old.length ? 3 : 1; // a brand-new hero keeps every Coming Next reward, an older save is marked done below
    }
    if (!s.unl.v) {
      // once for older saves: home events got levels; what the save already used stays open, what it already reaches is not news
      const st = s.unl;
      for (const u of this.list.filter(x => x.late)) {
        let used = false; try { used = u.key(s); } catch { }
        if (used && !st.old.includes(u.id)) st.old.push(u.id);
        if ((used || this.reached(s, u)) && !st.seen.includes(u.id)) st.seen.push(u.id);
      }
      st.v = 1;
    }
    if (s.unl.v === 1) {
      // Coming Next quests (2026-12-21): systems an older save already reaches start with their three steps done and paid
      const st = s.unl; st.fp = st.fp || {};
      st.v = 2;
      for (const u of this.list) if (this.reached(s, u) || st.old.includes(u.id)) st.fp[u.id] = 7;
    }
    if (s.unl.v === 2) {
      // the road got its own levels (2026-12-28): whatever was open under the old ones stays open
      const st = s.unl, lv = this.lv(s), r = this.rank(s); st.v = 3;
      for (const [id, [l, k]] of Object.entries(this.before)) if (lv >= l && r >= (k || 0) && !this.reached(s, this.get(id)) && !st.old.includes(id)) st.old.push(id);
      if (typeof Talents !== 'undefined') Talents.settle(s);
    }
    return s.unl;
  },
  before: { 'hall-solo': [50], 'hall-deep': [100], 'hall-maze': [200], 'hall-rune': [300], 'hall-mirage': [500], 'hall-isle': [600], 'hall-element': [625], 'hall-dawn': [900], 'hall-wyrm': [1000],
    talents: [400, 6], titans: [650, 11], lumenvine: [800, 14], starmask: [800, 14], mind: [900, 16], atlas: [650], loom: [750], holy: [700], aegis: [800], rainbow: [850] },
  reached(s, u) { return this.lv(s) >= (u.lv || 0) && this.rank(s) >= (u.rank || 0); },
  open(s, id) {
    const u = typeof id === 'string' ? this.get(id) : id; if (!u) return true;
    if (typeof window !== 'undefined' && window.WOW_NO_GATE) return true;
    return this.reached(s, u) || this.st(s).old.includes(u.id);
  },
  // "Opens at Lv. 30" / "Opens at R7 (Lv. 380)" / '' when open
  need(u) {
    if (u.rank) return 'R' + u.rank + ' (Lv. ' + Math.max(u.lv || 0, this.rankLv(u.rank)) + ')';
    return 'Lv. ' + u.lv;
  },
  why(s, screen) { const u = this.byScreen(screen); return u && !this.open(s, u) ? 'Opens at ' + this.need(u) : ''; },
  chip(u) { return u.rank ? 'R' + u.rank : 'Lv.' + u.lv; },
  // systems open now but not announced yet (marks nothing)
  // Shops and paid offers appear on the home screen quietly: no "New system!" card for them (`quiet`).
  quiet: ['season', 'elite', 'mrPets', 'fest', 'editions'],
  fresh(s) { const st = this.st(s); return this.list.filter(u => this.open(s, u) && !st.seen.includes(u.id) && !this.quiet.includes(u.id)); },
  see(s, id) { const st = this.st(s); if (!st.seen.includes(id)) st.seen.push(id); },
  // the whole road, sorted by the level each step needs
  road() { return this.list.map(u => ({ u, at: u.rank ? Math.max(u.lv || 0, this.rankLv(u.rank)) : u.lv })).sort((a, b) => a.at - b.at); },
  // unlocks that come with a rank (for the Advance room's "Next rank" column)
  ofRank(r) { return this.list.filter(u => u.rank === r); },
  // Coming Next quests (2026-12-21: every new system has three small steps with a reward each): 1 the system opens, 2 she opens it once, 3 her first real step in it (a run in its own dungeon, a hall boss, or using it)
  dun: { wings: 'wing', soul: 'soul', holy: 'holy', aegis: 'aegis', dragon: 'dragon', aura: 'aura', rad: 'rad', relics: 'relic', starform: 'starform', starmask: 'starmask', lumenvine: 'lumenvine', zephyr: 'zephyr', loom: 'loom', moonbloom: 'moonbloom', skyship: 'skyship', atlas: 'atlas', rainbow: 'rainbow', crown: 'asc-crown', heart: 'asc-heart', lantern: 'asc-lantern', tome: 'asc-tome', zodiac: 'asc-zodiac' },
  dunOf(u) { const id = this.dun[u.id]; if (!id || typeof MatDun === 'undefined') return null; return MatDun.list.find(d => d.id === id) || null; },
  steps(s, u) {
    const hall = u.id.startsWith('hall-') ? u.id.slice(5) : '', r = s.realms || {}, d = this.dunOf(u), name = u.name;
    const st = this.st(s), open = this.open(s, u);
    const visited = hall ? !!((r.used || {})[hall] || (r.beat || {})[hall]) : (st.vis || []).includes(u.id);
    let third, label;
    if (hall) { third = !!(r.beat && r.beat[hall] && Object.values(r.beat[hall]).some(Boolean)); label = 'Defeat 1 boss in ' + name; }
    else if (d) { const sv = ((s.matdun || {}).stars || {})[d.id]; third = !!(sv && sv.some(x => x > 0)); label = 'Clear 1 run in ' + (d.name || d.short || name); }
    else { let k = false; try { k = !!u.key(s); } catch { } third = k && visited; label = 'Take your first step in ' + name; }
    return [
      { t: 'Unlock ' + name, done: open },
      { t: hall ? 'Enter ' + name : 'Open ' + name, done: open && visited },
      { t: label, done: open && visited && third }
    ];
  },
  // reward of a step, by the level the system opens at; placeholders
  pay(u, i) { const L = u.rank ? Math.max(u.lv || 0, this.rankLv(u.rank)) : (u.lv || 1); return [{ gold: Math.round(2000 + 60 * L) }, { pearls: Math.round(300 + 6 * L) }, { items: { ascendShard: 1 + Math.floor(L / 300) } }][i]; },
  got(s, u, i) { return !!(((this.st(s).fp || {})[u.id] || 0) & (1 << i)); },
  claim(s, u, i) {
    if (this.got(s, u, i) || !this.steps(s, u)[i].done) return null;
    const st = this.st(s), r = this.pay(u, i); st.fp = st.fp || {}; st.fp[u.id] = (st.fp[u.id] || 0) | (1 << i);
    if (r.gold) s.gold = (s.gold || 0) + r.gold; if (r.pearls) s.pearls = (s.pearls || 0) + r.pearls; for (const [id, n] of Object.entries(r.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n);
    return r;
  },
  claimable(s) { let n = 0; for (const u of this.list) if (this.open(s, u)) { const sp = this.steps(s, u); for (let i = 0; i < 3; i++) if (sp[i].done && !this.got(s, u, i)) n++; } return n; },
  // the list: open systems with a step left (first), then the next locked ones by level
  preview(s, n = 6) {
    const lv = this.lv(s), road = this.road();
    const active = road.filter(x => this.open(s, x.u) && [0, 1, 2].some(i => !this.got(s, x.u, i)));
    const next = road.filter(x => !this.open(s, x.u)).slice(0, n);
    return { active, next, lv };
  },
  visit(s, screen) { const u = this.byScreen(screen); if (!u || !this.open(s, u)) return; const st = this.st(s); st.vis = st.vis || []; if (!st.vis.includes(u.id)) st.vis.push(u.id); },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const ids = new Set(this.list.map(u => u.id));
    for (const k of ['old', 'seen']) { const a = v[k]; if (!Array.isArray(a) || a.length > 96 || a.some(x => typeof x !== 'string' || !ids.has(x))) return false; }
    if (v.v !== undefined && ![1, 2, 3].includes(v.v)) return false;
    if (v.vis !== undefined && (!Array.isArray(v.vis) || v.vis.length > 96 || v.vis.some(x => typeof x !== 'string' || !ids.has(x)))) return false;
    if (v.fp !== undefined && (!v.fp || typeof v.fp !== 'object' || Array.isArray(v.fp) || Object.entries(v.fp).some(([k, n]) => !ids.has(k) || !Number.isInteger(n) || n < 0 || n > 7))) return false;
    return Object.keys(v).every(k => ['old', 'seen', 'v', 'vis', 'fp'].includes(k));
  }
};
if (typeof window !== 'undefined') window.Unlocks = Unlocks;

// UNLOCKS_UI
function unlockArt(u) {
  const a = { gallop: 'gallop-hub', pact: 'drawer-pact', yard: 'yard-bg', starmask: 'forge-mk11', starform: 'starform-bg', moonbloom: 'moonbloom-bg', skyship: 'skyship-ship', rainbow: 'rbw-arch-red', atlas: 'atlas-swan', zephyr: 'zephyr-sylph', lumenvine: 'lumenvine-bg', loom: 'sl-loom', crown: 'ascent-crown-phoenix', heart: 'ascent-heart-thunder', lantern: 'ascent-lantern-sunbird', tome: 'ascent-tome-ember', zodiac: 'ascent-zodiac-leo', 'hall-pet': 'realm-pet', 'hall-totem': 'realm-totem', 'hall-element': 'realm-element', 'hall-mirage': 'realm-mirage', 'hall-isle': 'realm-isle', 'hall-wyrm': 'realm-wyrm', 'hall-solo': 'realm-solo', 'hall-deep': 'realm-deep', 'hall-maze': 'realm-maze', 'hall-rune': 'realm-rune', 'hall-dawn': 'realm-dawn', fishing: 'assets/generated/fishing-crowned-goldfish.webp', garden: 'garden-icon', guild: 'hud-clan', companion: 'hud-companion', contest: 'comp-war-key', realms: 'realm-hub', huntHall: 'left-hunt', cloud: 'cloud-war-citadel', rankRush: 'rush-bg', relics: 'relic-lantern', isle: 'hud-isle-skyship', rally: 'left-rally', mirage: 'mirage-bg', glyphs: 'glyph-altar', titans: 'titan-tortoise', wings: 'fashion-wing-37', aura: 'petaura-starglint', rad: 'radiance-aurora', soul: 'soulforge-dawn', holy: 'holyweapon-grove', aegis: 'aegis-oak', dragon: 'sdragon-amethyst', talents: 'talent-sky-off', mind: 'mind-bg', season: 'left-xmas', summon: 'left-summon', wishwell: 'left-snow', elite: 'left-elite', mrPets: 'familiar-64u', fest: 'left-fest', editions: 'mount-icon-drake-prism', siege: 'left-siege', vow: 'left-vow', treasure: 'left-treasure' }[u.id];
  if (!a) return '';
  try { return a.includes('/') ? a : artPath(a); } catch { return ''; }
}
function unlockCard(screenId) {
  const u = Unlocks.byScreen(screenId); if (!u) return;
  const lv = Unlocks.lv(S), r = Unlocks.rank(S), art = unlockArt(u);
  const now = u.rank ? `You are R${r} · Lv. ${lv}` : `You are Lv. ${lv}`;
  popup(`<div class="ul-pop"><div class="ul-lockart">${art ? `<img src="${art}" alt="" onerror="this.remove()">` : ''}<i class="ul-pad" aria-hidden="true">${wico('lock')}</i></div>
    <h3>${esc(u.name)}</h3><p class="ul-need">Opens at ${Unlocks.need(u)}</p><p class="ul-text">${esc(u.text)}</p><p class="ul-now">${now}${u.rank ? ' · Rank up in Advance' : ''}</p>
    <div class="ul-acts">${u.rank ? `<button class="ul-btn gold" onclick="$('#modal').close();advanceOpen('home')">${denPlain}Advance</button>` : ''}<button class="ul-btn" onclick="unlockRoad()">${denPlain}Level road</button></div></div>`);
  $('#modal').classList.add('bw-pop', 'ul-mpop');
}
function unlockRoad() {
  const lv = Unlocks.lv(S);
  const rows = Unlocks.road().map(({ u, at }) => {
    const ok = Unlocks.open(S, u);
    return `<li class="${ok ? 'ok' : ''}${!ok && lv < at && !Unlocks.road().some(x => x.at < at && x.at > lv && !Unlocks.open(S, x.u)) ? ' next' : ''}"><b>${u.rank ? 'R' + u.rank : 'Lv. ' + u.lv}</b><span>${esc(u.name)}</span><em>${ok ? '✓ Open' : u.rank ? 'Lv. ' + at + ' + rank' : (at - lv) + ' levels'}</em></li>`;
  }).join('');
  popup(`<div class="ul-pop ul-road"><h3>Level road</h3><p class="ul-text">New systems open as you grow. You are Lv. ${lv}${Unlocks.rank(S) ? ' · R' + Unlocks.rank(S) : ''}.</p><ul>${rows}</ul></div>`);
  $('#modal').classList.add('bw-pop', 'ul-mpop');
  setTimeout(() => { const l = document.querySelector('.ul-road ul'), r = l && l.querySelector('li:not(.ok)'); if (l && r) l.scrollTop = r.offsetTop - l.offsetTop - 40; }, 30);
}
// home: announce one newly opened system at a time
function unlockNews() {
  if (typeof Unlocks === 'undefined' || screen !== 'home') return;
  const f = Unlocks.fresh(S); if (!f.length) return;
  if (document.querySelector('#modal')?.open) return;
  const u = f[0]; Unlocks.see(S, u.id); save();
  const go1 = u.screens[0], art = unlockArt(u);
  popup(`<div class="ul-pop ul-new"><p class="ul-kick">New system!</p><div class="ul-lockart open">${art ? `<img src="${art}" alt="" onerror="this.remove()">` : ''}</div>
    <h3>${esc(u.name)}</h3><p class="ul-text">${esc(u.text)}</p>
    <div class="ul-acts"><button class="ul-btn gold" onclick="$('#modal').close();${u.act || `go('${go1}')`}">${denPlain}Open</button><button class="ul-btn" onclick="$('#modal').close();setTimeout(unlockNews,250)">${denPlain}Later</button></div></div>`);
  $('#modal').classList.add('bw-pop', 'ul-mpop');
}
// padlock chips on every button whose action leads to a locked screen
const UNLOCK_CALLS = { gallop: ['gallopOpen'], pact: ['pactOpen'], fishing: ['lakeOpen'], yard: ['lakeAqua', 'yardOpen', 'walkOpen', 'dyesOpen', 'museumOpen'], garden: ['ydGarden', 'lakeKitchen', 'lakeOrders'], realms: ['realmsList', 'realmsToday'], summon: ['summonGo'], contest: ['contestGo', 'duelGo'], cloud: ['cloudModesOpenScreen'], rally: ['rallyOpen'], mirage: ['mirageOpen'], mrPets: ['mrPetsOpen'], season: ['seasonOpen'], editions: ['editionsOpen'], starmask: ['starmaskOpen'], starform: ['starRoomOpen'], moonbloom: ['moonbloomOpen'], skyship: ['skyshipOpen'], rainbow: ['rainbowOpen'], atlas: ['atlasOpen'], zephyr: ['zephyrOpen'], lumenvine: ['vineRoomOpen'], loom: ['loomOpen'], crown: ['crownRoomOpen'], heart: ['heartRoomOpen'], lantern: ['lanternRoomOpen'], tome: ['tomeRoomOpen'], zodiac: ['zodiacRoomOpen'], rankRush: ['rankRushOpen'], huntHall: ['huntHallOpen'], guild: ['guildGo'], relics: ['relicsOpen'], titans: ['titansOpenTomb', 'titanOpen'], wings: ['wingRoomOpen'], aura: ['auraRoomOpen'], rad: ['radRoomOpen'], soul: ['soulRoomOpen'], holy: ['holyRoomOpen'], aegis: ['aegisRoomOpen'], dragon: ['dragonRoomOpen'], mind: ['mindOpen'], glyphs: ['glyphsOpen'] };
// the locked system a button leads to (by its onclick / data-go), or undefined
function unlockOfBtn(b, locked) {
  return unlockOfCall((b.getAttribute('onclick') || '') + (b.dataset && b.dataset.go ? " go('" + b.dataset.go + "')" : ''), locked);
}
// The locked system a call string leads to (undefined = open)
function unlockOfCall(on, locked = globalThis.WOW_NO_GATE ? [] : Unlocks.list.filter(u => !Unlocks.open(S, u))) {
  return locked.find(x => x.screens.some(sc => on.includes(`'${sc}'`) && /go\(|cityAction\(|openScreen\(/.test(on)) || (UNLOCK_CALLS[x.id] || []).some(f => on.includes(f + '(')));
}
// Home shows only what she can use (2026-12-21, user: "a system that opens at Lv. 40 is simply not visible until then"): icons of locked
// systems are removed from the home screen and its drawer; the next one waits in the Function Preview card on the right (`unlockPreview`).
function homeHideLocked() {
  if (typeof Unlocks === 'undefined') return;
  const hud = document.querySelector('#main .city-hud'); if (!hud) return;
  const locked = Unlocks.list.filter(u => !Unlocks.open(S, u)); if (!locked.length) return;
  for (const b of [...hud.querySelectorAll('[onclick]')]) { if (b.closest('.city-preview,.nt-line') || !unlockOfBtn(b, locked)) continue; b.remove(); }
  const e = hud.querySelector('.city-left-events'); if (e && typeof homeCols === 'function') { const n = e.querySelectorAll('.city-promos .city-icon,.city-top:not(.city-compact) .city-icon').length; const c = homeCols(n); e.style.setProperty('--cols', c); e.classList.toggle('cols3', c === 3); }
}
// Coming Next card on home: the first open system with a step to claim, else the next one on the road; a tap opens the list
function unlockPreview() {
  if (typeof Unlocks === 'undefined' || (typeof window !== 'undefined' && window.WOW_NO_GATE)) return '';
  const pv = Unlocks.preview(S, 1), cl = Unlocks.claimable(S), x = pv.active[0] || pv.next[0]; if (!x) return '';
  const art = unlockArt(x.u), open = Unlocks.open(S, x.u), done = Unlocks.steps(S, x.u).filter(z => z.done).length;
  return `<button class="city-preview" onclick="unlockPreviewPop()" aria-label="Sky Path: ${esc(x.u.name)}">${denPlain}<small class="cpv-k">Sky Path</small>${art ? `<img src="${art}" alt="" onerror="this.remove()">` : '<i class="cpv-pad">' + wico('lock') + '</i>'}<b>${esc(x.u.name)}</b><span>${open ? done + '/3 done' : x.u.rank ? 'R' + x.u.rank + ' · Lv. ' + x.at : 'Lv. ' + x.at}</span>${cl ? '<i class="city-notice" aria-hidden="true">!</i>' : ''}</button>`;
}
let fpOpenId = '';
function fpGo(id, i) {
  const u = Unlocks.get(id); if (!u) return; $('#modal').close();
  if (i === 2) { const d = Unlocks.dunOf(u); if (d && typeof matPick !== 'undefined') { try { matPick = d.id; matDiff = -1; playSection = 0; go('cityGameplay'); return } catch { } } }
  if (u.act) { try { new Function(u.act)(); } catch { } return; }
  if (u.screens[0]) go(u.screens[0]);
}
function fpClaim(id, i) {
  const u = Unlocks.get(id), r = u && Unlocks.claim(S, u, i); if (!r) return; save();
  toast(r.items ? Object.entries(r.items).map(([k, n]) => WonderGear.bagItemById[k].name + ' ×' + n).join(', ') : '+' + fmt(r.gold || r.pearls) + (r.gold ? ' gold' : ' Moon Pearls'));
  unlockPreviewPop(true); if (screen === 'home') home();
}
function fpReward(r) { return r.gold ? uiIcon('gold') + fmt(r.gold) : r.pearls ? uiIcon('pearl') + fmt(r.pearls) : Object.entries(r.items).map(([k, n]) => bagIcon(k) + n).join(''); }
// Sky Path (2026-12-21, user: "our own way, not their list"): upcoming systems as floating islands climbing into the sky. Islands she
// reached sit low and bright, the next two show their picture, the farther ones wait in the mist with a riddle. Each open island has
// three lanterns (its three steps); a lit lantern holds a gift. The hero's face stands on the island she is at.
const SP_TEASE = ['Something stirs behind the clouds…', 'A song is carried on the wind…', 'Wings rustle beyond the mist…', 'A distant light keeps blinking…',
  'The old map has a torn corner here…', 'Footprints lead up into the haze…', 'A bell rings where no one lives…', 'Stars gather in a strange shape…'];
function spTease(id) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return SP_TEASE[h % SP_TEASE.length]; }
function spStory(u) { const t = String(u.text || ''); const m = t.match(/^[^.!?]*[.!?]/); return m ? m[0] : t; }
function unlockPreviewPop(keep) {
  const pv = Unlocks.preview(S, 5), lv = pv.lv;
  const act = pv.active.map(x => ({ ...x, st: 'open' }));
  const next = pv.next.map((x, k) => ({ ...x, st: (k < 2 || x.at <= lv + 10) ? 'near' : 'fog' }));
  const isl = [...act, ...next]; // bottom (here) to top (far)
  if (!keep || !fpOpenId) fpOpenId = (act.find(x => Unlocks.steps(S, x.u).some((z, i) => z.done && !Unlocks.got(S, x.u, i))) || act[0] || next[0] || {}).u?.id || '';
  const face = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : '';
  const lantern = (u, i, z) => { const got = Unlocks.got(S, u, i); return `<i class="sp-lan${got ? ' got' : z.done ? ' lit' : ''}" aria-hidden="true"></i>`; };
  const card = u => {
    const sp = Unlocks.steps(S, u);
    return `<div class="sp-card"><p class="sp-story">${esc(spStory(u))}</p>${sp.map((z, i) => { const got = Unlocks.got(S, u, i);
      return `<div class="sp-step${got ? ' got' : ''}">${lantern(u, i, z)}<span class="sp-st">${esc(z.t)}</span><span class="sp-rw">${fpReward(Unlocks.pay(u, i))}</span>${got ? '<span class="sp-ok">✓</span>' : z.done ? `<button class="sp-btn gold" onclick="fpClaim('${u.id}',${i})">${denPlain}Claim</button>` : i ? `<button class="sp-btn" onclick="fpGo('${u.id}',${i})">${denPlain}Go</button>` : '<span class="sp-ok">·</span>'}</div>`; }).join('')}</div>`;
  };
  const rows = isl.map((x, k) => {
    const u = x.u, side = k % 2 ? 'r' : 'l', art = unlockArt(u), here = k === 0 && x.st === 'open';
    if (x.st === 'fog') return `<div class="sp-row ${side}"><div class="sp-isl fog"><span class="sp-rock"><b class="sp-q">?</b></span><span class="sp-name">${esc(spTease(u.id))}</span><small>Lv. ${x.at}</small></div></div>`;
    const sp = x.st === 'open' ? Unlocks.steps(S, u) : null, ready = sp && sp.some((z, i) => z.done && !Unlocks.got(S, u, i)), on = fpOpenId === u.id;
    return `<div class="sp-row ${side}"><button class="sp-isl ${x.st}${on ? ' on' : ''}" onclick="fpOpenId=fpOpenId==='${u.id}'?'':'${u.id}';unlockPreviewPop(true)">${denPlain}<span class="sp-rock">${art ? `<img src="${art}" alt="" onerror="this.remove()">` : ''}${here && face ? `<img class="sp-face" src="${face}" alt="">` : ''}${ready ? '<i class="sp-dot"></i>' : ''}</span><span class="sp-name">${esc(u.name)}</span>${sp ? `<span class="sp-lans">${sp.map((z, i) => lantern(u, i, z)).join('')}</span>` : `<small>${u.rank ? 'R' + u.rank + ' · ' : ''}Lv. ${x.at}</small>`}</button></div>${on && sp ? card(u) : ''}`;
  }).reverse().join('');
  const sc = document.querySelector('.sp-path');
  const pos = sc ? sc.scrollTop : null;
  popup(`<div class="sp-pop"><h3>Sky Path</h3><p class="sp-sub">Islands rise as you grow. Light the three lanterns of each island for its gifts.</p><div class="sp-path">${rows || '<p class="sp-sub">Every island is reached and every lantern lit.</p>'}<div class="sp-ground">You are here</div></div><div class="ul-acts"><button class="ul-btn" onclick="unlockRoad()">${denPlain}Level road</button></div></div>`);
  $('#modal').classList.add('bw-pop', 'ul-mpop', 'sp-mpop');
  const l = document.querySelector('.sp-path'); if (l) l.scrollTop = keep && pos != null ? pos : l.scrollHeight;
}
function unlockChips() {
  if (typeof Unlocks === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const locked = Unlocks.list.filter(u => !Unlocks.open(S, u)); if (!locked.length) return;
  for (const b of document.querySelectorAll('#main [onclick], #modal [onclick]')) {
    if (b.classList.contains('ul-btn')) continue;
    const u = unlockOfBtn(b, locked);
    if (!u || b.querySelector(':scope>.ul-chip')) continue;
    b.classList.add('ul-locked');
    b.querySelectorAll(':scope>.city-notice,:scope>i:not(.ul-chip),:scope .city-glyph>.city-notice').forEach(x => x.remove());
    b.insertAdjacentHTML('beforeend', `<i class="ul-chip" aria-hidden="true">${wico('lock')}${Unlocks.chip(u)}</i>`);
  }
}
