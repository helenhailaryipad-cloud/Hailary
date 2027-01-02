'use strict';
// Starlight Grace (2026-12-02): a thank-you for every real-money top-up (the reference's "gratitude for every top-up"
// constellation, own names, art and wording). Seven ice-blue emblems around a winged star guardian: six outer virtues
// on a circle and Radiance in the centre. Every real purchase (`Topup.grant`, the Raccoon’s Nook's `Rites.cashGrant`,
// `sweepVipGrant`) pays Grace Sigils by its price (`pay`): 1 / 2 / 3 random outer sigils (+ a Radiance chance) / 4 + one
// Radiance Sigil. One sigil of an emblem's OWN kind raises it one level (`up`); level 0 = not active, level 1 activates it.
// Outer emblem n: a flat stat `base * (n + 1)` and a percent `mul * (n + 7)` (percent of the hero's stat, through the same
// keys stats() already multiplies: attackPercent / healthPercent / defensePercent and the new penetrationPercent).
// Radiance n: DMG Bonus .3n + 1.2 %, HP Bonus .5n + 1.5 %, Crit DMG n + 9 %; level L needs every outer emblem at 2L - 1.
// All emblems count through `Grace.bonus` in stats() (gear-data.js). Optional save `S.grace {lv:{a..g:n}, it:{a..g:n}}`
// (`Grace.valid`). Payment is NOT connected, so sigils stay at 0 for now (a `?debug=1` helper grants test top-ups).
// Rules first (pure), UI below GRACE_UI. All numbers are placeholders.
const Grace = {
  keys: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  outer: ['a', 'b', 'c', 'd', 'e', 'f'],
  maxOuter: 20, maxCore: 10,
  costPer: 1,                               // sigils of the emblem's own kind per level
  coreGate: L => 2 * L - 1,                 // Radiance level L needs every outer emblem at this level
  // price bands of one purchase (EUR, below `under`): random outer sigils, Radiance sigils, chance of one more Radiance
  pay: [{ under: 5, outer: 1, core: 0, chance: 0 }, { under: 20, outer: 2, core: 0, chance: 0 },
    { under: 50, outer: 3, core: 0, chance: .25 }, { under: Infinity, outer: 4, core: 1, chance: 0 }],
  // emblems; pos = [x %, y %] in the sky; flat [key, base], pct [key, mul] (outer) or core stats [key, per level, at 0]
  list: [
    { k: 'a', id: 'faith', name: 'Faith', pos: [50, 12], flat: ['health', 4000], pct: ['healthPercent', 1], text: 'Trust that the sky keeps every promise.' },
    { k: 'b', id: 'valor', name: 'Valor', pos: [82, 27], flat: ['attack', 200], pct: ['attackPercent', 1], text: 'The courage to step first into the storm.' },
    { k: 'c', id: 'insight', name: 'Insight', pos: [82, 55], flat: ['health', 4000], pct: ['attackPercent', 1], text: 'Eyes that read the stars and the hearts of friends.' },
    { k: 'd', id: 'patience', name: 'Patience', pos: [50, 69], flat: ['attack', 200], pct: ['healthPercent', 1], text: 'A seed that waits for spring and never doubts it.' },
    { k: 'e', id: 'resolve', name: 'Resolve', pos: [18, 55], flat: ['defense', 200], pct: ['defensePercent', 2], text: 'The mountain does not bow to the wind.' },
    { k: 'f', id: 'kindness', name: 'Kindness', pos: [18, 27], flat: ['penetration', 200], pct: ['penetrationPercent', 2], text: 'Open hands that lift others up the sky road.' },
    { k: 'g', id: 'radiance', name: 'Radiance', pos: [50, 40], core: [['damageBonus', .3, 1.2], ['healthPercent', .5, 1.5], ['critDamage', 1, 9]], text: 'The guardian\'s own star, lit by every other virtue.' }
  ],
  pct: new Set(['attackPercent', 'healthPercent', 'defensePercent', 'penetrationPercent', 'damageBonus', 'critDamage']),
  labels: { health: 'HP', attack: 'ATK', defense: 'DEF', penetration: 'ARP', healthPercent: 'Base HP', attackPercent: 'Base ATK', defensePercent: 'Base DEF', penetrationPercent: 'Base ARP', damageBonus: 'DMG Bonus', critDamage: 'Crit DMG' },
  get(k) { return this.list.find(e => e.k === k || e.id === k) || null; },
  max(k) { return k === 'g' ? this.maxCore : this.maxOuter; },
  sigil(k) { const e = this.get(k); return e ? e.name + ' Sigil' : ''; },
  obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  level(s, k) { const n = this.obj(this.obj(s?.grace).lv)[k]; return Number.isInteger(n) && n > 0 ? Math.min(n, this.max(k)) : 0; },
  have(s, k) { const n = this.obj(this.obj(s?.grace).it)[k]; return Number.isInteger(n) && n > 0 ? n : 0; },
  data(s) {
    const v = s.grace && typeof s.grace === 'object' && !Array.isArray(s.grace) ? s.grace : {};
    v.lv = this.obj(v.lv); v.it = this.obj(v.it); s.grace = v; return v;
  },
  round(k, v) { return this.pct.has(k) ? Math.round(v * 100) / 100 : Math.round(v); },
  // the stats of emblem k at level n (none at level 0)
  stats(k, n) {
    const e = this.get(k), o = {};
    if (!e || !(n > 0)) return o;
    if (e.core) { for (const [key, per, at0] of e.core) o[key] = this.round(key, per * n + at0); return o; }
    o[e.flat[0]] = this.round(e.flat[0], e.flat[1] * (n + 1));
    o[e.pct[0]] = this.round(e.pct[0], (o[e.pct[0]] || 0) + e.pct[1] * (n + 7));
    return o;
  },
  // '' when emblem k can be raised now, otherwise why not
  why(s, k) {
    const e = this.get(k); if (!e) return 'Unknown emblem.';
    const n = this.level(s, e.k);
    if (n >= this.max(e.k)) return 'Highest level reached.';
    if (e.k === 'g') { const need = this.coreGate(n + 1), low = this.outer.filter(x => this.level(s, x) < need); if (low.length) return 'Raise every outer emblem to Lv.' + need + ' first (' + low.map(x => this.get(x).name).join(', ') + ').'; }
    if (this.have(s, e.k) < this.costPer) return 'Needs ' + this.costPer + ' ' + this.sigil(e.k) + ': every top-up brings sigils.';
    return '';
  },
  can(s, k) { return !this.why(s, k); },
  up(s, k) {
    const e = this.get(k); if (!e || this.why(s, e.k)) return null;
    const v = this.data(s); v.it[e.k] = this.have(s, e.k) - this.costPer; if (!v.it[e.k]) delete v.it[e.k];
    v.lv[e.k] = this.level(s, e.k) + 1; return { k: e.k, level: v.lv[e.k] };
  },
  total(s) { return this.keys.reduce((t, k) => t + this.level(s, k), 0); },
  active(s) { return this.keys.filter(k => this.level(s, k) > 0).length; },
  bonus(s) {
    const b = {};
    for (const k of this.keys) for (const [key, v] of Object.entries(this.stats(k, this.level(s, k)))) b[key] = this.round(key, (b[key] || 0) + v);
    return b;
  },
  first(s) { return this.keys.find(k => this.can(s, k)) || ''; },
  due(s) { try { return !!this.first(s); } catch { return false; } },
  band(eur) { return this.pay.find(p => eur < p.under) || this.pay[this.pay.length - 1]; },
  // the thank-you of one real purchase of `eur`: puts the sigils into S.grace.it and returns {k: n}
  thank(s, eur, rng = Math.random) {
    if (!(eur > 0)) return {};
    const p = this.band(eur), got = {}, v = this.data(s), add = (k, n = 1) => { got[k] = (got[k] || 0) + n; v.it[k] = this.have(s, k) + n; };
    for (let i = 0; i < p.outer; i++) add(this.outer[Math.min(5, Math.floor(rng() * 6))]);
    if (p.core) add('g', p.core);
    if (p.chance && rng() < p.chance) add('g');
    return got;
  },
  // what a purchase of `eur` brings, as words (for price cards)
  promise(eur) {
    const p = this.band(eur);
    return p.outer + ' random Grace Sigil' + (p.outer > 1 ? 's' : '') + (p.core ? ' + ' + p.core + ' Radiance Sigil' : p.chance ? ' + a ' + Math.round(p.chance * 100) + '% chance at a Radiance Sigil' : '');
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const map = (o, ok) => o === undefined || (!!o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, n]) => this.keys.includes(k) && Number.isInteger(n) && ok(k, n)));
    if (!(map(v.lv, (k, n) => n >= 0 && n <= this.max(k)) && map(v.it, (k, n) => n >= 0 && n <= 1e6))) return false;
    // Radiance (g) at level L needs every outer emblem at coreGate(L) or more
    const lv = v.lv || {}, g = lv.g || 0;
    return !g || this.outer.every(x => (lv[x] || 0) >= this.coreGate(g));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Grace = Grace;

// ---------------------------------------------------------------------------------------------------- GRACE_UI
// Screen `grace`: the night sky with the constellation guardian, seven emblems on a circle (name pill + Lv, a soft static
// ring on the chosen one, a red dot where a sigil can raise it), the campfire glade, and a light panel: chosen emblem,
// stats now -> next, its sigil have / need, Enhance. Ways in: the Bag's seal tile (tooltip card `graceTip`), the home
// Power Up row, the Prism Bazaar's Prisms tab.
let graceSel = 'a', graceFrom = 'home';
const GR_ORDER = 'abcdefg';
const grCell = (n, cols, rows) => `background-position:${(n % cols) / (cols - 1) * 100}% ${Math.floor(n / cols) / (rows - 1) * 100}%`;
function graceEmblem(k, cls = '') { return `<i class="gr-emb ${cls}" style="--gr-e:url('${artPath('grace-emblems')}');${grCell(GR_ORDER.indexOf(k), 4, 2)}"></i>`; }
function graceSigilIcon(k, cls = '') { return `<i class="gr-sig ${cls}" style="--gr-s:url('${artPath('grace-sigils')}');${grCell(GR_ORDER.indexOf(k), 4, 2)}"></i>`; }
function graceVal(k, v) { return Grace.pct.has(k) ? (+v).toFixed(2).replace(/\.?0+$/, '') + '%' : fmt(v); }
function graceLabel(k, key) { return k === 'g' && key === 'healthPercent' ? 'HP Bonus' : Grace.labels[key] || key; }
function graceLines(k, n) { return Object.entries(Grace.stats(k, n)).map(([key, v]) => `<span><small>${graceLabel(k, key)}</small><b>+${graceVal(key, v)}</b></span>`).join(''); }
function graceOpen(from, k) {
  graceFrom = from || 'home';
  if (k && Grace.get(k)) graceSel = Grace.get(k).k; else if (Grace.first(S)) graceSel = Grace.first(S);
  if (typeof $ === 'function' && $('#modal')?.open) $('#modal').close();
  go('grace');
}
function graceBack() { go(graceFrom === 'bag' ? 'cityBag' : graceFrom === 'topup' ? 'topup' : 'home'); }
function gracePick(k) { graceSel = k; showGrace(); }
// The winged guardian of stars is the page; her seven emblems shine around her, below only the chosen one (2027-01-01, kitRoom).
const GR_AT = { a: [50, 17], b: [83, 27], c: [85, 66], d: [50, 83], e: [15, 66], f: [17, 27], g: [50, 50] };
function showGrace() {
  if (!Grace.get(graceSel)) graceSel = 'a';
  const e = Grace.get(graceSel), n = Grace.level(S, e.k), full = n >= Grace.max(e.k), why = Grace.why(S, e.k), have = Grace.have(S, e.k), low = !full && !/^Raise/.test(why) && have < Grace.costPer;
  const pic = Grace.list.map(x => { const lv = Grace.level(S, x.k); return kitThing(gmlCell('grace-emblems', 4, 2, GR_ORDER.indexOf(x.k)), x.name, lv ? 'Lv. ' + lv : '', ...GR_AT[x.k], `gracePick('${x.k}')`, { cls: 'gr-node', on: x.k === e.k, dim: !lv, mk: Grace.can(S, x.k) }); }).join('');
  const debug = typeof wowTestPay === 'function' && wowTestPay() && !(typeof S === 'object' && S.test);
  kitRoom({ id: 'grace', cls: 'gr-room', title: 'Starlight Grace', bg: 'grace-bg', back: 'graceBack()', pic,
    frame: [full ? kitHead(e.name, 'Lv. ' + n) : kitHead(e.name, 'Lv. ' + n, n + 1), kitStats(Grace.stats(e.k, Math.max(n, full ? n : 0)), full ? null : Grace.stats(e.k, n + 1)),
      full ? '<p class="gml-line">The highest level</p>' : /^Raise/.test(why) ? `<p class="gml-line">First raise the other six to Lv. ${Grace.coreGate(n + 1)}</p>` : '',
      full ? '' : `<div class="gml-go frg-go"><span class="frg-c">${fgCost(gmlCell('grace-sigils', 4, 2, GR_ORDER.indexOf(e.k)), have, Grace.costPer)}</span><button class="gml-play${why && !low ? ' off' : ''}" ${why ? '' : 'data-mk="1"'} onclick="${low ? "go('topup')" : why ? kitOff(why) : `graceUp('${e.k}')`}">${denPlain}<b>${low ? 'Top-up' : n ? 'Raise' : 'Wake'}</b></button>${debug && new URLSearchParams(location.search).get('debug') === '1' ? gmlSide(wico('gift'), 'Test', 'graceDebugTopup(25)') : '<i></i>'}</div>`],
    bar: [[gmlImg('grace-seal'), 'Grace', "showGrace()", 0, 1], ['star', 'Bonus', 'graceTip()']],
    steps: [[gmlImg('grace-seal'), 'A thank-you', 'Every top-up brings Grace Sigils.'], [gmlCell('grace-emblems', 4, 2, 1), 'Raise an emblem', 'One sigil of its own kind a level.'], [gmlCell('grace-emblems', 4, 2, 6), 'Radiance', 'Grows when the other six have grown.']], foot: 'The bigger the top-up, the more sigils.' });
}
const euroG = v => '€' + (+v).toFixed(2).replace(/\.00$/, '');
function graceUp(k) { if (!kitUp(() => Grace.up(S, k), () => { if (screen === 'grace') showGrace(); })) toast(Grace.why(S, k) || 'Not now'); }
// the Bag's seal tile: a light tooltip card with every emblem and Enhance
function graceTile() {
  return `<button class="gr-bagtile" onclick="graceTip()" aria-label="Starlight Grace">${denPlain}<img src="${artPath('grace-seal')}" alt=""><span>Grace</span>${Grace.due(S) ? '<i class="gr-dot"></i>' : ''}</button>`;
}
function graceTip() {
  popup(`<div class="ghl-got gqs-p spr-w"><h2>Starlight Grace</h2><p>Emblems active <b>${Grace.active(S)}/7</b></p>${kitStats(Object.keys(Grace.bonus(S)).length ? Grace.bonus(S) : Grace.stats('a', 0))}<div class="twg-two">${screen === 'grace' ? '' : `<button class="twg-b" onclick="graceOpen('bag')">${denPlain}Open</button>`}</div></div>`);
}
// sigils of one purchase, as prize tiles (for any purchase result)
function graceGainTiles(got) { return Object.entries(got || {}).map(([k, n]) => `<span class="gr-gain" title="${esc(Grace.sigil(k))}">${graceSigilIcon(k)}<b>×${n}</b><small>${esc(Grace.sigil(k))}</small></span>`).join(''); }
function graceThankShow(got, eur) {
  if (!got || !Object.keys(got).length) return;
  resultShow({ title: 'Thank You!', kicker: 'Starlight Grace' + (eur ? ' · top-up ' + euroG(eur) : ''), win: true,
    body: `<p class="gr-thanks">Every top-up brings Grace Sigils. Raise the emblems of the guardian with them.</p><div class="gr-gains">${graceGainTiles(got)}</div>`,
    buttons: [['Starlight Grace', 'gold', "graceOpen('" + (screen === 'cityBag' ? 'bag' : screen === 'shop' && shopNow === 'bazaar' ? 'topup' : 'home') + "')"], ['Confirm', 'violet', '']] });
}
// ?debug=1 only: a test top-up of `eur` that pays the sigils (payment is not connected)
function graceDebugTopup(eur = 25) {
  if (typeof location === 'undefined' || new URLSearchParams(location.search).get('debug') !== '1' && !(typeof wowTestPay === 'function' && wowTestPay())) { toast('Test top-ups only in debug mode'); return null; }
  const got = Grace.thank(S, eur); save(); if (screen === 'grace') showGrace(); graceThankShow(got, eur); return got;
}
