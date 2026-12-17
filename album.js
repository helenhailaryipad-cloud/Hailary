'use strict';
// Wonder Album (2026-12-16, user photo of the reference's "Embracive Record": a book of card sets on side tabs, nine cards a set,
// card levels, Ascend with a copy of the card or with universal cards, set activation tiers, Resonance; user: "like collecting
// football stickers or Hot Wheels: every card drops somewhere, gives a few stats"). Own names, numbers and layout.
// - Thirteen sets of nine cards (five below + eight more the same day: painted Celestial Maidens / Dragon Era / Sky Phantoms /
//   Festival Spirits / Guild Chronicle / Adventurers' Hall / Ancient Relics, and Pet Gallery from the pet paintings; they roll
//   from `trailTick` keys, `Album.tick`)
// - Five sets of nine cards (`Album.sets`), each with its own source: Guardian Legends / Elder Guardians (dungeon guardian wins),
//   Titans of the Wild / Elder Titans (Tomb Searching chests: the first two chambers / the Grand Hall and up), Garden Friends
//   (Sky Garden harvests). The Moonwater Fish tab opens the Fish Journal (100 fish, its own rule).
// - The first copy of a card activates it (Lv. 1). Ascend: Lv. L -> L+1 for one more copy, or `wildCost(L)` Wonder Cards
//   (universal, bag-free counter `w`). Max `maxLv` 30. Rows of a set are rare / epic / legendary (stat x `rarMul`).
// - Set tier T = lowest card level / 3 (T1-T10): ATK% and HP Bonus +`tierPct` a tier. Resonance: every `resStep` card levels
//   in the whole album = All Stats Bonus +`resPct`. All numbers are placeholders.
// Optional save `S.album {l:{card:lv}, c:{card:copies}, w, n}` (`Album.valid`). Rules first (pure), UI below ALBUM_UI.
const Album = {
  maxLv: 30, rarMul: [1, 1.68, 3.36, 5], rarName: ['Blue', 'Purple', 'Red', 'Pink'], bonusMul: .3, wildItem: 'wonderCard', tierStep: 3, tierMax: 10, tierPct: .3, resStep: 20, resPct: .05,
  wildDrop: .015, wildMust: 2,
  sets: [
    { id: 'gl', every: 5, what: 'wins over that guardian', hint: 'Guardian Hunt', name: 'Guardian Legends', src: 'Guardian Hunt: a guardian you defeat may leave its card.', go: "go('dungeons')", stats: { attack: 30, penetration: 12 }, odds: .2,
      cards: [['mistwood', 'Thornwing Guardian'], ['moonfall', 'The Hollow Moon'], ['emberpeak', 'Ashen Crown'], ['coral', 'Pearlfin Empress'], ['frost', 'Snowbell Matriarch'], ['honey', 'Honeythorn King'], ['storm', 'Tempest Roc'], ['crystal', 'Prism Antler'], ['sunspire', 'Aurelion the Dawnkeeper']] },
    { id: 'eg', every: 5, what: 'wins over that guardian', hint: 'Guardian Hunt T7+', name: 'Elder Guardians', src: 'Tier guardians (T7 and up) in Guardian Hunt.', go: "go('dungeons')", stats: { health: 600, defense: 12 }, odds: .2,
      cards: [['guardian-t7', 'Jade Antlerwolf'], ['guardian-t8', 'Sapphire Bastion'], ['guardian-t9', 'Ruby Gryphon'], ['guardian-t10', 'Gilded Serpent'], ['guardian-t11', 'Amethyst Dreamwing'], ['guardian-t12', 'Coral Hydra'], ['guardian-t13', 'Glacier Mammoth'], ['guardian-t14', 'Ember Mantis'], ['guardian-t15', 'Mossback Tusk']] },
    { id: 'tw', every: 5, what: 'tomb chests', hint: 'Tomb chests', name: 'Titans of the Wild', src: 'Tomb Searching chests in the Mossy Wing and the Front Court (Ancient Titans).', go: "titanOpen('tomb')", stats: { elementalAttack: 12, attack: 20 }, odds: .25,
      cards: [['titan-tortoise', 'Mossback'], ['titan-eagle', 'Galecrest'], ['titan-stag', 'Grovehorn'], ['titan-bear', 'Ironpelt'], ['titan-lion', 'Stonemane'], ['titan-wolf', 'Frostfang'], ['titan-serpent', 'Tidecoil'], ['titan-ram', 'Cragspire'], ['titan-owl', 'Moonwatch']] },
    { id: 'te', every: 5, what: 'tomb chests', hint: 'Tomb Grand Hall', name: 'Elder Titans', src: 'Tomb Searching chests in the Grand Hall, the Gilded Vault and the Sun Altar.', go: "titanOpen('tomb')", stats: { health: 500, elementalDefense: 12 }, odds: .25,
      cards: [['titan-tiger', 'Thunderstripe'], ['titan-mammoth', 'Rimetusk'], ['titan-golem', 'Quartzheart'], ['titan-phoenix', 'Cinderplume'], ['titan-moth', 'Lunaveil'], ['titan-behemoth', 'Duskhorn'], ['titan-kirin', 'Cloudmane'], ['titan-griffin', 'Sungriff'], ['titan-dragon', 'Aurelion']] },
    { id: 'gf', every: 8, what: 'harvests', hint: 'Garden harvest', name: 'Garden Friends', src: 'Sky Garden: a harvest sometimes brings a friend\'s card.', go: "go('garden')", stats: { health: 400, defense: 10 }, odds: .08,
      cards: [['garden-hen', 'Hen'], ['garden-cow', 'Cow'], ['garden-sheep', 'Sheep'], ['garden-pig', 'Piglet'], ['garden-pet-dog', 'Biscuit the Pup'], ['garden-pet-cat', 'Marmalade the Cat'], ['garden-pet-bunny', 'Clover the Bunny'], ['garden-pet-hedgehog', 'Bramble the Hedgehog'], ['garden-pet-fox', 'Ember the Fox Cub']] },
    { id: 'cm', every: 30, what: 'Star Rites pulls', hint: 'Star Rites', name: 'Celestial Maidens', full: true, src: 'Star Rites: every pull may reveal a maiden.', go: "go('rites')", stats: { attack: 26, health: 260 }, odds: .03, tick: ['pull'],
      cards: [['album-maidens-0', 'Dawnfeather'], ['album-maidens-1', 'Moonquill Priestess'], ['album-maidens-2', 'Starweaver'], ['album-maidens-3', 'Rainveil'], ['album-maidens-4', 'Rosebloom'], ['album-maidens-5', 'Thunder Valkyrie'], ['album-maidens-6', 'Sun Empress'], ['album-maidens-7', 'Aurora Queen'], ['album-maidens-8', 'Prism Seraph']] },
    { id: 'dn', every: 3, what: 'EXP Forest or realm runs', hint: 'EXP Forest', name: 'Dragon Nursery', full: true, src: 'EXP Forest runs and Resource Realms: a dragon egg, a hatchling or a grown dragon.', go: "go('expLobby')", stats: { attack: 24, penetration: 10 }, odds: .1, tick: ['expdun', 'realm'],
      cards: [['album-nursery-0', 'Sun Egg'], ['album-nursery-1', 'Sunling'], ['album-nursery-2', 'Sunwing Drake'], ['album-nursery-3', 'Tide Egg'], ['album-nursery-4', 'Tideling'], ['album-nursery-5', 'Tidecrest Drake'], ['album-nursery-6', 'Star Egg'], ['album-nursery-7', 'Starling'], ['album-nursery-8', 'Starcrown Drake']] },
    { id: 'de', every: 4, what: 'realm runs', hint: 'Resource Realms', name: 'Dragon Era', full: true, src: 'Resource Realms and the gear halls: every run may bring a dragon.', go: "go('realms')", stats: { attack: 24, elementalAttack: 10 }, odds: .1, tick: ['realm'],
      cards: [['album-dragons-0', 'Verdant Wyrm'], ['album-dragons-1', 'Tidefin Dragon'], ['album-dragons-2', 'Magmaheart'], ['album-dragons-3', 'Sunhalo Dragon'], ['album-dragons-4', 'Stormsilver'], ['album-dragons-5', 'Rosequartz Drake'], ['album-dragons-6', 'Rimefang'], ['album-dragons-7', 'Nebula Wyrm'], ['album-dragons-8', 'Rainbow Celestial']] },
    { id: 'sp', every: 5, what: 'Cloud War fights or hunts', hint: 'Cloud War', name: 'Sky Phantoms', full: true, src: 'Cloud War defenders and Cloud Hunt beasts.', go: "go('cloudWar')", stats: { health: 520, elementalDefense: 10 }, odds: .1, tick: ['carnage', 'cloudhunt'],
      cards: [['album-phantoms-0', 'Cloud Lamb'], ['album-phantoms-1', 'Breeze Fox'], ['album-phantoms-2', 'Thunder Owl'], ['album-phantoms-3', 'Skykoi'], ['album-phantoms-4', 'Mist Stag'], ['album-phantoms-5', 'Sky Whale Calf'], ['album-phantoms-6', 'Lightning Wolf'], ['album-phantoms-7', 'Storm Griffin'], ['album-phantoms-8', 'Dawncloud Phoenix']] },
    { id: 'fs', every: 3, what: 'mini game runs', hint: 'Mini games', name: 'Festival Spirits', full: true, src: 'The featured mini game, Pet Siege and Twin Mirage runs.', go: "go('games')", stats: { health: 450, defense: 10 }, odds: .2, tick: ['arcade', 'siege', 'mirage'],
      cards: [['album-festival-0', 'Lantern Sprite'], ['album-festival-1', 'Confetti Bunny'], ['album-festival-2', 'Balloon Kitten'], ['album-festival-3', 'Cake Fairy'], ['album-festival-4', 'Firework Fox'], ['album-festival-5', 'Songbird'], ['album-festival-6', 'Carousel Unicorn'], ['album-festival-7', 'Parade Dragon'], ['album-festival-8', 'Festival Queen']] },
    { id: 'gc', every: 3, what: 'guild deeds', hint: 'Guild', name: 'Guild Chronicle', full: true, src: 'Guild sign-in, Guild Beast, Guild War and Ally Help.', go: "go('cityGuild')", stats: { attack: 22, defense: 10 }, odds: .2, tick: ['guildsign', 'guildhit', 'guildwar', 'allyhelp'],
      cards: [['album-guild-0', 'Banner Bearer'], ['album-guild-1', 'Shield Maiden'], ['album-guild-2', 'Elven Healer'], ['album-guild-3', 'Forgemaster'], ['album-guild-4', 'Scout Ranger'], ['album-guild-5', 'Battle Mage'], ['album-guild-6', 'Knight Commander'], ['album-guild-7', 'Dragon Rider'], ['album-guild-8', 'Guild Sovereign']] },
    { id: 'ah', every: 4, what: 'arena or contest fights', hint: 'Sky Arena', name: "Adventurers' Hall", full: true, src: 'Sky Arena and Sky Contest fights.', go: "playSection=3;go('cityGameplay')", stats: { attack: 24, penetration: 10 }, odds: .15, tick: ['arena', 'contest'],
      cards: [['album-adventurers-0', 'Treasure Hunter'], ['album-adventurers-1', 'Beast Tamer'], ['album-adventurers-2', 'Sky Pirate'], ['album-adventurers-3', 'Dune Wanderer'], ['album-adventurers-4', 'Peak Climber'], ['album-adventurers-5', 'Sea Explorer'], ['album-adventurers-6', 'Alchemist'], ['album-adventurers-7', 'Wandering Bard'], ['album-adventurers-8', 'Sky Archmage']] },
    { id: 'ar', every: 12, what: 'hunt draws or dungeon raids', hint: 'Gear Hunt', name: 'Ancient Relics', full: true, src: 'Gear Hunt draws and Material Dungeons.', go: "go('huntHall')", stats: { health: 480, penetration: 10 }, odds: .06, tick: ['hunt', 'matdun'],
      cards: [['album-relics-0', 'Rune Stone'], ['album-relics-1', 'Wayfinder Compass'], ['album-relics-2', 'Crystal Hourglass'], ['album-relics-3', 'Sunscepter'], ['album-relics-4', 'Hoard Egg'], ['album-relics-5', 'Star Map'], ['album-relics-6', 'Winged Crown'], ['album-relics-7', 'Chalice of Light'], ['album-relics-8', 'World Tree Seed']] },
    { id: 'pk', pink: true, hint: 'SVIP 7+ packs', name: 'Starlit Muses', full: true, src: 'Pink cards, the rarest: one in every SVIP Exclusive Benefits pack from SVIP 7 to SVIP 15 (with Wonder Cards). Each muse has its own stats, rising with the SVIP level, and its own bonus line.', go: "go('patron')", stats: { health: 600, defense: 15 },
      cards: [['album-muses-0', 'Rose Harpist', { health: 560, defense: 14 }, { healthPercent: .1 }], ['album-muses-1', 'Ember Dancer', { attack: 30, penetration: 14 }, { attackPercent: .1 }], ['album-muses-2', 'Moonquill Prince', { health: 680, defense: 17 }, { defensePercent: .2 }], ['album-muses-3', 'Pearl Songstress', { attack: 38, penetration: 18 }, { penetrationPercent: .2 }], ['album-muses-4', 'Starbrush Painter', { health: 800, defense: 20 }, { healthPercent: .2 }], ['album-muses-5', 'Blossom Queen', { attack: 46, penetration: 22 }, { attackPercent: .2 }], ['album-muses-6', 'Phoenix Knight', { health: 940, defense: 24 }, { defensePercent: .3 }], ['album-muses-7', 'Dream Weaver', { attack: 56, penetration: 26 }, { damageBonus: .5 }], ['album-muses-8', 'Celestial Empress', { attack: 60, health: 1100 }, { finalPercent: .5 }]] },
    { id: 'pg', every: 20, what: 'pet summons', hint: 'Pet Summon', name: 'Pet Gallery', src: 'Pet Summon: every draw may bring a pet card.', go: "petOpen('Summon')", stats: { attack: 20, health: 300 }, odds: .05, tick: ['summon'],
      cards: [['familiar-24', 'Crescentwing'], ['familiar-27', 'Bloomwing'], ['familiar-28', 'Tideglass'], ['familiar-34', 'Eclipse Halo'], ['familiar-36', 'Pearl Seraph'], ['familiar-40', 'Mooncoil'], ['familiar-41', 'Obsidian Flare'], ['familiar-42', 'Aurora Ribbon'], ['familiar-43', 'Starborn']] }
  ],
  // side tabs; a tab with several sets shows them as pages (chips under the cards). 'fish' = the Fish Journal as card pages.
  tabs: [{ id: 'guardians', name: 'Guardians', sets: ['gl', 'eg'] }, { id: 'titans', name: 'Ancient Titans', sets: ['tw', 'te'] }, { id: 'goddess', name: 'Celestial Maidens', sets: ['cm'] }, { id: 'muses', name: 'Starlit Muses', sets: ['pk'] },
    { id: 'festival', name: 'Festival', sets: ['fs'] }, { id: 'adventurers', name: 'Adventurers', sets: ['ah'] }, { id: 'guild', name: 'Guild Chronicle', sets: ['gc'] },
    { id: 'dragons', name: 'Dragon Era', sets: ['dn', 'de'] }, { id: 'phantoms', name: 'Sky Phantoms', sets: ['sp'] }, { id: 'relics', name: 'Ancient Relics', sets: ['ar'] },
    { id: 'garden', name: 'Garden Friends', sets: ['gf'] }, { id: 'pets', name: 'Pet Gallery', sets: ['pg'] }, { id: 'fish', name: 'Moonwater Fish', sets: [] }],
  tabOf(sid) { return this.tabs.find(t => t.sets.includes(sid)); },
  set(id) { return this.sets.find(x => x.id === id); },
  cardId(set, i) { return set + ':' + i; },
  all() { return this.sets.flatMap(x => x.cards.map((c, i) => x.id + ':' + i)); },
  card(id) { const [sid, i] = String(id).split(':'), x = this.set(sid), c = x && x.cards[+i]; return c ? { id, set: x, i: +i, art: c[0], name: c[1], rar: x.pink ? 3 : Math.floor(+i / 3), full: !!x.full } : null; },
  data(s) { return s.album || { l: {}, c: {}, w: 0, n: 0 }; },
  ensure(s) { s.album ||= { l: {}, c: {}, w: 0, n: 0 }; return s.album; },
  lv(s, id) { return this.data(s).l[id] || 0; },
  copies(s, id) { return this.data(s).c[id] || 0; },
  wild(s) { return (this.data(s).w || 0) + (globalThis.WonderGear?.bagCount ? WonderGear.bagCount(s, this.wildItem) : 0); },
  takeWild(s, n) { const v = this.ensure(s), a = Math.min(v.w || 0, n); v.w = (v.w || 0) - a; if (n - a > 0) WonderGear.bagTake(s, this.wildItem, n - a); },
  copyCost(lv) { return lv < 10 ? 1 : lv < 20 ? 2 : 3; },
  wildCost(lv) { return this.copyCost(lv) * (4 + Math.floor(lv / 2)); },
  // stats of one card at level lv
  statsOf(id) { const c = this.card(id); return c ? (c.set.cards[c.i][2] || c.set.stats) : {}; },
  pctOf(id) { const c = this.card(id); return c ? (c.set.cards[c.i][3] || c.set.pct || null) : null; },
  stats(id, lv) { const c = this.card(id); if (!c || lv <= 0) return {}; const o = {}; for (const [k, v] of Object.entries(this.statsOf(id))) o[k] = Math.round(v * lv * this.rarMul[c.rar]); return o; },
  // add one copy: activates at Lv. 0, else one spare copy
  add(s, id, n = 1) { if (!this.card(id)) return null; const v = this.ensure(s); let fresh = false; if (!v.l[id]) { v.l[id] = 1; n--; fresh = true; } if (n > 0) v.c[id] = Math.min(999, (v.c[id] || 0) + n); v.n = (v.n || 0) + 1; return { id, fresh }; },
  addWild(s, n) { if (globalThis.WonderGear?.bagAdd) WonderGear.bagAdd(s, this.wildItem, n); else { const v = this.ensure(s); v.w = Math.min(9999, (v.w || 0) + n); } return n; },
  // Cards come for DEEDS (user 2026-12-17: "a carrot that grows a minute should not just drop a card; plant 10 carrots, then a card"):
  // every `every` counted deeds of a set give one card, the one with the lowest level (cards open in order, then level up evenly).
  // A guardian card counts wins over THAT guardian (first copy at `firstWins`, then every `every`). A small random bonus stays on top
  // (`odds` x `bonusMul`). Counters in `S.album.k {set|card: n}`.
  firstWins: 3,
  lowest(s, sid) { const x = this.set(sid); let best = null; x.cards.forEach((c, i) => { const id = sid + ':' + i, lv = this.lv(s, id) + this.copies(s, id); if (lv < this.maxLv && (!best || lv < best.lv)) best = { id, lv }; }); return best && best.id; },
  count(s, key) { return (this.data(s).k || {})[key] || 0; },
  bump(s, sid, n = 1) {
    const x = this.set(sid), v = this.ensure(s); v.k ||= {}; const out = []; v.k[sid] = (v.k[sid] || 0) + n;
    while (v.k[sid] >= x.every) { v.k[sid] -= x.every; const id = this.lowest(s, sid); if (!id) { v.k[sid] = 0; break; } out.push(this.add(s, id)); }
    return out;
  },
  bonusRoll(s, sid, rng) { const x = this.set(sid); return x.odds && rng() < x.odds * this.bonusMul ? this.add(s, sid + ':' + Math.floor(rng() * 9)) : null; },
  next(s, sid) { const x = this.set(sid); if (!x.every) return null; const id = this.lowest(s, sid); return id ? { have: this.count(s, sid), need: x.every, id } : null; },
  // a deed from a source: 'guardian' (dungeon id), 'tomb' (chamber index), 'garden'
  drop(s, kind, key, rng = Math.random) {
    const out = [];
    if (kind === 'guardian') {
      if (rng() < this.wildDrop) this.addWild(s, 1);
      const gl = this.set('gl'), eg = this.set('eg'), gi = gl.cards.findIndex(c => c[0] === key), ei = eg.cards.findIndex(c => c[0] === key);
      const id = gi >= 0 ? 'gl:' + gi : ei >= 0 ? 'eg:' + ei : null;
      if (id) { const v = this.ensure(s); v.k ||= {}; const w = v.k[id] = (v.k[id] || 0) + 1, sid = id.split(':')[0], e = this.set(sid).every;
        if (this.lv(s, id) + this.copies(s, id) < this.maxLv && (w === this.firstWins || (w > this.firstWins && (w - this.firstWins) % e === 0))) out.push(this.add(s, id)); }
      else out.push(...this.bump(s, String(key).startsWith('guardian-') ? 'eg' : 'gl'));
      const b = this.bonusRoll(s, id ? id.split(':')[0] : 'eg', rng); if (b) out.push(b);
    } else if (kind === 'tomb') { const sid = key >= 2 ? 'te' : 'tw'; out.push(...this.bump(s, sid)); const b = this.bonusRoll(s, sid, rng); if (b) out.push(b); }
    else if (kind === 'garden') { out.push(...this.bump(s, 'gf')); const b = this.bonusRoll(s, 'gf', rng); if (b) out.push(b); }
    return out.filter(Boolean)[0] || null;
  },
  // trailTick hook: every counted deed of a set's `tick` keys bumps its counter (Cloud War carnage counts once a call)
  tick(s, key, n = 1, rng = Math.random) {
    const out = [];
    for (const x of this.sets) if (x.tick && x.tick.includes(key)) { const m = key === 'carnage' ? 1 : Math.min(500, Math.max(1, n | 0)); out.push(...this.bump(s, x.id, m)); for (let k = 0; k < Math.min(m, 30); k++) { const b = this.bonusRoll(s, x.id, rng); if (b) out.push(b); } }
    return out.filter(Boolean);
  },
  ascendWhy(s, id) {
    const lv = this.lv(s, id); if (!this.card(id)) return 'Unknown card.'; if (!lv) return 'Collect this card first.';
    if (lv >= this.maxLv) return 'Max level.';
    if (this.copies(s, id) < this.copyCost(lv) && this.wild(s) < this.wildCost(lv)) return 'Needs ' + this.copyCost(lv) + ' more cop' + (this.copyCost(lv) > 1 ? 'ies' : 'y') + ' of this card or ' + this.wildCost(lv) + ' Wonder Cards.';
    return '';
  },
  // copy first, else Wonder Cards (or force 'wild')
  ascend(s, id, use) {
    if (this.ascendWhy(s, id)) return null; const v = this.ensure(s), lv = v.l[id], cost = this.wildCost(lv), cc = this.copyCost(lv);
    let by = use === 'wild' ? 'wild' : (v.c[id] || 0) >= cc ? 'copy' : 'wild';
    if (by === 'wild' && this.wild(s) < cost) by = 'copy';
    if (by === 'copy') { if ((v.c[id] || 0) < cc) return null; v.c[id] -= cc; if (!v.c[id]) delete v.c[id]; } else this.takeWild(s, cost);
    v.l[id] = lv + 1; return { id, lv: lv + 1, by, cost: by === 'wild' ? cost : cc };
  },
  canAscend(s, id) { return !this.ascendWhy(s, id); },
  // Spare copies (user 2026-12-17, "лишним не будет"): copies past what a card still needs to reach Lv. 30 turn into Wonder Cards
  // (`spareWild` each, pink `spareWildPink`), so repeats never go to waste.
  spareWild: 3, spareWildPink: 10,
  needTo(lv) { let n = 0; for (let l = Math.max(1, lv); l < this.maxLv; l++) n += this.copyCost(l); return n; },
  spare(s, id) { const lv = this.lv(s, id); return lv ? Math.max(0, this.copies(s, id) - this.needTo(lv)) : 0; },
  spareRate(id) { const c = this.card(id); return c && c.rar === 3 ? this.spareWildPink : this.spareWild; },
  spareTotal(s) { let n = 0, w = 0; for (const id of Object.keys(this.data(s).c || {})) { const k = this.spare(s, id); n += k; w += k * this.spareRate(id); } return { n, w }; },
  trade(s, id) { const k = this.spare(s, id); if (!k) return 0; const v = this.ensure(s); v.c[id] -= k; if (!v.c[id]) delete v.c[id]; const w = k * this.spareRate(id); this.addWild(s, w); return w; },
  tradeAll(s) { let w = 0; for (const id of Object.keys(this.data(s).c || {})) w += this.trade(s, id); return w; },
  // Full sets: owning all nine cards of a set gives a one-time Set Reward (claimed by hand, `S.album.g`) and a lasting
  // ATK / HP Bonus `setPct`. Album milestones count full regular sets (pink not counted): `miles` (claimed by hand, `S.album.m`);
  // the last one (every regular set) is the grand prize with a lasting All Stats bonus. Titles Album Curator / Grand Collector.
  setPct: .5, grandPct: 2,
  setGift(sid) { return this.set(sid).pink ? { wild: 50, prisms: 100, items: { chest3: 1 } } : { wild: 10, pearls: 3000, prisms: 20, items: { chest2: 1 } }; },
  miles: [{ n: 3, wild: 20, prisms: 50, items: { chest3: 2 } }, { n: 7, wild: 40, prisms: 200, items: { chest3: 3 }, title: 'curator' }, { n: 14, wild: 100, prisms: 500, items: { chest3: 5 }, title: 'collector', grand: true }],
  regular() { return this.sets.filter(x => !x.pink); },
  full(s, sid) { return this.owned(s, sid) === 9; },
  fullCount(s) { return this.regular().filter(x => this.full(s, x.id)).length; },
  setClaimable(s, sid) { return this.full(s, sid) && !(this.data(s).g || []).includes(sid); },
  claimSet(s, sid) { if (!this.setClaimable(s, sid)) return null; const v = this.ensure(s); (v.g ||= []).push(sid); return this.pay(s, this.setGift(sid)); },
  mileClaimable(s, i) { return !!this.miles[i] && this.fullCount(s) >= this.miles[i].n && !(this.data(s).m || []).includes(i); },
  claimMile(s, i) { if (!this.mileClaimable(s, i)) return null; const v = this.ensure(s); (v.m ||= []).push(i); return this.pay(s, this.miles[i]); },
  pay(s, g) {
    if (g.wild) this.addWild(s, g.wild); if (g.pearls) s.pearls = (s.pearls || 0) + g.pearls; if (g.prisms) s.scales = (s.scales || 0) + g.prisms;
    for (const [id, n] of Object.entries(g.items || {})) if (globalThis.WonderGear?.bagAdd && WonderGear.bagItemById[id]) WonderGear.bagAdd(s, id, n);
    return g;
  },
  collectorDue(s) { return this.sets.some(x => this.setClaimable(s, x.id)) || this.miles.some((m, i) => this.mileClaimable(s, i)) || this.spareTotal(s).n > 0; },
  setDue(s, sid) { const x = this.set(sid); return !!x && (this.setClaimable(s, sid) || x.cards.some((c, i) => this.canAscend(s, sid + ':' + i) && this.copies(s, sid + ':' + i) >= this.copyCost(this.lv(s, sid + ':' + i)))); },
  tabDue(s, tid) { const t = this.tabs.find(t => t.id === tid); return !!t && t.sets.some(x => this.setDue(s, x)); },
  due(s) { return this.sets.some(x => this.setDue(s, x.id)) || this.collectorDue(s); },
  // set tier: lowest card level / tierStep
  tier(s, sid) { const x = this.set(sid); return Math.min(this.tierMax, Math.floor(Math.min(...x.cards.map((c, i) => this.lv(s, sid + ':' + i))) / this.tierStep)); },
  tierNext(s, sid) { const t = this.tier(s, sid), need = (t + 1) * this.tierStep, x = this.set(sid); return { t, need, have: x.cards.filter((c, i) => this.lv(s, sid + ':' + i) >= need).length, max: t >= this.tierMax }; },
  owned(s, sid) { const x = this.set(sid); return x.cards.filter((c, i) => this.lv(s, sid + ':' + i) > 0).length; },
  total(s) { return Object.values(this.data(s).l).reduce((a, b) => a + b, 0); },
  res(s) { return Math.floor(this.total(s) / this.resStep); },
  bonus(s) {
    const b = {}, v = s && s.album; if (!v) return b;
    for (const [id, lv] of Object.entries(v.l || {})) for (const [k, n] of Object.entries(this.stats(id, lv))) b[k] = (b[k] || 0) + n;
    for (const x of this.sets) for (let i = 0; i < 9; i++) { const id = x.id + ':' + i, pc = (v.l || {})[id] && this.pctOf(id); if (pc) for (const [k, n] of Object.entries(pc)) b[k] = (b[k] || 0) + n; }
    let t = 0; for (const x of this.sets) t += this.tier(s, x.id);
    if (t) { b.attackPercent = (b.attackPercent || 0) + t * this.tierPct; b.healthPercent = (b.healthPercent || 0) + t * this.tierPct; }
    const f = this.sets.filter(x => this.full(s, x.id)).length; if (f) { b.attackPercent = (b.attackPercent || 0) + f * this.setPct; b.healthPercent = (b.healthPercent || 0) + f * this.setPct; }
    const r = this.res(s) * this.resPct + (this.fullCount(s) >= this.regular().length ? this.grandPct : 0); if (r) b.finalPercent = (b.finalPercent || 0) + r;
    return b;
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const ok = id => !!Album.card(id), int = (n, lo, hi) => Number.isSafeInteger(n) && n >= lo && n <= hi;
    if (!v.l || typeof v.l !== 'object' || !v.c || typeof v.c !== 'object') return false;
    if (!Object.entries(v.l).every(([k, n]) => ok(k) && int(n, 1, Album.maxLv))) return false;
    if (!Object.entries(v.c).every(([k, n]) => ok(k) && int(n, 1, 999) && v.l[k])) return false;
    if (v.k !== undefined && (!v.k || typeof v.k !== 'object' || !Object.entries(v.k).every(([k, n]) => (Album.set(k) || ok(k)) && int(n, 0, 1e7)))) return false;
    if (v.g !== undefined && (!Array.isArray(v.g) || !v.g.every(k => Album.set(k)) || new Set(v.g).size !== v.g.length)) return false;
    if (v.m !== undefined && (!Array.isArray(v.m) || !v.m.every(i => int(i, 0, Album.miles.length - 1)) || new Set(v.m).size !== v.m.length)) return false;
    return int(v.w || 0, 0, 9999) && int(v.n || 0, 0, 1e7);
  }
};
globalThis.Album = Album;
// bag items: Wonder Card (universal, replaces a card's copies) and the nine pink Muse cards (use = activate / one copy)
if (typeof WonderGear !== 'undefined') {
  const add = it => { if (!WonderGear.bagItemById[it.id]) { WonderGear.bagItems.push(it); WonderGear.bagItemById[it.id] = it; } };
  add({ id: 'wonderCard', name: 'Wonder Card', kind: 'Gallery Item', rarity: 'o', mat: true, art: true, album: true, text: 'A universal card of the Wonder Album: it ascends any card in place of its copies (Cards in the home menu). From SVIP Exclusive Benefits packs (7+), the Daily Must-Do top chest and sometimes dungeon guardians.' });
  Album.set('pk').cards.forEach((c, i) => add({ id: 'museCard' + i, name: c[1], kind: 'Gallery Item', rarity: 'r', img: c[0], album: true, give: { album: 'pk:' + i }, text: 'Pink card of the Wonder Album (Starlit Muses). Use: activates ' + c[1] + ' or adds one copy. Activation: ' + Object.entries(c[3] || {}).map(([k, n]) => ((WonderGear.labels || {})[k] || k) + ' +' + n + '%').concat(Object.entries(Album.stats('pk:' + i, 1)).map(([k, n]) => ((WonderGear.labels || {})[k] || k) + ' +' + n)).join(', ') + '.' }));
}

// ---------------------------------------------------------------------------------------------------- ALBUM_UI
// Screen `album`: a light book page. Top: ribbon "Wonder Album", the set name and its activation tier. Middle: nine cards (3 x 3,
// level badge, rarity frame; a card not collected yet is grey with "Obtain: <source>"; red dot when it can ascend). Below: the chosen
// card's stats now (+next), its cost (copies n/m or Wonder Cards n/m) and Ascend; page chips when the tab has several sets. Right: tabs.
// The Moonwater Fish tab shows the Fish Journal as card pages (count caught, stats per catch). Bottom: Resonance, Study.
let albumTabId = 'guardians', albumSet = 'gl', albumSel = '', albumFrom = 'home', albumFishPage = 0, albumFishSel = '';
const AL_RAR = ['b', 'p', 'r', 'k'];
const alPlain = () => typeof denPlain !== 'undefined' ? denPlain : '';
function albumOpen(from) { albumFrom = from || 'home'; go('album'); }
function albumBack() { go(albumFrom === 'fishing' ? 'fishing' : 'home'); }
function albumTab(id) { const t = Album.tabs.find(t => t.id === id); if (!t) return; albumTabId = id; if (t.sets.length) albumSet = t.sets.find(x => Album.setDue(S, x)) || t.sets[0]; albumSel = ''; showAlbum(); }
function albumPage(sid) { albumSet = sid; albumSel = ''; showAlbum(); }
function albumPick(id) { albumSel = id; showAlbum(); }
function albumLabel(k) { return (WonderGear.labels && WonderGear.labels[k]) || k; }
function albumWildIcon(cls = '') { return `<img class="al-wildimg ${cls}" src="${artPath('forge-wonderCard')}" alt="Wonder Card">`; }
function albumCardHtml(id, small) {
  const c = Album.card(id), lv = Album.lv(S, id), own = lv > 0, dot = !small && Album.canAscend(S, id) && Album.copies(S, id) >= Album.copyCost(lv);
  return `<button class="al-card al-${AL_RAR[c.rar]}${c.full ? ' full' : ''}${own ? '' : ' off'}${id === albumSel && !small ? ' on' : ''}${small ? ' sm' : ''}" onclick="albumPick('${id}')" aria-label="${esc(c.name)}">${alPlain()}<span class="al-art"><img src="${artPath(c.art)}" alt="" loading="lazy"></span>${own ? `<em class="al-lv">${lv}</em>` : `<em class="al-obt">Obtain: ${esc(c.set.hint || '')}</em>`}<b class="al-name">${esc(c.name)}</b>${dot ? '<i class="al-dot"></i>' : ''}</button>`;
}
function albumTabsHtml() {
  return Album.tabs.map(t => { const own = t.id === 'fish' ? Object.keys(WonderFishAlbum.read() || {}).length : t.sets.reduce((a, x) => a + Album.owned(S, x), 0), all = t.id === 'fish' ? MoonwaterFish.species.length : t.sets.length * 9;
    return `<button class="al-tab${t.id === albumTabId ? ' on' : ''}${t.id === 'fish' ? ' fish' : ''}" onclick="albumTab('${t.id}')">${alPlain()}<span>${t.name}</span><small>${own}/${all}</small>${Album.tabDue(S, t.id) ? '<i class="al-dot"></i>' : ''}</button>`; }).join('');
}
function albumShell(inner) {
  $('#main').innerHTML = `<section class="al-room"><button data-back aria-label="Back" onclick="albumBack()">‹</button><div class="al-book"><div class="al-page"><div class="al-ribbon">Wonder Album</div>${inner}</div><div class="al-tabs">${albumTabsHtml()}</div></div>
  <div class="al-bottom"><button class="al-bb" onclick="albumCollector()">${alPlain()}<b>🏆</b><span>Collector</span>${Album.collectorDue(S) ? '<i class="al-dot"></i>' : ''}</button><button class="al-bb" onclick="albumRes()">${alPlain()}<b>✦</b><span>Resonance</span></button><button class="al-bb" onclick="albumStudy()">${alPlain()}<b>📖</b><span>Study</span></button></div></section>`;
  const on = document.querySelector('.al-tab.on'); if (on) on.scrollIntoView({ block: 'nearest' });
}
function showAlbum() {
  if (albumTabId === 'fish') return showAlbumFish();
  const tab = Album.tabs.find(t => t.id === albumTabId) || Album.tabs[0]; albumTabId = tab.id;
  if (!tab.sets.includes(albumSet)) albumSet = tab.sets[0];
  const x = Album.set(albumSet), ids = x.cards.map((c, i) => albumSet + ':' + i);
  if (!Album.card(albumSel) || !albumSel.startsWith(albumSet + ':')) albumSel = ids.find(id => Album.canAscend(S, id) && Album.copies(S, id) >= Album.copyCost(Album.lv(S, id))) || ids.find(id => Album.canAscend(S, id)) || ids.find(id => Album.lv(S, id) > 0) || ids[0];
  const id = albumSel, c = Album.card(id), lv = Album.lv(S, id), now = Album.stats(id, lv), next = lv < Album.maxLv ? Album.stats(id, lv + 1) : null;
  const pcl = Album.pctOf(id), rows = Object.keys(Album.statsOf(id)).map(k => `<li><span>${albumLabel(k)}</span><b>${fmt(now[k] || 0)}</b>${next ? `<em>+${fmt((next[k] || 0) - (now[k] || 0))}</em>` : '<em class="max">Max</em>'}</li>`).join('') + (pcl ? Object.entries(pcl).map(([k, n]) => `<li class="al-pct"><span>${albumLabel(k)}</span><b>+${n}%</b><em>${lv ? 'active' : 'on activation'}</em></li>`).join('') : '');
  const tn = Album.tierNext(S, albumSet), why = Album.ascendWhy(S, id), cp = Album.copies(S, id), cc = Album.copyCost(lv), wc = Album.wildCost(lv), w = Album.wild(S);
  const sp = Album.spare(S, id), spBtn = sp ? `<button class="al-trade" onclick="albumTrade('${id}')">${alPlain()}${sp} spare → ${albumWildIcon()} +${sp * Album.spareRate(id)}</button>` : '';
  const cost = lv ? (lv >= Album.maxLv ? '<p class="al-maxed">Max level</p>' + spBtn : `<div class="al-cost"><span class="al-ct${cp >= cc ? ' ok' : ''}">${albumCardHtml(id, true)}<small>${cp}/${cc}</small></span><i>or</i><span class="al-ct${w >= wc ? ' ok' : ''}" onclick="albumWildInfo()">${albumWildIcon('big')}<small>${w}/${wc}</small></span></div><button class="al-asc" ${why ? 'disabled' : ''} onclick="albumAscend()">${alPlain()}Ascend</button>${spBtn}`) : `<div class="al-src"><b>Not collected yet</b><span>${esc(x.src)}</span><button onclick="${x.go}">${alPlain()}Go</button></div>`;
  const tierLine = tn.max ? `T${tn.t} · Set fully activated` : `T${tn.t + 1}: (${tn.have}/9) cards at Lv. ${tn.need}`;
  const pages = tab.sets.length > 1 ? `<div class="al-pages">${tab.sets.map(sid => `<button class="${sid === albumSet ? 'on' : ''}" onclick="albumPage('${sid}')">${alPlain()}${Album.set(sid).name}${Album.setDue(S, sid) ? '<i class="al-dot"></i>' : ''}</button>`).join('')}</div>` : '';
  const fullBtn = Album.setClaimable(S, albumSet) ? `<button class="al-setgift" onclick="albumClaimSet('${albumSet}')">${alPlain()}🎁 Set reward</button>` : Album.full(S, albumSet) ? '<em class="al-full">Full set ✓</em>' : `<em class="al-cnt9">${Album.owned(S, albumSet)}/9</em>`;
  albumShell(`<div class="al-head"><strong>${x.name}</strong>${fullBtn}<span>${tierLine}</span><button class="al-q" onclick="albumSetInfo()" aria-label="Set bonus">${alPlain()}?</button></div>
    <div class="al-grid">${ids.map(i => albumCardHtml(i)).join('')}</div>${albumNextLine(albumSet, id)}
    <div class="al-panel"><div class="al-pl"><p class="al-pn">${esc(c.name)}${lv ? ` · Lv. ${lv}` : ''}</p><ul class="al-stats">${rows}</ul></div><div class="al-pr">${cost}</div></div>${pages}`);
}
// Moonwater Fish as card pages: nine fish a page, a fish not caught yet is grey; the panel shows its catches and stats.
function albumFishGo(d) { const n = Math.ceil(MoonwaterFish.species.length / 9); albumFishPage = (albumFishPage + d + n) % n; albumFishSel = ''; showAlbum(); }
function albumFishPick(id) { albumFishSel = id; showAlbum(); }
function albumFishOpen(id) { cardsBack = 'album'; selectedFishCard = id || ''; go('cards'); }
function showAlbumFish() {
  const F = MoonwaterFish, rec = WonderFishAlbum.read() || {}, n = Math.ceil(F.species.length / 9);
  albumFishPage = Math.max(0, Math.min(n - 1, albumFishPage));
  const list = F.species.slice(albumFishPage * 9, albumFishPage * 9 + 9);
  if (!list.some(f => f.id === albumFishSel)) albumFishSel = (list.find(f => rec[f.id]) || list[0]).id;
  const fish = F.byId.get(albumFishSel), r = rec[fish.id], caught = Object.keys(rec).length;
  const cards = list.map((f, i) => { const rr = rec[f.id]; return `<button class="al-card full al-${AL_RAR[Math.floor(i / 3)]}${rr ? '' : ' off'}${f.id === albumFishSel ? ' on' : ''}" onclick="albumFishPick('${f.id}')" aria-label="${esc(f.name)}">${alPlain()}<span class="al-art"><img src="${F.artUrl(f)}" alt="" loading="lazy"></span>${rr ? `<em class="al-lv al-cnt">×${rr.count}</em>` : '<em class="al-obt">Obtain: Fishing</em>'}<b class="al-name">${esc(f.name)}</b></button>`; }).join('');
  const b = fish.bonus;
  albumShell(`<div class="al-head"><strong>Moonwater Fish</strong><span>${caught}/${F.species.length} discovered</span><button class="al-q" onclick="albumFishOpen('')" aria-label="Fish Journal">${alPlain()}📖</button></div>
    <div class="al-grid">${cards}</div>
    <div class="al-panel"><div class="al-pl"><p class="al-pn">${esc(fish.name)}</p><ul class="al-stats"><li><span>${esc(fish.water)}</span></li><li><span>${b.label} per catch</span><b>+${b.amount}</b></li><li><span>Caught</span><b>${r ? r.count : 0}</b>${r ? `<em>best ${r.kg} kg</em>` : ''}</li><li><span>${b.label} now</span><b>+${fmt((r ? r.count : 0) * b.amount)}</b></li></ul></div>
    <div class="al-pr"><button class="al-asc" onclick="albumFishOpen('${fish.id}')">${alPlain()}Fish card</button><button class="al-asc al-go" onclick="go('fishing')">${alPlain()}Go fishing</button></div></div>
    <div class="al-pages al-pager"><button onclick="albumFishGo(-1)">${alPlain()}‹</button><span>Page ${albumFishPage + 1} / ${n}</span><button onclick="albumFishGo(1)">${alPlain()}›</button></div>`);
}
function albumNextLine(sid, id) {
  const x = Album.set(sid); if (x.pink) return `<p class="al-next">Pink cards come only from the SVIP Exclusive Benefits packs (SVIP 7-15).</p>`;
  if (sid === 'gl' || sid === 'eg') { const w = Album.count(S, id), f = Album.firstWins, e = x.every, need = w < f ? f : f + Math.ceil((w - f + 1) / e) * e; return `<p class="al-next">${esc(Album.card(id).name)}: <b>${w}/${need}</b> wins for the next card</p>`; }
  const n = Album.next(S, sid); return n ? `<p class="al-next">Next card: <b>${n.have}/${n.need}</b> ${esc(x.what)} → ${esc(Album.card(n.id).name)}</p>` : '';
}
function albumAscend() { const r = Album.ascend(S, albumSel); if (!r) return; save(); showAlbum(); const el = document.querySelector('.al-card.on'); if (el) { el.classList.add('up'); } }
function albumPop(html) { popup(`<div class="al-pop">${html}</div>`); $('#modal').classList.add('bw-pop', 'sk-pop', 'al-mpop'); }
function albumWildInfo() { albumPop(`<h2>${albumWildIcon('big')} Wonder Cards</h2><p>A universal card: it can ascend any card of the album in place of its copies.</p><p>You have <b>${Album.wild(S)}</b>.</p><p class="al-note">From: SVIP Exclusive Benefits packs (SVIP 7-15, 50 each), the Daily Must-Do 300 Activeness chest (${Album.wildMust}) and sometimes dungeon guardians.</p>`); }
function albumSetInfo() {
  const x = Album.set(albumSet), t = Album.tier(S, albumSet);
  const rows = Array.from({ length: Album.tierMax }, (_, k) => `<li class="${k < t ? 'got' : ''}"><span>T${k + 1}</span><small>all nine cards Lv. ${(k + 1) * Album.tierStep}</small><b>ATK +${((k + 1) * Album.tierPct).toFixed(1)}% · HP +${((k + 1) * Album.tierPct).toFixed(1)}%</b></li>`).join('');
  albumPop(`<h2>${x.name}</h2><p class="al-note">${esc(x.src)}</p><ul class="al-tiers">${rows}</ul>`);
}
function albumRes() {
  const r = Album.res(S), tot = Album.total(S), nx = (r + 1) * Album.resStep;
  albumPop(`<h2>Resonance</h2><p>Every ${Album.resStep} card levels in the whole album add <b>All Stats +${Album.resPct}%</b>.</p><div class="al-resbar"><i style="width:${Math.min(100, (tot - r * Album.resStep) / Album.resStep * 100)}%"></i></div><p>Card levels <b>${tot}</b> · next at ${nx}</p><p>Now: <b>All Stats +${(r * Album.resPct).toFixed(2)}%</b></p>`);
}
function albumStudy() {
  albumPop(`<h2>Study</h2><ul class="al-rules"><li>Cards come for deeds: every few deeds of a set give its next card (the bar under the cards), with a small lucky bonus now and then; a grey card names its source.</li><li>Colours by strength: Blue, Purple (x1.7), Red (x2 of Purple), Pink (the rarest, SVIP packs).</li><li>The first copy activates a card (Lv. 1); copies raise it (Ascend): 1 copy a level up to Lv. 10, then 2, from Lv. 20 3, up to Lv. ${Album.maxLv}.</li><li>Wonder Cards can replace the copies.</li><li>A set rises a tier when all nine cards reach the next level step (Lv. 3, 6, 9 ...).</li><li>Resonance counts every card level in the album.</li><li>A full set (all nine cards) gives a one-time Set Reward and ATK / HP Bonus +${Album.setPct}% for good; Collector pays milestones at 3, 7 and every regular set (titles Album Curator, Grand Collector, All Stats +${Album.grandPct}%).</li><li>Copies past what a card needs for Lv. ${Album.maxLv} trade for Wonder Cards (${Album.spareWild} each, pink ${Album.spareWildPink}).</li><li>Moonwater Fish: every catch counts and adds its stat.</li></ul>`);
}

// Collector: full-set rewards, album milestones (grand prize), spare copies -> Wonder Cards
function albumGiftTiles(g) {
  if (typeof bagArtVars === 'function') bagArtVars();
  const cell = (icon, n, name) => `<span class="bag-gain" style="--rarity:#e7b54a">${icon}<b>+${fmt(n)}</b><small>${name}</small></span>`;
  let h = '';
  if (g.wild) h += cell(albumWildIcon('bag-ico'), g.wild, 'Wonder Cards');
  if (g.pearls) h += cell(uiIcon('pearl'), g.pearls, 'Moon Pearls');
  if (g.prisms) h += cell(uiIcon('prism'), g.prisms, 'Prisms');
  for (const [id, n] of Object.entries(g.items || {})) { const it = WonderGear.bagItemById[id]; if (it) h += cell(bagIcon(id), n, it.name); }
  if (g.title && typeof Titles !== 'undefined') { const t = Titles.list.find(t => t.id === g.title); if (t) h += `<span class="bag-gain al-gtitle" style="--rarity:#e7b54a">${titlePlate(t, 'al-tmark')}<small>Title</small></span>`; }
  if (g.grand) h += `<span class="bag-gain" style="--rarity:#e7b54a"><b class="al-gstar">✦</b><small>All Stats +${Album.grandPct}% for good</small></span>`;
  return h;
}
function albumClaimSet(sid) {
  const g = Album.claimSet(S, sid); if (!g) return; save(); showAlbum();
  resultShow({ win: true, title: 'Set complete!', kicker: esc(Album.set(sid).name), stars: 3, body: `<div class="bag-gains al-gains">${albumGiftTiles(g)}</div><p class="al-note">This full set also adds ATK / HP Bonus +${Album.setPct}% for good.</p>`, buttons: [['Confirm', 'gold', '']] });
}
function albumClaimMile(i) {
  const g = Album.claimMile(S, i); if (!g) return; if (typeof titlesCheck === 'function') titlesCheck(); save(); showAlbum();
  resultShow({ win: true, title: g.grand ? 'Grand Collector!' : 'Album milestone!', kicker: g.n + ' full sets', stars: 3, body: `<div class="bag-gains al-gains">${albumGiftTiles(g)}</div>`, buttons: [['Confirm', 'gold', '']] });
}
function albumTrade(id) { const w = Album.trade(S, id); if (!w) return; save(); showAlbum(); toast('+' + w + ' Wonder Cards'); }
function albumTradeAll() { const w = Album.tradeAll(S); if (!w) return; save(); showAlbum(); albumCollector(); toast('+' + w + ' Wonder Cards'); }
function albumCollector() {
  const fc = Album.fullCount(S), all = Album.regular().length, got = Album.data(S).m || [], sp = Album.spareTotal(S);
  const miles = Album.miles.map((m, i) => { const done = got.includes(i), ok = fc >= m.n;
    return `<li class="al-mile${done ? ' done' : ok ? ' ok' : ''}${m.grand ? ' grand' : ''}"><div class="al-mh"><b>${m.grand ? 'Grand prize · every set' : m.n + ' full sets'}</b><span>${Math.min(fc, m.n)}/${m.n}</span></div><div class="al-mg">${albumGiftTiles(m)}</div>${done ? '<em class="al-got">Claimed</em>' : `<button class="al-asc" ${ok ? '' : 'disabled'} onclick="albumClaimMile(${i})">${alPlain()}Claim</button>`}</li>`; }).join('');
  const sets = Album.sets.map(x => { const own = Album.owned(S, x.id), cl = Album.setClaimable(S, x.id), done = (Album.data(S).g || []).includes(x.id);
    return `<li class="${done ? 'done' : cl ? 'ok' : ''}"><span>${esc(x.name)}${x.pink ? ' <span class="al-pkt">pink</span>' : ''}</span><b>${own}/9</b>${done ? '<em>✓</em>' : cl ? `<button onclick="albumClaimSet('${x.id}');albumCollector()">${alPlain()}🎁</button>` : '<em></em>'}</li>`; }).join('');
  albumPop(`<h2>🏆 Collector</h2><p>Full sets: <b>${fc}/${all}</b> · each full set: ATK / HP Bonus +${Album.setPct}% for good and a one-time Set Reward.</p>
    <ul class="al-miles">${miles}</ul>
    <div class="al-spare"><p><b>Spare copies</b> (past what a card needs for Lv. ${Album.maxLv}): <b>${sp.n}</b> → ${albumWildIcon()} <b>${sp.w}</b> Wonder Cards</p><button class="al-asc" ${sp.n ? '' : 'disabled'} onclick="albumTradeAll()">${alPlain()}Exchange all</button></div>
    <h3>Sets</h3><ul class="al-setlist">${sets}</ul>`);
  $('#modal').classList.add('al-cpop');
}
