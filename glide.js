// Skyward Glide (2026-12-17, user: "a flight on wings, for all ages, one touch"): the hero flies through the sky on her
// own Fashion wings. Every tap is a wing beat; between beats she sinks. Crystal spires rise from the clouds below and
// storm clouds hang above with a gap between them; thunderclouds drift in the open. Stars and golden rings add points,
// a feather is a one-hit shield, a heart gives a heart back. Three hearts; the sky slowly speeds up. Rules in `Glide`
// (pure, tested in scripts/test.mjs); screen below the GLIDE_UI marker. Placeholders.
const Glide = {
  W: 600, H: 900, heroX: 170, r: 30,                 // logical field, hero position and hit radius
  gravity: 1450, flap: -470, maxFall: 720,
  speed0: 230, speedUp: 3.2, speedMax: 430,          // px / s, rises a little every second
  gap0: 330, gapMin: 230, every: 1.75,               // gate gap shrinks with the run; a gate every n seconds
  hearts: 3, blink: 1.3,
  // Kid mode (family.js): a slower sky, wider gaps, a bump costs no heart, the flight ends by itself after `kidSecs`.
  kidSpeed0: 170, kidSpeedMax: 270, kidGap: 90, kidSecs: 60,
  stars: [800, 2000, 4000],
  reward(score) { return { gold: Math.min(1500, Math.round(100 + score / 3)), xp: Math.min(150, Math.round(15 + score / 40)), items: score >= 4000 ? ['chest2'] : score >= 1500 ? ['chest1'] : [] }; },
  starsOf(score) { return this.stars.filter(s => score >= s).length; },
  create(seed = 1, kid = false) { return { kid: !!kid, t: 0, y: 420, vy: 0, dist: 0, score: 0, hearts: this.hearts, shield: 0, hurt: 0, started: false, over: false, seed, nextGate: 1.2, things: [], got: { star: 0, ring: 0, feather: 0, heart: 0 }, gates: 0, beats: 0 }; },
  rand(g) { g.seed = (Math.imul(g.seed ^ (g.seed >>> 15), 2246822519) + 0x9e3779b9) >>> 0; return (g.seed >>> 8) / 16777216; },
  speed(g) { return g.kid ? Math.min(this.kidSpeedMax, this.kidSpeed0 + this.speedUp * .5 * g.t) : Math.min(this.speedMax, this.speed0 + this.speedUp * g.t); },
  gap(g) { return Math.max(this.gapMin, this.gap0 - g.gates * 3) + (g.kid ? this.kidGap : 0); },
  beat(g) { if (g.over) return; g.started = true; g.vy = this.flap; g.beats++; },
  // Lays out a gate (spire below, storm clouds above) and the things around it.
  spawn(g) {
    const gap = this.gap(g), mid = 250 + this.rand(g) * 400, x = Math.max(this.W, g.w || 0) + 80;
    g.things.push({ k: 'gate', x, mid, gap, w: 92, passed: false });
    g.things.push({ k: this.rand(g) < .55 ? 'ring' : 'star', x: x + 4, y: mid });
    const r = this.rand(g);
    if (r < .38) for (let i = 0; i < 3; i++) g.things.push({ k: 'star', x: x + 150 + i * 46, y: mid + Math.sin(i) * 40 });
    else if (r < .62 && g.gates > 2) g.things.push({ k: 'storm', x: x + 210, y0: 180 + this.rand(g) * 520, y: 0, ph: this.rand(g) * 6, amp: 60 + this.rand(g) * 80 });
    else if (r < .72) g.things.push({ k: 'feather', x: x + 220, y: 200 + this.rand(g) * 500 });
    else if (r < .78 && g.hearts < this.hearts) g.things.push({ k: 'heart', x: x + 220, y: 200 + this.rand(g) * 500 });
    g.gates++;
  },
  hitBox(g, t) {   // true if the hero's circle touches thing t
    const hx = this.heroX, hy = g.y, R = this.r;
    if (t.k === 'gate') { if (hx + R < t.x - t.w / 2 || hx - R > t.x + t.w / 2) return false; return hy - R * .8 < t.mid - t.gap / 2 || hy + R * .8 > t.mid + t.gap / 2; }
    const rad = t.k === 'storm' ? 52 : t.k === 'ring' ? 40 : 30;
    return Math.hypot(hx - t.x, hy - t.y) < R + rad * (t.k === 'storm' ? .75 : 1);
  },
  hurtBy(g) { if (g.hurt > 0) return ''; if (g.kid) { g.hurt = .8; return 'oops'; } if (g.shield) { g.shield = 0; g.hurt = .6; return 'block'; } g.hearts--; g.hurt = this.blink; if (g.hearts <= 0) g.over = true; return 'hit'; },
  // One step of dt seconds. Returns a list of events [{e:'star'|'ring'|'feather'|'heart'|'hit'|'block'|'gate', x, y}].
  step(g, dt) {
    const ev = []; if (g.over) return ev;
    if (!g.started) { g.t += 0; g.y = 420 + Math.sin(g.dist++ / 20) * 6; return ev; }
    g.t += dt; g.hurt = Math.max(0, g.hurt - dt);
    if (g.kid && g.t >= this.kidSecs) { g.over = true; ev.push({ e: 'landed', x: this.heroX, y: g.y }); return ev; }
    g.vy = Math.min(this.maxFall, g.vy + this.gravity * dt); g.y += g.vy * dt;
    if (g.y < 40) { g.y = 40; g.vy = Math.max(0, g.vy); }
    if (g.y > this.H - 50) { g.y = this.H - 50; g.vy = this.flap * .9; const r = this.hurtBy(g); if (r) ev.push({ e: r, x: this.heroX, y: g.y }); }
    const v = this.speed(g) * dt; g.dist += v; g.score += v / 10;
    g.nextGate -= dt; if (g.nextGate <= 0) { this.spawn(g); g.nextGate = this.every * (this.speed0 + 60) / (this.speed(g) + 60) * 1.4; }
    for (const t of g.things) {
      t.x -= v;
      if (t.k === 'storm') { t.ph += dt * 1.4; t.y = t.y0 + Math.sin(t.ph) * t.amp; }
      if (t.gone) continue;
      if (t.k === 'gate' && !t.passed && t.x + t.w / 2 < this.heroX - this.r) { t.passed = true; g.score += 15; ev.push({ e: 'gate', x: this.heroX, y: g.y }); }
      if (!this.hitBox(g, t)) continue;
      if (t.k === 'gate' || t.k === 'storm') { const r = this.hurtBy(g); if (r) { ev.push({ e: r, x: this.heroX, y: g.y }); if (t.k === 'storm') t.gone = true; } continue; }
      t.gone = true; g.got[t.k]++;
      if (t.k === 'star') g.score += 20; if (t.k === 'ring') g.score += 50;
      if (t.k === 'feather') g.shield = 1; if (t.k === 'heart') g.hearts = Math.min(this.hearts, g.hearts + 1);
      ev.push({ e: t.k, x: t.x, y: t.y });
    }
    g.things = g.things.filter(t => t.x > -160);
    return ev;
  },
  valid(v) { return v === undefined || !!v && typeof v === 'object' && Number.isFinite(v.best) && v.best >= 0 && v.best <= 1e7 && Number.isSafeInteger(v.runs) && v.runs >= 0; }
};
if (typeof module !== 'undefined') module.exports = { Glide };

// GLIDE_UI
let glG = null, glRaf = 0, glFx = [], glLast = 0, glBgX = 0, glMode = 'solo', glTurn = 0;   // glMode solo / kid / duo
function glideState() { if (!S.glide) S.glide = { best: 0, runs: 0 }; return S.glide; }
function showGlide() {
  const st = glideState(), left = typeof runsLeft === 'function' ? runsLeft('glide') : 2, kid = typeof Family !== 'undefined' && Family.kid('glide');
  $('#main').innerHTML = `<section class="gl-room gl-lobby" style="--gl-bg:url('${artPath('glide-bg')}')">
    <button class="gl-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <div class="gl-card"><img class="gl-cover" src="${artPath(gameArt('glide-cover'))}" alt="">
      <h1>Skyward Glide</h1><p class="gl-line">Tap anywhere to beat your wings. Fly between the crystal spires and the storm clouds.</p>
      <div class="gl-tips"><span>${glIcon(3)}Stars</span><span>${glIcon(6)}Rings</span><span>${glIcon(4)}Shield</span><span>${glIcon(5)}Heart</span></div>
      <p class="gl-stats"><span>Best <b>${fmt(Math.round(st.best))}</b></span><span>Rewarded runs <b>${left}/2</b></span></p>
      <button class="gl-gold" onclick="glideStart('${kid ? 'kid' : 'solo'}')">${denPlain}${kid ? wico('bear') + ' Fly!' : left ? 'Fly!' : 'Practice flight'}</button></div>
    ${typeof familyBar === 'function' ? familyBar('glide') : ''}
  </section>`;
}
function glIcon(n) { return `<i class="gl-ic" style="--gx:${n % 4};--gy:${n >> 2};--gl-sp:url('${artPath('glide-sprites')}')"></i>`; }
function glideDuo() { famEnsure('glide'); glTurn = 0; glideStart('duo'); }
function glideStart(mode = 'solo') {
  if (typeof resultClose === 'function') resultClose();
  glMode = mode === 'duo' && !famDuo ? 'solo' : mode;
  glG = Glide.create((Date.now() ^ 0x5f3759df) >>> 0, glMode === 'kid' || (glMode === 'duo' && famDuo.kids[glTurn])); glFx = []; glLast = performance.now();
  screenChangedAt = Date.now();
  $('#main').innerHTML = `<section class="gl-room gl-play">
    <div class="gl-top"><button class="gl-back" data-back onclick="glideQuit()" aria-label="Back">‹</button><span class="gl-hearts" id="glHearts"></span><span class="gl-score" id="glScore">0</span></div>
    ${glMode === 'duo' ? `<div class="gl-duo" id="glDuo">${familyScoreBar(glTurn, famDuo.scores)}</div>` : ''}
    <div class="gl-field"><canvas id="glCanvas"></canvas><p class="gl-start" id="glStart">${glMode === 'duo' ? familyEsc(famDuo.names[glTurn]) + ', tap to fly!' : 'Tap to fly!'}</p></div>
  </section>`;
  ['glide-bg', 'glide-sprites'].forEach(artBitmap); if (typeof heroPainted === 'function' && heroPainted()) artBitmap(heroArt('look')); else if (typeof registeredCombatBitmap === 'function') registeredCombatBitmap(true);
  const wid = typeof fashionWing === 'function' ? fashionWing()?.id : ''; if (wid) artBitmap(wid);
  const cv = $('#glCanvas');
  cv.addEventListener('pointerdown', e => { e.preventDefault(); glTap(); });
  document.addEventListener('keydown', glKey);
  glHud(); cancelAnimationFrame(glRaf); glRaf = requestAnimationFrame(glFrame);
}
function glKey(e) { if (!glG) { document.removeEventListener('keydown', glKey); return; } if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); glTap(); } }
function glTap() { if (!glG || glG.over) return; Glide.beat(glG); const s = $('#glStart'); if (s) s.hidden = true; glFx.push({ k: 'puff', x: Glide.heroX - 30, y: glG.y + 20, t: 0 }); }
function glHud() { if (!glG) return; const h = $('#glHearts'); if (h && glG.kid) { h.innerHTML = `<b class="gl-kid">${wico('bear')} ${Math.max(0, Math.ceil(Glide.kidSecs - glG.t))}s</b>`; return; } if (h) h.innerHTML = Array.from({ length: Glide.hearts }, (_, i) => `<i class="${i < glG.hearts ? 'on' : ''}">♥</i>`).join('') + (glG.shield ? glIcon(4) : ''); const s = $('#glScore'); if (s) s.textContent = fmt(Math.round(glG.score)); }
function glideQuit() {
  if (glG && glG.started && !glG.over) { const g = glG; g.paused = true;
    popup(`<div class="ps-pop"><h2>Leave the flight?</h2><p class="ps-pnote">This flight ends without a reward.</p><div class="ps-acts"><button class="ps-lilac" onclick="$('#modal').close();glG&&(glG.paused=false)">${denPlain}Keep flying</button><button class="ps-gold" onclick="$('#modal').close();glideStop();go('glide')">${denPlain}Leave</button></div></div>`); $('#modal')?.classList?.add('bw-pop', 'ps-mpop'); return; }
  glideStop(); go('glide');
}
function glideStop() { cancelAnimationFrame(glRaf); glRaf = 0; glG = null; document.removeEventListener('keydown', glKey); }
function glFrame(now) {
  const cv = $('#glCanvas'), g = glG; if (!cv || !g) { glRaf = 0; return; }
  let dt = Math.min(.05, (now - glLast) / 1000); glLast = now;
  if (document.hidden || g.paused || $('#modal')?.open) dt = 0;
  const ev = dt ? Glide.step(g, dt) : [];
  for (const e of ev) {
    if (e.e === 'hit') { glFx.push({ k: 'hit', x: e.x, y: e.y, t: 0 }, { k: 'word', x: e.x + 40, y: e.y - 50, t: 0, text: '−1 ♥', c: '#ff6b7d' }); g.shake = .3; }
    else if (e.e === 'block') glFx.push({ k: 'ring', x: e.x, y: e.y, t: 0, c: '#bfe8ff' }, { k: 'word', x: e.x + 40, y: e.y - 50, t: 0, text: 'Blocked!', c: '#8fd0ff' });
    else if (e.e === 'gate') {}
    else if (e.e === 'oops') glFx.push({ k: 'ring', x: e.x, y: e.y, t: 0, c: '#ffd0e0' }, { k: 'word', x: e.x + 40, y: e.y - 50, t: 0, text: 'Oops!', c: '#ffd0e0' });
    else if (e.e === 'landed') glFx.push({ k: 'word', x: e.x + 60, y: e.y - 50, t: 0, text: 'Landed!', c: '#fff3b0' });
    else glFx.push({ k: 'spark', x: e.x, y: e.y, t: 0, c: e.e === 'heart' ? '#ff8aa0' : e.e === 'feather' ? '#cfe9ff' : '#ffe27a' }, { k: 'word', x: e.x, y: e.y - 40, t: 0, text: { star: '+20', ring: '+50', feather: 'Shield!', heart: '+1 ♥' }[e.e], c: '#fff3b0' });
  }
  if (ev.length) glHud(); else if ((now | 0) % 6 === 0) { const s = $('#glScore'); if (s) s.textContent = fmt(Math.round(g.score)); if (g.kid) glHud(); const dv = $('#glDuo .fam-p.turn .fam-v'); if (dv) dv.textContent = fmt(Math.round(g.score)); }
  glDraw(cv, g, now, dt);
  if (g.over && !g.ended) { g.ended = true; setTimeout(() => glideEnd(g), 900); }
  glRaf = requestAnimationFrame(glFrame);
}
function glDraw(cv, g, now, dt) {
  const box = cv.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1), H = Glide.H, W = g.w = Math.max(Glide.W, H * box.width / Math.max(1, box.height));
  const pw = Math.round(box.width * dpr), ph = Math.round(box.height * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const c = cv.getContext('2d'), k = Math.max(pw / W, ph / H), ox = 0, oy = (ph - H * k) / 2;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#bfe2ff'; c.fillRect(0, 0, pw, ph);
  const shake = (g.shake = Math.max(0, (g.shake || 0) - dt)) > 0 ? Math.sin(now / 25) * 6 * g.shake / .3 : 0;
  c.setTransform(k, 0, 0, k, ox + shake * k, oy);
  // sky: the painting repeats sideways, every second copy mirrored so the seams meet
  const bg = glReady('glide-bg'), sp = glReady('glide-sprites'), T = now / 1000;
  if (bg) { const bh = H, bw = bh * bg.naturalWidth / bg.naturalHeight; glBgX = (glBgX + (g.started ? Glide.speed(g) * dt * .25 : 12 * dt)) % (bw * 2);
    for (let i = -1; i < Math.ceil(W / bw) + 2; i++) { const x = i * bw - glBgX; c.save(); if (i % 2) { c.translate(x + bw, 0); c.scale(-1, 1); c.drawImage(bg, 0, 0, bw, bh); } else c.drawImage(bg, x, 0, bw, bh); c.restore(); } }
  const cell = (n, x, y, w, h, a = 1) => { if (!sp) return; const cw = sp.naturalWidth / 4, ch = sp.naturalHeight / 2; c.globalAlpha = a; c.drawImage(sp, (n % 4) * cw, (n >> 2) * ch, cw, ch, x - w / 2, y - h / 2, w, h); c.globalAlpha = 1; };
  // gates: a crystal spire below, storm clouds above
  for (const t of g.things) {
    if (t.k === 'gate') {
      const top = t.mid - t.gap / 2, bot = t.mid + t.gap / 2;
      c.save(); c.globalAlpha = .9; c.fillStyle = 'rgba(126,104,170,.25)'; c.fillRect(t.x - t.w / 2 + 14, 0, t.w - 28, top - 30); c.restore();
      for (let y = top - 52; y > -80; y -= 70) cell(y === top - 52 ? 1 : 0, t.x + Math.sin(y + t.mid) * 6, y, 150, 108);
      const sh = H - bot + 40; cell(2, t.x, bot + sh / 2, t.w * 2.7, sh);
    } else if (!t.gone) {
      const bob = Math.sin(T * 3 + t.x / 60) * 5;
      if (t.k === 'storm') { cell(1, t.x, t.y, 150, 110); if ((T * 3 + t.ph) % 2 < .12) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; c.fillStyle = '#fff8c0'; c.beginPath(); c.arc(t.x, t.y, 70, 0, 7); c.fill(); c.restore(); } }
      if (t.k === 'star') cell(3, t.x, t.y + bob, 54, 54);
      if (t.k === 'ring') { const s = 1 + Math.sin(T * 5) * .05; cell(6, t.x, t.y, 96 * s, 96 * s); }
      if (t.k === 'feather') cell(4, t.x, t.y + bob, 68, 68);
      if (t.k === 'heart') cell(5, t.x, t.y + bob, 58, 58);
    }
  }
  glHero(c, g, T);
  // effects
  glFx = glFx.filter(f => (f.t += dt || .016) < (f.k === 'word' ? .9 : .5));
  for (const f of glFx) { const q = f.t / .5; c.save();
    if (f.k === 'puff') { c.globalAlpha = .6 * (1 - q); cell(7, f.x - q * 40, f.y + q * 10, 60 + q * 40, 40 + q * 26); }
    if (f.k === 'spark') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - q; c.fillStyle = f.c; for (let j = 0; j < 8; j++) { const a = j * .785, d = 10 + q * 50; c.beginPath(); c.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 6 * (1 - q), 0, 7); c.fill(); } }
    if (f.k === 'ring' || f.k === 'hit') { c.globalAlpha = 1 - q; c.strokeStyle = f.k === 'hit' ? '#ff7a8a' : f.c; c.lineWidth = 8 * (1 - q) + 2; c.beginPath(); c.arc(f.x, f.y, 30 + q * 60, 0, 7); c.stroke(); }
    if (f.k === 'word') { const a = f.t > .6 ? 1 - (f.t - .6) / .3 : 1; c.globalAlpha = a; c.font = '900 34px Georgia,serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#5b3a7a'; c.strokeText(f.text, f.x, f.y - f.t * 50); c.fillStyle = f.c; c.fillText(f.text, f.x, f.y - f.t * 50); }
    c.restore(); }
}
function glReady(id) { const i = artBitmap(id); return i?.complete && i.naturalWidth ? i : null; }
function glHero(c, g, T) {
  const x = Glide.heroX, y = g.y, tilt = Math.max(-.35, Math.min(.5, g.vy / 1100));
  const beat = Math.sin(T * (g.vy < -150 ? 26 : 9)), blink = g.hurt > 0 && Math.floor(T * 14) % 2;
  c.save(); c.translate(x, y); c.rotate(tilt * .6 + .12); if (blink) c.globalAlpha = .45;
  if (g.shield) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55 + Math.sin(T * 5) * .15; const gr = c.createRadialGradient(0, 0, 10, 0, 0, 78); gr.addColorStop(0, 'rgba(200,236,255,0)'); gr.addColorStop(.75, 'rgba(160,215,255,.35)'); gr.addColorStop(1, 'rgba(220,245,255,.9)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 78, 0, 7); c.fill(); c.restore(); }
  const painted = typeof heroPainted === 'function' && heroPainted() ? glReady(heroArt('look')) : null;
  const wid = typeof fashionWing === 'function' ? fashionWing()?.id : '', wing = wid ? glReady(wid) : null;
  const h = 190, u = h / 740, w = 500 * u, x0 = -w / 2, y0 = -h * .55 - 40 * u;
  if (wing) { const fw = wing.naturalWidth, fh = wing.naturalHeight, kk = Math.min(720 / fw, 600 / fh), ww = fw * kk * u * 1.1, wh = fh * kk * u * 1.1, wx = x0 + (-135 + (720 - fw * kk) / 2) * u, wy = y0 + Math.max(-98, -115 + (600 - fh * kk) / 2) * u;
    c.save(); c.translate(wx + ww / 2, wy + wh * .56); c.scale(1 + beat * .05, 1 - beat * .12); c.drawImage(wing, -ww / 2, -wh * .56, ww, wh); c.restore(); }
  if (painted) { const ph = 190, pw = ph * painted.naturalWidth / painted.naturalHeight; c.drawImage(painted, -pw / 2, -ph * .55, pw, ph); }
  else { const look = typeof registeredCombatBitmap === 'function' ? registeredCombatBitmap(true) : null;
    if (look && (look.naturalWidth || look.width)) { const iw = (look.naturalWidth || look.width) / 2, ih = (look.naturalHeight || look.height) / 2; c.drawImage(look, x0 - (iw - 500) / 2 * u, y0 - (ih - 800) * u, iw * u, ih * u); }
    else { c.fillStyle = '#c9a7ff'; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); } }
  c.restore();
}
function glideEnd(g) {
  if (glG !== g) return;
  if (glMode === 'duo' && famDuo) { const score = Math.round(g.score); famDuo.scores[glTurn] = score; glideStop();
    if (glTurn === 0) { const nx = familyEsc(famDuo.names[1]);
      popup(`<div class="fam-pop fam-pass"><h2>Pass the iPad to ${nx}!</h2><p class="fam-sub">${familyEsc(famDuo.names[0])} flew <b>${fmt(score)}</b> points.</p><div class="fam-acts"><button class="fam-go" onclick="$('#modal').close();glTurn=1;glideStart('duo')">${denPlain}${nx}, fly!</button></div></div>`);
      $('#modal')?.classList?.add('bw-pop', 'fam-mpop'); return; }
    familyEnd(famDuo.scores, `${g.got.star} stars · ${g.gates} spires`); return; }
  if (g.kid) { glideStop(); familyKidEnd('glide', g.score, `${g.got.star} stars · ${g.got.ring} rings`, "glideStart('kid')"); return; }
  const st = glideState(), score = Math.round(g.score), best = score > st.best, paid = typeof runTake === 'function' ? runTake('glide') : true;
  st.runs++; if (best) st.best = score; if (score > 0 && !g.kid && typeof arcadeScore === 'function') arcadeScore('glide', score);
  if (typeof trailTick === 'function') trailTick('glide');
  glideStop(); bagArtVars?.();
  const prize = Glide.reward(score), tiles = [], tile = (icon, v, name, hue, i) => `<span class="wr-prize" style="--rarity:${hue};--d:${1.2 + i * .15}s">${icon}<b>${v}</b><small>${name}</small></span>`;
  if (paid) { for (const id of prize.items) WonderGear.bagAdd(S, id, 1); const got = gain(prize.gold, 0, prize.xp);
    tiles.push(tile(uiIcon('gold'), '+' + fmt(got.gold), 'Gold', '#ffcf5a', 0), tile(uiIcon('exp'), '+' + xpFmt(got.xp), 'XP', '#8fd0ff', 1)); prize.items.forEach((id, i) => tiles.push(tile(bagIcon(id), '×1', WonderGear.bagItemById[id].name, bagHue(WonderGear.bagItemById[id].rarity), i + 2))); }
  else save();
  resultShow({ win: true, title: best ? 'New Best!' : 'Safe Landing', kicker: `${g.got.star} stars · ${g.got.ring} rings · ${g.gates} spires`, stars: Glide.starsOf(score), score,
    body: paid ? `<div class="wr-prizes">${tiles.join('')}</div>` : (typeof PRACTICE_NOTE === 'string' ? PRACTICE_NOTE : ''),
    buttons: [['Fly again', 'gold', 'glideStart()'], ['Lobby', 'violet', "go('glide')"]] });
}
