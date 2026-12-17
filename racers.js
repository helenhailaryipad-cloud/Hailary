// Rainbow Racers (2026-12-17, user: "for the boys, a toy car track: he chooses a little car and drives on it; Emilio and
// Eric love the tracks"). Our own toy cars on an orange toy track high in the clouds, with loops, jump ramps and boost
// pads. Hold GO to speed up, let go to roll; hills slow the car, slopes speed it up; a loop never stops a car (it is
// helped round), the jumps fly by themselves. Golden stars along the way, a checkered finish. Nothing to lose; best
// times per track and device (localStorage `wow-racers`). Play together (family.js): two cars on one iPad, the screen split
// in two, each player holds their own GO button. Rules in `Racers` (pure, tested in scripts/test.mjs); screen `racers` below
// the UI marker. Art: race-cars (8 cars, side view, bottoms aligned), race-cover; the sky is glide-bg, stars glide-sprites.
const Racers = {
  step: 6,                       // world px between track points
  g: 900, gAir: 820, jumpMin: 820, jumpMax: 1000, rampMul: 1.35, gas: 950, drag: .3, coast: 70, boostV: 1250, vMax: 860, slowDown: 600, loopMin: 560,   // above vMax (boost, a slope) the car eases back down
  cars: ['Flame Racer', 'Bolt Blue', 'Little Dragon', 'Rainbow Horn', 'Big Wheels', 'Star Rocket', 'Tiger Dash', 'Cloud Puff'],
  // parts: ['flat', L] ['slope', L, dy (+ down)] ['hill', L, h] ['loop', R] ['jump', air length, height] ['boost', L] ['finish']
  tracks: [
    { id: 'cloud', name: 'Cloud Loop', par: 12, parts: [['flat', 500], ['boost', 170], ['flat', 300], ['hill', 420, 60], ['flat', 200], ['loop', 150], ['flat', 300], ['slope', 520, 120], ['flat', 200], ['jump', 280, 60], ['flat', 300],
      ['hill', 500, 90], ['boost', 170], ['loop', 160], ['flat', 300], ['hill', 380, 50], ['hill', 380, 50], ['slope', 400, -110], ['flat', 200], ['jump', 300, 70], ['flat', 250], ['boost', 170], ['loop', 165], ['flat', 350], ['finish'], ['flat', 900]] },
    { id: 'rainbow', name: 'Rainbow Run', par: 14.5, parts: [['flat', 400], ['boost', 170], ['slope', 420, -150], ['flat', 220], ['jump', 330, 70], ['slope', 620, 250], ['boost', 170], ['loop', 170], ['loop', 170], ['flat', 300], ['hill', 420, 80], ['hill', 420, 80],
      ['jump', 380, 80], ['flat', 220], ['slope', 420, -120], ['flat', 220], ['boost', 170], ['loop', 180], ['flat', 280], ['slope', 500, 160], ['jump', 360, 70], ['flat', 250], ['hill', 400, 70], ['boost', 170], ['loop', 160], ['flat', 350], ['finish'], ['flat', 900]] },
    { id: 'dragon', name: 'Dragon Drop', par: 15.5, parts: [['flat', 300], ['boost', 170], ['slope', 640, 300], ['loop', 190], ['flat', 220], ['jump', 420, 90], ['flat', 200], ['boost', 170], ['loop', 160], ['slope', 420, -200], ['flat', 200], ['hill', 320, 60], ['hill', 320, 60], ['hill', 320, 60],
      ['jump', 450, 100], ['flat', 200], ['boost', 170], ['loop', 200], ['loop', 160], ['flat', 250], ['slope', 520, 200], ['jump', 400, 80], ['flat', 220], ['slope', 380, -140], ['flat', 200], ['boost', 170], ['loop', 190], ['flat', 350], ['finish'], ['flat', 900]] }
  ],
  // Builds the track: points {x, y, a (direction, radians, y down), air, boost, loop}, stars (point indexes), finish index.
  build(t) {
    const P = [], st = this.step; let x = 0, y = 0;
    const add = (nx, ny, f = {}) => { P.push({ x: nx, y: ny, air: !!f.air, boost: !!f.boost, loop: !!f.loop }); x = nx; y = ny; };
    const stars = []; let finish = 0; add(0, 0);
    for (const [k, a, b] of t.parts) {
      const x0 = x, y0 = y;
      if (k === 'flat' || k === 'boost') { const n = Math.ceil(a / st); for (let i = 1; i <= n; i++) add(x0 + a * i / n, y0, { boost: k === 'boost' }); }
      else if (k === 'slope') { const n = Math.ceil(Math.hypot(a, b) / st); for (let i = 1; i <= n; i++) { const q = i / n; add(x0 + a * q, y0 + b * (1 - Math.cos(Math.PI * q)) / 2); } }
      else if (k === 'hill') { const n = Math.ceil((a + 2 * b) / st); for (let i = 1; i <= n; i++) { const q = i / n; add(x0 + a * q, y0 - b * Math.sin(Math.PI * q)); } }
      else if (k === 'loop') { const R = a, W = 80, n = Math.ceil(2 * Math.PI * R / st); for (let i = 1; i <= n; i++) { const q = i / n * 2 * Math.PI; add(x0 + R * Math.sin(q) + W * q / (2 * Math.PI), y0 - R + R * Math.cos(q), { loop: true }); } stars.push(P.length - 1 - Math.round(n / 2)); }
      else if (k === 'jump') {   // ramp up (y = y0 - h q²), fly a parabola back to y0, land on a short ramp that flattens
        const Lr = 190, h = b * this.rampMul, n1 = Math.ceil(Lr / st); for (let i = 1; i <= n1; i++) { const q = i / n1; add(x0 + Lr * q, y0 - h * q * q); }
        const xa = x, ya = y, m0 = -2 * h / Lr, L = a, kk = (y0 - ya - m0 * L) / (L * L), n2 = Math.ceil(L / st);
        for (let i = 1; i <= n2; i++) { const u = L * i / n2; add(xa + u, ya + m0 * u + kk * u * u, { air: i < n2 }); }
        stars.push(P.length - 1 - Math.round(n2 / 2));
        const mL = m0 + 2 * kk * L, Ll = 170, xl = x, yl = y, n3 = Math.ceil(Ll / st); for (let i = 1; i <= n3; i++) { const u = Ll * i / n3; add(xl + u, yl + mL * u - mL * u * u / (2 * Ll)); }
      } else if (k === 'finish') finish = P.length - 1;
    }
    for (let i = 0; i < P.length; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 1)]; P[i].a = Math.atan2(q.y - p.y, q.x - p.x); }
    // stars on the plain parts every ~240 px (not on loops / air, not near the finish)
    for (let i = 40; i < finish - 20; i += 40) if (!P[i].loop && !P[i].air && !P.slice(i - 6, i + 6).some(p => p.loop)) stars.push(i);
    stars.sort((a, b) => a - b);
    return { pts: P, stars, finish, len: P.length * st };
  },
  car(trk, s = 0) { return { s, v: 0, hold: false, t: 0, fin: 0, got: new Set(), air: false, fly: null }; },
  // Where a car is drawn: on the track, or in free flight off a jump ramp (fly = {x, y, vx, vy, rot, spin}).
  pos(trk, c) { if (c.fly) return { x: c.fly.x, y: c.fly.y, a: c.fly.rot, air: true }; return this.at(trk, c.s); },
  // Off a ramp the car flies for real (2026-12-17, user: "on a ramp I should fly higher into the sky, turning around with physics"):
  // launch speed jumpMin..jumpMax along the ramp's last angle, gravity gAir (never so strong it falls short of the landing),
  // a back flip when the flight is long, it lands on the first ground (not a loop) under it after the gap.
  launch(trk, c) {
    const P = trk.pts, i = Math.floor(c.s / this.step); let k = i; while (k > 0 && P[k].air) k--; let j0 = i; while (j0 < P.length - 1 && P[j0].air) j0++;
    const a = P[k].a, v = Math.max(this.jumpMin, Math.min(this.jumpMax, c.v)), x = P[k].x, y = P[k].y, vx = v * Math.cos(a), vy = v * Math.sin(a);
    const dx = Math.max(1, P[j0].x - x), dy = P[j0].y - y, tt = dx / Math.max(60, vx), gMax = 2 * (dy - vy * tt) / (tt * tt);
    // never fly over the next loop: land at least 80 px before it
    let jl = j0; while (jl < P.length - 1 && !P[jl].loop && jl - j0 < 900) jl++; let gMin = 0;
    if (P[jl].loop) { const t2 = Math.max(.05, (P[jl].x - 80 - x) / Math.max(60, vx)), dy2 = P[jl].y - y; gMin = 2 * (dy2 - vy * t2) / (t2 * t2); }
    const ga = Math.max(200, Math.min(gMax * .97, Math.max(gMin, this.gAir)));
    const T = (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * ga * dy))) / ga, flips = T > 1.9 ? 2 : T > 1.05 ? 1 : 0;
    c.fly = { x, y, vx, vy, ga, rot: a, spin: (P[j0].a - 2 * Math.PI * flips - a) / Math.max(.3, T), j0, flips };
  },
  at(trk, s) { const P = trk.pts, f = Math.max(0, Math.min(P.length - 1.001, s / this.step)), i = Math.floor(f), q = f - i, a = P[i], b = P[i + 1];
    let da = b.a - a.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    return { x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q, a: a.a + da * q, air: a.air, boost: a.boost || b.boost, loop: a.loop, i }; },
  // One physics step. Returns events [{e:'star'|'boost'|'finish'|'land'|'jump', i}].
  update(trk, c, dt) {
    const ev = [], p = this.at(trk, c.s), end = (trk.pts.length - 2) * this.step;
    if (c.done) return ev;
    c.t += dt;
    if (c.fly) { const f = c.fly, P = trk.pts; f.vy += f.ga * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.spin * dt;
      for (const i of trk.stars) if (!c.got.has(i) && P[i].air && Math.abs(P[i].x - f.x) < 50) { c.got.add(i); ev.push({ e: 'star', i }); }
      let j = f.j0; while (j < P.length - 2 && (P[j].x < f.x || P[j].loop || P[j].air)) j++;
      if (f.vy > 0 && (f.y >= P[j].y - 1 || f.y > P[f.j0].y + 3000)) { const a = P[j].a, sp = f.vx * Math.cos(a) + f.vy * Math.sin(a);
        for (const s of trk.stars) if (!c.got.has(s) && s > f.j0 - 40 && s <= j) { c.got.add(s); ev.push({ e: 'star', i: s }); }
        c.s = j * this.step; c.v = Math.max(350, Math.min(this.boostV, sp)); c.fly = null; c.air = false; ev.push({ e: 'land', flips: f.flips }); }
      if (!c.fin && c.s / this.step >= trk.finish) { c.fin = c.t; ev.push({ e: 'finish' }); }
      return ev; }
    if (p.air) { ev.push({ e: 'jump' }); c.air = true; this.launch(trk, c); return ev; }
    else { c.air = false;
      const hold = c.hold && !c.fin;
      c.v += ((hold ? this.gas : 0) - this.drag * c.v - (hold ? 0 : this.coast) + this.g * Math.sin(p.a)) * dt;
      if (p.boost && c.v < this.boostV) { if (c.v < this.boostV * .9) ev.push({ e: 'boost' }); c.v = this.boostV; }
      if (p.loop && c.v < this.loopMin) c.v = this.loopMin;
      if (c.fin && !p.loop) c.v = Math.max(0, c.v - 900 * dt);
      if (c.v > this.vMax) c.v = Math.max(this.vMax, c.v - this.slowDown * dt);
      c.v = Math.max(0, Math.min(this.boostV * 1.25, c.v)); }
    c.s = Math.min(end, c.s + c.v * dt);
    const idx = c.s / this.step;
    for (const i of trk.stars) if (!c.got.has(i) && Math.abs(i - idx) < 9) { c.got.add(i); ev.push({ e: 'star', i }); }
    if (!c.fin && idx >= trk.finish) { c.fin = c.t; ev.push({ e: 'finish' }); }
    if (c.fin && (c.v <= 1 || c.s >= end)) c.done = true;
    return ev;
  },
  stars(time, got, all, par) { return 1 + (got >= all * .6 ? 1 : 0) + (time <= par ? 1 : 0); },
  best() { try { const v = JSON.parse(localStorage.getItem('wow-racers') || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; } },
  saveBest(patch) { try { localStorage.setItem('wow-racers', JSON.stringify({ ...this.best(), ...patch })); } catch {} }
};
if (typeof module !== 'undefined') module.exports = { Racers };

// RACERS_UI
let rc = null, rcRaf = 0, rcLast = 0, rcFx = [], rcBgX = 0;
const RC_VIEW = 1000;   // world px across the screen
function rcCar(n, cls = '') { return `<i class="rc-car ${cls}" style="--a:url('${artPath('race-cars')}');--x:${n % 4};--y:${n >> 2}"></i>`; }
function showRacers() {
  const b = Racers.best(), car = b.car | 0, tr = Math.min(Racers.tracks.length - 1, b.track | 0);
  $('#main').innerHTML = `<section class="rc-room rc-lobby" style="--rc-bg:url('${artPath('glide-bg')}')">
    <button class="rc-back" data-back onclick="go('games')" aria-label="Back to Mini Games">‹</button>
    <h1 class="rc-title">Rainbow Racers</h1>
    <div class="rc-card"><p class="rc-h">Choose your car</p>
      <div class="rc-cars">${Racers.cars.map((n, i) => `<button class="rc-pick ${i === car ? 'on' : ''}" onclick="rcPickCar(${i})">${denPlain}${rcCar(i)}<small>${n}</small></button>`).join('')}</div>
      <p class="rc-h">Choose a track</p>
      <div class="rc-tracks">${Racers.tracks.map((t, i) => `<button class="rc-trk t${i} ${i === tr ? 'on' : ''}" onclick="rcPickTrack(${i})">${denPlain}<b>${t.name}</b><small>${b['t_' + t.id] ? '🏆 ' + rcTime(b['t_' + t.id]) : ['Easy', 'Medium', 'Big jumps'][i]}</small></button>`).join('')}</div>
      <button class="rc-gold" onclick="racersStart()">${denPlain}🏁 Race!</button></div>
    ${typeof familyBar === 'function' ? `<div class="fam-bar"><button class="fam-duo" onclick="familyDuoPop('racers')">${denPlain}<i>👫</i><span><b>Play together</b><small>Two cars side by side, one iPad</small></span></button></div>` : ''}
  </section>`;
}
function rcPickCar(i) { Racers.saveBest({ car: i }); if (typeof wowSfx === 'function') wowSfx('tap'); showRacers(); }
function rcPickTrack(i) { Racers.saveBest({ track: i }); if (typeof wowSfx === 'function') wowSfx('tap'); showRacers(); }
function rcTime(t) { return (t || 0).toFixed(1) + ' s'; }
// Play together: both players choose a car, then race on a split screen.
function racersDuo() {
  famEnsure('racers'); const b = Racers.best(), c = famDuo.cars || [b.car | 0, ((b.car | 0) + 3) % 8]; famDuo.cars = c;
  $('#main').innerHTML = `<section class="rc-room rc-lobby" style="--rc-bg:url('${artPath('glide-bg')}')">
    <button class="rc-back" data-back onclick="famDuo=null;showRacers()" aria-label="Back">‹</button><h1 class="rc-title">Choose your cars</h1>
    <div class="rc-card">${[0, 1].map(p => `<p class="rc-h p${p}">${familyEsc(famDuo.names[p])}</p><div class="rc-cars rcmini">${Racers.cars.map((n, i) => `<button class="rc-pick p${p} ${i === c[p] ? 'on' : ''}" onclick="famDuo.cars[${p}]=${i};racersDuo()">${denPlain}${rcCar(i)}</button>`).join('')}</div>`).join('')}
      <button class="rc-gold" onclick="racersStart(true)">${denPlain}🏁 Race!</button></div></section>`;
}
function racersStart(duo = false) {
  if (typeof resultClose === 'function') resultClose();
  const b = Racers.best(), ti = Math.min(Racers.tracks.length - 1, b.track | 0), trk = Racers.build(Racers.tracks[ti]);
  const cars = duo && famDuo ? famDuo.cars : [b.car | 0];
  rc = { duo: !!(duo && famDuo), ti, trk, cars: cars.map(n => ({ ...Racers.car(trk), n, cam: null })), go: 0, over: false };
  screenChangedAt = Date.now();
  const pedal = i => `<button class="rc-pedal p${i}" data-p="${i}">${denPlain}<b>GO</b>${rc.duo ? `<small>${familyEsc(famDuo.names[i])}</small>` : ''}</button>`;
  $('#main').innerHTML = `<section class="rc-room rc-play ${rc.duo ? 'duo' : ''}">
    <canvas id="rcCanvas"></canvas>
    <div class="rc-hud"><button class="rc-back" data-back onclick="racersQuit()" aria-label="Back">‹</button>${rc.duo ? '' : `<span class="rc-pill" id="rcTime">0.0 s</span><span class="rc-pill" id="rcStars">⭐ 0/${trk.stars.length}</span>`}</div>
    ${rc.duo ? `<span class="rc-name n0">${familyEsc(famDuo.names[0])}</span><span class="rc-name n1">${familyEsc(famDuo.names[1])}</span>` : ''}
    <p class="rc-hint" id="rcHint">${rc.duo ? 'Hold your GO button!' : 'Hold GO to drive!'}</p>
    <div class="rc-pedals">${rc.duo ? pedal(0) + pedal(1) : pedal(0)}</div>
  </section>`;
  ['glide-bg', 'glide-sprites', 'race-cars'].forEach(artBitmap);
  // every finger counts on its own (two players hold at once); in a solo race a hold anywhere on the track drives too
  const down = e => { const btn = e.target.closest('.rc-pedal'), i = btn ? +btn.dataset.p : rc.duo ? -1 : 0; if (i < 0) return; e.preventDefault(); rcHold.set(e.pointerId, i); btn?.classList.add('on'); rcHoldSync(); };
  const up = e => { if (!rcHold.has(e.pointerId)) return; rcHold.delete(e.pointerId); rcHoldSync(); };
  const room = $('.rc-play'); room.addEventListener('pointerdown', down); room.addEventListener('pointerup', up); room.addEventListener('pointercancel', up); room.addEventListener('pointerleave', up);
  document.addEventListener('keydown', rcKey); document.addEventListener('keyup', rcKey);
  rcHold.clear(); rcFx = []; rcLast = performance.now(); cancelAnimationFrame(rcRaf); rcRaf = requestAnimationFrame(rcFrame);
}
const rcHold = new Map();
function rcHoldSync() { if (!rc) return; rc.cars.forEach((c, i) => { c.hold = c.auto || [...rcHold.values()].includes(i) || !!rc.keys?.[i]; document.querySelector(`.rc-pedal.p${i}`)?.classList.toggle('on', c.hold); }); if (rc.cars.some(c => c.hold)) { const h = $('#rcHint'); if (h) h.hidden = true; } }
function rcKey(e) { if (!rc) { document.removeEventListener('keydown', rcKey); document.removeEventListener('keyup', rcKey); return; } const m = { Space: 0, ArrowRight: 0, ArrowUp: 0, KeyW: 1, KeyD: 1 }; if (!(e.code in m)) return; e.preventDefault(); rc.keys = rc.keys || {}; rc.keys[rc.duo ? m[e.code] : 0] = e.type === 'keydown'; rcHoldSync(); }
function racersQuit() { racersStop(); go('racers'); }
function racersStop() { cancelAnimationFrame(rcRaf); rcRaf = 0; rc = null; rcHold.clear(); }
function rcFrame(now) {
  const cv = $('#rcCanvas'); if (!cv || !rc) { rcRaf = 0; return; }
  let dt = Math.min(.05, (now - rcLast) / 1000); rcLast = now; if (document.hidden || $('#modal')?.open) dt = 0;
  const trk = rc.trk;
  // Play together: once one car is home, the other drives itself home after 8 s (so a round always ends)
  const first = Math.min(...rc.cars.map(c => c.fin || Infinity)); if (rc.duo && first < Infinity) rc.cars.forEach(c => { if (!c.fin && c.t - first > 8) c.hold = c.auto = true; });
  for (let k = 0; k < 4 && dt; k++) rc.cars.forEach((c, i) => { for (const e of Racers.update(trk, c, dt / 4)) rcEvent(c, i, e); });
  rcDraw(cv, now, dt);
  if (!rc.duo) { const t = $('#rcTime'), s = $('#rcStars'), c = rc.cars[0]; if (t) t.textContent = rcTime(c.fin || c.t); if (s) s.textContent = `⭐ ${c.got.size}/${trk.stars.length}`; }
  if (!rc.over && rc.cars.every(c => c.fin) && rc.cars.every(c => c.done)) { rc.over = true; setTimeout(rcEnd, 400); }
  rcRaf = requestAnimationFrame(rcFrame);
}
function rcEvent(c, i, e) {
  const p = Racers.pos(rc.trk, c);
  if (e.e === 'star') { rcFx.push({ k: 'spark', x: p.x, y: p.y - 60, t: 0, c: '#ffe27a', car: i }); if (typeof wowSfx === 'function') wowSfx('coin'); }
  if (e.e === 'boost') { rcFx.push({ k: 'word', x: p.x, y: p.y - 110, t: 0, text: 'Boost!', c: '#fff3b0', car: i }); if (typeof wowSfx === 'function') wowSfx('zap'); }
  if (e.e === 'jump') rcFx.push({ k: 'word', x: p.x + 60, y: p.y - 130, t: 0, text: ['Wheee!', 'Jump!', 'Fly!'][Math.floor(Math.random() * 3)], c: '#bfe8ff', car: i });
  if (e.e === 'land') { rcFx.push({ k: 'dust', x: p.x, y: p.y, t: 0, car: i }); if (e.flips) rcFx.push({ k: 'word', x: p.x, y: p.y - 140, t: 0, text: e.flips > 1 ? 'Double flip!' : 'Flip!', c: '#ffd0f0', car: i, big: e.flips > 1 }); if (typeof wowSfx === 'function') wowSfx('hit'); }
  if (e.e === 'finish') { rcFx.push({ k: 'word', x: p.x, y: p.y - 150, t: 0, text: rc.duo ? (rc.cars.filter(o => o.fin).length === 1 ? '1st!' : '2nd!') : 'Finish!', c: '#fff3b0', car: i, big: true }); if (typeof wowSfx === 'function') wowSfx('win'); }
}
function rcImg(id) { const i = artBitmap(id); return i?.complete && i.naturalWidth ? i : null; }
function rcDraw(cv, now, dt) {
  const box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), pw = Math.round(box.width * dpr), ph = Math.round(box.height * dpr);
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#bfe2ff'; c.fillRect(0, 0, pw, ph);
  const views = rc.duo ? [[0, 0, pw, ph / 2], [0, ph / 2, pw, ph / 2]] : [[0, 0, pw, ph]];
  views.forEach((v, i) => rcView(c, v, i, now, dt));
  if (rc.duo) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fffdf6'; c.fillRect(0, ph / 2 - 3 * dpr, pw, 6 * dpr); }
}
function rcView(c, [vx, vy, vw, vh], i, now, dt) {
  const trk = rc.trk, car = rc.cars[i], p = Racers.pos(trk, car), k = vw / RC_VIEW, W = RC_VIEW, H = vh / k, T = now / 1000;
  const tx = p.x - W * .3, ty = p.y - H * .58;
  car.cam = car.cam ? { x: car.cam.x + (tx - car.cam.x) * Math.min(1, dt * 6), y: car.cam.y + (ty - car.cam.y) * Math.min(1, dt * 3) } : { x: tx, y: ty };
  const cx = car.cam.x, cy = car.cam.y;
  c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip();
  // sky, a slow parallax of the glide painting, every second copy mirrored
  const bg = rcImg('glide-bg'); if (bg) { const bh = vh * 1.15, bw = bh * bg.naturalWidth / bg.naturalHeight, off = ((cx * k * .2) % (bw * 2) + bw * 2) % (bw * 2), oy = vy - vh * .08 - Math.max(-vh * .07, Math.min(vh * .07, cy * k * .05));
    for (let j = -1; j < Math.ceil(vw / bw) + 2; j++) { const x = vx + j * bw - off; c.save(); if (j % 2) { c.translate(x + bw, oy); c.scale(-1, 1); c.drawImage(bg, 0, 0, bw, bh); } else c.drawImage(bg, x, oy, bw, bh); c.restore(); } }
  c.translate(vx, vy); c.scale(k, k); c.translate(-cx, -cy);
  const P = trk.pts, st = Racers.step; let i0 = 0, i1 = P.length - 1;   // first / last point inside the view (a point's index is NOT x / step)
  while (i0 < i1 && P[i0].x < cx - 500) i0++; while (i1 > i0 && P[i1].x > cx + W + 500) i1--;
  // stands under the track
  c.strokeStyle = 'rgba(150,120,200,.45)'; c.lineWidth = 10;
  for (let j = i0; j <= i1; j += 1) { const q = P[j]; if (q.loop || q.air || Math.round(q.x) % 260 > st) continue; c.beginPath(); c.moveTo(q.x, q.y + 14); c.lineTo(q.x, cy + H + 50); c.stroke(); }
  // the track: dark edge, orange body, light top, broken where the cars fly
  const stroke = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); let pen = false;
    for (let j = i0; j <= i1; j++) { const q = P[j]; if (q.air) { pen = false; continue; } const x = q.x - Math.sin(q.a), y = q.y + Math.cos(q.a); if (pen) c.lineTo(x, y); else { c.moveTo(x, y); pen = true; } } c.stroke(); };
  stroke(30, '#c4520e'); stroke(22, '#ff8c1a'); stroke(5, '#ffd27a');
  // boost pads: bright chevrons
  for (let j = i0; j <= i1; j += 6) { const q = P[j]; if (!q.boost) continue; c.save(); c.translate(q.x, q.y + 2); c.rotate(q.a); c.globalAlpha = .55 + .45 * Math.sin(T * 10 - j * .4); c.fillStyle = '#fff36a';
    c.beginPath(); c.moveTo(-8, -9); c.lineTo(4, 0); c.lineTo(-8, 9); c.lineTo(-2, 9); c.lineTo(10, 0); c.lineTo(-2, -9); c.closePath(); c.fill(); c.restore(); }
  // finish arch
  const F = P[trk.finish]; if (F && F.x > cx - 200 && F.x < cx + W + 200) { c.fillStyle = '#fffdf6'; c.fillRect(F.x - 70, F.y - 200, 10, 200); c.fillRect(F.x + 60, F.y - 200, 10, 200);
    for (let r = 0; r < 3; r++) for (let q = 0; q < 13; q++) { c.fillStyle = (r + q) % 2 ? '#2a2a3a' : '#ffffff'; c.fillRect(F.x - 70 + q * 10.8, F.y - 230 + r * 12, 10.8, 12); } }
  // stars not collected by this car
  const sp = rcImg('glide-sprites');
  if (sp) for (const j of trk.stars) { if (car.got.has(j)) continue; const q = P[j]; if (q.x < cx - 100 || q.x > cx + W + 100) continue; const nx = Math.sin(q.a), ny = -Math.cos(q.a), bob = Math.sin(T * 3 + j) * 5, cw = sp.naturalWidth / 4, ch = sp.naturalHeight / 2;
    c.drawImage(sp, 3 * cw, 0, cw, ch, q.x + nx * 70 - 26, q.y + ny * 70 - 26 + bob, 52, 52); }
  // the other car (faint) and this car
  rc.cars.forEach((o, j) => { if (j !== i) rcDrawCar(c, o, .45, T); }); rcDrawCar(c, car, 1, T);
  // effects of this view
  rcFx = rcFx.filter(f => (f.t += (dt || .016) / rc.cars.length) < (f.k === 'word' ? 1 : .6));
  for (const f of rcFx) { if (f.car !== i) continue; const q = f.t / .6; c.save();
    if (f.k === 'spark') { c.globalAlpha = 1 - q; c.fillStyle = f.c; for (let j = 0; j < 8; j++) { const a = j * .785, d = 12 + q * 60; c.beginPath(); c.arc(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 8 * (1 - q), 0, 7); c.fill(); } }
    if (f.k === 'dust') { c.globalAlpha = .7 * (1 - q); c.fillStyle = '#fffaf0'; for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(f.x - 40 + j * 16, f.y - 8 - q * 20, 14 * (1 - q * .5), 0, 7); c.fill(); } }
    if (f.k === 'word') { const a = f.t > .7 ? 1 - (f.t - .7) / .3 : 1; c.globalAlpha = a; c.font = `900 ${f.big ? 70 : 46}px Georgia,serif`; c.textAlign = 'center'; c.lineWidth = 8; c.strokeStyle = '#5b3a7a'; c.strokeText(f.text, f.x, f.y - f.t * 60); c.fillStyle = f.c; c.fillText(f.text, f.x, f.y - f.t * 60); }
    c.restore(); }
  c.restore();
}
function rcDrawCar(c, car, alpha, T) {
  const img = rcImg('race-cars'), p = Racers.pos(rc.trk, car), w = 150; if (!img) return;
  const cw = img.naturalWidth / 4, ch = img.naturalHeight / 2, h = w * ch / cw, bump = car.air ? 0 : Math.sin(T * 30) * Math.min(2, car.v / 400);
  c.save(); c.globalAlpha = alpha; c.translate(p.x, p.y); c.rotate(p.a); c.translate(0, -10 + bump);
  if (car.v > 900 && alpha === 1) { c.globalAlpha = .5; c.strokeStyle = '#ffffff'; c.lineWidth = 4; for (let j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-w * .55 - j * 8, -18 - j * 14); c.lineTo(-w * .55 - 60 - j * 20, -18 - j * 14); c.stroke(); } c.globalAlpha = alpha; }
  c.drawImage(img, (car.n % 4) * cw, (car.n >> 2) * ch, cw, ch, -w / 2, -h, w, h);
  c.restore();
}
function rcEnd() {
  if (!rc) return; const trk = rc.trk, t = Racers.tracks[rc.ti];
  if (rc.duo && famDuo) { const times = rc.cars.map(c => c.fin); const cars = rc.cars.map(c => c.n); racersStop();
    familyEnd(times, t.name, { low: true, fmt: rcTime, again: 'racersStart(true)' }); famDuo.cars = cars; return; }
  const c = rc.cars[0], time = +c.fin.toFixed(1), b = Racers.best(), key = 't_' + t.id, best = !b[key] || time < b[key];
  if (best) Racers.saveBest({ [key]: time });
  racersStop();
  resultShow({ win: true, title: best ? 'New Record!' : 'Finish!', kicker: t.name, stars: Racers.stars(time, c.got.size, trk.stars.length, t.par),
    body: `<div class="rc-res"><span>⏱ <b>${rcTime(time)}</b></span><span>⭐ <b>${c.got.size}/${trk.stars.length}</b></span></div>${best ? '' : `<p class="wr-line">Best ${rcTime(b[key])}</p>`}`,
    buttons: [['Race again', 'gold', 'racersStart()'], ['Garage', 'violet', "go('racers')"]] });
}
