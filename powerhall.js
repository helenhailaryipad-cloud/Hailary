'use strict';
// Upgrade Hall (2026-12-11, plan step 3 "menu without clutter"): every system that raises her power in ONE full-screen room with
// tabs instead of a long pop-over list and scattered drawer items. Tabs: Ready (only what can be done now), Gear, Pets, Looks,
// Spirits (the level rooms), Growth. A card opens the system's own room; its Back comes back here (`hallOn`, redirect in go()).
// Locked systems get the Level road padlock chip from `unlockChips` (the card's onclick is the system's own opener).
// POWERHALL_UI
let hallTab = 'ready', hallOn = false;
const HALL_TABS = [['ready', 'Ready'], ['gear', 'Gear'], ['pets', 'Pets'], ['looks', 'Looks'], ['spirit', 'Spirits'], ['growth', 'Growth']];
// screens reached from the hall: going home from one of them comes back to the hall instead
const HALL_SCREENS = ['cityForge', 'cityCraft', 'cityDevour', 'cityPet', 'cityCompanion', 'citySkill', 'fashion', 'titles', 'cityGuild', 'wingRoom', 'soulRoom',
  'holyRoom', 'aegisRoom', 'auraRoom', 'radRoom', 'dragonRoom', 'starRoom', 'moonRoom', 'shipRoom', 'bridgeRoom', 'atlasRoom', 'zephyrRoom', 'vineRoom', 'loomRoom', 'starmask', 'mind', 'glyphs', 'advance', 'relics', 'grace', 'titans'];
function hallLv(v, pre = 'Lv. ') { return v ? pre + v : ''; }
function hallTry(f) { try { return f(); } catch { return ''; } }
// A pet of the team that can take `n` more levels right now
function hallPetFeed(n) {
  const W = WonderGear;
  return W.petTeam(S).slice(0, 3).some(id => { if (!id) return false; const c = W.petFeedCost(S, id); return W.petLevel(S, id) < W.petCapOf(S, id) && S.gold >= c.gold * n && W.bagCount(S, 'petTreat') >= c.treats * n; });
}
let hallSeenAt = 0;
function hallEntries() {
  const W = WonderGear, d = (n, f) => f, pets = () => hallTry(() => W.petTeam(S).filter(Boolean).length);
  const list = [
    ['gear', 'Enhance Equipment', "forgeGo('Forge','Enhance')", 'hud-forge', () => cityDue('upgrade'), () => ''],
    ['gear', 'Gear Crafting', "go('cityCraft')", 'hud-gear', () => craftDotAny(3), () => ''],
    ['gear', 'Gems', 'gemsOpen()', 'gem-Rb', d('Gems', () => Gems.anyBetter(S)), () => ''],
    ['gear', 'Set Forge', "forgeGo('Set','Aurora Set')", 'forge-setAurora', d('Forge', () => W.slots.some(x => !Forge.setWhy(S, x.id, Forge.level(S, x.id) < 4 ? Forge.level(S, x.id) : 3))), () => ''],
    ['gear', 'Awaken', "forgeGo('Awaken','Awaken')", 'forge-awakenCore', d('Forge', () => W.slots.some(x => !Forge.awakenWhy(S, x.id))), () => ''],
    ['gear', 'Gear Evolution', "forgeGo('Awaken','Gear Evolution')", 'forge-evoOre', d('Forge', () => W.slots.some(x => !Forge.evoWhy(S, x.id))), () => ''],
    ['gear', 'Enchant', "forgeGo('Awaken','Enchant')", 'forge-enchantScroll', () => W.slots.some(x => !Forge.lines(S, x.id).length && !Forge.enchantWhy(S, x.id)), () => ''],
    ['gear', 'Deify', "forgeGo('Awaken','Deify')", 'forge-divineSpark', d('Forge', () => W.slots.some(x => !Forge.deifyWhy(S, x.id))), () => ''],
    ['gear', 'Tier-up', 'tierUpGo()', 'forge-ascendShard', () => W.tierUpList(S).some(e => W.equipped(W.state(S), e.uid) && !W.tierUpWhy(S, e.uid)), () => ''],
    ['gear', 'Devour', "go('cityDevour')", 'comp-bag-maw', () => W.devourable(S).length > 0, () => ''],
    ['pets', 'Pet Feeding', "petMode='Feeding';go('cityPet')", 'forge-petTreat', () => hallPetFeed(1), () => pets() ? pets() + ' / 3 out' : ''],
    ['pets', 'Pet Gear', "petMode='Gear';go('cityPet')", 'forge-badgeOre', () => W.petTeam(S).slice(0, 3).some((id, k) => id && W.petGearLevels(S, k).some(n => { const c = W.petGearCost(n); return c && S.gold >= c.gold && (S.materials?.shard || W.state(S).materials?.shard || 0) >= c.shard; })), () => ''],
    ['pets', 'Pet Evolution', "petOpen('Evolve',PetEvo.first(S))", 'forge-spiritEmber', d('PetEvo', () => PetEvo.due(S)), () => ''],
    ['pets', 'Pet Aura', "auraRoomOpen('up','home')", 'petaura-dew', d('AuraRoom', () => AuraRoom.due(S)), () => hallLv(S.paura?.lv)],
    ['looks', 'Companions', "companionKeyNext=CompUp.keys.find(k=>CompUp.due(S,k))||'';go('cityCompanion')", 'hud-companion', d('CompUp', () => CompUp.due(S)), () => ''],
    ['looks', 'Wings', "wingRoomOpen('up','home')", 'fashion-wing-37', d('WingRoom', () => WingRoom.due(S)), () => hallLv(S.wingroom?.lv)],
    ['looks', 'Wing Ascension', 'wingUpOpen()', 'forge-wingQuill', d('WingUp', () => WingUp.due(S)), () => ''],
    ['looks', 'Titles', "openTitles('home')", 'hud-treasure', () => hallTry(() => titleDue()), () => ''],
    ['looks', 'Avatar Frame', "fashionOpen('Avatar')", 'hud-fashion', () => false, () => ''],
    ['looks', 'Chat Bubble', "fashionOpen('Bubble')", 'hud-wing-chat', () => false, () => ''],
    ['spirit', 'Soulforge', "soulRoomOpen('up','home')", 'soulforge-dawn', d('SoulRoom', () => SoulRoom.due(S)), () => hallLv(S.sforge?.lv)],
    ['spirit', 'Radiance', "radRoomOpen('up','home')", 'radiance-dawn', d('RadRoom', () => RadRoom.due(S)), () => hallLv(S.radiance?.lv)],
    ['spirit', 'Hallowed Weapon', "holyRoomOpen('up','home')", 'holyweapon-grove', d('HolyRoom', () => HolyRoom.due(S)), () => hallLv(S.holyw?.lv)],
    ['spirit', 'Aegis', "aegisRoomOpen('up','home')", 'aegis-oak', d('AegisRoom', () => AegisRoom.due(S)), () => hallLv(S.aegis?.lv)],
    ['spirit', 'Zephyr Choir', "zephyrOpen('home')", 'forge-zphEssence', d('Zephyr', () => Zephyr.due(S)), () => hallLv(Zephyr.harmony(S), 'Harmony ')],
    ['spirit', 'Starform', "starRoomOpen('home')", 'forge-frmStar', d('StarForm', () => StarForm.due(S)), () => hallLv(S.starform?.lv)],
    ['spirit', 'Skyship Voyage', "skyshipOpen('home')", 'skyship-ship', d('Skyship', () => Skyship.due(S)), () => S.skyship ? hallLv(Skyship.rank(S), 'Rank ') : ''],
    ['spirit', 'Moonbloom Terrace', "moonbloomOpen('home')", 'forge-mbPrism', d('Moonbloom', () => Moonbloom.due(S)), () => { const n = hallTry(() => Moonbloom.owned(S)); return n ? n + ' / 12' : ''; }],
    ['spirit', 'Rainbow Bridge', "rainbowOpen('home')", 'forge-rbwShard', d('Rainbow', () => Rainbow.due(S, rbwPower())), () => S.rainbow ? Rainbow.lit(S) + ' / 7 arches' : ''],
    ['spirit', 'Wonder Bloom', "vineRoomOpen('home')", 'forge-vnLight', d('Lumenvine', () => Lumenvine.due(S)), () => hallLv(S.lvine?.lv)],
    ['spirit', 'Celestial Atlas', "atlasOpen('home')", 'forge-caLens', d('Atlas', () => Atlas.due(S)), () => S.atlas ? Atlas.total(S) + ' stars' : ''],
    ['spirit', 'Starlit Loom', "loomOpen('home')", 'sl-th-g5', d('Loom', () => Loom.due(S)), () => S.loom ? Loom.lit(Loom.cells(S)).length + ' / 8 lines' : ''],
    ['spirit', 'Starmask', "starmaskOpen('home')", 'forge-mk14', d('Starmask', () => Starmask.due(S)), () => ''],
    ['spirit', 'Spirit Dragon', "dragonRoomOpen('up','home')", 'sdragon-mist', d('DragonRoom', () => DragonRoom.due(S)), () => hallLv(S.sdragon?.lv)],
    ...(hallTry(() => ASCENT.all()) || []).map(c => ['spirit', c.name, c.id + "RoomOpen('up','home')", 'ascent-' + c.id + '-' + c.basic.id, () => c.due(S), () => hallLv(S[c.save]?.lv)]),
    ['growth', 'Star Talents', "go('citySkill')", 'hud-combat', d('Talents', () => Talents.left(S) > 0), () => ''],
    ['growth', 'Rank Advance', "advanceOpen('home')", 'forge-advSigil', () => advDue(), () => hallLv(S.advance?.r, 'R')],
    ['growth', 'Mind', "mindOpen('home')", 'forge-mindChest', d('Mind', () => Mind.due(S)), () => ''],
    ['growth', 'Elder Glyphs', "glyphsOpen('hall')", 'forge-glEssWyrm', d('Glyphs', () => Glyphs.due(S)), () => ''],
    ['growth', 'Ancient Titans', "titanOpen('shrine','home')", 'titan-lion', d('Titans', () => Titans.due(S, WonderProgress.level(S.xp))), () => ''],
    ['growth', 'Relics', "relicsOpen('home')", 'relic-embercrown', d('Relics', () => Relics.due(S)), () => { const n = Object.keys(S.relics?.own || {}).length; return n ? n + ' / 12' : ''; }],
    ['growth', 'Starlight Grace', "graceOpen('home')", 'grace-seal', d('Grace', () => Grace.due(S)), () => ''],
    ['growth', 'Guild Academy', "guildPage='Academy';go('cityGuild')", 'hud-clan', () => { const g = W.guildState(S); return !!g && W.guildAcademy.some(a => (g.academy[a.key] || 0) < W.guildAcademyCap(g.lv) && g.contrib >= W.guildAcademyCost(g.academy[a.key] || 0)); }, () => '']
  ];
  return list.map(([tab, name, act, pic, due, sub]) => ({ tab, name, act, pic, due: !!hallTry(due), sub: hallTry(sub) }));
}
function hallLocked(e) {
  if (typeof Unlocks === 'undefined' || globalThis.WOW_NO_GATE) return false;
  return Unlocks.list.some(u => !Unlocks.open(S, u) && ((UNLOCK_CALLS[u.id] || []).some(f => e.act.includes(f + '(')) || (u.screens || []).some(sc => e.act.includes(`'${sc}'`))));
}
function hallCard(e) {
  return `<button class="ph-card${e.due ? ' due' : ''}" onclick="${e.act.replace(/"/g, '&quot;')}">${denPlain}<span class="ph-pic"><img src="${artPath(e.pic)}" alt=""></span><b>${e.name}</b>${e.sub ? `<small>${e.sub}</small>` : ''}${e.due ? '<i class="ph-dot"></i>' : ''}</button>`;
}
function showPowerHall() {
  hallOn = true; hallSeenAt = Date.now();
  const all = hallEntries(), open = all.filter(e => !hallLocked(e)), ready = open.filter(e => e.due);
  if (hallTab === 'ready' && !ready.length) hallTab = 'gear';
  const rows = hallTab === 'ready' ? ready : all.filter(e => e.tab === hallTab).sort((a, b) => hallLocked(a) - hallLocked(b));
  const dot = t => t === 'ready' ? ready.length : open.some(e => e.tab === t && e.due);
  $('#main').innerHTML = `<section class="ph-room">
    <div class="ph-top"><button class="ph-back" data-back aria-label="Back" onclick="go('home')">‹</button><h2>Upgrades</h2><span class="ph-cp">⚔ ${fmtPower()}</span></div>
    <div class="ph-grid">${rows.map(hallCard).join('') || '<p class="ph-none">Nothing to do here right now.</p>'}</div>
    <div class="ph-tabs">${HALL_TABS.filter(([t]) => t !== 'ready' || ready.length).map(([t, n]) => `<button class="${t === hallTab ? 'on' : ''}" onclick="hallTab='${t}';showPowerHall()">${denPlain}${n}${t === 'ready' ? ` <em>${ready.length}</em>` : dot(t) ? '<i class="ph-dot"></i>' : ''}</button>`).join('')}</div>
  </section>`;
  if (typeof unlockChips === 'function') requestAnimationFrame(unlockChips);
}
function fmtPower() { return hallTry(() => Math.round(WonderGear.stats(S).power).toLocaleString('en-US')); }
// going home from a room opened here returns to the hall; leaving to anything else forgets the hall
function hallBack() { return hallOn && screen !== 'powerHall' && HALL_SCREENS.concat(typeof ASCENT !== 'undefined' ? Object.keys(ASCENT.screens) : []).includes(screen); }
function hallLeave(id) { if (id === 'powerHall') return; if (id === 'home') { if (screen === 'powerHall') hallOn = false; return; } const keep = HALL_SCREENS.concat(typeof ASCENT !== 'undefined' ? Object.keys(ASCENT.screens) : []).includes(id); if (!keep) hallOn = false; }
function hallDue() { return hallTry(() => hallEntries().some(e => e.due && !hallLocked(e))); }
