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
// Third look (2026-12-19, user: "the fonts are nasty and purple; when I am stuck show a little finger what to swap; more pop; the road
// is low quality, everything piles up, the sides are cut off, the road colour is bad"): one rounded font with warm brown ink, a map laid
// out in real pixels (medallions never touch, margins at both sides, a sand-stone road, warm gold where it is cleared), a painted hand that
// slides the hinted flower toward its partner after a pause on every level, springy swaps, matches that swell and burst, a board bounce.
const ptHintMs = () => !ptG ? 5000 : ptG.n <= 3 && !ptG.duo ? 1600 : ptG.kid ? 2500 : 5000;   // first levels and kid mode show the hand sooner
const PT_FONT = 'ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",Nunito,Arial,Helvetica,sans-serif';
let ptShake = 0, ptBz = 0, ptBv = 0, ptLast = 0, ptAcc = 0, ptMapW = 0, ptMapRs = false, ptHint = null, ptHintT0 = 0;
function petalState() { if (!S.petal) S.petal = { lv: 0, st: {} }; return S.petal; }
function petalTotalStars() { return Object.values(petalState().st).reduce((a, b) => a + b, 0); }
// The map: a winding sand-stone road joins the levels; cleared ones are rose medallions with their stars in a pill under them, the next one
// is big and gold with a "Play" flag and its goal flower, later ones are pale with a padlock; a gift every 5th level.
function showPetal() {
  const p = petalState(), next = p.lv + 1, kid = typeof Family !== 'undefined' && Family.kid('petal'), L = Petal.level(next), rw = Petal.reward(next), t = k => ptTileHtml(k, 'gm-s');
  const steps = [[t(0) + '<i class="gm-w">➜</i>', 'Slide a flower', 'Swap two that stand side by side.'], [`<i class="gm-r tri">${t(0) + t(0) + t(0)}</i>`, 'Three alike', 'They bloom and are collected.'], [t(7), 'Four or five', 'Make a flower that clears a whole line.']];
  gmLobby({ id: 'petal', title: 'Petal Swap', bg: 'petal-bg', css: `--ps-tiles:url('${artPath('petal-tiles')}')`, steps, foot: 'Collect the flowers of the level before the moves run out.', bar: [['friends', 'Duo', "familyDuoPop('petal')"]],
    pic: '<div class="ps3-road" id="ptRoad"><div class="ps3-path" id="ptPath"></div></div>',
    frame: [`<div class="gml-goal"><b>Level ${next}</b>${L.goals.map(x => `<span>${t(x.k)}<b>${x.n}</b></span>`).join('')}</div>`, gmlKids('petal'), gmlLine(kid ? 'No move limit, quick hints' : `${L.moves} moves · first clear ${fmt(rw.gold)} gold`),
      gmlPlay('Play', `petalStart(${next},'${kid ? 'kid' : 'solo'}')`), gmlBest([['Stars', petalTotalStars()], ['Levels', p.lv]])] });
  ptMapLayout();
  if (!ptMapRs) { ptMapRs = true; addEventListener('resize', () => { const r = $('#ptRoad'); if (r && $('#ptPath') && r.clientWidth !== ptMapW) ptMapLayout(); }); }
}
function ptMapLayout() {
  const road = $('#ptRoad'), box = $('#ptPath'); if (!road || !box) return;
  const p = petalState(), next = p.lv + 1, from = Math.max(1, next - 10), top = next + 6;
  const W = Math.max(260, road.clientWidth); ptMapW = road.clientWidth;
  const Hr = road.clientHeight, big = W >= 440 && Hr >= 600, tiny = Hr < 500, R = big ? 40 : tiny ? 30 : 34, RC = big ? 54 : tiny ? 42 : 46, STEP = big ? 150 : tiny ? 118 : 136;
  const A = Math.max(0, Math.min(W / 2 - RC - 30, big ? 160 : 118));    // the road never goes closer than ~30 px to a side
  const nodes = []; for (let n = top + 1; n >= from - 1; n--) nodes.push(n);
  const pad = RC + 64, H = pad * 2 + (nodes.length - 3) * STEP;
  const pts = nodes.map((n, i) => [W / 2 + A * Math.sin(n * 1.05 + .6), pad + (i - 1) * STEP, n]);
  if (from === 1) pts[pts.length - 1] = [W / 2, pts[pts.length - 2][1] + STEP * .55, 0];
  const f = v => v.toFixed(1), seg = i => { const q = pts[i], p0 = pts[i - 2] || pts[i - 1], p1 = pts[i - 1], p3 = pts[i + 1] || q;
    return `C${f(p1[0] + (q[0] - p0[0]) / 6)} ${f(p1[1] + (q[1] - p0[1]) / 6)} ${f(q[0] - (p3[0] - p1[0]) / 6)} ${f(q[1] - (p3[1] - p1[1]) / 6)} ${f(q[0])} ${f(q[1])}`; };
  const path = `M${f(pts[0][0])} ${f(pts[0][1])} ` + pts.slice(1).map((q, i) => seg(i + 1)).join(' ');
  const ci = pts.findIndex(q => q[2] === next), done = ci >= 0 && ci < pts.length - 1 ? `M${f(pts[ci][0])} ${f(pts[ci][1])} ` + pts.slice(ci + 1).map((q, i) => seg(ci + 1 + i)).join(' ') : '';
  // little flowers at the road side, half way between two levels, on alternate sides
  const posies = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, side = i % 2 ? 1 : -1;
    const x = mx - dy / l * 34 * side, y = my + dx / l * 34 * side, col = ['#ff9cbf', '#ffffff', '#ffd45a', '#c9a7ff'][i % 4];
    if (x > 14 && x < W - 14) posies.push(`<g transform="translate(${f(x)} ${f(y)})">${[0, 72, 144, 216, 288].map(a2 => `<circle cx="${f(5.2 * Math.cos(a2 * Math.PI / 180))}" cy="${f(5.2 * Math.sin(a2 * Math.PI / 180))}" r="4.4" fill="${col}"/>`).join('')}<circle r="3.4" fill="#f5b52e"/></g>`); }
  const star = on => `<i class="${on ? 'on' : ''}">★</i>`, lock = '<span class="ps3-lock"><svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V7a3 3 0 0 0-6 0z"/></svg></span>';
  box.style.cssText = `height:${H}px;--r:${R}px;--rc:${RC}px`;
  box.innerHTML = `<svg class="ps3-svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <path class="sh" d="${path}"/><path class="ed" d="${path}"/><path class="bd" d="${path}"/><path class="st" d="${path}"/>
      ${done ? `<path class="ed2" d="${done}"/><path class="bd2" d="${done}"/><path class="st2" d="${done}"/>` : ''}${posies.join('')}</svg>
    ${pts.filter(q => q[2] >= from && q[2] <= top).map(([x, y, n]) => { const s = p.st[n] || 0, open = n <= next, cur = n === next, L = Petal.level(n);
      return `<button class="ps3-node ${cur ? 'cur' : s ? 'done' : open ? 'open' : 'lock'}" style="left:${f(x)}px;top:${f(y)}px" ${open ? `onclick="petalOpen(${n})"` : 'disabled'} aria-label="Level ${n}">${denPlain}
        <b>${n}</b>${cur ? ptTileHtml(L.goals[0].k, 'ps3-nt') + '<span class="ps3-flag">Play ▶</span>' : ''}${s ? `<span class="ps3-stars">${star(s > 0)}${star(s > 1)}${star(s > 2)}</span>` : ''}${!open ? lock : ''}${n % 5 === 0 ? '<i class="ps3-gift">' + wico('gift') + '</i>' : ''}</button>`; }).join('')}`;
  const cur = pts[ci]; if (cur) road.scrollTop = Math.max(0, cur[1] - road.clientHeight * .58);
}
function petalOpen(n) {
  const L = Petal.level(n), p = petalState(), first = n > p.lv, rw = Petal.reward(n), kid = typeof Family !== 'undefined' && Family.kid('petal');
  bagArtVars?.();
  popup(`<div class="ps-pop ps3-pop" style="--ps-tiles:url('${artPath('petal-tiles')}')"><h2>Level ${n}</h2><p class="ps-pgoal">${kid ? wico('bear') + ' Kid mode: <b>no move limit</b>' : `Collect within <b>${L.moves}</b> moves`}</p>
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
  const N0 = ptG.N; ptG.cells.forEach((t, i) => ptVis.set(t.id, { x: i % N0, y: Math.floor(i / N0) - N0 - (N0 - 1 - Math.floor(i / N0)) * .3, s: 1, fall: 1 })); ptShake = 0; ptBz = ptBv = 0; ptLast = 0; ptAcc = 0; ptHint = null; ptHandKey = '';
  screenChangedAt = Date.now();
  $('#main').innerHTML = `<section class="ps-room ps-play ps3" style="--ps-bg:url('${artPath('petal-bg')}');--ps-tiles:url('${artPath('petal-tiles')}');--ps-hand:url('${artPath('tut-hand')}')">
    <div class="ps-top ${mode}"><button class="ps-back" data-back onclick="petalQuit()" aria-label="Back">‹</button><div class="ps-topin" id="ptTop">${ptTopHtml()}</div></div>
    ${mode === 'duo' ? '' : '<div class="ps-goalbar" id="ptGoals"></div>'}
    <div class="ps-boardwrap" id="ptWrap"><canvas id="ptCanvas"></canvas><i class="ps-hand ps3-hand" id="ptHand" hidden></i></div>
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
  if (ptG && !ptG.won && !ptG.lost) { popup(`<div class="ps-pop ps3-pop"><h2>Leave the level?</h2><p class="ps-pnote">Your progress on this level is lost.</p><div class="ps-acts"><button class="ps-lilac" onclick="$('#modal').close()">${denPlain}Keep playing</button><button class="ps-gold" onclick="$('#modal').close();petalStop();go('petal')">${denPlain}Leave</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'ps-mpop'); return; }
  petalStop(); go('petal');
}
function petalStop() { cancelAnimationFrame(ptRaf); ptRaf = 0; ptG = null; }
let ptDrag = null;
function ptCell(e) { const N = ptG.N, cv = $('#ptCanvas'), r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N); return x >= 0 && y >= 0 && x < N && y < N ? y * N + x : -1; }
function ptDown(e) {
  if (!ptG || ptBusy || ptG.won || ptG.lost) return; const i = ptCell(e); if (i < 0) return; e.preventDefault(); ptHintAt = performance.now() + ptHintMs(); ptHand(null);
  if (ptSel >= 0 && Petal.adj(ptSel, i, ptG.N)) { const a = ptSel; ptSel = -1; ptTry(a, i); return; }
  ptSel = ptSel === i ? -1 : i; ptDrag = { i, x: e.clientX, y: e.clientY };
  const v = ptG.cells[i] && ptVis.get(ptG.cells[i].id); if (v && ptSel === i) v.vs = (v.vs || 0) + .06;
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
  if (!res.ok) { // the two flowers spring toward each other's place, then back with a wobble
    const A = g.cells[a], B = g.cells[b], va = ptVis.get(A.id), vb = ptVis.get(B.id);
    va.ox = b % N; va.oy = Math.floor(b / N); vb.ox = a % N; vb.oy = Math.floor(a / N); await ptWait(170); delete va.ox; delete va.oy; delete vb.ox; delete vb.oy; va.wob = vb.wob = 1; await ptWait(190); ptBusy = false; return; }
  petalHud(); await ptWait(200);
  let combo = res.combo; if (combo) ptShake = Math.max(ptShake, .5);
  for (let guard = 0; guard < 40 && ptG === g; guard++) {
    const sc0 = g.score, r = Petal.resolve(g, combo); combo = null; if (!r) break;
    let sx = 0, sy = 0;
    for (const { i, t } of r.gone) { const x = i % N, y = Math.floor(i / N), v = ptVis.get(t.id); sx += x; sy += y;
      ptFx.push({ kind: 'pop', x: v ? v.x : x, y: v ? v.y : y, k: t.k, sp: t.sp, t: 0 }); ptVis.delete(t.id);
      for (let j = 0; j < 7; j++) ptFx.push({ kind: 'petal', x, y, k: t.k, t: 0, d: .1, a: Math.random() * 6.28, sp: 1.3 + Math.random() * 1.7, r: Math.random() * 6 });
      if (Math.random() < .5) ptFx.push({ kind: 'spark', x: x + (Math.random() - .5) * .6, y: y + (Math.random() - .5) * .6, t: 0, d: .08 + Math.random() * .1 });
      if (t.sp === 1 || t.sp === 2) { ptFx.push({ kind: t.sp === 1 ? 'row' : 'col', x, y, t: 0 }); ptShake = Math.max(ptShake, .6); }
      if (t.sp === 3) { ptFx.push({ kind: 'ring', x, y, t: 0 }); ptShake = Math.max(ptShake, 1); }
      if (t.sp === 4) { ptFx.push({ kind: 'ring', x, y, t: 0, rb: 1 }); ptShake = Math.max(ptShake, 1); } }
    for (const { i, t } of r.made) { ptVis.set(t.id, { x: i % N, y: Math.floor(i / N), s: .2, vs: .12 }); ptFx.push({ kind: 'made', x: i % N, y: Math.floor(i / N), t: 0 });
      ptFx.push({ kind: 'word', x: i % N, y: Math.floor(i / N), t: 0, small: 1, text: t.sp === 4 ? 'Rainbow Bloom!' : t.sp === 3 ? 'Seed Bomb!' : 'Line Blossom!' }); }
    if (r.gone.length) { ptFx.push({ kind: 'score', x: sx / r.gone.length, y: sy / r.gone.length, t: 0, d: .12, text: '+' + (g.score - sc0) }); ptBv -= Math.min(.03, .008 + r.gone.length * .0012); }
    if (g.chain >= 2) ptFx.push({ kind: 'word', x: (N - 1) / 2, y: (N - 1) / 2, t: 0, text: ['', '', 'Lovely!', 'Blooming!', 'Wonderful!', 'Magnificent!'][Math.min(5, g.chain)] });
    if (typeof wowSfx === 'function') wowSfx(g.chain >= 2 ? 'coin' : 'tap');
    petalHud(); await ptWait(250);
    const mv = Petal.fall(g); for (const m of mv) { const v = ptVis.get(m.t.id); if (v) { v.y = m.from; v.fall = 1; v.vy = 0; } else ptVis.set(m.t.id, { x: m.x, y: m.from, s: 1, fall: 1, vy: 0 }); }
    await ptWait(320);
  }
  if (ptG !== g) return;
  const end = Petal.settle(g); Petal.credit(g, before, who); petalHud();
  if (g.duo && end !== 'over') familyTurnFlash(g.duo.turn);
  if (end === 'shuffle') { for (let i = 0; i < N * N; i++) { const v = ptVis.get(g.cells[i].id); if (v) { v.x = i % N; v.y = Math.floor(i / N); } } ptFx.push({ kind: 'word', x: (N - 1) / 2, y: (N - 1) / 2, t: 0, text: 'Shuffle!' }); await ptWait(400); }
  ptHintAt = performance.now() + ptHintMs(); ptBusy = false;
  if (end === 'won' || end === 'lost' || end === 'over') setTimeout(() => petalEnd(g), 650);
}
// The helping hand: after a pause (sooner on the first levels) a painted hand slides the hinted flower toward its partner, again and
// again, until she touches the board.
let ptHandKey = '';
function ptHand(h, now = performance.now()) { const key = h ? h.join(',') : ''; if (key === ptHandKey) return; ptHandKey = key; ptHint = h; ptHintT0 = now; const el = $('#ptHand'); if (el) el.hidden = !h; }
const PT_HAND_MS = 1800;
function ptHintSlide(now) {   // 0 .. 1: how far the hinted flower has slid toward its partner; a: hand opacity; press: hand pressing
  const q = ((now - ptHintT0) % PT_HAND_MS) / PT_HAND_MS, io = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  if (q < .18) return { sl: 0, a: q / .18, press: q > .12 ? 1 : 0 };
  if (q < .55) return { sl: io((q - .18) / .37), a: 1, press: 1 };
  if (q < .72) return { sl: 1, a: 1, press: 1 };
  return { sl: 1 - io((q - .72) / .28), a: Math.max(0, 1 - (q - .72) / .2), press: 0 };
}
const PT_COL = ['#ff7a95', '#ffc93a', '#6aa8ff', '#5fd47a', '#b98aff', '#fff6e0', '#ffffff', '#ffd27a'];
// One physics step (1/60 s): flowers spring to their cells with a small overshoot, fall with gravity and squash when they land.
function ptStep(g) {
  const N = g.N;
  g.cells.forEach((t, i) => {
    if (!t) return; const v = ptVis.get(t.id); if (!v) return; const tx = v.ox ?? i % N, ty = v.oy ?? Math.floor(i / N);
    v.vx = ((v.vx || 0) + (tx - v.x) * .3) * .56; v.x += v.vx; if (Math.abs(tx - v.x) < .003 && Math.abs(v.vx) < .003) { v.x = tx; v.vx = 0; }
    if (v.fall && v.y < ty) { v.vy = Math.min(.6, (v.vy || 0) + .05); v.y = Math.min(ty, v.y + v.vy); if (v.y >= ty) { v.land = Math.min(1, .45 + v.vy * 1.5); v.vy = 0; v.fall = 0; } }
    else { v.fall = 0; v.vy = ((v.vy || 0) + (ty - v.y) * .3) * .56; v.y += v.vy; if (Math.abs(ty - v.y) < .003 && Math.abs(v.vy) < .003) { v.y = ty; v.vy = 0; } }
    v.vs = ((v.vs || 0) + (1 - v.s) * .22) * .7; v.s += v.vs; v.land = (v.land || 0) * .84; v.wob = (v.wob || 0) * .86;
  });
  ptBv = (ptBv - ptBz * .2) * .8; ptBz += ptBv;
}
function ptFrame(now) {
  const cv = $('#ptCanvas'); if (!cv || !ptG) { ptRaf = 0; return; }
  const g = ptG, N = g.N, box = cv.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1), W = Math.round(box.width * dpr);
  const dt = ptLast ? Math.min(.05, (now - ptLast) / 1000) : 1 / 60; ptLast = now;
  for (ptAcc += dt; ptAcc >= 1 / 60; ptAcc -= 1 / 60) ptStep(g);
  const wrap = $('#ptWrap'); if (wrap) wrap.style.transform = Math.abs(ptBz) > .0008 ? `scale(${(1 + ptBz).toFixed(4)},${(1 + ptBz * 1.4).toFixed(4)})` : '';
  if (cv.width !== W) { cv.width = W; cv.height = W; }
  const c = cv.getContext('2d'), cs = W / N, img = artBitmap('petal-tiles'), ok = img && img.complete && img.naturalWidth; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  ptShake *= .88; if (ptShake > .02) c.translate((Math.random() - .5) * cs * .08 * ptShake, (Math.random() - .5) * cs * .08 * ptShake);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(255,253,244,.78)' : 'rgba(238,248,232,.78)'; c.beginPath(); c.roundRect?.(x * cs + 2, y * cs + 2, cs - 4, cs - 4, cs * .2); c.fill(); }
  ptHand(!ptBusy && !g.won && !g.lost && now > ptHintAt ? Petal.hint(g) : null, now);
  const hint = ptHint, hs = hint ? ptHintSlide(now) : null;
  if (hint) { c.save(); c.strokeStyle = `rgba(255,186,60,${.45 + .3 * hs.a})`; c.lineWidth = cs * .06; for (const i of hint) { c.beginPath(); c.roundRect?.((i % N) * cs + 4, Math.floor(i / N) * cs + 4, cs - 8, cs - 8, cs * .22); c.stroke(); } c.restore(); }
  c.save(); c.beginPath(); c.rect(0, 0, W, W); c.clip();
  const tileImg = (k, cx, cy, sx, sy) => { if (ok) { const sw = img.naturalWidth / 4, sh = img.naturalHeight / 2; c.drawImage(img, (k % 4) * sw, (k >> 2) * sh, sw, sh, cx - sx / 2, cy - sy / 2, sx, sy); } else { c.fillStyle = PT_COL[k]; c.beginPath(); c.arc(cx, cy, sx * .4, 0, 7); c.fill(); } };
  const hdx = hint ? (hint[1] % N) - (hint[0] % N) : 0, hdy = hint ? Math.floor(hint[1] / N) - Math.floor(hint[0] / N) : 0;
  const order = g.cells.map((t, i) => i); if (hint) { order.splice(order.indexOf(hint[0]), 1); order.push(hint[0]); }
  for (const i of order) {
    const t = g.cells[i]; if (!t) continue; const v = ptVis.get(t.id); if (!v) continue;
    let ox = 0, oy = 0; if (hint && i === hint[0]) { ox = hdx * hs.sl * .5; oy = hdy * hs.sl * .5; } else if (hint && i === hint[1]) { ox = -hdx * hs.sl * .16; oy = -hdy * hs.sl * .16; }
    let s = v.s * .9; if (i === ptSel) s *= 1.1; if (hint && i === hint[0]) s *= 1 + hs.sl * .06;
    const st = v.fall ? Math.min(.12, (v.vy || 0) * .3) : 0, sq = v.land * .22, sx = cs * s * (1 + sq - st * .5), sy = cs * s * (1 - sq + st);
    const cx = (v.x + ox + .5) * cs + Math.sin(now / 30) * v.wob * cs * .06, cy = (v.y + oy + .5) * cs + (cs * s - sy) / 2, k = t.sp >= 3 ? (t.sp === 4 ? Petal.RAINBOW : Petal.BOMB) : t.k;
    if (i === ptSel) { const gr = c.createRadialGradient(cx, cy, cs * .1, cx, cy, cs * .6); gr.addColorStop(0, 'rgba(255,232,140,.9)'); gr.addColorStop(1, 'rgba(255,232,140,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, cs * .6, 0, 7); c.fill(); }
    if (t.sp) { const gr = c.createRadialGradient(cx, cy, cs * .1, cx, cy, cs * .55); gr.addColorStop(0, `rgba(255,255,255,${.5 + .2 * Math.sin(now / 220 + i)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, cs * .55, 0, 7); c.fill(); }
    tileImg(k, cx, cy, sx, sy);
    if (t.sp === 1 || t.sp === 2) { c.save(); c.globalAlpha = .6 + Math.sin(now / 200) * .25; c.fillStyle = '#fff'; const L = cs * .8, T = cs * .11; c.beginPath(); t.sp === 1 ? c.roundRect?.(cx - L / 2, cy - T / 2, L, T, T / 2) : c.roundRect?.(cx - T / 2, cy - L / 2, T, L, T / 2); c.fill(); c.restore(); }
  }
  // effects: the flower swells with a white glow and bursts into petals and a ring, sparkles, lines, springy score and words
  const life = f => f.kind === 'word' ? 1.15 : f.kind === 'score' ? .95 : f.kind === 'petal' ? .85 : f.kind === 'spark' ? .5 : .45;
  const back = x => { const k = 1.9; x = Math.min(1, x); return 1 + (k + 1) * Math.pow(x - 1, 3) + k * Math.pow(x - 1, 2); };
  ptFx = ptFx.filter(f => (f.t += dt) < life(f) + (f.d || 0));
  for (const f of ptFx) { const ft = f.t - (f.d || 0); if (ft < 0) continue; const cx = (f.x + .5) * cs, cy = (f.y + .5) * cs, q = ft / life(f), col = PT_COL[f.k] || '#fff';
    c.save();
    if (f.kind === 'pop') {
      if (q < .3) { const e = q / .3, z = cs * .9 * (1 + .24 * Math.sin(e * Math.PI / 2)); const gr = c.createRadialGradient(cx, cy, 0, cx, cy, z * .7); gr.addColorStop(0, `rgba(255,255,255,${.85 * e})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, z * .7, 0, 7); c.fill();
        if (f.sp < 3) tileImg(f.k, cx, cy, z, z); }
      else { const e = (q - .3) / .7, z = cs * 1.12 * Math.pow(1 - e, 2); c.globalAlpha = 1 - e; if (f.sp < 3 && z > 1) tileImg(f.k, cx, cy, z, z);
        c.globalAlpha = (1 - e) * .9; c.strokeStyle = col; c.lineWidth = cs * .09 * (1 - e) + .5; c.beginPath(); c.arc(cx, cy, cs * (.3 + e * .55), 0, 7); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = cs * .04 * (1 - e) + .5; c.beginPath(); c.arc(cx, cy, cs * (.22 + e * .45), 0, 7); c.stroke(); } }
    if (f.kind === 'petal') { const t = ft, px = cx + Math.cos(f.a) * f.sp * cs * t, py = cy + Math.sin(f.a) * f.sp * cs * t + cs * 1.8 * t * t; c.globalAlpha = q < .7 ? 1 : 1 - (q - .7) / .3; c.translate(px, py); c.rotate(f.r + t * 8);
      const z = .6 + .4 * Math.min(1, t * 8); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, cs * .12 * z, cs * .055 * z, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.ellipse(-cs * .02, -cs * .012, cs * .055 * z, cs * .022 * z, 0, 0, 7); c.fill(); }
    if (f.kind === 'spark') { const z = cs * .22 * Math.sin(q * Math.PI); c.globalAlpha = 1; c.translate(cx, cy - q * cs * .3); c.rotate(q * 2); c.fillStyle = '#fff7c4';
      c.beginPath(); for (let j = 0; j < 8; j++) { const r2 = j % 2 ? z * .28 : z, a2 = j * Math.PI / 4; c.lineTo(Math.cos(a2) * r2, Math.sin(a2) * r2); } c.closePath(); c.fill(); }
    if (f.kind === 'row' || f.kind === 'col') { c.globalAlpha = 1 - q; const gr = f.kind === 'row' ? c.createLinearGradient(0, cy - cs / 2, 0, cy + cs / 2) : c.createLinearGradient(cx - cs / 2, 0, cx + cs / 2, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,250,210,.98)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; f.kind === 'row' ? c.fillRect(0, cy - cs * .6, W, cs * 1.2) : c.fillRect(cx - cs * .6, 0, cs * 1.2, W); }
    if (f.kind === 'ring') { c.globalAlpha = 1 - q; c.strokeStyle = f.rb ? `hsl(${ft * 900},90%,70%)` : '#ffe08a'; c.lineWidth = cs * .14 * (1 - q * .6); c.beginPath(); c.arc(cx, cy, cs * (.4 + q * 2.2), 0, 7); c.stroke(); }
    if (f.kind === 'made') { c.globalAlpha = 1 - q; const gr = c.createRadialGradient(cx, cy, 0, cx, cy, cs * (.4 + q * .7)); gr.addColorStop(0, 'rgba(255,255,240,.95)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, cs * (.4 + q * .7), 0, 7); c.fill(); }
    if (f.kind === 'score' || f.kind === 'word') { const sc = f.kind === 'score', z0 = cs * (sc ? .44 : f.small ? .36 : .6), z = z0 * back(ft / .24), a = q > .75 ? 1 - (q - .75) / .25 : 1;
      c.globalAlpha = Math.max(0, a); c.font = `900 ${z.toFixed(1)}px ${PT_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = Math.max(2, cs * (sc ? .07 : .08));
      const tw = c.measureText(f.text).width, wx = Math.max(tw / 2 + 8, Math.min(W - tw / 2 - 8, cx)), wy = Math.max(z * .62 + 4, Math.min(W - z * .62 - 4, cy - ft * cs * (sc ? .7 : .5)));
      c.strokeStyle = '#5a3410'; c.strokeText(f.text, wx, wy); c.fillStyle = sc ? '#ffffff' : '#ffe27a'; c.fillText(f.text, wx, wy); }
    c.restore(); }
  c.restore();
  // the painted hand over the board (a DOM picture, so it may reach past the board's edge)
  const he = $('#ptHand');
  if (he && hint && wrap) { const css = cs / dpr, hz = css * 1.6, ax = cv.offsetLeft + ((hint[0] % N) + .5 + hdx * hs.sl * .5) * css + css * .06, ay = cv.offsetTop + (Math.floor(hint[0] / N) + .5 + hdy * hs.sl * .5) * css + css * .08;
    he.style.width = he.style.height = hz.toFixed(1) + 'px'; he.style.opacity = hs.a.toFixed(3);
    he.style.transform = `translate(${(ax - hz * .22).toFixed(1)}px,${(ay - hz * .235).toFixed(1)}px) scale(${hs.press ? .92 : 1})`; }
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
