// Evening Parade of Two Wings (2026-12-28). User: after the ranking closes the best pairs invite everybody to an evening festival, one sends wishes and is given small free materials;
// of our ideas she chose the lanterns: "I like that lanterns fall from the ship and you catch them". The three best pairs of the day stand on a flying ship that sails slowly over the
// terrace; lanterns fall from it, a finger catches them (a tap or a sweep), each holds one small upgrade material. A wish, hers or a guest's, shakes a handful down for everybody.
// Clock, cap and contents are rules of the event (`Vow.paradeOn`, `paradeCap`, `lantern` in vow.js); here only how the lanterns move (`Parade`, pure) and the scene below PARADE_UI.
// AI guests stand on the terrace until the live server brings real ones. All numbers are placeholders.
const Parade = {
  every: 4.4, goldEvery: 8, handful: 5, wishEvery: [34, 52], herWish: 30, sail: 84,
  // On the day of the event the parade has its parts (Vow.parade, lanternAt, FestQuiz.start, Pinata.start): the welcome, lanterns, quiz, pinatas. On the try-out days lanterns fall whenever nothing else is on.
  greets(now) { const d = Vow.day(now), m = (now - d * 864e5) / 6e4; return !Vow.extra.includes(d) && m < Vow.lanternAt; },
  falls(now) { const d = Vow.day(now), m = (now - d * 864e5) / 6e4; return Vow.extra.includes(d) || m >= Vow.lanternAt && m < FestQuiz.start; },
  welcome: ['Welcome, everybody!', 'So good to see you!', 'Tonight we celebrate together!', 'Thank you for flying with us!'],
  wishes: ['You fly so beautifully!', 'Congratulations!', 'Happy evening!'],
  aiWishes: ['Congratulations!', 'What a lovely pair!', 'Fly high!', 'Such beautiful outfits!', 'Happy evening, everybody!', 'You earned it!', 'Hooray!', 'What a night!'],
  // w, h = the field in px; ship = {w, x0, x1, y} width, the shares of it that lanterns fall from, the height they start at; floor = where they land; B = size of a lantern
  create(w, h, ship, floor, B, rnd = Math.random) { return { w, h, ship, floor, B, rnd, t: 0, next: .8, wish: 9, n: 0, l: [], ev: [] }; },
  // the ship sails to and fro and is always seen whole
  shipX(g, t = g.t) { const room = g.w > g.ship.w ? (g.w - g.ship.w) / 2 : g.w * .05; return g.w / 2 + Math.sin(t / this.sail * Math.PI * 2) * room; },
  drop(g, spread = 0) {
    const k = ++g.n % this.goldEvery === 0 ? 2 : g.rnd() < .5 ? 0 : 1, s = g.ship, cx = this.shipX(g), m = g.B * .6;
    let x = cx + s.w * (s.x0 + g.rnd() * (s.x1 - s.x0) - .5); if (x < m || x > g.w - m) x = m + g.rnd() * (g.w - 2 * m);
    g.l.push({ k, x, y: s.y, vx: spread * (g.rnd() - .5) * g.w * .16, vy: (g.floor - s.y) / (k === 2 ? 4.2 : 6.4 + g.rnd() * 2.4), a: g.rnd() * 6.28, amp: g.B * (.25 + g.rnd() * .35), z: k === 2 ? 1.12 : .82 + g.rnd() * .3, t: 0 });
  },
  shake(g, who) { g.pend = (g.pend || 0) + this.handful; g.ev.push(['wish', who]); },
  tick(g, dt) {
    g.t += dt; if (g.t >= g.next) { g.next = g.t + this.every * (.75 + g.rnd() * .5); this.drop(g); }
    if (g.pend && g.t >= (g.pt || 0)) { g.pend--; g.pt = g.t + .16; this.drop(g, 1); }
    if (g.t >= g.wish) { g.wish = g.t + this.wishEvery[0] + g.rnd() * (this.wishEvery[1] - this.wishEvery[0]); this.shake(g, ''); }
    for (const o of g.l) { o.t += dt; o.x = Math.max(g.B * .5, Math.min(g.w - g.B * .5, o.x + o.vx * dt)); o.vx *= Math.exp(-dt * .9); o.y += o.vy * dt * Math.min(1, .35 + o.t); if (o.y >= g.floor && !o.got) { o.gone = 1; g.ev.push(['land', o]); } }
    g.l = g.l.filter(o => !o.gone && !o.got);
  },
  at(o) { return o.x + Math.sin(o.t * 1.3 + o.a) * o.amp; },
  // everything the finger passed on its way from (ax, ay) to (bx, by)
  sweep(g, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, d = dx * dx + dy * dy, out = [];
    for (const o of g.l) { if (o.got) continue; const x = this.at(o), y = o.y, u = d ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / d)) : 0; if (Math.hypot(x - ax - dx * u, y - ay - dy * u) < g.B * .72 * o.z) { o.got = 1; out.push(o); } }
    return out;
  }
};
if (typeof globalThis !== 'undefined') globalThis.Parade = Parade;

// ================================================================================================ PARADE_UI
let prdR = null; const prdShots = new Map();
// Two ships (2026-12-28, user: "lying everything fits, upright it is cut off a lot"): the long one for a lying screen, a short one with wide platforms for an upright screen. The golden numerals 1 / 2 / 3 are part of
// the painting (user: "no plates, no frames, no white ground; on the pedestal"). ar = height / width; spot = feet of a pair and height of a figure; name = x, y of the names carved into the stone, r = half a pedestal.
const PRD_SHIP = { long: { art: 'parade-ship', ar: 1279 / 2796, spot: [[.511, .528, .325], [.338, .552, .285], [.692, .552, .285]], name: [[.511, .568, .08], [.341, .591, .062], [.686, .591, .062]] }, short: { art: 'parade-shiptall', ar: 1862 / 2334, spot: [[.5, .556, .262], [.272, .570, .232], [.734, .570, .232]], name: [[.5, .596, .103], [.279, .610, .096], [.723, .610, .096]] } };
   // the three platforms on the ship: x, y of the feet, height of a figure (shares of the picture's width, height, height)
// The clothes of places 1 / 2 / 3 (2026-12-28, user chose them from a picture: "they need no wings, it would be too much"): gold feathers and sun, silver and sapphire, a quiet wine-rose with a train of feathers (its own cut, not a recoloured copy, and never brighter than the first two). No wings,
// no weapons on the ship. A painted class = <art>-look-win<n>, Reina = the wardrobe dress win<n> with her own hair. Nobody can buy them.
function prdClock(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600); return h ? h + 'h ' + Math.floor(s % 3600 / 60) + 'm' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
// The best three pairs: after the close with hers among them if she earned it; before (try-out days) the pairs as they stand now.
function prdPairs(now = Date.now()) {
  const v = S.vow, d = Vow.day(now), end = Math.max(now, d * 864e5 + 6 * 36e5), me = v.partner && Vow.score(v) > 0 ? { me: true, names: [heroNm(), vwName(v.partner)], score: Vow.score(v) } : null;
  return Vow.board(d, Vow.closed(now) ? Vow.closeAt(d) : end, me).map(r => r.couple).filter(Boolean).slice(0, 3);
}
function prdLook(name, her, i) { const c = her ? ['caster', 'summoner'] : ['paladin', 'assassin', 'saber']; return { c: c[Vow.hash(name) % c.length], l: 'win' + (i + 1) }; }
function prdBest(i) { const l = prdMine(); return l.c === 'archer' ? { c: 'archer', d: 'win' + (i + 1), h: l.h, w: 0, g: '' } : { c: l.c, l: 'win' + (i + 1) }; }
function prdDuo(p, i) { return p.me ? [prdBest(i), prdLook(p.names[1], vwFolk()[p.who || S.vow.partner]?.sex !== 'm', i)] : [prdLook(p.names[0], true, i), prdLook(p.names[1], false, i)]; }
function prdMine() { const l = Neighbors.mine(S); delete l.m; return l; }
function prdGuests(n) {
  const day = Vow.day(Date.now()), mine = heroNm(), seen = new Set();
  return Bots.rows(S).filter(x => x.b.name !== mine).sort((a, b) => Vow.mix(day, Vow.hash(a.b.name)) - Vow.mix(day, Vow.hash(b.b.name))).map(x => { const look = Neighbors.botLook(S, x.b, x.v.level); delete look.m; return { name: x.b.name, look }; })
    .filter(p => { const k = p.look.c === 'archer' ? 'a' + seen.size : p.look.c; if (p.look.c !== 'archer' && [...seen].filter(z => z.startsWith(k)).length > 1) return false; seen.add(k + seen.size); return true; }).slice(0, n);
}
function paradeView() {
  const now = Date.now(); if (!Vow.paradeOn(now)) { vowTab = 'witness'; showVow(); return; }
  bagArtVars?.(); const v = S.vow; FestQuiz.own = v.fs || 0; if (FestQuiz.begin(v, now) || Pinata.begin(v, now)) save();   // a try-out day: the quiz of the day starts a minute after she has come, the pinatas follow
  $('#main').innerHTML = `<section class="prd-room" style="--prw:url('${artPath('parade-wide')}');--prt:url('${artPath('parade-tall')}')"><canvas id="prdCv" aria-label="The parade. Catch the lanterns with a finger."></canvas>
   <div class="prd-top"><b>Evening Parade</b><span id="prdT">${prdClock(Vow.paradeLeft(now))}</span><span id="prdQ"></span><span class="prd-n"><i class="prd-ln"></i><u id="prdN">${v.venue}</u></span><div class="prd-got" id="prdG" hidden></div></div>
   <button data-back aria-label="Back" onclick="vowGo('witness')">‹</button>
   <div class="prd-low"><div class="prd-wish"><small id="prdW">${prdWishLine()}</small><div>${Parade.wishes.map((t, i) => `<button class="fst-s" onclick="prdWish(${i})">${denPlain}<b>${t}</b></button>`).join('')}<button class="fst-s" onclick="prdOwn()">${denPlain}<b>My own words</b></button></div></div></div><div class="fq-box" id="fqBox"></div><div class="pn-box" id="pnBox"></div></section>`;
  prdScene(false);
}
// The scene of the terrace and the ship: the parade with its lanterns, or (`quiet`) the Festival Pier, where nothing falls and a tap on the ship opens the list of the best pairs.
function prdScene(quiet) {
  const now = Date.now(), cv = $('#prdCv'), r = { on: true, quiet, cv, c: cv?.getContext?.('2d'), fx: [], got: {}, say: null, hop: 9, slow: 0, wishAt: -99 }; prdR = r; if (!r.c || !cv.clientWidth) return;
  artBitmap('parade-lanterns');
  r.pairs = quiet ? pierPairs(now) : prdPairs(now); r.mine = quiet ? -1 : r.pairs.findIndex(p => p.me); r.guests = prdGuests(6); prdSize(r); prdLoad(r);
  let id = null, px = 0, py = 0; const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  if (quiet) cv.onclick = e => { const [x, y] = at(e); if (Math.abs(x - r.W / 2) < r.sw * .42 && y > r.sy && y < r.sy + r.sh * .95) pierCard(); }; else cv.onpointerdown = e => { id = e.pointerId; try { cv.setPointerCapture(id); } catch { } [px, py] = at(e); if (r.pn) pnTouch(r, true); else prdTouch(r, px, py, px, py); e.preventDefault(); };
  cv.onpointermove = e => { if (e.pointerId !== id) return; const [x, y] = at(e); if (!r.pn) prdTouch(r, px, py, x, y); px = x; py = y; };
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === id) { id = null; pnTouch(r, false); } };
  let last = performance.now(); const loop = t => { if (prdR !== r || !r.on) return; if (quiet ? screen !== 'pier' : screen !== 'vow' || vowTab !== 'venue') { paradeStop(); return; } const real = (t - last) / 1000, dt = Math.min(.05, real); last = t; prdFit(r, real); prdStep(r, dt); prdDraw(r); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
function paradeStop() { const r = prdR; if (!r) return; r.on = false; prdR = null; prdShots.clear(); if (r.dirty) save(); }
// Slower than 25 ms a picture for a second and a half: one step coarser (never back, so nothing jumps).
function prdFit(r, dt) { r.slow = dt > .025 && dt < .2 ? r.slow + dt : Math.max(0, r.slow - dt * .5); if (r.slow > 1.5 && r.q > 1.2) { r.slow = 0; r.qMax = r.q * .8; r.W = 0; prdSize(r); } }
function prdSize(r) {
  const W = r.cv.clientWidth, H = r.cv.clientHeight; if (!W || !H || r.W === W && r.H === H) return; const old = r.g, tall = H > W * 1.05, q = Math.min(r.qMax || 2, window.devicePixelRatio || 1); Object.assign(r, { W, H, q, tall }); r.cv.width = Math.round(W * q); r.cv.height = Math.round(H * q);
  const low = document.querySelector('.prd-low')?.offsetHeight || 90,  sp = r.sp = tall ? PRD_SHIP.short : PRD_SHIP.long, sw = tall ? Math.min(W * .97, H * .64) : Math.min(W * .9, H * 1.26), sh = sw * sp.ar, top = tall ? Math.max(76, H * .13) : Math.max(8, H * .035); r.sw = sw; r.sh = sh; r.sy = top;
  const B = Math.max(54, Math.min(84, Math.min(W, H) * .1)), feet = H - low - 14; r.feet = feet; r.fig = Math.min(H * (tall ? .17 : .21), W * .4);
  r.g = Parade.create(W, H, { w: sw, x0: .14, x1: .9, y: top + sh * .74 }, feet - 4, B); if (old) { Object.assign(r.g, { t: old.t, next: old.next, wish: old.wish, n: old.n }); }
  r.ship = null;
}
async function prdLoad(r) {
  const need = [[prdMine(), 0], ...(r.quiet ? [] : [[fqMate(r).look, 0]]), ...r.pairs.flatMap((p, i) => prdDuo(p, i).map(l => [l, 1])), ...r.guests.map(p => [p.look, 0])];
  for (const [l, ship] of need) {
    const k = nbLookKey(l); if (prdShots.has(k)) continue; if (prdR !== r) return;
    try { const s = await nbShot(l), im = async u => { if (!u) return null; const i = new Image(); i.src = u; await i.decode(); return i; }; const o = { ...s, im: await im(s.body), wg: await im(s.wing) }; if (prdR !== r) return; prdShots.set(k, o); if (ship) r.ship = null; } catch { }
    await new Promise(z => setTimeout(z, 30));
  }
}
// A figure with its feet at (x, y): the wings behind her beat a little.
function prdFig(c, l, x, y, h, t = 0, shots = prdShots) {
  const s = shots.get(nbLookKey(l)); if (!s) return 0; const H = h * s.tall / s.grow, W = H * s.ar, br = 1 + Math.sin(t * 1.9 + x) * .007;
  if (s.wg) { const k = .93 + .07 * Math.sin(t * 2.4 + x); c.drawImage(s.wg, x - W * s.foot * k, y - H, W * k, H); } c.drawImage(s.im, x - W * s.foot, y - H * br, W, H * br); return h;
}
function prdCrew(c, pairs, sw, sh, shots, spot) { pairs.forEach((p, i) => { const [x, y, h] = spot[i], X = x * sw, Y = y * sh, H = h * sh * 1.38, d = H * .2, a = prdDuo(p, i), n = a[0].d === 'win1' ? H : 0; prdFig(c, a[0], X - d + n * .05, Y + n * .035, H, 0, shots); prdFig(c, a[1], X + d, Y + sh * .006, H * 1.03, 0, shots); }); }
// The ship with its guests of honour is painted once at its size; only this one picture moves.
function prdShip(r) {
  if (r.ship) return r.ship; const im = artBitmap(r.sp.art); if (!im?.complete || !im.naturalWidth) return null; const q = r.q, cv = document.createElement('canvas'), up = Math.round(r.sh * .06); cv.width = Math.round(r.sw * q); cv.height = Math.round((r.sh + up) * q); const c = cv.getContext('2d'); c.scale(q, q); c.imageSmoothingQuality = 'high'; c.translate(0, up); c.drawImage(im, 0, 0, r.sw, r.sh);
  prdCrew(c, r.pairs, r.sw, r.sh, prdShots, r.sp.spot);
  // the names carved into the marble, following its curve; a phone's pedestals are too small for them (a tap on the ship lists them)
  if (r.sw >= 600) r.pairs.forEach((p, i) => { const [nx, ny, nr] = r.sp.name[i], X = nx * r.sw, Y = ny * r.sh, R = nr * r.sw, t = p.names.join(' \u2726 '); let f = Math.min(24, r.sw * (r.sp === PRD_SHIP.long ? .0155 : .025)); c.textAlign = 'center'; c.textBaseline = 'middle'; const font = () => c.font = `700 ${f}px Georgia,serif`; font(); let w = c.measureText(t).width; if (w > R * 1.7) { f *= R * 1.7 / w; font(); w = c.measureText(t).width; }
    let x = -w / 2; for (const ch of t) { const q = c.measureText(ch).width, u = (x + q / 2) / R; c.save(); c.translate(X + x + q / 2, Y - R * .085 * u * u * 1.6); c.rotate(-u * .17); c.fillStyle = '#fffbea'; c.fillText(ch, 0, .9); c.fillStyle = '#6e430f'; c.fillText(ch, 0, 0); c.restore(); x += q; } });
  r.up = up; return r.ship = cv;
}
function prdPill(c, x, y, w, h) { const a = h / 2; c.beginPath(); c.moveTo(x + a, y); c.arcTo(x + w, y, x + w, y + h, a); c.arcTo(x + w, y + h, x, y + h, a); c.arcTo(x, y + h, x, y, a); c.arcTo(x, y, x + w, y, a); c.closePath(); c.fill(); c.stroke(); }
let prdSoft = null; function prdGlow() { if (prdSoft) return prdSoft; const c = prdSoft = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), a = x.createRadialGradient(48, 48, 0, 48, 48, 48); a.addColorStop(0, 'rgba(255,226,150,.85)'); a.addColorStop(.45, 'rgba(255,206,130,.3)'); a.addColorStop(1, 'rgba(255,200,120,0)'); x.fillStyle = a; x.fillRect(0, 0, 96, 96); return c; }
// where people stand: she in the middle in front, the guests in two loose rows beside her
function prdSpots(r) { 
  // the lawn of stone in the painting: from its back edge to the line she stands on
  const [pw, ph, at] = r.tall ? [1600, 2400, .815] : [2400, 1600, .74], k = Math.max(r.W / pw, r.H / ph) * (r.tall && r.W <= 560 ? 1.5 : 1), y = r.feet, top = Math.min(y - 10, r.H - ph * k * (1 - at)), W = Math.min(r.W, pw * k), m = r.W / 2;
  return (r.tall && r.W <= 560 ? [[-.33, .7, .74], [.33, .6, .74]] : r.tall ? [[-.2, .95, .7], [.2, .9, .7], [-.335, .62, .74], [.335, .56, .74]] : [[-.13, .95, .72], [.14, 1, .72], [-.225, .55, .76], [.235, .5, .76], [-.325, .85, .72], [.33, .8, .72]]).map(([x, d, z]) => [m + x * W, y - d * (y - top), r.fig * z]);
}
function prdStep(r, dt) {
  prdSize(r); const g = r.g; if (r.quiet) g.t += dt; else { const now = Date.now(); if (!Parade.falls(now)) { g.next = Math.max(g.next, g.t + 1); if (!Parade.greets(now)) { g.wish = Math.max(g.wish, g.t + 6); g.pend = 0; } } prdGreet(r, now); fqStep(r, dt); pnStep(r, dt); Parade.tick(g, dt); } r.hop += dt; for (const f of r.fx) f.t += dt; r.fx = r.fx.filter(f => f.t < f.l).slice(-70);
  for (const [n, o] of g.ev.splice(0)) {
    if (n === 'wish') { if (!o) { const i = Math.floor(Math.random() * Math.min(r.guests.length, prdSpots(r).length)); r.say = { i, text: Parade.aiWishes[Math.floor(Math.random() * Parade.aiWishes.length)], t: g.t }; } prdSparks(r, Parade.shipX(g), r.sy + r.sh * .2, 16, 190); wowSfx?.('pass'); }
    else prdSparks(r, Parade.at(o), g.floor, 3, 34);
  }
  if (!r.quiet && g.t - (r.sec || -1) >= .5) { r.sec = g.t; const left = Vow.paradeLeft(Date.now()), T = $('#prdT'), s = prdClock(left); if (T && T.textContent !== s) T.textContent = s; if (left <= 0) { paradeStop(); vowTab = 'witness'; showVow(); toast('The parade is over. Thank you for coming!'); return; }
    const w = Math.ceil(r.wishAt + Parade.herWish - g.t), W = $('#prdW'), line = w > 0 ? `Next wish in ${w} s` : prdWishLine(); if (W && W.textContent !== line) { W.textContent = line; W.parentElement?.classList?.toggle?.('wait', w > 0); } }
}
const prdWishLine = () => Parade.falls(Date.now()) || Parade.greets(Date.now()) ? 'Send a wish: lanterns fall for everybody' : 'Send a wish to the pairs';
// the welcome: the ship comes flying in, the three pairs greet one after another
function prdGreet(r, now) { if (r.come === undefined) r.come = Parade.greets(now) ? 0 : 1; r.come = Math.min(1, r.come + .016 / 2.6); if (r.come < 1 || !Parade.greets(now) || r.g.t < (r.hello || 0)) return; r.hello = r.g.t + 11; const i = r.hi = ((r.hi ?? 0) + 1) % r.pairs.length, p = r.pairs[i]; if (!p) return; r.say = { ship: 1, i, text: Parade.welcome[Math.floor(Math.random() * 4)], t: r.g.t }; prdSparks(r, Parade.shipX(r.g) + (r.sp.spot[i][0] - .5) * r.sw, r.sy + r.sh * .25, 16, 190); wowSfx?.('pass'); }
// what comes next, for the line on top
function prdNext(now) {
  const v = S.vow, d = Vow.day(now), at = m => d * 864e5 + m * 6e4 - now; if (Parade.greets(now)) return 'Lanterns in ' + prdClock(at(Vow.lanternAt)); const q = FestQuiz.at(now); if (FestQuiz.today(now)) return 'Quiz in ' + prdClock(q.left - FestQuiz.pre * 1000);
  const p = Pinata.at(v, now); return p.mode === 'wait' ? 'Piñatas in ' + prdClock(p.left) : '';
}
function prdSparks(r, x, y, n, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v * (.35 + Math.random() * .65); r.fx.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .25, t: 0, l: .5 + Math.random() * .5, s: 5 + Math.random() * 7 }); } }
function prdTouch(r, ax, ay, bx, by) {
  const g = r.g; for (const o of Parade.sweep(g, ax, ay, bx, by)) {
    const x = Parade.at(o), got = Vow.lantern(S.vow, o.k === 2, Math.random, id => typeof Unlocks === 'undefined' || Unlocks.open(S, id)), k = got && Object.keys(got)[0]; r.hop = 0;
    r.fx.push({ kind: 'open', x, y: o.y, t: 0, l: .55, z: o.z, g: o.k === 2 }); prdSparks(r, x, o.y, o.k === 2 ? 14 : 8, o.k === 2 ? 200 : 130);
    if (k) { WonderGear.bagAdd(S, k, got[k]); r.dirty = 1; artBitmap('forge-' + k); r.fx.push({ kind: 'item', id: k, n: got[k], x, y: o.y, t: 0, l: 1.25 }); prdGot(r, k, got[k]); wowSfx?.(o.k === 2 ? 'prism' : 'star'); if (S.vow.venue % 6 === 0) { save(); r.dirty = 0; } if (S.vow.venue === Vow.paradeCap) { save(); r.dirty = 0; toast('All ' + Vow.paradeCap + ' presents are yours. The rest is just for fun!'); wowSfx?.('levelup'); } } else wowSfx?.('pass');
  }
}
function prdGot(r, k, n) {
  r.got[k] = (r.got[k] || 0) + n; const N = $('#prdN'); if (N) N.textContent = S.vow.venue; const box = $('#prdG'); if (!box?.append) return; let el = box.querySelector('[data-k="' + k + '"]');
  if (!el) { el = document.createElement('span'); el.dataset.k = k; el.innerHTML = bagIcon(k) + '<b></b>'; el.title = WonderGear.bagItemById[k]?.name || ''; box.append(el); box.hidden = false; } el.querySelector('b').textContent = fmt(r.got[k]);
}
function prdWish(i, own) {
  const r = prdR; if (!r?.g) return; const w = Math.ceil(r.wishAt + Parade.herWish - r.g.t); if (w > 0) return toast('Your next wish in ' + w + ' s');
  r.wishAt = r.g.t; r.say = { me: 1, text: own || Parade.wishes[i], t: r.g.t }; r.hop = 0; Parade.shake(r.g, 'me'); r.sec = -1;
}
function prdOwn() {
  const ban = typeof chatBanNow === 'function' && chatBanNow(); if (ban) return chatBanToast(ban); const left = WonderGear.chatMuteLeft(S); if (left) return toast('Chat is paused for ' + chatMins(left) + ' for rude words.');
  popup(`<div class="vp"><h2>My own words</h2><input id="prdI" class="prd-in" maxlength="36" placeholder="A wish for the pairs" autocomplete="off"><button class="vp-wide" onclick="prdOwnSend()">${denPlain}Send</button></div>`);
}
function prdOwnSend() {
  const t = String($('#prdI')?.value || '').replace(/[<>]/g, '').trim().slice(0, 36); if (!t) return toast('Write something first.');
  if (Profanity.bad(t)) { WonderGear.chatStrike(S); save(); return toast('Not sent: rude words are not allowed.'); } if (Profanity.contact(t)) return toast(Profanity.contactMsg); $('#modal').close(); prdWish(0, t);
}
function prdSay(c, r, x, y, text, al) { const f = r.W < 560 ? 13 : 15; c.globalAlpha = al; c.font = `800 ${f}px WonderRound,Arial,sans-serif`; const w = c.measureText(text).width + f * 1.6; x = Math.max(w / 2 + 6, Math.min(r.W - w / 2 - 6, x)); c.fillStyle = '#fffaf0'; c.strokeStyle = '#d9b46a'; c.lineWidth = 1.2; prdPill(c, x - w / 2, y - f * 2, w, f * 2); c.fillStyle = '#4a3626'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y - f * .95); c.globalAlpha = 1; }
function prdDraw(r) {
  const c = r.c, g = r.g, t = g.t, gl = prdGlow(), im = artBitmap('parade-lanterns'), ok = im?.complete && im.naturalWidth; c.setTransform(r.q, 0, 0, r.q, 0, 0); c.clearRect(0, 0, r.W, r.H); c.imageSmoothingQuality = 'high'; if (r.quake > 0) { const a = Math.min(1, r.quake * 3) * 5 * r.q; c.translate(Math.sin(t * 71) * a / r.q, Math.cos(t * 57) * a / r.q); }
  // during the Festival Quiz (`k`, festquiz.js) the ship stands smaller and higher and carries the banner, the people gather in front
  const pn = r.pk > 0, k = pn ? fqEase(r.pk) : r.fk > 0 ? fqEase(r.fk) : 0, L = k ? pn ? pnLay(r) : fqLay(r) : null, mix = (a, b) => k ? a + (b - a) * k : a, SW = mix(r.sw, L?.sw), SH = mix(r.sh, L?.sh), SY = mix(r.sy, L?.sy), FT = mix(r.feet, L?.feet), FG = mix(r.fig, L?.fig);
  const sx = r.quiet ? r.W / 2 : mix(Parade.shipX(g), r.W / 2) - (r.come < 1 ? Math.pow(1 - r.come, 2) * r.W * 1.1 : 0), bob = Math.sin(t * .8) * 4 * (1 - k * .7), sh = prdShip(r), up = r.up * SH / r.sh; if (sh) c.drawImage(sh, sx - SW / 2, SY + bob - up, SW, SH + up); if (pn) pnDraw(r);
  const name = (x, y, text, col, f) => { c.font = `800 ${f}px WonderRound,Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = f * .24; c.lineJoin = 'round'; c.strokeStyle = '#3a2652dd'; if (r.W <= 560) { const w = c.measureText(text).width / 2 + 5; x = Math.max(w, Math.min(r.W - w, x)); } c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };
  const mate = k && fqMate(r), qs = k ? pn ? pnSpots(r) : fqSpots(r) : null, leap = pn ? (w, h, x) => { const l = pnLeap(r, w); return [Math.sign(r.W / 2 - x) * l[0] * h, -l[1] * h]; } : () => [0, 0], sp = prdSpots(r).map((p, i) => qs?.[i] ? p.map((n, j) => mix(n, qs[i][j])) : p), f = r.W < 560 ? 15 : 18, order = r.guests.slice(0, sp.length).map((p, i) => i).filter(i => !mate || mate.own !== r.guests[i]).sort((a, b) => sp[a][1] - sp[b][1]);
  for (const i of order) { const [x, y, h] = sp[i]; if (!prdShots.has(nbLookKey(r.guests[i].look)) || k === 1 && !qs[i]) continue; c.globalAlpha = k && !qs[i] ? 1 - k : 1; c.fillStyle = 'rgba(58,40,70,.26)'; c.beginPath(); c.ellipse(x, y, h * .2, h * .05, 0, 0, 6.3); c.fill(); { const [lx, ly] = leap(i + 1, h, x); prdFig(c, r.guests[i].look, x + lx, y + ly, h, t); } name(x, y - h - 7, r.guests[i].name + ' AI', '#fff', f); c.globalAlpha = 1; }
  const me = r.mine < 0, mx = me ? pn ? r.W / 2 + k * (pnHero(r) - .5) * r.W : r.W / 2 - k * FG * .22 : sx + (r.sp.spot[r.mine][0] - .5) * SW, my = me ? FT : SY + bob + r.sp.spot[r.mine][1] * SH, mh = me ? FG : r.sp.spot[r.mine][2] * SH * 1.38;
  if (mate && me) { const x = pn ? r.W / 2 + k * (.5 - pnHero(r)) * r.W : r.W / 2 + FG * .4, h = FG * .98, [lx, ly] = leap(0, h, x); if (prdShots.has(nbLookKey(mate.look))) { c.globalAlpha = k; c.fillStyle = 'rgba(58,40,70,.26)'; c.beginPath(); c.ellipse(x, FT, h * .2, h * .05, 0, 0, 6.3); c.fill(); prdFig(c, mate.look, x + lx, FT + ly, h, t); name(x, FT - h - 7, mate.name + ' AI', '#fff', f); c.globalAlpha = 1; } else if (!r.fml) { r.fml = 1; prdLoad(r).then(() => r.fml = 0); } }
  if (me) { const j = r.hop < .42 ? Math.sin(r.hop / .42 * Math.PI) * mh * .07 : 0; c.strokeStyle = '#ffdf8f'; c.lineWidth = 3; c.beginPath(); c.ellipse(mx, my, mh * .34, mh * .085, 0, 0, 6.3); c.stroke(); const [lx, ly] = leap(-1, mh, mx); prdFig(c, prdMineOf(r), mx + lx, my - j + ly, mh, t); name(mx, my - mh - 9 - j, heroNm(), '#ffe9a8', f + 2); }
  const s = r.say; if (s) { const a = t - s.t; if (a < 4.2) { const al = Math.min(1, a * 6, (4.2 - a) * 3), p = s.ship ? [sx + (r.sp.spot[s.i][0] - .5) * SW, Math.max(f * 2 + 8, SY + bob + SH * (r.sp.spot[s.i][1] - r.sp.spot[s.i][2] * 1.38 - (r.pairs[s.i].me ? .09 : .01))) + f + 13] : s.me ? [mx, my - mh] : sp[s.i] && [sp[s.i][0], sp[s.i][1] - sp[s.i][2]]; if (p) prdSay(c, r, p[0], p[1] - f - 13, s.text, al); } else r.say = null; }
  if (ok) for (const o of g.l) { const x = Parade.at(o), z = g.B * o.z * Math.min(1, .3 + o.t * 1.6), G = z * (o.k === 2 ? 2.7 : 2.1), end = Math.min(1, (g.floor - o.y) / 26); c.globalAlpha = Math.max(0, end); c.drawImage(gl, x - G / 2, o.y - G / 2, G, G); c.save(); c.translate(x, o.y); c.rotate(Math.sin(o.t * 1.3 + o.a + .7) * .13); c.drawImage(im, o.k * 384, 0, 384, 384, -z / 2, -z / 2, z, z); c.restore(); } c.globalAlpha = 1; if (pn) pnFront(r);
  for (const p of r.fx) { const u = p.t / p.l;
    if (p.kind === 'open') { const z = g.B * p.z * (1 + u * .5); c.globalAlpha = 1 - u * u; const G = z * 3.2; c.drawImage(gl, p.x - G / 2, p.y - G / 2, G, G); if (ok) c.drawImage(im, 1152, 0, 384, 384, p.x - z / 2, p.y - z / 2, z, z); }
    else if (p.kind === 'item') { const q = artBitmap('forge-' + p.id), z = g.B * .82 * Math.min(1, u * 6), y = p.y - g.B * .95 * (1 - Math.pow(1 - u, 3)) - 8; c.globalAlpha = Math.min(1, (1 - u) * 4); if (q?.complete && q.naturalWidth) c.drawImage(q, p.x - z / 2, y - z / 2, z, z); name(p.x + z * .5, y + z * .42, '+' + p.n, '#fff6d4', 18); }
    else { c.globalAlpha = 1 - u; const z = p.s * 2.2 * (1 - u * .5); c.drawImage(gl, p.x + p.vx * p.t - z / 2, p.y + p.vy * p.t + 90 * p.t * p.t - z / 2, z, z); } } c.globalAlpha = 1;
}
function prdMineOf(r) { return r.me || (r.me = prdMine()); }

// ================================================================================================ FESTIVAL PIER
// (2026-12-28, user: "this picture can stand like a trophy: first, second, third place, in pairs, for a week, as one of the places of the game"; then: "not on the main screen, a platform of its own,
// without the icons") Its own screen `pier`: the terrace of the parade with the ship and the best three pairs of the last Two Wings, until the next ranking closes. Doors: World Map, Two Wings -> Parade.
let pierFrom = 'worldMap';
function pierDay(now = Date.now()) { let d = Vow.period(now); if (now < Vow.closeAt(d)) do d--; while (!Vow.isOpen(d)); return d; }   // the last day whose ranking has closed
function pierNext(now = Date.now()) { const d = Vow.day(now); return Vow.closeAt(Vow.isOpen(d) && now < Vow.closeAt(d) ? d : Vow.day(Vow.next(now))); }
function pierPairs(now = Date.now()) {
  const d = pierDay(now), sh = S.vow ? Vow.roll(S.vow, now).v.sh : null, me = sh && sh.d === d ? { me: true, names: [heroNm(), vwName(sh.p)], who: sh.p, score: sh.s } : null;
  return Vow.board(d, Vow.closeAt(d), me).map(r => r.couple).filter(Boolean).slice(0, 3);
}
const pierWhen = now => new Date(pierNext(now)).toLocaleString('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit' }).replace(/,? (?=\d)/, ' at ');
const pierDate = now => new Date(pierDay(now) * 864e5 + 432e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
function pierOpen(from) { pierFrom = from || 'worldMap'; go('pier'); }
function pierBack() { go(pierFrom); if (pierFrom === 'vow') vowGo('witness'); }
function showPier() {
  if (typeof vowArtVars === 'function') vowArtVars();   // the painted signs
  const now = Date.now();
  $('#main').innerHTML = `<section class="prd-room" style="--prw:url('${artPath('parade-wide')}');--prt:url('${artPath('parade-tall')}')"><canvas id="prdCv" aria-label="The ship of the best pairs"></canvas>
   <div class="prd-top"><b>Festival Pier</b><span>Two Wings, ${pierDate(now)}</span></div>
   <button data-back aria-label="Back" onclick="pierBack()">‹</button>
   <div class="prd-low"><div class="prd-wish"><small>The next pairs come on board on ${pierWhen(now)}</small><button class="fst-b" onclick="pierCheer()">${denPlain}<b>Congratulate</b></button></div></div></section>`;
  prdScene(true);
}
function pierCard() {
  const now = Date.now(), pairs = prdR?.pairs || pierPairs(now), mine = pairs.some(p => p.me);
  popup(`<div class="pir-card"><h2>The best pairs</h2><p>Two Wings, ${pierDate(now)}</p><ol>${pairs.map((p, i) => `<li class="n${i + 1}${p.me ? ' me' : ''}"><b>${i + 1}</b><span>${p.names.map(esc).join(' \u2726 ')}${p.me ? '' : ' <small>AI</small>'}</span><i>${fmt(p.score)}</i></li>`).join('')}</ol>
   <p>${mine ? 'You stand on the ship until' : 'The next pairs come on board on'} ${pierWhen(now)}.</p></div>`);
}
function pierCheer() {
  const r = prdR; if (!r?.g || r.say && r.g.t - r.say.t < 1.5) return; r.at = ((r.at ?? -1) + 1) % r.pairs.length; const p = r.pairs[r.at];
  r.say = { ship: 1, i: r.at, text: `${p.names[p.me ? 1 : 0]}: Thank you!`, t: r.g.t }; r.hop = 0; for (const [x] of r.sp.spot) prdSparks(r, r.W / 2 + (x - .5) * r.sw, r.sy + r.sh * .3, 9, 150); wowSfx?.('prism');
}
// The picture on the Parade page (user 2026-12-29: no second button for the same ship): the ship with the winners of the last time; a tap = the Festival Pier.
async function prdPort() {
  const cv = $('#prdPort'), c = cv?.getContext?.('2d'); if (!c || !cv.clientWidth) return; const q = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight, sp = PRD_SHIP.long, sw = Math.min(W * .97, (H - 6) / (sp.ar * 1.03)), r = { q, sp, sw, sh: sw * sp.ar, pairs: pierPairs() };
  cv.width = Math.round(W * q); cv.height = Math.round(H * q); const draw = () => { if (!cv.isConnected) return; r.ship = null; const s = prdShip(r); if (!s) return; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingQuality = 'high'; c.drawImage(s, (W - sw) / 2, H - 3 - r.sh - r.up, sw, r.sh + r.up); };
  const im = artBitmap(sp.art); if (im && !im.complete) im.addEventListener?.('load', draw, { once: true }); draw();
  for (const l of r.pairs.flatMap((p, i) => prdDuo(p, i))) { const k = nbLookKey(l); if (!cv.isConnected) return; if (!prdShots.has(k)) try { const s = await nbShot(l), g = async u => { if (!u) return null; const i = new Image(); i.src = u; await i.decode(); return i; }; prdShots.set(k, { ...s, im: await g(s.body), wg: await g(s.wing) }); } catch { } }
  draw();
}
