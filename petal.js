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
  // Level n: board size, kinds, goals and moves. The first levels are small and easy (2026-12-18, user: "level 1 is too hard,
  // too many flowers at once, nothing is clear"): Lv 1 a 6 x 6 board with three kinds, Lv 2 four kinds, Lv 3-5 a 7 x 7 board,
  // the full 8 x 8 from Lv 6; harder slowly, every 5th a little bigger, every 10th three goals.
  level(n) {
    const N = n <= 2 ? 6 : n <= 5 ? 7 : 8, kinds = n === 1 ? 3 : n <= 4 ? 4 : n <= 9 ? 5 : 6, goalsN = n <= 3 ? 1 : n % 10 === 0 || n > 25 ? 3 : 2;
    const pool = [...Array(kinds).keys()].sort((a, b) => this.hash(n, a + 7) - this.hash(n, b + 7)).slice(0, goalsN);
    const each = n === 1 ? 10 : n === 2 ? 14 : n <= 5 ? 12 + n * 2 : Math.min(48, Math.round(9 + n * .9 + (n % 5 === 0 ? 5 : 0)));
    return { n, N, kinds, moves: n <= 2 ? 15 : 20 + (goalsN - 1) * 4 + (n % 5 === 0 ? 3 : 0), goals: pool.map(k => ({ k, n: each })) };
  },
  // Stars: 1 = goals reached; 2 = with 3+ moves to spare; 3 = with 6+ moves to spare.
  stars(left) { return left >= 6 ? 3 : left >= 3 ? 2 : 1; },
  reward(n) { const items = n % 10 === 0 ? ['chest2'] : n % 5 === 0 ? ['chest1'] : []; return { gold: Math.min(2000, 200 + 20 * n), xp: Math.min(180, 20 + 2 * n), items }; },
  starPearls: 20,                       // Moon Pearls for every star earned for the first time
  // Family play (family.js): kid mode = the level without a move limit (it is never lost); Play together = a free board
  // without goals, `duoMoves` swaps each in turn, each swap's points (with its chains) go to the player who made it.
  duoMoves: 8,
  create(n, rng = Math.random, opt = {}) {
    const L = this.level(n), g = { n, N: L.N, kinds: L.kinds, moves: L.moves, goals: L.goals.map(x => ({ ...x, got: 0 })), score: 0, seq: 0, cells: [], made: 0, chain: 0, won: false, lost: false };
    if (opt.kid) g.kid = true;
    if (opt.duo) { g.duo = { turn: 0, pts: [0, 0] }; g.goals = []; g.moves = 2 * this.duoMoves; g.kinds = 6; g.N = 8; }
    for (let i = 0; i < g.N * g.N; i++) { let k; do k = Math.floor(rng() * g.kinds); while (this.wouldMatch(g, i, k)); g.cells[i] = this.tile(g, k); }
    if (!this.hasMove(g)) this.shuffle(g, rng);
    return g;
  },
  tile(g, k, sp = 0) { return { id: ++g.seq, k, sp }; },
  wouldMatch(g, i, k) { const N = g.N || 8, x = i % N, y = Math.floor(i / N), c = g.cells;
    return (x >= 2 && c[i - 1]?.k === k && c[i - 2]?.k === k && !c[i - 1].sp && !c[i - 2].sp) || (y >= 2 && c[i - N]?.k === k && c[i - 2 * N]?.k === k && !c[i - N].sp && !c[i - 2 * N].sp); },
  color(t) { return t && t.sp !== 3 && t.sp !== 4 ? t.k : -1; },     // bombs and rainbows match nothing
  // Runs of three or more: [{cells, dir}] (dir 'h' / 'v').
  runs(g) {
    const out = [], N = g.N || 8;
    for (let y = 0; y < N; y++) for (let x = 0; x < N;) { const k = this.color(g.cells[y * N + x]); let e = x + 1; while (e < N && k >= 0 && this.color(g.cells[y * N + e]) === k) e++; if (k >= 0 && e - x >= 3) out.push({ dir: 'h', cells: [...Array(e - x).keys()].map(d => y * N + x + d) }); x = e; }
    for (let x = 0; x < N; x++) for (let y = 0; y < N;) { const k = this.color(g.cells[y * N + x]); let e = y + 1; while (e < N && k >= 0 && this.color(g.cells[e * N + x]) === k) e++; if (k >= 0 && e - y >= 3) out.push({ dir: 'v', cells: [...Array(e - y).keys()].map(d => (y + d) * N + x) }); y = e; }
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
  adj(a, b, N = 8) { return a >= 0 && b >= 0 && a < N * N && b < N * N && ((Math.floor(a / N) === Math.floor(b / N) && Math.abs(a - b) === 1) || Math.abs(a - b) === N); },
  // Swap two neighbours. Returns {ok:false} if nothing would happen (then nothing changes and no move is spent),
  // otherwise {ok:true, combo:[cells cleared by a special combination]} and one move is spent.
  swap(g, a, b) {
    const N = g.N || 8, A2 = N * N, all = [...Array(A2).keys()], X = i => i % N, Y = i => Math.floor(i / N);
    if (g.won || g.lost || !this.adj(a, b, N)) return { ok: false };
    const A = g.cells[a], B = g.cells[b], spA = A.sp, spB = B.sp;
    [g.cells[a], g.cells[b]] = [B, A];
    let combo = null;
    if (spA === 4 || spB === 4) {   // rainbow
      const other = spA === 4 ? B : A;
      combo = other.sp === 4 ? all : [a, b, ...g.cells.map((t, i) => this.color(t) === other.k && other.sp !== 3 ? i : -1).filter(i => i >= 0)];
      if (other.sp === 3) combo = all.filter(i => Math.abs(X(i) - X(b)) <= 2 && Math.abs(Y(i) - Y(b)) <= 2).concat([a]);
    } else if (spA === 3 || spB === 3) {   // bomb: 3 x 3 where it lands (5 x 5 with another bomb), a line with it: 3 rows + 3 columns
      const r = spA === 3 && spB === 3 ? 2 : 1, line = spA === 1 || spA === 2 || spB === 1 || spB === 2, at = spA === 3 ? b : a;
      combo = line ? all.filter(i => Math.abs(X(i) - X(at)) <= 1 || Math.abs(Y(i) - Y(at)) <= 1)
        : all.filter(i => Math.abs(X(i) - X(at)) <= r && Math.abs(Y(i) - Y(at)) <= r).concat([a, b]);
    } else if (spA && spB) combo = all.filter(i => X(i) === X(b) || Y(i) === Y(b));   // two lines: a cross
    if (!combo && !this.runs(g).length) { [g.cells[a], g.cells[b]] = [A, B]; return { ok: false }; }
    g.moves--; g.chain = 0; g.focus = [a, b];
    return { ok: true, combo: combo ? [...new Set(combo)] : null };
  },
  // Clears a set of cells and every special inside it (chained). Counts goals and score.
  blast(g, set) {
    const todo = [...set], gone = new Set(), N = g.N || 8, X = i => i % N, Y = i => Math.floor(i / N);
    while (todo.length) { const i = todo.pop(); if (gone.has(i) || !g.cells[i]) continue; gone.add(i); const t = g.cells[i];
      if (t.sp === 1) for (let x = 0; x < N; x++) todo.push(Y(i) * N + x);
      if (t.sp === 2) for (let y = 0; y < N; y++) todo.push(y * N + X(i));
      if (t.sp === 3) for (let j = 0; j < N * N; j++) if (Math.abs(X(j) - X(i)) <= 1 && Math.abs(Y(j) - Y(i)) <= 1) todo.push(j);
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
    const N = g.N || 8;
    for (let x = 0; x < N; x++) { let w = N - 1;
      for (let y = N - 1; y >= 0; y--) { const t = g.cells[y * N + x]; if (t) { if (y !== w) { g.cells[w * N + x] = t; g.cells[y * N + x] = null; moves.push({ t, from: y, to: w, x }); } w--; } }
      for (let y = w, n = 1; y >= 0; y--, n++) { const t = this.tile(g, Math.floor(rng() * g.kinds)); g.cells[y * N + x] = t; moves.push({ t, from: -n, to: y, x }); } }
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
    const N = g.N || 8;
    for (let i = 0; i < N * N; i++) { if (g.cells[i].sp >= 3) return true;
      for (const j of [i + 1, i + N]) { if (!this.adj(i, j, N)) continue; [g.cells[i], g.cells[j]] = [g.cells[j], g.cells[i]]; const ok = this.runs(g).length > 0; [g.cells[i], g.cells[j]] = [g.cells[j], g.cells[i]]; if (ok) return true; } }
    return false;
  },
  shuffle(g, rng = Math.random) {
    for (let t = 0; t < 60; t++) { const list = g.cells.slice(); for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } g.cells = list; if (!this.runs(g).length && this.hasMove(g)) return; }
  },
  // Play together: the points of one swap (and everything it set off) go to the player whose turn it was.
  credit(g, before, who) { if (!g.duo) return; g.duo.pts[who] += g.score - before; g.duo.turn = 1 - who; },
  // A move the board allows (for the hint and the tests): [a, b] or null.
  hint(g) {
    const N = g.N || 8;
    for (let i = 0; i < N * N; i++) for (const j of [i + 1, i + N]) { if (!this.adj(i, j, N)) continue; if (g.cells[i].sp >= 3 || g.cells[j].sp >= 3) return [i, j];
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
const ptHintMs = () => ptG?.n <= 3 && !ptG.duo ? 1300 : ptG?.kid ? 2500 : 6000;   // first levels and kid mode show the hand sooner
let ptShake = 0;
function petalState() { if (!S.petal) S.petal = { lv: 0, st: {} }; return S.petal; }
function petalTotalStars() { return Object.values(petalState().st).reduce((a, b) => a + b, 0); }
// The map (2026-12-18, user: "1, 2, 3, where do I go, it looks bad; the text at the top is weak"): a winding garden path joins
// the levels; cleared ones are pink medallions with their stars, the next one is big and gold with a "Play" flag, later ones
// are pale with a small padlock; a gift every 5th level. Title on an ivory ribbon.
function showPetal() {
  const p = petalState(), next = p.lv + 1, top = next + 5, from = Math.max(1, next - 10), kid = typeof Family !== 'undefined' && Family.kid('petal');
  const nodes = []; for (let n = top; n >= from; n--) nodes.push(n);
  const STEP = 118, H = 90 + (nodes.length - 1) * STEP + 90, X = n => 50 + 27 * Math.sin(n * 1.15), Y = i => 90 + i * STEP;
  const pts = nodes.map((n, i) => [X(n), Y(i), n]), seg = (A, B) => `C${A[0]} ${A[1] + STEP * .55} ${B[0]} ${B[1] - STEP * .55} ${B[0]} ${B[1]}`;
  const path = pts.map((q, i) => i ? seg(pts[i - 1], q) : `M${q[0]} ${q[1]}`).join(' ');
  const ci = pts.findIndex(q => q[2] === next), donePts = pts.slice(ci), done = donePts.length > 1 ? donePts.map((q, i) => i ? seg(donePts[i - 1], q) : `M${q[0]} ${q[1]}`).join(' ') : '';
  const star = on => `<i class="${on ? 'on' : ''}">★</i>`;
  $('#main').innerHTML = `<section class="ps-room ps-map" style="--ps-bg:url('${artPath('petal-bg')}');--ps-tiles:url('${artPath('petal-tiles')}')">
    <button class="ps-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <div class="ps-head"><h1 class="ps-title">Petal Swap</h1><p class="ps-sum"><span>Level <b>${next}</b></span><span><em>★</em> <b>${petalTotalStars()}</b></span></p></div>
    <div class="ps-road" id="ptRoad"><div class="ps-path" style="height:${H}px">
      <svg viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path class="w" d="${path}"/><path class="d" d="${path}"/>${done ? `<path class="g" d="${done}"/>` : ''}</svg>
      ${pts.map(([x, y, n]) => { const s = p.st[n] || 0, open = n <= next, cur = n === next, L = Petal.level(n);
        return `<button class="ps-node ${cur ? 'cur' : ''} ${open ? '' : 'lock'} ${s ? 'done' : ''}" style="left:${x}%;top:${y}px" ${open ? `onclick="petalOpen(${n})"` : 'disabled'}>${denPlain}
          ${s ? `<span class="ps-ns">${star(s > 0)}${star(s > 1)}${star(s > 2)}</span>` : ''}${cur ? '<span class="ps-flag">Play ▶</span>' : ''}
          <b>${n}</b>${!open ? '<span class="ps-lock"><svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg></span>' : cur ? ptTileHtml(L.goals[0].k, 'ps-nt') : ''}${n % 5 === 0 ? '<i class="ps-gift">🎁</i>' : ''}</button>`; }).join('')}
    </div></div>
    ${typeof familyBar === 'function' ? familyBar('petal') : ''}
    <div class="ps-acts"><button class="ps-gold" onclick="petalOpen(${next})">${denPlain}${kid ? '🧸 ' : ''}Play level ${next}</button></div>
  </section>`;
  const road = $('#ptRoad'), cur = $('#ptRoad .cur'); if (road && cur) road.scrollTop = cur.offsetTop - road.clientHeight * .55;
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
  return `<span class="ps-lv">Level <b>${g.n}</b></span><span class="ps-moves ${g.kid ? 'kid' : ''} ${!g.kid && g.moves <= 3 ? 'low' : ''}"><small>Moves</small><b id="ptMoves">${g.kid ? '∞' : g.moves}</b></span><span class="ps-lv sc">Score <b>${fmt(g.score)}</b></span>`;
}
const PT_TIPS = { 1: 'Slide a flower so three of the same stand in a row!', 2: 'Four in a row make a Line Blossom: it clears a whole line!', 3: 'Five in a row make a Rainbow Bloom!' };
function petalStart(n, mode = 'solo') {
  ptG = Petal.create(n, Math.random, { kid: mode === 'kid', duo: mode === 'duo' }); ptVis = new Map(); ptBusy = false; ptSel = -1; ptFx = []; ptHintAt = performance.now() + ptHintMs();
  const N0 = ptG.N; ptG.cells.forEach((t, i) => ptVis.set(t.id, { x: i % N0, y: Math.floor(i / N0) - N0 - (N0 - 1 - Math.floor(i / N0)) * .3, s: 1, fall: 1 })); ptShake = 0;
  screenChangedAt = Date.now();
  $('#main').innerHTML = `<section class="ps-room ps-play" style="--ps-bg:url('${artPath('petal-bg')}');--ps-tiles:url('${artPath('petal-tiles')}')">
    <div class="ps-top ${mode}"><button class="ps-back" data-back onclick="petalQuit()" aria-label="Back">‹</button><div class="ps-topin" id="ptTop">${ptTopHtml()}</div></div>
    ${mode === 'duo' ? '' : '<div class="ps-goalbar" id="ptGoals"></div>'}
    <div class="ps-boardwrap"><canvas id="ptCanvas"></canvas><i class="ps-hand" id="ptHand" hidden></i></div>
    <p class="ps-tip">${mode === 'duo' ? 'Swap two neighbouring flowers to line up three or more.' : PT_TIPS[n] || 'Swap two neighbouring flowers to line up three or more.'}</p>
  </section>`;
  const cv = $('#ptCanvas'); cv.addEventListener('pointerdown', ptDown); cv.addEventListener('pointermove', ptMove); cv.addEventListener('pointerup', () => { ptDrag = null; });
  petalHud(); cancelAnimationFrame(ptRaf); ptRaf = requestAnimationFrame(ptFrame);
  ptBusy = true; setTimeout(() => { ptBusy = false; }, 700);
}
function petalHud() {
  if (!ptG) return; const tp = $('#ptTop'); if (tp) tp.innerHTML = ptTopHtml();
  const gl = $('#ptGoals'); if (gl) gl.innerHTML = `<small class="ps-gl">Collect</small>` + ptG.goals.map(x => `<span class="${x.got >= x.n ? 'ok' : ''}">${ptTileHtml(x.k)}<b>${x.got >= x.n ? '✓' : x.n - x.got}</b><i class="ps-bar"><i style="width:${Math.round(100 * x.got / x.n)}%"></i></i></span>`).join('');
}
function petalQuit() {
  if (ptG && !ptG.won && !ptG.lost) { popup(`<div class="ps-pop"><h2>Leave the level?</h2><p class="ps-pnote">Your progress on this level is lost.</p><div class="ps-acts"><button class="ps-lilac" onclick="$('#modal').close()">${denPlain}Keep playing</button><button class="ps-gold" onclick="$('#modal').close();petalStop();go('petal')">${denPlain}Leave</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'ps-mpop'); return; }
  petalStop(); go('petal');
}
function petalStop() { cancelAnimationFrame(ptRaf); ptRaf = 0; ptG = null; }
let ptDrag = null;
function ptCell(e) { const N = ptG.N, cv = $('#ptCanvas'), r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1; }
function ptDown(e) {
  if (!ptG || ptBusy || ptG.won || ptG.lost) return; const i = ptCell(e); if (i < 0) return; e.preventDefault(); ptHintAt = performance.now() + ptHintMs();
  if (ptSel >= 0 && Petal.adj(ptSel, i, ptG.N)) { const a = ptSel; ptSel = -1; ptTry(a, i); return; }
  ptSel = ptSel === i ? -1 : i; ptDrag = { i, x: e.clientX, y: e.clientY };
}
function ptMove(e) {
  if (!ptDrag || ptBusy) return; const dx = e.clientX - ptDrag.x, dy = e.clientY - ptDrag.y, r = $('#ptCanvas').getBoundingClientRect(), N = ptG.N, th = r.width / N * .35;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
  const a = ptDrag.i, b = Math.abs(dx) > Math.abs(dy) ? a + Math.sign(dx) : a + N * Math.sign(dy); ptDrag = null; ptSel = -1;
  if (Petal.adj(a, b, N) && (Math.abs(dx) > Math.abs(dy) ? Math.floor(a / N) === Math.floor(b / N) : true)) ptTry(a, b);
}
const ptWait = ms => new Promise(r => setTimeout(r, ms));
async function ptTry(a, b) {
  const g = ptG, N = g.N; ptBusy = true; ptHand(null);
  const before = g.score, who = g.duo ? g.duo.turn : 0;
  const res = Petal.swap(g, a, b);
  if (!res.ok) { // a little shake back: show the swap, then return it
    const A = g.cells[a], B = g.cells[b], va = ptVis.get(A.id), vb = ptVis.get(B.id);
    va.x = b % N; va.y = Math.floor(b / N); vb.x = a % N; vb.y = Math.floor(a / N); await ptWait(170); va.x = a % N; va.y = Math.floor(a / N); vb.x = b % N; vb.y = Math.floor(b / N); va.wob = vb.wob = 1; await ptWait(170); ptBusy = false; return; }
  petalHud(); await ptWait(190);
  let combo = res.combo; if (combo) ptShake = Math.max(ptShake, .5);
  for (let guard = 0; guard < 40 && ptG === g; guard++) {
    const sc0 = g.score, r = Petal.resolve(g, combo); combo = null; if (!r) break;
    let sx = 0, sy = 0;
    for (const { i, t } of r.gone) { const x = i % N, y = Math.floor(i / N), v = ptVis.get(t.id); sx += x; sy += y;
      ptFx.push({ kind: 'pop', x: v ? v.x : x, y: v ? v.y : y, k: t.k, sp: t.sp, t: 0, rot: Math.random() * 6 }); ptVis.delete(t.id);
      for (let j = 0; j < 5; j++) ptFx.push({ kind: 'petal', x, y, k: t.k, t: 0, a: Math.random() * 6.28, sp: 1.2 + Math.random() * 1.6, r: Math.random() * 6 });
      if (t.sp === 1 || t.sp === 2) { ptFx.push({ kind: t.sp === 1 ? 'row' : 'col', x, y, t: 0 }); ptShake = Math.max(ptShake, .6); }
      if (t.sp === 3) { ptFx.push({ kind: 'ring', x, y, t: 0 }); ptShake = Math.max(ptShake, 1); }
      if (t.sp === 4) { ptFx.push({ kind: 'ring', x, y, t: 0, rb: 1 }); ptShake = Math.max(ptShake, 1); } }
    for (const { i, t } of r.made) { ptVis.set(t.id, { x: i % N, y: Math.floor(i / N), s: 1.7 }); ptFx.push({ kind: 'made', x: i % N, y: Math.floor(i / N), t: 0 });
      ptFx.push({ kind: 'word', x: i % N, y: Math.floor(i / N), t: 0, small: 1, text: t.sp === 4 ? 'Rainbow Bloom!' : t.sp === 3 ? 'Seed Bomb!' : 'Line Blossom!' }); }
    if (r.gone.length) ptFx.push({ kind: 'score', x: sx / r.gone.length, y: sy / r.gone.length, t: 0, text: '+' + (g.score - sc0) });
    if (g.chain >= 2) ptFx.push({ kind: 'word', x: (N - 1) / 2, y: (N - 1) / 2, t: 0, text: ['', '', 'Lovely!', 'Blooming!', 'Wonderful!', 'Magnificent!'][Math.min(5, g.chain)] });
    if (typeof wowSfx === 'function') wowSfx(g.chain >= 2 ? 'coin' : 'tap');
    petalHud(); await ptWait(230);
    const mv = Petal.fall(g); for (const m of mv) { const v = ptVis.get(m.t.id); if (v) { v.y = m.from; v.fall = 1; } else ptVis.set(m.t.id, { x: m.x, y: m.from, s: 1, fall: 1 }); }
    await ptWait(300);
  }
  if (ptG !== g) return;
  const end = Petal.settle(g); Petal.credit(g, before, who); petalHud();
  if (g.duo && end !== 'over') familyTurnFlash(g.duo.turn);
  if (end === 'shuffle') { for (let i = 0; i < N * N; i++) { const v = ptVis.get(g.cells[i].id); if (v) { v.x = i % N; v.y = Math.floor(i / N); } } ptFx.push({ kind: 'word', x: (N - 1) / 2, y: (N - 1) / 2, t: 0, text: 'Shuffle!' }); await ptWait(400); }
  ptHintAt = performance.now() + ptHintMs(); ptBusy = false;
  if (end === 'won' || end === 'lost' || end === 'over') setTimeout(() => petalEnd(g), 650);
}
// The helping hand (2026-12-18, user: "it is not clear what to move where"): after a short pause a hand slides the hinted
// flower onto its neighbour, again and again, until she moves.
let ptHandKey = '';
function ptHand(h) { const el = $('#ptHand'); if (!el) return; const key = h ? h.join(',') : ''; if (key === ptHandKey) return; ptHandKey = key; if (!h) { el.hidden = true; return; }
  const N = ptG.N, c = i => [((i % N) + .5) / N * 100, (Math.floor(i / N) + .5) / N * 100], [ax, ay] = c(h[0]), [bx, by] = c(h[1]);
  el.style.cssText = `--ax:${ax}%;--ay:${ay}%;--bx:${bx}%;--by:${by}%`; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; }
const PT_COL = ['#ff7a95', '#ffc93a', '#6aa8ff', '#5fd47a', '#b98aff', '#fff6e0', '#ffffff', '#ffd27a'];
function ptFrame(now) {
  const cv = $('#ptCanvas'); if (!cv || !ptG) { ptRaf = 0; return; }
  const g = ptG, N = g.N, box = cv.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1), W = Math.round(box.width * dpr);
  if (cv.width !== W) { cv.width = W; cv.height = W; }
  const c = cv.getContext('2d'), cs = W / N, img = artBitmap('petal-tiles'), ok = img && img.complete && img.naturalWidth; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
  ptShake *= .88; if (ptShake > .02) c.translate((Math.random() - .5) * cs * .08 * ptShake, (Math.random() - .5) * cs * .08 * ptShake);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.62)' : 'rgba(236,246,255,.68)'; c.beginPath(); c.roundRect?.(x * cs + 2, y * cs + 2, cs - 4, cs - 4, cs * .2); c.fill(); }
  const hint = !ptBusy && !g.won && !g.lost && now > ptHintAt ? Petal.hint(g) : null; ptHand(hint);
  if (hint) { c.save(); c.strokeStyle = `rgba(255,190,60,${.55 + .35 * Math.sin(now / 180)})`; c.lineWidth = cs * .07; for (const i of hint) { c.beginPath(); c.roundRect?.((i % N) * cs + 4, Math.floor(i / N) * cs + 4, cs - 8, cs - 8, cs * .22); c.stroke(); } c.restore(); }
  c.save(); c.beginPath(); c.rect(0, 0, W, W); c.clip();
  const tileImg = (k, cx, cy, sx, sy) => { if (ok) { const sw = img.naturalWidth / 4, sh = img.naturalHeight / 2; c.drawImage(img, (k % 4) * sw, (k >> 2) * sh, sw, sh, cx - sx / 2, cy - sy / 2, sx, sy); } else { c.fillStyle = PT_COL[k]; c.beginPath(); c.arc(cx, cy, sx * .4, 0, 7); c.fill(); } };
  g.cells.forEach((t, i) => {
    if (!t) return; const v = ptVis.get(t.id); if (!v) return; const tx = i % N, ty = Math.floor(i / N);
    v.x += (tx - v.x) * .32;
    if (v.y < ty) { v.vy = Math.min(.55, (v.vy || 0) + .045); v.y = Math.min(ty, v.y + v.vy); if (v.y >= ty) { v.land = Math.min(1, .5 + (v.vy || 0) * 1.4); v.vy = 0; v.fall = 0; } }
    else { v.y += (ty - v.y) * .3; if (Math.abs(ty - v.y) < .02) v.y = ty; }
    if (Math.abs(tx - v.x) < .02) v.x = tx; v.s += (1 - v.s) * .18; v.land = (v.land || 0) * .84; v.wob = (v.wob || 0) * .86;
    let s = v.s * .9; if (i === ptSel) s *= 1.1; if (hint && hint.includes(i)) s *= 1 + Math.sin(now / 160) * .06;
    const sq = v.land * .16, sx = cs * s * (1 + sq) , sy = cs * s * (1 - sq), cx = (v.x + .5) * cs + Math.sin(now / 30) * v.wob * cs * .06, cy = (v.y + .5) * cs + (cs * s - sy) / 2, k = t.sp >= 3 ? (t.sp === 4 ? Petal.RAINBOW : Petal.BOMB) : t.k;
    if (i === ptSel) { const gr = c.createRadialGradient(cx, cy, cs * .1, cx, cy, cs * .58); gr.addColorStop(0, 'rgba(255,236,150,.85)'); gr.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, cs * .58, 0, 7); c.fill(); }
    if (t.sp) { c.save(); const gr = c.createRadialGradient(cx, cy, cs * .1, cx, cy, cs * .55); gr.addColorStop(0, `rgba(255,255,255,${.5 + .2 * Math.sin(now / 220 + i)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, cs * .55, 0, 7); c.fill(); c.restore(); }
    tileImg(k, cx, cy, sx, sy);
    if (t.sp === 1 || t.sp === 2) { c.save(); c.globalAlpha = .6 + Math.sin(now / 200) * .25; c.fillStyle = '#fff'; const L = cs * .8, T = cs * .11; c.beginPath(); t.sp === 1 ? c.roundRect?.(cx - L / 2, cy - T / 2, L, T, T / 2) : c.roundRect?.(cx - T / 2, cy - L / 2, T, L, T / 2); c.fill(); c.restore(); }
  });
  // effects: the flower swells and fades, petals fly and fall, rings, lines, words
  const life = f => f.kind === 'word' ? 1.15 : f.kind === 'score' ? .9 : f.kind === 'petal' ? .8 : .45;
  ptFx = ptFx.filter(f => (f.t += 1 / 60) < life(f));
  for (const f of ptFx) { const cx = (f.x + .5) * cs, cy = (f.y + .5) * cs, q = f.t / life(f), col = PT_COL[f.k] || '#fff';
    c.save();
    if (f.kind === 'pop') { const e = 1 - Math.pow(1 - q, 2); c.globalAlpha = (1 - q) * .95; const z = cs * .9 * (1 + e * .55);
      if (f.sp < 3) tileImg(f.k, cx, cy, z, z); c.globalAlpha = (1 - q) * .9; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, cs * .3 * (1 - q) + 1, 0, 7); c.fill();
      c.strokeStyle = col; c.lineWidth = cs * .07 * (1 - q); c.beginPath(); c.arc(cx, cy, cs * (.25 + e * .5), 0, 7); c.stroke(); }
    if (f.kind === 'petal') { const t = f.t, px = cx + Math.cos(f.a) * f.sp * cs * t, py = cy + Math.sin(f.a) * f.sp * cs * t + cs * 1.6 * t * t; c.globalAlpha = 1 - q; c.translate(px, py); c.rotate(f.r + t * 8); c.fillStyle = col;
      c.beginPath(); c.ellipse(0, 0, cs * .11, cs * .05, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-cs * .02, -cs * .01, cs * .05, cs * .02, 0, 0, 7); c.fill(); }
    if (f.kind === 'row' || f.kind === 'col') { c.globalAlpha = 1 - q; const gr = f.kind === 'row' ? c.createLinearGradient(0, cy - cs / 2, 0, cy + cs / 2) : c.createLinearGradient(cx - cs / 2, 0, cx + cs / 2, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,250,210,.98)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; f.kind === 'row' ? c.fillRect(0, cy - cs * .6, W, cs * 1.2) : c.fillRect(cx - cs * .6, 0, cs * 1.2, W); }
    if (f.kind === 'ring') { c.globalAlpha = 1 - q; c.strokeStyle = f.rb ? `hsl(${f.t * 900},90%,70%)` : '#ffe08a'; c.lineWidth = cs * .14 * (1 - q * .6); c.beginPath(); c.arc(cx, cy, cs * (.4 + q * 2.2), 0, 7); c.stroke(); }
    if (f.kind === 'made') { c.globalAlpha = 1 - q; const gr = c.createRadialGradient(cx, cy, 0, cx, cy, cs * (.4 + q * .7)); gr.addColorStop(0, 'rgba(255,255,240,.95)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, cs * (.4 + q * .7), 0, 7); c.fill(); }
    if (f.kind === 'score') { c.globalAlpha = q > .7 ? 1 - (q - .7) / .3 : 1; const z = cs * .42 * Math.min(1, .5 + f.t * 6); c.font = `900 ${z}px Arial,Helvetica,sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = cs * .08; c.strokeStyle = '#7a3a8a'; c.strokeText(f.text, cx, cy - f.t * cs * .8); c.fillStyle = '#fff'; c.fillText(f.text, cx, cy - f.t * cs * .8); }
    if (f.kind === 'word') { const k2 = Math.min(1, f.t / .15), a = f.t > .85 ? 1 - (f.t - .85) / .3 : 1, z = cs * (f.small ? .38 : .62) * (0.7 + .3 * k2); c.globalAlpha = a; c.font = `900 ${z}px Georgia,serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = cs * .1;
      const wx = Math.max(c.measureText(f.text).width / 2 + 6, Math.min(W - c.measureText(f.text).width / 2 - 6, cx)); c.strokeStyle = '#7a3a8a'; c.strokeText(f.text, wx, cy - f.t * cs * .6); c.fillStyle = '#fff4c8'; c.fillText(f.text, wx, cy - f.t * cs * .6); }
    c.restore(); }
  c.restore();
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
