'use strict';
// Guide (2026-12-14, user: "like a guide"): a handbook that can be opened at any time from the home drawer. Seven sections
// (Battle, Gear, Pets, Companions, Star Rites, Daily, Guild); every card = a picture, the system's name, two or three lines on
// what it gives and where its materials come from, and Go. A system the Level road has not opened yet keeps its full colour,
// with a padlock chip and "Opens at Lv. N" instead of Go. Back in a room opened from here returns to the Guide (once).
const Guide = {
  sections: [
    { id: 'battle', name: 'Battle', pic: 'skill-normal', line: 'Fight bosses for gear and EXP.', cards: [
      { name: 'Guardian Hunt', pic: 'guardian-t9', go: "go('dungeons')", text: 'Bosses that drop gear. Energy refills at 00:00.' },
      { name: 'Auto battle', pic: 'tool-auto', go: "go('dungeons')", text: 'Tap Auto: your hero fights by herself.' },
      { name: 'EXP Forest', pic: 'hud-quest', go: "go('expLobby')", text: 'The fastest EXP. Two entries a day.' },
      { name: 'Challenge', pic: 'hud-challenge', go: "go('cityExplore')", text: 'Clear stages; gold and EXP pile up offline.' },
      { name: 'Resource Realms', pic: 'realm-hub', wide: 1, u: 'realms', go: "go('realms')", text: 'Eight realms, one resource each.' },
      { name: 'Gear halls', pic: 'realm-solo', wide: 1, u: 'hall-solo', go: "rlPick('solo');realmFrom='dungeons';go('realms')", text: 'Bosses that drop gear of your tier.' },
      { name: 'Sky Flight', pic: 'skf-card', wide: 1, u: 'skyflight', go: "skyFlightOpen('guide')", text: 'Fly from island to island and pick things up.' },
      { name: 'Treasure Gallop', pic: 'chh-meadow', wide: 1, u: 'gallop', go: "gallopOpen('guide')", text: 'Chests against the clock, then a boss.' },
      { name: 'Sky Arena', pic: 'hud-rank', go: "go('cityGameplay');playSection=3;cityGameplay()", text: 'Duel other adventurers; rewards at 22:00.' },
      { name: 'Sky Rally', pic: 'rally-boss', u: 'rally', go: "go('skyRally')", text: 'A shared boss three times a day.' },
      { name: 'Cloud War', pic: 'cloud-def-boss', u: 'cloud', go: "go('cloudWar')", text: 'Take sky cities with your faction.' },
      { name: 'Rank Advance', pic: 'forge-advSigil', go: "advanceOpen('home')", text: 'Each rank raises every stat.' }
    ] },
    { id: 'gear', name: 'Gear', pic: 'hud-gear', line: 'Ten pieces of gear carry most of your power.', cards: [
      { name: 'Bag', pic: 'hud-bag', go: "go('cityBag')", text: 'Items and chests; Sort opens them all.' },
      { name: 'Gear Crafting', pic: 'hud-forge', go: "go('cityCraft')", text: 'Spare pieces make a better one.' },
      { name: 'Enhance and Forge', pic: 'hud-reinforce', go: "go('cityForge')", text: 'Raise your slots; the new piece keeps them.' },
      { name: 'Gems', pic: 'gem-Ra', go: 'gemsOpen()', text: 'Three gems make one of the next level.' },
      { name: 'Tier-up', pic: 'forge-ascendShard', go: "go('cityBag')", text: 'Move a good piece to the next tier.' },
      { name: 'Devour', pic: 'comp-bag-maw', go: "go('cityDevour')", text: 'Feed spare gear to the Maw for stats.' },
      { name: 'Gear Hunt', pic: 'left-hunt', u: 'huntHall', go: "go('huntHall')", text: 'Keys draw rare equipment.' },
      { name: 'Elder Glyphs', pic: 'forge-glEssWyrm', u: 'glyphs', go: "glyphsOpen('home')", text: 'Four of one kind light a set skill.' },
      { name: 'Upgrade Hall', pic: 'tool-upgrade', go: "go('powerHall')", text: 'Every upgrade in one room.' }
    ] },
    { id: 'pets', name: 'Pets', pic: 'hud-pet', line: 'Three pets fight beside you and lend you their attack.', cards: [
      { name: 'Pets room', pic: 'hud-pet', go: "go('cityPet')", text: 'Feed, star up and deploy three pets.' },
      { name: 'Summon', pic: 'hud-summon', go: "go('citySummon')", text: 'Draw new pets and their shards.' },
      { name: 'Pet Gear and Talents', pic: 'forge-badgeOre', go: "go('cityPet')", text: 'Gear and talents belong to the pet slot.' },
      { name: 'Pet Evolution', pic: 'forge-spiritEmber', go: "petOpen('Evolve')", text: 'Three evolutions: stronger pet, bigger bolts.' },
      { name: 'Pawlight', pic: 'petaura-dew', u: 'aura', go: "go('auraRoom')", text: 'A glowing circle under your pets.' }
    ] },
    { id: 'comp', name: 'Companions', pic: 'hud-companion', line: 'Each room grows with its own dungeon material.', cards: [
      { name: 'Companions', pic: 'hud-companion', u: 'companion', go: "go('cityCompanion')", text: 'Elf, mount, cloak, back, footprint, tail.' },
      { name: 'Material Dungeons', pic: 'forge-matElf', go: "go('cityGameplay')", text: 'Each pays one room material. Two runs a day.' },
      { name: 'Wings room', pic: 'forge-wingPlume', u: 'wings', go: "go('wingRoom')", text: 'One level for all wings, plus looks.' },
      { name: 'Skyship Voyage', pic: 'skyship-ship', u: 'skyship', go: "skyshipOpen('guide')", text: 'Build a ship, send crews to islands.' },
      { name: 'Rainbow Bridge', pic: 'forge-rbwShard', u: 'rainbow', go: "rainbowOpen('guide')", text: 'Light seven arches one by one.' },
      { name: 'Moonbloom Terrace', pic: 'forge-mbPrism', u: 'moonbloom', go: "moonbloomOpen('guide')", text: 'Grow star flowers for the Moon Vase.' },
      { name: 'Celestial Atlas', pic: 'forge-caLens', u: 'atlas', go: "atlasOpen('guide')", text: 'Light stars, wake constellation spirits.' },
      { name: 'Starlit Loom', pic: 'sl-th-g5', u: 'loom', go: "loomOpen('guide')", text: 'One colour in a line lights it up.' },
      { name: 'Zephyr Choir', pic: 'zephyr-fox', u: 'zephyr', go: "zephyrOpen('guide')", text: 'Raise five wind spirits evenly.' },
      { name: 'Spirit Gear', pic: 'hud-skin', go: "go('citySkin')", text: 'Seven rooms that grow with their materials.' },
      { name: 'Fashion', pic: 'hud-fashion', go: "go('fashion')", text: 'Gowns, hair, bows and wings.' }
    ] },
    { id: 'rites', name: 'Star Rites', pic: 'hud-gacha', line: 'The grandest wings and looks come only from here.', cards: [
      { name: 'Star Rites', pic: 'hud-gacha', go: "riteView='altar';go('rites')", text: 'The gacha: the grandest wings and looks.' },
      { name: 'Tickets', pic: 'ui-prism', go: "storeOpen('secret')", text: 'Each rite has its own tickets; they never expire.' },
      { name: 'Wishwell', pic: 'hud-snow', go: "go('wishwell')", text: 'Pulls pay tickets for the next rite.' },
      { name: 'Rite Seals', pic: 'hud-treasure', go: "riteView='altar';go('rites')", text: 'Every pull gives a seal; seals buy prizes.' },
      { name: 'Crown Boutique', pic: 'left-elite', go: "go('eliteSale')", text: 'Crown Sets, piece by piece.' }
    ] },
    { id: 'daily', name: 'Daily', pic: 'tool-rewards', line: 'Most rewards renew at 00:00 UTC.', cards: [
      { name: 'Twin Mirage', pic: 'forge-mirShard', u: 'mirage', go: "mirageOpen('run','guide')", text: 'A daily boss with a partner.' },
      { name: 'Home', pic: 'drawer-yard', u: 'yard', go: "yardOpen('guide')", text: 'Your house and four neighbours: build, visit, furnish.' },
      { name: 'Sewing', pic: 'garden-loom', u: 'garden', go: "sewingOpen('guide')", text: 'Sew your own gowns from found patterns.' },
      { name: 'Museum', pic: 'mz-isle', u: 'yard', go: "museumOpen('guide')", text: 'Your fish, cards and relics on show, at Home.' },
      { name: 'Walk and dyes', pic: 'garden-moonbell', u: 'yard', go: "dyesOpen('guide')", text: 'Gather plants, make dyes, colour your gowns.' },
      { name: 'Friendship', pic: 'drawer-pact', u: 'pact', go: "pactOpen('pact','guide')", text: 'Become friends: outfits and a bonus.' },
      { name: 'Day Plan', pic: 'mustdo-bag-1', go: "go('mustdo')", text: 'Today\'s list; Activity opens chests.' },
      { name: 'Wayfarer Quests', pic: 'hud-bounty', go: "go('cityTrail')", text: 'Daily quests in three tiers.' },
      { name: 'Daily Blessings', pic: 'hud-benefits', go: "go('blessings')", text: 'Sign in every day for gifts.' },
      { name: 'Boss Roulette', pic: 'wheel-emerald', go: 'openBossWheel()', text: 'Bosses beaten today give spins.' },
      { name: 'Sky Cup', pic: 'hud-rush', u: 'rankRush', go: "go('rankRush')", text: 'A daily upgrade race, new theme each day.' },
      { name: 'Sky Garden', pic: 'garden-icon', u: 'garden', go: "go('garden')", text: 'Plant, farm, craft and cook.' },
      { name: 'Mini Games', pic: 'comp-minigames-icon', go: "go('games')", text: 'Two rewarded runs a day each.' },
      { name: 'Sky Quiz', pic: 'blessings-banner', go: "quizOpen()", text: 'Five new questions every day.' },
      { name: 'Fishing', pic: 'cover-fishing', u: 'fishing', go: "go('fishing')", text: 'Ten casts a day. Your fish swim, grow and turn golden.' },
      { name: 'Gathering', pic: 'gather-icon', go: "go('gathering')", text: 'Sit with friends at 20:00 for EXP.' }
    ] },
    { id: 'guild', name: 'Guild', pic: 'hud-clan', line: 'Guildmates make you stronger together.', cards: [
      { name: 'Guild', pic: 'hud-clan', u: 'guild', go: "go('cityGuild')", text: 'Join a guild and build its castle.' },
      { name: 'Journey', pic: 'cvn-wagon', u: 'guild', go: "guildPage='Journey';go('cityGuild')", text: 'One halt a day, one small story.' },
      { name: 'Academy', pic: 'drawer-clan', u: 'guild', go: "guildPage='Academy';go('cityGuild')", text: 'Contribution buys lasting stats.' },
      { name: 'Guild Beast', pic: 'hud-siege', u: 'guild', go: "guildPage='Beast';go('cityGuild')", text: 'Three attacks a day, one reward for all.' },
      { name: 'Guild Quests', pic: 'gquest-board', wide: 1, u: 'guild', go: "go('guildQuests')", text: 'Daily quests and Activity chests.' },
      { name: 'Guild War', pic: 'gwar-keep', u: 'guild', go: "guildPage='War';go('cityGuild')", text: 'Take strongholds for a week.' },
      { name: 'Ally Help', pic: 'hud-ally1', go: "go('allyHelp')", text: 'Help friends, teach a pupil of your own.' },
      { name: 'Guild Feast', pic: 'garden-d-feast', u: 'guild', go: "guildGo('Info');guildFeastPop()", text: 'Bring a dish; the whole guild grows stronger.' }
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
    return `<div class="gd2-card${u ? ' lock' : ''}"><span class="gd2-pic${c.wide ? ' wide' : ''}"><img src="${artPath(c.pic)}" alt=""></span><div class="gd2-txt"><b>${c.name}${u ? `<em>${wico('lock')} ${Unlocks.chip(u)}</em>` : ''}</b><p>${c.text}</p></div>${u ? `<button class="gd2-go off" disabled aria-label="Opens at ${Unlocks.need(u)}">${denPlain}Locked</button>` : `<button class="gd2-go" onclick="guideRet='';${c.go.replace(/"/g, '&quot;')};guideMark()">${denPlain}Go</button>`}</div>`;
  }).join('');
  $('#main').innerHTML = `<section class="gd2-room">
    <div class="gd2-top"><button class="gd2-back" data-back aria-label="Back" onclick="go('home')">‹</button><h2>Guide</h2><button class="gd2-road" onclick="unlockRoad()">${denPlain}Level road</button></div>
    <div class="gd2-body"><div class="gd2-tabs">${tabs}</div>
    <div class="gd2-list">${cards}</div></div>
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
