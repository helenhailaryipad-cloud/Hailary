'use strict';
// Leading the hero on the home screen (2026-12-24, user: "so that she can be moved about somehow, like in the dungeon ... with a joystick she becomes more alive").
// Press anywhere on the free ground or sky: a tap sends her there, a held or dragged finger shows a small joystick under it, a tap on her makes her soar up once.
// Second look (same day, user: "like some children's pop-up book"): no hops and no mirrored card any more. She FLIES: takes off, glides with weight (slow to
// start, slow to stop), up into the sky too, and glides down to the stone circle when she is let go; her shadow stays on the ground, the scene behind her
// shifts a little like a camera, and the figure itself bends (src/live.js). A mount runs. Pets glide after her. Only pictures move: no save, no rules.
const Stroll = {
  speed: .42,          // screen widths a second
  stick: 46,           // px of drag for full speed
  holdMs: 220, tapPx: 9,
  idleMs: 13e3,        // quiet time before she takes a stroll of her own
  // One step of the movement: v = velocity eased toward the wish (wx, wy in -1..1), position kept inside the area.
  step(p, wx, wy, dt, W, area) {
    const k = 1 - Math.exp(-dt * 3.8), sp = this.speed * W; p.vx += (wx * sp - p.vx) * k; p.vy += (wy * sp * .72 - p.vy) * k;
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < area.l) { p.x = area.l; p.vx = Math.max(0, p.vx); } if (p.x > area.r) { p.x = area.r; p.vx = Math.min(0, p.vx); }
    if (p.y < area.t) { p.y = area.t; p.vy = Math.max(0, p.vy); } if (p.y > area.b) { p.y = area.b; p.vy = Math.min(0, p.vy); }
    const v = Math.hypot(p.vx, p.vy) / sp; if (Math.abs(p.vx) > sp * .12) p.dir = p.vx < 0 ? -1 : 1; p.go += ((v > .12 ? 1 : 0) - p.go) * (1 - Math.exp(-dt * 6)); if (p.go < .004) p.go = 0; return v;
  },
  // Wish toward a point: full speed far away, slowing at the end; [0, 0] = arrived.
  toward(p, tx, ty, W) { const dx = tx - p.x, dy = (ty - p.y) / .72, d = Math.hypot(dx, dy); if (d < W * .008) return [0, 0]; const k = Math.min(1, d / (W * .16)) / d; return [dx * k, dy * k]; },
  ground(y, g) { return Math.max(y, g.floor); },   // where her shadow is: above the far edge of the circle she is in the sky
  scaleAt(y, body) { return 1 + y / body * .5; },    // nearer = bigger (the perspective of the painted floor)
  clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
};
if (typeof globalThis !== 'undefined') globalThis.Stroll = Stroll;

// ================================================================================================ STROLL_UI
const strollFresh = () => ({ x: 0, y: 0, vx: 0, vy: 0, dir: 1, face: 1, go: 0, air: 0, sky: 0, jump: -1, t: 0, target: null, stick: null, self: false, trail: [], pets: {} });
let strollP = strollFresh(), strollGeo = null, strollRaf = 0, strollLast = 0, strollQuiet = 0, strollPress = null;
const strollHud = () => screen === 'home' ? document.querySelector('#main .city-hud') : null;
function strollStill() { try { return WowSettings.get().motion === 0; } catch { return false; } }
function strollReset() { if (strollRaf) cancelAnimationFrame(strollRaf); strollRaf = 0; strollP = strollFresh(); strollStickShow(null); strollPaint(); }
// What can move, and where: between the icon columns, from the far edge of the stone circle to just above the round buttons. Measured at rest.
function strollMeasure(hud) {
  const hero = hud.querySelector('.city-hero'); if (!hero || !hero.offsetHeight) return null;
  const H = hud.getBoundingClientRect(), box = q => { let l = 1e9, t = 1e9, r = -1e9, b = -1e9; for (const e of hud.querySelectorAll(q)) { const c = e.getBoundingClientRect(); if (c.width > 1) { l = Math.min(l, c.left - H.left); t = Math.min(t, c.top - H.top); r = Math.max(r, c.right - H.left); b = Math.max(b, c.bottom - H.top); } } return r < 0 ? null : [l, t, r, b]; };
  const W = H.width, cx = hero.offsetLeft + hero.offsetWidth / 2, feet = hero.offsetTop + hero.offsetHeight * .98, body = hero.offsetHeight * .92, ride = hero.classList.contains('riding'), half = Math.min(W * (ride ? .225 : .12), body * (ride ? .56 : .28));
  const left = box('.city-left-events .city-icon'), right = box('.city-jobs,.city-extra .city-icon'), low = box('.city-quick>*');
  const floor = low ? low[1] : H.height * .76, petB = [...hud.querySelectorAll('.city-pet')].map(e => floor - (e.offsetTop + e.offsetHeight) + body * .02);   // pets never run over the round buttons and the task line
  return { W, cx, petB, feet, body, ride, wings: !ride && !!hero.querySelector('.hl-wings,.wf-set,.winged-portrait'),
    l: Math.min(-W * .07, (left ? left[2] : W * .15) + half - cx), r: Math.max(W * .07, (right ? right[0] : W * .85) - half - cx), floor: -body * .1, t: -Math.min(body * (ride ? .34 : .62), feet - body * 1.02 - H.height * .15), b: Math.max(body * .06, Math.min(body * .32, floor - feet - body * .03)) };
}
function strollParts(hud) { return { hero: hud.querySelector('.city-hero'), wings: hud.querySelector('.city-wings.riding'), id: hud.querySelector('.city-id'), elf: hud.querySelector('.fx-elf'), steps: hud.querySelector('.home-steps'), pets: [...hud.querySelectorAll('.city-pet')] }; }
// Write the position into the page: only translate / scale / rotate, so every animation of hers goes on.
function strollPaint() {
  const hud = strollHud(); if (!hud?.querySelector) return; const p = strollP, g = strollGeo, q = strollParts(hud); if (!q.hero) return;
  const rest = !p.x && !p.y && !p.go && p.jump < 0 && p.air < .004 && p.face === 1, set = (e, t, s, r, o) => { if (!e) return; e.style.translate = t || ''; e.style.scale = s || ''; e.style.rotate = r || ''; if (o) e.style.transformOrigin = o; };
  if (rest || !g) { set(q.hero); q.hero.classList.remove('up'); if (!q.hero.classList.contains('riding')) q.hero.style.transformOrigin = ''; set(q.wings); set(q.id); set(q.elf); set(q.steps); if (q.steps) q.steps.style.opacity = ''; for (const e of q.pets) set(e); strollShade(hud, g); hud.style.setProperty('--camx', '0px'); hud.style.setProperty('--camy', '0px'); return; }
  const gy = Stroll.ground(p.y, g), k = Stroll.scaleAt(gy, g.body), still = strollStill(), sp = Stroll.speed * g.W, vx = Stroll.clamp(p.vx / sp, -1, 1), vy = Stroll.clamp(p.vy / sp, -1, 1);
  let up = 0, lean = 0; if (!still) { up = g.body * (p.air * (g.ride ? .02 : .075) + p.air * Math.sin(p.t * 2.4) * (g.ride ? .004 : .010)); lean = vx * (g.ride ? 2.5 : 15) + (g.ride ? vy * 5 * p.face : 0); }
  const run = typeof mvReady === 'function' && !!mvReady(); if (run && !still) { const low = Stroll.clamp((g.floor - p.y) / (g.body * .1), 0, 1); up *= low; lean *= p.go > .3 ? .25 : low; }   // painted run: her feet are on the ground, the frames do the leaning
  if (p.jump >= 0) up += Math.sin(Math.min(1, p.jump) * Math.PI) ** 1.4 * g.body * (g.ride ? .13 : .24);
  if (g.ride) up += (1 - Math.abs(p.face)) * g.body * .035;
  up *= k; const f = (p.face < 0 ? -1 : 1) * (.84 + .16 * Math.abs(p.face)), pos = `${p.x.toFixed(1)}px ${(p.y - up).toFixed(1)}px`, sc = `${(k * f).toFixed(4)} ${k.toFixed(4)}`, ro = lean.toFixed(2) + 'deg';
  q.hero.classList.add('up'); set(q.hero, pos, sc, ro, g.ride ? '' : '50% 97%'); set(q.wings, pos, sc, ro); strollShade(hud, g, p, gy, k, gy - p.y + up);
  hud.style.setProperty('--camx', (-p.x * .055).toFixed(1) + 'px'); hud.style.setProperty('--camy', (-(p.y - up) * .045).toFixed(1) + 'px');
  const top = (k - 1) * g.body; set(q.id, `${p.x.toFixed(1)}px ${(p.y - top - up).toFixed(1)}px`);
  set(q.elf, `${p.x.toFixed(1)}px ${(p.y - top * .6 - up * .6).toFixed(1)}px`); set(q.steps, `${p.x.toFixed(1)}px ${gy.toFixed(1)}px`); if (q.steps) q.steps.style.opacity = String(Math.max(0, 1 - Math.max(p.go, p.air) * 1.6));
  q.pets.forEach((e, i) => { const a = p.pets[i]; if (!a) return; const pk = Stroll.scaleAt(a.y, g.body), fl = still ? 0 : a.go * e.offsetHeight * (.10 + .035 * Math.sin(p.t * 5 + i * 2.1)); e.style.transformOrigin = '50% 100%'; set(e, `${a.x.toFixed(1)}px ${(a.y - fl).toFixed(1)}px`, pk.toFixed(4), (a.go * Stroll.clamp((a.vx || 0) / sp, -1, 1) * 9).toFixed(2) + 'deg'); });
}
// Her shadow: on the ground under her, smaller and fainter the higher she flies.
function strollShade(hud, g, p, gy = 0, k = 1, high = 0) {
  let e = hud.querySelector('.strl-shade'); if (!g) { e?.remove(); return; } if (!e) { e = document.createElement('div'); e.className = 'strl-shade'; e.setAttribute('aria-hidden', 'true'); hud.appendChild(e); }
  const h = Math.min(1, high / g.body / .7), w = g.body * (g.ride ? .92 : .42) * k * (1 - h * .45), x = g.cx + (p?.x || 0) + (g.ride ? 0 : g.body * .01), y = g.feet + gy; Object.assign(e.style, { width: w + 'px', height: w * (g.ride ? .17 : .24) + 'px', left: x - w / 2 + 'px', top: y - w * (g.ride ? .10 : .13) + 'px', opacity: String(+(.62 - h * .36).toFixed(3)) });
}
// Her wings beat faster while she is on the way.
function strollBeat(hud, fast) { try { for (const a of hud.getAnimations({ subtree: true })) if (/^(hero-wings|wf-c[lr])$/.test(a.animationName || '')) a.playbackRate = fast ? 2.4 : 1; } catch { } }
function strollGo() { if (strollRaf || !strollHud()) return; strollLast = 0; strollGeo ||= strollMeasure(strollHud()); if (!strollGeo) return; strollBeat(strollHud(), true); strollRaf = requestAnimationFrame(strollTick); }
function strollTick(now) {
  strollRaf = 0; const hud = strollHud(), p = strollP, g = strollGeo; if (!hud || !g) return; const dt = Math.min(.05, strollLast ? (now - strollLast) / 1000 : .016); strollLast = now; p.t += dt;
  let w = [0, 0]; if (p.stick) w = p.stick; else if (p.target) { w = Stroll.toward(p, p.target[0], p.target[1], g.W); if (!w[0] && !w[1]) p.target = null; }
  if (!p.stick && !p.target && p.y < g.floor - 1) { p.sky += dt; if (p.sky > 1.1) { p.sky = 0; p.target = [p.x * .8, g.b * .25]; w = Stroll.toward(p, p.target[0], p.target[1], g.W); } } else if (p.stick) p.sky = 0;   // let go in the sky: she hovers a moment, then glides down
  Stroll.step(p, w[0], w[1], dt, g.W, g); if (p.jump >= 0) { p.jump += dt / 1.15; if (p.jump >= 1) p.jump = -1; }
  const aloft = p.go > .3 || p.y < g.floor - 1 || p.jump >= 0; p.air += ((aloft ? 1 : 0) - p.air) * (1 - Math.exp(-dt * (aloft ? 5 : 3.2))); if (!aloft && p.air < .004) p.air = 0;
  if (g.ride) { const d = p.dir; p.face += Stroll.clamp(d - p.face, -dt * 9, dt * 9); if (Math.abs(p.face - d) < .02) p.face = d; } else p.face = 1;   // only a mount turns round, in one quick bound
  p.trail.push([p.t, p.x, p.y]); while (p.trail.length > 90) p.trail.shift();
  let busy = !!p.stick || !!p.target || p.go > 0 || p.air > 0 || p.jump >= 0 || p.face !== (g.ride ? p.dir : 1) || Math.hypot(p.vx, p.vy) > 1;
  // pets: where she was a moment ago, each a little later than the one before
  hud.querySelectorAll('.city-pet').forEach((e, i) => { const a = p.pets[i] ||= { x: 0, y: 0, dir: 1, go: 0 }, late = .22 + i * .13, low = g.petB[i] === undefined ? 1e9 : g.petB[i] < 0 ? g.petB[i] * Math.min(1, Math.abs(p.x) / (g.W * .06)) : g.petB[i], at = p.trail.find(q => q[0] >= p.t - late) || [0, p.x, p.y], m = 1 - Math.exp(-dt * 5), dx = (at[1] - a.x) * m, dy = (Math.min(Math.max(at[2], g.floor), low) - a.y) * m; a.x += dx; a.y += dy; a.vx = dx / dt; const v = Math.hypot(dx, dy) / dt / (Stroll.speed * g.W); if (Math.abs(dx) / dt > g.W * .05) a.dir = dx < 0 ? -1 : 1; a.go += ((v > .1 ? 1 : 0) - a.go) * (1 - Math.exp(-dt * 8)); if (a.go > .02 || Math.hypot(p.x - a.x, Math.min(Math.max(p.y, g.floor), low) - a.y) > .6) busy = true; else a.go = 0; });
  if (!busy) { p.vx = p.vy = 0; const home = Math.hypot(p.x, p.y) < g.W * .012; if (home) { p.x = p.y = 0; p.dir = p.face = 1; p.pets = {}; } strollBeat(hud, false); strollPaint(); strollQuiet = Date.now(); p.self = false; return; }
  strollPaint(); strollRaf = requestAnimationFrame(strollTick);
}
function strollStickShow(at, dx = 0, dy = 0) {
  let e = document.querySelector('.strl-stick'); if (!at) { e?.remove(); return; }
  const hud = strollHud(); if (!hud) return; if (!e) { e = document.createElement('div'); e.className = 'strl-stick'; e.innerHTML = '<i></i>'; hud.appendChild(e); }
  e.style.left = at[0] + 'px'; e.style.top = at[1] + 'px'; e.firstChild.style.translate = `${dx}px ${dy}px`;
}
function strollMark(hud, x, y) { hud.querySelector('.strl-mark')?.remove(); const e = document.createElement('div'); e.className = 'strl-mark'; e.style.left = x + 'px'; e.style.top = y + 'px'; hud.appendChild(e); setTimeout(() => e.remove(), 700); }
function strollDown(ev) {
  if (strollPress || ev.button > 0 || !ev.target?.closest) return; const hud = strollHud(); if (!hud || !hud.contains(ev.target)) return; strollQuiet = Date.now();
  if (ev.target.closest('button,a,input,.city-nb .nb-one,.city-chat,.city-drawer,.hm-pop,.city-wallet,.city-rush,.city-preview,.city-dock,.chat-sheet,.herald')) return;
  strollGeo ||= strollMeasure(hud); if (!strollGeo) return; const H = hud.getBoundingClientRect(); strollPress = { id: ev.pointerId, x: ev.clientX - H.left, y: ev.clientY - H.top, t: Date.now(), on: false };
  const me = strollPress; me.hold = setTimeout(() => { if (strollPress === me && !me.on) { me.on = true; strollStickShow([me.x, me.y]); } }, Stroll.holdMs);
}
function strollMove(ev) {
  const me = strollPress; if (!me || ev.pointerId !== me.id) return; const hud = strollHud(); if (!hud) { strollUp(ev, true); return; }
  const H = hud.getBoundingClientRect(); let dx = ev.clientX - H.left - me.x, dy = ev.clientY - H.top - me.y; const d = Math.hypot(dx, dy); if (!me.on && d < Stroll.tapPx) return; me.on = true;
  const f = Math.min(1, d / Stroll.stick), n = d || 1; strollP.target = null; strollP.self = false; strollP.stick = d < 6 ? [0, 0] : [dx / n * f, dy / n * f]; strollStickShow([me.x, me.y], dx / n * f * Stroll.stick, dy / n * f * Stroll.stick); strollGo();
}
function strollUp(ev, off) {
  const me = strollPress; if (!me || !off && ev.pointerId !== me.id) return; clearTimeout(me.hold); strollPress = null; strollStickShow(null); if (!off) strollHint(true); strollP.stick = null; strollQuiet = Date.now(); if (me.on || off || ev.type === 'pointercancel') return;
  const hud = strollHud(), g = strollGeo, p = strollP; if (!hud || !g) return; const hx = g.cx + p.x, k = Stroll.scaleAt(Stroll.ground(p.y, g), g.body), fy = g.feet + p.y;
  if (Math.abs(me.x - hx) < g.body * k * (g.ride ? .4 : .17) && me.y < fy + 6 && me.y > fy - g.body * k * 1.02) { if (p.jump < 0) p.jump = 0; strollGo(); return; }   // a tap on her: a jump
  p.self = false; p.target = [Stroll.clamp(me.x - g.cx, g.l, g.r), Stroll.clamp(me.y - g.feet, g.t, g.b)]; strollMark(hud, g.cx + p.target[0], g.feet + p.target[1]); strollGo();
}
// Quiet for a while: a short stroll of her own, then back to her place (she never stays in front of an icon).
function strollIdle() {
  const hud = strollHud(), p = strollP; if (!hud || !hud.offsetHeight || document.hidden || strollPress || strollRaf || Date.now() - strollQuiet < Stroll.idleMs) return;
  if (document.querySelector('#modal')?.open || document.querySelector('.chat-sheet.over,.nb-say,#wowIdle') || (typeof tutActive === 'function' && tutActive()) || strollStill() || !motionAllowed()) return;
  strollGeo ||= strollMeasure(hud); const g = strollGeo; if (!g) return; p.self = true;
  p.target = p.x || p.y ? [0, 0] : [(Math.random() < .5 ? g.l : g.r) * (.35 + Math.random() * .4), g.b * Math.random() * .6]; strollGo(); strollHint();
}
// Once per device, with her first stroll: how to lead her.
function strollHint(done) { try { if (localStorage.getItem('wow-stroll-hint')) return; localStorage.setItem('wow-stroll-hint', '1'); if (!done) toast('Tap anywhere: ' + heroNm() + ' flies there. Hold and drag to steer.'); } catch { } }
// home() was drawn again: the same place, fresh measures. Any other screen: back to her usual place.
function strollHome() { if (typeof document === 'undefined' || typeof document.querySelector !== 'function') return; const hud = strollHud(); if (!hud?.getBoundingClientRect || !hud.offsetHeight) return; strollGeo = strollMeasure(hud); strollPaint(); if (typeof lfgStart === 'function') lfgStart(); if (strollRaf) strollBeat(hud, true); else if (strollP.air > 0 || strollP.go > 0 || strollP.y < (strollGeo?.floor ?? 0)) strollGo(); }
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  strollQuiet = Date.now();
  document.addEventListener?.('pointerdown', strollDown); window.addEventListener('pointermove', strollMove); window.addEventListener('pointerup', strollUp); window.addEventListener('pointercancel', strollUp);
  document.addEventListener?.('touchmove', ev => { if (strollPress && ev.cancelable) ev.preventDefault(); }, { passive: false });
  window.addEventListener('resize', () => { strollReset(); strollGeo = null; });
  if (typeof setInterval === 'function') setInterval(() => { if (screen !== 'home') { if (strollP.x || strollP.y || strollRaf) strollReset(); strollQuiet = Date.now(); return; } strollIdle(); }, 1500);
}
