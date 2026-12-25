// Marks (2026-12-25, user: "the game runs on auto, nobody remembers what was received and what is needed: whenever something can be upgraded
// or taken, always mark it"). One mark for the whole game, two kinds, both a small winged jewel from the logo:
//   get = ruby with "!"   : something waits to be taken or opened
//   up  = emerald with "↑": materials are there, an upgrade can be done now
// The mark stands on the whole way: home dock or icon -> room -> tab -> the thing itself. `marksPass` runs after every redraw and looks at each
// button's onclick, so any button anywhere that leads to something ready carries the mark. New system: add a row to `Marks.rules`.
const Marks = {
  errors: {},
  // [kind, what the onclick contains (string, or RegExp with one group passed to due), due()]
  rules: [
    // --- home dock and drawer ---
    ['get', "'cityBag'", () => Marks.openable() > 0 || Marks.better()],
    ['up', "'cityPet'", () => Marks.pets()],
    ['up', "'cityCompanion'", () => CompUp.due(S)],
    ['up', "'citySkin'", () => SKIN_ROOMS.some(q => Marks.isOpen(q.unl) && q.R().due(S))],
    ['up', "'cityForge'", () => Marks.forge()],
    ['get', "'character'", () => titleDue()],
    ['up', "'fashion'", () => Marks.fashion()],
    ['up', "'citySynth'", () => Marks.synth()],
    ['up', "'citySkill'", () => Talents.left(S) > 0],
    ['get', "'pact'", () => Pact.due(S)],
    ['get', "'album'", () => Album.due(S)],
    ['get', "'titles'", () => titleDue()],
    ['get', 'openTitles(', () => titleDue()],
    ['up', "'relics'", () => Relics.due(S)],
    ['up', "'powerHall'", () => hallEntries().some(e => e.due && !hallLocked(e))],
    ['get', "'cityTrail'", () => Trail.ready(S) > 0],
    ['get', "'cityExplore'", () => { const d = Challenge.due(S); return d.idle || d.pass || d.obj || d.task; }],
    ['get', "'dungeons'", () => Marks.wheel()],
    ['get', 'openBossWheel(', () => Marks.wheel()],
    // --- bag ---
    ['get', 'bagSortOpen(', () => Marks.openable() > 0],
    ['up', "'cityCraft'", () => craftDotAny(3)],
    ['up', "'cityDevour'", () => devourSafe().length >= 20],
    ['get', "cityBagFilter='Common'", () => Marks.openable() > 0],
    ['up', "cityBagFilter='Materials'", () => Marks.materials().some(id => Marks.itemUp(id))],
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
    // --- forge ---
    ['up', /smithTab\('(\w+)'\)/, p => ({ Forge: () => cityDue('upgrade'), Gem: () => Gems.anyBetter(S) || Marks.gemSynth(), Set: () => Marks.slots(x => !Forge.setWhy(S, x, Math.min(3, Forge.level(S, x)))), Awaken: () => Marks.awaken() })[p]?.()],
    ['up', "smithTab('Gem','Embed')", () => Gems.anyBetter(S)],
    ['up', "smithTab('Gem','Synthesize')", () => Marks.gemSynth()],
    ['up', "smithTab('Awaken','Awaken')", () => Marks.slots(x => !Forge.awakenWhy(S, x))],
    ['up', "smithTab('Awaken','Gear Evolution')", () => Marks.slots(x => !Forge.evoWhy(S, x))],
    ['up', "smithTab('Awaken','Deify')", () => Marks.slots(x => !Forge.deifyWhy(S, x))],
    ['up', 'gemQuick(true', () => Gems.anyBetter(S)],
    ['up', 'gemQuick(false', () => Gems.anyBetter(S, Forge.piece(S, fgSlot)?.uid)],
    ['up', 'petGearUp(', () => Marks.petGearHere()],
    ['up', 'gemSynthAll(', () => Marks.gemSynth(gmKind)],
    ['up', /fgSlot='(\w+)';forgeEnhanceView/, x => !fgEnhWhy(fgEnhPiece(x))],
    ['up', /fgSlot='(\w+)';forgeAwakenView/, x => !Forge.awakenWhy(S, x)],
    ['up', /fgSlot='(\w+)';forgeEvoView/, x => !Forge.evoWhy(S, x)],
    ['up', /fgSlot='(\w+)';forgeDeifyView/, x => !Forge.deifyWhy(S, x)],
    ['up', /^gearPick=(\d)/, n => Marks.petGearHere(+n)],
    // --- guild ---
    ['get', "guildGo('Info')", () => { const g = WonderGear.guildState(S); return !!g && !g.signed; }],
    ['up', "guildGo('Academy')", () => Marks.academy()],
    ['get', "guildGo('Beast')", () => { const b = WonderGear.guildBoss(S); return !!b && b.dead && !b.done && WonderGear.guildState(S).dmg > 0; }],
  ],
  // The last step: the button that does it. Rooms disable it when it cannot be done, so an enabled one is ready.
  actUp: /^(\w+(Upgrade|Ascend|Improve)|agBreak|agBsUp|albumAscend|apparelActivate|advActivate|cuTier|cuBackUp|cuBsUp|cuEnh|cuGearEnh|devourGo|fgEnhance|fgEnhAll|fgAwaken|fgEvolve|fgDeify|fgForge|forgePetBadge|graceUp|guildLearnNow|guildUpNow|loomSpinAll|catLight|mindEnh|mindTemper|mindAdv|mirUp|mrUp|petEvoGo|petFeed|petRebirthGo|starPet|talentLearn|rbwStep|rbwTrial|relicGo|smkEnhance|smkTier|smkCultUp|svStep|tiEnh|tierUpCommit|wingUpGo|wingUpStar|zephyrStep|zephyrEven)\(/,
  actGet: /^(\w+(Claim|ClaimAll|ClaimNow)|albumClaimSet|albumClaimMile|chIdleTake|chObjTake|chPassTake|chTaskTake|cuPrivClaim|festClaimGo|galaTake|featTake|gardenCollect|gardenCollectAll|gardenShopCollect|ggChestOpen|guildClaimBoss|guildClaimNow|loginIdleTake|mailTake|mbHarvestAll|mindOpenChests|pcExCollect|questClaimAll|rrClaimAll|skpClaimRows|skpClaimTasks|storeGift|svCollectAll|titleActivate|tzOpenAll)\(/,
  wheel() { const A = WonderAdventure, a = A.wheelToday(S), k = A.bossKills(S); return a.pending > 0 && a.wheelOpen.length < A.wheel.length || A.WHEEL_STEPS.some((n, i) => k >= n && !a.wheelGot.includes(i) && (!A.stepOpen || A.stepOpen(S, i))); },
  isOpen(id) { return typeof Unlocks === 'undefined' || globalThis.WOW_NO_GATE || Unlocks.open(S, id); },
  slots(f) { return WonderGear.slots.some(x => f(x.id)); },
  // bag
  inBag() { return screen === 'cityBag' && !$('#modal').open; },
  kinds: ['Chest', 'Treasure', 'Bundle', 'Experience', 'Selectable Chest'], ids: ['sealbag', 'petegg'],
  canOpen(id) { const i = WonderGear.bagItemById[id]; return !!i && WonderGear.bagCount(S, id) > 0 && (Marks.kinds.includes(i.kind) || Marks.ids.includes(id)); },
  openable() { return WonderGear.bagItems.filter(i => (BAG_OPEN_KINDS.includes(i.kind) || BAG_OPEN_IDS.includes(i.id)) && WonderGear.bagCount(S, i.id) > 0).reduce((n, i) => n + WonderGear.bagCount(S, i.id), 0); },
  better() { return gearBetter() > 0 && gearBetterGain >= GEAR_GAIN; },
  materials() { return WonderGear.bagItems.filter(i => i.mat && WonderGear.bagCount(S, i.id) > 0).map(i => i.id); },
  // a material is marked while the system it belongs to can use something now
  byFlag: { wroom: ['wings', () => WingRoom.due(S)], wing: ['wings', () => WingUp.due(S)], sroom: ['soul', () => SoulRoom.due(S)], hroom: ['holy', () => HolyRoom.due(S)], aroom: ['aegis', () => AegisRoom.due(S)], droom: ['dragon', () => DragonRoom.due(S)],
    aura: ['aura', () => AuraRoom.due(S)], rad: ['rad', () => RadRoom.due(S)], relic: ['relics', () => Relics.due(S)], adv: [null, () => advDue()], mind: ['mind', () => Mind.due(S)], zph: ['zephyr', () => Zephyr.due(S)], glyph: ['glyphs', () => Glyphs.due(S)] },
  byId: { petTreat: () => Marks.team().some(id => Marks.feed(id)), badgeOre: () => Marks.owned().some(id => Marks.badge(id)), spiritEmber: () => PetEvo.due(S), awakenCore: () => Marks.slots(x => !Forge.awakenWhy(S, x)), evoOre: () => Marks.slots(x => !Forge.evoWhy(S, x)),
    divineSpark: () => Marks.slots(x => !Forge.deifyWhy(S, x)), rebirthStone: () => Marks.team().some(id => Marks.rebirth(id)) },
  itemUp(id) {
    const i = WonderGear.bagItemById[id]; if (!i || !i.mat || !WonderGear.bagCount(S, id)) return false;
    if (Marks.byId[id]) return Marks.byId[id]();
    if (i.gem) return Gems.anyBetter(S) || !Gems.synthWhy(S, id[3], +id.slice(4));
    if (/^set(Aurora|Star|Moon|Sun)$/.test(id)) return Marks.slots(x => !Forge.setWhy(S, x, ['setAurora', 'setStar', 'setMoon', 'setSun'].indexOf(id)));
    if (i.comp) return Marks.compItem(id, i.comp);
    for (const [k, [u, f]] of Object.entries(Marks.byFlag)) if (i[k]) return (!u || Marks.isOpen(u)) && !!f();
    return false;
  },
  compItem(id, key) {
    if (id === WonderGear.companionMat[key]) return !CompUp.upgradeWhy(S, key);
    const at = CompUp.charmsOf(key).findIndex(c => c.id === id); if (at >= 0) return !CompUp.charmWhy(S, key, at);
    return id === 'compStone' && CompUp.keys.some(k => !CompUp.tierWhy(S, k));
  },
  // pets
  team() { return WonderGear.petTeam(S).slice(0, 3).filter(Boolean); },
  owned() { return ITEMS.filter(p => p.type === 'dragon' && S.owned.includes(p.id)).map(p => p.id); },
  feed(id) { if (!S.owned.includes(id)) return false; const W = WonderGear, c = W.petFeedCost(S, id); return W.petLevel(S, id) < W.petCapOf(S, id) ? S.gold >= c.gold && W.bagCount(S, 'petTreat') >= c.treats : Marks.rebirth(id); },
  rebirth(id) { const W = WonderGear, c = W.petRebirthCost(S, id); return W.petLevel(S, id) >= W.petCapOf(S, id) && W.petRebirth(S, id) < W.petRebirthMax && S.gold >= c.gold && W.bagCount(S, 'rebirthStone') >= c.stones; },
  star(id) {
    const W = WonderGear, p = item(id); if (!W.familiarById?.[id] && !/^d(\d\d?)$/.test(id)) return false;
    if (!S.owned.includes(id)) return W.petShards(S, id) >= W.petShardNeed;
    if (/^d[0-3]$/.test(id) || p?.rarity === 'Mythic') return false;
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
  awaken() { return Marks.slots(x => !Forge.awakenWhy(S, x) || !Forge.evoWhy(S, x) || !Forge.deifyWhy(S, x)); },
  forge() { return cityDue('upgrade') || Gems.anyBetter(S) || Marks.gemSynth() || Marks.awaken() || Marks.slots(x => !Forge.setWhy(S, x, Math.min(3, Forge.level(S, x)))); },
  fashion() { return Marks.isOpen('relics') && Relics.due(S) || Marks.isOpen('wings') && WingUp.due(S); },
  synth() { return Marks.gemSynth(); },
  academy() { const W = WonderGear, g = W.guildState(S); return !!g && W.guildAcademy.some(a => (g.academy[a.key] || 0) < W.guildAcademyCap(g.lv) && g.contrib >= W.guildAcademyCost(g.academy[a.key] || 0)); },
  // On home the answers are kept until the save changes (`save()` calls `stale`) or for half a minute: home redraws its clocks every second and asking
  // every system each time cost ~50 ms on a late save.
  // Asking works on a COPY of the save: many systems' state() fills in missing fields, and a system nobody opened must stay untouched.
  memo: null, copy: null, memoAt: 0, keepMs: 30000,
  stale() { this.memo = null; },
  look() {
    if (!this.memo || screen !== 'home' || Date.now() - this.memoAt > this.keepMs) { this.memo = new Map(); this.copy = JSON.parse(JSON.stringify(S)); this.memoAt = Date.now(); }
    const memo = this.memo, copy = this.copy, where = screen;
    return (i, arg) => { const k = where + i + ':' + (arg ?? ''); if (!memo.has(k)) { let v = false; const real = S; try { S = copy; v = !!Marks.rules[i][2](arg); } catch (e) { Marks.errors[Marks.rules[i][1]] = e.message; } finally { S = real; } memo.set(k, v); } return memo.get(k); };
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
const MARK_OLD = '.city-notice,.wg-dot,.cu-dot,.pe-dot,.ti-dot,.al-dot,.sk2-dot,.gld-dot,.mu-dot,.gl-dot,.ph-dot,.wu-dot,.fx-dot,i.rc-dot,.sy-dot,.sky-dot,.gm-dot,.gr-dot,.soc-dot,.reina-dot,.pc-dot,.gs-dot';
const MARK_SKIP = ['dungeon', 'title', 'heroes', 'heroNew'];
function marksPass() {
  if (typeof S === 'undefined' || !S || typeof document.querySelectorAll !== 'function' || MARK_SKIP.includes(screen)) return;
  const ask = Marks.look(), stageRight = (document.getElementById('stage') || document.body).getBoundingClientRect().right;
  for (const b of document.querySelectorAll('#main button, #modal[open] button')) {
    const on = (b.getAttribute('onclick') || '') + (b.dataset.go ? `'${b.dataset.go}'` : ''), own = b.querySelector(':scope>.mk,:scope>.city-glyph>.mk');
    const plain = !on || b.hasAttribute('data-back') || b.classList.contains('nt-line') || b.classList.contains('ul-locked') || b.disabled || b.matches('.mu-go,.gd2-go,.mu-chest:not(.ready),.mu-tlstep:not(.ready),.chat-tool,.ww-orb:not(.due)');
    let kind = '';
    if (!plain && !b.querySelector(MARK_OLD)) {
      if (b.classList.contains('home-pet') && b.classList.contains('empty')) kind = Marks.spare() ? 'up' : '';
      else if (Marks.actGet.test(on)) kind = /\b(done|off|pale|claimed|got|locked)\b/.test(b.className) ? '' : 'get';
      else if (Marks.actUp.test(on)) kind = /\b(off|pale|locked)\b/.test(b.className) ? '' : 'up';
      else kind = Marks.kindOf(on, ask);
    }
    if (own) { if (kind && own.classList.contains('mk-' + kind)) continue; own.remove(); }
    if (!kind) continue;
    const at = b.querySelector(':scope>.city-glyph') || b, cs = getComputedStyle(at);
    if (cs.position === 'static') at.style.position = 'relative';
    at.insertAdjacentHTML('beforeend', `<i class="mk mk-${kind}${cs.overflowX === 'visible' && cs.clipPath === 'none' ? '' : ' in'}" aria-hidden="true"></i>`);
    const m = at.lastElementChild; if (m.getBoundingClientRect().right > stageRight + 1) m.classList.add('in');
  }
  // "More" carries a mark while anything inside the drawer does
  const more = document.getElementById('city-drawer-toggle'), box = document.getElementById('city-drawer');
  if (more && box) { const get = box.querySelector('.mk-get,.city-notice'), up = box.querySelector('.mk-up'), k = get ? 'get' : up ? 'up' : '', own = more.querySelector(':scope>.mk'); if (own && !own.classList.contains('mk-' + k)) own.remove(); if (k && !more.querySelector(':scope>.mk')) more.insertAdjacentHTML('beforeend', `<i class="mk mk-${k}" aria-hidden="true"></i>`); }
}
let markTimer = 0;
function marksSoon() { if (!markTimer) markTimer = setTimeout(() => { markTimer = 0; marksPass(); }, 90); }
