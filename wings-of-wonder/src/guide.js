'use strict';
// Guide (2026-12-14, user: "like a guide"): a handbook that can be opened at any time from the home drawer. Seven sections
// (Battle, Gear, Pets, Companions, Star Rites, Daily, Guild); every card = a picture, the system's name, two or three lines on
// what it gives and where its materials come from, and Go. A system the Level road has not opened yet keeps its full colour,
// with a padlock chip and "Opens at Lv. N" instead of Go. Back in a room opened from here returns to the Guide (once).
const Guide = {
  sections: [
    { id: 'battle', name: 'Battle', pic: 'hud-combat', line: 'Fight bosses for gear, materials and EXP. Your power decides how far you get.', cards: [
      { name: 'Guardian Hunt', pic: 'hud-hunting', go: "go('dungeons')", text: 'Bosses in tiers. Each entry costs energy, refilled free every day at 00:00 UTC. They drop gear, materials and Moon Pearls. The first boss of a tier is a free Try-out once a day.' },
      { name: 'Auto battle', pic: 'tool-auto', go: "go('dungeons')", text: 'In a hall, tap Auto and your hero walks, shoots, dodges and heals alone. The big Attack button and the skill wheel also work by hand.' },
      { name: 'EXP Forest', pic: 'hud-quest', go: "go('expLobby')", text: 'The fastest way to level up. Enter every day; it gives more EXP as your level grows.' },
      { name: 'Challenge', pic: 'hud-challenge', go: "go('cityExplore')", text: 'Clear stages on the chapter map. Each chapter raises idle rewards: gold and EXP pile up for you even offline, for up to 24 hours.' },
      { name: 'Resource Realms', pic: 'realm-hub', wide: 1, u: 'realms', go: "go('realms')", text: 'Eight boss realms, each paying one resource: gold, crystals, gems, essence and more. Free entries every day.' },
      { name: 'Gear halls', pic: 'realm-solo', wide: 1, u: 'hall-solo', go: "rlPick('solo');realmFrom='dungeons';go('realms')", text: 'Solo Sanctum, Moonless Deep and more: bosses that drop gear and materials of your tier. A new hall opens every hundred levels.' },
      { name: 'Sky Arena', pic: 'hud-rank', go: "go('cityGameplay');playSection=3;cityGameplay()", text: 'Challenge other adventurers for points. Ranking rewards every day at 22:00 UTC, Honor for the Honor Shop.' },
      { name: 'Sky Rally', pic: 'rally-boss', u: 'rally', go: "go('skyRally')", text: 'A shared boss at 07:30, 14:00 and 17:30 server time (UTC). Every faction fights it together; your contribution counts damage, healing and support. One reward a day, Help Points for the other wins.' },
      { name: 'Cloud War', pic: 'hud-cloud', u: 'cloud', go: "go('cloudWar')", text: 'Factions fight for the sky islands. Beat defenders, take cities and open their ownership chests. Open four times a day; defenders return with every window.' },
      { name: 'Rank Advance', pic: 'forge-advSigil', go: "advanceOpen('home')", text: 'Each rank needs a level, boss kills and Ascent Sigils. Every rank raises all your stats and opens new systems.' }
    ] },
    { id: 'gear', name: 'Gear', pic: 'hud-gear', line: 'Ten pieces of equipment carry most of your power. Wear the best, then improve the slots.', cards: [
      { name: 'Bag', pic: 'hud-bag', go: "go('cityBag')", text: 'Your items and chests. Sort opens every chest at once. Gem, Star and Enhance show the bonuses of the gear you wear.' },
      { name: 'Gear Crafting', pic: 'hud-forge', go: "go('cityCraft')", text: 'Spare pieces of one quality make a better one: Orange → 2-Star Red → 3-Star Red and up to Divine Rainbow. Any tier at any time.' },
      { name: 'Enhance and Forge', pic: 'hud-reinforce', go: "go('cityForge')", text: 'Enhancement belongs to the slot: a new piece takes the level over. The Forge adds Set stones, Awaken, Evolution, Enchant and Deify.' },
      { name: 'Gems', pic: 'gem-Ra', go: 'gemsOpen()', text: 'Every piece has four gem sockets and two sigil sockets. Three gems of one level make one of the next level.' },
      { name: 'Tier-up', pic: 'forge-ascendShard', go: "go('cityBag')", text: 'Move a good piece to the next tier and keep its enhancement and gems. Open the piece in the Bag and tap Tier-up.' },
      { name: 'Devour', pic: 'comp-bag-maw', go: "go('cityDevour')", text: 'The Glimmer Maw eats spare Blue and Purple gear and grows. Every level adds stats.' },
      { name: 'Gear Hunt', pic: 'left-hunt', u: 'huntHall', go: "go('huntHall')", text: 'Treasure and Supreme Keys draw rare equipment. Keys come from Ranking Rush.' },
      { name: 'Elder Glyphs', pic: 'forge-glEssWyrm', u: 'glyphs', go: "glyphsOpen('home')", text: 'Four glyphs on a sky altar; four of one kind light a set skill. The Elder Isle of the day, Will Essence and the Wishing Oak.' },
      { name: 'Upgrade Hall', pic: 'tool-upgrade', go: "go('powerHall')", text: 'Every upgrade system in one room. The Ready tab shows what you can improve right now.' }
    ] },
    { id: 'pets', name: 'Pets', pic: 'hud-pet', line: 'Three pets fight beside you and lend you their attack.', cards: [
      { name: 'Pets room', pic: 'hud-pet', go: "go('cityPet')", text: 'Choose three Primary Pets. Feed them with Pet Treats and gold; at the level cap they are reborn for a higher cap.' },
      { name: 'Summon', pic: 'hud-summon', go: "go('citySummon')", text: 'Summons give pet shards: 50 shards unlock a pet, more raise its stars. Wish Tickets for Basic, Star Orbs for Advanced.' },
      { name: 'Pet Gear and Talents', pic: 'forge-badgeOre', go: "go('cityPet')", text: 'Gear and talents belong to the pet slot, so they stay when you swap a pet. Seals for talents come from guardians.' },
      { name: 'Pet Evolution', pic: 'forge-spiritEmber', go: "petOpen('Evolve')", text: 'Three stages: Dawnborn, Starlit, Mythic. Each makes the pet and its attacks stronger.' },
      { name: 'Pet Aura', pic: 'petaura-dew', u: 'aura', go: "go('auraRoom')", text: 'A glowing circle under your pets with its own levels, spirits and looks.' }
    ] },
    { id: 'comp', name: 'Companions', pic: 'hud-companion', line: 'Companions and spirit rooms grow with their own material from their own dungeon.', cards: [
      { name: 'Companions', pic: 'hud-companion', u: 'companion', go: "go('cityCompanion')", text: 'Elf, Mount, Cloak, Back, Footprint and Tail. Level them with their material, tier them up, wear looks and equip their gear.' },
      { name: 'Material Dungeons', pic: 'forge-matElf', go: "go('cityGameplay')", text: 'One dungeon for each companion and spirit room, 2 free attempts a day. At 3 stars, Daily → Auto Sweep clears them all in one tap.' },
      { name: 'Wings room', pic: 'forge-wingPlume', u: 'wings', go: "go('wingRoom')", text: 'One wings level for all wings, feathers, skills and morphing.' },
      { name: 'Skyship Voyage', pic: 'skyship-ship', u: 'skyship', go: "skyshipOpen('guide')", text: 'Raise your cloud ship with Sky Timber and send its crew on voyages that run on the real clock. Every island charted adds lasting stats.' },
      { name: 'Rainbow Bridge', pic: 'forge-rbwShard', u: 'rainbow', go: "rainbowOpen('guide')", text: 'Seven crystal arches lead to a sky castle. Light them in order with a Light Trial and raise them with Rainbow Shards; one arch blooms each day.' },
      { name: 'Moonbloom Terrace', pic: 'forge-mbPrism', u: 'moonbloom', go: "moonbloomOpen('guide')", text: 'Plant Star Seeds on a moonlit terrace; they bloom on the real clock. Every flower fills the Moon Vase with lasting stats and stars.' },
      { name: 'Celestial Atlas', pic: 'forge-caLens', u: 'atlas', go: "atlasOpen('guide')", text: 'Light the stars of six constellations along their lines; a whole constellation wakes its spirit. A nightly comet star is free.' },
      { name: 'Starlit Loom', pic: 'sl-th-g5', u: 'loom', go: "loomOpen('guide')", text: "Threads of light on nine cells: one colour in a row, column or diagonal lights a line. Spin three into a better one; Weaver's Spire gives them." },
      { name: 'Zephyr Choir', pic: 'zephyr-fox', u: 'zephyr', go: "zephyrOpen('guide')", text: 'Five wind spirits. Feed them Breeze Essence from Gale Ridge; harmony (the lowest spirit) gives ATK, HP and DEF Bonus. Storm weekends pay double.' },
      { name: 'Spirit Gear', pic: 'hud-skin', go: "go('citySkin')", text: 'Soulforge, Hallowed Weapon, Radiance, Aegis, Spirit Dragon and more. They open one by one on the Level road.' },
      { name: 'Fashion', pic: 'hud-fashion', go: "go('fashion')", text: 'Gowns, hair, bows, wings and mounts. Every look you own adds stats; copies raise its tier.' }
    ] },
    { id: 'rites', name: 'Star Rites', pic: 'hud-gacha', line: 'The gacha: the most beautiful wings, auras and looks come only from here.', cards: [
      { name: 'Star Rites', pic: 'hud-gacha', go: "riteView='altar';go('rites')", text: 'Four rites take turns, 3.5 days each, every one with its own prizes. One free pull a day. The grand prize is certain at pull 900; Wing Atelier sells one pair of showpiece wings a week.' },
      { name: 'Tickets', pic: 'ui-prism', go: "riteView='shop';go('rites')", text: 'Tickets come from Wayfarer Quests, the Boss Roulette and Starlit Vouchers. The Secret Shop sells ticket packs for prisms.' },
      { name: 'Wishwell', pic: 'hud-snow', go: "go('wishwell')", text: 'Pulls in the running rite fill goals that pay tickets for the NEXT rite. Wish Coins buy wares in the Wish Market.' },
      { name: 'Rite Seals', pic: 'hud-treasure', go: "riteView='altar';go('rites')", text: 'Every pull gives a Seal. Seals buy a copy of any prize of the running rite.' },
      { name: 'Elite Sale', pic: 'left-elite', go: "go('eliteSale')", text: 'Supreme Sets: six pieces; the full set gives a big power boost and a glow around your hero.' }
    ] },
    { id: 'daily', name: 'Daily', pic: 'tool-rewards', line: 'Most rewards renew at 00:00 UTC. A full day pays best, but nothing is lost when you play less.', cards: [
      { name: 'Twin Mirage', pic: 'forge-mirShard', u: 'mirage', go: "mirageOpen('run','guide')", text: 'A daily team dungeon for two with any partner. Pick the same keepsake after the fight for double rewards; Mirage Shards raise Heart Sync.' },
      { name: 'Friendship', pic: 'drawer-pact', u: 'pact', go: "pactOpen('pact','guide')", text: 'A friendship with an adventurer or one of your own heroes, any two. Rites give matching outfits; four friendship stages and Love Lock stages add a small bonus.' },
      { name: 'Daily Must-Do', pic: 'mustdo-bag-1', go: "go('mustdo')", text: "Today's list: each activity gives Activity points, with chests at 60 … 300. Missed days can be retrieved." },
      { name: 'Wayfarer Quests', pic: 'hud-bounty', go: "go('cityTrail')", text: 'Silver, Gold and Diamond tasks pay Wayfarer EXP, rite tickets and coins for the Wayfarer Shop.' },
      { name: 'Daily Blessings', pic: 'hud-benefits', go: "go('blessings')", text: 'Sign in every day of the month, with chests at 2, 7, 14, 21 and 28 days. Level Gift pays for every level step.' },
      { name: 'Boss Roulette', pic: 'wheel-emerald', go: 'openBossWheel()', text: 'Every guardian beaten today counts. Milestones give spins; the wheel holds prisms, vouchers and tickets.' },
      { name: 'Ranking Rush', pic: 'hud-rush', u: 'rankRush', go: "go('rankRush')", text: "A daily upgrade race with a new theme each weekday. Spend that day's material to climb." },
      { name: 'Sky Garden', pic: 'garden-icon', u: 'garden', go: "go('garden')", text: 'Grow crops, keep animals, cook dishes that raise your stats for a few hours.' },
      { name: 'Mini Games', pic: 'comp-minigames-icon', go: "go('games')", text: 'Two rewarded runs of each game a day. One featured game every 3 days has its own ranking.' },
      { name: 'Fishing', pic: 'cover-fishing', u: 'fishing', go: "go('fishing')", text: 'Ten free casts a day; worms and feed in the tackle shop. Your best catches enter the Daily Cup.' },
      { name: 'Gathering', pic: 'gather-icon', go: "go('gathering')", text: '20:00–20:30 UTC: sit in the pool or at the ball and EXP flows in. After 5 minutes, open the chest.' }
    ] },
    { id: 'guild', name: 'Guild', pic: 'hud-clan', line: 'Guildmates make you stronger together.', cards: [
      { name: 'Guild', pic: 'hud-clan', u: 'guild', go: "go('cityGuild')", text: 'Join a guild or found one. Sign in and donate every day for contribution and the guild fund.' },
      { name: 'Academy', pic: 'drawer-clan', u: 'guild', go: "guildPage='Academy';go('cityGuild')", text: 'Contribution buys lasting stats for your hero.' },
      { name: 'Guild Beast', pic: 'hud-siege', u: 'guild', go: "guildPage='Beast';go('cityGuild')", text: "Three attacks a day on the guild's beast. The reward follows your damage rank." },
      { name: 'Guild Quests', pic: 'gquest-board', wide: 1, u: 'guild', go: "go('guildQuests')", text: 'Daily guild tasks, activity chests and a weekly commission for the whole guild.' },
      { name: 'Guild War', pic: 'gwar-keep', u: 'guild', go: "guildPage='War';go('cityGuild')", text: 'A war of four guilds a week for nine strongholds. Five attacks a day.' },
      { name: 'Ally Help', pic: 'hud-ally1', go: "go('allyHelp')", text: 'Help friends and guildmates in their dungeons. Thank-you notes bring Help Badges for the Helper\'s Exchange.' }
    ] }
  ],
  section(id) { return this.sections.find(x => x.id === id) || this.sections[0]; },
  // the Level road entry a card waits for, or null when it is open
  lock(s, c) {
    if (!c.u || typeof Unlocks === 'undefined') return null;
    const u = Unlocks.get(c.u);
    return u && !Unlocks.open(s, u) ? u : null;
  },
  locked(s, id) { return this.section(id).cards.filter(c => this.lock(s, c)).length; }
};

// GUIDE_UI
let guideTab = 'battle', guideRet = '';
function showGuide() {
  const sec = Guide.section(guideTab);
  const tabs = Guide.sections.map(x => `<button class="gd2-tab${x.id === sec.id ? ' on' : ''}" onclick="guideGo('${x.id}')">${denPlain}<img src="${artPath(x.pic)}" alt=""><span>${x.name}</span></button>`).join('');
  const cards = sec.cards.map((c, i) => {
    const u = Guide.lock(S, c);
    return `<div class="gd2-card${u ? ' lock' : ''}"><span class="gd2-pic${c.wide ? ' wide' : ''}"><img src="${artPath(c.pic)}" alt=""></span><div class="gd2-txt"><b>${c.name}${u ? `<em>🔒 ${Unlocks.chip(u)}</em>` : ''}</b><p>${c.text}</p></div>${u ? `<button class="gd2-go off" disabled aria-label="Opens at ${Unlocks.need(u)}">${denPlain}Locked</button>` : `<button class="gd2-go" onclick="guideRet='';${c.go.replace(/"/g, '&quot;')};guideMark()">${denPlain}Go</button>`}</div>`;
  }).join('');
  $('#main').innerHTML = `<section class="gd2-room">
    <div class="gd2-top"><button class="gd2-back" data-back aria-label="Back" onclick="go('home')">‹</button><h2>Guide</h2><button class="gd2-road" onclick="unlockRoad()">${denPlain}Level road</button></div>
    <div class="gd2-tabs">${tabs}</div>
    <div class="gd2-head"><img src="${artPath(sec.pic)}" alt=""><div><b>${sec.name}</b><p>${sec.line}</p></div></div>
    <div class="gd2-list">${cards}</div>
  </section>`;
  const list = $('.gd2-list'); if (list) list.scrollTop = 0;
}
function guideGo(id) { guideTab = id; showGuide(); }
function guideMark() { if (screen !== 'guide') guideRet = screen; }
// Back in a room opened from the Guide returns to it (once); leaving that room any other way forgets it.
function guideLeave(id) { if (id !== guideRet && id !== 'guide') guideRet = ''; }
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') document.addEventListener('click', e => {
  if (!guideRet || screen !== guideRet || !e.target?.closest?.('[data-back]')) return;
  e.preventDefault(); e.stopImmediatePropagation(); guideRet = ''; go('guide');
}, true);
