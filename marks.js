// Marks (2026-12-25, user: "the game runs on auto, nobody remembers what was received and what is needed: whenever something can be upgraded
// or taken, always mark it"). One sign for everything (user, same day: "one sign of attention;
// came in, nothing marked, fine; marked = something can be done, even with two materials"; no exclamation mark): a winged ruby from
// our logo with a white sparkle. The rules still say which kind it is (get = take / open, up = upgrade).
// The mark stands on the whole way: home dock or icon -> room -> tab -> the thing itself. `marksPass` runs after every redraw and looks at each
// button's onclick, so any button anywhere that leads to something ready carries the mark. New system: add a row to `Marks.rules`.
const Marks = {
  errors: {},
  // [kind, what the onclick contains (string, or RegExp with one group passed to due), due()]
  rules: [
    // --- home dock and drawer ---
    ['get', "cityAction('topup'", () => Topup.festDue(S)],
    ['get', "'cityBag'", () => Marks.anyOpen() || Marks.better() || Marks.materials().some(id => Marks.itemUp(id))],
    ['up', "'cityPet'", () => Marks.pets()],
    ['up', "'cityCompanion'", () => CompUp.due(S)],
    ['up', "'citySkin'", () => SKIN_ROOMS.some(q => Marks.isOpen(q.unl) && (q.R().due(S) || Marks.sweep(q.k)))],
    ['up', "'cityForge'", () => Marks.forge()],
    ['get', /'(character|profile)'/, () => titleDue() || Marks.fashion()],
    ['up', "'fashion'", () => Marks.fashion()],
    ['up', "'citySynth'", () => Marks.synth()],
    ['up', "'citySkill'", () => Talents.left(S) > 0],
    ['up', "'petGallery'", () => Marks.owned().some(id => Marks.star(id)) || PetEvo.due(S)],
    ['up', "'petAssist'", () => Marks.assist()],
    // --- the button at the end of a "get" way ---
    ['get', /summonDo\('(\w+',\d+)\)/, a => { const [k, n] = a.split("',"), W = WonderGear; return (k === 'basic' ? W.bagCount(S, 'wish') : W.summonState(S).orbs || 0) >= +n; }],
    ['get', 'spinBossWheel(', () => { const a = WonderAdventure.wheelToday(S); return a.pending > 0 && WonderAdventure.spinPool(S).length > 0; }],
    ['get', "go('garden')", () => Marks.beds().length > 0 || Marks.friendBeds() > 0],
    ['get', 'gflAll()', () => { const v = Garden.state(S), n = Date.now(); return v.plots.some(p => Garden.ripe(p, n)) || v.farm.some(f => f.at ? n >= f.at : v.feed[Garden.animal(f.k).eat] > 0) || Object.values(v.shops).some(q => q.jobs.some(j => n >= j.at)); }],
    ['get', 'gflOrders()', () => Garden.board(S, Date.now()).some(o => Garden.canDeliver(S, o))],
    ['get', 'gardenFriends()', () => Marks.friendBeds() > 0],
    ['get', /^gardenTab='(beds)'/, () => Marks.beds().length > 0 || Marks.friendBeds() > 0],
    ['get', /^gardenFriendWater\(/, () => Marks.friendBeds() > 0],
    ['get', /^gardenTap\((\d)\)/, i => Garden.ripe(Garden.state(S).plots[i], Date.now())],
    ['get', /^gardenSeeds\((\d)\)/, i => Marks.beds().includes(+i)],
    ['get', "cityAction('vow'", () => { if (!Vow.open()) return false; const v = S.vow; return !v || Vow.paradeOn() && v.venue < Vow.paradeCap || v.period !== Vow.period() || !v.partner || Vow.giftIds.some(k => v.gifts[k] > 0) && !Vow.closed(Date.now()) || Vow.goals.some((g, i) => Vow.score(v) >= g.at && !v.goal.includes(i)); }],
    ['get', /^(thRoll|thDigPop)\(/, () => Treasure.due(S)],
    ['get', /^huntDraw\((\d)\)/, i => WonderGear.bagCount(S, HuntHall.pools[huntTab].key) >= HuntHall.draws[i][1]],
    ['get', /huntTab='(gear|supreme)'/, k => WonderGear.bagCount(S, HuntHall.pools[k].key) > 0],
    ['get', 'ritePull(1,true)', () => Rites.freeReady(S)],
    // tickets of the running rite already in hand (2026-12-25): they can be used right now
    ['get', /^ritePull\((\d+)\)/, n => Marks.tickets(+n)],
    ['get', "go('rites')", () => Marks.tickets(1)],
    ['get', 'startIsleRound(', () => runsLeft('isle') > 0],
    ['get', /^titleGo\('([\w-]+)'\)/, id => Titles.status(S, id) === 'ready'],
    ['get', "'pact'", () => Pact.due(S) || pcGifts().length > 0 || pcDuoDue()],
    ['get', 'guildFeastPop(', () => GuildLife.feastDue(S)],
    ['get', 'guildFeastEat(', () => GuildLife.canEat(S)],
    ['get', 'guildDeedsPop(', () => GuildLife.deedDue(S)],
    ['get', /^ggGift\((\d)\)/, i => Gathering.giftReady(S, +i)],
    ['get', /seasonOpen\(|fairView='fair'/, () => Holiday.due(S)],
    ['get', /^fairGift\('(\w+',\d)\)/, x => { const [id, i] = x.split("',"); return Holiday.ready(S, id, +i); }],
    ['get', /go\('yard'\)|yardOpen\(/, () => Yard.due(S) || Museum.due(S)],
    ['get', /^ydDoor\((\d)\)/, k => Yard.doorDue(S, Yard.look(S), +k)],
    ['get', /ydVisit\((\d)\)/, k => !Yard.visited(Yard.look(S), +k)],
    ['get', /ydGive\((\d)\)/, k => Yard.canAsk(S, Yard.look(S), +k)],
    ['get', /ydHeart\((\d)\)/, k => Yard.heartReady(Yard.look(S), +k)],
    ['get', /^ydBring\('(\w+)'\)/, g => Yard.canBring(S, Yard.look(S), g) > 0],
    ['get', /^ylBring\('(\w+)'\)/, g => Yard.canBring(S, Yard.look(S), g) > 0],
    ['get', 'ylBuild()', () => { const v = Yard.look(S); return Yard.done(v) < Yard.builds.length && (Yard.full(v, v.p) || Object.keys(Yard.build(v.p).need).some(g => Yard.canBring(S, v, g) > 0)); }],
    ['get', 'ylBasket()', () => !!Yard.basket(Yard.look(S))],
    ['get', 'ydFinish(', () => true],
    ['get', /ydVisitHome\((\d)\)/, k => Yard.praiseDue(Yard.look(S), +k)],
    ['get', 'ydPraise(', () => !Yard.praised(Yard.look(S))],
    ['get', /museumOpen\(|mzGift(Pop)?\(/, () => Museum.due(S)],
    ['up', /sewingOpen\(|sewStart\(/, () => Sewing.due(S)],
    ['get', /'walk'|walkOpen\(/, () => Forage.left(S) > 0],
    ['get', /^(?:event\.stopPropagation\(\);)?wkNext\(/, () => Forage.left(S) > 0 && Forage.done(S.walk)],
    ['get', 'ydBasket(', () => !!Yard.basket(Yard.look(S))],
    ['get', /ydEnter\(|ydGreet\(/, () => Yard.guestDue(Yard.look(S))],
    ['get', /allyTab='mentor'|allyGo\('mentor'\)/, () => Mentor.due(S, level())],
    ['get', 'hunterPickPop(', () => HunterPick.ready(S) > 0],
    ['get', /quizOpen\(|go\('quiz'\)/, () => Quiz.due(S)],
    ['get', 'pcGiftCollect(', () => pcGifts().length > 0],
    ['get', "'album'", () => Album.due(S)],
    ['get', "'titles'", () => titleDue()],
    ['get', 'openTitles(', () => titleDue()],
    ['up', "'relics'", () => Relics.due(S)],
    ['up', "'powerHall'", () => hallEntries().some(e => !hallLocked(e) && (e.due || Marks.sweepOf(e.act)))],
    ['up', /hallTab='(\w+)'/, t => hallEntries().some(e => !hallLocked(e) && (e.tab === t || t === 'ready') && (e.due || t !== 'ready' && Marks.sweepOf(e.act)))],
    ['get', "'cityTrail'", () => Trail.ready(S) > 0],
    ['get', "'cityExplore'", () => { const d = Challenge.due(S); return d.idle || d.pass || d.obj || d.task || Marks.stage(); }],
    ['get', 'chExplore()', () => Marks.stage()],
    // --- attempts of the day: a fight, a run or an entry that still pays today ---
    ['get', /(?:^|[;{ ])go\('(dungeons)'\)/, () => Marks.wheel() || Marks.today('hunt') || Realms.halls().some(r => Realms.hallOpen(S, r.id) && Realms.left(S, r.id) > 0)],
    ['get', /^go\('(cityGameplay)'\)/, () => ['material', 'challenge', 'team', 'arena', 'contest'].some(k => Marks.today(k))],
    ['get', /^playSection=(\d);cityGameplay/, i => Marks.today(['material', 'challenge', 'team', 'arena', 'contest'][i])],
    ['get', /^matPick='([\w-]+)'/, id => id === 'realms' ? Marks.today('realms') : (MatDun.get(id)?.open[0] ?? 1e9) <= level() && (MatDun.left(S, id) > 0 || !!S.matdun?.gw?.[id] || MatDun.fresh(S, id, stats().power, level()))],
    ['get', /^matDiff=(\d)/, i => !MatDun.stars(S, matPick, +i) && MatDun.canFight(S, matPick, +i, stats().power, level())],
    ['get', /rlPick\('([\w-]+)'\)/, id => Realms.left(S, id) > 0],
    ['get', "cityAction('cloudWar'", () => Marks.today('cloud')],
    ['get', /^go\('(fishing)'\)/, () => Marks.casts() > 0 && fishWindow().open],
    ['get', "cityAction('isleArena'", () => runsLeft('isle') > 0],
    ['get', /^go\('(games)'\)/, () => Marks.today('arcade')],
    ['get', 'openBossWheel(', () => Marks.wheel()],
    // the last button of the way carries the dot too (user, 2026-12-25: "wherever something is to be done, even a little")
    ['get', "launchBattle('dungeon'", () => Marks.today('hunt')],
    ['get', /^realmGo\('(\w+)'\)/, id => Realms.can(S, id, Marks.power())],
    ['get', /^realmSweep\('(\w+)'\)/, id => Realms.left(S, id) > 0 && (Realms.raw(S).best[id] || 0) > 0],
    ['get', /^matFight\(/, () => MatDun.stars(S, matPick, matDiff) < 3 && MatDun.canFight(S, matPick, matDiff, stats().power, level())],
    ['get', /^matGiftPop\(/, () => true],
    ['get', /^matSweepOne\(/, () => MatDun.stars(S, matPick, matDiff) >= 3 && MatDun.left(S, matPick) > 0],
    ['get', 'startExpDungeon(', () => WonderProgress.entries(S).left > 0],
    ['get', 'mirAsk(', () => Mirage.left(S) > 0],
    ['get', /^skyFlightOpen\(/, () => Marks.isOpen('skyflight') && SkyFlight.due(S)],
    ['get', /^(?:gallopOpen|tglStart|tglBoss|tglLast)\(/, () => Marks.isOpen('gallop') && Gallop.due(S)],
    ['get', 'ladderGo(', () => Marks.today('arena')],
    ['get', 'contestEnter(', () => contestDue(true)],
    ['get', 'brawlEnter(', () => contestDue('Brawl')],
    ['get', /(?:go|cityAction)\('(siege)'/, () => { const x = Marks.siege(); return x.quest || x.point || !!x.at; }],
    ['get', /^siegeOpen\((\d)\)/, c => Marks.siege().at?.c === +c],
    ['get', /^siege(?:Lineup|Form)\((\d,\d)\)/, k => { const a = Marks.siege().at; return !!a && a.c + ',' + a.s === k; }],
    ['get', 'siegeGo(', () => !!Marks.siege().at],
    ['get', 'huntGo(', () => contestDue('Hunt')],
    ['get', /^duelGo\('(\w+)'\)/, t => screen === 'cityGameplay' ? !!Marks.duel() : Marks.duel() === t],
    ['get', 'duelMatch(', () => !!Marks.duel()],
    ['get', /^allyHelpGo\((\d+)\)/, k => AllyHelp.payK(S) === +k],
    ['get', /^cloudGo\(/, () => Marks.war()],
    ['get', 'cloudRankShow(', () => cloudTeamDue()],
    ['get', 'cloudHuntShow(', () => Marks.beasts()],
    ['get', 'rallyJoin(', () => SkyRally.due(S)],
    ['get', /^skinDunSweep\('(\w+)'\)/, k => Marks.sweep(k)],
    ['get', /^skinDunGo\('([\w-]+)'\)/, id => MatDun.left(S, id) > 0],
    ['get', /^(\w+Open)\(/, f => Marks.sweep(Marks.sweepRoom[f])],
    // --- friends: candies to give and to receive ---
    ['get', 'friendGiftAll(', () => Marks.flowers()],
    ['get', 'friendRequests()', () => socialDue().requests > 0],
    ['get', /^mailOpen\((\d+)\)/, id => WonderGear.socialState(S).mail.some(m => m.id === +id && !m.claimed)],
    ['get', "socialOpen('Friends')", () => Marks.flowers() || socialDue().requests > 0],
    // --- bag ---
    ['get', 'bagSortOpen(', () => Marks.openable() > 0],
    ['up', "'cityCraft'", () => craftDotAny(3)],
    ['up', "'cityDevour'", () => devourSafe().length > 0],
    ['get', "cityBagFilter='Common'", () => Marks.anyOpen()],
    ['up', "cityBagFilter='Materials'", () => Marks.materials().some(id => Marks.itemUp(id))],
    ['up', "cityBagFilter='Pet'", () => WonderGear.bagItems.some(i => i.pet && (Marks.canOpen(i.id) || Marks.itemUp(i.id)))],
    ['get', /bagOpen\('i:(\w+)'\)/, id => Marks.inBag() && Marks.canOpen(id)],
    ['up', /bagOpen\('i:(\w+)'\)/, id => Marks.inBag() && Marks.itemUp(id)],
    ['up', "gearBonusPop('gem')", () => Gems.anyBetter(S)],
    ['up', "gearBonusPop('enhance')", () => cityDue('upgrade')],
    // --- pets ---
    ['up', "petMode='Feeding'", () => Marks.team().some(id => Marks.feed(id))],
    ['up', "petMode='Gear'", () => Marks.petGear()],
    ['up', /talentGo\((\d)\)/, k => Marks.talent(+k)],
    ['up', /petTab\('Formation','(\w+)'\)/, id => Marks.feed(id)],
    ['up', /petTab\('Gallery','(\w+)'\)/, id => Marks.star(id)],
    ['up', /petTab\('Badge','(\w+)'\)/, id => Marks.badge(id)],
    ['up', "petTab('Formation')", () => Marks.team().some(id => Marks.feed(id)) || Marks.petGear() || [0, 1, 2].some(k => Marks.talent(k))],
    ['up', "petTab('Gallery')", () => Marks.owned().some(id => Marks.star(id)) || PetEvo.due(S)],
    ['up', "petTab('Badge')", () => Marks.owned().some(id => Marks.badge(id))],
    ['up', "petTab('Assist')", () => Marks.assist()],
    ['up', /homePetPick='(\w+)'/, id => Marks.feed(id) || Marks.star(id) || Marks.badge(id)],
    ['get', 'cuFast(', () => CompUp.spareBetter(S, companionKey)],
    ['up', /^glCard\((\d+)\)/, u => { const i = [0, 1, 2, 3].findIndex(i => Glyphs.worn(S, i)?.u === +u), p = i >= 0 && Glyphs.worn(S, i); return !!p && (!Glyphs.enhWhy(S, i) || !Glyphs.advWhy(S, p) || !Glyphs.tuWhy(S, p)); }],
    // --- forge ---
    ['up', /smithTab\('(\w+)'\)/, p => ({ Forge: () => cityDue('upgrade'), Gem: () => Gems.anyBetter(S) || Marks.gemSynth(), Set: () => Marks.slots(x => !Forge.setWhy(S, x, Math.min(3, Forge.level(S, x)))), Awaken: () => Marks.awaken() })[p]?.()],
    ['up', "smithTab('Gem','Embed')", () => Gems.anyBetter(S)],
    ['up', "smithTab('Gem','Synthesize')", () => Marks.gemSynth()],
    ['up', "smithTab('Awaken','Awaken')", () => Marks.slots(x => !Forge.awakenWhy(S, x))],
    ['up', "smithTab('Awaken','Gear Evolution')", () => Marks.slots(x => !Forge.evoWhy(S, x))],
    ['up', "smithTab('Awaken','Enchant')", () => Marks.slots(x => !Forge.lines(S, x).length && !Forge.enchantWhy(S, x))],
    ['up', /fgSlot='(\w+)';forgeEnchantView/, x => !Forge.lines(S, x).length && !Forge.enchantWhy(S, x)],
    ['up', "smithTab('Awaken','Deify')", () => Marks.slots(x => !Forge.deifyWhy(S, x))],
    ['up', /^gemPut\((\d,'\w+')\)/, a => { const i = +a[0], c = a.slice(3, -1), e = Forge.piece(S, fgSlot), was = Gems.sockets(e)[i]; return Gems.options(S, e, i)[0] === c && +c.slice(1) > (was ? +was.slice(1) : 0); }],
    ['up', 'gemQuick(true', () => Gems.anyBetter(S)],
    ['up', /^gemFit\('(\w+)'\)/, c => { const e = Forge.piece(S, fgSlot); return !!e && Gems.sockets(e).some((x, n) => WonderGear.gemFits(c, Gems.slotOf(e), n) && (x ? +x.slice(1) : 0) < +c.slice(1)); }],
    ['up', 'gemQuick(false', () => Gems.anyBetter(S, Forge.piece(S, fgSlot)?.uid)],
    ['up', 'petGearUp(', () => Marks.petGearHere()],
    ['up', /^gemSynth\('(\w)',(\d)/, (k, lv) => !Gems.synthWhy(S, k[0], +(lv || k.match(/\d/)?.[0] || gmLv))],
    ['up', 'gemSynthAll(', () => Marks.gemSynth(gmKind)],
    ['up', /fgSlot='(\w+)';forgeEnhanceView/, x => !fgEnhWhy(fgEnhPiece(x))],
    ['up', /fgSlot='(\w+)';forgeTierView/, x => !tierUpShut(x)],
    ['up', "smithTab('Forge','Tier-up')", () => WonderGear.slots.some(x => !tierUpShut(x.id))],
    ['up', /fgSlot='(\w+)';forgeAwakenView/, x => !Forge.awakenWhy(S, x)],
    ['up', /fgSlot='(\w+)';forgeEvoView/, x => !Forge.evoWhy(S, x)],
    ['up', /fgSlot='(\w+)';forgeDeifyView/, x => !Forge.deifyWhy(S, x)],
    ['up', /^gearPick=(\d)/, n => Marks.petGearHere(+n)],
    // --- guild ---
    ['get', "'cityGuild'", () => Marks.guild()],
    ['get', 'gypTalePop(', () => !!S.guild && GuildYard.state(S).tale !== GuildYard.day()],
    ['get', 'gypHear(', () => !!S.guild && GuildYard.state(S).tale !== GuildYard.day()],
    ['get', 'gypCarry(', () => GuildYard.canBring(S)],
    ['get', 'gypAbout(', () => !!S.guild && (GuildYard.full(S, GuildYard.state(S)) || GuildYard.canBring(S))],
    ['get', 'gypOpen(', () => !!S.guild && GuildYard.full(S, GuildYard.state(S))],
    ['get', 'gypGift(', () => GuildYard.giftReady(S)],
    ['get', "guildGo('Journey')", () => Caravan.due(S)],
    ['get', /^cvnAnswer\(/, () => Caravan.tellable(Caravan.read(S))],
    ['get', 'cvnGo(', () => Caravan.read(S).c >= 0],
    ['get', /^cvnBook\(\)$/, () => Caravan.mileReady(Caravan.read(S))],
    ['get', 'cvnMile(', () => Caravan.mileReady(Caravan.read(S))],
    ['get', "guildGo('Castle')", () => Marks.guild()],
    ['get', "guildGo('Auction')", () => GuildAuction.due(S)],
    ['get', "guildGo('Info','Envelope')", () => Marks.envelopes()],
    ['get', "guildGo('Info','Info')", () => Marks.guildHome()],
    ['get', "guildGo('Info')", () => Marks.guildHome() || Marks.envelopes()],
    ['get', "guildGo('War')", () => Marks.guildWar()],
    ['get', /^guildBoxNow\((\d)\)/, i => { const b = WonderGear.guildActivity(S)?.boxes[i]; return !!b && b.ready && !b.claimed; }],
    ['get', /^gqBox\((\d)\)/, i => { const b = GuildQuests.activity(S)?.boxes[i]; return !!b && b.ready && !b.claimed; }],
    ['get', 'guildSignNow(', () => { const g = WonderGear.guildState(S); return !!g && !g.signed; }],
    ['get', /^blessMilestone\((\d+)\)/, at => { const v = Blessings.state(S); return v.n >= +at && !v.got.includes(+at); }],
    ['get', 'guildStrike(', () => Marks.beast()],
    ['get', /^gwFort\((\d)\)/, i => GuildWar.canAttack(GuildWar.state(S), +i)],
    ['get', /^gwAttack\((\d)\)/, i => GuildWar.canAttack(GuildWar.state(S), +i)],
    ['up', "guildGo('Academy')", () => Marks.academy()],
    ['get', "guildGo('Beast')", () => Marks.beast()],
  ],
  // The last step: the button that does it. Rooms disable it when it cannot be done, so an enabled one is ready.
  actUp: /^(\w+(Upgrade|Ascend|Improve|Feed)|cuCharmUse|mbPlantAll|mbPlant|svSend|tiTier|tiUnlock|cuEnhGo|glEnh|glEssUp|glAdv|glTierUp|agBreak|agBsUp|albumAscend|apparelActivate|advActivate|cuTier|cuBackUp|cuBsUp|cuEnh|cuGearEnh|devourGo|fgEnhance|fgEnhAll|fgAwaken|fgEvolve|fgDeify|fgForge|forgePetBadge|graceUp|guildLearnNow|guildUpNow|loomSpinAll|catLight|mindEnh|mindTemper|mindAdv|mirUp|mrUp|petEvoGo|petFeed|petRebirthGo|starPet|talentLearn|rbwStep|rbwTrial|relicGo|smkEnhance|smkTier|smkCultUp|svStep|tiEnh|fgTierUp|wingUpGo|wingUpStar|zephyrStep|zephyrEven)\(/,
  actGet: /^(\w+(Claim|ClaimAll|ClaimNow)|blessLevel|claimQuest|claimContract|albumClaimSet|albumClaimMile|bossStep|chIdleTake|chObjTake|chPassTake|chTaskTake|cuPrivClaim|festClaimGo|galaTake|featTake|gardenCollect|gardenCollectAll|gardenShopCollect|ggChestOpen|guildClaimBoss|guildClaimNow|loginIdleTake|mailTake|mbHarvestAll|mindOpenChests|pcExCollect|questClaimAll|rrClaimAll|skpClaimRows|skpClaimTasks|storeGift|svCollectAll|titleActivate|tzOpenAll)\(/,
  // empty open beds she can plant something in
  // friends' gardens still to water today; pulls paid by tickets or free pulls in hand
  friendBeds() { const v = Garden.state(S), f = v.today.friends; return Marks.isOpen('garden') ? Math.min(Garden.friendDaily - f.length, (WonderGear.socialState(S).friends || []).filter(id => !f.includes(id)).length) : 0; },
  tickets(n) { const v = Rites.state(S); return (v.ev.fp || 0) >= n || (v.t[Rites.rite(v.ev.period).id] || 0) >= n * Rites.cost; },
  beds() { const v = Garden.state(S), can = Garden.seeds.some((x, i) => Garden.unlocked(S, i) && S.gold >= x.price); return can ? v.plots.map((p, i) => !p && i < v.open ? i : -1).filter(i => i >= 0) : []; },
  casts() { return Lake.left(S); },
  // what still pays today
  today(k) {
    const row = id => { const r = MustDo.list(S, level()).find(x => x.id === id); return !!r && !r.lock && !r.done; };
    if (k === 'material') return MatDun.due(S, level(), Date.now()) || MatDun.list.some(d => MatDun.fresh(S, d.id, stats().power, level())) || Marks.today('realms');
    if (k === 'challenge') { const d = Challenge.due(S); return d.idle || d.pass || d.obj || d.task || Marks.stage() || Marks.today('arcade') || Marks.isOpen('gallop') && Gallop.due(S); }
    if (k === 'team') return WonderProgress.entries(S).left > 0 || Marks.isOpen('mirage') && Mirage.due(S);
    if (k === 'arena') return Ladder.state(S, Date.now()).att > 0;
    if (k === 'contest') return Marks.isOpen('contest') && (contestDue(true) || contestDue('Brawl') || contestDue('Hunt') || !!Marks.duel());
    if (k === 'hunt') return NextTask.guardianReady(S);
    if (k === 'realms') return Marks.isOpen('realms') && Realms.list.some(x => !x.gear && !x.paid && Realms.can(S, x.id, Marks.power()));
    if (k === 'cloud') return Marks.war() || Marks.beasts() || cloudTeamDue();
    if (k === 'arcade') return row('arcade');
    return false;
  },
  // Cloud War: the window is open and a defender still pays; a sky beast she can hunt
  war() { const v = WonderGear.cloudState(S), cap = WonderGear.cloudRewardCap; return WonderGear.cloudWin().open && Object.keys(cap).some(r => (v.rk?.[r] || 0) < cap[r]); },
  beasts() { const p = WonderGear.stats(S).power, v = CloudHunt.roll(S, p); return CloudHunt.left(v) > 0 && CloudHunt.onMap(S).some(b => p >= CloudHunt.need(b, v.base)); },
  power() { return WonderGear.stats(S).power; },
  // Pet Siege: a daily quest still open that a rested pet can work on; only ONE place is marked, the weakest standing defender
  siege() {
    const v = Siege.roll(S.siege, Date.now(), sgBase()).v, out = { quest: Siege.quests.some(q => Siege.questDone(v, q) && !v.qdone.includes(q.id)), point: Siege.pointRewards.some((r, i) => v.points >= r.at && !v.claimed.includes(i)), at: null };
    if (Siege.quests.every(q => Siege.questDone(v, q)) || !sgOwned().some(id => !v.used.includes(id))) return out;
    for (let c = 0; c < 5; c++) for (let s = 0; s < 5; s++) { const d = Siege.defender(v, c, s); if (d.hp > 0 && (!out.at || d.cp * d.hp < out.at.n)) out.at = { c, s, n: d.cp * d.hp }; }
    return out;
  },
  // Star Duel: the page where a match can be fought now, tried on a throwaway copy
  duel() {
    const W = WonderGear, real = S;
    for (const [t, f] of [['Qualification', 'duelQualFight'], ['Group', 'duelGroupFight'], ['Peak', 'duelPeakFight']]) {
      try { S = JSON.parse(JSON.stringify(real)); const r = W[f](S); if (r) return t; } catch { /* not open */ } finally { S = real; }
    }
    return '';
  },
  // the daily dungeon of an upgrade room still has attempts (the Sweep line in the room)
  sweepRoom: { wingRoomOpen: 'wings', soulRoomOpen: 'soul', holyRoomOpen: 'holy', auraRoomOpen: 'aura', radRoomOpen: 'radiance', aegisRoomOpen: 'aegis', dragonRoomOpen: 'dragon', zephyrOpen: 'zephyr', atlasOpen: 'atlas', rainbowOpen: 'rainbow' },
  sweep(k) { const d = k && MatDun.get(SKIN_DUN[k]); return !!d && d.open[0] <= level() && MatDun.left(S, d.id) > 0; },
  sweepOf(on) { return Marks.sweep(Marks.sweepRoom[/^(\w+)\(/.exec(on)?.[1]]); },
  // guild
  guildHome() { const g = WonderGear.guildState(S); return !!g && (!g.signed || WonderGear.guildActivity(S).boxes.some(b => b.ready && !b.claimed) || Gathering.due(S) || AllyHelp.due(S) || Mentor.due(S, level()) || GuildLife.due(S)); },
  envelopes() { return !!WonderGear.guildState(S) && WonderGear.guildEnvelopes(S).some(e => !e.claimed && !e.own); },
  beast() { const g = WonderGear.guildState(S), b = WonderGear.guildBoss(S); return !!b && b.reserved && (b.pays || !b.all && b.hits < WonderGear.guildRules.bossHits); },
  guildWar() { if (!WonderGear.guildState(S)) return false; const v = GuildWar.state(S); return !!v && GuildWar.due(S); },
  stage() { return Challenge.ready(S, WonderGear.stats(S).power); },
  guild() { return !!WonderGear.guildState(S) && (Marks.guildHome() || Marks.envelopes() || Marks.beast() || Marks.guildWar() || Marks.academy() || GuildAuction.due(S) || GuildQuests.due(S) || GuildYard.due(S) || Caravan.due(S)); },
  flowers() { const W = WonderGear, v = W.socialState(S), n = W.socialRules.giftsPerDay; return v.sent.length < n && v.friends.some(id => !v.sent.includes(id)) || Math.min(n, v.friends.length) > v.got; },
  wheel() { const A = WonderAdventure, a = A.wheelToday(S), k = A.bossKills(S); return a.pending > 0 && A.spinPool(S).length > 0 || A.WHEEL_STEPS.some((n, i) => k >= n && !a.wheelGot.includes(i) && (!A.stepOpen || A.stepOpen(S, i))); },
  isOpen(id) { return typeof Unlocks === 'undefined' || globalThis.WOW_NO_GATE || Unlocks.open(S, id); },
  slots(f) { return WonderGear.slots.some(x => f(x.id)); },
  // bag
  inBag() { return screen === 'cityBag' && !$('#modal').open; },
  kinds: ['Chest', 'Treasure', 'Bundle', 'Experience', 'Selectable Chest'], ids: ['sealbag', 'petegg'],
  canOpen(id) { const i = WonderGear.bagItemById[id]; return !!i && WonderGear.bagCount(S, id) > 0 && (Marks.kinds.includes(i.kind) || Marks.ids.includes(id)); },
  anyOpen() { return WonderGear.bagItems.some(i => !i.pet && Marks.canOpen(i.id)); },
  openable() { return WonderGear.bagItems.filter(i => (BAG_OPEN_KINDS.includes(i.kind) || BAG_OPEN_IDS.includes(i.id)) && WonderGear.bagCount(S, i.id) > 0).reduce((n, i) => n + WonderGear.bagCount(S, i.id), 0); },
  better() { return gearBetter() > 0; },
  materials() { return WonderGear.bagItems.filter(i => i.mat && WonderGear.bagCount(S, i.id) > 0).map(i => i.id); },
  // Which system uses an item: by the item's flag, [Level road id, due()]. `itemUp` asks that system twice, with and without the item, so an
  // item is marked exactly when IT makes something possible now, even if there are only one or two of them.
  byFlag: { wroom: ['wings', s => WingRoom.due(s)], wing: ['wings', s => WingUp.due(s)], sroom: ['soul', s => SoulRoom.due(s)], hroom: ['bow', s => HolyRoom.due(s)], aroom: ['aegis', s => AegisRoom.due(s)], droom: ['dragon', s => DragonRoom.due(s)],
    aura: ['aura', s => AuraRoom.due(s)], rad: ['rad', s => RadRoom.due(s)], relic: ['relics', s => Relics.due(s)], adv: [null, () => advDue()], mind: ['mind', s => Mind.due(s)], zph: ['zephyr', s => Zephyr.due(s)], glyph: ['glyphs', s => Glyphs.due(s)],
    asc: [null, s => ASCENT.all().some(c => Marks.isOpen(c.id) && c.due(s))], frm: ['starform', s => StarForm.due(s)], vin: ['lumenvine', s => Lumenvine.due(s)], msk: ['starmask', s => Starmask.due(s)], moonb: ['moonbloom', s => (Moonbloom.seeds.some(x => Moonbloom.have(s, x.id) > 0) && Array.from({ length: Moonbloom.beds(level()) }, (_, i) => i).some(i => !Moonbloom.bed(s, i)) ? 1 : 0) + ([0, 1, 2, 3, 4, 5].some(i => !Moonbloom.dewWhy(s, i)) ? 1 : 0)], sship: ['skyship', s => Skyship.parts.filter((_, i) => !Skyship.stepWhy(s, i)).length + (WonderGear.bagCount(s, 'svShard') > 0 && [0, 1, 2].some(k => !Skyship.windWhy(s, k)) ? 1 : 0)],
    catl: ['atlas', s => Atlas.cons.filter((x, c) => Atlas.open(c, level()) && (Atlas.reachable(s, c).some(i => !(Atlas.comet(s)?.c === c && Atlas.comet(s)?.i === i) && WonderGear.bagCount(s, 'caDust') > 0 && !Atlas.lightWhy(s, c, i, Date.now(), level())) || !Atlas.brightWhy(s, c, level()))).length], rbw: ['rainbow', s => Rainbow.due(s, rbwPower())], loom: ['loom', s => Loom.threads(s).some(t => Loom.colours.some(c => !Loom.recolourWhy(s, t.k + t.g, c.k)))], album: [null, s => Album.sets.reduce((a, x) => a + x.cards.filter((c, i) => !Album.ascendWhy(s, x.id + ':' + i)).length, 0)], hunt: ['hunt', s => HuntHall.due(s)],
    titan: ['titans', s => Titans.compasses(s) + (Titans.canUnlock(s, level()) ? 1 : 0)], mirage: ['mirage', s => Mirage.canUp(s)], help: [null, s => AllyHelp.shopDue(s)], sweep: [null, s => WonderGear.bagCount(s, 'superTicket') > 0 && MatDun.superPlan(s, level()).length > 0],
    comp: ['companion', s => Marks.compCount(s)] },
  compCount(s) {
    const C = CompUp, mats = WonderGear.companionMat; let n = 0;
    for (const k of C.keys) {
      if (k === 'back') n += (C.backDue(s) ? 1 : 0) + (C.backSkillDue(s) ? 1 : 0);
      else n += (rushHave(s, mats[k]) > 0 && !C.upgradeWhy(s, k) ? 1 : 0) + (C.tierWhy(s, k) ? 0 : 1) + C.charmsOf(k).filter((_, i) => !C.charmWhy(s, k, i)).length;
      n += C.lookDue(s, k) ? 1 : 0;
      if (s.compup) for (const p of C.worn(s, k)) if (p) n += ['advanceWhy', 'sublimeWhy', 'enhanceWhy'].filter(f => !C[f](s, p.u)).length;
    }
    return n;
  },
  forgeDue(s) { return Marks.slots(x => !Forge.awakenWhy(s, x) || !Forge.evoWhy(s, x) || !Forge.deifyWhy(s, x) || !Forge.setWhy(s, x, Math.min(3, Forge.level(s, x))) || !Forge.lines(s, x).length && !Forge.enchantWhy(s, x)); },
  tierUp(s) { const W = WonderGear; return W.tierUpList(s).some(e => W.equipped(W.state(s), e.uid) && !W.tierUpWhy(s, e.uid)); },
  ofItem(i) {
    if (i.gem) return [null, s => Gems.anyBetter(s) || Marks.gemSynth()];
    if (i.pet) return [null, () => Marks.team().some(id => Marks.feed(id)) || Marks.owned().some(id => Marks.badge(id)) || PetEvo.due(S)];
    if (/^set(Aurora|Star|Moon|Sun)$/.test(i.id) || ['awakenCore', 'evoOre', 'divineSpark', 'enchantScroll'].includes(i.id)) return [null, s => Marks.forgeDue(s)];
    if (i.id === 'ascendShard') return [null, s => Marks.tierUp(s)];
    for (const k in Marks.byFlag) if (i[k]) return Marks.byFlag[k];
    return null;
  },
  itemUp(id) {   // runs on the copy of the save (`look`), so its bag may be swapped for a moment
    const i = WonderGear.bagItemById[id], n = WonderGear.bagCount(S, id); if (!i || !i.mat || !n) return false;
    const sys = Marks.ofItem(i); if (!sys || sys[0] && !Marks.isOpen(sys[0])) return false;
    const bag = S.bag, ask = b => { S.bag = b; try { return +sys[1](S) || 0; } catch { return 0; } }, rest = { ...bag }; delete rest[id];
    try { return ask({ [id]: n }) > ask({}) || ask({ ...bag }) > ask(rest); } finally { S.bag = bag; }
  },
  // pets
  team() { return WonderGear.petTeam(S).slice(0, 3).filter(Boolean); },
  owned() { return ITEMS.filter(p => p.type === 'dragon' && S.owned.includes(p.id)).map(p => p.id); },
  feed(id) { if (!S.owned.includes(id)) return false; const W = WonderGear, c = W.petFeedCost(S, id); return W.petLevel(S, id) < W.petCapOf(S, id) ? S.gold >= c.gold && W.bagCount(S, 'petTreat') >= c.treats : Marks.rebirth(id); },
  rebirth(id) { const W = WonderGear, c = W.petRebirthCost(S, id); return W.petLevel(S, id) >= W.petCapOf(S, id) && W.petRebirth(S, id) < W.petRebirthMax && S.gold >= c.gold && W.bagCount(S, 'rebirthStone') >= c.stones; },
  star(id) {
    const W = WonderGear, p = item(id); if (!W.familiarById?.[id] && !/^d(\d\d?)$/.test(id)) return false;
    if (!S.owned.includes(id)) return W.petShards(S, id) >= W.petShardNeed;
    if (p?.rarity === 'Mythic') return false; if (id === 'd1') return (S.emberStars || 0) < 6 && (S.emberShards || 0) >= W.emberCost(S);
    if (/^d[023]$/.test(id)) { const n = S.petStars?.[id] || 0; return n < 6 && (W.state(S).materials?.shard || 0) >= 10 * (n + 1); }
    const c = W.petStarCost(S, id); return c !== null && W.petStarFund(S, id) >= c;
  },
  badge(id) { const W = WonderGear; return S.owned.includes(id) && W.badgeRank(S, id) < 20 && W.bagCount(S, 'badgeOre') >= W.badgeCost(S, id); },
  petGear() { const W = WonderGear, sh = W.state(S).materials?.shard || 0; return W.petTeam(S).slice(0, 3).some((id, k) => id && W.petGearLevels(S, k).some(n => { const c = W.petGearCost(n); return c && S.gold >= c.gold && sh >= c.shard; })); },
  petGearHere(n = gearPick) { const W = WonderGear, k = W.petTeam(S).slice(0, 3).indexOf(petFocus), c = k >= 0 && W.petGearCost(W.petGearLevels(S, k)[n]); return !!c && S.gold >= c.gold && (W.state(S).materials?.shard || 0) >= c.shard; },
  talent(k) { const W = WonderGear, t = W.talentState(S), v = t.slots[k]; return !!W.petTeam(S)[k] && t.seals >= W.learnCost(S, k) && v.cells.some((id, n) => n < v.open && !id); },
  spare() { const t = WonderGear.petTeam(S).slice(0, 3); return t.some(x => !x) && Marks.owned().some(id => !t.includes(id)); },
  assist() { const W = WonderGear, t = W.petTeam(S), n = W.assistSlots(S); return Array.from({ length: n }, (_, i) => t[3 + i]).some(x => !x) && Marks.owned().some(id => !t.includes(id)); },
  pets() { return Marks.team().some(id => Marks.feed(id)) || Marks.petGear() || [0, 1, 2].some(k => Marks.talent(k)) || Marks.owned().some(id => Marks.star(id) || Marks.badge(id)) || PetEvo.due(S) || Marks.assist(); },
  // forge
  gemSynth(one) { return (one ? [one] : ['R', 'S', 'W', 'G']).some(k => Array.from({ length: WonderGear.gemRules.maxLv - 1 }, (_, i) => i + 1).some(lv => !Gems.synthWhy(S, k, lv))); },
  awaken() { return Marks.slots(x => !Forge.awakenWhy(S, x) || !Forge.evoWhy(S, x) || !Forge.deifyWhy(S, x) || !Forge.lines(S, x).length && !Forge.enchantWhy(S, x)); },
  forge() { return cityDue('upgrade') || Gems.anyBetter(S) || Marks.gemSynth() || Marks.awaken() || Marks.slots(x => !Forge.setWhy(S, x, Math.min(3, Forge.level(S, x)))); },
  fashion() { return Apparel.due(S) || Marks.isOpen('relics') && Relics.due(S) || Marks.isOpen('wings') && WingUp.due(S); },
  synth() { return synthHubRows().some(r => r[3]); },
  academy() { const W = WonderGear, g = W.guildState(S); return !!g && W.guildAcademy.some(a => (g.academy[a.key] || 0) < W.guildAcademyCap(g.lv) && g.contrib >= W.guildAcademyCost(g.academy[a.key] || 0)); },
  // On home the answers are kept until the save changes (`save()` calls `stale`) or for half a minute: home redraws its clocks every second and asking
  // every system each time cost ~50 ms on a late save.
  // Asking works on a COPY of the save: many systems' state() fills in missing fields, and a system nobody opened must stay untouched.
  memo: null, copy: null, memoAt: 0, keepMs: 30000,
  stale() { this.memo = null; },
  look() {
    if (!this.memo || screen !== 'home' && screen !== 'dungeon' || Date.now() - this.memoAt > this.keepMs) { this.memo = new Map(); this.copy = JSON.parse(JSON.stringify(S)); this.memoAt = Date.now(); }
    const memo = this.memo, copy = this.copy, where = screen;
    return (i, arg) => { const k = where + i + ':' + (arg ?? ''); if (!memo.has(k)) { let v = false; const real = S; try { S = copy; v = !!Marks.rules[i][2](arg); } catch (e) { Marks.errors[Marks.rules[i][1]] = e.message; } finally { S = real; } memo.set(k, v); } return memo.get(k); };
  },
  // How many upgrades the materials in hand are enough for: [what it counts, one step], played on a throwaway copy of the save. The last button of the
  // way shows this number in green instead of the sign (sign = look here, green = this many upgrades are waiting).
  steps: {
    wingUpgrade: [s => WingRoom.level(s), s => WingRoom.upgrade(s)], sfUpgrade: [s => SoulRoom.level(s), s => SoulRoom.upgrade(s)], hwUpgrade: [s => HolyRoom.level(s), s => HolyRoom.upgrade(s)], agUpgrade: [s => AegisRoom.level(s), s => AegisRoom.upgrade(s)],
    sdUpgrade: [s => DragonRoom.level(s), s => DragonRoom.upgrade(s)], paUpgrade: [s => AuraRoom.level(s), s => AuraRoom.upgrade(s)], rxUpgrade: [s => RadRoom.level(s), s => RadRoom.upgrade(s)], ascUpgrade: [s => ASCENT.get(ascKey).level(s), s => ASCENT.get(ascKey).upgrade(s)],
    cuUpgrade: [s => CompUp.comp(s, companionKey).level, s => CompUp.upgrade(s, companionKey, 1)], cuTier: [s => CompUp.comp(s, companionKey).tier, s => CompUp.tierUp(s, companionKey)], cuBackUp: [s => CompUp.backTier(s, companionPicked('back').id), s => CompUp.backUp(s, companionPicked('back'))],
    starImprove: [s => StarForm.level(s), s => StarForm.improve(s, false).n], vineImprove: [s => Lumenvine.level(s), s => Lumenvine.improve(s, false).n], smkEnhance: [s => Starmask.level(s, smkCur().id), s => Starmask.enhance(s, smkCur().id, false).n],
    zephyrStep: [s => Zephyr.level(s, zephyrSel), s => Zephyr.step(s, zephyrSel)], rbwStep: [s => Rainbow.level(s, rbwSel), s => Rainbow.step(s, rbwSel)], svStep: [s => Skyship.level(s, svSel), s => Skyship.step(s, svSel)],
    fgEnhance: [s => Marks.gearLv(s), s => WonderGear.perform(s, WonderGear.state(s).equipped[fgSlot], 'enhance').ok], fgAwaken: [s => Forge.awakened(s, fgSlot), s => Forge.awaken(s, fgSlot)], fgEvolve: [s => Forge.evolved(s, fgSlot), s => Forge.evolve(s, fgSlot)], fgDeify: [s => Forge.deified(s, fgSlot), s => Forge.deify(s, fgSlot)],
    fgEnhAll: [s => Marks.worn(s).reduce((n, e) => n + (e.enhance || 0), 0), s => { const e = Marks.worn(s).filter(e => !fgEnhWhy(e)).sort((a, b) => (a.enhance || 0) - (b.enhance || 0))[0]; return !!e && WonderGear.perform(s, e.uid, 'enhance').ok; }],
    petFeed: [s => WonderGear.petLevel(s, petFocus), s => WonderGear.trainPet(s, petFocus)], starPet: [s => petFocus === 'd1' ? s.emberStars || 0 : s.petStars?.[petFocus] || 0, s => Marks.starStep(s, petFocus)],
    forgePetBadge: [s => WonderGear.badgeRank(s, petFocus), s => { if (!Marks.badge(petFocus)) return 0; WonderGear.bagTake(s, 'badgeOre', WonderGear.badgeCost(s, petFocus)); return (s.petBadges ??= {})[petFocus] = WonderGear.badgeRank(s, petFocus) + 1; }],
    talentLearn: [s => WonderGear.talentIds(s, talentSlotPick).length, s => WonderGear.talentIds(s, talentSlotPick).length < WonderGear.talentState(s).slots[talentSlotPick].open && WonderGear.learnTalent(s, talentSlotPick)],
    petGearUp: [s => WonderGear.petGearLevels(s, WonderGear.petTeam(s).indexOf(petFocus))[gearPick], s => WonderGear.upgradePetGear(s, WonderGear.petTeam(s).indexOf(petFocus), gearPick)], gemQuick: null, gemSynthAll: null,
    guildLearnNow: [s => WonderGear.guildState(s).academy[guildPick] || 0, s => WonderGear.guildLearn(s, guildPick)], glEnh: [(s, i) => Glyphs.enh(s, +i), (s, i) => Glyphs.enhance(s, +i)], mindEnh: [(s, i) => Mind.enh(s, +i), (s, i) => Mind.enhance(s, +i, 1)],
    albumAscend: [s => Album.lv(s, albumSel), s => Album.ascend(s, albumSel)], mirUp: [s => Mirage.level(s), s => Mirage.up(s, false)],
  },
  worn(s) { const e = WonderGear.state(s), on = new Set(Object.values(e.equipped)); return e.items.filter(x => on.has(x.uid)); },
  starStep(s, id) {   // the first four pets pay stars with general shards, the Ember Drake with its own
    if (id === 'd1') return WonderGear.evolveEmber(s); if (!/^d[023]$/.test(id)) return WonderGear.starFamiliar(s, id);
    const n = s.petStars?.[id] || 0, eq = WonderGear.state(s), c = 10 * (n + 1); if (n >= 6 || (eq.materials.shard || 0) < c) return false; eq.materials.shard -= c; s.equipment = eq; (s.petStars ??= {})[id] = n + 1; return true;
  },
  gearLv(s) { const e = WonderGear.state(s), u = e.equipped[fgSlot]; return e.items.find(x => x.uid === u)?.enhance || 0; },
  countMax: 99,
  count(on) {   // 0 = nothing to count or not enough for a whole level yet
    const m = /^(\w+)\((?:'?(\w*)'?)/.exec(on), f = m && this.steps[m[1]]; if (!f) return 0;
    const real = S, copy = JSON.parse(JSON.stringify(S)); let n = 0;
    try { S = copy; const from = +f[0](copy, m[2]) || 0; for (let k = 0; k < 400 && n < this.countMax; k++) { if (!f[1](copy, m[2])) break; n = (+f[0](copy, m[2]) || 0) - from; } } catch (e) { this.errors['count ' + m[1]] = e.message; } finally { S = real; }
    return Math.max(0, Math.min(this.countMax, n));
  },
  // the kind of mark this onclick deserves now: 'get', 'up' or ''
  kindOf(on, ask = this.look()) {
    let kind = '';
    for (let i = 0; i < this.rules.length && kind !== 'get'; i++) {
      const [k, pat] = this.rules[i]; let arg;
      if (typeof pat === 'string') { if (!on.includes(pat)) continue; } else { const m = pat.exec(on); if (!m) continue; arg = m[1]; }
      if (ask(i, arg)) kind = k;
    }
    return kind;
  },
};
globalThis.Marks = Marks;

// MARKS_UI
const MARK_OLD = '.ah-dot,.al-dot,.ap-dot,.av-dot,.city-notice,.cloud-dot,.cu-dot,.dfl-dot,.dr-dot,.feat-dot,.fp-dot,.fx-dot,.ga-dot,.gl-dot,.gld-dot,.gm-dot,.gq-dot,.gr-dot,.gs-dot,.gw-dot,.job-dot,.loom-dot,.mi-dot,.mu-dot,.pc-dot,.pe-dot,.ph-dot,.ra-accd,.reina-dot,.rl-badge,.sh-dot,.sk2-dot,.skp-dot,.sky-dot,.sl-red,.soc-dot,.sp-dot,.ssv-dot,.sw2-dot,.sy-dot,.th-dot,.ti-dot,.tm-dot,.tp-dot,.tz-dot,.wg-dot,.wu-dot,i.rc-dot,.sg-bar em:empty,.pp-bar em:empty,.rt-side button em:empty,.vw-nav em:empty,.vw-big em:empty,.tl-sky em:empty,.tl-branches em:empty,.tl-pages em:empty,.ww-nav em:empty,.bl-nav em:empty,.ra-nav em:empty,.tt-side button em:empty,.ch-tool em:empty,.hm-row i:empty,.gd-tabs i:empty,.ra-accgo i:empty,.mbl-bar em:empty,.cat-tabs em:empty,.cat-bar em:empty,.ssv-bar em:empty,.tt2-chips em:empty,.td-cardbtn i:empty,.tq-tabs button em';
const MARK_SKIP = ['title', 'heroes', 'heroNew'];
// where the mark stands: at the upper right corner of the button's picture, else in the button's own corner, never on its words
let MARK_D = 18;   // 14 on a phone (stage.css)
function markSpot(b, k, W, H, cs, at) {
  if (b.matches('.gw-sword')) { const r = b.getBoundingClientRect(); return [(r.right - at.left) / k - MARK_D * .8, (r.top - at.top) / k - 1]; }
  const q = b.getBoundingClientRect(), free = cs.overflowX === 'visible' && cs.overflowY === 'visible' && cs.clipPath === 'none';
  for (const p of b.querySelectorAll(b.matches('.rl-ic') ? ':scope>i:not(.mk)' : 'img,.wb-ic,.city-glyph,.soc-ico,.vw-nico,.ico-bar i>w-i,.ico-bar .cloud-ti')) {
    const r = p.getBoundingClientRect(), h = r.height / k, cx = (r.left + r.width / 2 - q.left) / k;
    // the picture as it is drawn, not its box: Safari makes the box as wide as the button (the Claim chest had its flame far to the right)
    const w = Math.min(r.width / k, p.naturalHeight && getComputedStyle(p).objectFit === 'contain' ? h * p.naturalWidth / p.naturalHeight : 1e9);
    if (w < 20 || h < 20 || w > W * .97 && W > 90 || Math.abs(cx - W / 2) > Math.max(10, W * .22)) continue;
    const x = cx + Math.min(w, h * 1.15) / 2 - MARK_D * .5, y = (r.top - q.top) / k - MARK_D * .3;
    return free ? [x, Math.max(-MARK_D * .4, y)] : [Math.min(x, W - MARK_D - 1), Math.max(1, y)];
  }
  const cut = cs.clipPath !== 'none', words = [];   // a cut plate has no corner
  const t = document.createTreeWalker(b, 4); let n;
  while ((n = t.nextNode())) { if (!n.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); words.push(...g.getClientRects()); }
  const hits = (x, y) => words.some(r => (r.right - q.left) / k > x - 1 && (r.left - q.left) / k < x + MARK_D && (r.top - q.top) / k < y + MARK_D - 3);
  let x = W - MARK_D - (cut ? 16 : 4), y = cut ? 4 : 3;
  // words under the corner: the mark moves up and out onto the edge
  if (hits(x, y)) { x = cut ? W - MARK_D - 5 : free ? W - MARK_D * .6 : W - MARK_D + 1; y = free ? -MARK_D * .4 : 0; }
  return [x, y];
}
function markPlace(b, kind) {
  let m = b.querySelector(':scope>.mk'); if (!kind) { m?.remove(); return; }
  if (m && !m.classList.contains('mk-' + kind)) { m.remove(); m = null; }
  const cs = getComputedStyle(b); if (cs.position === 'static') b.style.position = 'relative';
  if (b.classList.contains('wd-hero')) {   // the round button in the middle of the dock has no width of its own: beside its ring
    const g = b.querySelector('.city-glyph'), r = g ? g.offsetWidth / 2 : 0, st = `left:${Math.round(r * .68)}px;top:${g ? Math.round(g.offsetTop + 2) : 0}px`;
    if (!m) { b.insertAdjacentHTML('beforeend', `<i class="mk mk-${kind}" aria-hidden="true"></i>`); m = b.lastElementChild; }
    if (m.dataset.at !== st) { m.dataset.at = st; m.style.cssText = st; } return;
  }
  const q = b.getBoundingClientRect(); if (!q.width) return;
  const k = q.width / (b.offsetWidth || q.width), W = q.width / k, H = q.height / k, st0 = document.getElementById('stage')?.getBoundingClientRect();
  let [x, y] = b.matches('.wg-fe,.cu-charm') ? [-4, -5] : b.matches('.gd-bed') ? [W * .78, H * .34]
    : b.matches('.city-status') ? [W * .29, H * .1] : markSpot(b.querySelector('.gw-sword') || b, k, W, H, cs, q);   // the hero's portrait; the sword over a stronghold   // a feed tile has its count in the right corner
  if (st0 && q.right <= st0.right + 8) x = Math.min(x, (st0.right - q.left) / k - MARK_D - 1);
  const st = `left:${Math.round(x - (parseFloat(cs.borderLeftWidth) || 0))}px;top:${Math.round(y - (parseFloat(cs.borderTopWidth) || 0))}px`;
  if (!m) { b.insertAdjacentHTML('beforeend', `<i class="mk mk-${kind}" aria-hidden="true"></i>`); m = b.lastElementChild; }
  if (m.dataset.at !== st) { m.dataset.at = st; m.style.cssText = st; }
}
const markTry = f => { try { return f(); } catch { return false; } };
function marksPass() {
  if (typeof S === 'undefined' || !S || typeof document.querySelectorAll !== 'function' || MARK_SKIP.includes(screen)) return;
  // in a fight only the doors of the dock and of Menu are looked at, every few seconds (the fight itself must not wait for it)
  const hall = screen === 'dungeon'; if (hall && (!document.querySelector('.fgm-btn') || Date.now() - markHall < 4000 && !document.querySelector('.fgm-box:not([hidden])'))) return; if (hall) markHall = Date.now();
  // the essence is saved for its Sky Cup day: the room's Upgrade button stays quiet too
  const held = [...document.querySelectorAll('#main .wg-ess, #main .cu-ess')].some(b => RankRush.held(S, /'i:(\w+)'/.exec(b.getAttribute('onclick') || '')?.[1]));
  const ask = Marks.look(), GO = /^\s*(Go|Go ›|Go & Upgrade|Power Up)\s*$/, put = [];
  for (const b of document.querySelectorAll(hall ? '#main .fight-dock button, #main .fgm-btn, #main .fgm-box button' : '#main button, #main .mg-event, #modal[open] button')) {
    const on = (b.getAttribute('onclick') || '') + (b.dataset.go ? `'${b.dataset.go}'` : '');
    const plain = !on || b.hasAttribute('data-back') || b.classList.contains('nt-line') || b.classList.contains('ul-locked') || b.disabled || GO.test(b.textContent) || b.matches('.yl-map button:not(.go),.rl-for,.mu-go,.rr-hint,.gd2-go,.mu-chest:not(.ready),.mu-tlstep:not(.ready),.chat-tool,.ww-orb:not(.due)');
    let kind = '';
    if (!plain) {
      if (b.classList.contains('mg-event')) kind = Marks.today('arcade') ? 'get' : '';
      else if (Marks.actGet.test(on)) kind = /\b(done|off|pale|claimed|got|locked)\b/.test(b.className) ? '' : 'get';
      else if (b.matches('.bag-best')) kind = 'up';
      else if (b.matches('.wg-fe,.cu-charm')) kind = b.querySelector('.qf-plus.n:not(.full)') ? 'up' : '';
      else if (held && /^(\w+Upgrade|cuBackUp)\(/.test(on)) kind = '';
      else if (Marks.actUp.test(on)) kind = /\b(off|pale|locked)\b/.test(b.className) ? '' : 'up';
      else kind = b.dataset.mk || b.querySelector(MARK_OLD) || b.matches('.ra-seal.due') ? 'get' : Marks.kindOf(on, ask);
    }
    if (kind || b.querySelector(':scope>.mk')) put.push([b, kind]);
  }
  // Home stays calm (user 2026-12-26: "very motley, a little calmer"): while Upgrade carries the flame, the other doors to the same upgrades (pet, companion,
  // skin, fashion, forge, the pet discs, the portrait) stay quiet; the bag then calls only for chests to open. Inside every room nothing changes.
  if ((screen === 'home' || screen === 'dungeon') && put.some(([b, k]) => k && b.classList.contains('wd-hero'))) for (const e of put) {
    const b = e[0]; if (!e[1] || b.classList.contains('wd-hero')) continue; const on = b.getAttribute('onclick') || '';
    if (on.includes("'bag'") || on.includes("'cityBag'")) { if (!markTry(() => Marks.anyOpen())) e[1] = ''; }
    else if (b.closest('.city-dock')) e[1] = '';
    else if (b.classList.contains('city-status') && !markTry(() => titleDue())) e[1] = '';
  }
  // "More" carries a mark while anything inside the drawer does
  const more = document.getElementById('city-drawer-toggle'), box = document.getElementById('city-drawer');
  if (more && box) { const l = put.filter(([b]) => box.contains(b)), k = l.some(([, x]) => x === 'get') ? 'get' : l.some(([, x]) => x) ? 'up' : ''; put.push([more, k]); }
  // Daily carries it for everything of the day that stands inside (`#city-day`, hidden), To do for a reward that waits
  const day = document.querySelector('.city-extra [onclick*="mustdo"]'), din = document.getElementById('city-day'); if (day && din && put.some(([b, k]) => k && din.contains(b))) { put.push([day, 'get']); }
  const fm = document.querySelector('.fgm-btn'), fb = document.querySelector('.fgm-box');   // Menu in a fight: marked while any of its doors is
  if (fm && fb) { const l = put.filter(([b]) => fb.contains(b)), k = l.some(([, x]) => x === 'get') ? 'get' : l.some(([, x]) => x) ? 'up' : ''; put.push([fm, k]); }
  MARK_D = innerWidth <= 560 ? 14 : 18;
  for (const [b, k] of put) markPlace(b, k);
}
if (typeof addEventListener === 'function') addEventListener('resize', () => marksSoon());
let markTimer = 0, markHall = 0;
function marksSoon() { if (!markTimer) markTimer = setTimeout(() => { markTimer = 0; marksPass(); }, 90); }

// Under the room (2026-12-29): on her iPad the page is ~20 px longer than <body>. That strip takes the colour the room ends with: the lowest thing with a plain colour or gradient of
// its own; a room that ends with a painting says its colour itself (--foot-tone) or keeps the soft garden.
let footSeen = '';
const footCol = {};   // picture -> colour of its last visible line ('' while it loads or when it cannot be read)
function footOf(cs, box) {   // the colour a painting ends with, read from the picture itself, so a repainted room needs no table
  const u = /url\(["']?([^"')]+)/.exec(cs.backgroundImage)?.[1]; if (!u || !box.height) return '';
  const y = parseFloat((cs.backgroundPosition.split(',').pop().trim().split(' ')[1])); const at = /%/.test(cs.backgroundPosition) && !isNaN(y) ? y / 100 : .5, key = u.slice(-120) + '|' + u.length + '|' + Math.round(box.width / box.height * 20) + '|' + at;
  if (key in footCol) return footCol[key]; footCol[key] = ''; const im = new Image(); im.onload = () => { try {
    const w = im.naturalWidth, h = im.naturalHeight, vis = Math.min(1, (w / h) / (box.width / box.height)), end = Math.min(1, vis + (1 - vis) * at), c = document.createElement('canvas'); c.width = 8; c.height = 1; const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, Math.max(0, h * end - h * .025), w, h * .025, 0, 0, 8, 1); const d = x.getImageData(0, 0, 8, 1).data, s = [0, 0, 0, 0]; for (let i = 0; i < 32; i++) s[i % 4] += d[i]; if (s[3] > 1800) footCol[key] = `rgb(${s.slice(0, 3).map(v => Math.round(v / 8)).join(', ')})`; footSoon();
  } catch { /* the soft garden stays */ } }; im.src = u; return '';
}
function footTone() {
  const st = document.getElementById?.('stage'), m = document.getElementById?.('main'); if (!st?.getBoundingClientRect || !m || typeof document.elementsFromPoint !== 'function' || document.querySelector('dialog[open]')) return;   // under an open window nothing can be found
  const r = st.getBoundingClientRect(); if (!r.width) return; let tone = '', pic = null;
  const home = typeof screen !== 'undefined' && screen === 'home' && typeof sc !== 'undefined' && !!sc.cv?.isConnected, under = home || !!m.querySelector('.gfl-room');   // rooms whose painting goes on below the page by itself: the strip lies UNDER them, for iPads that cut the painting off at the page's end all the same (user photo, 2026-12-31)
  if (!home) for (const e of document.elementsFromPoint(r.left + 6, r.bottom - 3)) {
    if (!m.contains(e)) continue; const cs = getComputedStyle(e), own = cs.getPropertyValue('--foot-tone').trim(); if (own === 'picture') { if (cs.backgroundImage === 'none') continue; pic = e; break; } if (own) { tone = own; break; }
    const bf = [cs, getComputedStyle(e, '::before'), getComputedStyle(e, '::after')].find(c => /url\(/.test(c.backgroundImage) && (c === cs || c.content !== 'none' && c.position === 'absolute')); if (bf && e.getBoundingClientRect().height > r.height * .3) { tone = footOf(bf, e.getBoundingClientRect()); break; }
    const g = cs.backgroundImage.match(/rgba?\([^)]*\)/g), c = g ? g[g.length - 1] : cs.backgroundColor, a = /rgba\(.*,\s*([\d.]+)\)/.exec(c);
    if (!c || c === 'transparent' || a && +a[1] < .7) continue; tone = c.replace(/rgba\((.*),[^,]*\)/, 'rgb($1)'); break;
  }
  const map = !home && m.querySelector('.gfl-map,.plc-map'), land = map && getComputedStyle(map).backgroundImage, go = land && /url\(/.test(land) ? land : '';   // a place that slides: the strip shows the very next piece of its painting (user photo, 2027-01-01: a brown stripe under the floor)
  const key = [home, under, tone, Math.round(r.left), Math.round(r.width), Math.round(r.bottom), pic ? 'pic' + getComputedStyle(pic).backgroundImage : '', go].join('|'); if (key === footSeen) { if (go) footLand(); return; } footSeen = key;
  let f = document.getElementById('pageFoot'); if (!f) { f = document.createElement('div'); f.id = 'pageFoot'; f.setAttribute('aria-hidden', 'true'); document.body.append(f); }
  if (under) document.body.insertBefore(f, st); else document.body.append(f);
  f.style.cssText = `position:fixed;z-index:1;pointer-events:none;left:${r.left}px;width:${r.width}px;top:${Math.floor(r.bottom)}px;height:60px;overflow:hidden;background:${tone || 'none'}`; f.innerHTML = ''; if (home) sc.foot = '';
  if (pic) { const p = pic.getBoundingClientRect(), c = getComputedStyle(pic), d = document.createElement('div'); d.style.cssText = `position:absolute;left:${p.left - r.left}px;top:${r.bottom - p.bottom}px;width:${p.width}px;height:${p.height}px;transform:scaleY(-1)`; for (const k of ['backgroundImage', 'backgroundSize', 'backgroundPosition', 'backgroundRepeat']) d.style[k] = c[k]; f.append(d); const v = getComputedStyle(pic, '::before'), g = v.content !== 'none' && v.position === 'absolute' && (v.backgroundImage.match(/rgba?\([^)]*\)/g) || [v.backgroundColor]); if (g) { const o = document.createElement('div'); o.style.cssText = `position:absolute;inset:0;background:${g[g.length - 1]}`; f.append(o); } }   // the painting itself goes on, mirrored
  if (go) { const d = document.createElement('div'); d.className = 'land'; d.style.cssText = `position:absolute;left:0;top:0;background:${go} 0 0/100% 100% no-repeat;will-change:transform`; f.append(d); footLand(); }
}
function footLand() {
  const d = document.querySelector('#pageFoot>.land'), map = document.querySelector('#main .gfl-map,#main .plc-map'); if (!d || !map) return; const v = map.parentElement; if (v && !v.footOn) { v.footOn = true; v.addEventListener?.('scroll', () => footLand(), { passive: true }); }
  const p = map.getBoundingClientRect(), f = d.parentElement.getBoundingClientRect(), w = p.width + 'px', h = p.height + 'px', go = `translate(${(p.left - f.left).toFixed(1)}px,${(p.top - f.top).toFixed(1)}px)`;
  if (d.style.width !== w) d.style.width = w; if (d.style.height !== h) d.style.height = h; if (d.style.transform !== go) d.style.transform = go;
}
let footTm = 0; function footSoon() { if (!footTm) footTm = setTimeout(() => { footTm = 0; footTone(); }, 160); }
if (typeof window !== 'undefined') { window.addEventListener?.('resize', () => footSoon()); document.addEventListener?.('close', () => footSoon(), true); }
