'use strict';
// Level road (2026-12-07, plan step 2): systems open one after another by hero level and rank (Rank Advance), so a new
// player is not met by every room at once. A locked screen shows a light card "Opens at Lv. N"; home / menu buttons that lead
// there carry a padlock chip; when something opens, home shows "New system!" once. What a save already used stays open
// (snapshot `old` taken the first time a save is read, before any screen can create the keys). Numbers are placeholders.
const Unlocks = {
  list: [
    { id: 'fishing', name: 'Fishing', lv: 1, screens: ['fishing'], key: s => !!s.fishTackle, text: 'Twice a day the lake opens: catch fish for the Daily Cup.' },
    { id: 'garden', name: 'Sky Garden', lv: 10, screens: ['garden'], key: s => !!s.garden, text: 'Grow crops, keep animals, cook dishes that raise your stats.' },
    { id: 'guild', name: 'Guild', lv: 100, screens: ['cityGuild', 'guildQuests'], key: s => !!s.guild, text: 'Join a guild: Academy stats, Guild Beast, quests, war and the evening Gathering.' },
    { id: 'companion', name: 'Companions', lv: 15, screens: ['cityCompanion'], key: s => !!s.compup, text: 'Elf, Mount, Cloak, Back, Footprint and Tail: levels, tiers, looks and gear.' },
    { id: 'contest', name: 'Sky Contest', lv: 25, screens: ['cityContest'], key: s => !!(s.contest || s.duel || s.brawl || s.hunt), text: 'Totem War, Star Duel, Storm Brawl and Shadow Hunt: medals for the Contest Shop.' },
    { id: 'realms', name: 'Resource Realms', lv: 30, screens: ['realms'], key: s => !!s.realms, text: 'Eight boss realms, each paying one resource.' },
    { id: 'huntHall', name: 'Gear Hunt', lv: 30, screens: ['huntHall'], key: s => !!s.hunt2, text: 'Treasure and Supreme Keys draw rare equipment.' },
    { id: 'isle', name: 'Isle Expedition', lv: 22, screens: ['isleArena'], key: () => false, text: 'Sail to the totem isles and fight for the totems with other adventurers.' },
    { id: 'cloud', name: 'Cloud War', lv: 35, screens: ['cloudWar', 'cloudModes'], key: s => !!(s.cloud || s.cloudWarHits), text: 'Factions fight for the sky islands four times a day. Take cities and open their chests.' },
    { id: 'rankRush', name: 'Ranking Rush', lv: 40, screens: ['rankRush'], key: s => !!s.rrush, text: 'A daily upgrade race: a new theme every day of the week.' },
    { id: 'relics', name: 'Relics', lv: 45, screens: ['relics'], key: s => !!s.relics, text: 'Twelve magic artefacts with lasting stats.' },
    // gear halls (realms.js `gear`, opened by Realms.hallOpen at the same levels; listed here for the road and the news)
    { id: 'rally', name: 'Sky Rally', lv: 30, screens: ['skyRally'], key: s => !!s.rally, text: 'A shared boss three times a day: every faction fights it together. One reward a day for the first win you help.' },
    { id: 'hall-solo', name: 'Solo Sanctum', lv: 50, screens: [], act: "rlPick('solo');realmFrom='dungeons';go('realms')", key: () => false, text: 'A personal gear boss: better drop odds, one fight a run.' },
    { id: 'hall-deep', name: 'Moonless Deep', lv: 100, screens: [], act: "rlPick('deep');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Necklaces and Amulets of your tier.' },
    { id: 'hall-maze', name: 'Starwoven Labyrinth', lv: 200, screens: [], act: "rlPick('maze');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: set stones for the Forge.' },
    { id: 'hall-rune', name: 'Runebound Vault', lv: 300, screens: [], act: "rlPick('rune');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: rune caskets for the Ancient Titans.' },
    { id: 'hall-dawn', name: 'Dawnmind Ruins', lv: 900, screens: [], act: "rlPick('dawn');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: mind reliquaries.' },
    { id: 'hall-pet', name: 'Spirit Pet Haven', lv: 150, screens: [], act: "rlPick('pet');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Pet Treats, Badge Ore and star shards for pet gear.' },
    { id: 'hall-totem', name: 'Wildtotem Ruins', lv: 250, screens: [], act: "rlPick('totem');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Spirit Dust and Gear Ascension Gems for companion gear.' },
    { id: 'hall-element', name: 'Elemental Shoals', lv: 625, screens: [], act: "rlPick('element');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: elemental sigils for your gear sockets.' },
    { id: 'hall-mirage', name: 'Mirage Gallery', lv: 500, screens: [], act: "rlPick('mirage');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Relic Dust for the Relics.' },
    { id: 'hall-isle', name: 'Wildheart Isle', lv: 600, screens: [], act: "rlPick('isle');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Spirit Embers for Pet Evolution.' },
    { id: 'hall-wyrm', name: 'Wyrmsoul Ruins', lv: 1000, screens: [], act: "rlPick('wyrm');realmFrom='dungeons';go('realms')", key: () => false, text: 'Gear hall: Dragon Ascension Stones and crystals for the Spirit Dragon.' },
    { id: 'titans', name: 'Ancient Titans', lv: 650, rank: 11, screens: ['titans'], key: s => !!s.titans, text: 'Rune stones on stone tablets awaken titans who fight beside you.' },
    { id: 'mirage', name: 'Twin Mirage', lv: 200, screens: ['mirage'], key: s => !!s.mirage, text: 'A small daily team dungeon for two: you and a partner (any adventurer) beat a boss, then pick a keepsake. Matching picks double the rewards.' },
    { id: 'pact', name: 'Friendship', lv: 200, screens: ['pact'], key: s => !!s.pact, text: 'A friendship of two adventurers, any two: rites, matching outfits, friendship stages, a chest and a store.' },
    { id: 'wings', name: 'Wings room', lv: 100, screens: ['wingRoom', 'citySkin'], key: s => !!s.wingroom, text: 'One wings level for all wings, feathers, skills and morphing.' },
    { id: 'aura', name: 'Pet Aura', lv: 300, screens: ['auraRoom'], key: s => !!s.paura, text: 'A glowing circle under your pets with its own stats.' },
    { id: 'crown', name: 'Starcrown', lv: 1100, screens: ['crownRoom'], key: s => !!s.scrown, text: 'A crown floats over your hero: one level, crown gems, skills and morphing.' },
    { id: 'heart', name: 'Primal Heart', lv: 1200, screens: ['heartRoom'], key: s => !!s.pheart, text: 'An elemental heart beats beside you: element power, cores, skills and morphing.' },
    { id: 'lantern', name: 'Spirit Lantern', lv: 1300, screens: ['lanternRoom'], key: s => !!s.slantern, text: 'A spirit lantern lights your way: HP and guard, flames, skills and morphing.' },
    { id: 'tome', name: 'Astral Grimoire', lv: 1400, screens: ['tomeRoom'], key: s => !!s.grimoire, text: 'A spellbook of stars: attack and armour piercing, pages, skills and morphing.' },
    { id: 'zodiac', name: 'Zodiac Wheel', lv: 1500, screens: ['zodiacRoom'], key: s => !!s.zodiac, text: 'The last road: the twelve star signs turn behind you and raise every stat.' },
    { id: 'starmask', name: 'Starmask', lv: 800, rank: 14, screens: ['starmask'], key: s => !!s.starmask, text: 'Sixteen fox-spirit masks in four grades: activate them, tier them up and enhance them with soul stones.' },
    { id: 'loom', name: 'Starlit Loom', lv: 750, screens: ['loomRoom'], key: s => !!s.loom, text: 'A celestial loom: threads of light in five colours on nine cells; one colour in a row, column or diagonal lights a line.' },
    { id: 'skyship', name: 'Skyship Voyage', lv: 350, screens: ['shipRoom'], key: s => !!s.skyship, text: 'Your own cloud ship at a sky harbour: raise its five parts and send the crew on voyages to chart twelve sky islands.' },
    { id: 'rainbow', name: 'Rainbow Bridge', lv: 850, screens: ['bridgeRoom'], key: s => !!s.rainbow, text: 'Seven crystal arches climb from your island to a sky castle: light each with a Light Trial, feed them Rainbow Shards; one blooms every day.' },
    { id: 'atlas', name: 'Celestial Atlas', lv: 650, screens: ['atlasRoom'], key: s => !!s.atlas, text: 'A night-sky dome over a garden observatory: light the stars of six constellations along their lines and wake their spirits.' },
    { id: 'moonbloom', name: 'Moonbloom Terrace', lv: 550, screens: ['moonRoom'], key: s => !!s.moonbloom, text: 'A moonlit terrace in the clouds: plant Star Seeds, harvest glowing Moonblooms and fill the Moon Vase.' },
    { id: 'lumenvine', name: 'Wonder Bloom', lv: 800, rank: 14, screens: ['vineRoom'], key: s => !!s.lvine, text: 'A magical flower of light beside your hero: nectars, blossoms and five blooming passives.' },
    { id: 'zephyr', name: 'Zephyr Choir', lv: 450, screens: ['zephyrRoom'], key: s => !!s.zephyr, text: 'Five wind spirits sing on a cloud stage: feed them Breeze Essence, keep them in harmony and farm Gale Ridge every day.' },
    { id: 'starform', name: 'Starform', lv: 800, rank: 14, screens: ['starRoom'], key: s => !!s.starform, text: 'Your hero as a constellation: levels, draughts, crystals and skills.' },
    { id: 'rad', name: 'Radiance', lv: 600, screens: ['radRoom'], key: s => !!s.radiance, text: 'A radiance under your feet: levels, inscriptions and looks.' },
    { id: 'soul', name: 'Soulforge', lv: 500, screens: ['soulRoom'], key: s => !!s.sforge, text: 'A floating relic: Soulforge levels, lost souls and morphing.' },
    { id: 'holy', name: 'Hallowed Weapon', lv: 700, screens: ['holyRoom'], key: s => !!s.holyw, text: 'The holy weapon: levels, emblems and morphing.' },
    { id: 'aegis', name: 'Aegis', lv: 800, screens: ['aegisRoom'], key: s => !!s.aegis, text: 'The shield: Shield HP in every fight, skills and a daily rush.' },
    { id: 'dragon', name: 'Spirit Dragon', lv: 1000, screens: ['dragonRoom'], key: s => !!s.sdragon, text: 'A spirit dragon at your side: tiers, crystals and morphing.' },
    { id: 'talents', name: 'Star Talents', rank: 6, screens: ['citySkill'], key: s => Object.values(s.heroTalents || {}).some(v => v > 0), text: 'Four constellations of talents: a point for every level from Lv. 400.' },
    { id: 'mind', name: 'Mind', rank: 16, lv: 900, screens: ['mind'], key: s => !!(s.mind && (s.mind.eq || []).some(Boolean)), text: 'Nine mind pieces on the goddess, sets and tempering.' },
    { id: 'glyphs', name: 'Elder Glyphs', lv: 950, screens: ['glyphs'], key: s => !!(s.glyph && (s.glyph.eq || []).some(Boolean)), text: 'Glyphs of ten kinds on a sky altar: set skills, Will Essence, the Elder Isle of the day and the Wishing Oak.' },
    // home events and shops open by level too (2026-12-21, user: "do not scare a new player with every system at once"); `late`: an older save
    // that already used one keeps it (checked once, `unl.v`)
    { id: 'season', name: 'Holiday Shop', lv: 10, late: 1, screens: ['season'], act: "seasonOpen('home')", key: s => !!(s.season && (s.season.own || []).length), text: 'Holiday costumes, mounts and wings, a new shop for every holiday.' },
    { id: 'summon', name: 'Summon', lv: 12, late: 1, screens: ['citySummon'], key: s => !!s.summon, text: 'Summon pets with Wish Tickets and Star Orbs; Spirit Marks buy the pet you want.' },
    { id: 'wishwell', name: 'Wishwell', lv: 12, late: 1, screens: ['wishwell'], key: s => !!s.wishwell, text: 'Pulls in Star Rites fill the well: tickets for the next rite.' },
    { id: 'elite', name: 'Elite Sale', lv: 15, late: 1, screens: ['eliteSale', 'sale'], key: s => !!(s.supreme && s.supreme.own && Object.keys(s.supreme.own).length), text: 'Supreme Sets: gowns, wings and bows sold piece by piece.' },
    { id: 'mrPets', name: 'Mythic Pets', lv: 15, late: 1, screens: ['mrPets'], act: "mrPetsOpen('','home')", key: s => !!s.mrpet, text: 'Two mythic pets with their own skills, on sale a few days at a time.' },
    { id: 'fest', name: 'Top-up Fest', lv: 20, late: 1, screens: ['festTop'], key: s => !!s.fest, text: 'Every top-up during the festival fills reward tracks and lottery draws.' },
    { id: 'editions', name: 'Limited Editions', lv: 20, late: 1, screens: ['editions'], act: "editionsOpen('home')", key: s => !!(s.ed && (s.ed.o || s.ed.p)), text: 'One-of-a-kind wings, mounts and elves: only one copy on the server.' },
    { id: 'siege', name: 'Pet Siege', lv: 28, late: 1, screens: ['siege'], key: s => !!s.siege, text: 'A week-long faction siege fought by your pets.' },
    { id: 'vow', name: 'Blossom Vow', lv: 32, late: 1, screens: ['vow'], key: s => !!s.vow, text: 'A two-day event with a partner: gifts, Bond Points and a couple ranking.' },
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
      s.unl.v = 1;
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
    return s.unl;
  },
  reached(s, u) { return this.lv(s) >= (u.lv || 0) && this.rank(s) >= (u.rank || 0); },
  open(s, id) {
    const u = typeof id === 'string' ? this.get(id) : id; if (!u) return true;
    if (typeof window !== 'undefined' && window.WOW_NO_GATE) return true;
    return this.reached(s, u) || this.st(s).old.includes(u.id);
  },
  // "Opens at Lv. 30" / "Opens at R6 (Lv. 400)" / '' when open
  need(u) {
    if (u.rank) return 'R' + u.rank + ' (Lv. ' + Math.max(u.lv || 0, this.rankLv(u.rank)) + ')';
    return 'Lv. ' + u.lv;
  },
  why(s, screen) { const u = this.byScreen(screen); return u && !this.open(s, u) ? 'Opens at ' + this.need(u) : ''; },
  chip(u) { return u.rank ? 'R' + u.rank : 'Lv.' + u.lv; },
  // systems open now but not announced yet (marks nothing)
  fresh(s) { const st = this.st(s); return this.list.filter(u => this.open(s, u) && !st.seen.includes(u.id)); },
  see(s, id) { const st = this.st(s); if (!st.seen.includes(id)) st.seen.push(id); },
  // the whole road, sorted by the level each step needs
  road() { return this.list.map(u => ({ u, at: u.rank ? Math.max(u.lv || 0, this.rankLv(u.rank)) : u.lv })).sort((a, b) => a.at - b.at); },
  // unlocks that come with a rank (for the Advance room's "Next rank" column)
  ofRank(r) { return this.list.filter(u => u.rank === r); },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const ids = new Set(this.list.map(u => u.id));
    for (const k of ['old', 'seen']) { const a = v[k]; if (!Array.isArray(a) || a.length > 96 || a.some(x => typeof x !== 'string' || !ids.has(x))) return false; }
    if (v.v !== undefined && v.v !== 1) return false;
    return Object.keys(v).every(k => k === 'old' || k === 'seen' || k === 'v');
  }
};
if (typeof window !== 'undefined') window.Unlocks = Unlocks;

// UNLOCKS_UI
function unlockArt(u) {
  const a = { pact: 'drawer-pact', starmask: 'forge-mk11', starform: 'starform-bg', moonbloom: 'moonbloom-bg', skyship: 'skyship-ship', rainbow: 'rbw-arch-red', atlas: 'atlas-swan', zephyr: 'zephyr-sylph', lumenvine: 'lumenvine-bg', loom: 'sl-loom', crown: 'ascent-crown-phoenix', heart: 'ascent-heart-thunder', lantern: 'ascent-lantern-sunbird', tome: 'ascent-tome-ember', zodiac: 'ascent-zodiac-leo', 'hall-pet': 'realm-pet', 'hall-totem': 'realm-totem', 'hall-element': 'realm-element', 'hall-mirage': 'realm-mirage', 'hall-isle': 'realm-isle', 'hall-wyrm': 'realm-wyrm', 'hall-solo': 'realm-solo', 'hall-deep': 'realm-deep', 'hall-maze': 'realm-maze', 'hall-rune': 'realm-rune', 'hall-dawn': 'realm-dawn', fishing: 'assets/generated/fishing-crowned-goldfish.webp', garden: 'garden-icon', guild: 'hud-clan', companion: 'hud-companion', contest: 'comp-war-key', realms: 'realm-hub', huntHall: 'left-hunt', cloud: 'cloud-war-citadel', rankRush: 'rush-bg', relics: 'relic-sunscale', titans: 'titan-mossback', wings: 'fashion-wing-37', aura: 'petaura-starglint', rad: 'radiance-aurora', soul: 'soulforge-dawn', holy: 'holyweapon-grovewarden', aegis: 'aegis-hornwood', dragon: 'sdragon-amethyst', talents: 'talent-sky-off', mind: 'mind-bg', season: 'left-xmas', summon: 'left-summon', wishwell: 'left-snow', elite: 'left-elite', mrPets: 'familiar-64u', fest: 'left-fest', editions: 'mount-icon-drake-prism', siege: 'left-siege', vow: 'left-vow', treasure: 'left-treasure' }[u.id];
  if (!a) return '';
  try { return a.includes('/') ? a : artPath(a); } catch { return ''; }
}
function unlockCard(screenId) {
  const u = Unlocks.byScreen(screenId); if (!u) return;
  const lv = Unlocks.lv(S), r = Unlocks.rank(S), art = unlockArt(u);
  const now = u.rank ? `You are R${r} · Lv. ${lv}` : `You are Lv. ${lv}`;
  popup(`<div class="ul-pop"><div class="ul-lockart">${art ? `<img src="${art}" alt="" onerror="this.remove()">` : ''}<i class="ul-pad" aria-hidden="true">🔒</i></div>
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
const UNLOCK_CALLS = { mrPets: ['mrPetsOpen'], season: ['seasonOpen'], editions: ['editionsOpen'], starmask: ['starmaskOpen'], starform: ['starRoomOpen'], moonbloom: ['moonbloomOpen'], skyship: ['skyshipOpen'], rainbow: ['rainbowOpen'], atlas: ['atlasOpen'], zephyr: ['zephyrOpen'], lumenvine: ['vineRoomOpen'], loom: ['loomOpen'], crown: ['crownRoomOpen'], heart: ['heartRoomOpen'], lantern: ['lanternRoomOpen'], tome: ['tomeRoomOpen'], zodiac: ['zodiacRoomOpen'], rankRush: ['rankRushOpen'], huntHall: ['huntHallOpen'], guild: ['guildGo'], relics: ['relicsOpen'], titans: ['titansOpenTomb', 'titanOpen'], wings: ['wingRoomOpen'], aura: ['auraRoomOpen'], rad: ['radRoomOpen'], soul: ['soulRoomOpen'], holy: ['holyRoomOpen'], aegis: ['aegisRoomOpen'], dragon: ['dragonRoomOpen'], mind: ['mindOpen'], glyphs: ['glyphsOpen'] };
// the locked system a button leads to (by its onclick / data-go), or undefined
function unlockOfBtn(b, locked) {
  const on = (b.getAttribute('onclick') || '') + (b.dataset && b.dataset.go ? " go('" + b.dataset.go + "')" : '');
  return locked.find(x => x.screens.some(sc => on.includes(`'${sc}'`) && /go\(|cityAction\(|openScreen\(/.test(on)) || (UNLOCK_CALLS[x.id] || []).some(f => on.includes(f + '(')));
}
// Home shows only what she can use (2026-12-21, user: "a system that opens at Lv. 40 is simply not visible until then"): icons of locked
// systems are removed from the home screen and its drawer; the next one waits in the Function Preview card on the right (`unlockPreview`).
function homeHideLocked() {
  if (typeof Unlocks === 'undefined') return;
  const hud = document.querySelector('#main .city-hud'); if (!hud) return;
  const locked = Unlocks.list.filter(u => !Unlocks.open(S, u)); if (!locked.length) return;
  for (const b of [...hud.querySelectorAll('[onclick]')]) { if (b.closest('.city-preview') || !unlockOfBtn(b, locked)) continue; b.remove(); }
  const e = hud.querySelector('.city-left-events'); if (e && typeof homeCols === 'function') { const n = e.querySelectorAll('.city-promos .city-icon,.city-top:not(.city-compact) .city-icon').length; const c = homeCols(n); e.style.setProperty('--cols', c); e.classList.toggle('cols3', c === 3); }
}
// Function Preview: the next system on the Level road, its picture and level; a tap opens the road
function unlockPreview() {
  if (typeof Unlocks === 'undefined' || (typeof window !== 'undefined' && window.WOW_NO_GATE)) return '';
  const nx = Unlocks.road().find(x => !Unlocks.open(S, x.u)); if (!nx) return '';
  const art = unlockArt(nx.u);
  return `<button class="city-preview" onclick="unlockRoad()" aria-label="Coming next: ${esc(nx.u.name)} at ${Unlocks.need(nx.u)}">${denPlain}<small class="cpv-k">Coming next</small>${art ? `<img src="${art}" alt="" onerror="this.remove()">` : '<i class="cpv-pad">🔒</i>'}<b>${esc(nx.u.name)}</b><span>${nx.u.rank ? 'R' + nx.u.rank + ' · Lv. ' + nx.at : 'Lv. ' + nx.at}</span></button>`;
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
    b.insertAdjacentHTML('beforeend', `<i class="ul-chip" aria-hidden="true">🔒${Unlocks.chip(u)}</i>`);
  }
}
