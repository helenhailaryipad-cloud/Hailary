'use strict';
// Starlit Loom (2026-12-18, the owner asked for new daily-progression systems of our own in the airy Wings style). Level road Lv. 750.
// A celestial loom with a 3 x 3 tapestry. Threads of light come in five colours (Dawn gold, Sky blue, Rose, Leaf green, Moon violet)
// and five grades (Spun I ... V); each placed thread gives flat stats of its colour, grade x `gradeMul`.
// - Patterns: a full row, column or diagonal of ONE colour lights that line: the colour's line bonus (percent stats) x `lineMul` of the
//   weakest grade in the line. All nine cells set (any colours) = Woven (All Stats Bonus); all nine of one colour = Radiant Tapestry.
// - Spin: three threads of one colour and grade make one of the next grade (V is the top). Stardust Spools (bag item `slSpool`)
//   recolour a thread (`recolour` cost by grade).
// - The spool bag holds `cap` 80 threads; a thread arriving at a full bag turns into Stardust Spools (`overflow`).
// - Its own Material Dungeon Weaver's Spire (`MatDun.list` id `loom`): 3-5 threads a run (grade odds rise with the difficulty) and Spools.
// Optional save `S.loom {b: {"g1": n, ...}, c: [9 thread keys or '']}` (`Loom.valid`). Thread key = colour letter + grade 1-5.
// All numbers are placeholders (named constants below). UI below STARLIT_LOOM_UI; CSS prefix .sl- (.loom- belongs to Gear Crafting).
const Loom = {
  cap: 500, spinNeed: 3,
  colours: [
    { k: 'g', name: 'Dawn', hex: '#e7a536', stat: { attack: 300 }, line: { attackPercent: .25 } },
    { k: 's', name: 'Sky', hex: '#3fa6e8', stat: { defense: 380 }, line: { defensePercent: .6 } },
    { k: 'r', name: 'Rose', hex: '#ec6f8e', stat: { health: 4000 }, line: { healthPercent: .35 } },
    { k: 'l', name: 'Leaf', hex: '#5cbf4a', stat: { penetration: 1250 }, line: { penetrationPercent: .9 } },
    { k: 'm', name: 'Moon', hex: '#9a6ce8', stat: { elementalAttack: 850, elementalDefense: 850 }, line: { elementalAttackPercent: .6, elementalDefensePercent: .6 } }],
  grades: ['I', 'II', 'III', 'IV', 'V'],
  gradeMul: [1, 2.2, 4.5, 9, 18],          // flat stats of a thread by grade (one cell is worth more than three: cells are few)
  lineMul: [1, 1.4, 1.9, 2.5, 3.2],        // line / Woven / Radiant bonus by the weakest grade
  woven: { finalPercent: .15 }, radiant: { finalPercent: .5 },
  recolourCost: [1, 2, 4, 8, 16],          // Stardust Spools to recolour a thread of grade I .. V
  overflow: [1, 2, 4, 8, 16],              // Spools for a thread that finds the bag full
  lines: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]],
  lineNames: ['top row', 'middle row', 'bottom row', 'left column', 'middle column', 'right column', 'falling diagonal', 'rising diagonal'],
  // Weaver's Spire: threads a run (base + 0/1) and grade odds by height (Meadow, Clouds, Storm, Starlight)
  dun: { base: [3, 3, 4, 4], odds: [[.85, .15, 0, 0, 0], [.75, .22, .03, 0, 0], [.64, .28, .07, .01, 0], [.52, .32, .13, .03, 0]] },
  hall: { slThread: [3, 3, 4, 4] },        // for the Auto Sweep drop list (at least that many threads a run)
  rng: Math.random,
  colour(k) { return this.colours.find(c => c.k === k); },
  key(k, g) { return k + g; },
  parse(key) { if (typeof key !== 'string' || key.length !== 2) return null; const c = this.colour(key[0]), g = +key[1]; return c && g >= 1 && g <= 5 ? { c, k: c.k, g } : null; },
  name(key) { const p = this.parse(key); return p ? p.c.name + ' Thread ' + this.grades[p.g - 1] : ''; },
  data(s) { const v = s?.loom; return v && typeof v === 'object' && !Array.isArray(v) ? v : null; },
  state(s) { s.loom ??= {}; const v = s.loom; if (!v.b || typeof v.b !== 'object') v.b = {}; if (!Array.isArray(v.c) || v.c.length !== 9) v.c = Array(9).fill(''); return v; },
  cells(s) { const v = this.data(s); return v && Array.isArray(v.c) && v.c.length === 9 ? v.c : Array(9).fill(''); },
  count(s, key) { return this.data(s)?.b?.[key] || 0; },
  bagTotal(s) { return Object.values(this.data(s)?.b || {}).reduce((a, n) => a + n, 0); },
  // threads in the bag, best first (grade, then colour order)
  threads(s, k = '') { return Object.entries(this.data(s)?.b || {}).filter(([key, n]) => n > 0 && this.parse(key) && (!k || key[0] === k)).map(([key, n]) => ({ key, n, ...this.parse(key) })).sort((a, b) => b.g - a.g || this.colours.indexOf(a.c) - this.colours.indexOf(b.c)); },
  spools(s) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, 'slSpool') : (s.bag?.slSpool || 0); },
  addSpools(s, n) { if (n > 0) globalThis.WonderGear.bagAdd(s, 'slSpool', n); },
  takeSpools(s, n) { return globalThis.WonderGear.bagTake(s, 'slSpool', n) !== false; },
  put(v, key, n = 1) { v.b[key] = (v.b[key] || 0) + n; if (v.b[key] <= 0) delete v.b[key]; },
  // new threads (drops): into the bag while it has room, past the cap they become Stardust Spools
  add(s, keys) {
    const v = this.state(s), got = {}; let spools = 0;
    for (const key of keys) { const p = this.parse(key); if (!p) continue; if (this.bagTotal(s) < this.cap) { this.put(v, key); got[key] = (got[key] || 0) + 1; } else spools += this.overflow[p.g - 1]; }
    this.addSpools(s, spools); return { got, spools };
  },
  roll(diff, rng = this.rng) {
    const o = this.dun.odds[diff] || this.dun.odds[0]; let x = rng(), g = 1;
    for (let i = 0; i < o.length; i++) { if (x < o[i]) { g = i + 1; break; } x -= o[i]; g = i + 1; }
    return this.colours[Math.min(4, Math.floor(rng() * 5))].k + g;
  },
  // Weaver's Spire pays threads (the Spools themselves are MatDun's `mat`); the result lists them as display items `slT<key>`
  dungeonPay(s, diff, mul, rng = this.rng) {
    const keys = []; for (let m = 0; m < mul; m++) { const n = (this.dun.base[diff] ?? 3) + (rng() < .5 ? 1 : 0); for (let i = 0; i < n; i++) keys.push(this.roll(diff, rng)); }
    const r = this.add(s, keys), out = {};
    for (const [key, n] of Object.entries(r.got)) out['slT' + key] = n;
    if (r.spools) out.slSpool = r.spools;
    return out;
  },
  place(s, i, key) {
    const v = this.state(s); if (!(i >= 0 && i < 9) || !this.parse(key) || (v.b[key] || 0) < 1) return false;
    if (v.c[i] === key) return false;
    this.put(v, key, -1); if (v.c[i]) this.put(v, v.c[i]); v.c[i] = key; return true;
  },
  take(s, i) { const v = this.state(s), key = v.c[i]; if (!key) return false; this.put(v, key); v.c[i] = ''; return true; },
  clear(s) { const v = this.state(s); for (let i = 0; i < 9; i++) if (v.c[i]) this.take(s, i); },
  // lit lines of a layout: [{i (line), k (colour), g (weakest grade)}]
  lit(cells) {
    const out = [];
    this.lines.forEach((ln, i) => { const ps = ln.map(j => this.parse(cells[j])); if (ps.every(Boolean) && ps.every(p => p.k === ps[0].k)) out.push({ i, k: ps[0].k, g: Math.min(...ps.map(p => p.g)) }); });
    return out;
  },
  isWoven(cells) { return cells.every(c => this.parse(c)); },
  isRadiant(cells) { return this.isWoven(cells) && cells.every(c => c[0] === cells[0][0]); },
  minGrade(cells) { return Math.min(...cells.map(c => this.parse(c)?.g || 1)); },
  layoutBonus(cells) {
    const out = {}, add = (o, m) => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n * m) * 100) / 100; };
    for (const key of cells) { const p = this.parse(key); if (p) add(p.c.stat, this.gradeMul[p.g - 1]); }
    for (const l of this.lit(cells)) add(this.colour(l.k).line, this.lineMul[l.g - 1]);
    if (this.isWoven(cells)) { const m = this.lineMul[this.minGrade(cells) - 1]; add(this.woven, m); if (this.isRadiant(cells)) add(this.radiant, m); }
    return out;
  },
  bonus(s) { return this.data(s) ? this.layoutBonus(this.cells(s)) : {}; },
  spinWhy(s, key) { const p = this.parse(key); if (!p) return 'Unknown thread.'; if (p.g >= 5) return 'Spun V is the top grade.'; if (this.count(s, key) < this.spinNeed) return 'Spin needs ' + this.spinNeed + ' threads of one colour and grade.'; return ''; },
  spin(s, key, times = 1) {
    let n = 0; const v = this.state(s), p = this.parse(key);
    while (n < times && !this.spinWhy(s, key)) { this.put(v, key, -this.spinNeed); this.put(v, p.k + (p.g + 1)); n++; }
    return n;
  },
  // Spin all: every colour, lowest grades first, so new threads can spin again
  spinAll(s) { let n = 0; for (let g = 1; g <= 4; g++) for (const c of this.colours) n += this.spin(s, c.k + g, 999); return n; },
  canSpin(s) { return this.threads(s).some(t => !this.spinWhy(s, t.key)); },
  recolourWhy(s, key, to) {
    const p = this.parse(key); if (!p || !this.colour(to)) return 'Unknown thread.'; if (p.k === to) return 'Already that colour.';
    if (this.count(s, key) < 1) return 'No such thread in the spool bag.'; if (this.spools(s) < this.recolourCost[p.g - 1]) return 'Needs ' + this.recolourCost[p.g - 1] + ' Stardust Spools.'; return '';
  },
  recolour(s, key, to) {
    if (this.recolourWhy(s, key, to)) return false;
    const p = this.parse(key), v = this.state(s); if (!this.takeSpools(s, this.recolourCost[p.g - 1])) return false;
    this.put(v, key, -1); this.put(v, to + p.g); return true;
  },
  // Auto weave: value of a layout for this hero (flat stats and percents against her typical stats), then the best layout
  weights(s) {
    const L = typeof WonderProgress !== 'undefined' ? WonderProgress.level(s.xp || 0) : 750, W = globalThis.WonderScale;
    const at = k => W ? W.at(L, k) : ({ atk: 1e6, hp: 7e6, def: 2e5, edf: 3e4 })[k], atk = at('atk'), hp = at('hp'), def = at('def'), edf = at('edf');
    return { attack: 5, defense: 4, health: 1 / 3, penetration: 3, elementalAttack: 2, elementalDefense: 2, attackPercent: atk * .05, defensePercent: def * .04, healthPercent: hp / 300,
      penetrationPercent: def * .3 * .03, elementalAttackPercent: edf * .02, elementalDefensePercent: edf * .02, finalPercent: (atk * 5 + def * 4 + hp / 3) / 100 };
  },
  score(cells, w) { let t = 0; for (const [k, n] of Object.entries(this.layoutBonus(cells))) t += (w[k] || 0) * n; return t; },
  // fill a colour pattern (9 colour letters or '') from a pool {key: n}: best grades of a colour go to cells in the most lines,
  // empty pattern cells take the best leftovers; returns the cells or null when the pool lacks threads
  fill(pat, pool) {
    const left = { ...pool }, cells = Array(9).fill(''), lineCount = [3, 2, 3, 2, 4, 2, 3, 2, 3];
    const order = [...Array(9).keys()].sort((a, b) => lineCount[b] - lineCount[a]);
    const best = k => { let bk = ''; for (const [key, n] of Object.entries(left)) if (n > 0 && (!k || key[0] === k)) { const p = this.parse(key); if (p && (!bk || p.g > +bk[1] || (p.g === +bk[1] && !k && this.colours.findIndex(c => c.k === p.k) < this.colours.findIndex(c => c.k === bk[0])))) bk = key; } return bk; };
    for (const i of order) if (pat[i]) { const key = best(pat[i]); if (!key) return null; cells[i] = key; left[key]--; }
    for (const i of order) if (!pat[i]) { const key = best(''); if (key) { cells[i] = key; left[key]--; } }
    return cells;
  },
  autoLayout(s) {
    const pool = { ...(this.data(s)?.b || {}) }; for (const key of this.cells(s)) if (key) pool[key] = (pool[key] || 0) + 1;
    const w = this.weights(s), ks = this.colours.map(c => c.k), opts = ['', ...ks];
    let bestCells = this.fill(Array(9).fill(''), pool) || Array(9).fill(''), bestScore = this.score(bestCells, w), bestPat = Array(9).fill('');
    const tryPat = pat => { const c = this.fill(pat, pool); if (!c) return; const sc = this.score(c, w); if (sc > bestScore + 1e-9) { bestScore = sc; bestCells = c; bestPat = pat.slice(); } };
    for (const a of opts) for (const b of opts) for (const c of opts) { tryPat([a, a, a, b, b, b, c, c, c]); tryPat([a, b, c, a, b, c, a, b, c]); }
    for (const k of ks) { tryPat(Array(9).fill(k)); tryPat([k, '', k, '', k, '', k, '', k]); tryPat(['', k, '', k, k, k, '', k, '']); }
    // then single-cell changes while they help
    for (let round = 0; round < 6; round++) {
      const before = bestScore, base = bestPat.slice();
      for (let i = 0; i < 9; i++) for (const o of opts) if (o !== base[i]) { const p = base.slice(); p[i] = o; tryPat(p); }
      if (bestScore <= before + 1e-9) break;
    }
    return bestCells;
  },
  autoWeave(s) {
    const cells = this.autoLayout(s), v = this.state(s), before = v.c.join();
    this.clear(s); cells.forEach((key, i) => { if (key) this.place(s, i, key); });
    return v.c.join() !== before;
  },
  // red dot: an empty cell and a thread in the bag, a better thread of the same colour for a cell, or a Spin possible
  due(s) {
    const v = this.data(s); if (!v) return false;
    const cells = this.cells(s), list = this.threads(s);
    if (list.length && cells.some(c => !c)) return true;
    if (cells.some(c => { const p = this.parse(c); return p && list.some(t => t.k === p.k && t.g > p.g); })) return true;
    return this.canSpin(s);
  },
  // one short line: the next step on the loom
  hint(s) {
    const cells = this.cells(s), list = this.threads(s), has = k => list.some(t => t.k === k);
    for (let i = 0; i < 8; i++) {
      const ln = this.lines[i], ps = ln.map(j => this.parse(cells[j])), by = {};
      for (const p of ps) if (p) by[p.k] = (by[p.k] || 0) + 1;
      for (const [k, n] of Object.entries(by)) if (n === 2 && has(k)) return 'One more ' + this.colour(k).name + ' thread in the ' + this.lineNames[i] + ' lights it.';
    }
    if (!list.length && cells.every(c => !c)) return "Weaver's Spire gives threads: 2 free runs a day.";
    if (list.length && cells.some(c => !c)) return 'Fill all nine cells for the Woven bonus.';
    const sp = list.find(t => !this.spinWhy(s, t.key)); if (sp) return 'Spin 3 ' + sp.c.name + ' ' + this.grades[sp.g - 1] + ' threads into one ' + this.grades[sp.g] + '.';
    if (!this.isRadiant(cells)) return 'Nine threads of one colour weave a Radiant Tapestry.';
    return 'Spin better threads: every grade makes the lines stronger.';
  },
  items: {
    slSpool: { id: 'slSpool', name: 'Stardust Spool', kind: 'Starlit Loom Material', rarity: 'p', text: 'Recolours a thread on the Starlit Loom (1 to 16 by grade). Weaver\'s Spire; overflow threads too.' }
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (Object.keys(v).some(k => k !== 'b' && k !== 'c')) return false;
    if (!v.b || typeof v.b !== 'object' || Array.isArray(v.b)) return false;
    let t = 0; for (const [k, n] of Object.entries(v.b)) { if (!this.parse(k) || !Number.isInteger(n) || n < 0 || n > 9999) return false; t += n; }
    if (t > this.cap + 200) return false;
    return Array.isArray(v.c) && v.c.length === 9 && v.c.every(c => c === '' || !!this.parse(c));
  }
};
if (typeof module !== 'undefined') module.exports = Loom;
// bag items (the spool, and display-only thread entries for dungeon results), the Material Dungeon
if (typeof WonderGear !== 'undefined') {
  const reg = x => { if (!WonderGear.bagItemById[x.id]) { WonderGear.bagItems.push(x); WonderGear.bagItemById[x.id] = x; } };
  reg({ ...Loom.items.slSpool, mat: true, art: true, loom: true });
  // threads live in the loom's own spool bag; these entries only show them in dungeon results and drop lists (never in s.bag)
  reg({ id: 'slThread', name: 'Threads of Light', kind: 'Starlit Loom Thread', rarity: 'p', img: 'sl-th-g3', loom: true, virt: true, text: 'Threads of light in five colours and five grades. They go straight into the loom\'s spool bag.' });
  for (const c of Loom.colours) for (let g = 1; g <= 5; g++) reg({ id: 'slT' + c.k + g, name: c.name + ' Thread ' + Loom.grades[g - 1], kind: 'Starlit Loom Thread', rarity: 'bppor'[g - 1], img: 'sl-th-' + c.k + g, loom: true, virt: true, text: 'A thread of light for the Starlit Loom: it went straight into the loom\'s spool bag.' });
}
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'loom')) MatDun.list.push({ id: 'loom', mat: 'slSpool', name: "Weaver's Spire", short: "Weaver's Spire", what: 'Starlit Loom', open: [765, 805, 860, 925], mats: [1, 2, 2, 3], art: 'sl-spire', btn: ['Starlit Loom', "loomOpen('cityGameplay')"],
  // the room's own tile in the dungeon's reward row: 3-5 threads and the best grade this difficulty can drop
  show: diff => { const o = Loom.dun.odds[diff] || [], top = o.reduce((m, x, i) => x > 0 ? i : m, 0); return `<span class="md-loot" title="Threads of light: ${Loom.dun.base[diff]}-${Loom.dun.base[diff] + 1} a run, up to Spun ${Loom.grades[top]}">${bagIcon('slT' + 'gsrlm'[diff % 5] + (top + 1))}<b>${Loom.dun.base[diff]}-${Loom.dun.base[diff] + 1}</b></span>`; } });


// ---------------------------------------------------------------------------------------------------- STARLIT_LOOM_UI
// Screen `loomRoom` (2027-01-01, kitRoom): the loom with its nine cells big in the atelier, a lit line is a golden thread; below the threads as
// enamel squares and one button that weaves the best picture by itself. Tap a thread, then a cell; a tap on a placed one takes it off.
// Cell centres measured on sl-loom.webp by scripts/build-loom-art.py: [x %, y %, hollow diameter %].
const LOOM_CELLS = [[30.4, 33.1, 12.9], [49.8, 33.1, 13.8], [69.1, 33.3, 14.1], [30.7, 52.3, 13.7], [49.9, 52.4, 13.8], [69.2, 52.5, 14.1], [30.6, 71.8, 13.8], [50.0, 71.6, 13.7], [69.1, 71.5, 14.0]];
const SL_CELL = 17.5; // drawn thread size, % of the loom
let loomFrom = 'home', slSel = '';
function loomOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'loomRoom') loomFrom = from || here || 'home'; slSel = ''; go('loomRoom'); }
function loomBack() { go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo', 'citySkin'].includes(loomFrom) ? loomFrom : 'home'); }
function slThreadImg(key) { return `<img class="sl-ti" src="${artPath('sl-th-' + key)}" alt="">`; }
function slMul(o, m) { return Object.fromEntries(Object.entries(o).map(([k, n]) => [k, n * m])); }
function slSquare(key, n, cls, act) { const p = Loom.parse(key); return `<button class="twg-t kit-sq gly-q ${cls}" style="--rarity:${p.c.hex}" aria-label="${Loom.name(key)}" ${act ? `onclick="${act}"` : ''}>${denPlain}${slThreadImg(key)}<small>${Loom.grades[p.g - 1]}</small>${n ? `<b>${n}</b>` : ''}</button>`; }
function showLoomRoom() {
  Loom.state(S);
  const cells = Loom.cells(S), lit = Loom.lit(cells), radiant = Loom.isRadiant(cells), woven = Loom.isWoven(cells); if (!(Loom.parse(slSel) && Loom.count(S, slSel) > 0)) slSel = '';
  const sel = slSel, sp = sel && Loom.parse(sel);
  const line = (l, cls, col) => { const ln = Loom.lines[l.i], a = LOOM_CELLS[ln[0]], b = LOOM_CELLS[ln[2]], dx = (b[0] - a[0]) * .12, dy = (b[1] - a[1]) * .12; return `<line class="${cls}" ${col ? `style="stroke:${col}"` : ''} x1="${a[0] - dx}" y1="${a[1] - dy}" x2="${b[0] + dx}" y2="${b[1] + dy}"/>`; };
  const svg = (cls, inner) => `<svg class="sl-lines ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none">${inner}</svg>`;
  const btns = cells.map((key, i) => { const [x, y] = LOOM_CELLS[i], p = Loom.parse(key); return `<button class="sl-cell${p ? ' on' : sel ? ' aim' : ''}${lit.some(l => Loom.lines[l.i].includes(i)) ? ' lit' : ''}" style="left:${x}%;top:${y}%;width:${SL_CELL}%" onclick="loomCell(${i})" aria-label="${p ? Loom.name(key) : 'Empty cell'}">${denPlain}${p ? slThreadImg(key) + `<i class="sl-gr">${Loom.grades[p.g - 1]}</i>` : ''}</button>`; }).join('');
  const pic = `<div class="sl-loom"><img class="sl-frame" src="${artPath('sl-loom')}" alt="">${svg('', lit.map(l => line(l, 'sl-lg') + line(l, 'sl-lc', Loom.colour(l.k).hex)).join(''))}${btns}${svg('front', lit.map(l => line(l, 'sl-lf')).join(''))}</div>`;
  const list = Loom.threads(S), ups = list.filter(t => !Loom.spinWhy(S, t.key)).reduce((n, t) => n + Math.floor(t.n / Loom.spinNeed), 0);
  kitRoom({ id: 'loom', title: 'Starlit Loom', bg: 'sl-bg', back: 'loomBack()', mats: ['slSpool'], pic,
    frame: [kitHead(radiant ? 'Radiant Tapestry' : woven ? 'Woven' : 'Lines lit', lit.length + '/8'),
      `<p class="gml-line">${sp ? `${Loom.name(sel)}: <b>${kitFx(slMul(sp.c.stat, Loom.gradeMul[sp.g - 1]))}</b>` : esc(Loom.hint(S))}</p>`,
      list.length ? `<div class="gly-bag">${moreTiles(list.map(t => slSquare(t.key, t.n, t.key === sel ? 'on' : '', `loomPick('${t.key}')`)), 'loom')}</div>` : '',
      list.length || cells.some(Boolean) ? `<div class="gml-go">${ups ? gmlSide(wico('renew'), 'Spin ' + ups, 'loomSpinAll()') : '<i></i>'}<button class="gml-play" onclick="loomAuto()">${denPlain}<b>Auto weave</b></button><i></i></div>` : `<div class="twg-two">${skpBtn('Get threads', "skinDunGo('loom')")}</div>`],
    bar: [[slThreadImg('g5'), 'Loom', 'showLoomRoom()', 0, 1], ['star', 'Lines', 'loomLines()'], kitDun('loom', 'Spire')],
    steps: [[slThreadImg('g3'), 'Place threads', 'Tap a thread, then a cell.'], [slThreadImg('r2'), 'Light a line', 'Three of one colour in a row.'], [wico('renew'), 'Spin', 'Three of a kind make a better one.']], foot: 'All nine of one colour: Radiant Tapestry.' });
}
function loomPick(key) { if (slSel === key) return loomCard(key); slSel = key; showLoomRoom(); }
function loomCell(i) {
  const cells = Loom.cells(S);
  if (slSel && Loom.count(S, slSel) > 0) { kitUp(() => Loom.place(S, i, slSel), () => { if (Loom.count(S, slSel) < 1) slSel = ''; showLoomRoom(); }); return; }
  if (cells[i]) { Loom.take(S, i); save(); showLoomRoom(); return; }
  toast(Loom.bagTotal(S) ? 'Choose a thread first' : "Weaver's Spire gives threads");
}
function loomSpin() { const n = Loom.spin(S, slSel); if (!n) return toast(Loom.spinWhy(S, slSel)); const p = Loom.parse(slSel); slSel = p.k + (p.g + 1); save(); showLoomRoom(); }
function loomSpinAll() { if (!Loom.spinAll(S)) return toast('Three threads of one kind and grade are needed'); save(); if (typeof WowAudio !== 'undefined') WowAudio.sfx('prism'); showLoomRoom(); }
function loomAuto() { const was = Loom.cells(S).join(); kitUp(() => { Loom.autoWeave(S); slSel = ''; return 1; }, showLoomRoom); if (Loom.cells(S).join() === was) toast('It is the best picture already'); }
function loomLines() {
  const cells = Loom.cells(S), lit = Loom.lit(cells), m = Loom.lineMul[Loom.minGrade(cells) - 1], row = (pic, t, v, on) => `<p class="${on ? '' : 'dim'}"><span>${pic}${t}</span><b class="${on ? 'up' : ''}">${v}</b></p>`;
  popup(`<h2>Lines ${lit.length}/8</h2><div class="svp-r spr-ln">${Loom.colours.map(c => { const ls = lit.filter(l => l.k === c.k); return row(slThreadImg(c.k + '3'), c.name + (ls.length ? ' ×' + ls.length : ''), kitFx(slMul(c.line, ls.length ? ls.reduce((t, l) => t + Loom.lineMul[l.g - 1], 0) : 1)), ls.length); }).join('')}
    ${row(wico('quest'), 'All nine cells', kitFx(slMul(Loom.woven, m)), Loom.isWoven(cells))}${row(wico('crown'), 'All of one colour', kitFx(slMul(Loom.radiant, m)), Loom.isRadiant(cells))}</div>`);
}
function loomCard(key) {
  const p = Loom.parse(key); if (!p) return;
  const n = Loom.count(S, key), why = Loom.spinWhy(S, key), cost = Loom.recolourCost[p.g - 1];
  popup(`<div class="ghl-got gqs-p spr-w"><h2>${Loom.name(key)}</h2><div class="gqs-s">${slSquare(key, n, '')}</div>
    <div class="svp-r"><p><span>On the loom</span><b>${kitFx(slMul(p.c.stat, Loom.gradeMul[p.g - 1]))}</b></p><p><span>A whole line</span><b>${kitFx(slMul(p.c.line, Loom.lineMul[p.g - 1]))}</b></p></div>
    <div class="twg-two"><button class="twg-b${why ? ' pale' : ''}" onclick="${why ? kitOff(why) : `slSel='${key}';$('#modal').close();loomSpin()`}">${denPlain}${p.g < 5 ? '3 into one ' + Loom.grades[p.g] : 'The best grade'}</button></div>
    <p>Recolour for ${cost} Stardust Spool${cost === 1 ? '' : 's'}, you have ${fmt(Loom.spools(S))}</p><div class="gqs-s spr-rc">${Loom.colours.filter(c => c.k !== p.k).map(c => { const no = Loom.recolourWhy(S, key, c.k); return slSquare(c.k + p.g, 0, no ? 'dim' : '', no ? kitOff(no) : `loomRecolour('${key}','${c.k}')`); }).join('')}</div></div>`);
}
function loomRecolour(key, to) { if (!Loom.recolour(S, key, to)) return toast(Loom.recolourWhy(S, key, to)); slSel = to + key[1]; save(); $('#modal').close(); showLoomRoom(); }
