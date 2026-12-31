'use strict';
// Leading the hero on the home screen, and the camera (2026-12-24, user: "so that she can be moved about, like in the dungeon ... with a joystick she becomes more
// alive"; "add a zoom with two fingers"). One finger on the free ground or sky: a tap sends her there, a held or dragged finger is a joystick, a tap on her makes her
// soar once, a tap on another player opens their card. Two fingers: zoom (1-2.6x) and shift the view; zoomed in, the camera follows her. On the ground she runs, above
// the far edge of the stone circle she flies, let go there she hovers a moment and comes down. Drawn by src/live.js; nothing here touches the page. No save, no rules.
const Stroll = {
  stick: 46,           // px of drag for full speed
  near: 1.12,          // the painting stands a little nearer: its round stone lies where she stands
  holdMs: 220, tapPx: 9, zoomMax: 2.6,
  idleMs: 16e3,        // quiet time before she takes a stroll of her own
  // One step: v = velocity eased toward the wish (wx, wy in -1..1; quick, so she answers the finger at once), position kept inside the area g {l, r, t, b, sp}.
  step(p, wx, wy, dt, g) {
    const k = 1 - Math.exp(-dt * 11); p.vx += (wx * g.sp - p.vx) * k; p.vy += (wy * g.sp * .8 - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < g.l) { p.x = g.l; p.vx = Math.max(0, p.vx); } if (p.x > g.r) { p.x = g.r; p.vx = Math.min(0, p.vx); }
    if (p.y < g.t) { p.y = g.t; p.vy = Math.max(0, p.vy); } if (p.y > g.b) { p.y = g.b; p.vy = Math.min(0, p.vy); }
    const v = Math.hypot(p.vx, p.vy) / g.sp; if (Math.abs(p.vx) > g.sp * .12) p.dir = p.vx < 0 ? -1 : 1; p.go += ((v > .1 ? 1 : 0) - p.go) * (1 - Math.exp(-dt * 9)); if (p.go < .004) p.go = 0; return v;
  },
  // Wish toward a point: full speed far away, slowing at the end; [0, 0] = arrived.
  toward(p, tx, ty, g) { const dx = tx - p.x, dy = (ty - p.y) / .8, d = Math.hypot(dx, dy); if (d < g.sp * .02) return [0, 0]; const k = Math.min(1, d / (g.sp * .22)) / d; return [dx * k, dy * k]; },
  ground(y, g) { return Math.max(y, g.floor); },   // where her shadow is: above the far edge of the circle she is in the sky
  scaleAt(y, H) { return 1 + y / H * 2; },         // nearer = bigger (the perspective of the painted floor)
  // Her size where she is (2026-12-26, owner: "at the islands she is three times bigger than the player who stands there"): on the ground the floor's perspective, in the sky she grows smaller with the height,
  // so that beside an island she is as big as whoever stands on it (sizes and heights = LiveFig.isles). g = {left, right, floor, H, B}
  sizeAt(y, g) {
    const k = this.scaleAt(this.ground(y, g), g.H), h = (g.floor - y) / g.B; if (!(h > 0)) return k; const wide = g.right - g.left > g.B * 1.7, a = wide ? [1.44, .56, 2.26, .45] : [1.62, .43, 2.86, .42];
    if (h >= a[0]) return a[1] + (a[3] - a[1]) * Math.min(1, (h - a[0]) / (a[2] - a[0])); const t = h / a[0], e = t * t * (3 - 2 * t); return k + (a[1] - k) * e;
  },
  // Where she comes to rest when nobody leads her in the sky (the user: "she lands on these islands, like a magnet, not somewhere in the middle of the sky"): the nearest island, or the ground when that is nearer.
  // isles = [{id, x, y, h}] in the same px as p; returns [x, y, {id, side}] or null for the ground.
  perch(x, y, isles, g, ride) {
    let best = null, d = (g.floor - y) * 1.1; for (const i of isles || []) { const n = Math.hypot(x - i.x, (y - i.y) * 1.1); if (n < d) { d = n; best = i; } } if (!best) return null;
    const side = best.x > (g.l + g.r) / 2 ? -1 : 1 /* towards the middle, clear of the icons */, off = best.h * (ride || best.ride ? .52 : .33); return [best.x + side * off, best.y + best.h * .02, { id: best.id, side, off }];
  },
  // The camera: never past the edge of the painting.
  view(c, W, H) { c.z = Math.max(1, Math.min(this.zoomMax, c.z)); const w = W / 2 / c.z, h = H / 2 / c.z; c.x = Math.max(w, Math.min(W - w, c.x)); c.y = Math.max(h, Math.min(H - h, c.y)); return c; },
  clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
};
if (typeof globalThis !== 'undefined') globalThis.Stroll = Stroll;

// ================================================================================================ STROLL_UI
const strollFresh = () => ({ x: 0, y: 0, vx: 0, vy: 0, dir: 1, face: 1, go: 0, air: 0, up: 0, lean: 0, sky: 0, jump: -1, t: 0, target: null, on: null, stick: null, self: false, trail: [], pets: [], ex: 0, ey: 0, mark: null });
let strollP = strollFresh(), strollGeo = null, strollQuiet = 0, strollPress = null, strollPinch = null;
const strollCam = { z: 1, x: 0, y: 0, ox: 0, oy: 0, on: false }, strollTouch = new Map();
const strollHud = () => typeof screen !== 'undefined' && screen === 'home' ? document.querySelector('#main .city-hud') : null;
function strollStill() { try { return WowSettings.get().motion === 0; } catch { return false; } }
function strollBusy() { const p = strollP; return !!(strollPress || strollPinch || p.stick || p.target || p.go || p.air || p.jump >= 0 || strollCam.z > 1.001); }
// The size of everything and where she may go, in px of the home screen (once per size; the icons are measured, not guessed).
function strollMeasure(hud) {
  const R = hud.getBoundingClientRect(), W = R.width, H = R.height, box = q => { let l = 1e9, t = 1e9, r = -1e9, b = -1e9; for (const e of hud.querySelectorAll(q)) { const c = e.getBoundingClientRect(); if (c.width > 1) { l = Math.min(l, c.left - R.left); t = Math.min(t, c.top - R.top); r = Math.max(r, c.right - R.left); b = Math.max(b, c.bottom - R.top); } } return r < 0 ? null : [l, t, r, b]; };
  const li = box('.city-left-events .city-icon'), ri = box('.city-extra .city-icon'), low = box('.city-chat'), left = Math.min(W * (W <= 560 ? .5 : .42) /* a phone: she stands clear of the icons (2026-12-30) */, li ? li[2] : W * .2), right = Math.max(W * .58, ri ? ri[0] : W * .82), ride = !!currentMount(), Bi = Math.min(H * .20, W * .40), B = Bi * (ride && W <= 560 ? .8 : 1) /* a phone: the mount fits between the icons too */, x0 = W <= 560 ? Math.min((left + right) / 2, W * .6) : (left + right) / 2, y0 = Math.max(H * .655, Math.min(H * (W <= 560 ? .79 : .745), (low ? low[1] : H * .8) - H * .035)) /* she stands low, the sky above her is for the others (2026-12-31) */, in_ = B * (ride ? .30 : .05);
  if (!strollCam.x) { strollCam.x = W / 2; strollCam.y = H / 2; try { strollCam.z = Stroll.clamp(+localStorage.getItem('wow-zoom') || 1, 1, Stroll.zoomMax); } catch { } }
  return { W, H, B, Bi, x0, y0, left, right, sp: B * 1.55, l: left + in_ - x0, r: right - in_ - x0, floor: -H * .045, t: Math.min(-H * .05, H * .13 + B * (ride ? 1.35 : 1.05) - y0, -Bi * (W <= 560 ? 3.15 : 2.6)), b: Stroll.clamp((low ? low[1] : H * .76) - B * .14 - y0, H * .02, H * .11) };
}
// One picture's worth of movement (called by scTick before drawing).
function strollStep(dt) {
  const p = strollP, g = strollGeo, ride = !!currentMount(); p.t += dt; let w = [0, 0]; if (p.stick) w = p.stick; else if (p.target) { w = Stroll.toward(p, p.target[0], p.target[1], g); if (!w[0] && !w[1]) p.target = null; }
  const isles = (sc.isles || []).map(i => ({ ...i, x: i.x - g.x0, y: i.y - g.y0 })); if (p.stick) p.on = null; if (p.on) { const i = isles.find(i => i.id === p.on.id); if (!i) { p.on = null; p.target = null; } else { const at = [i.x + p.on.side * p.on.off, i.y + i.h * .02]; if (p.target && Math.hypot(at[0] - p.x, at[1] - p.y) > g.B * .07) p.target = at; else { p.target = null; const m = 1 - Math.exp(-dt * 7); p.x += (at[0] - p.x) * m; p.y += (at[1] - p.y) * m; p.vx = p.vy = 0; if (p.self && (p.sky += dt) > 14) { p.sky = 0; p.on = null; p.target = [0, 0]; } } } }
  if (!p.stick && !p.target && !p.on && p.y < g.floor - 1) { p.sky += dt; if (p.sky > .12) { p.sky = 0; strollLand(p.x, p.y); } } else if (p.stick) p.sky = 0;
  Stroll.step(p, w[0], w[1], dt, g); if (p.jump >= 0) { p.jump += dt / 1.1; if (p.jump >= 1) p.jump = -1; } const sheets = ride ? sc.fig?.rider : typeof mvLook === 'function' && mvLook();
  const aloft = p.y < g.floor - 1 && !(p.on && !p.target) || p.jump >= 0 || !sheets && !ride && p.go > .3; p.air += ((aloft ? 1 : 0) - p.air) * (1 - Math.exp(-dt * (aloft ? 6 : 4))); if (!aloft && p.air < .004) p.air = 0;
  const still = strollStill(); p.up = (still ? 0 : g.B * p.air * (ride ? .02 : .07 + .012 * Math.sin(p.t * 2.4))) * (sheets ? Stroll.clamp((g.floor - p.y) / (g.B * .15), 0, 1) : 1) + (p.jump >= 0 ? Math.sin(p.jump * Math.PI) ** 1.4 * g.B * (ride ? .25 : .55) : 0); p.lean = still ? 0 : Stroll.clamp(p.vx / g.sp, -1, 1) * .22;
  p.face = p.dir;   // a side view turns round at once, as in every 2D game
  p.trail.push([p.t, p.x, p.y]); while (p.trail.length > 90) p.trail.shift(); const e = 1 - Math.exp(-dt * 6); p.ex += (p.x - p.ex) * e; p.ey += (p.y - p.ey) * e;
  // pets: at her side when she stands, behind her on the way, never over the round buttons
  const S0 = ride ? [[-1.05, .02], [1.05, .02], [-.45, .30]] : [[-.74, .02], [.74, .02], [-.36, .26]], S1 = [[-.85, .03], [-1.25, -.05], [-.55, .20]];
  for (let i = 0; i < 3; i++) { const a = p.pets[i] ||= { x: p.x + S0[i][0] * g.B, y: S0[i][1] * g.B, dir: 1, go: 0, vx: 0 }, at = p.trail.find(q => q[0] >= p.t - .12 - i * .09) || [0, p.x, p.y], u = p.go, tx = Stroll.clamp(at[1] + g.B * (S0[i][0] * (1 - u) + S1[i][0] * p.dir * u), g.left + g.B * (g.W <= 560 ? .2 : .1) - g.x0, g.right - g.B * .1 - g.x0), ty = Math.min(g.b + g.B * .06, Math.max(at[2], g.floor) + g.B * (S0[i][1] * (1 - u) + S1[i][1] * u)), m = 1 - Math.exp(-dt * 6.5), dx = (tx - a.x) * m, dy = (ty - a.y) * m; a.x += dx; a.y += dy; const v = Math.hypot(dx, dy) / dt / g.sp; if (Math.abs(dx) / dt > g.sp * .14) a.dir = dx < 0 ? -1 : 1; else if (!u && v < .05) a.dir = 1; a.go += ((v > .12 ? 1 : 0) - a.go) * (1 - Math.exp(-dt * 8)); }
  // the camera: zoomed in it goes with her, a two-finger shift stays until she moves again
  const c = strollCam; if (!strollPinch) { if (p.go > .3 && c.z > 1.01) { c.ox *= 1 - Math.min(1, dt * 2); c.oy *= 1 - Math.min(1, dt * 2); } const f = 1 - Math.exp(-dt * 5); c.x += (g.x0 + p.x + c.ox - c.x) * f; c.y += (g.y0 + p.y - g.B * .55 + c.oy - c.y) * f; } Stroll.view(c, g.W, g.H); if (c.on !== c.z > 1.04) { c.on = c.z > 1.04; strollZoomPill(); }
  if (!strollBusy() && !p.on && Math.hypot(p.x, p.y) < g.B * .06) { p.x *= .9; p.y *= .9; p.dir = 1; }
  if (p.stick || p.target && !p.self) strollQuiet = Date.now();
}
// She flies to the island nearest to this point (or down to the ground) and stays there beside the player until she is led away.
function strollLand(x, y) {
  const g = strollGeo, p = strollP, at = Stroll.perch(x, y, (sc.isles || []).map(i => ({ ...i, x: i.x - g.x0, y: i.y - g.y0 })), g, !!currentMount()); p.sky = 0; p.on = at ? at[2] : null; p.target = at ? [at[0], at[1]] : [Stroll.clamp(x * .85, g.l, g.r), g.b * .3]; return p.target;
}
function strollReset() { strollP = strollFresh(); strollPress = strollPinch = null; strollTouch.clear(); }
// A small button while the view is zoomed: back to the whole picture.
function strollZoomPill() { const hud = strollHud(); if (!hud) return; let e = hud.querySelector('.sc-zoom'); if (!strollCam.on) { e?.remove(); return; } if (!e) { e = document.createElement('button'); e.className = 'sc-zoom'; e.setAttribute('aria-label', 'Show the whole place'); e.innerHTML = (typeof denPlain === 'string' ? denPlain : '') + '<b>⤢</b>'; e.onclick = () => { Object.assign(strollCam, { z: 1, ox: 0, oy: 0 }); strollZoomKeep(); }; hud.appendChild(e); } }
function strollZoomKeep() { try { localStorage.setItem('wow-zoom', strollCam.z.toFixed(2)); } catch { } }
const strollWorld = (x, y) => { const c = strollCam, g = strollGeo; return [(x - g.W / 2) / c.z + c.x, (y - g.H / 2) / c.z + c.y]; };
function strollDown(ev) {
  if (ev.button > 0 || !ev.target?.closest) return; const hud = strollHud(); if (!hud?.classList.contains('sc') || !hud.contains(ev.target) || !strollGeo) return; strollQuiet = Date.now();
  if (ev.target.closest('button,a,input,.nt-list,.city-chat,.city-drawer,.hm-pop,.city-wallet,.city-rush,.city-preview,.city-dock,.chat-sheet,.herald')) return;
  const H = hud.getBoundingClientRect(), x = ev.clientX - H.left, y = ev.clientY - H.top; strollTouch.set(ev.pointerId, [x, y]);
  if (strollTouch.size === 2) { if (strollPress) clearTimeout(strollPress.hold); strollPress = null; strollP.stick = null; const [a, b] = [...strollTouch.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; strollPinch = { d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), z: strollCam.z, at: strollWorld(mx, my) }; return; }
  if (strollTouch.size > 2 || strollPress) return; const me = strollPress = { id: ev.pointerId, x, y, dx: 0, dy: 0, t: Date.now(), on: false }; me.hold = setTimeout(() => { if (strollPress === me) me.on = true; }, Stroll.holdMs);
}
function strollMove(ev) {
  if (!strollTouch.has(ev.pointerId)) return; const hud = strollHud(); if (!hud || !strollGeo) { strollUp(ev, true); return; } const H = hud.getBoundingClientRect(), x = ev.clientX - H.left, y = ev.clientY - H.top; strollTouch.set(ev.pointerId, [x, y]);
  if (strollPinch) { if (strollTouch.size < 2) return; const [a, b] = [...strollTouch.values()], g = strollGeo, c = strollCam, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; c.z = Stroll.clamp(strollPinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / strollPinch.d, 1, Stroll.zoomMax); c.x = strollPinch.at[0] - (mx - g.W / 2) / c.z; c.y = strollPinch.at[1] - (my - g.H / 2) / c.z; Stroll.view(c, g.W, g.H); c.ox = c.x - g.x0 - strollP.x; c.oy = c.y - g.y0 - strollP.y + g.B * .55; return; }
  const me = strollPress; if (!me || ev.pointerId !== me.id) return; const dx = x - me.x, dy = y - me.y, d = Math.hypot(dx, dy); if (!me.on && d < Stroll.tapPx) return; me.on = true;
  const f = Math.min(1, d / Stroll.stick), n = d || 1; me.dx = dx / n * f * Stroll.stick; me.dy = dy / n * f * Stroll.stick; strollP.target = null; strollP.self = false; const e = f < .15 ? 0 : Math.min(1, .35 + f * .75); strollP.stick = [dx / n * e, dy / n * e];
}
function strollUp(ev, off) {
  if (!strollTouch.delete(ev.pointerId)) return; if (strollPinch) { if (strollTouch.size < 2) { strollPinch = null; strollTouch.clear(); strollZoomKeep(); } return; }
  const me = strollPress; if (!me || !off && ev.pointerId !== me.id) return; clearTimeout(me.hold); strollPress = null; if (!off) strollHint(true); strollP.stick = null; strollQuiet = Date.now(); if (me.on || off || ev.type === 'pointercancel') return;
  const g = strollGeo, p = strollP; if (!g) return; const [x, y] = strollWorld(me.x, me.y), hit = q => x > q[0] && x < q[2] && y > q[1] && y < q[3], k = Stroll.sizeAt(p.y, g), hx = g.x0 + p.x, fy = g.y0 + p.y, H = g.B * k * (currentMount() ? 1.3 : 1);
  if (Math.abs(x - hx) < H * (currentMount() ? .4 : .2) && y < fy + 6 && y > fy - H * 1.02) { if (p.jump < 0) p.jump = 0; return; } const h = [...(sc.hits || [])].reverse().find(e => hit(e.box)); if (h) { h.act(); return; }
  p.self = false; p.on = null; p.target = [Stroll.clamp(x - g.x0, g.l, g.r), Stroll.clamp(y - g.y0, g.t, g.b)]; if (p.target[1] < g.floor - 1) strollLand(p.target[0], p.target[1]); p.mark = [g.x0 + p.target[0], g.y0 + p.target[1], sc.t];
}
// Quiet for a while: a short run of her own, then back to her place.
function strollIdle() {
  const hud = strollHud(), p = strollP, g = strollGeo; if (!hud || !g || !sc.gl || document.hidden || strollPress || strollPinch || p.target || Date.now() - strollQuiet < Stroll.idleMs) return;
  if (p.on || document.querySelector('#modal')?.open || document.querySelector('.chat-sheet.over,#wowIdle') || (typeof tutActive === 'function' && tutActive()) || strollStill() || !motionAllowed()) return;
  p.self = true; p.target = Math.hypot(p.x, p.y) > g.B * .1 ? [0, 0] : [(Math.random() < .5 ? g.l : g.r) * (.5 + Math.random() * .4), Math.random() < .35 ? g.t * .7 : g.b * Math.random() * .8]; strollQuiet = Date.now() - (p.target[0] || p.target[1] ? Stroll.idleMs - 5000 : 0); strollHint();
}
// Once per device, with her first stroll: how to lead her.
function strollHint(done) { try { if (localStorage.getItem('wow-stroll-hint2')) return; localStorage.setItem('wow-stroll-hint2', '1'); if (!done) toast('Tap: ' + heroNm() + ' goes there. Drag: steer. Two fingers: zoom.'); } catch { } }
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  strollQuiet = Date.now();
  document.addEventListener?.('pointerdown', strollDown); window.addEventListener('pointermove', strollMove); window.addEventListener('pointerup', strollUp); window.addEventListener('pointercancel', strollUp);
  document.addEventListener?.('touchmove', ev => { if (strollTouch.size && ev.cancelable) ev.preventDefault(); }, { passive: false }); for (const n of ['gesturestart', 'gesturechange']) document.addEventListener?.(n, ev => { if (strollHud()) ev.preventDefault(); }, { passive: false });
  document.addEventListener?.('wheel', ev => { const hud = strollHud(); if (!hud?.classList.contains('sc') || !strollGeo || ev.target !== sc.cv && ev.target !== hud) return; ev.preventDefault(); const H = hud.getBoundingClientRect(), g = strollGeo, c = strollCam, x = ev.clientX - H.left, y = ev.clientY - H.top, w = strollWorld(x, y); c.z = Stroll.clamp(c.z * Math.exp(-ev.deltaY * .0015), 1, Stroll.zoomMax); c.x = w[0] - (x - g.W / 2) / c.z; c.y = w[1] - (y - g.H / 2) / c.z; Stroll.view(c, g.W, g.H); c.ox = c.x - g.x0 - strollP.x; c.oy = c.y - g.y0 - strollP.y + g.B * .55; strollZoomKeep(); }, { passive: false });
  if (typeof setInterval === 'function') setInterval(() => { if (typeof screen === 'undefined' || screen !== 'home') { if (strollP.x || strollP.y) strollReset(); strollQuiet = Date.now(); return; } strollIdle(); }, 1500);
}
