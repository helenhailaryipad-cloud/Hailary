// Starwing Dash (2026-12-20, user: "like Flappy Bird with our character flying on her wings; not pipes but magical crystal rocks;
// wide gaps at first so it is easy for kids, then faster and faster with every rock passed; stars between the rocks; a parallax
// background in several layers with blurred things passing in front; endless until you crash; animated hero; pop, pop, pop").
// One tap = one wing beat. Crystal pillars rise from the meadow and hang from floating islands with a gap between them; every pillar
// passed makes the flight a little faster, the gaps a little narrower and the pillars a little closer, up to a limit. Gold stars
// float between the pillars, a prism star sits in some gaps. One touch of a crystal or the meadow ends the flight. Rules in `Dash`
// (pure, tested in scripts/test.mjs); screen below the DASH_UI marker. Placeholders.
const DASH_META = {"up-amethyst":{"w":328,"h":1300,"s":[[0.473,0.622],[0.393,0.674],[0.32,0.71],[0.098,0.893],[0.073,0.909],[0.07,0.918],[0.04,0.909],[0.03,0.96],[0.018,0.997],[0.046,0.997],[0.067,0.878],[0.085,0.829],[0.116,0.851],[0.107,0.851],[0.006,0.838],[0.058,0.863],[0.034,0.872],[0.04,0.875],[0.131,0.848],[0.125,0.909],[0.134,0.985],[0.14,0.982],[0.14,0.899],[0.125,0.823],[0.064,0.841],[0.058,0.845],[0.015,0.845],[0.037,0.851],[0.055,0.902],[0.061,0.924],[0.076,0.948],[0.082,0.991],[0.073,0.994],[0.049,0.902],[0.049,0.89],[0.049,0.869],[0.058,0.872],[0.012,0.899],[0.003,0.905],[0.009,0.93]]},"down-amethyst":{"w":498,"h":1300,"s":[[0.002,0.998],[0.028,0.922],[0.034,0.92],[0.026,0.92],[0.026,0.886],[0.094,0.886],[0.102,0.853],[0.124,0.831],[0.12,0.837],[0.114,0.882],[0.106,0.837],[0.106,0.745],[0.141,0.783],[0.096,0.851],[0.112,0.855],[0.129,0.849],[0.155,0.851],[0.189,0.847],[0.165,0.837],[0.161,0.831],[0.175,0.755],[0.173,0.763],[0.169,0.773],[0.177,0.811],[0.171,0.819],[0.181,0.819],[0.151,0.811],[0.133,0.809],[0.137,0.795],[0.165,0.789],[0.161,0.727],[0.161,0.697],[0.171,0.655],[0.281,0.645],[0.289,0.596],[0.349,0.562],[0.361,0.55],[0.382,0.528],[0.404,0.504],[0.428,0.482]]},"up-aqua":{"w":343,"h":1300,"s":[[0.496,0.668],[0.399,0.726],[0.201,0.732],[0.14,0.872],[0.12,0.883],[0.117,0.88],[0.105,0.962],[0.009,0.959],[0.044,0.948],[0.026,0.927],[0.108,0.924],[0.105,0.895],[0.096,0.895],[0.032,0.883],[0.017,0.851],[0.012,0.749],[0.029,0.843],[0.108,0.948],[0.131,0.997],[0.146,1.0],[0.172,0.901],[0.172,0.936],[0.079,0.956],[0.073,0.904],[0.064,0.886],[0.09,0.872],[0.073,0.79],[0.085,0.91],[0.108,0.933],[0.131,0.927],[0.131,0.918],[0.114,0.843],[0.047,0.854],[0.044,0.84],[0.087,0.816],[0.055,0.886],[0.087,0.924],[0.07,0.933],[0.067,0.956],[0.003,0.95]]},"down-aqua":{"w":685,"h":1300,"s":[[0.001,0.999],[0.025,0.966],[0.085,0.959],[0.085,0.947],[0.095,0.861],[0.108,0.857],[0.124,0.844],[0.18,0.772],[0.182,0.764],[0.19,0.759],[0.197,0.753],[0.204,0.745],[0.244,0.718],[0.229,0.72],[0.238,0.721],[0.242,0.709],[0.247,0.704],[0.272,0.676],[0.258,0.667],[0.263,0.683],[0.238,0.693],[0.234,0.693],[0.229,0.699],[0.244,0.708],[0.236,0.721],[0.228,0.743],[0.234,0.743],[0.218,0.728],[0.212,0.723],[0.22,0.701],[0.241,0.686],[0.261,0.674],[0.288,0.594],[0.337,0.58],[0.371,0.536],[0.38,0.526],[0.39,0.517],[0.407,0.505],[0.426,0.491],[0.442,0.476]]},"up-rose":{"w":366,"h":1300,"s":[[0.47,0.628],[0.396,0.669],[0.23,0.697],[0.161,0.869],[0.087,0.896],[0.093,0.896],[0.066,0.997],[0.014,0.97],[0.003,0.915],[0.055,0.926],[0.052,0.883],[0.087,0.831],[0.107,0.833],[0.126,0.787],[0.123,0.858],[0.137,0.913],[0.139,0.915],[0.175,0.858],[0.172,0.806],[0.126,0.811],[0.077,0.798],[0.077,0.795],[0.134,0.809],[0.109,0.798],[0.057,0.822],[0.068,0.918],[0.074,0.929],[0.085,0.883],[0.115,0.893],[0.126,0.888],[0.09,0.858],[0.06,0.844],[0.085,0.872],[0.085,0.91],[0.09,0.899],[0.085,0.902],[0.093,0.883],[0.079,0.863],[0.071,0.91],[0.041,0.913]]},"down-rose":{"w":566,"h":1300,"s":[[0.0,0.998],[0.037,0.972],[0.081,0.931],[0.072,0.929],[0.083,0.883],[0.085,0.869],[0.083,0.841],[0.085,0.839],[0.099,0.846],[0.118,0.834],[0.12,0.781],[0.138,0.781],[0.164,0.783],[0.14,0.779],[0.143,0.767],[0.186,0.664],[0.168,0.696],[0.189,0.7],[0.177,0.67],[0.189,0.657],[0.198,0.654],[0.242,0.657],[0.242,0.678],[0.201,0.733],[0.194,0.739],[0.194,0.747],[0.196,0.733],[0.219,0.733],[0.226,0.726],[0.228,0.726],[0.216,0.714],[0.216,0.708],[0.226,0.666],[0.313,0.652],[0.322,0.636],[0.35,0.548],[0.364,0.541],[0.385,0.527],[0.408,0.504],[0.431,0.481]]}};
const Dash = {
  H: 900, ground: 792, ceil: 34, heroX: 200, r: 25,
  gravity: 1650, flap: -545, maxFall: 780,
  speed0: 215, speedStep: 5, speedMax: 520,          // px / s; +step for every pillar passed
  gap0: 345, gapStep: 4, gapMin: 205,                // opening between the hanging and the rising crystal
  space0: 580, spaceStep: 7, spaceMin: 360,          // px from one pillar to the next
  shift0: 220, shiftStep: 3, shiftMax: 340,          // how far the next opening may move up or down
  ph: 840, colours: ['amethyst', 'aqua', 'rose'],    // drawn pillar height (sprites are 1300 px tall)
  prismEvery: 7, fasterEvery: 10,
  // Modes (2026-12-20, user: "Skyward Glide and Starwing Dash are the same game; make them one, easier or harder as a setting"):
  // classic = one bump ends the flight; hearts = three hearts, a bump costs one and gives a short safe time; kid = slower sky,
  // wider gaps, bumps cost nothing, the flight lands by itself after `kidSecs` (Family kid mode, no rewards).
  hearts: 3, hurtSecs: 1.4, kidSpeed0: 170, kidSpeedMax: 300, kidGap: 90, kidSecs: 60,
  stars: [150, 450, 1000],
  points(g) { return g.gates * 10 + g.stars * 5; },
  starsOf(p) { return this.stars.filter(s => p >= s).length; },
  reward(p) { return { gold: Math.min(1500, Math.round(80 + p * 1.6)), xp: Math.min(150, Math.round(10 + p / 6)), items: p >= 1000 ? ['chest2'] : p >= 450 ? ['chest1'] : [] }; },
  create(seed = 1, mode = 'classic') { return { mode, kid: mode === 'kid', hearts: mode === 'hearts' ? this.hearts : 1, hurt: 0, t: 0, y: 430, vy: 0, dist: 0, v: this.speed0, gates: 0, stars: 0, prisms: 0, beats: 0, started: false, over: false, seed, things: [], nextX: 0, lastMid: 430, spawned: 0, beatAt: -9 }; },
  rand(g) { g.seed = (Math.imul(g.seed ^ (g.seed >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return (g.seed >>> 8) / 16777216; },
  speed(g) { return g.kid ? Math.min(this.kidSpeedMax, this.kidSpeed0 + this.speedStep * .6 * g.gates) : Math.min(this.speedMax, this.speed0 + this.speedStep * g.gates); },
  gap(n, g) { return Math.max(this.gapMin, this.gap0 - this.gapStep * n) + (g?.kid ? this.kidGap : 0); },
  space(n) { return Math.max(this.spaceMin, this.space0 - this.spaceStep * n); },
  beat(g) { if (g.over) return; if (!g.started) { g.started = true; g.nextX = (g.w || 600) + 140; } g.vy = this.flap; g.beats++; g.beatAt = g.t; },
  // the pillar's width in field px and its outline (slices of [x0, x1] fractions, top to bottom)
  shape(kind, c) { const m = DASH_META[kind + '-' + c]; if (!m) return { w: 200, s: null }; const k = this.ph / m.h; return { w: m.w * k, s: m.s }; },
  spawn(g, x) {
    const n = g.spawned, gap = this.gap(n, g), lo = this.ceil + 40 + gap / 2, hi = this.ground - 50 - gap / 2, sh = Math.min(this.shiftMax, this.shift0 + this.shiftStep * n);
    const mid = Math.max(lo, Math.min(hi, g.lastMid + (this.rand(g) * 2 - 1) * sh));
    const cu = this.colours[Math.floor(this.rand(g) * 3)], cd = this.colours[Math.floor(this.rand(g) * 3)];
    const prev = g.things.filter(t => t.k === 'gate').pop();
    g.things.push({ k: 'gate', x, mid, gap, cu, cd, passed: false, n });
    // stars on a gentle curve from the last opening to this one, sometimes in an arc
    if (prev && this.rand(g) < .78) {
      const cnt = 2 + Math.floor(this.rand(g) * 4), arc = this.rand(g) < .35 ? (this.rand(g) < .5 ? -1 : 1) * (40 + this.rand(g) * 50) : 0, x0 = prev.x + 110, x1 = x - 110;
      for (let i = 0; i < cnt; i++) { const q = cnt === 1 ? .5 : i / (cnt - 1), e = q * q * (3 - 2 * q); g.things.push({ k: 'star', x: x0 + (x1 - x0) * q, y: prev.mid + (mid - prev.mid) * e + arc * Math.sin(Math.PI * q) }); }
    }
    if (n > 0 && n % this.prismEvery === 0) g.things.push({ k: 'prism', x, y: mid });
    else if (this.rand(g) < .3) g.things.push({ k: 'star', x, y: mid });
    g.lastMid = mid; g.spawned++;
  },
  // circle (hero) against the two pillars of a gate, using the painted outline; a little forgiving at the edges
  hitGate(g, t) {
    const R = this.r, hx = this.heroX, hy = g.y;
    for (const [kind, c] of [['up', t.cu], ['down', t.cd]]) {
      const { w, s } = this.shape(kind, c); if (hx + R < t.x - w / 2 || hx - R > t.x + w / 2) continue;
      const top = kind === 'up' ? t.mid + t.gap / 2 : t.mid - t.gap / 2 - this.ph, sl = this.ph / 40;
      if (!s) { if (kind === 'up' ? hy + R > top : hy - R < top + this.ph) return true; continue; }
      for (let i = 0; i < 40; i++) {
        const y0 = top + i * sl, y1 = y0 + sl; if (y1 < hy - R || y0 > hy + R) continue;
        const [a, b] = s[i]; if (b - a < .02) continue; const x0 = t.x - w / 2 + (a + .07 * (b - a)) * w, x1 = t.x - w / 2 + (b - .07 * (b - a)) * w;
        const cx = Math.max(x0, Math.min(hx, x1)), cy = Math.max(y0, Math.min(hy, y1)); if ((cx - hx) ** 2 + (cy - hy) ** 2 < R * R) return true;
      }
    }
    return false;
  },
  // one step of dt seconds; events [{e: 'gate'|'star'|'prism'|'faster'|'crash', x, y}]
  step(g, dt) {
    const ev = []; if (g.over) return ev;
    g.t += dt; if (g.hurt > 0) g.hurt = Math.max(0, g.hurt - dt);
    if (g.kid && g.started && g.t >= this.kidSecs) { g.over = true; ev.push({ e: 'landed', x: this.heroX, y: g.y }); return ev; }
    if (!g.started) { g.y = 430 + Math.sin(g.t * 3) * 10; return ev; }
    g.v += (this.speed(g) - g.v) * Math.min(1, dt * 2.5);
    g.vy = Math.min(this.maxFall, g.vy + this.gravity * dt); g.y += g.vy * dt;
    if (g.y < this.ceil) { g.y = this.ceil; g.vy = Math.max(0, g.vy); }
    const mv = g.v * dt; g.dist += mv; g.nextX -= mv;
    while (g.nextX < (g.w || 600) + 160) { this.spawn(g, g.nextX + 0); g.nextX += this.space(g.spawned); }
    for (const t of g.things) {
      t.x -= mv; if (t.gone) continue;
      if (t.k === 'gate') {
        if (!t.passed && t.x < this.heroX - 40) { t.passed = true; g.gates++; ev.push({ e: 'gate', x: this.heroX, y: g.y }); if (g.gates % this.fasterEvery === 0 && g.v < this.speedMax - 1) ev.push({ e: 'faster', x: this.heroX, y: g.y }); }
        if (!g.over && !g.hurt && this.hitGate(g, t)) this.bump(g, ev);
      } else if (Math.hypot(this.heroX - t.x, g.y - t.y) < this.r + (t.k === 'prism' ? 40 : 30)) {
        t.gone = true; if (t.k === 'prism') { g.prisms++; g.stars += 5; } else g.stars++; ev.push({ e: t.k, x: t.x, y: t.y });
      }
    }
    if (!g.over && g.y + this.r * .7 > this.ground) { g.y = this.ground - this.r * .7; if (g.hurt) g.vy = this.flap * .8; else this.bump(g, ev); }
    g.things = g.things.filter(t => t.x > -400);
    return ev;
  },
  // a bump: kid = nothing lost, hearts = one heart and a short safe time (bounced up), last heart / classic = the end
  bump(g, ev) {
    if (g.kid || g.hearts > 1) { if (!g.kid) g.hearts--; g.hurt = this.hurtSecs; g.vy = this.flap * .8; ev.push({ e: g.kid ? 'oops' : 'hurt', x: this.heroX, y: g.y }); return; }
    g.hearts = 0; g.over = true; ev.push({ e: 'crash', x: this.heroX, y: g.y });
  },
  // a simple pilot for tests: beats when it sinks below the next opening's middle
  pilot(g) {
    const t = g.things.find(x => x.k === 'gate' && x.x + 120 > this.heroX); const aim = t ? t.mid + 30 : 430;
    if (!g.started || (g.y > aim && g.vy > -60)) this.beat(g);
  },
  valid(v) { return v === undefined || !!v && typeof v === 'object' && ['best', 'runs', 'bg', 'bs'].every(k => Number.isSafeInteger(v[k]) && v[k] >= 0 && v[k] <= 1e9); }
};
if (typeof module !== 'undefined') module.exports = { Dash };

// DASH_UI
let wdDt = 0, wdG = null, wdRaf = 0, wdFx = [], wdLast = 0, wdFront = [], wdMotes = null, wdShake = 0, wdFlash = 0;
function dashState() { if (!S.dash) S.dash = { best: 0, runs: 0, bg: 0, bs: 0 }; return S.dash; }
function wdItem(n, cls = '') { return `<i class="wd-ic ${cls}" style="--wx:${n};--wd-it:url('${artPath('dash-items')}')"></i>`; }
let wdMode = 'classic', wdTurn = 0;   // wdMode classic / hearts / kid / duo
const WD_MODES = [['classic', 'Classic', 'One bump ends the flight'], ['hearts', 'Three hearts', 'A bump costs a heart']];
function wdPick() { try { const m = localStorage.getItem('wow-dash-mode'); return m === 'hearts' ? 'hearts' : 'classic'; } catch { return 'classic'; } }
function dashMode(m) { try { localStorage.setItem('wow-dash-mode', m); } catch {} showDash(); }
function showDash() {
  const st = dashState(), left = typeof runsLeft === 'function' ? runsLeft('dash') : 2, kid = typeof Family !== 'undefined' && Family.kid('dash'), pick = wdPick();
  $('#main').innerHTML = `<section class="wd-room wd-lobby" style="--wd-bg:url('${artPath('dash-sky')}')">
    <button class="wd-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <div class="wd-card"><img class="wd-cover" src="${artPath('dash-cover')}" alt="">
      <h1>Starwing Dash</h1><p class="wd-line">Tap to beat your wings. Fly between the crystal rocks and catch the stars. How far can you go?</p>
      <div class="wd-tips"><span><b class="wd-tap">👆</b>Tap = fly up</span><span>${wdItem(0)}Stars</span><span>${wdItem(1)}Prism star +5</span></div>
      ${kid ? '' : `<div class="wd-modes">${WD_MODES.map(([id, name, sub]) => `<button class="${pick === id ? 'on' : ''}" onclick="dashMode('${id}')" aria-pressed="${pick === id}">${denPlain}<b>${id === 'hearts' ? '<i class="wd-mh">❤❤❤</i> ' : ''}${name}</b><small>${sub}</small></button>`).join('')}</div>`}
      <p class="wd-stats"><span>Best <b>${fmt(st.best)}</b></span><span>Rocks <b>${st.bg}</b></span><span>Rewarded runs <b>${left}/2</b></span></p>
      <button class="wd-gold" onclick="dashStart('${kid ? 'kid' : pick}')">${denPlain}${kid ? wico('bear') + ' Fly!' : left ? 'Fly!' : 'Practice flight'}</button></div>
    ${typeof familyBar === 'function' ? familyBar('dash') : ''}
  </section>`;
}
function dashDuo() { if (typeof famEnsure === 'function') famEnsure('dash'); wdTurn = 0; dashStart('duo'); }
function dashStart(mode) {
  if (typeof resultClose === 'function') resultClose();
  wdMode = mode === 'duo' && !(typeof famDuo !== 'undefined' && famDuo) ? 'classic' : (mode || wdPick());
  const kid = wdMode === 'kid' || (wdMode === 'duo' && famDuo.kids[wdTurn]), rule = kid ? 'kid' : wdMode === 'hearts' ? 'hearts' : 'classic';
  wdG = Dash.create((Date.now() ^ 0x2545f491) >>> 0, rule); wdFx = []; wdFront = []; wdShake = 0; wdFlash = 0; wdLast = performance.now();
  screenChangedAt = Date.now();
  $('#main').innerHTML = `<section class="wd-room wd-play">
    <div class="wd-top"><button class="wd-back" data-back onclick="dashQuit()" aria-label="Back">‹</button><span class="wd-score" id="wdScore">0</span><span class="wd-stars" id="wdStars">${wdItem(0)}<b>0</b></span><span class="wd-hearts" id="wdHearts"></span></div>
    ${wdMode === 'duo' ? `<div class="wd-duo" id="wdDuo">${familyScoreBar(wdTurn, famDuo.scores)}</div>` : ''}
    <div class="wd-field"><canvas id="wdCanvas"></canvas><p class="wd-start" id="wdStart">${wdMode === 'duo' ? familyEsc(famDuo.names[wdTurn]) + ', tap to fly!' : 'Tap to fly!'}</p></div>
  </section>`;
  wdHearts();
  ['dash-sky', 'dash-far', 'dash-mid', 'dash-near', 'dash-front', 'dash-items', ...Dash.colours.flatMap(c => ['dash-up-' + c, 'dash-down-' + c])].forEach(artBitmap);
  if (typeof heroPainted === 'function' && heroPainted()) artBitmap(heroArt('look')); else if (typeof registeredCombatBitmap === 'function') registeredCombatBitmap(true);
  const wid = typeof fashionWing === 'function' ? fashionWing()?.id : ''; if (wid) artBitmap(wid);
  const cv = $('#wdCanvas');
  cv.addEventListener('pointerdown', e => { e.preventDefault(); wdTap(); });
  document.addEventListener('keydown', wdKey);
  cancelAnimationFrame(wdRaf); wdRaf = requestAnimationFrame(wdFrame);
}
// hearts left (three-hearts mode) or the kid flight's clock
function wdHearts() {
  const h = $('#wdHearts'), g = wdG; if (!h || !g) return;
  h.innerHTML = g.kid ? `<b class="wd-kid">${wico('bear')} ${Math.max(0, Math.ceil(Dash.kidSecs - (g.started ? g.t : 0)))}s</b>` : g.mode === 'hearts' ? Array.from({ length: Dash.hearts }, (_, i) => `<i class="${i < g.hearts ? 'on' : ''}">❤</i>`).join('') : '';
}
function wdKey(e) { if (!wdG) { document.removeEventListener('keydown', wdKey); return; } if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); wdTap(); } }
function wdTap() {
  const g = wdG; if (!g || g.over || g.paused) return; Dash.beat(g); const s = $('#wdStart'); if (s) s.hidden = true;
  if (typeof wowSfx === 'function') wowSfx('flap');
  for (let i = 0; i < 6; i++) { const a = Math.PI * (.35 + Math.random() * .5); wdFx.push({ k: 'p', x: Dash.heroX - 10 + Math.random() * 20, y: g.y + 40, vx: Math.cos(a) * 90 - 60, vy: Math.sin(a) * 120, t: 0, life: .55, size: 5 + Math.random() * 4, col: '#fff6c8', g: 60 }); }
}
function dashQuit() {
  if (wdG && wdG.started && !wdG.over) { const g = wdG; g.paused = true;
    popup(`<div class="ps-pop"><h2>Leave the flight?</h2><p class="ps-pnote">This flight ends without a reward.</p><div class="ps-acts"><button class="ps-lilac" onclick="$('#modal').close();wdG&&(wdG.paused=false)">${denPlain}Keep flying</button><button class="ps-gold" onclick="$('#modal').close();dashStop();go('dash')">${denPlain}Leave</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'ps-mpop'); return; }
  dashStop(); if (typeof famDuo !== 'undefined') famDuo = null; go('dash');
}
function dashStop() { cancelAnimationFrame(wdRaf); wdRaf = 0; wdG = null; document.removeEventListener('keydown', wdKey); }
function wdPop(el) { if (!el) return; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function wdHud(g) { const s = $('#wdScore'); if (s) s.textContent = g.gates; const t = $('#wdStars b'); if (t) t.textContent = g.stars; }
function wdBurst(x, y, n, o = {}) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (o.sp || 260) * (.45 + Math.random() * .75);
    wdFx.push({ k: 'p', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 60), t: 0, life: (o.life || .7) * (.7 + Math.random() * .6), size: (o.size || 8) * (.6 + Math.random() * .8), col: o.cols ? o.cols[i % o.cols.length] : (o.col || '#ffe27a'), cell: o.cell, rot: Math.random() * 6, vr: (Math.random() - .5) * 12, g: o.g == null ? 420 : o.g }); }
}
function wdFrame(now) {
  const cv = $('#wdCanvas'), g = wdG; if (!cv || !g) { wdRaf = 0; return; }
  let dt = Math.min(.05, (now - wdLast) / 1000); wdLast = now;
  if (document.hidden || g.paused || $('#modal')?.open) dt = 0;
  wdDt = dt; const ev = dt ? Dash.step(g, dt) : [];
  for (const e of ev) {
    if (e.e === 'gate') { wdPop($('#wdScore')); if (typeof wowSfx === 'function') wowSfx('pass'); wdFx.push({ k: 'ring', x: e.x + 30, y: e.y, t: 0, life: .35, r0: 14, r1: 54, col: '#ffffff', w: 4 }); }
    else if (e.e === 'star' || e.e === 'prism') {
      const big = e.e === 'prism'; wdPop($('#wdStars')); if (typeof wowSfx === 'function') wowSfx(big ? 'prism' : 'star');
      wdFx.push({ k: 'gone', x: e.x, y: e.y, t: 0, life: .28, cell: big ? 1 : 0, s: big ? 96 : 62 },
        { k: 'ring', x: e.x, y: e.y, t: 0, life: .4, r0: 10, r1: big ? 120 : 70, col: big ? '#ffd0ff' : '#fff3a8', w: big ? 8 : 6 },
        { k: 'flashdot', x: e.x, y: e.y, t: 0, life: .18, r: big ? 90 : 55 },
        { k: 'word', x: e.x, y: e.y - 36, t: 0, life: .85, text: big ? '+5' : '+1', col: big ? '#ffe6ff' : '#fff3b0', size: big ? 54 : 40 });
      wdBurst(e.x, e.y, big ? 18 : 10, big ? { cols: ['#ff8ad8', '#8fd8ff', '#fff07a', '#b7ff9a', '#c9a7ff'], size: 10, sp: 330 } : { cell: 0, size: 18, sp: 240, g: 300 });
    }
    else if (e.e === 'faster') { wdFx.push({ k: 'word', x: (g.w || 600) / 2, y: 230, t: 0, life: 1.3, text: 'Faster!', col: '#fff3b0', size: 64, fixed: 1 }); if (typeof wowSfx === 'function') wowSfx('levelup'); }
    else if (e.e === 'crash') wdCrash(g, e);
    else if (e.e === 'hurt' || e.e === 'oops') { if (typeof wowSfx === 'function') wowSfx('hurt'); wdShake = .25; wdFx.push({ k: 'ring', x: e.x, y: e.y, t: 0, life: .4, r0: 16, r1: 120, col: e.e === 'oops' ? '#bfe8ff' : '#ffb3c7', w: 8 }, { k: 'word', x: e.x + 40, y: e.y - 60, t: 0, life: .9, text: e.e === 'oops' ? 'Oops!' : '−1 ❤', col: e.e === 'oops' ? '#ffffff' : '#ffd0da', size: 50 }); wdBurst(e.x, e.y, 12, { cols: ['#fff', '#ffd0e0', '#bfe8ff'], size: 8, sp: 280, life: .6 }); wdPop($('#wdHearts')); }
    else if (e.e === 'landed') { wdFx.push({ k: 'word', x: (g.w || 600) / 2, y: 260, t: 0, life: 1.4, text: 'Well flown!', col: '#fff3b0', size: 64, fixed: 1 }); if (typeof wowSfx === 'function') wowSfx('win'); }
  }
  if (ev.length) { wdHud(g); wdHearts(); } else if (g.kid && (now | 0) % 20 === 0) wdHearts();
  wdDraw(cv, g, now, dt);
  if (g.over && !g.ended) { g.ended = true; setTimeout(() => dashEnd(g), g.kid ? 900 : 1300); }
  wdRaf = requestAnimationFrame(wdFrame);
}
function wdCrash(g, e) {
  if (typeof wowSfx === 'function') wowSfx('pop');
  wdShake = .5; wdFlash = .55; g.popAt = g.t;
  wdFx.push({ k: 'ring', x: e.x, y: e.y, t: 0, life: .55, r0: 20, r1: 220, col: '#ffffff', w: 14 }, { k: 'ring', x: e.x, y: e.y, t: -.08, life: .6, r0: 10, r1: 150, col: '#ffd6f0', w: 8 },
    { k: 'flashdot', x: e.x, y: e.y, t: 0, life: .3, r: 170 }, { k: 'word', x: e.x + 40, y: e.y - 70, t: 0, life: 1.1, text: 'POP!', col: '#ffffff', size: 76 });
  wdBurst(e.x, e.y, 10, { cell: 3, size: 46, sp: 300, life: 1.2, g: 160, up: 120 });
  wdBurst(e.x, e.y, 10, { cell: 2, size: 34, sp: 420, life: .9, g: 700 });
  wdBurst(e.x, e.y, 16, { cell: 0, size: 22, sp: 380, life: .9, g: 500 });
  wdBurst(e.x, e.y, 20, { cols: ['#fff', '#ffe27a', '#ffb3d9', '#bfe8ff'], size: 9, sp: 460, life: .7 });
}
function wdReady(id) { const i = artBitmap(id); return i?.complete && i.naturalWidth ? i : null; }
// a layer that repeats sideways: drawn at scale s (field px per image px) with its bottom at `bottom`, scrolled by `off`
function wdLayer(c, img, W, s, bottom, off) {
  if (!img) return; const w = img.naturalWidth * s, h = img.naturalHeight * s, x0 = -((off % w) + w) % w;
  for (let x = x0; x < W; x += w - 1) c.drawImage(img, x, bottom - h, w, h);
}
function wdDraw(cv, g, now, dt) {
  const box = cv.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1), H = Dash.H, W = g.w = Math.max(560, H * box.width / Math.max(1, box.height));
  const pw = Math.round(box.width * dpr), ph = Math.round(box.height * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const c = cv.getContext('2d'), k = Math.max(pw / W, ph / H), oy = (ph - H * k) / 2, T = now / 1000;
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  wdShake = Math.max(0, wdShake - dt); const sx = wdShake ? Math.sin(now / 22) * 14 * wdShake : 0, sy = wdShake ? Math.cos(now / 31) * 10 * wdShake : 0;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#f6d9c0'; c.fillRect(0, 0, pw, ph);
  c.setTransform(k, 0, 0, k, sx * k, oy + sy * k);
  const D = g.dist + (g.started ? 0 : T * 40);   // the scenery drifts a little before the first tap
  // parallax: sky, far mountains, hills (slower the farther), then pillars, the meadow, the hero, and blurred things in front
  const sky = wdReady('dash-sky'); if (sky) wdLayer(c, sky, W, H / sky.naturalHeight, H, D * .04);
  wdMotesDraw(c, W, H, D, T, .1);
  wdLayer(c, wdReady('dash-far'), W, .86, H - 120, D * .13);
  wdLayer(c, wdReady('dash-mid'), W, .8, H - 34, D * .32);
  wdMotesDraw(c, W, H, D, T, .5);
  for (const t of g.things) if (t.k === 'gate') wdGate(c, t, T);
  for (const t of g.things) if (t.k !== 'gate' && !t.gone) wdThing(c, t, T);
  wdLayer(c, wdReady('dash-near'), W, .62, H + 4, D);
  wdHero(c, g, T);
  wdFxDraw(c, dt, W);
  wdFrontDraw(c, g, W, H, dt);
  if (wdFlash > 0) { wdFlash = Math.max(0, wdFlash - dt); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = wdFlash; c.fillStyle = '#fff'; c.fillRect(0, 0, pw, ph); c.globalAlpha = 1; }
}
function wdMotesDraw(c, W, H, D, T, depth) {
  if (!wdMotes) wdMotes = Array.from({ length: 22 }, (_, i) => ({ x: Math.random() * 1600, y: 60 + Math.random() * 640, r: 2 + Math.random() * 3.5, ph: Math.random() * 6, d: i % 2 ? .5 : .1 }));
  c.save(); c.fillStyle = '#fffbe6';
  for (const m of wdMotes) { if (m.d !== depth) continue; const x = ((m.x - D * depth * 1.2) % 1600 + 1600) % 1600 - 60; if (x > W + 20) continue;
    c.globalAlpha = (.35 + Math.sin(T * 2 + m.ph) * .25) * (depth > .3 ? 1 : .7); c.beginPath(); c.arc(x, m.y + Math.sin(T + m.ph) * 8, m.r * (depth > .3 ? 1.3 : .8), 0, 7); c.fill(); }
  c.restore();
}
function wdGate(c, t, T) {
  for (const [kind, col] of [['up', t.cu], ['down', t.cd]]) {
    const img = wdReady('dash-' + kind + '-' + col); const { w } = Dash.shape(kind, col), ph = Dash.ph;
    const top = kind === 'up' ? t.mid + t.gap / 2 : t.mid - t.gap / 2 - ph, tipY = kind === 'up' ? top + 40 : top + ph - 40;
    // a soft glow of the crystal colour around the tip, breathing slowly
    const hue = { amethyst: '200,160,255', aqua: '130,235,240', rose: '255,170,210' }[col], gr = c.createRadialGradient(t.x, tipY, 4, t.x, tipY, 95);
    gr.addColorStop(0, `rgba(${hue},${.34 + Math.sin(T * 2.4 + t.n) * .1})`); gr.addColorStop(1, `rgba(${hue},0)`); c.fillStyle = gr; c.fillRect(t.x - 100, tipY - 100, 200, 200);
    if (img) c.drawImage(img, t.x - w / 2, top, w, ph); else { c.fillStyle = '#b9a6d8'; c.fillRect(t.x - 40, top, 80, ph); }
  }
}
function wdThing(c, t, T) {
  const it = wdReady('dash-items'); if (!it) return; const cw = it.naturalWidth / 4, bob = Math.sin(T * 3.2 + t.x / 70) * 6;
  if (t.k === 'prism') { const s = 92 * (1 + Math.sin(T * 5) * .06); c.save(); c.translate(t.x, t.y + bob); c.rotate(Math.sin(T * 1.7) * .18); c.drawImage(it, cw, 0, cw, it.naturalHeight, -s / 2, -s / 2, s, s); c.restore(); }
  else { const s = 58 * (1 + Math.sin(T * 6 + t.x) * .05); c.drawImage(it, 0, 0, cw, it.naturalHeight, t.x - s / 2, t.y + bob - s / 2, s, s); }
}
function wdFxDraw(c, dt, W) {
  const it = wdReady('dash-items'), cw = it ? it.naturalWidth / 4 : 0;
  wdFx = wdFx.filter(f => (f.t += dt || 0) < f.life);
  for (const f of wdFx) { if (f.t < 0) continue; const q = f.t / f.life; c.save();
    if (f.k === 'p') { f.vy += (f.g || 0) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot = (f.rot || 0) + (f.vr || 0) * dt; c.globalAlpha = 1 - q * q;
      if (f.cell != null && it) { c.translate(f.x, f.y); c.rotate(f.rot); const s = f.size * (1 - q * .4); c.drawImage(it, f.cell * cw, 0, cw, it.naturalHeight, -s / 2, -s / 2, s, s); }
      else { c.fillStyle = f.col; c.beginPath(); c.arc(f.x, f.y, f.size * (1 - q * .6), 0, 7); c.fill(); } }
    if (f.k === 'ring') { c.globalAlpha = (1 - q) * .95; c.strokeStyle = f.col; c.lineWidth = f.w * (1 - q) + 1; c.beginPath(); c.arc(f.x, f.y, f.r0 + (f.r1 - f.r0) * (1 - (1 - q) ** 3), 0, 7); c.stroke(); }
    if (f.k === 'flashdot') { const gr = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r); gr.addColorStop(0, `rgba(255,255,255,${.9 * (1 - q)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2); }
    if (f.k === 'gone' && it) { const s = f.s * (1 + q * .9); c.globalAlpha = 1 - q; c.drawImage(it, f.cell * cw, 0, cw, it.naturalHeight, f.x - s / 2, f.y - s / 2, s, s); }
    if (f.k === 'word') { const p = Math.min(1, f.t / .22), back = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, a = q > .7 ? 1 - (q - .7) / .3 : 1;
      c.globalAlpha = a; c.translate(f.x, f.y - (f.fixed ? 0 : f.t * 46)); c.scale(back, back); c.font = `900 ${f.size}px "Arial Rounded MT Bold",Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round'; c.lineWidth = f.size / 6; c.strokeStyle = '#6a3a8a'; c.strokeText(f.text, 0, 0); c.fillStyle = f.col; c.fillText(f.text, 0, 0); }
    c.restore(); }
}
// out-of-focus objects close to the eye: a blossom tree, a mossy boulder, ferns (from below) and vines (from above), passing fast
function wdFrontDraw(c, g, W, H, dt) {
  const fr = wdReady('dash-front'); if (!fr) return; const cw = fr.naturalWidth / 2, ch = fr.naturalHeight / 2, sp = (g.started && !g.over ? g.v : 35) * 1.7 * dt;
  if (!wdFront.length || wdFront[wdFront.length - 1].x < W - 700 - Math.random() * 900) {
    const n = Math.floor(Math.random() * 4), h = [1050, 560, 620, 520][n] * (.9 + Math.random() * .25);
    wdFront.push({ n, x: W + 60 + Math.random() * 300, h, w: h * cw / ch });
  }
  for (const f of wdFront) { f.x -= sp; const y = f.n === 3 ? -f.h * .22 : H - f.h * (f.n === 0 ? .78 : .62);
    c.globalAlpha = f.x < Dash.heroX + 90 && f.x + f.w > Dash.heroX - 90 ? .55 : .9; c.drawImage(fr, (f.n % 2) * cw, (f.n >> 1) * ch, cw, ch, f.x, y, f.w, f.h); }
  c.globalAlpha = 1; wdFront = wdFront.filter(f => f.x > -f.w - 40);
}
function wdHero(c, g, T) {
  const x = Dash.heroX, y = g.y, since = g.t - g.beatAt, p = Math.min(1, since / .32), popped = g.over && g.popAt != null;
  if (popped) { g.popT = (g.popT || 0) + (wdDt || 0); if (g.popT > .22) return; }
  if (g.hurt > 0 && Math.floor(g.hurt * 12) % 2) return;   // blinks while safe after a bump
  // sparkle trail behind her while she flies
  if (g.started && !g.over && Math.random() < .5) wdFx.push({ k: 'p', x: x - 30, y: y + 10 + (Math.random() - .5) * 40, vx: -120 - Math.random() * 60, vy: (Math.random() - .5) * 30, t: 0, life: .6, size: 2.5 + Math.random() * 3, col: Math.random() < .5 ? '#fff6c8' : '#ffd6f0', g: 0 });
  const tilt = g.started ? Math.max(-.42, Math.min(.6, g.vy / 1000)) * .75 : Math.sin(T * 2) * .05;
  const ease = q => q * q * (3 - 2 * q);
  let a = g.started ? (p < 1 ? (p < .35 ? .45 - .95 * ease(p / .35) : -.5 + .62 * ease((p - .35) / .65)) : .12 + Math.sin(T * 7) * .16) : Math.sin(T * 6) * .22;   // wing angle, + = tips up
  const squash = p < 1 ? 1 - Math.sin(Math.PI * p) * .06 : 1 + Math.sin(T * 4) * .012;
  const pop = popped ? 1 + g.popT / .22 * .5 : 1;
  c.save(); c.translate(x, y + (g.started ? 0 : 0)); c.rotate(tilt + .1); c.scale(pop / Math.sqrt(squash), pop * squash); if (popped) c.globalAlpha = 1 - g.popT / .22;
  const painted = typeof heroPainted === 'function' && heroPainted() ? wdReady(heroArt('look')) : null;
  const wid = typeof fashionWing === 'function' ? fashionWing()?.id : '', wing = wid ? wdReady(wid) : null;
  const h = 190, u = h / 740, w = 500 * u, x0 = -w / 2, y0 = -h * .55 - 40 * u;
  if (wing) {
    const fw = wing.naturalWidth, fh = wing.naturalHeight, kk = Math.min(720 / fw, 600 / fh), ww = fw * kk * u * 1.12, wh = fh * kk * u * 1.12;
    const wx = x0 + (-135 + (720 - fw * kk) / 2) * u, wy = y0 + Math.max(-98, -115 + (600 - fh * kk) / 2) * u, rf = (typeof WING_FLAP !== 'undefined' && WING_FLAP[wid]) || .58;
    const rx = wx + ww / 2, ry = wy + wh * rf;
    for (const side of [-1, 1]) {   // each half swings about the root at her back
      c.save(); c.translate(rx, ry); c.rotate(side < 0 ? a : -a); c.scale(1, 1 - Math.abs(a) * .12);
      c.beginPath(); c.rect(side < 0 ? -ww / 2 - 2 : -1, -wh, ww / 2 + 3, wh * 2); c.clip();
      c.drawImage(wing, -ww / 2, -wh * rf, ww, wh); c.restore();
    }
  }
  if (painted) { const phh = 190, pww = phh * painted.naturalWidth / painted.naturalHeight; c.drawImage(painted, -pww / 2, -phh * .55, pww, phh); }
  else { const look = typeof registeredCombatBitmap === 'function' ? registeredCombatBitmap(true) : null;
    if (look && (look.naturalWidth || look.width)) { const iw = (look.naturalWidth || look.width) / 2, ih = (look.naturalHeight || look.height) / 2; c.drawImage(look, x0 - (iw - 500) / 2 * u, y0 - (ih - 800) * u, iw * u, ih * u); }
    else { c.fillStyle = '#c9a7ff'; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); } }
  c.restore();
}
function dashEnd(g) {
  if (wdG !== g) return;
  if (wdMode === 'duo' && typeof famDuo !== 'undefined' && famDuo) { const score = Dash.points(g); famDuo.scores[wdTurn] = score; dashStop();
    if (wdTurn === 0) { const nx = familyEsc(famDuo.names[1]);
      popup(`<div class="fam-pop fam-pass"><h2>Pass the iPad to ${nx}!</h2><p class="fam-sub">${familyEsc(famDuo.names[0])} flew <b>${fmt(score)}</b> points. Now it is ${nx}'s turn.</p><div class="fam-acts"><button class="fam-go" onclick="$('#modal').close();wdTurn=1;dashStart('duo')">${denPlain}${nx}, fly!</button></div></div>`);
      $('#modal')?.classList?.add('bw-pop', 'fam-mpop'); return; }
    familyEnd(famDuo.scores, `${g.gates} rocks · ${g.stars} stars`); return; }
  if (g.kid) { dashStop(); familyKidEnd('dash', Dash.points(g), `${g.gates} rocks · ${g.stars} stars`, "dashStart('kid')"); return; }
  const st = dashState(), pts = Dash.points(g), best = pts > st.best, paid = typeof runTake === 'function' ? runTake('dash') : true;
  st.runs++; if (best) st.best = pts; st.bg = Math.max(st.bg, g.gates); st.bs = Math.max(st.bs, g.stars);
  if (typeof trailTick === 'function') trailTick('dash');
  if (pts > 0 && typeof arcadeScore === 'function') arcadeScore('dash', pts);
  dashStop(); bagArtVars?.();
  const prize = Dash.reward(pts), tiles = [], tile = (icon, v, name, hue, i) => `<span class="wr-prize" style="--rarity:${hue};--d:${1.2 + i * .15}s">${icon}<b>${v}</b><small>${name}</small></span>`;
  if (paid) { for (const id of prize.items) WonderGear.bagAdd(S, id, 1); const got = gain(prize.gold, 0, prize.xp);
    tiles.push(tile(uiIcon('gold'), '+' + fmt(got.gold), 'Gold', '#ffcf5a', 0), tile(uiIcon('exp'), '+' + xpFmt(got.xp), 'XP', '#8fd0ff', 1)); prize.items.forEach((id, i) => tiles.push(tile(bagIcon(id), '×1', WonderGear.bagItemById[id].name, bagHue(WonderGear.bagItemById[id].rarity), i + 2))); }
  else save();
  resultShow({ win: true, title: best ? 'New Best!' : 'Great flight!', kicker: `${g.gates} rocks · ${g.stars} stars`, stars: Dash.starsOf(pts), score: pts,
    body: paid ? `<div class="wr-prizes">${tiles.join('')}</div>` : (typeof PRACTICE_NOTE === 'string' ? PRACTICE_NOTE : ''),
    buttons: [['Fly again', 'gold', `dashStart('${wdMode}')`], ['Lobby', 'violet', "go('dash')"]] });
}
