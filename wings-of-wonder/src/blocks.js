// Bloom Blocks (2026-12-17, user: "games for all ages, just tap and collect for 10-15 minutes"; a block puzzle without a timer).
// A 9 x 9 board, three pieces in the tray; drag a piece onto the board. A full row, column or 3 x 3 square bursts.
// When no piece of the tray fits anywhere, the run ends. Rules in `Blocks` (pure, tested in scripts/test.mjs); the
// screen is below the BLOCKS_UI marker. The run is kept in the save (S.blocks.run), so she can leave and come back.
// All numbers are placeholders.
const Blocks = {
  size: 9,
  tiles: 8,              // colours of the tile atlas blocks-tiles (4 x 2)
  dealTiles: 7,          // the pale white-wing tile (7) is no longer dealt: it was hard to see on the board (2026-12-18); old runs keep it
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
  stars(score) { return score >= 4000 ? 3 : score >= 1500 ? 2 : score >= 400 ? 1 : 0; },   // a full bot game is ~1,200 points (2026-12-18)
  // Reward of a rewarded run (two a UTC day, shared runTake): gold and XP by the score, chests at 1,500 / 4,000 points.
  reward(score) {
    const items = []; if (score >= 1500) items.push('chest1'); if (score >= 4000) items.push('chest2');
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
      const tray = [0, 1, 2].map(() => ({ s: this.pick(rng, g.kid), k: Math.floor(rng() * this.dealTiles) }));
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
  // Lines a piece would burst if it were placed at (r, c) (for the glow while dragging); [] when it does not fit.
  preview(g, s, r, c) { if (!this.fits(g, s, r, c)) return []; const grid = g.grid; const copy = { grid: grid.slice() }; for (const [dr, dc] of this.shapes[s].c) copy.grid[(r + dr) * 9 + c + dc] = 0; return this.full(copy); },
  // Tap mode: where piece s goes when the board cell (r, c) is tapped: the tapped cell becomes one of the piece's cells
  // (its middle cell first, then the others); null when no way fits.
  tapSpot(g, s, r, c) { const sh = this.shapes[s].c, my = sh.reduce((a, x) => a + x[0], 0) / sh.length, mx = sh.reduce((a, x) => a + x[1], 0) / sh.length;
    const order = sh.slice().sort((a, b) => Math.hypot(a[0] - my, a[1] - mx) - Math.hypot(b[0] - my, b[1] - mx));
    for (const [dr, dc] of order) if (this.fits(g, s, r - dr, c - dc)) return [r - dr, c - dc]; return null; },
  // A good move for the hint: the placement of a tray piece that bursts the most lines (ties: the first found).
  hint(g) { let best = null; g.tray.forEach((p, i) => { if (!p) return; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (this.fits(g, p.s, r, c)) { const n = this.preview(g, p.s, r, c).length; if (!best || n > best.n) best = { i, r, c, n }; } }); return best; },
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
// Second look (2026-12-18, user: "a complete mess, we don't understand how to play, nothing works, things stick over the menu"):
// - the dragged piece floats above the finger at board size, and the board shows the piece itself (faded) exactly where it will land,
//   plus a gold glow on every row / column / square that would burst; a drop that does not fit flies back to the tray;
// - ONE drag at a time with pointer capture; a second finger is ignored; every exit path (lift, cancel, lost capture, leaving the
//   screen) removes the floating piece (`blkClean`), so nothing can stay over the menu again;
// - a tap on a piece selects it, a tap on the board places it there (for little hands);
// - first game: an animated hand shows the drag, then a line explains bursting; an idle hint after 10 s; a "?" card;
// - pieces that fit nowhere turn grey with "No room"; the end greys the board and says "No more room!" before the result.
let blkDrag = null, blkSel = -1, blkMode = 'solo', blkTemp = null, blkIdle = 0, blkMsgT = 0, blkScoreShown = 0, blkHandA = null, blkHandT = 0, blkDone = null;   // blkMode solo / kid / duo; kid and duo runs live only in blkTemp
function blocksState() { if (!S.blocks) S.blocks = { best: 0, runs: 0 }; return S.blocks; }
function blkRun() { return blkMode === 'solo' ? blocksState().run : blkTemp; }
function blkTile(k, cls = '') { return `<i class="bk-t ${cls}" style="--tx:${k % 4};--ty:${k >> 2}"></i>`; }
function blkShape(s) { const sh = Blocks.shapes[s].c; return { sh, h: Math.max(...sh.map(x => x[0])) + 1, w: Math.max(...sh.map(x => x[1])) + 1 }; }
function blkPieceHtml(p, cls = '') { const { sh, h, w } = blkShape(p.s); return `<div class="bz-piece ${cls}" style="--pw:${w};--ph:${h}">${sh.map(([r, c]) => `<span style="grid-row:${r + 1};grid-column:${c + 1}">${blkTile(p.k)}</span>`).join('')}</div>`; }
function blkClean() {
  if (blkDrag) { const d = blkDrag; blkDrag = null; d.off?.(); try { d.slot.releasePointerCapture?.(d.id); } catch (e) {} d.slot.classList?.remove('lift'); }
  blkHandStop();
  if (typeof document.querySelectorAll === 'function') document.querySelectorAll('.bk-ghost,.bz-hand').forEach(e => e.remove());
  if (typeof $ === 'function' && $('#bkBoard')) blkClearMarks();
  clearTimeout(blkIdle); blkIdle = 0;
}
function blkHandStop() { try { blkHandA?.cancel(); } catch (e) {} blkHandA = null; clearTimeout(blkHandT); blkHandT = 0; }
// ---- lobby ----
function showBlocks() {
  blkClean(); blkSel = -1; blkSettleOld();
  const st = blocksState(), left = runsLeft('blocks'), kid = typeof Family !== 'undefined' && Family.kid('blocks'); blkMode = 'solo';
  const row = [0, 1, 2, 4, 3].map((k, i) => blkTile(k, i === 4 ? 'last' : '')).join('');
  $('#main').innerHTML = `<section class="bk-room bk-lobby bz-lobby" style="--bk-bg:url('${artPath('blocks-bg')}');--bk-tiles:url('${artPath('blocks-tiles')}')">
    <button class="bk-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <h1 class="bk-title">Bloom Blocks</h1>
    <div class="bz-cover"><img src="${artPath('blocks-cover')}" alt=""></div>
    <div class="bz-how"><p class="bz-howh">How to play</p>
      <div class="bz-steps">
        <div class="bz-step"><div class="bz-ill"><div class="bz-mini">${blkPieceHtml({ s: 11, k: 1 })}</div><i class="bz-arrow">↓</i></div><b>1. Drag a piece</b><small>from the tray onto the board</small></div>
        <div class="bz-step"><div class="bz-ill"><div class="bz-line">${row}</div></div><b>2. Fill a line</b><small>a whole row, column or 3 × 3 square</small></div>
        <div class="bz-step"><div class="bz-ill"><div class="bz-pop">✿<em>+20</em></div></div><b>3. It blooms!</b><small>the line bursts and gives points</small></div>
      </div>
      <p class="bz-howf">No timer. The game ends when no piece fits on the board.</p></div>
    <div class="bz-stats"><span>Best<b>${fmt(st.best)}</b></span><span>Rewarded games today<b>${left}/${RUN_DAILY}</b></span></div>
    ${typeof familyBar === 'function' ? familyBar('blocks') : ''}
    <div class="bk-acts">${kid ? `<button class="bk-gold" onclick="blocksNew()">${denPlain}${wico('bear')} Play</button>` : st.run && !st.run.over ? `<button class="bk-gold" onclick="blocksPlay()">${denPlain}Continue · ${fmt(st.run.score)}</button><button class="bk-lilac" onclick="blocksNewAsk()">${denPlain}New game</button>` : `<button class="bk-gold" onclick="blocksNew()">${denPlain}${left ? 'Play' : 'Practice'}</button>`}</div>
  </section>`;
}
function blocksNewAsk() { sureAsk('Start a new game?', [['lose', `Your open game with ${fmt(blocksState().run?.score || 0)} points. It pays nothing.`]], 'New game', blocksNew, { no: 'Keep it' }); }
function blocksNew() {
  blkClean(); blkSel = -1;
  if (typeof Family !== 'undefined' && Family.kid('blocks')) { blkMode = 'kid'; blkTemp = Blocks.create(Math.random, { kid: true }); blocksPlay(); return; }
  blkMode = 'solo'; blkSettleOld(); const st = blocksState(); st.run = Blocks.create(); save(); blocksPlay();
}
function blocksDuo() { blkClean(); blkSel = -1; famEnsure('blocks'); blkMode = 'duo'; blkTemp = Blocks.create(Math.random, { duo: true, kid: Family.kid('blocks') }); blocksPlay(); }
function blocksLeave() { blkClean(); blkSel = -1; showBlocks(); }
function blocksHelp() {
  const at = (id, c, r, n, w = 60, h = 60) => `<span style="display:block;width:${w}px;height:${h}px;background:url('${artPath(id)}') ${c > 1 ? (n % c) / (c - 1) * 100 : 0}% ${r > 1 ? Math.floor(n / c) / (r - 1) * 100 : 0}% / ${c * 100}% ${r * 100}% no-repeat"></span>`;
  const sq = `<span style="display:grid;grid-template-columns:repeat(2,26px);gap:2px">${at('blocks-tiles', 4, 2, 1, 26, 26).repeat(4)}</span>`;
  howPop('How to play', [
    [sq + '<i>↓</i>', 'Drag a piece', 'Or tap it, then tap the board.'],
    [`<span style="display:flex;gap:2px">${[0, 2, 3, 5, 6].map(k => at('blocks-tiles', 4, 2, k, 16, 16)).join('')}</span>`, 'Fill a line', 'A row, column or 3 × 3 square blooms.'],
    ['<b class="hw-big">✿ +20</b>', 'Burst again', 'Bursts one after another build a streak.']],
    'No room for any piece: the game ends.');
}
// ---- game screen ----
function blkTopHtml() {
  const g = blkRun(), st = blocksState();
  if (blkMode === 'duo') return familyScoreBar(g.over ? -1 : g.duo.turn, g.duo.pts, `<span class="fam-left">${g.duo.left[0] + g.duo.left[1]} pieces left</span>`);
  return `<div class="bz-score"><small>Score</small><b id="bkScore">${fmt(g.score)}</b></div>`
    + (blkMode === 'kid' ? `<span class="bz-chip kid">${wico('bear')} Kid mode</span>` : `<span class="bz-chip">${wico('crown')} Best <b>${fmt(Math.max(st.best, g.score))}</b></span>`)
    + `<span class="bz-streak ${g.streak > 1 ? 'on' : ''}" id="bzStreak">Streak ×${Blocks.streakMul(g.streak)}</span>`;
}
function blkTrayHtml() {
  const g = blkRun();
  return g.tray.map((p, i) => { if (!p) return `<div class="bz-slot empty"></div>`; const fit = Blocks.anyFit(g, p.s);
    return `<div class="bz-slot ${fit ? '' : 'nofit'} ${blkSel === i ? 'sel' : ''}" data-i="${i}" onpointerdown="blkDown(event,${i})">${blkPieceHtml(p)}${fit ? '' : '<em class="bz-noroom">No room</em>'}</div>`; }).join('');
}
function blocksPlay() {
  blkClean();
  const st = blocksState(); if (blkMode === 'solo' && !st.run) st.run = Blocks.create(); const g = blkRun();
  screenChangedAt = Date.now(); blkScoreShown = g.score;
  $('#main').innerHTML = `<section class="bk-room bz-game bk-${blkMode}" style="--bk-bg:url('${artPath('blocks-bg')}');--bk-tiles:url('${artPath('blocks-tiles')}')">
    <div class="bz-top ${blkMode}"><button class="bk-back" data-back onclick="blocksLeave()" aria-label="Back">‹</button><div class="bz-topin" id="bkTop">${blkTopHtml()}</div><button class="bz-q" onclick="blocksHelp()" aria-label="How to play">?</button></div>
    <div class="bz-wrap" id="bzWrap"><div class="bz-board" id="bkBoard" onpointerdown="blkBoardDown(event)">${g.grid.map((k, n) => `<i class="bz-cell ${(Math.floor(n / 27) + Math.floor(n % 9 / 3)) % 2 ? 'q1' : 'q0'}" data-n="${n}">${k >= 0 ? blkTile(k) : ''}</i>`).join('')}</div><div class="bk-fx" id="bkFx"></div></div>
    <p class="bz-msg" id="bzMsg"></p>
    <div class="bz-tray" id="bkTray">${blkTrayHtml()}</div>
  </section>`;
  blkSize(); blkTutStart(); blkIdleArm();
  if (g.over) { if (blkMode === 'solo') blkSettle(); setTimeout(() => blkGameOver(g), 300); }
}
// tray pieces all use one cell size: big enough to see, and a 5-long piece still fits its slot
function blkSize() {
  const b = $('#bkBoard'), tr = $('#bkTray'); if (!b || !tr) return;
  const cell = b.clientWidth / 9.6, sl = tr.querySelector('.bz-slot'), sw = sl ? sl.clientWidth : tr.clientWidth / 3, sh = sl ? sl.clientHeight : tr.clientHeight;
  // the biggest of the three pieces decides, so small pieces are not drawn tiny (2026-12-25, phone)
  const big = blkRun().tray.reduce((m, p) => p ? Math.max(m, ...Blocks.shapes[p.s].c.map(([r, c]) => Math.max(r, c) + 1)) : m, 3) + .4;
  tr.style.setProperty('--s', Math.floor(Math.min(cell * .8, (sw - 12) / big, (sh - 12) / big)) + 'px');
}
window.addEventListener?.('resize', () => { if (screen === 'blocks' && $('#bkBoard')) { if (blkDrag) blkClean(); blkSize(); } });
function blkCells() { return $('#bkBoard').children; }
function blkClearMarks() { const b = $('#bkBoard'); if (!b?.querySelectorAll) return; b.querySelectorAll('.pv,.lg,.no,.hintc').forEach(el => { el.classList.remove('pv', 'lg', 'no', 'hintc'); el.querySelector('.bz-pvt')?.remove(); }); }
function blkRedraw() {
  const g = blkRun(), b = $('#bkBoard'); if (!b) return;
  [...b.children].forEach(el => { const k = g.grid[+el.dataset.n]; el.innerHTML = k >= 0 ? blkTile(k) : ''; el.classList.remove('pv', 'lg', 'no', 'hit', 'hintc'); });
  $('#bkTray').innerHTML = blkTrayHtml(); $('#bkTop').innerHTML = blkTopHtml(); blkSize();
}
function blkMsg(text, ms = 0, cls = '') { const m = $('#bzMsg'); if (!m) return; clearTimeout(blkMsgT); m.className = 'bz-msg ' + cls + (text ? ' on' : ''); m.innerHTML = text ? '<span>' + text + '</span>' : ''; if (ms) blkMsgT = setTimeout(() => { if ($('#bzMsg') === m) { m.className = 'bz-msg'; m.innerHTML = ''; } }, ms); }
// board geometry: the first cell's top-left and the cell pitch
function blkGeo() { const cs = blkCells(), a = cs[0].getBoundingClientRect(), z = cs[80].getBoundingClientRect(); return { x: a.left, y: a.top, pitch: (z.left - a.left) / 8, size: a.width }; }
// ---- drag ----
function blkDown(e, i) {
  if (blkDrag && !blkDrag.slot.isConnected) blkClean();   // a drag whose slot is gone can never block the next one
  const run = blkRun(), p = run?.tray[i]; if (!p || run.over || blkDrag || (e.button && e.button !== 0)) return;
  e.preventDefault(); blkIdleStop();
  const slot = e.currentTarget; try { slot.setPointerCapture(e.pointerId); } catch (err) {}
  const { h, w } = blkShape(p.s), geo = blkGeo();
  blkDrag = { id: e.pointerId, i, p, h, w, geo, slot, x0: e.clientX, y0: e.clientY, t0: Date.now(), on: false, at: null, ghost: null, lift: geo.pitch * 1.2 + 26 };
  // listeners on the window (capture), filtered by this finger, removed by d.off() on every exit
  const d = blkDrag, id = e.pointerId;
  const move = ev => { if (blkDrag === d && ev.pointerId === id) blkMove(ev); };
  const end = ev => { if (blkDrag !== d || ev.pointerId !== id) return; if (ev.type === 'lostpointercapture' && slot.isConnected) return; d.off(); blkUp(ev); };
  const lost = ev => { if (blkDrag === d && ev.pointerId === id && !slot.isConnected) { d.off(); blkClean(); } };
  d.off = () => { window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', end, true); window.removeEventListener('pointercancel', end, true); slot.removeEventListener('lostpointercapture', lost); d.off = () => {}; };
  window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', end, true); window.addEventListener('pointercancel', end, true); slot.addEventListener('lostpointercapture', lost);
}
function blkStartDrag() {
  const d = blkDrag; d.on = true; blkSel = -1; document.querySelectorAll('.bz-slot.sel').forEach(el => el.classList.remove('sel'));
  document.querySelectorAll('.bk-ghost').forEach(el => el.remove());
  const ghost = document.createElement('div'); ghost.className = 'bk-ghost bz-ghost';
  ghost.style.cssText = `--pw:${d.w};--ph:${d.h};--cs:${d.geo.size}px;--gap:${d.geo.pitch - d.geo.size}px;--bk-tiles:url('${artPath('blocks-tiles')}')`;
  ghost.innerHTML = blkPieceHtml(d.p, 'big'); document.body.appendChild(ghost); d.ghost = ghost; d.slot.classList.add('lift');
  document.querySelector('.bz-hand')?.remove();
  if (typeof wowSfx === 'function') wowSfx('tap');
}
function blkMove(e) {
  const d = blkDrag; if (!d) return;
  if (screen !== 'blocks' || !$('#bkBoard')) { blkClean(); return; }
  if (!d.on) { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8) return; blkStartDrag(); }
  const W = d.w * d.geo.pitch, H = d.h * d.geo.pitch, x = e.clientX - W / 2, y = e.clientY - H - d.lift;
  const c = Math.round((x - d.geo.x) / d.geo.pitch), r = Math.round((y - d.geo.y) / d.geo.pitch), g = blkRun(), key = r + ',' + c;
  // where it fits, the piece snaps onto the cells it will take (what you see is where it lands); elsewhere it follows the finger
  const snapOk = Blocks.fits(g, d.p.s, r, c);
  d.ghost.style.transform = snapOk ? `translate(${d.geo.x + c * d.geo.pitch}px,${d.geo.y + r * d.geo.pitch}px)` : `translate(${x}px,${y}px)`;
  if (key === d.key) return; d.key = key; blkClearMarks(); d.at = null;
  if (r <= -d.h || c <= -d.w || r >= 9 || c >= 9) { d.ghost.classList.remove('snap'); return; }
  const cells = blkCells(), fit = Blocks.fits(g, d.p.s, r, c);
  if (fit) {
    d.at = [r, c]; d.ghost.classList.add('snap');
    for (const [dr, dc] of Blocks.shapes[d.p.s].c) cells[(r + dr) * 9 + c + dc].classList.add('pv');
    for (const l of Blocks.preview(g, d.p.s, r, c)) for (const n of Blocks.lineCells(l)) cells[n].classList.add('lg');
  } else { d.ghost.classList.remove('snap'); for (const [dr, dc] of Blocks.shapes[d.p.s].c) { const y2 = r + dr, x2 = c + dc; if (y2 >= 0 && x2 >= 0 && y2 < 9 && x2 < 9) cells[y2 * 9 + x2].classList.add('no'); } }
}
function blkUp(e) {
  const d = blkDrag; blkDrag = null; if (!d) return; d.off?.();
  try { d.slot.releasePointerCapture?.(d.id); } catch (err) {}
  if (!$('#bkBoard') || screen !== 'blocks') { blkClean(); return; }
  blkClearMarks();
  if (!d.on) {   // a tap: select / unselect the piece
    if (e.type === 'pointerup' && Date.now() - d.t0 < 600) { blkSel = blkSel === d.i ? -1 : d.i; $('#bkTray').innerHTML = blkTrayHtml(); blkSize(); if (blkSel >= 0) blkMsg('Now tap the board where it should go', 0, 'tip'); else blkMsg(''); }
    blkIdleArm(); return;
  }
  const ghost = d.ghost;
  if (d.at && e.type === 'pointerup') { ghost.remove(); blkPlace(d.i, d.at[0], d.at[1]); return; }
  // not placed: the piece flies back to its slot
  d.slot.classList.remove('lift');
  const sr = d.slot.getBoundingClientRect(), W = d.w * d.geo.pitch, H = d.h * d.geo.pitch;
  ghost.classList.add('back'); ghost.style.transform = `translate(${sr.left + sr.width / 2 - W / 2}px,${sr.top + sr.height / 2 - H / 2}px) scale(.6)`; ghost.style.opacity = '0';
  setTimeout(() => ghost.remove(), 260);
  if (e.type === 'pointerup' && d.key) blkMsg(Blocks.anyFit(blkRun(), d.p.s) ? 'It does not fit there. Try a spot that turns green.' : 'This piece has no room anywhere.', 2600, 'warn');
  blkIdleArm();
}
// tap mode: a tap on the board places the chosen piece around the tapped cell
function blkBoardDown(e) {
  if (blkSel < 0 || blkDrag) return; const el = e.target.closest('.bz-cell'); if (!el) return; e.preventDefault();
  const g = blkRun(), p = g.tray[blkSel]; if (!p) { blkSel = -1; return; }
  const n = +el.dataset.n, spot = Blocks.tapSpot(g, p.s, Math.floor(n / 9), n % 9);
  if (!spot) { el.classList.add('no'); setTimeout(() => el.classList.remove('no'), 400); blkMsg('No room for it there. Tap an empty spot.', 2400, 'warn'); return; }
  const i = blkSel; blkSel = -1; blkPlace(i, spot[0], spot[1]);
}
function blkPlace(i, r, c) {
  const st = blocksState(), g = blkRun(), turn = g.duo?.turn, res = Blocks.place(g, i, r, c); if (!res) return false;
  blkSel = -1; const dealt = g.tray.every(Boolean);
  if (blkMode === 'solo') { if (g.score > st.best) st.best = g.score; if (g.over) blkSettle(); else save(); }
  blkRedraw();
  const cells = blkCells(); res.cells.forEach(n => cells[n].classList.add('hit'));
  if (dealt) document.querySelectorAll('.bz-slot').forEach((el, j) => { el.style.setProperty('--dl', j * .08 + 's'); el.classList.add('deal'); });
  if (res.lines.length || res.fresh) blkBurst(res);
  blkFloat(res); blkCount();
  if (typeof wowSfx === 'function') wowSfx(res.lines.length ? 'reward' : 'tap');
  if (res.fresh) setTimeout(() => { const fx = $('#bkFx'); if (!fx) return; const el = document.createElement('b'); el.className = 'bk-word big fresh'; el.textContent = 'Fresh garden!'; fx.appendChild(el); setTimeout(() => el.remove(), 1400); }, 500);
  if (g.duo && !g.over && g.duo.turn !== turn) setTimeout(() => { if (screen === 'blocks' && $('#bkBoard') && blkRun() === g) familyTurnFlash(g.duo.turn); }, res.lines.length ? 700 : 250);
  if ($('#bzMsg')?.textContent.startsWith('Now tap')) { if (blocksState().tut >= 1) blkTutStart(); else blkMsg(''); }
  blkTutStep(res);
  if (g.over) setTimeout(() => { if (blkRun() === g) blkGameOver(g); }, res.lines.length ? 900 : 450); else blkIdleArm();
  return true;
}
// the score counts up
function blkCount() { const g = blkRun(), el = $('#bkScore'); if (!el) return; const a = blkScoreShown, b = g.score, t0 = performance.now(); blkScoreShown = b; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  const step = t => { const q = Math.min(1, (t - t0) / 450), e2 = $('#bkScore'); if (!e2) return; e2.textContent = fmt(Math.round(a + (b - a) * q)); if (q < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function blkBurst(res) {
  const fx = $('#bkFx'), b = $('#bkBoard'); if (!fx || !b) return;
  const fb = fx.getBoundingClientRect(), geo = blkGeo(), cs = geo.size, at = n => [geo.x - fb.left + (n % 9) * geo.pitch, geo.y - fb.top + Math.floor(n / 9) * geo.pitch];
  for (const [n, k] of res.cleared) { const [x, y] = at(n), el = document.createElement('span'); el.className = 'bk-pop'; el.style.cssText = `left:${x}px;top:${y}px;width:${cs}px;height:${cs}px;--d:${((n % 9) + Math.floor(n / 9)) * .018}s`; el.innerHTML = blkTile(k); fx.appendChild(el); setTimeout(() => el.remove(), 900);
    for (let j = 0; j < 2; j++) { const sp = document.createElement('i'); sp.className = 'bz-spark'; sp.style.cssText = `left:${x + cs / 2}px;top:${y + cs / 2}px;--dx:${(Math.random() - .5) * 120}px;--dy:${-40 - Math.random() * 80}px;--d:${((n % 9) + Math.floor(n / 9)) * .018}s`; fx.appendChild(sp); setTimeout(() => sp.remove(), 1000); } }
  for (const l of res.lines) { const cells = Blocks.lineCells(l), r0 = Math.min(...cells.map(n => Math.floor(n / 9))), c0 = Math.min(...cells.map(n => n % 9)), r1 = Math.max(...cells.map(n => Math.floor(n / 9))), c1 = Math.max(...cells.map(n => n % 9)), [x, y] = at(r0 * 9 + c0);
    const el = document.createElement('i'); el.className = 'bk-beam ' + (l < 9 ? 'row' : l < 18 ? 'col' : 'sq'); el.style.cssText = `left:${x}px;top:${y}px;width:${(c1 - c0) * geo.pitch + cs}px;height:${(r1 - r0) * geo.pitch + cs}px`; fx.appendChild(el); setTimeout(() => el.remove(), 800); }
}
function blkFloat(res) {
  const fx = $('#bkFx'); if (!fx) return;
  const words = ['', 'Bloom!', 'Double Bloom!', 'Triple Bloom!', 'Garden Burst!'], el = document.createElement('b'), n = res.lines.length;
  el.className = 'bk-word' + (n ? ' big' : ' small'); el.innerHTML = n ? `${words[Math.min(4, n)]}<small>+${fmt(res.pts)}${res.streak > 1 ? ' · streak ×' + Blocks.streakMul(res.streak) : ''}</small>` : '+' + res.pts;
  if (!n) { const geo = blkGeo(), fb = fx.getBoundingClientRect(), mid = res.cells[Math.floor(res.cells.length / 2)]; el.style.left = (geo.x - fb.left + (mid % 9 + .5) * geo.pitch) + 'px'; el.style.top = (geo.y - fb.top + Math.floor(mid / 9) * geo.pitch) + 'px'; }
  fx.appendChild(el); setTimeout(() => el.remove(), n ? 1300 : 700);
}
function blkGameOver(gg) {
  const g = gg || blkRun(); if (!g || !g.over || screen !== 'blocks' || !$('#bkBoard')) return; blkClean();
  if (blkMode === 'duo') { blocksEnd(g); return; }
  [...blkCells()].forEach((el, n) => { if (el.firstChild) { el.style.setProperty('--dd', ((n % 9) + Math.floor(n / 9)) * .03 + 's'); el.classList.add('dead'); } });
  const fx = $('#bkFx'); if (fx) { const el = document.createElement('b'); el.className = 'bz-over'; el.innerHTML = 'No more room!<small>None of the pieces fits</small>'; fx.appendChild(el); }
  blkMsg('');
  setTimeout(() => { if (blkRun() === g) blocksEnd(g); }, 1700);
}
// ---- first-game help and idle hint ----
function blkTutStart() {
  const st = blocksState(); if (blkMode === 'duo') { blkMsg(''); return; }
  if (!(st.tut >= 1)) { blkMsg('<b>Drag</b> a piece from below onto the board', 0, 'tip'); blkHandStop(); blkHandT = setTimeout(blkHand, 500); }
  else if (st.tut === 1) blkMsg('Fill a whole <b>row</b>, <b>column</b> or <b>3 × 3 square</b> to make it bloom!', 0, 'tip');
  else blkMsg('');
}
function blkTutStep(res) {
  const st = blocksState(); if (blkMode === 'duo') return;
  if (!(st.tut >= 1)) { st.tut = 1; save(); blkMsg('Great! Now fill a whole <b>row</b>, <b>column</b> or <b>3 × 3 square</b> to make it bloom!', 0, 'tip'); return; }
  if (st.tut === 1 && res.lines.length) { st.tut = 2; save(); blkMsg('Bloom! Keep going: more lines at once give more points.', 3200, 'tip'); return; }
  if (st.tut >= 2 && $('#bzMsg')?.classList.contains('tip')) blkMsg('');
}
// the animated hand: a piece from the first slot that fits glides to a spot where it fits, again and again until she drags
function blkHand() {
  blkHandT = 0; if (screen !== 'blocks' || blkMode === 'duo' || !$('#bkBoard') || blocksState().tut >= 1) return;
  if (blkDrag || blkSel >= 0) { blkHandT = setTimeout(blkHand, 1500); return; }   // wait while a finger is down or a piece is chosen
  const g = blkRun(), h = g && !g.over && Blocks.hint(g); if (!h) return;
  blkHandStop(); document.querySelector('.bz-hand')?.remove();
  const slot = document.querySelector(`.bz-slot[data-i="${h.i}"]`); if (!slot) return;
  const geo = blkGeo(), { w, h: ph } = blkShape(g.tray[h.i].s), sr = slot.getBoundingClientRect();
  const hand = document.createElement('div'); hand.className = 'bz-hand'; hand.style.cssText = `--pw:${w};--ph:${ph};--cs:${geo.size}px;--gap:${geo.pitch - geo.size}px;--bk-tiles:url('${artPath('blocks-tiles')}')`;
  hand.innerHTML = blkPieceHtml(g.tray[h.i], 'big') + '<i class="bz-finger">👆</i>'; document.body.appendChild(hand);
  const W = w * geo.pitch, H = ph * geo.pitch, from = `translate(${sr.left + sr.width / 2 - W / 2}px,${sr.top + sr.height / 2 - H / 2}px) scale(.62)`, to = `translate(${geo.x + h.c * geo.pitch}px,${geo.y + h.r * geo.pitch}px) scale(1)`;
  const a = hand.animate([{ transform: from, opacity: 0 }, { transform: from, opacity: 1, offset: .15 }, { transform: to, opacity: 1, offset: .7 }, { transform: to, opacity: 1, offset: .85 }, { transform: to, opacity: 0 }], { duration: 2400, easing: 'ease-in-out' });
  blkHandA = a; a.onfinish = () => { hand.remove(); if (blkHandA === a) { blkHandA = null; blkHandT = setTimeout(blkHand, 500); } };
}
function blkIdleStop() { clearTimeout(blkIdle); blkIdle = 0; if (blkHandA) { blkHandStop(); document.querySelector('.bz-hand')?.remove(); if (!(blocksState().tut >= 1)) blkHandT = setTimeout(blkHand, 4000); } const b = $('#bkBoard'); b?.querySelectorAll('.hintc').forEach(el => el.classList.remove('hintc')); document.querySelectorAll('.bz-slot.hint').forEach(el => el.classList.remove('hint')); }
function blkIdleArm() {
  clearTimeout(blkIdle); if (blkMode === 'duo') return;
  blkIdle = setTimeout(() => { const g = blkRun(); if (screen !== 'blocks' || !g || g.over || blkDrag || !$('#bkBoard') || !(blocksState().tut >= 1)) return; const h = Blocks.hint(g); if (!h) return;
    const cells = blkCells(); for (const [dr, dc] of Blocks.shapes[g.tray[h.i].s].c) cells[(h.r + dr) * 9 + h.c + dc].classList.add('hintc');
    document.querySelector(`.bz-slot[data-i="${h.i}"]`)?.classList.add('hint'); }, 10000);
}
document.addEventListener?.('visibilitychange', () => { if (document.hidden && blkDrag) blkClean(); });
// Paying happens the moment the run is over (blkSettle), so leaving early or starting a new game never loses the reward;
// the result window comes after the grey-out. A finished run found later (reload) is settled on the next lobby / new game.
function blkSettle() {
  const st = blocksState(), g = st.run; if (!g || !g.over || g.paid) return blkDone?.g === g ? blkDone : null;
  const record = g.score >= st.best && g.score > 0, paid = g.score > 0 && runTake('blocks');
  if (g.score > 0 && !g.kid && typeof arcadeScore === 'function') arcadeScore('blocks', g.score);
  if (g.score > st.best) st.best = g.score;
  st.runs = (st.runs || 0) + 1; g.paid = true;   // kept (marked) until the result has been shown, so the screen can still draw it
  let prize = null; if (paid) { prize = Blocks.reward(g.score); for (const id of prize.items) WonderGear.bagAdd(S, id, 1); prize.xp = gain(prize.gold, 0, prize.xp).xp; } else save();
  blkDone = { g, record, prize }; return blkDone;
}
function blkSettleOld() { blkDone = null; const st = blocksState(); if (st.run?.over) { blkSettle(); if (st.run?.paid) { delete st.run; save(); } } }
function blocksEnd(gg) {
  const g = gg || blkRun(); if (!g || !g.over || screen !== 'blocks' || !$('#bkBoard')) return;
  blkClean();
  if (blkMode === 'duo') { if (blkTemp !== g) return; blkTemp = null; familyEnd(g.duo.pts, g.lines + ' lines burst'); return; }
  if (blkMode === 'kid') { if (blkTemp !== g) return; blkTemp = null; resultShow({ win: true, title: 'Well done!', kicker: g.lines + ' lines burst', stars: 3, score: g.score, body: '<p class="wr-line">Just for fun</p>', buttons: [['Play again', 'gold', 'blocksNew()'], ['Lobby', 'violet', 'showBlocks()']] }); return; }
  const st = blocksState(), done = blkDone?.g === g ? blkDone : blkSettle(); if (!done || done.g !== g) return; blkDone = null;
  if (st.run === g) { delete st.run; save(); }
  const prize = done.prize; bagArtVars?.();
  const tile = (icon, n, name, hue, i) => `<span class="wr-prize" style="--rarity:${hue};--d:${1.2 + i * .15}s">${icon}<b>${n}</b><small>${name}</small></span>`;
  const prizes = prize ? `<div class="wr-prizes">${[tile(uiIcon('gold'), '+' + fmt(prize.gold), 'Gold', '#ffcf5a', 0), tile(uiIcon('exp'), '+' + xpFmt(prize.xp), 'XP', '#8fd0ff', 1), ...prize.items.map((id, i) => tile(bagIcon(id), '×1', WonderGear.bagItemById[id].name, bagHue(WonderGear.bagItemById[id].rarity), i + 2))].join('')}</div>` : PRACTICE_NOTE;
  resultShow({ win: g.score > 0, title: done.record ? 'New Best!' : 'No More Room', kicker: g.lines + ' lines burst', stars: Blocks.stars(g.score), score: g.score,
    body: prizes, buttons: [['Play again', 'gold', 'blocksNew()'], ['Lobby', 'violet', 'showBlocks()']] });
}
