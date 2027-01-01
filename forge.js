'use strict';
// Forge: Set and Awaken (user photos of the reference's Forge, 2026-11-27). Both belong to the equipment SLOT, so a
// new piece in the slot keeps them ("changing or transferring gears will not lose Set Stones", "changing gears inherits
// Awaken Level"). Optional save field S.forge {set:{slot:0-4}, aw:{slot:0-20}}. All numbers are placeholders.
// - Sets go in a chain Aurora -> Star -> Moon -> Sun. A slot's set level counts for a set only while the piece worn there
//   is Orange (2★) or finer and of the set's tier or higher. Bonuses at 2 / 4 / 6 pieces of a set, scaled per set.
// - Awaken: +1 level for Awakening Crystals; the cap follows the tier of the piece worn (tier + 2, at most 20).
const Forge = {
  sets: [
    { id: 'aurora', name: 'Aurora', tier: 4, scale: 1, stones: [['setAurora', 4]] },
    { id: 'star', name: 'Star', tier: 7, scale: 2.5, stones: [['setAurora', 4], ['setStar', 3]] },
    { id: 'moon', name: 'Moon', tier: 12, scale: 5, stones: [['setMoon', 3]] },
    { id: 'sun', name: 'Sun', tier: 16, scale: 9, stones: [['setMoon', 3], ['setSun', 2]] }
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
  // how near a line is to the best one this tier can give, in percent
  enchantShare(s, slot, l) {
    const p = Forge.piece(s, slot), ab = Forge.enchantPools.offense[l[0]] || Forge.enchantPools.defense[l[0]]; if (!p || !ab) return 0;
    const t = WonderGear.catalog[p.template].tier, best = ab[1] ? ab[0] + ab[1] * t : ab[0] * t; return Math.max(1, Math.min(100, Math.round(l[1] / best * 100)));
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

// ---- FORGE_UI ------------------------------------------------------------------------------------------------------
// The room (2027-01-01, user circled a huge empty frame and small things above it): like every page that shows something, the chosen piece is BIG on the scene, the ten worn ones stand left and right,
// below them one LOW golden frame: words to choose the page, what changes, costs and one painted button. CSS .frg-*.
let fgSlot = 'bow', fgSet = 0;
// go() resets the Forge to its first page, so open it first and then switch.
function forgeGo(page, mode) { go('cityForge'); smithTab(page, mode); }
const fgStatLine = (k, n) => `<p><span>${k === 'penetration' ? 'ARP' : (WonderGear.labels[k] || k).replace(' Bonus', '')}</span><b>${WonderGear.percentKeys.has(k) ? '+' + n + '%' : fmt(Math.round(n))}</b></p>`;
function fgTile(s, slot, note, act, off) {
  const r = WonderGear, p = Forge.piece(s, slot), on = slot === fgSlot && !off, t = p ? r.catalog[p.template] : null, q = p ? r.gearRanks[r.gearRank(p)] : null, name = (r.slots.find(x => x.id === slot)?.name || slot).replace(/^\w+ Ring$/, 'Ring');
  return `<button class="twg-t frg-t ${on ? 'on' : ''}" style="--rarity:${q ? q.color : '#a9b3c4'}" aria-label="${name}" aria-pressed="${on}" onclick="${act}">${denPlain}${t ? gearArt(t) + starPips(q.stars) : ''}<em class="${note[1] || ''}">${note[0]}</em></button>`;
}
let fgPop = 0;   // the piece swells once after something was done to it: no message is needed
// What follows a press (2027-01-01, user's photos): the winged hammer (or a star of light) strikes the piece and what it gained flies up. fgFx = [kind, lines] for the next drawing only.
let fgFx = null;
const fgPower = () => WonderGear.stats(S).power;
function fgDiff(a, b) { const r = WonderGear; return Object.keys(b).map(k => [k, (b[k] || 0) - (a[k] || 0)]).filter(x => x[1] > .005).slice(0, 3).map(([k, n]) => `${k === 'penetration' ? 'ARP' : (r.labels[k] || k).replace(' Bonus', '')} +${r.percentKeys.has(k) ? Math.round(n * 100) / 100 + '%' : fmt(Math.round(n))}`); }
function fgDo(act, view, read, kind = 'ham') {
  const a = read ? read() : fgPower();
  if (act()) { save(); fgPop = 1; const b = read ? read() : fgPower(); fgFx = [kind, read ? fgDiff(a, b) : b > a ? ['Power +' + fgShort(Math.round(b - a))] : []]; if (typeof WowAudio !== 'undefined') WowAudio.sfx(kind === 'ham' ? 'forge' : 'prism'); }
  view();
}
const fgFxHtml = () => fgFx ? `<div class="frg-fx ${fgFx[0]}" style="--frg-fx:url('${artPath('forge-strike')}')"><i class="bst"></i>${fgFx[0] === 'ham' ? '<i class="hm"></i>' : ''}<p>${fgFx[1].map((x, i) => `<b style="--d:${i}">${x}</b>`).join('')}</p></div>` : '';
const FG_WORD = { 'Gear Evolution': 'Evolve' };
// o = { mid (big thing), head (what is done here, in big letters), stats, body, costs, btn, more, why }; rail = ten tiles or null
const fgStep = (what, a, b) => `${what} <b>${a}</b>${b === undefined || b === '' ? '' : ` <i class="tri"></i> <b class="up">${b}</b>`}`;
function fgFrame(page, mode, o, rail = null) {
  const icons = ['hud-forge', 'hud-gems', 'hud-gear', 'hud-reinforce', 'hud-rank'], tabs = smithPages[page], half = rail ? Math.ceil(rail.length / 2) : 0;
  gmLobby({ id: 'frg twg gml-side', title: 'Forge', rib: 1, bg: 'room-workshop', back: "go('home')", top: [[uiIcon('gold'), fgBank(S.gold)], [uiIcon('pearl'), fgBank(S.pearls || 0)], [uiIcon('prism'), fgBank(S.scales || 0)]],
    pic: `<div class="frg-sc">${rail ? `<div class="frg-side">${rail.slice(0, half).join('')}</div>` : ''}<div class="frg-mid${fgPop ? ' pop' : ''}">${o.mid}${fgFxHtml()}</div>${rail ? `<div class="frg-side">${rail.slice(half).join('')}</div>` : ''}</div>`,
    frame: [tabs.length > 1 ? gmlTabs(tabs.map(m => [FG_WORD[m] || m.replace(/ Set$/, ''), `smithTab('${page}','${m}')`, m === mode])) : '', `<h2 class="frg-h">${o.head}</h2>`, o.body || '', o.stats ? `<div class="frg-st">${o.stats}</div>` : '', o.btn ? `<div class="gml-go frg-go"><span class="frg-c">${o.costs || ''}</span>${o.btn}<span class="frg-r">${o.more || ''}</span></div>` : '', o.why || ''],
    barHtml: `<div class="fg-nav">${Object.keys(smithPages).map((p, i) => `<button class="${p === page ? 'on' : ''}" onclick="smithTab('${p}')">${denPlain}${artImage(icons[i], '')}<span>${p}</span></button>`).join('')}</div>` }); fgPop = 0; fgFx = null;
}
const fgShort = n => n < 10000 ? fmt(n) : n < 1e6 ? Math.floor(n / 1000) + 'K' : (Math.floor(n / 1e5) / 10) + 'M';
const fgBank = n => n < 1e6 ? fmt(n) : fgShort(n);
const fgCost = (pic, have, need) => `<span class="frg-cost"><span class="twg-t">${pic}</span><b class="${have < need ? 'low' : ''}">${fgShort(have)}<i>/${fgShort(need)}</i></b></span>`;
function fgStone(id, have, need) { return `<span class="fg-tap" role="button" onclick="bagOpen('i:${id}')">${fgCost(bagIcon(id), have, need)}</span>`; }
function forgeSetView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, i = fgSet, set = Forge.sets[i], piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null;
  const why = Forge.setWhy(S, fgSlot, i), forged = Forge.level(S, fgSlot) > i, count = Forge.count(S, i);
  const stones = set.stones.map(([id, n]) => fgStone(id, r.bagCount(S, id), n)).join('');
  const cols = [2, 4, 6].map(n => `<div class="${count >= n ? 'act' : ''}"><h4>${n} pieces${count >= n ? '<s></s>' : ''}</h4>${Object.entries(Forge.scaled(Forge.setBonus[n], set.scale)).map(([k, v]) => fgStatLine(k, v)).join('')}</div>`).join('');
  const rail = r.slots.map(x => { const w = Forge.setWhy(S, x.id, i); return fgTile(S, x.id, Forge.level(S, x.id) > i ? ['Forged', 'ok'] : w ? [fgWhyShort(w), w.startsWith('Not enough') ? 'warn' : 'bad'] : ['Ready', 'ok'], `fgSlot='${x.id}';forgeSetView()`); });
  fgFrame('Set', set.name + ' Set', { mid: fgBig(piece, t), head: fgStep(set.name + ' Set', Math.min(6, count) + '/6') , body: `<div class="frg-cols">${cols}</div>`, costs: forged ? '' : stones, ...(forged ? { btn: fgPlay('Forged', '', 1) } : fgButton(why, 'Forge', 'fgForge()')) }, rail);
}
// one or two words for a tile; the full reason stands under the button
function fgWhyShort(w) { const t = /T(\d+)/.exec(w), f = /forge (\w+) Set/.exec(w); return w.startsWith('Not enough') ? 'No stones' : w.startsWith('Wear') ? 'Empty' : f ? f[1] + ' first' : t && !/Orange/.test(w) ? 'Needs T' + t[1] : /Orange/.test(w) ? 'T' + t[1] + ' 2★' : 'Not yet'; }
function fgForge() { fgDo(() => Forge.forge(S, fgSlot, fgSet), forgeSetView); }
function forgeAwakenView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, lv = Forge.awakened(S, fgSlot), why = Forge.awakenWhy(S, fgSlot);
  const now = Forge.awakenStats(S, fgSlot, lv), next = Forge.awakenStats(S, fgSlot, lv + 1);
  const rows = fgRows(now, next);
  const rail = r.slots.map(x => { const w = Forge.awakenWhy(S, x.id), a = Forge.awakened(S, x.id); return fgTile(S, x.id, ['+' + a, w ? '' : 'ok'], `fgSlot='${x.id}';forgeAwakenView()`); });
  fgFrame('Awaken', 'Awaken', { mid: fgBig(piece, t), head: fgStep('Awaken ' + fgName(t), '+' + lv, '+' + (lv + 1)), stats: rows, costs: fgStone('awakenCore', r.bagCount(S, 'awakenCore'), Forge.awakenCost(lv)), ...fgButton(why, 'Awaken', 'fgAwaken()') }, rail);
}
function fgAwaken() { fgDo(() => Forge.awaken(S, fgSlot), forgeAwakenView, () => Forge.awakenStats(S, fgSlot), 'star'); }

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
  const costs = c ? fgCost(equipmentIcon(crystal.icon), m.stone || 0, c.stone) + fgCost(uiIcon('gold'), S.gold || 0, c.gold) : '';
  const btn = e && !c ? { btn: fgPlay('Tier-up', "smithTab('Forge','Tier-up')"), why: `<p class="frg-why"><span>At the cap for T${t.tier}</span></p>` } : fgButton(why, 'Enhance', 'fgEnhance()');
  const rail = r.slots.map(x => { const p = fgEnhPiece(x.id), w = fgEnhWhy(p); return fgTile(S, x.id, p ? ['+' + (p.enhance || 0), w ? '' : 'ok'] : ['Empty', 'bad'], `fgSlot='${x.id}';forgeEnhanceView()`); });
  const any = r.slots.some(x => !fgEnhWhy(fgEnhPiece(x.id)));
  // only what this level changes; percent lines that stay the same would be noise
  const grow = Object.keys(next).filter(k => (next[k] || 0) !== (now[k] || 0)), pick = o => Object.fromEntries((grow.length ? grow : Object.keys(now)).map(k => [k, o[k] || 0]));
  fgFrame('Forge', 'Enhance', { mid: fgBig(e, t), head: fgStep('Enhance ' + fgName(t), '+' + lv, c ? '+' + (lv + 1) : ''), stats: e ? fgRows(pick(now), pick(next)) : '', costs, ...btn, more: `<button class="gml-2" ${any ? '' : 'disabled'} onclick="fgEnhAll()">${denPlain}<span>Enhance all</span></button>` }, rail);
}
function fgEnhance() { const e = () => fgEnhPiece(fgSlot); if (e()) fgDo(() => WonderGear.perform(S, e().uid, 'enhance').ok, forgeEnhanceView, () => WonderGear.detail(e()).total); }
// Enhance all: raise the lowest worn piece first, again and again, while gold and crystals last.
function fgEnhAll() { fgDo(fgEnhMany, forgeEnhanceView); }
function fgEnhMany() {
  let n = 0;
  for (let k = 0; k < 2000; k++) {
    const list = WonderGear.slots.map(x => fgEnhPiece(x.id)).filter(p => p && !fgEnhWhy(p)).sort((a, b) => (a.enhance || 0) - (b.enhance || 0));
    if (!list.length || !WonderGear.perform(S, list[0].uid, 'enhance').ok) break; n++;
  }
  return n > 0;
}

// ---- Gear Evolution, Enchant, Deify pages (2026-12-01) -------------------------------------------------------------
const FG_ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const fgName = t => t ? esc(t.name.replace(/ Ascendant \d+/, '')) : 'Empty slot';
function fgBig(piece, t) { const r = WonderGear, q = piece ? r.gearRanks[r.gearRank(piece)] : null; return `<span class="twg-t frg-big" style="--rarity:${q ? q.color : '#a9b3c4'}">${t ? gearArt(t) + `<b>T${t.tier}</b>` + starPips(q.stars) : ''}</span>`; }
function fgRows(now, next) {
  const r = WonderGear, keys = [...new Set([...Object.keys(now), ...Object.keys(next)])];
  const v = (k, n) => r.percentKeys.has(k) ? (Math.round(n * 100) / 100) + '%' : fmt(Math.round(n || 0));
  const grow = keys.filter(k => v(k, now[k] || 0) !== v(k, next[k] || 0));   // a line that does not change says nothing
  return (grow.length ? grow : keys).map(k => `<p><span>${r.labels[k] || k}</span><b>${v(k, now[k] || 0)}</b><i class="tri"></i><b class="up">${v(k, next[k] || 0)}</b></p>`).join('');
}
// which item a "Not enough ..." reason is about
function fgMiss(w) { return /set stones/.test(w) ? Forge.sets[fgSet].stones.find(([id, n]) => WonderGear.bagCount(S, id) < n)?.[0] : /Awakening Crystals/.test(w) ? 'awakenCore' : /Evolution Ore/.test(w) ? 'evoOre' : /Enchant Scrolls/.test(w) ? 'enchantScroll' : /Divine Sparks/.test(w) ? 'divineSpark' : /Enhancement/.test(w) ? 'stone' : /gold/.test(w) ? 'gold' : ''; }
const fgPlay = (text, act, off) => `<button class="gml-play${off ? ' off' : ''}" ${off ? 'disabled' : ''} onclick="${act}">${denPlain}<b>${text}</b></button>`;
function fgButton(why, label, act) { return { btn: fgPlay(label, act, !!why), why: why ? whyGet(why, fgMiss(why), 'frg-why') : '' }; }
function fgRail(note, view) { return WonderGear.slots.map(x => fgTile(S, x.id, note(x.id), `fgSlot='${x.id}';${view}()`)); }
function forgeEvoView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, st = Forge.evolved(S, fgSlot), why = Forge.evoWhy(S, fgSlot), c = Forge.evoCost(st);
  const max = st >= Forge.evoMax, rows = max ? fgRows(Forge.evoStats(S, fgSlot), Forge.evoStats(S, fgSlot)) : fgRows(Forge.evoStats(S, fgSlot), Forge.evoStats(S, fgSlot, st + 1));
  fgFrame('Awaken', 'Gear Evolution', { mid: fgBig(piece, t), head: fgStep('Evolve ' + fgName(t), FG_ROMAN[st], max ? '' : FG_ROMAN[st + 1]), stats: rows, costs: max ? '' : fgStone('evoOre', r.bagCount(S, 'evoOre'), c.ore) + fgCost(uiIcon('gold'), S.gold || 0, c.gold), ...fgButton(why, max ? 'Evolved' : 'Evolve', 'fgEvolve()') },
    fgRail(id => { const w = Forge.evoWhy(S, id); return [FG_ROMAN[Forge.evolved(S, id)], w ? '' : 'ok']; }, 'forgeEvoView'));
}
function fgEvolve() { fgDo(() => Forge.evolve(S, fgSlot), forgeEvoView, () => Forge.evoStats(S, fgSlot)); }
function forgeEnchantView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, lines = Forge.lines(S, fgSlot), why = Forge.enchantWhy(S, fgSlot), cost = Forge.enchantCost(S, fgSlot);
  const v = (k, n) => '+' + (r.percentKeys.has(k) ? n + '%' : fmt(n));
  // a line is read at a glance: what it gives, how near it is to the best one possible on this tier, whether it is kept
  const rows = Array.from({ length: Forge.enchantLines }, (_, i) => { const l = lines[i]; if (!l) return `<p class="none"><span>Line ${i + 1}</span><s></s></p>`;
    const g = Forge.grades[l[2]], q = Forge.enchantShare(S, fgSlot, l); return `<p style="--g:${g.color};--q:${q}%"><span>${r.labels[l[0]] || l[0]} <b>${v(l[0], l[1])}</b></span><u>${q}%</u><s></s><button class="frg-lk ${l[3] ? 'on' : ''}" aria-label="${l[3] ? 'Let it go' : 'Keep this line, one more scroll'}" aria-pressed="${l[3]}" onclick="fgLock(${i})">${denPlain}${wico('lock')}<b>${l[3] ? 'Kept' : 'Keep'}</b></button></p>`; }).join('');
  fgFrame('Awaken', 'Enchant', { mid: fgBig(piece, t), head: fgStep('Enchant ' + fgName(t), ''), body: `<div class="frg-ln${fgPop ? ' pop-ln' : ''}">${rows}</div>`, costs: fgStone('enchantScroll', r.bagCount(S, 'enchantScroll'), cost), ...fgButton(why, lines.length ? 'Reroll' : 'Enchant', 'fgEnchant()') },
    fgRail(id => { const L = Forge.lines(S, id); return L.length ? [Math.round(L.reduce((n, l) => n + Forge.enchantShare(S, id, l), 0) / L.length) + '%', 'ok'] : ['', '']; }, 'forgeEnchantView'));
}
function fgEnchant(ok) {
  const good = Forge.lines(S, fgSlot).filter(l => l[2] >= 2 && !l[3]);
  if (good.length && !ok) return sureAsk('Reroll these lines?', [['lose', good.map(l => `${Forge.grades[l[2]].name} ${WonderGear.labels[l[0]] || l[0]}`).join(', ') + '.'], ['know', 'A locked line stays (+1 scroll).']], 'Reroll', () => fgEnchant(true));
  fgDo(() => Forge.enchant(S, fgSlot), forgeEnchantView, () => ({}), 'star'); }
function fgLock(i) { if (Forge.lock(S, fgSlot, i)) save(); forgeEnchantView(); }
function forgeDeifyView() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const r = WonderGear, piece = Forge.piece(S, fgSlot), t = piece ? r.catalog[piece.template] : null, st = Forge.deified(S, fgSlot), why = Forge.deifyWhy(S, fgSlot), max = st >= Forge.deifyMax;
  const need = max ? '' : `<p class="frg-need"><span class="${Forge.evolved(S, fgSlot) >= 2 * (st + 1) ? 'ok' : ''}">Evolution ${FG_ROMAN[2 * (st + 1)]}</span><span class="${Forge.awakened(S, fgSlot) >= 4 * (st + 1) ? 'ok' : ''}">Awakening +${4 * (st + 1)}</span></p>`, b = fgButton(why, max ? 'Divine' : 'Deify', 'fgDeify()');
  if (/^Needs? /.test(why)) b.why = need;   // both conditions at a glance instead of one after another
  fgFrame('Awaken', 'Deify', { mid: fgBig(piece, t), head: fgStep('Deify ' + fgName(t), st, max ? '' : st + 1), stats: fgRows(Forge.deifyStats(S, fgSlot), Forge.deifyStats(S, fgSlot, max ? st : st + 1)), costs: max ? '' : fgStone('divineSpark', r.bagCount(S, 'divineSpark'), Forge.deifyCost[st]), ...b },
    fgRail(id => { const w = Forge.deifyWhy(S, id); return [Forge.deified(S, id) + '/' + Forge.deifyMax, w ? '' : 'ok']; }, 'forgeDeifyView'));
}
function fgDeify() { fgDo(() => Forge.deify(S, fgSlot), forgeDeifyView, () => Forge.deifyStats(S, fgSlot), 'star'); }
