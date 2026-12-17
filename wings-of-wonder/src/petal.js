// Petal Swap (2026-12-17, user: "three in a row with a map of levels, for all ages, 10-15 minutes"): swap two
// neighbouring flowers to line up three or more of one kind. Four in a line make a Line Blossom (clears its row or
// column), an L or T of five a Seed Bomb (3 x 3), five in a line a Rainbow Bloom (swap it with a flower: every flower
// of that kind goes). Every level asks for flowers of some kinds within a number of moves; the map of levels goes on
// and on. Rules in `Petal` (pure, tested in scripts/test.mjs); screen below the PETAL_UI marker. Placeholders.
const Petal = {
  W: 8, H: 8,
  names: ['Rose', 'Sunflower', 'Bluebell', 'Clover', 'Violet', 'Daisy'],
  RAINBOW: 6, BOMB: 7,                  // tile atlas cells of the two colourless specials
  // sp: 0 plain, 1 line (row), 2 line (column), 3 seed bomb, 4 rainbow bloom
  hash(n, salt) { let h = 2166136261 ^ salt; h = Math.imul(h ^ n, 16777619); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
  // Level n: goals (kinds and counts) and moves; harder slowly, every 5th a little bigger, every 10th three goals.
  level(n) {
    const kinds = n <= 3 ? 5 : 6, goalsN = n <= 2 ? 1 : n % 10 === 0 || n > 25 ? 3 : 2;
    const pool = [...Array(kinds).keys()].sort((a, b) => this.hash(n, a + 7) - this.hash(n, b + 7)).slice(0, goalsN);
    const each = Math.min(48, Math.round((n <= 2 ? 12 : 9) + n * .9 + (n % 5 === 0 ? 5 : 0)));
    return { n, kinds, moves: 20 + (goalsN - 1) * 4 + (n % 5 === 0 ? 3 : 0), goals: pool.map(k => ({ k, n: each })) };
  },
  // Stars: 1 = goals reached; 2 = with 3+ moves to spare; 3 = with 6+ moves to spare.
  stars(left) { return left >= 6 ? 3 : left >= 3 ? 2 : 1; },
  reward(n) { const items = n % 10 === 0 ? ['chest2'] : n % 5 === 0 ? ['chest1'] : []; return { gold: Math.min(2000, 200 + 20 * n), xp: Math.min(180, 20 + 2 * n), items }; },
  starPearls: 20,                       // Moon Pearls for every star earned for the first time
  // Family play (family.js): kid mode = the level without a move limit (it is never lost); Play together = a free board
  // without goals, `duoMoves` swaps each in turn, each swap's points (with its chains) go to the player who made it.
  duoMoves: 8,
  create(n, rng = Math.random, opt = {}) {
    const L = this.level(n), g = { n, kinds: L.kinds, moves: L.moves, goals: L.goals.map(x => ({ ...x, got: 0 })), score: 0, seq: 0, cells: [], made: 0, chain: 0, won: false, lost: false };
    if (opt.kid) g.kid = true;
    if (opt.duo) { g.duo = { turn: 0, pts: [0, 0] }; g.goals = []; g.moves = 2 * this.duoMoves; g.kinds = 6; }
    for (let i = 0; i < 64; i++) { let k; do k = Math.floor(rng() * g.kinds); while (this.wouldMatch(g, i, k)); g.cells[i] = this.tile(g, k); }
    if (!this.hasMove(g)) this.shuffle(g, rng);
    return g;
  },
  tile(g, k, sp = 0) { return { id: ++g.seq, k, sp }; },
  wouldMatch(g, i, k) { const x = i % 8, y = i >> 3, c = g.cells;
    return (x >= 2 && c[i - 1]?.k === k && c[i - 2]?.k === k && !c[i - 1].sp && !c[i - 2].sp) || (y >= 2 && c[i - 8]?.k === k && c[i - 16]?.k === k && !c[i - 8].sp && !c[i - 16].sp); },
  color(t) { return t && t.sp !== 3 && t.sp !== 4 ? t.k : -1; },     // bombs and rainbows match nothing
  // Runs of three or more: [{cells, dir}] (dir 'h' / 'v').
  runs(g) {
    const out = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8;) { const k = this.color(g.cells[y * 8 + x]); let e = x + 1; while (e < 8 && k >= 0 && this.color(g.cells[y * 8 + e]) === k) e++; if (k >= 0 && e - x >= 3) out.push({ dir: 'h', cells: [...Array(e - x).keys()].map(d => y * 8 + x + d) }); x = e; }
    for (let x = 0; x < 8; x++) for (let y = 0; y < 8;) { const k = this.color(g.cells[y * 8 + x]); let e = y + 1; while (e < 8 && k >= 0 && this.color(g.cells[e * 8 + x]) === k) e++; if (k >= 0 && e - y >= 3) out.push({ dir: 'v', cells: [...Array(e - y).keys()].map(d => (y + d) * 8 + x) }); y = e; }
    return out;
  },
  // Joins crossing runs into groups; each group may leave one special behind.
  groups(g) {
    const runs = this.runs(g), groups = [];
    for (const r of runs) { const hit = groups.filter(gr => r.cells.some(c => gr.cells.has(c))); const gr = hit[0] || { cells: new Set(), runs: [] };
      for (const o of hit.slice(1)) { o.cells.forEach(c => gr.cells.add(c)); gr.runs.push(...o.runs); groups.splice(groups.indexOf(o), 1); }
      r.cells.forEach(c => gr.cells.add(c)); gr.runs.push(r); if (!hit.length) groups.push(gr); }
    return groups;
  },
  adj(a, b) { return a >= 0 && b >= 0 && a < 64 && b < 64 && ((a >> 3 === b >> 3 && Math.abs(a - b) === 1) || Math.abs(a - b) === 8); },
  // Swap two neighbours. Returns {ok:false} if nothing would happen (then nothing changes and no move is spent),
  // otherwise {ok:true, combo:[cells cleared by a special combination]} and one move is spent.
  swap(g, a, b) {
    if (g.won || g.lost || !this.adj(a, b)) return { ok: false };
    const A = g.cells[a], B = g.cells[b], spA = A.sp, spB = B.sp;
    [g.cells[a], g.cells[b]] = [B, A];
    let combo = null;
    if (spA === 4 || spB === 4) {   // rainbow
      const other = spA === 4 ? B : A;
      combo = other.sp === 4 ? [...Array(64).keys()] : [a, b, ...g.cells.map((t, i) => this.color(t) === other.k && other.sp !== 3 ? i : -1).filter(i => i >= 0)];
      if (other.sp === 3) combo = [...Array(64).keys()].filter(i => Math.abs((i % 8) - (b % 8)) <= 2 && Math.abs((i >> 3) - (b >> 3)) <= 2).concat([a]);
    } else if (spA === 3 || spB === 3) {   // bomb: 3 x 3 where it lands (5 x 5 with another bomb), a line with it: 3 rows + 3 columns
      const r = spA === 3 && spB === 3 ? 2 : 1, line = spA === 1 || spA === 2 || spB === 1 || spB === 2, at = spA === 3 ? b : a;
      combo = line ? [...Array(64).keys()].filter(i => Math.abs((i % 8) - (at % 8)) <= 1 || Math.abs((i >> 3) - (at >> 3)) <= 1)
        : [...Array(64).keys()].filter(i => Math.abs((i % 8) - (at % 8)) <= r && Math.abs((i >> 3) - (at >> 3)) <= r).concat([a, b]);
    } else if (spA && spB) combo = [...Array(64).keys()].filter(i => i % 8 === b % 8 || i >> 3 === b >> 3);   // two lines: a cross
    if (!combo && !this.runs(g).length) { [g.cells[a], g.cells[b]] = [A, B]; return { ok: false }; }
    g.moves--; g.chain = 0; g.focus = [a, b];
    return { ok: true, combo: combo ? [...new Set(combo)] : null };
  },
  // Clears a set of cells and every special inside it (chained). Counts goals and score.
  blast(g, set) {
    const todo = [...set], gone = new Set();
    while (todo.length) { const i = todo.pop(); if (gone.has(i) || !g.cells[i]) continue; gone.add(i); const t = g.cells[i];
      if (t.sp === 1) for (let x = 0; x < 8; x++) todo.push((i >> 3) * 8 + x);
      if (t.sp === 2) for (let y = 0; y < 8; y++) todo.push(y * 8 + (i % 8));
      if (t.sp === 3) for (let j = 0; j < 64; j++) if (Math.abs((j % 8) - (i % 8)) <= 1 && Math.abs((j >> 3) - (i >> 3)) <= 1) todo.push(j);
      if (t.sp === 4) { const cnt = Array(g.kinds).fill(0); g.cells.forEach(o => o && this.color(o) >= 0 && cnt[o.k]++); const k = cnt.indexOf(Math.max(...cnt)); g.cells.forEach((o, j) => o && this.color(o) === k && todo.push(j)); } }
    const out = [];
    g.chain++;
    for (const i of gone) { const t = g.cells[i]; out.push({ i, t }); if (this.color(t) >= 0) { const goal = g.goals.find(x => x.k === t.k); if (goal) goal.got = Math.min(goal.n, goal.got + 1); }
      g.score += 10 * Math.min(5, g.chain); g.cells[i] = null; }
    return out;
  },
  // One round of matches. Returns null when nothing matches, else {gone:[{i,t}], made:[{i,t}]}.
  resolve(g, combo = null) {
    if (combo) { const gone = this.blast(g, combo); return { gone, made: [] }; }
    const groups = this.groups(g); if (!groups.length) return null;
    const made = [], all = new Set(), keep = new Set();
    for (const gr of groups) {
      gr.cells.forEach(c => all.add(c));
      const long = Math.max(...gr.runs.map(r => r.cells.length)), cross = gr.runs.some(r => r.dir === 'h') && gr.runs.some(r => r.dir === 'v');
      const sp = long >= 5 ? 4 : cross ? 3 : long === 4 ? (gr.runs.find(r => r.cells.length === 4).dir === 'h' ? 2 : 1) : 0;
      if (!sp) continue;
      const cells = [...gr.cells], at = (g.focus || []).find(c => gr.cells.has(c)) ?? cells[Math.floor(cells.length / 2)], k = g.cells[at].k;
      keep.add(at); made.push({ i: at, k, sp });
    }
    // specials inside the matched cells fire; the cells that turn into new specials stay
    const set = new Set([...all].filter(c => !keep.has(c)));
    const gone = this.blast(g, set);
    for (const m of made) { const t = this.tile(g, m.sp >= 3 ? (m.sp === 4 ? this.RAINBOW : this.BOMB) : m.k, m.sp); if (m.sp < 3) t.k = m.k; g.cells[m.i] = t; g.score += 50; g.made++;
      // a special made from a flower still counts as that flower for the goal
      const goal = g.goals.find(x => x.k === m.k); if (goal) goal.got = Math.min(goal.n, goal.got + 1); }
    g.focus = null;
    return { gone, made: made.map(m => ({ i: m.i, t: g.cells[m.i] })) };
  },
  // Gravity and new flowers from above. Returns [{t, from, to}] (from < 0 = new, rows above the board).
  fall(g, rng = Math.random) {
    const moves = [];
    for (let x = 0; x < 8; x++) { let w = 7;
      for (let y = 7; y >= 0; y--) { const t = g.cells[y * 8 + x]; if (t) { if (y !== w) { g.cells[w * 8 + x] = t; g.cells[y * 8 + x] = null; moves.push({ t, from: y, to: w, x }); } w--; } }
      for (let y = w, n = 1; y >= 0; y--, n++) { const t = this.tile(g, Math.floor(rng() * g.kinds)); g.cells[y * 8 + x] = t; moves.push({ t, from: -n, to: y, x }); } }
    return moves;
  },
  goalsDone(g) { return g.goals.every(x => x.got >= x.n); },
  // After the board settles: won / lost; a board without moves is shuffled.
  settle(g, rng = Math.random) {
    if (g.duo) { if (g.moves <= 0) { g.lost = true; return 'over'; } }   // lost = finished, for the shared checks
    else if (this.goalsDone(g)) { g.won = true; if (!g.kid) g.score += g.moves * 120; return 'won'; }
    else if (g.moves <= 0 && !g.kid) { g.lost = true; return 'lost'; }
    if (!this.hasMove(g)) { this.shuffle(g, rng); return 'shuffle'; }
    return '';
  },
  hasMove(g) {
    for (let i = 0; i < 64; i++) { if (g.cells[i].sp >= 3) return true;
      for (const j of [i + 1, i + 8]) { if (!this.adj(i, j)) continue; [g.cells[i], g.cells[j]] = [g.cells[j], g.cells[i]]; const ok = this.runs(g).length > 0; [g.cells[i], g.cells[j]] = [g.cells[j], g.cells[i]]; if (ok) return true; } }
    return false;
  },
  shuffle(g, rng = Math.random) {
    for (let t = 0; t < 60; t++) { const list = g.cells.slice(); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } g.cells = list; if (!this.runs(g).length && this.hasMove(g)) return; }
  },
  // Play together: the points of one swap (and everything it set off) go to the player whose turn it was.
  credit(g, before, who) { if (!g.duo) return; g.duo.pts[who] += g.score - before; g.duo.turn = 1 - who; },
  // A move the board allows (for the hint and the tests): [a, b] or null.
  hint(g) {
    for (let i = 0; i < 64; i++) for (const j of [i + 1, i + 8]) { if (!this.adj(i, j)) continue; if (g.cells[i].sp >= 3 || g.cells[j].sp >= 3) return [i, j];
      [g.cells[i], g.cells[j]] = [g.cells[j], g.cells[i]]; const ok = this.runs(g).length > 0; [g.cells[i], g.cells[j]] = [g.cells[j], g.cells[i]]; if (ok) return [i, j]; }
    return null;
  },
  // Progress: S.petal {lv: highest level cleared, st: {n: stars}}.
  valid(v) { return v === undefined || !!v && typeof v === 'object' && Number.isSafeInteger(v.lv) && v.lv >= 0 && v.lv <= 100000 && !!v.st && typeof v.st === 'object'
    && Object.entries(v.st).every(([n, s]) => /^\d+$/.test(n) && +n >= 1 && +n <= v.lv && Number.isInteger(s) && s >= 1 && s <= 3); }
};
if (typeof module !== 'undefined') module.exports = { Petal };

// PETAL_UI
let ptG = null, ptVis = null, ptBusy = false, ptSel = -1, ptFx = [], ptRaf = 0, ptHintAt = 0, ptMapN = 0;
const ptHintMs = () => ptG?.kid ? 2500 : 6000;   // kid mode shows the hint sooner
function petalState() { if (!S.petal) S.petal = { lv: 0, st: {} }; return S.petal; }
function petalTotalStars() { return Object.values(petalState().st).reduce((a, b) => a + b, 0); }
function showPetal() {
  const p = petalState(), next = p.lv + 1, top = next + 4, from = Math.max(1, next - 12), kid = typeof Family !== 'undefined' && Family.kid('petal');
  const nodes = []; for (let n = top; n >= from; n--) nodes.push(n);
  $('#main').innerHTML = `<section class="ps-room ps-map" style="--ps-bg:url('${artPath('petal-bg')}');--ps-tiles:url('${artPath('petal-tiles')}')">
    <button class="ps-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <h1 class="ps-title">Petal Swap</h1>
    <p class="ps-sum"><span>Level <b>${next}</b></span><span>★ <b>${petalTotalStars()}</b></span></p>
    <div class="ps-road" id="ptRoad">${nodes.map((n, i) => { const s = p.st[n] || 0, open = n <= next, cur = n === next, side = ['l', 'c', 'r', 'c'][n % 4];
      return `<button class="ps-node ${side} ${cur ? 'cur' : ''} ${open ? '' : 'lock'} ${s ? 'done' : ''}" ${open ? `onclick="petalOpen(${n})"` : 'disabled'}>${denPlain}<b>${n}</b>${s ? `<span class="ps-ns">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span>` : open ? '' : '<span class="ps-lock">🔒</span>'}${n % 10 === 0 ? '<i class="ps-gift">🎁</i>' : ''}</button>`; }).join('')}</div>
    ${typeof familyBar === 'function' ? familyBar('petal') : ''}
    <div class="ps-acts"><button class="ps-gold" onclick="petalOpen(${next})">${denPlain}${kid ? '🧸 ' : ''}Play level ${next}</button></div>
  </section>`;
  const cur = $('#ptRoad .cur'); cur?.scrollIntoView?.({ block: 'center' });
}
function petalOpen(n) {
  const L = Petal.level(n), p = petalState(), first = n > p.lv, rw = Petal.reward(n), kid = typeof Family !== 'undefined' && Family.kid('petal');
  bagArtVars?.();
  popup(`<div class="ps-pop" style="--ps-tiles:url('${artPath('petal-tiles')}')"><h2>Level ${n}</h2><p class="ps-pgoal">${kid ? '🧸 Kid mode: <b>no move limit</b>' : `Collect within <b>${L.moves}</b> moves`}</p>
    <div class="ps-goals">${L.goals.map(x => `<span>${ptTileHtml(x.k)}<b>${x.n}</b></span>`).join('')}</div>
    <p class="ps-pnote">${kid ? 'Just for fun: no rewards, the map stays where it is.' : first ? `First clear: ${fmt(rw.gold)} gold${rw.items.length ? ' + ' + rw.items.map(id => WonderGear.bagItemById[id].name).join(', ') : ''} · ${Petal.starPearls} Moon Pearls a new star` : `Best: ${'★'.repeat(p.st[n] || 0)} · new stars pay ${Petal.starPearls} Moon Pearls`}</p>
    <div class="ps-acts"><button class="ps-gold" onclick="$('#modal').close();petalStart(${n},'${kid ? 'kid' : 'solo'}')">${denPlain}Start</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'ps-mpop');
}
function ptTileHtml(k, cls = '') { return `<i class="ps-t ${cls}" style="--tx:${k % 4};--ty:${k >> 2}"></i>`; }
function petalDuo() { famEnsure('petal'); petalStart(1, 'duo'); }
function ptTopHtml() {
  const g = ptG; if (!g) return '';
  if (g.duo) return familyScoreBar(g.lost ? -1 : g.duo.turn, g.duo.pts, `<span class="fam-left">${Math.max(0, g.moves)} swaps left</span>`);
  return `<span class="ps-lv">Level ${g.n}</span><span class="ps-moves ${g.kid ? 'kid' : ''}">${g.kid ? '🧸 Moves' : 'Moves'}<b id="ptMoves">${g.kid ? '∞' : g.moves}</b></span>`;
}
function petalStart(n, mode = 'solo') {
  ptG = Petal.create(n, Math.random, { kid: mode === 'kid', duo: mode === 'duo' }); ptVis = new Map(); ptBusy = false; ptSel = -1; ptFx = []; ptHintAt = performance.now() + ptHintMs();
  ptG.cells.forEach((t, i) => ptVis.set(t.id, { x: i % 8, y: (i >> 3) - 8 - (7 - (i >> 3)) * .3, s: 1 }));
  screenChangedAt = Date.now();
  $('#main').innerHTML = `<section class="ps-room ps-play" style="--ps-bg:url('${artPath('petal-bg')}');--ps-tiles:url('${artPath('petal-tiles')}')">
    <div class="ps-top ${mode}"><button class="ps-back" data-back onclick="petalQuit()" aria-label="Back">‹</button><div class="ps-topin" id="ptTop">${ptTopHtml()}</div></div>
    ${mode === 'duo' ? '' : '<div class="ps-goalbar" id="ptGoals"></div>'}
    <div class="ps-boardwrap"><canvas id="ptCanvas"></canvas></div>
    <p class="ps-tip">Swap two neighbouring flowers to line up three or more.</p>
  </section>`;
  const cv = $('#ptCanvas'); cv.addEventListener('pointerdown', ptDown); cv.addEventListener('pointermove', ptMove); cv.addEventListener('pointerup', () => { ptDrag = null; });
  petalHud(); cancelAnimationFrame(ptRaf); ptRaf = requestAnimationFrame(ptFrame);
  ptBusy = true; setTimeout(() => { ptBusy = false; }, 700);
}
function petalHud() {
  if (!ptG) return; const tp = $('#ptTop'); if (tp) tp.innerHTML = ptTopHtml();
  const gl = $('#ptGoals'); if (gl) gl.innerHTML = ptG.goals.map(x => `<span class="${x.got >= x.n ? 'ok' : ''}">${ptTileHtml(x.k)}<b>${x.got >= x.n ? '✓' : x.n - x.got}</b></span>`).join('') + `<span class="ps-sc">Score<b>${fmt(ptG.score)}</b></span>`;
}
function petalQuit() {
  if (ptG && !ptG.won && !ptG.lost) { popup(`<div class="ps-pop"><h2>Leave the level?</h2><p class="ps-pnote">Your progress on this level is lost.</p><div class="ps-acts"><button class="ps-lilac" onclick="$('#modal').close()">${denPlain}Keep playing</button><button class="ps-gold" onclick="$('#modal').close();petalStop();go('petal')">${denPlain}Leave</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'ps-mpop'); return; }
  petalStop(); go('petal');
}
function petalStop() { cancelAnimationFrame(ptRaf); ptRaf = 0; ptG = null; }
let ptDrag = null;
function ptCell(e) { const cv = $('#ptCanvas'), r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); return x >= 0 && y >= 0 && x < 8 && y < 8 ? y * 8 + x : -1; }
function ptDown(e) {
  if (!ptG || ptBusy || ptG.won || ptG.lost) return; const i = ptCell(e); if (i < 0) return; e.preventDefault(); ptHintAt = performance.now() + ptHintMs();
  if (ptSel >= 0 && Petal.adj(ptSel, i)) { const a = ptSel; ptSel = -1; ptTry(a, i); return; }
  ptSel = ptSel === i ? -1 : i; ptDrag = { i, x: e.clientX, y: e.clientY };
}
function ptMove(e) {
  if (!ptDrag || ptBusy) return; const dx = e.clientX - ptDrag.x, dy = e.clientY - ptDrag.y, r = $('#ptCanvas').getBoundingClientRect(), th = r.width / 8 * .35;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
  const a = ptDrag.i, b = Math.abs(dx) > Math.abs(dy) ? a + Math.sign(dx) : a + 8 * Math.sign(dy); ptDrag = null; ptSel = -1;
  if (Petal.adj(a, b)) ptTry(a, b);
}
const ptWait = ms => new Promise(r => setTimeout(r, ms));
async function ptTry(a, b) {
  const g = ptG; ptBusy = true;
  const before = g.score, who = g.duo ? g.duo.turn : 0;
  const res = Petal.swap(g, a, b);
  if (!res.ok) { // a little shake back: show the swap, then return it
    const A = g.cells[a], B = g.cells[b], va = ptVis.get(A.id), vb = ptVis.get(B.id);
    va.x = b % 8; va.y = b >> 3; vb.x = a % 8; vb.y = a >> 3; await ptWait(170); va.x = a % 8; va.y = a >> 3; vb.x = b % 8; vb.y = b >> 3; await ptWait(170); ptBusy = false; return; }
  petalHud(); await ptWait(200);
  let combo = res.combo;
  for (let guard = 0; guard < 40 && ptG === g; guard++) {
    const r = Petal.resolve(g, combo); combo = null; if (!r) break;
    for (const { i, t } of r.gone) { const v = ptVis.get(t.id); ptFx.push({ kind: 'pop', x: i % 8, y: i >> 3, k: t.k, sp: t.sp, t: 0 }); ptVis.delete(t.id); if (t.sp === 1 || t.sp === 2) ptFx.push({ kind: t.sp === 1 ? 'row' : 'col', x: i % 8, y: i >> 3, t: 0 }); if (t.sp === 3) ptFx.push({ kind: 'ring', x: i % 8, y: i >> 3, t: 0 }); }
    for (const { i, t } of r.made) { ptVis.set(t.id, { x: i % 8, y: i >> 3, s: 1.6 }); ptFx.push({ kind: 'made', x: i % 8, y: i >> 3, t: 0 }); }
    if (g.chain >= 2) ptFx.push({ kind: 'word', x: 3.5, y: 3.5, t: 0, text: ['', '', 'Lovely!', 'Blooming!', 'Wonderful!', 'Magnificent!'][Math.min(5, g.chain)] });
    petalHud(); await ptWait(230);
    const mv = Petal.fall(g); for (const m of mv) { const v = ptVis.get(m.t.id); if (v) { v.y = m.to; } else ptVis.set(m.t.id, { x: m.x, y: m.from, s: 1 }); }
    await ptWait(260);
  }
  if (ptG !== g) return;
  const end = Petal.settle(g); Petal.credit(g, before, who); petalHud();
  if (g.duo && end !== 'over') familyTurnFlash(g.duo.turn);
  if (end === 'shuffle') { for (let i = 0; i < 64; i++) { const v = ptVis.get(g.cells[i].id); if (v) { v.x = i % 8; v.y = i >> 3; } } ptFx.push({ kind: 'word', x: 3.5, y: 3.5, t: 0, text: 'Shuffle!' }); await ptWait(400); }
  ptHintAt = performance.now() + ptHintMs(); ptBusy = false;
  if (end === 'won' || end === 'lost' || end === 'over') setTimeout(() => petalEnd(g), 650);
}
function ptFrame(now) {
  const cv = $('#ptCanvas'); if (!cv || !ptG) { ptRaf = 0; return; }
  const box = cv.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1), W = Math.round(box.width * dpr);
  if (cv.width !== W) { cv.width = W; cv.height = W; }
  const c = cv.getContext('2d'), cs = W / 8, img = artBitmap('petal-tiles'); c.clearRect(0, 0, W, W);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.55)' : 'rgba(236,246,255,.6)'; c.beginPath(); c.roundRect?.(x * cs + 2, y * cs + 2, cs - 4, cs - 4, cs * .18); c.fill(); }
  const hint = !ptBusy && now > ptHintAt ? Petal.hint(ptG) : null;
  c.save(); c.beginPath(); c.rect(0, 0, W, W); c.clip();
  ptG.cells.forEach((t, i) => {
    if (!t) return; const v = ptVis.get(t.id); if (!v) return; const tx = i % 8, ty = i >> 3;
    v.x += (tx - v.x) * .32; v.y += Math.min(.5, (ty - v.y) * .3 + (ty > v.y ? .08 : 0)); if (Math.abs(ty - v.y) < .02) v.y = ty; if (Math.abs(tx - v.x) < .02) v.x = tx; v.s += (1 - v.s) * .18;
    let s = v.s * .9; if (i === ptSel) s *= 1.08 + Math.sin(now / 120) * .03; if (hint && hint.includes(i)) s *= 1 + Math.sin(now / 160) * .07;
    const cx = (v.x + .5) * cs, cy = (v.y + .5) * cs, sz = cs * s, k = t.sp >= 3 ? (t.sp === 4 ? Petal.RAINBOW : Petal.BOMB) : t.k;
    if (i === ptSel) { c.fillStyle = 'rgba(255,224,120,.55)'; c.beginPath(); c.arc(cx, cy, cs * .5, 0, 7); c.fill(); }
    if (img && img.complete && img.naturalWidth) { const sw = img.naturalWidth / 4, sh = img.naturalHeight / 2; c.drawImage(img, (k % 4) * sw, (k >> 2) * sh, sw, sh, cx - sz / 2, cy - sz / 2, sz, sz); }
    else { c.fillStyle = ['#e5485b', '#f3c13a', '#4a8ff0', '#3fbf5f', '#9a5ad8', '#f4f4f4', '#ff9de0', '#c99a3a'][k]; c.beginPath(); c.arc(cx, cy, sz * .4, 0, 7); c.fill(); }
    if (t.sp === 1 || t.sp === 2) { c.save(); c.globalAlpha = .55 + Math.sin(now / 200) * .25; c.fillStyle = '#fff'; const L = cs * .78, T = cs * .12; t.sp === 1 ? c.fillRect(cx - L / 2, cy - T / 2, L, T) : c.fillRect(cx - T / 2, cy - L / 2, T, L); c.restore(); }
  });
  c.restore();
  // effects
  ptFx = ptFx.filter(f => (f.t += 1 / 60) < (f.kind === 'word' ? 1.1 : .5));
  for (const f of ptFx) { const cx = (f.x + .5) * cs, cy = (f.y + .5) * cs, q = f.t / .5;
    c.save();
    if (f.kind === 'pop') { c.globalAlpha = 1 - q; c.strokeStyle = ['#ff8aa0', '#ffd65a', '#8fb8ff', '#7fe08f', '#c79bff', '#ffffff', '#ffffff', '#ffd27a'][f.k] || '#fff'; c.lineWidth = cs * .06; c.beginPath(); c.arc(cx, cy, cs * (.2 + q * .45), 0, 7); c.stroke();
      c.fillStyle = c.strokeStyle; for (let j = 0; j < 5; j++) { const a = j * 1.26 + f.x, d = cs * (.15 + q * .55); c.beginPath(); c.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, cs * .06 * (1 - q), 0, 7); c.fill(); } }
    if (f.kind === 'row' || f.kind === 'col') { c.globalAlpha = 1 - q; const gr = f.kind === 'row' ? c.createLinearGradient(0, cy - cs / 2, 0, cy + cs / 2) : c.createLinearGradient(cx - cs / 2, 0, cx + cs / 2, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,250,210,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; f.kind === 'row' ? c.fillRect(0, cy - cs / 2, W, cs) : c.fillRect(cx - cs / 2, 0, cs, W); }
    if (f.kind === 'ring') { c.globalAlpha = 1 - q; c.strokeStyle = '#ffe08a'; c.lineWidth = cs * .12; c.beginPath(); c.arc(cx, cy, cs * (.4 + q * 1.4), 0, 7); c.stroke(); }
    if (f.kind === 'made') { c.globalAlpha = 1 - q; c.fillStyle = 'rgba(255,255,230,.8)'; c.beginPath(); c.arc(cx, cy, cs * (.3 + q * .5), 0, 7); c.fill(); }
    if (f.kind === 'word') { const k2 = Math.min(1, f.t / .15), a = f.t > .8 ? 1 - (f.t - .8) / .3 : 1; c.globalAlpha = a; c.font = `900 ${cs * .62 * (0.7 + .3 * k2)}px Georgia,serif`; c.textAlign = 'center'; c.lineWidth = cs * .1; c.strokeStyle = '#7a3a8a'; c.strokeText(f.text, cx, cy - f.t * cs * .6); c.fillStyle = '#fff4c8'; c.fillText(f.text, cx, cy - f.t * cs * .6); }
    c.restore(); }
  ptRaf = requestAnimationFrame(ptFrame);
}
function petalEnd(g) {
  if (ptG !== g) return;
  const p = petalState(), n = g.n;
  if (g.duo) { petalStop(); familyEnd(g.duo.pts, g.made + ' blossoms made'); return; }
  if (g.kid) { petalStop(); familyKidEnd('petal', g.score, 'Level ' + n, `petalStart(${n},'kid')`); return; }
  if (!g.won) { petalStop(); resultShow({ win: false, title: 'Out of Moves', kicker: 'Level ' + n, score: g.score, body: `<div class="ps-goals end" style="--ps-tiles:url('${artPath('petal-tiles')}')">${g.goals.map(x => `<span class="${x.got >= x.n ? 'ok' : ''}">${ptTileHtml(x.k)}<b>${x.got}/${x.n}</b></span>`).join('')}</div>`,
    buttons: [['Try again', 'gold', `petalStart(${n})`], ['Map', 'violet', "go('petal')"]] }); return; }
  const stars = Petal.stars(g.moves), first = n > p.lv, old = p.st[n] || 0, newStars = Math.max(0, stars - old);
  if (first) p.lv = n; if (stars > old) p.st[n] = stars;
  let prize = first ? Petal.reward(n) : null; if (prize) for (const id of prize.items) WonderGear.bagAdd(S, id, 1);
  const pearls = newStars * Petal.starPearls, got = gain(prize ? prize.gold : 0, pearls, prize ? prize.xp : 0);
  if (typeof trailTick === 'function') trailTick('petal');
  petalStop(); bagArtVars?.();
  const tile = (icon, v, name, hue, i) => `<span class="wr-prize" style="--rarity:${hue};--d:${1.2 + i * .15}s">${icon}<b>${v}</b><small>${name}</small></span>`, tiles = [];
  if (prize) { tiles.push(tile(uiIcon('gold'), '+' + fmt(got.gold), 'Gold', '#ffcf5a', 0), tile(uiIcon('exp'), '+' + xpFmt(got.xp), 'XP', '#8fd0ff', 1)); prize.items.forEach((id, i) => tiles.push(tile(bagIcon(id), '×1', WonderGear.bagItemById[id].name, bagHue(WonderGear.bagItemById[id].rarity), i + 2))); }
  if (pearls) tiles.push(tile(uiIcon('pearl'), '+' + pearls, 'Moon Pearls', '#bfe3ff', tiles.length));
  resultShow({ win: true, title: 'Level ' + n + ' Clear!', kicker: g.moves ? g.moves + ' moves to spare · sky bonus' : '', stars, score: g.score,
    body: tiles.length ? `<div class="wr-prizes">${tiles.join('')}</div>` : '<p class="wr-line">Replay for more stars</p>',
    buttons: [['Next level', 'gold', `petalStart(${n + 1})`], ['Map', 'violet', "go('petal')"]] });
}
