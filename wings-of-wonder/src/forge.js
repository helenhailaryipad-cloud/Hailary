'use strict';
// Forge: Set and Awaken (user photos of the reference's Forge, 2026-11-27). Both belong to the equipment SLOT, so a
// new piece in the slot keeps them ("changing or transferring gears will not lose Set Stones", "changing gears inherits
// Awaken Level"). Optional save field S.forge {set:{slot:0-4}, aw:{slot:0-20}}. All numbers are placeholders.
// - Sets go in a chain Aurora -> Star -> Moon -> Sun. A slot's set level counts for a set only while the piece worn there
//   is Orange (2★) or finer and of the set's tier or higher. Bonuses at 2 / 4 / 6 pieces of a set, scaled per set.
// - Awaken: +1 level for Awakening Crystals; the cap follows the tier of the piece worn (tier + 2, at most 20).
const Forge = {
  sets: [
    { id: 'aurora', name: 'Aurora', tier: 5, scale: 1, stones: [['setAurora', 4]] },
    { id: 'star', name: 'Star', tier: 8, scale: 2.5, stones: [['setAurora', 4], ['setStar', 3]] },
    { id: 'moon', name: 'Moon', tier: 13, scale: 5, stones: [['setMoon', 3]] },
    { id: 'sun', name: 'Sun', tier: 17, scale: 9, stones: [['setMoon', 3], ['setSun', 2]] }
  ],
  minOrder: 2,
  setBonus: {
    2: { attack: 300, penetration: 200, healthPercent: 1 },
    4: { health: 8000, defense: 260, attackPercent: 1 },
    6: { attack: 250, health: 5000, attackPercent: .5, defensePercent: 1 }
  },
  awakenMax: 20,
  awakenCap(tier) { return Math.min(Forge.awakenMax, Math.max(0, tier + 2)); },
  awakenCost(lv) { return 3 + 2 * lv; },
  awakenStep(tier, offense) { return offense ? { attack: 12 * tier, penetration: 6 * tier } : { health: 150 * tier, defense: 4 * tier }; },
  offense(slot) { return !!WonderGear.slots.find(x => x.id === slot)?.offense; },
  raw(s) { if (!s.forge) s.forge = { set: {}, aw: {} }; s.forge.set ??= {}; s.forge.aw ??= {}; return s.forge; },
  piece(s, slot) {
    const eq = WonderGear.state(s), uid = eq.equipped[slot];
    return uid == null ? null : eq.items.find(e => e.uid === uid) || null;
  },
  tierOf(s, slot) { const p = Forge.piece(s, slot); return p ? WonderGear.catalog[p.template].tier : 0; },
  fits(s, slot, i) {
    const p = Forge.piece(s, slot), r = WonderGear;
    return !!p && r.catalog[p.template].tier >= Forge.sets[i].tier && r.gearOrder(r.gearRank(p)) >= Forge.minOrder;
  },
  level(s, slot) { return s.forge?.set?.[slot] || 0; },
  awakened(s, slot) { return s.forge?.aw?.[slot] || 0; },
  count(s, i) { return WonderGear.slots.filter(x => Forge.level(s, x.id) > i && Forge.fits(s, x.id, i)).length; },
  scaled(o, k) { const out = {}; for (const [key, n] of Object.entries(o)) out[key] = Math.round(n * k * 100) / 100; return out; },
  // Why set i cannot be forged on the slot now ('' when it can).
  setWhy(s, slot, i) {
    const S = Forge.sets[i], lv = Forge.level(s, slot);
    if (lv > i) return 'Forged';
    if (!Forge.piece(s, slot)) return 'Wear a piece first';
    if (lv < i) return 'Please forge ' + Forge.sets[i - 1].name + ' Set first';
    if (!Forge.fits(s, slot, i)) return 'T' + S.tier + ' Orange (2★) or finer can be forged';
    if (S.stones.some(([id, n]) => WonderGear.bagCount(s, id) < n)) return 'Not enough set stones';
    return '';
  },
  take(s, id, n) { const b = s.bag || (s.bag = { ...WonderGear.bagStarter }); b[id] = (b[id] || 0) - n; if (b[id] <= 0) delete b[id]; },
  forge(s, slot, i) {
    if (Forge.setWhy(s, slot, i)) return false;
    for (const [id, n] of Forge.sets[i].stones) Forge.take(s, id, n);
    Forge.raw(s).set[slot] = i + 1; return true;
  },
  awakenWhy(s, slot) {
    const lv = Forge.awakened(s, slot), tier = Forge.tierOf(s, slot);
    if (!tier) return 'Wear a piece first';
    if (lv >= Forge.awakenMax) return 'Fully awakened';
    if (lv >= Forge.awakenCap(tier)) return 'T' + (lv - 1) + ' to awaken';
    if (WonderGear.bagCount(s, 'awakenCore') < Forge.awakenCost(lv)) return 'Not enough Awakening Crystals';
    return '';
  },
  awaken(s, slot) {
    if (Forge.awakenWhy(s, slot)) return false;
    Forge.take(s, 'awakenCore', Forge.awakenCost(Forge.awakened(s, slot)));
    const f = Forge.raw(s); f.aw[slot] = (f.aw[slot] || 0) + 1; return true;
  },
  awakenStats(s, slot, lv = Forge.awakened(s, slot)) {
    const step = Forge.awakenStep(Forge.tierOf(s, slot), Forge.offense(slot)), out = {};
    for (const [k, n] of Object.entries(step)) out[k] = n * lv;
    return out;
  },
  bonus(s) {
    const b = {}, add = o => { for (const [k, n] of Object.entries(o)) b[k] = Math.round(((b[k] || 0) + n) * 100) / 100; };
    if (!s.forge) return b;   // the worn pieces come from WonderGear.state (a save without S.equipment wears the starter set)
    Forge.sets.forEach((set, i) => { const c = Forge.count(s, i); for (const need of [2, 4, 6]) if (c >= need) add(Forge.scaled(Forge.setBonus[need], set.scale)); });
    for (const x of WonderGear.slots) if (Forge.piece(s, x.id)) { add(Forge.awakenStats(s, x.id)); add(Forge.evoStats(s, x.id)); add(Forge.enchantStats(s, x.id)); add(Forge.deifyStats(s, x.id)); }
    return b;
  },
  // ---- Gear Evolution, Enchant, Deify (2026-12-01): three more slot systems, kept when the gear changes. ----
  // Evolution: stages I-X (cap = half the tier, rounded up); each stage adds `evoShare` of the worn piece's base stats.
  evoMax: 10, evoShare: .06,
  evoCap(tier) { return Math.min(Forge.evoMax, Math.ceil(tier / 2)); },
  evoCost(st) { return { ore: 4 + 3 * st, gold: 20000 * (st + 1) }; },
  evolved(s, slot) { return s.forge?.ev?.[slot] || 0; },
  evoWhy(s, slot) {
    const st = Forge.evolved(s, slot), tier = Forge.tierOf(s, slot), c = Forge.evoCost(st);
    if (!tier) return 'Wear a piece first';
    if (st >= Forge.evoMax) return 'Fully evolved';
    if (st >= Forge.evoCap(tier)) return 'Needs T' + (2 * st + 1) + ' gear';
    if (WonderGear.bagCount(s, 'evoOre') < c.ore) return 'Not enough Evolution Ore';
    if ((s.gold || 0) < c.gold) return 'Not enough gold';
    return '';
  },
  evolve(s, slot) {
    if (Forge.evoWhy(s, slot)) return false;
    const c = Forge.evoCost(Forge.evolved(s, slot)); Forge.take(s, 'evoOre', c.ore); s.gold -= c.gold;
    const f = Forge.raw(s); f.ev ??= {}; f.ev[slot] = (f.ev[slot] || 0) + 1; return true;
  },
  evoStats(s, slot, st = Forge.evolved(s, slot)) {
    const p = Forge.piece(s, slot), out = {}; if (!p || !st) return out;
    for (const [k, n] of Object.entries(WonderGear.detail(p).base)) out[k] = Math.round(n * Forge.evoShare * st * 100) / 100;
    return out;
  },
  // Enchant: three lines per slot, each a stat from the slot's pool with a quality grade; a reroll (Enchant Scroll, +1 per
  // locked line) redraws every unlocked line. Values follow the tier of the piece worn when the line was drawn.
  enchantPools: {
    offense: { attack: [30, 0], penetration: [10, 0], elementalAttack: [12, 0], crit: [.4, .05], critDamage: [1, .1], damageBonus: [.3, .04] },
    defense: { health: [350, 0], defense: [12, 0], elementalDefense: [10, 0], damageReduction: [.3, .04], critResistance: [.5, .05], dodge: [.4, .04] }
  },
  grades: [{ name: 'Common', color: '#8aa0ad', q: .45 }, { name: 'Rare', color: '#3f8fe0', q: .75 }, { name: 'Epic', color: '#a356e6', q: .93 }, { name: 'Legend', color: '#f0a020', q: 1.01 }],
  enchantLines: 3,
  lines(s, slot) { return s.forge?.en?.[slot] || []; },
  enchantCost(s, slot) { return 1 + Forge.lines(s, slot).filter(l => l[3]).length; },
  enchantWhy(s, slot) {
    if (!Forge.tierOf(s, slot)) return 'Wear a piece first';
    if (Forge.lines(s, slot).length && Forge.lines(s, slot).every(l => l[3])) return 'Unlock a line to reroll';
    if (WonderGear.bagCount(s, 'enchantScroll') < Forge.enchantCost(s, slot)) return 'Not enough Enchant Scrolls';
    return '';
  },
  enchantRoll(tier, offense, rng) {
    const pool = Forge.enchantPools[offense ? 'offense' : 'defense'], keys = Object.keys(pool), k = keys[Math.floor(rng() * keys.length) % keys.length];
    const q = rng(), g = Forge.grades.findIndex(x => q < x.q), [a, b] = pool[k];
    const v = b ? (a + b * tier) * (.5 + .5 * q) : a * tier * (.5 + .5 * q);
    return [k, Math.round(v * (b ? 100 : 1)) / (b ? 100 : 1), Math.max(0, g), false];
  },
  enchant(s, slot, rng = Math.random) {
    if (Forge.enchantWhy(s, slot)) return false;
    const tier = Forge.tierOf(s, slot), off = Forge.offense(slot), old = Forge.lines(s, slot);
    Forge.take(s, 'enchantScroll', Forge.enchantCost(s, slot));
    const f = Forge.raw(s); f.en ??= {};
    f.en[slot] = Array.from({ length: Forge.enchantLines }, (_, i) => old[i]?.[3] ? old[i] : Forge.enchantRoll(tier, off, rng));
    return true;
  },
  lock(s, slot, i) { const l = Forge.lines(s, slot)[i]; if (!l) return false; l[3] = !l[3]; return true; },
  enchantStats(s, slot) { const out = {}; for (const [k, v] of Forge.lines(s, slot)) out[k] = Math.round(((out[k] || 0) + v) * 100) / 100; return out; },
  // Deify: stages 1-5 for Divine Sparks; stage n needs Evolution 2n and Awakening 4n on the slot; each stage adds a
  // percentage to ATK (offense slots) or HP (defense slots) and DMG Bonus / DMG Reduction.
  deifyMax: 5, deifyCost: [1, 2, 3, 5, 8],
  deified(s, slot) { return s.forge?.de?.[slot] || 0; },
  deifyWhy(s, slot) {
    const st = Forge.deified(s, slot);
    if (!Forge.tierOf(s, slot)) return 'Wear a piece first';
    if (st >= Forge.deifyMax) return 'Fully deified';
    if (Forge.evolved(s, slot) < 2 * (st + 1)) return 'Needs Evolution ' + (2 * (st + 1));
    if (Forge.awakened(s, slot) < 4 * (st + 1)) return 'Needs Awakening +' + (4 * (st + 1));
    if (WonderGear.bagCount(s, 'divineSpark') < Forge.deifyCost[st]) return 'Not enough Divine Sparks';
    return '';
  },
  deify(s, slot) {
    if (Forge.deifyWhy(s, slot)) return false;
    Forge.take(s, 'divineSpark', Forge.deifyCost[Forge.deified(s, slot)]);
    const f = Forge.raw(s); f.de ??= {}; f.de[slot] = (f.de[slot] || 0) + 1; return true;
  },
  deifyStats(s, slot, st = Forge.deified(s, slot)) {
    if (!st) return {};
    return Forge.offense(slot) ? { attackPercent: 1.5 * st, damageBonus: .5 * st } : { healthPercent: 1.5 * st, damageReduction: .5 * st };
  },
  valid(f) {
    const slots = new Set(WonderGear.slots.map(x => x.id)), map = (o, max) => o === undefined || !!o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, n]) => slots.has(k) && Number.isInteger(n) && n >= 0 && n <= max);
    const keys = new Set([...Object.keys(Forge.enchantPools.offense), ...Object.keys(Forge.enchantPools.defense)]);
    const en = o => o === undefined || !!o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, a]) => slots.has(k) && Array.isArray(a) && a.length <= Forge.enchantLines &&
      a.every(l => Array.isArray(l) && l.length === 4 && keys.has(l[0]) && Number.isFinite(l[1]) && l[1] >= 0 && l[1] < 1e6 && Number.isInteger(l[2]) && l[2] >= 0 && l[2] < Forge.grades.length && typeof l[3] === 'boolean'));
    return f === undefined || !!f && typeof f === 'object' && map(f.set, Forge.sets.length) && map(f.aw, Forge.awakenMax) && map(f.ev, Forge.evoMax) && map(f.de, Forge.deifyMax) && en(f.en);
  }
};
globalThis.Forge = Forge;

// ---- FORGE_UI: Set and Awaken pages of the Forge room (light layout, CSS ".fg-*") --------------------------------
let fgSlot = 'bow', fgSet = 0;
// go() resets the Forge to its first page, so open it first and then switch.
function forgeGo(page, mode) { go('cityForge'); smithTab(page, mode); }
const fgStatLine = (k, n) => `<p><span>${WonderGear.labels[k] || k}</span><b>${WonderGear.percentKeys.has(k) ? n + '%' : fmt(Math.round(n))}</b></p>`;
function fgTile(s, slot, note, act) {
  const r = WonderGear, p = Forge.piece(s, slot), t = p ? r.catalog[p.template] : null, q = p ? r.gearRanks[r.gearRank(p)] : null;
  const name = t ? 'T' + t.tier + '·' + (r.slots.find(x => x.id === slot)?.name || slot) : r.slots.find(x => x.id === slot)?.name || slot;
  return `<button class="fg-card ${slot === fgSlot ? 'on' : ''}" onclick="${act}">${typeof denPlain === 'string' ? denPlain : ''}<small>${name}</small><span class="fg-tile" style="--q:${q ? q.color : '#9ab'}">${t ? gearArt(t) + '<b>T' + t.tier + '</b>' + (q.stars ? '<i>' + '★'.repeat(q.stars) + '</i>' : '') : '<em>Empty</em>'}</span><small class="${note[1] || ''}">${note[0]}</small></button>`;
}
function fgFrame(page, mode, body) {
  const icons = ['hud-forge', 'hud-gems', 'hud-gear', 'hud-reinforce', 'hud-rank'];
  const old = document.querySelector('.fg-rail')?.scrollLeft || 0;
  $('#main').innerHTML = `<section class="fg-room"><div class="fg-top"><button data-back aria-label="Back" onclick="go('home')">‹</button><b class="fg-title">Forge</b><span class="fg-chip">${uiIcon('gold')}${fmt(S.gold)}</span><span class="fg-chip">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>${body}
   <div class="fg-modes${smithPages[page].length < 2 ? ' one' : ''}">${smithPages[page].map(m => `<button class="${m === mode ? 'on' : ''}" onclick="smithTab('${page}','${m}')">${denPlain}${m}</button>`).join('')}</div>
   <div class="fg-nav">${Object.keys(smithPages).map((p, i) => `<button class="${p === page ? 'on' : ''}" onclick="smithTab('${p}')">${denPlain}${artImage(icons[i], '')}<span>${p}</span></button>`).join('')}</div></section>`;
  const rail = document.querySelector('.fg-rail'); if (rail) rail.scrollLeft = old;
}
function fgStone(id, have, need) { return `<span class="fg-stone">${bagIcon(id)}<b class="${have < need ? 'low' : ''}">${fmt(have)}/${need}</b></span>`; }
function forgeSetView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, i = fgSet, set = Forge.sets[i], piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null;
  const why = Forge.setWhy(S, fgSlot, i), forged = Forge.level(S, fgSlot) > i, count = Forge.count(S, i);
  const stones = set.stones.map(([id, n]) => fgStone(id, r.bagCount(S, id), n)).join('') + '<span class="fg-stone lock">🔒</span>'.repeat(Math.max(0, 3 - set.stones.length));
  const cols = [2, 4, 6].map(n => `<div class="fg-col ${count >= n ? 'act' : ''}"><h4>[${n} Pieces]</h4>${Object.entries(Forge.scaled(Forge.setBonus[n], set.scale)).map(([k, v]) => fgStatLine(k, v)).join('')}</div>`).join('');
  const btn = forged ? `<button class="fg-go done" disabled>${denPlain}Forged</button>` : why ? `<button class="fg-go off" disabled>${denPlain}Unforgeable</button>` : `<button class="fg-go" onclick="fgForge()">${denPlain}Forge</button>`;
  const rail = r.slots.map(x => { const w = Forge.setWhy(S, x.id, i); return fgTile(S, x.id, Forge.level(S, x.id) > i ? ['Forged', 'ok'] : w ? [w, w.startsWith('Not enough') ? 'warn' : 'bad'] : ['Can forge ' + set.name + ' Set', 'ok'], `fgSlot='${x.id}';forgeSetView()`); }).join('');
  fgFrame('Set', set.name + ' Set', `<div class="fg-orbit"><span class="fg-big" style="--q:${piece ? r.gearRanks[r.gearRank(piece)].color : '#9ab'}">${t ? gearArt(t) + '<b>T' + t.tier + '</b>' : '<em>Empty</em>'}</span></div>
   <div class="fg-stones">${stones}</div>
   <h3 class="fg-name">[${set.name}] Emperor Set <small>(${count}/6)</small></h3>
   <div class="fg-cols">${cols}</div>
   ${btn}${why && !forged ? `<p class="fg-why">${why}</p>` : ''}
   <p class="fg-note">◆ Changing or transferring gear keeps the set: it belongs to the slot, and no Set Stone is lost.</p>
   <div class="fg-rail">${rail}</div>`);
}
function fgForge() { if (Forge.forge(S, fgSlot, fgSet)) { save(); toast(Forge.sets[fgSet].name + ' Set forged on ' + (WonderGear.slots.find(x => x.id === fgSlot)?.name || fgSlot) + '.'); } forgeSetView(); }
function forgeAwakenView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, lv = Forge.awakened(S, fgSlot), why = Forge.awakenWhy(S, fgSlot);
  const now = Forge.awakenStats(S, fgSlot, lv), next = Forge.awakenStats(S, fgSlot, lv + 1);
  const rows = Object.keys(next).map(k => `<p><span>${r.labels[k] || k}</span><b>${fmt(now[k] || 0)}</b><i>➜</i><b class="up">${fmt(next[k])}</b></p>`).join('');
  const rail = r.slots.map(x => { const w = Forge.awakenWhy(S, x.id), a = Forge.awakened(S, x.id), cap = w.endsWith('to awaken') || w.startsWith('Wear'); return fgTile(S, x.id, cap ? [w, 'bad'] : ['Awakening +' + a, 'ok'], `fgSlot='${x.id}';forgeAwakenView()`); }).join('');
  fgFrame('Awaken', 'Awaken', `<div class="fg-orbit aw"><span class="fg-big" style="--q:${piece ? r.gearRanks[r.gearRank(piece)].color : '#9ab'}">${t ? gearArt(t) + '<b>T' + t.tier + '</b>' : '<em>Empty</em>'}</span><span class="fg-awlv">Awakening <b>+${lv}</b></span></div>
   <div class="fg-stones">${fgStone('awakenCore', r.bagCount(S, 'awakenCore'), Forge.awakenCost(lv))}</div>
   <h3 class="fg-name">Awaken Stat</h3><div class="fg-aw">${rows}</div>
   <p class="fg-note">◆ Changing gear keeps the Awaken level: it belongs to the slot. Cap: tier + 2 (at most ${Forge.awakenMax}).</p>
   ${why ? `<button class="fg-go off" disabled>${denPlain}${why === 'Not enough Awakening Crystals' ? 'Awaken' : why}</button><p class="fg-why">${why}</p>` : `<button class="fg-go" onclick="fgAwaken()">${denPlain}Awaken</button>`}
   <div class="fg-rail">${rail}</div>`);
}
function fgAwaken() { if (Forge.awaken(S, fgSlot)) { save(); toast('Awakening +' + Forge.awakened(S, fgSlot) + '.'); } forgeAwakenView(); }

// ---- Enhance page (2026-12-21): the old v301 Forge page was a dead mock-up (its button never worked) ---------------
// Enhancement belongs to the slot: the piece worn there takes it along when gear changes (enhanceSwap). Cap rises with the tier.
function fgEnhPiece(slot) { const eq = WonderGear.state(S), uid = eq.equipped[slot]; return eq.items.find(x => x.uid === uid) || null; }
function fgEnhWhy(e) {
  if (!e) return 'Wear a piece in this slot';
  const c = WonderGear.cost(e, 'enhance'); if (!c) return 'Max for T' + WonderGear.catalog[e.template].tier + ': Tier-up raises the cap';
  const m = WonderGear.state(S).materials || {};
  if ((S.gold || 0) < c.gold) return 'Not enough gold'; if ((m.stone || 0) < c.stone) return 'Not enough Enhancement Crystals';
  return '';
}
function forgeEnhanceView() {
  const r = WonderGear, e = fgEnhPiece(fgSlot), t = e ? r.catalog[e.template] : null, why = fgEnhWhy(e), cap = e ? r.enhanceCap(e) : 0;
  const c = e ? r.cost(e, 'enhance') : null, m = r.state(S).materials || {}, lv = e ? e.enhance || 0 : 0;
  const now = e ? r.detail(e).total : {}, next = e && c ? r.detail(Object.assign({}, e, { enhance: lv + 1 })).total : now;
  const crystal = r.materialDefs.find(x => x.id === 'stone');
  const stones = c ? `<span class="fg-stone">${equipmentIcon(crystal.icon)}<b class="${(m.stone || 0) < c.stone ? 'low' : ''}">${fmt(m.stone || 0)}/${c.stone}</b></span><span class="fg-stone">${uiIcon('gold')}<b class="${(S.gold || 0) < c.gold ? 'low' : ''}">${fmt(c.gold)}</b></span>` : '';
  const pct = cap ? Math.round(lv / cap * 100) : 0;
  const capNote = e && !c ? `<button class="fg-go" onclick="tierUpGo(${e.uid})">${denPlain}Tier-up</button><p class="fg-why">Enhancement is at the cap for T${t.tier}.</p>` : fgButton(why, 'Enhance', 'fgEnhance()');
  const rail = fgRail(id => { const p = fgEnhPiece(id), w = fgEnhWhy(p); return p ? ['+' + (p.enhance || 0) + ' / ' + r.enhanceCap(p), w ? (w.startsWith('Max') ? 'bad' : '') : 'ok'] : ['Empty', 'bad']; }, 'forgeEnhanceView');
  const any = r.slots.some(x => !fgEnhWhy(fgEnhPiece(x.id)));
  fgFrame('Forge', 'Enhance', `${fgBig(e, t, `<span class="fg-awlv">Enhance <b>+${lv}</b></span>`)}
   <div class="fg-enbar"><i style="width:${pct}%"></i><span>+${lv} / ${cap}</span></div>
   <div class="fg-stones">${stones}</div>
   <h3 class="fg-name">${t ? esc(t.name.replace(/ Ascendant \d+/, '')) : 'Empty slot'}</h3><div class="fg-aw">${e ? fgRows(now, next) : ''}</div>
   <p class="fg-note">◆ Enhancement belongs to the slot: a new piece takes it along.</p>
   <div class="fg-enrow">${capNote}${any ? `<button class="fg-all" onclick="fgEnhAll()">${denPlain}Enhance all</button>` : ''}</div>
   <div class="fg-rail">${rail}</div>`);
}
function fgEnhance() { const e = fgEnhPiece(fgSlot); if (e && WonderGear.perform(S, e.uid, 'enhance').ok) save(); forgeEnhanceView(); }
// Enhance all: raise the lowest worn piece first, again and again, while gold and crystals last.
function fgEnhAll() {
  let n = 0;
  for (let k = 0; k < 2000; k++) {
    const list = WonderGear.slots.map(x => fgEnhPiece(x.id)).filter(p => p && !fgEnhWhy(p)).sort((a, b) => (a.enhance || 0) - (b.enhance || 0));
    if (!list.length || !WonderGear.perform(S, list[0].uid, 'enhance').ok) break; n++;
  }
  if (n) { save(); toast('+' + n + ' enhance levels'); }
  forgeEnhanceView();
}

// ---- Gear Evolution, Enchant, Deify pages (2026-12-01) -------------------------------------------------------------
const FG_ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
function fgBig(piece, t, extra = '') {
  const r = WonderGear;
  return `<div class="fg-orbit aw"><span class="fg-big" style="--q:${piece ? r.gearRanks[r.gearRank(piece)].color : '#9ab'}">${t ? gearArt(t) + '<b>T' + t.tier + '</b>' : '<em>Empty</em>'}</span>${extra}</div>`;
}
function fgRows(now, next) {
  const r = WonderGear, keys = [...new Set([...Object.keys(now), ...Object.keys(next)])];
  const v = (k, n) => r.percentKeys.has(k) ? (Math.round(n * 100) / 100) + '%' : fmt(Math.round(n || 0));
  return keys.map(k => `<p><span>${r.labels[k] || k}</span><b>${v(k, now[k] || 0)}</b><i>➜</i><b class="up">${v(k, next[k] || 0)}</b></p>`).join('');
}
function fgButton(why, label, act) {
  return why ? `<button class="fg-go off" disabled>${denPlain}${label}</button><p class="fg-why">${why}</p>` : `<button class="fg-go" onclick="${act}">${denPlain}${label}</button>`;
}
function fgRail(note, view) { return WonderGear.slots.map(x => fgTile(S, x.id, note(x.id), `fgSlot='${x.id}';${view}()`)).join(''); }
function forgeEvoView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, st = Forge.evolved(S, fgSlot), why = Forge.evoWhy(S, fgSlot), c = Forge.evoCost(st);
  const max = st >= Forge.evoMax, rows = max ? fgRows(Forge.evoStats(S, fgSlot), Forge.evoStats(S, fgSlot)) : fgRows(Forge.evoStats(S, fgSlot), Forge.evoStats(S, fgSlot, st + 1));
  const pips = Array.from({ length: Forge.evoMax }, (_, i) => `<i class="${i < st ? 'on' : i < (t ? Forge.evoCap(t.tier) : 0) ? '' : 'lock'}"></i>`).join('');
  fgFrame('Awaken', 'Gear Evolution', `${fgBig(piece, t, `<span class="fg-awlv">Evolution <b>${FG_ROMAN[st]}</b></span>`)}
   <div class="fg-pips">${pips}</div>
   <div class="fg-stones">${fgStone('evoOre', r.bagCount(S, 'evoOre'), c.ore)}<span class="fg-stone">${uiIcon('gold')}<b class="${(S.gold || 0) < c.gold ? 'low' : ''}">${fmt(c.gold)}</b></span></div>
   <h3 class="fg-name">Evolution Stat <small>+${Math.round(Forge.evoShare * 100)}% of base stats per stage</small></h3><div class="fg-aw">${rows}</div>
   <p class="fg-note">◆ The stage belongs to the slot and works with any piece worn there. Cap: half the piece's tier (at most ${Forge.evoMax}).</p>
   ${fgButton(why, max ? 'Fully evolved' : 'Evolve', 'fgEvolve()')}
   <div class="fg-rail">${fgRail(id => { const w = Forge.evoWhy(S, id); return w && !w.startsWith('Not enough') ? [w, 'bad'] : ['Evolution ' + FG_ROMAN[Forge.evolved(S, id)], 'ok']; }, 'forgeEvoView')}</div>`);
}
function fgEvolve() { if (Forge.evolve(S, fgSlot)) { save(); toast('Evolution ' + FG_ROMAN[Forge.evolved(S, fgSlot)] + '!'); } forgeEvoView(); }
function forgeEnchantView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, lines = Forge.lines(S, fgSlot), why = Forge.enchantWhy(S, fgSlot), cost = Forge.enchantCost(S, fgSlot);
  const v = (k, n) => r.percentKeys.has(k) ? n + '%' : '+' + fmt(n);
  const rows = Array.from({ length: Forge.enchantLines }, (_, i) => { const l = lines[i]; if (!l) return `<div class="fg-line empty"><span>Line ${i + 1}</span><em>Not enchanted yet</em></div>`;
    const g = Forge.grades[l[2]]; return `<div class="fg-line" style="--g:${g.color}"><span class="fg-grade">${g.name}</span><b>${r.labels[l[0]] || l[0]}</b><em>${v(l[0], l[1])}</em><button class="fg-lock ${l[3] ? 'on' : ''}" onclick="fgLock(${i})" aria-pressed="${l[3]}">${denPlain}${l[3] ? '🔒 Locked' : 'Lock'}</button></div>`; }).join('');
  fgFrame('Awaken', 'Enchant', `${fgBig(piece, t, `<span class="fg-awlv">${lines.length ? 'Enchanted' : 'Enchant'}</span>`)}
   <div class="fg-stones">${fgStone('enchantScroll', r.bagCount(S, 'enchantScroll'), cost)}</div>
   <h3 class="fg-name">Enchant Lines <small>lock a line to keep it (+1 scroll each)</small></h3><div class="fg-lines">${rows}</div>
   <p class="fg-note">◆ Lines belong to the slot and keep their values when the gear changes; new lines follow the tier of the piece worn.</p>
   ${fgButton(why, lines.length ? 'Reroll' : 'Enchant', 'fgEnchant()')}
   <div class="fg-rail">${fgRail(id => { const n = Forge.lines(S, id).length, best = Math.max(-1, ...Forge.lines(S, id).map(l => l[2])); return !Forge.tierOf(S, id) ? ['Wear a piece first', 'bad'] : n ? [Forge.grades[best].name + ' best', 'ok'] : ['Not enchanted', 'warn']; }, 'forgeEnchantView')}</div>`);
}
function fgEnchant() { const had = Forge.lines(S, fgSlot).length; if (Forge.enchant(S, fgSlot)) { save(); const best = Math.max(...Forge.lines(S, fgSlot).map(l => l[2])); toast((had ? 'Rerolled' : 'Enchanted') + (best >= 2 ? ' · ' + Forge.grades[best].name + ' line!' : '.')); } forgeEnchantView(); }
function fgLock(i) { if (Forge.lock(S, fgSlot, i)) save(); forgeEnchantView(); }
function forgeDeifyView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, st = Forge.deified(S, fgSlot), why = Forge.deifyWhy(S, fgSlot), max = st >= Forge.deifyMax;
  const need = max ? '' : `<div class="fg-need"><span class="${Forge.evolved(S, fgSlot) >= 2 * (st + 1) ? 'ok' : ''}">Evolution ${FG_ROMAN[2 * (st + 1)]}</span><span class="${Forge.awakened(S, fgSlot) >= 4 * (st + 1) ? 'ok' : ''}">Awakening +${4 * (st + 1)}</span></div>`;
  const stars = Array.from({ length: Forge.deifyMax }, (_, i) => `<i class="${i < st ? 'on' : ''}">✦</i>`).join('');
  fgFrame('Awaken', 'Deify', `${fgBig(piece, t, `<span class="fg-awlv">Deify <b>${st}/${Forge.deifyMax}</b></span>`)}
   <div class="fg-divine">${stars}</div>
   <div class="fg-stones">${max ? '' : fgStone('divineSpark', r.bagCount(S, 'divineSpark'), Forge.deifyCost[st])}</div>${need}
   <h3 class="fg-name">Divine Stat</h3><div class="fg-aw">${fgRows(Forge.deifyStats(S, fgSlot), Forge.deifyStats(S, fgSlot, max ? st : st + 1))}</div>
   <p class="fg-note">◆ Each stage needs the slot evolved and awakened first. It belongs to the slot, like every Forge stage.</p>
   ${fgButton(why, max ? 'Fully deified' : 'Deify', 'fgDeify()')}
   <div class="fg-rail">${fgRail(id => { const w = Forge.deifyWhy(S, id), d = Forge.deified(S, id); return w && !w.startsWith('Not enough') && !w.startsWith('Fully') ? [w, 'bad'] : ['Deify ' + d + '/' + Forge.deifyMax, 'ok']; }, 'forgeDeifyView')}</div>`);
}
function fgDeify() { if (Forge.deify(S, fgSlot)) { save(); toast('Deify ' + Forge.deified(S, fgSlot) + '/' + Forge.deifyMax + ' · divine power awakens!'); } forgeDeifyView(); }
