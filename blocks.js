// Bloom Blocks (2026-12-17, user: "games for all ages, just tap and collect for 10-15 minutes"; a block puzzle without a timer).
// A 9 x 9 board, three pieces in the tray; drag a piece onto the board. A full row, column or 3 x 3 square bursts.
// When no piece of the tray fits anywhere, the run ends. Rules in `Blocks` (pure, tested in scripts/test.mjs); the
// screen is below the BLOCKS_UI marker. The run is kept in the save (S.blocks.run), so she can leave and come back.
// All numbers are placeholders.
const Blocks = {
  size: 9,
  tiles: 8,              // colours of the tile atlas blocks-tiles (4 x 2)
  // Shapes as [row, col] cells; w = how often it is dealt (small pieces are more common).
  shapes: [
    { c: [[0, 0]], w: 3 },
    { c: [[0, 0], [0, 1]], w: 5 }, { c: [[0, 0], [1, 0]], w: 5 },
    { c: [[0, 0], [0, 1], [0, 2]], w: 5 }, { c: [[0, 0], [1, 0], [2, 0]], w: 5 },
    { c: [[0, 0], [0, 1], [0, 2], [0, 3]], w: 3 }, { c: [[0, 0], [1, 0], [2, 0], [3, 0]], w: 3 },
    { c: [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], w: 1.5 }, { c: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], w: 1.5 },
    { c: [[0, 0], [0, 1], [1, 0], [1, 1]], w: 5 },
    { c: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], w: 1.2 },
    { c: [[0, 0], [1, 0], [1, 1]], w: 3 }, { c: [[0, 1], [1, 0], [1, 1]], w: 3 }, { c: [[0, 0], [0, 1], [1, 0]], w: 3 }, { c: [[0, 0], [0, 1], [1, 1]], w: 3 },
    { c: [[0, 0], [1, 0], [2, 0], [2, 1]], w: 2 }, { c: [[0, 1], [1, 1], [2, 1], [2, 0]], w: 2 }, { c: [[0, 0], [0, 1], [1, 0], [2, 0]], w: 2 }, { c: [[0, 0], [0, 1], [1, 1], [2, 1]], w: 2 },
    { c: [[0, 0], [0, 1], [0, 2], [1, 1]], w: 2 }, { c: [[1, 0], [1, 1], [1, 2], [0, 1]], w: 2 }, { c: [[0, 0], [1, 0], [2, 0], [1, 1]], w: 2 }, { c: [[0, 1], [1, 1], [2, 1], [1, 0]], w: 2 },
    { c: [[0, 0], [0, 1], [1, 1], [1, 2]], w: 1.5 }, { c: [[0, 1], [0, 2], [1, 0], [1, 1]], w: 1.5 },
    { c: [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], w: 1 }, { c: [[0, 0], [0, 1], [0, 2], [1, 0], [2, 0]], w: 1 }
  ],
  // Points: one a cell placed; a burst of n lines (rows, columns and squares together) pays 20 n + 10 n (n - 1),
  // times the streak (bursts with consecutive pieces: x1, x1.5, x2 ... up to x4).
  burst(n) { return n ? 20 * n + 10 * n * (n - 1) : 0; },
  streakMul(k) { return Math.min(4, 1 + .5 * Math.max(0, k - 1)); },
  stars(score) { return score >= 6000 ? 3 : score >= 3000 ? 2 : score >= 1200 ? 1 : 0; },
  // Reward of a rewarded run (two a UTC day, shared runTake): gold and XP by the score, chests at 2,500 / 6,000 points.
  reward(score) {
    const items = []; if (score >= 2500) items.push('chest1'); if (score >= 6000) items.push('chest2');
    return { gold: Math.min(1500, 150 + Math.floor(score / 4)), xp: Math.min(160, 20 + Math.floor(score / 50)), items };
  },
  // Family play (family.js): kid mode deals only small, simple pieces (`kidOk`) and never ends: a board with no room
  // is wiped clean ("Fresh garden!"). Play together: two players place one piece each in turn, `duoPieces` each; points go
  // to whoever placed the piece (each keeps their own streak); the round ends when both are done or nothing fits.
  duoPieces: 12,
  kidOk(i) { const c = this.shapes[i].c; return c.length <= 3 || (c.length === 4 && (new Set(c.map(x => x[0])).size === 1 || new Set(c.map(x => x[1])).size === 1 || new Set(c.map(x => x[0])).size === 2 && new Set(c.map(x => x[1])).size === 2)); },   // up to 3 cells, the 2 x 2 square and the straight 4
  pick(rng, kid = false) { const ok = i => !kid || this.kidOk(i), t = this.shapes.reduce((a, s, i) => a + (ok(i) ? s.w : 0), 0); let r = rng() * t; for (let i = 0; i < this.shapes.length; i++) { if (!ok(i)) continue; r -= this.shapes[i].w; if (r < 0) return i; } return 0; },
  create(rng = Math.random, opt = {}) { const g = { grid: Array(81).fill(-1), tray: [null, null, null], score: 0, lines: 0, streak: 0, placed: 0, over: false };
    if (opt.kid) g.kid = true; if (opt.duo) g.duo = { turn: 0, pts: [0, 0], st: [0, 0], left: [this.duoPieces, this.duoPieces] };
    this.deal(g, rng); return g; },
  fits(g, s, r, c) { return this.shapes[s].c.every(([dr, dc]) => { const y = r + dr, x = c + dc; return y >= 0 && x >= 0 && y < 9 && x < 9 && g.grid[y * 9 + x] < 0; }); },
  anyFit(g, s) { for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (this.fits(g, s, r, c)) return true; return false; },
  // A fresh tray of three; at least one of them always fits when any shape still could (so a run never ends unfairly at a deal).
  deal(g, rng = Math.random) {
    for (let t = 0; t < 30; t++) {
      const tray = [0, 1, 2].map(() => ({ s: this.pick(rng, g.kid), k: Math.floor(rng() * this.tiles) }));
      if (tray.some(p => this.anyFit(g, p.s)) || t === 29) { g.tray = tray; break; }
    }
    if (!g.tray.some(p => p && this.anyFit(g, p.s))) { const small = this.shapes.findIndex(s => s.c.length === 1); if (this.anyFit(g, small)) g.tray[0] = { s: small, k: g.tray[0].k }; }
    g.over = !g.tray.some(p => p && this.anyFit(g, p.s));
  },
  // Lines that are full: rows 0-8, columns 9-17, squares 18-26.
  full(g) {
    const out = [];
    for (let r = 0; r < 9; r++) if ([...Array(9).keys()].every(c => g.grid[r * 9 + c] >= 0)) out.push(r);
    for (let c = 0; c < 9; c++) if ([...Array(9).keys()].every(r => g.grid[r * 9 + c] >= 0)) out.push(9 + c);
    for (let b = 0; b < 9; b++) { const r0 = Math.floor(b / 3) * 3, c0 = b % 3 * 3; if ([0, 1, 2].every(dr => [0, 1, 2].every(dc => g.grid[(r0 + dr) * 9 + c0 + dc] >= 0))) out.push(18 + b); }
    return out;
  },
  lineCells(l) { if (l < 9) return [...Array(9).keys()].map(c => l * 9 + c); if (l < 18) return [...Array(9).keys()].map(r => r * 9 + l - 9); const b = l - 18, r0 = Math.floor(b / 3) * 3, c0 = b % 3 * 3; return [0, 1, 2].flatMap(dr => [0, 1, 2].map(dc => (r0 + dr) * 9 + c0 + dc)); },
  // Places tray piece i with its top-left cell at (r, c). Returns null when it does not fit.
  place(g, i, r, c, rng = Math.random) {
    const p = g.tray[i]; if (g.over || !p || !this.fits(g, p.s, r, c)) return null;
    const cells = this.shapes[p.s].c.map(([dr, dc]) => (r + dr) * 9 + c + dc);
    for (const n of cells) g.grid[n] = p.k;
    g.tray[i] = null; g.placed++;
    const lines = this.full(g), gone = new Set(lines.flatMap(l => this.lineCells(l))), cleared = [...gone].map(n => [n, g.grid[n]]);
    for (const n of gone) g.grid[n] = -1;
    const d = g.duo, who = d ? d.turn : 0; if (d) g.streak = d.st[who];
    g.streak = lines.length ? g.streak + 1 : 0;
    const pts = cells.length + Math.round(this.burst(lines.length) * this.streakMul(g.streak));
    g.score += pts; g.lines += lines.length;
    if (d) { d.st[who] = g.streak; d.pts[who] += pts; d.left[who]--; d.turn = d.left[1 - who] > 0 ? 1 - who : who; }
    if (g.tray.every(x => !x)) this.deal(g, rng);
    else g.over = !g.tray.some(x => x && this.anyFit(g, x.s));
    let fresh = false;
    if (g.over && g.kid && !(d && d.left.every(n => n <= 0))) { for (const [n, k] of g.grid.entries()) if (k >= 0) cleared.push([n, k]); g.grid.fill(-1); g.over = false; fresh = true; if (!g.tray.some(x => x && this.anyFit(g, x.s))) this.deal(g, rng); }
    if (d && d.left.every(n => n <= 0)) g.over = true;
    return { cells, lines, cleared, pts, streak: g.streak, who, fresh };
  },
  validRun(v) {
    const ok = n => Number.isSafeInteger(n) && n >= 0;
    return !!v && Array.isArray(v.grid) && v.grid.length === 81 && v.grid.every(n => Number.isInteger(n) && n >= -1 && n < this.tiles)
      && Array.isArray(v.tray) && v.tray.length === 3 && v.tray.every(p => p === null || (p && Number.isInteger(p.s) && p.s >= 0 && p.s < this.shapes.length && Number.isInteger(p.k) && p.k >= 0 && p.k < this.tiles))
      && ['score', 'lines', 'streak', 'placed'].every(k => ok(v[k])) && typeof v.over === 'boolean';
  },
  valid(v) { return v === undefined || !!v && typeof v === 'object' && Number.isSafeInteger(v.best) && v.best >= 0 && Number.isSafeInteger(v.runs || 0) && (v.run === undefined || this.validRun(v.run)); }
};
if (typeof module !== 'undefined') module.exports = { Blocks };

// BLOCKS_UI
let blkDrag = null, blkFx = [], blkMode = 'solo', blkTemp = null;   // blkMode solo / kid / duo; kid and duo runs live only in blkTemp (never saved)
function blocksState() { if (!S.blocks) S.blocks = { best: 0, runs: 0 }; return S.blocks; }
function blkRun() { return blkMode === 'solo' ? blocksState().run : blkTemp; }
function blkTile(k, cls = '') { return `<i class="bk-t ${cls}" style="--tx:${k % 4};--ty:${k >> 2}"></i>`; }
function blkPiece(p, i) {
  if (!p) return `<div class="bk-slot empty"></div>`;
  const sh = Blocks.shapes[p.s].c, h = Math.max(...sh.map(x => x[0])) + 1, w = Math.max(...sh.map(x => x[1])) + 1, fit = Blocks.anyFit(blkRun(), p.s);
  return `<div class="bk-slot ${fit ? '' : 'nofit'}" data-i="${i}" onpointerdown="blkDown(event,${i})"><div class="bk-piece" style="--pw:${w};--ph:${h}">${sh.map(([r, c]) => `<span style="grid-row:${r + 1};grid-column:${c + 1}">${blkTile(p.k)}</span>`).join('')}</div></div>`;
}
function showBlocks() {
  const st = blocksState(), left = runsLeft('blocks'), kid = typeof Family !== 'undefined' && Family.kid('blocks'); blkMode = 'solo';
  $('#main').innerHTML = `<section class="bk-room bk-lobby" style="--bk-bg:url('${artPath('blocks-bg')}')">
    <button class="bk-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <h1 class="bk-title">Bloom Blocks</h1>
    <div class="bk-cover"><img src="${artPath('blocks-cover')}" alt=""></div>
    <div class="bk-card"><p><b>Drag</b> the pieces onto the board.</p><p>A full <b>row</b>, <b>column</b> or <b>3 × 3 square</b> bursts.</p><p>No timer: the run ends when no piece fits.</p>
      <div class="bk-stats"><span>Best<b>${fmt(st.best)}</b></span><span>Rewarded runs today<b>${left}/${RUN_DAILY}</b></span></div></div>
    ${typeof familyBar === 'function' ? familyBar('blocks') : ''}
    <div class="bk-acts">${kid ? `<button class="bk-gold" onclick="blocksNew()">${denPlain}🧸 Play</button>` : st.run && !st.run.over ? `<button class="bk-gold" onclick="blocksPlay()">${denPlain}Continue · ${fmt(st.run.score)}</button><button class="bk-lilac" onclick="blocksNew()">${denPlain}New game</button>` : `<button class="bk-gold" onclick="blocksNew()">${denPlain}${left ? 'Play' : 'Practice'}</button>`}</div>
  </section>`;
}
function blocksNew() {
  if (typeof Family !== 'undefined' && Family.kid('blocks')) { blkMode = 'kid'; blkTemp = Blocks.create(Math.random, { kid: true }); blocksPlay(); return; }
  blkMode = 'solo'; const st = blocksState(); st.run = Blocks.create(); save(); blocksPlay();
}
function blocksDuo() { famEnsure('blocks'); blkMode = 'duo'; blkTemp = Blocks.create(Math.random, { duo: true, kid: Family.kid('blocks') }); blocksPlay(); }
function blkTopHtml() {
  const g = blkRun(), st = blocksState();
  if (blkMode === 'duo') return familyScoreBar(g.over ? -1 : g.duo.turn, g.duo.pts, `<span class="fam-left">${g.duo.left[0] + g.duo.left[1]} pieces left</span>`);
  return `<span class="bk-pill">Score<b id="bkScore">${fmt(g.score)}</b></span>` + (blkMode === 'kid' ? `<span class="bk-pill kid">🧸<b>Kid mode</b></span>` : `<span class="bk-pill">Best<b>${fmt(Math.max(st.best, g.score))}</b></span>`);
}
function blocksPlay() {
  const st = blocksState(); if (blkMode === 'solo' && !st.run) st.run = Blocks.create(); const g = blkRun();
  screenChangedAt = Date.now();
  $('#main').innerHTML = `<section class="bk-room bk-game bk-${blkMode}" style="--bk-bg:url('${artPath('blocks-bg')}');--bk-tiles:url('${artPath('blocks-tiles')}')">
    <div class="bk-top ${blkMode}"><button class="bk-back" data-back onclick="showBlocks()" aria-label="Back">‹</button><div class="bk-topin" id="bkTop">${blkTopHtml()}</div></div>
    <div class="bk-boardwrap"><div class="bk-board" id="bkBoard">${g.grid.map((k, n) => `<i class="bk-cell ${(Math.floor(n / 9 / 3) + Math.floor(n % 9 / 3)) % 2 ? 'alt' : ''}" data-n="${n}">${k >= 0 ? blkTile(k) : ''}</i>`).join('')}</div><div class="bk-fx" id="bkFx"></div></div>
    <div class="bk-tray" id="bkTray">${g.tray.map(blkPiece).join('')}</div>
  </section>`;
}
function blkRedraw() {
  const g = blkRun(), b = $('#bkBoard'); if (!b) return;
  b.querySelectorAll('.bk-cell').forEach(el => { const k = g.grid[+el.dataset.n]; el.innerHTML = k >= 0 ? blkTile(k) : ''; el.classList.remove('ok', 'no', 'hit'); });
  $('#bkTray').innerHTML = g.tray.map(blkPiece).join(''); $('#bkTop').innerHTML = blkTopHtml();
}
// Drag: the piece follows the finger a little above it (so the finger does not hide it); the board shows where it lands.
function blkDown(e, i) {
  const run = blkRun(), p = run?.tray[i]; if (!p || run.over) return; e.preventDefault();
  const board = $('#bkBoard').getBoundingClientRect(), cell = board.width / 9, sh = Blocks.shapes[p.s].c, h = Math.max(...sh.map(x => x[0])) + 1, w = Math.max(...sh.map(x => x[1])) + 1;
  const ghost = document.createElement('div'); ghost.className = 'bk-ghost'; ghost.style.cssText = `--pw:${w};--ph:${h};--cs:${cell}px;--bk-tiles:url('${artPath('blocks-tiles')}')`;
  ghost.innerHTML = `<div class="bk-piece big">${sh.map(([r, c]) => `<span style="grid-row:${r + 1};grid-column:${c + 1}">${blkTile(p.k)}</span>`).join('')}</div>`; document.body.appendChild(ghost);
  const slot = e.currentTarget; slot.classList.add('lift');
  blkDrag = { i, p, w, h, cell, ghost, slot, at: null, lift: Math.max(cell * 1.6, 60) };
  const move = ev => blkMove(ev), up = ev => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); blkUp(ev); };
  document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  blkMove(e);
}
function blkMove(e) {
  const d = blkDrag; if (!d) return;
  const x = e.clientX - d.w * d.cell / 2, y = e.clientY - d.h * d.cell - d.lift * .5;
  d.ghost.style.transform = `translate(${x}px,${y}px)`;
  const board = $('#bkBoard').getBoundingClientRect(), c = Math.round((x - board.left) / d.cell), r = Math.round((y - board.top) / d.cell), g = blkRun();
  $('#bkBoard').querySelectorAll('.bk-cell.ok,.bk-cell.no').forEach(el => el.classList.remove('ok', 'no'));
  const inside = r > -d.h && c > -d.w && r < 9 && c < 9; d.at = null;
  if (!inside) return;
  const fit = Blocks.fits(g, d.p.s, r, c); if (fit) d.at = [r, c];
  for (const [dr, dc] of Blocks.shapes[d.p.s].c) { const y2 = r + dr, x2 = c + dc; if (y2 < 0 || x2 < 0 || y2 > 8 || x2 > 8) continue; $('#bkBoard').children[y2 * 9 + x2].classList.add(fit ? 'ok' : 'no'); }
}
function blkUp() {
  const d = blkDrag; blkDrag = null; if (!d) return; d.ghost.remove(); d.slot.classList.remove('lift');
  $('#bkBoard')?.querySelectorAll('.bk-cell.ok,.bk-cell.no').forEach(el => el.classList.remove('ok', 'no'));
  if (!d.at) return;
  const st = blocksState(), g = blkRun(), turn = g.duo?.turn, res = Blocks.place(g, d.i, d.at[0], d.at[1]); if (!res) return;
  if (blkMode === 'solo') { if (g.score > st.best) st.best = g.score; save(); }
  blkRedraw();
  const b = $('#bkBoard'); res.cells.forEach(n => b.children[n].classList.add('hit'));
  if (res.lines.length || res.fresh) blkBurst(res);
  blkFloat(res);
  if (res.fresh) setTimeout(() => { const fx = $('#bkFx'); if (!fx) return; const el = document.createElement('b'); el.className = 'bk-word big fresh'; el.textContent = 'Fresh garden!'; fx.appendChild(el); setTimeout(() => el.remove(), 1400); }, 500);
  if (g.duo && !g.over && g.duo.turn !== turn) setTimeout(() => familyTurnFlash(g.duo.turn), res.lines.length ? 700 : 250);
  if (g.over) setTimeout(blocksEnd, res.lines.length ? 900 : 500);
}
function blkBurst(res) {
  const fx = $('#bkFx'), b = $('#bkBoard'); if (!fx || !b) return;
  const box = b.getBoundingClientRect(), fb = fx.getBoundingClientRect(), cs = box.width / 9;
  for (const [n, k] of res.cleared) {
    const el = document.createElement('span'); el.className = 'bk-pop'; el.style.cssText = `left:${box.left - fb.left + (n % 9) * cs}px;top:${box.top - fb.top + Math.floor(n / 9) * cs}px;width:${cs}px;height:${cs}px;--d:${((n % 9) + Math.floor(n / 9)) * .018}s`;
    el.innerHTML = blkTile(k); fx.appendChild(el); setTimeout(() => el.remove(), 900);
  }
  for (const l of res.lines) { const el = document.createElement('i'); el.className = 'bk-beam ' + (l < 9 ? 'row' : l < 18 ? 'col' : 'sq'); const cells = Blocks.lineCells(l), r0 = Math.min(...cells.map(n => Math.floor(n / 9))), c0 = Math.min(...cells.map(n => n % 9)), r1 = Math.max(...cells.map(n => Math.floor(n / 9))), c1 = Math.max(...cells.map(n => n % 9));
    el.style.cssText = `left:${box.left - fb.left + c0 * cs}px;top:${box.top - fb.top + r0 * cs}px;width:${(c1 - c0 + 1) * cs}px;height:${(r1 - r0 + 1) * cs}px`; fx.appendChild(el); setTimeout(() => el.remove(), 800); }
}
function blkFloat(res) {
  const fx = $('#bkFx'); if (!fx) return;
  const words = ['', 'Bloom!', 'Double Bloom!', 'Triple Bloom!', 'Garden Burst!'], el = document.createElement('b');
  el.className = 'bk-word' + (res.lines.length ? ' big' : ''); el.textContent = res.lines.length ? (words[Math.min(4, res.lines.length)] + ' +' + fmt(res.pts) + (res.streak > 1 ? ' · streak ×' + Blocks.streakMul(res.streak) : '')) : '+' + res.pts;
  fx.appendChild(el); setTimeout(() => el.remove(), res.lines.length ? 1300 : 700);
}
function blocksEnd() {
  const st = blocksState(), g = blkRun(); if (!g || !g.over || screen !== 'blocks') return;
  if (blkMode === 'duo') { blkTemp = null; familyEnd(g.duo.pts, g.lines + ' lines burst'); return; }
  const record = g.score >= st.best && g.score > 0, paid = g.score > 0 && runTake('blocks');
  st.runs = (st.runs || 0) + 1; delete st.run;
  let prize = null; if (paid) { prize = Blocks.reward(g.score); for (const id of prize.items) WonderGear.bagAdd(S, id, 1); prize.xp = gain(prize.gold, 0, prize.xp).xp; } else save();
  bagArtVars?.();
  const tile = (icon, n, name, hue, i) => `<span class="wr-prize" style="--rarity:${hue};--d:${1.2 + i * .15}s">${icon}<b>${n}</b><small>${name}</small></span>`;
  const prizes = prize ? `<div class="wr-prizes">${[tile(uiIcon('gold'), '+' + fmt(prize.gold), 'Gold', '#ffcf5a', 0), tile(uiIcon('exp'), '+' + xpFmt(prize.xp), 'XP', '#8fd0ff', 1), ...prize.items.map((id, i) => tile(bagIcon(id), '×1', WonderGear.bagItemById[id].name, bagHue(WonderGear.bagItemById[id].rarity), i + 2))].join('')}</div>` : PRACTICE_NOTE;
  resultShow({ win: g.score > 0, title: record ? 'New Best!' : 'No More Room', kicker: g.lines + ' lines burst', stars: Blocks.stars(g.score), score: g.score,
    body: prizes, buttons: [['Play again', 'gold', 'blocksNew()'], ['Lobby', 'violet', 'showBlocks()']] });
}
