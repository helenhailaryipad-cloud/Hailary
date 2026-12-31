// The battle of the Sky Arena (2026-12-31, user: "two stand there, one throws a little ball, the other throws a little ball"). One canvas: blades and hammers run up and strike with their painted
// strokes, bow, staff and book stay back and shoot; every fourth attack is the skill of the class. The blows themselves are those of Pvp.sim (ladder.js), nothing is decided here.
// arfPlay(box, { me, foe, acts, win, names, banner, bars, done }) -> { stop }; a side = { cls, look } ('archer' = Reina's own wardrobe). Functions arf*.
const ARF_COL = { archer: '#ffbf45', saber: '#9fd8ff', paladin: '#ffc94a', assassin: '#4fe3c8', caster: '#b98cff', summoner: '#7ff0c8' };
const ARF_NEAR = { saber: 1, paladin: 1, assassin: 1 }, ARF_SKILL = { saber: 'leap', paladin: 'leap', assassin: 'rush', caster: 'rain', archer: 'rain', summoner: 'herd' };
const ARF_IN = 1.05, ARF_KO = 2.1, ARF_LONG = 15;                 // seconds: they come in; the end; the blows never take longer than this
const arfEase = p => p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p), arfPart = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
function arfSide(src) { const [art, , id] = String(src).split('-'), cls = Object.keys(HERO_ART).find(k => HERO_ART[k].art === art); return cls ? { cls, look: id } : null; }
// one act: when it strikes (h = moments of the hits) and how long it lasts
function arfPlan(x, f, n) {
  const near = ARF_NEAR[f.cls];
  if (x.skill && !x.miss) { const k = ARF_SKILL[f.cls]; return k === 'leap' ? { k, h: [.78], d: 1.6 } : k === 'rush' ? { k, h: [.36, .56, .76, .98], d: 1.55 } : { k, h: [.82, .92, 1.02, 1.12, 1.26], d: 1.7 }; }
  if (near) return n % 2 || f.cls === 'assassin' ? { k: 'cut2', h: [.36, .62], d: 1.02 } : { k: 'cut', h: [.38], d: .88 };
  return n % 3 === 2 ? { k: 'shot2', h: [.42, .6], d: .92 } : { k: 'shot', h: [.42], d: .74 };
}
function arfPlay(box, o) {
  const cv = document.createElement('canvas'), c = cv.getContext?.('2d'); if (!c) { o.done(); return { stop() { } }; }
  cv.className = 'arf-cv'; box.prepend(cv);
  const F = [o.me, o.foe].map((s, i) => { const col = (s.cls !== 'archer' && HERO_ART[s.cls].looks.find(l => l.id === s.look)?.col) || ARF_COL[s.cls]; return { ...s, i, col, dir: i ? -1 : 1, x: 0, y: 0, pose: 'ready', p: 0, rot: 0, a: 1, ghosts: [], hurt: -9, dodge: -9, block: -9, stun: -9, glow: 0, n: 0 }; });
  const r = { F, t: 0, real: 0, last: 0, slow: 0, act: -1, at: 0, fx: [], fl: [], shake: 0, zoom: 1, dim: 0, over: 0, on: true, bg: artBitmap('arena-bg') };
  const plans = o.acts.map(x => { const f = F[x.a], b = arfPlan(x, f, f.n++); return b; }), sum = plans.reduce((s, b) => s + b.d, 0), speed = Math.max(1, sum / ARF_LONG);
  const as = (f, fn) => asHero(f.cls === 'archer' ? { cls: 'archer' } : f, fn);
  const size = () => { const W = box.clientWidth, H = box.clientHeight + 44; if (!W) return; if (r.W === W && r.H === H) return; const q = Math.min(2, window.devicePixelRatio || 1); r.W = W; r.H = H; r.q = q; cv.width = Math.round(W * q); cv.height = Math.round(H * q); cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; r.B = Math.min((H - 44) * .38, W * .41); r.Y = (H - 44) * .635; r.home = [W * .2, W * .8]; };
  const spark = (x, y, col, n, v, g = 500) => { for (let i = 0; i < n; i++) { const an = Math.random() * 6.28, s = v * (.35 + Math.random() * .75); r.fx.push({ k: 'dot', x, y, vx: Math.cos(an) * s, vy: Math.sin(an) * s - v * .25, g, l: .35 + Math.random() * .35, t: 0, z: 2 + Math.random() * 4, col: i % 3 ? col : '#ffffff' }); } };
  const word = (f, txt, col, z, l = 1, dy = 0) => r.fl.push({ x: f.x - f.dir * r.B * .34 + (Math.random() - .5) * r.B * .12, y: r.Y - r.B * (1 + dy), txt, col, z, l, t: 0, dir: -f.dir });
  // a hit lands on f, struck by a
  const hit = (a, f, x, part, last, big) => {
    const X = f.x - f.dir * -r.B * .06, Y = r.Y - r.B * (.42 + Math.random() * .16);
    if (x.miss) { if (part === 0) { f.dodge = r.t; word(f, 'Miss', '#cfe4ff', .085, .9); } return; }
    f.hurt = r.t; f.push = big ? 1.6 : 1; r.fx.push({ k: 'star', x: X, y: Y, l: big ? .4 : .28, t: 0, z: r.B * (big ? .44 : .29), col: a.col, an: Math.random() * 3 }, { k: 'ring', x: X, y: Y, l: .38, t: 0, z: r.B * (big ? .6 : .36), col: a.col });
    if (ARF_NEAR[a.cls]) r.fx.push({ k: 'cut', x: X, y: Y, l: .26, t: 0, z: r.B * (big ? .5 : .4), dir: a.dir * (a.flip ? -1 : 1), up: part % 2 ? -1 : 1, col: a.col });
    spark(X, Y, a.col, big ? 22 : 11, r.B * (big ? 1.7 : 1.1)); r.shake = Math.max(r.shake, big || x.crit ? 1 : .35);
    if (x.block && part === 0) { f.block = r.t; word(f, 'Block', '#ffe9a8', .07, .8, -.2); }
    if (last) { word(f, '−' + fmt(x.dmg), x.crit || x.skill ? '#ffe25a' : '#ffffff', x.crit || x.skill ? .15 : .105, 1.15); if (x.crit) word(f, 'Crit!', '#ffb13d', .075, 1, .16); if (x.crit || big) r.slow = .09; o.bars(x.hp); }
    try { WowAudio?.play?.(x.crit || big ? 'crit' : 'hit'); } catch { /* no sound */ }
  };
  const procs = x => { let n = 0; for (const pc of x.procs || []) { if (n++ > 2) break; const w = pvpProcWord(pc), on = F[w.side ? 1 - x.a : x.a], me = F[pc.d ?? x.a], th = F[1 - (pc.d ?? x.a)];
    if (pc.k === 'spark') { r.fx.push({ k: 'bolt', x: me.x + me.dir * r.B * .1, y: r.Y - r.B * 1.02, tx: th.x, ty: r.Y - r.B * .6, l: .28, t: 0, col: '#4fe0ff' }); word(th, w.text, '#a8f2ff', .055, .9, -.36); continue; }
    if (pc.k === 'stun') th.stun = r.t; if (pc.k === 'heal') for (let i = 0; i < 9; i++) r.fx.push({ k: 'dot', x: me.x + (Math.random() - .5) * r.B * .5, y: r.Y - Math.random() * r.B * .5, vx: 0, vy: -r.B * .5, g: 0, l: .8, t: 0, z: 4, col: '#7bf08d' });
    if (pc.k === 'fury' || pc.k === 'tide') me.aura = [r.t, pc.k === 'fury' ? '#ff8a3a' : '#5aa8ff']; word(on, w.text, pc.k === 'heal' ? '#b6ffbe' : '#fff0c0', .055, .9, -.3 - n * .08); } };
  // flying things of one attacker: arrows, orbs, spirits
  const bolt = (a, f, t0, l, from, to, w) => r.fx.push({ k: 'shot', a, x: from[0], y: from[1], tx: to[0], ty: to[1], l, t: -t0, w });
  const muzzle = a => [a.x + a.dir * r.B * .2 * (a.cls === 'archer' ? 1 : 1.3), r.Y + a.y - r.B * (a.cls === 'archer' ? .68 : .56)];
  const begin = i => {
    r.act = i; r.at = 0; r.done = 0; const x = o.acts[i], pl = plans[i], a = F[x.a], f = F[1 - x.a]; a.x0 = a.x = r.home[a.i]; procs(x);
    if (pl.k === 'shot' || pl.k === 'shot2') pl.h.forEach(h => bolt(a, f, h - .2, .2, muzzle(a), [f.x, r.Y - r.B * .55], r.B * .3));
    else if (pl.k === 'rain') pl.h.forEach((h, k) => { const z = k === 4 ? 2 : 1, X = f.x + (k === 4 ? 0 : (k - 1.5) * r.B * .16); bolt(a, f, h - .34, .34, [X - a.dir * r.B * .7, r.Y - r.B * 2], [X, r.Y - r.B * .45], r.B * .34 * z); });
    else if (pl.k === 'herd') pl.h.forEach((h, k) => bolt(a, f, h - .42, .42, [a.x - a.dir * r.B * .5, r.Y - r.B * (.2 + (k % 3) * .22)], [f.x, r.Y - r.B * (.35 + (k % 3) * .14)], r.B * (k === 4 ? .75 : .42)));
    if (x.skill) o.banner(x.a);
  };
  const step = dt => {
    const [A, B] = F; for (const f of F) { f.pose = 'ready'; f.y = 0; f.rot = 0; f.a = 1; f.glow = 0; }
    if (r.t < ARF_IN) { const p = arfEase(r.t / (ARF_IN * .7)); F.forEach(f => { const h = r.home[f.i]; f.x = h - f.dir * r.B * 1.6 * (1 - p); f.y = -Math.abs(Math.sin(p * 9)) * r.B * .05 * (1 - p); }); return; }
    F.forEach(f => { f.x = r.home[f.i]; });
    if (r.over) { r.over += dt; const L = F[o.win ? 1 : 0], V = F[o.win ? 0 : 1], p = arfPart(r.over, 0, .5), q = 1 - (1 - p) ** 2; L.x -= L.dir * r.B * .22 * q; L.y = -Math.sin(p * Math.PI) * r.B * .1; L.rot = -L.dir * .2 * q; L.a = 1 - arfEase(arfPart(r.over, .55, 1.25)); L.pose = 'ready'; L.glow = Math.sin(Math.PI * arfPart(r.over, .3, 1.35));   // beaten = turns into light, nobody lies there
      if (r.over > .35 && r.over < 1.2 && Math.random() < dt * 90) r.fx.push({ k: 'dot', x: L.x + (Math.random() - .5) * r.B * .55, y: r.Y - Math.random() * r.B * .95, vx: (Math.random() - .5) * 50, vy: -r.B * (.25 + Math.random() * .4), g: 0, l: .9, t: 0, z: 3 + Math.random() * 4, col: Math.random() < .4 ? '#ffffff' : L.col });
      V.y = -Math.abs(Math.sin(r.over * 5)) * r.B * .06 * (r.over < 1.4 ? 1 : 0); V.win = 1; if (r.over > .3 && Math.random() < dt * 26) r.fx.push({ k: 'dot', x: V.x + (Math.random() - .5) * r.B * 1.3, y: r.Y - r.B * 1.25, vx: (Math.random() - .5) * 60, vy: r.B * .25, g: 40, l: 1.5, t: 0, z: 5, col: ['#ffe08a', '#ff9fc4', '#ffffff', V.col][Math.floor(Math.random() * 4)] }); if (r.over > ARF_KO) { r.on = false; o.done(); } return; }
    if (r.act < 0) return begin(0);
    r.at += dt * speed; const i = r.act, x = o.acts[i], pl = plans[i], a = F[x.a], f = F[1 - x.a], t = r.at, reach = f.x + f.dir * r.B * .5, D = pl.d;
    if (!x.dmg && !x.miss) { if (r.at > .3) { o.bars(x.hp); return next(); } return; }
    if (pl.k === 'cut' || pl.k === 'cut2') { const go = arfEase(arfPart(t, 0, .24)), back = arfEase(arfPart(t, D - .24, D)); a.x += (reach - a.x) * (go - back); a.run = go < 1 || back > 0; a.y = -Math.sin(Math.PI * (back > 0 ? back : go)) * r.B * (back > 0 ? .16 : .05); const h = pl.h.find(h => t < h + .2) ?? 9; if (t > h - .14 && t < h - .03) { a.pose = 'wind'; a.p = arfPart(t, h - .14, h - .03); } else if (t >= h - .03 && t < h + .2) { a.pose = 'hit'; a.p = arfPart(t, h - .03, h + .2); } else if (go < 1) { a.pose = 'wind'; a.p = go; a.rot = a.dir * .1; } }
    else if (pl.k === 'leap') { a.glow = 1 - arfPart(t, .7, 1); const up = arfPart(t, .28, .74), back = arfEase(arfPart(t, D - .3, D)); a.x += (reach - a.x) * (arfEase(up) - back); a.y = -Math.sin(Math.PI * Math.min(1, up)) * r.B * .75 - Math.sin(Math.PI * back) * r.B * .14; if (t < .74) { a.pose = 'wind'; a.p = 0; a.rot = a.dir * (up > 0 ? .22 * up : -.05); } else if (t < 1.12) { a.pose = 'hit'; a.p = arfPart(t, .74, 1.12); } a.run = up > 0 && up < 1; if (t >= .78 && !r.slam) { r.slam = 1; r.fx.push({ k: 'floor', x: f.x, y: r.Y, l: .6, t: 0, z: r.B * .95, col: a.col }, { k: 'pillar', x: f.x, y: r.Y, l: .55, t: 0, z: r.B * .5, col: a.col }); } }
    else if (pl.k === 'rush') { const k = pl.h.findIndex(h => t < h + .1), n = k < 0 ? 4 : k, h = pl.h[n]; if (t < .24) { a.pose = 'wind'; a.p = 0; a.a = 1 - arfPart(t, .12, .24) * .8; a.glow = 1; } else if (n < 4) { const q = arfPart(t, h - .1, h + .1), s = n % 2 ? -1 : 1; a.x = f.x - a.dir * s * r.B * .62 * (1 - 2 * q); a.flip = s < 0; a.y = -r.B * [.05, .3, .12, .4][n] * (1 - q * .5); a.pose = 'hit'; a.p = .25 + q * .5; a.run = 1; } else { const back = arfPart(t, 1.1, 1.3); a.a = back; a.y = -(1 - back) * r.B * .2; } }
    else { const cast = pl.k === 'rain' || pl.k === 'herd'; if (cast) { a.glow = 1 - arfPart(t, 1.1, 1.5); a.circle = 1 - arfPart(t, 1.2, 1.6); a.y = -arfEase(arfPart(t, .05, .4)) * r.B * .1 * (1 - arfEase(arfPart(t, 1.2, 1.5))); }
      const h = cast ? .48 : (pl.h.find(h => t < h + .02) ?? pl.h[pl.h.length - 1]) - .2; if (t < h) { a.pose = 'wind'; a.p = arfPart(t, h - .2, h); } else if (t < h + .3) { a.pose = 'hit'; a.p = arfPart(t, h, h + .3); a.x -= a.dir * r.B * .05 * Math.sin(Math.PI * a.p); } a.since = t - h; }
    r.dim += ((x.skill && !x.miss && t < pl.h[pl.h.length - 1] + .1 ? 1 : 0) - r.dim) * Math.min(1, dt * 9); r.zoom += ((x.skill ? 1.07 : 1) - r.zoom) * Math.min(1, dt * 6);
    while (r.done < pl.h.length && t >= pl.h[r.done]) { const k = r.done++, last = r.done === pl.h.length; hit(a, f, x, k, last, x.skill && last); }
    if (t >= D) next();
  };
  const next = () => { r.slam = 0; for (const f of F) { f.flip = f.run = 0; f.circle = 0; f.since = null; } if (r.act + 1 < o.acts.length) return begin(r.act + 1); r.over = .001; r.dim = 0; F.forEach(f => { f.pose = 'ready'; }); o.end?.(); };
  const figure = (f, x, y, al) => {   // one figure with its feet at x, y
    const k = r.B / 740, w = 450 * k, h = 740 * k, dir = f.dir * (f.flip ? -1 : 1); c.save(); c.globalAlpha *= al; c.translate(x, y); if (f.rot) { c.rotate(f.rot); }
    const br = 1 + Math.sin(r.real * 3.1 + f.i * 2) * .008; c.scale(1 / br, br);
    if (f.cls === 'archer') { const age = f.win || !registeredShootBitmap() ? 9 : f.since != null && f.since >= 0 ? Math.min(1.25, f.since) : 1.2; c.scale(dir, 1); if (age === 9 && !registeredCombatBitmap()) { c.restore(); return; } const g = { clock: 50 + r.real % 1000, crawl: { enemy: { x: 9 }, hero: { x: 0, y: 0, tx: 0, ty: 0 }, engaged: true } }; g.heroShotAt = g.clock - age; if (f.win) g.crawl.engaged = false; as(f, () => drawReina(c, g, 0, 0, w, h)); }
    else { const P = HERO_ART[f.cls], age = f.pose === 'wind' ? P.wind * .9 * f.p : f.pose === 'hit' ? P.wind + (P.strike - P.wind) * Math.min(.98, f.p) : f.win ? 99 : P.strike + .1; c.scale(dir, 1); as(f, () => saberDraw(c, { bare: 1, clock: 100, heroShotAt: 100 - age, crawl: { enemy: { x: 9 }, hero: { x: 0, y: 0, tx: 0, ty: 0 } } }, 0, 0, w, h)); }
    if (f.pose === 'hit' && (f.cls === 'caster' || f.cls === 'summoner')) { const P = HERO_ART[f.cls].fight()[f.look], e = (1536 - P[2][0]) * h * SABER_BODY / (P[0][1] - P[0][2]); if (f.cls === 'caster') { const z = r.B * .26 * (1.2 - f.p * .4), al = c.globalAlpha; c.globalAlpha = al * (1 - f.p * .5); c.drawImage(arfGlow(f.col), e - z * 1.1, -h * .72 - z, z * 2, z * 2); c.globalAlpha = al; } }
    c.restore();
  };
  const glowDot = (x, y, z, col, al) => { const im = arfGlow(col); c.globalAlpha = al; c.drawImage(im, x - z, y - z, z * 2, z * 2); c.globalAlpha = 1; };
  const paint = () => {
    const { W, H, q, B, Y } = r; c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; const sh = r.shake * 9, mx = (F[0].x + F[1].x) / 2; c.save(); c.translate(W / 2 + (Math.random() - .5) * sh, Y * .8 + (Math.random() - .5) * sh); c.scale(r.zoom * 1.02, r.zoom * 1.02); c.translate(-W / 2 - (mx - W / 2) * (r.zoom - 1) * 2, -Y * .8);
    const b = r.bg; if (b?.naturalWidth) { const V = H - 44, s = Math.max(W / b.naturalWidth, V / b.naturalHeight), w = b.naturalWidth * s, h = b.naturalHeight * s, y = (V - h) * .4; c.drawImage(b, (W - w) / 2, y, w, h); if (y + h < H) { c.save(); c.translate(0, 2 * (y + h)); c.scale(1, -1); c.drawImage(b, (W - w) / 2, y, w, h); c.restore(); } }
    if (r.dim > .02) { c.globalAlpha = .5 * r.dim; c.fillStyle = '#2a1650'; c.fillRect(-W, -H, W * 3, H * 3); c.globalAlpha = 1; }
    const act = o.acts[r.act], front = act ? [1 - act.a, act.a] : [1, 0]; 
    for (const f of F) { const s = 1 + f.y / B * .5; c.globalAlpha = .3 * f.a; c.fillStyle = '#3a2450'; c.beginPath(); c.ellipse(f.x, Y + B * .01, B * .23 * Math.max(.4, s), B * .05 * Math.max(.4, s), 0, 0, 7); c.fill(); c.globalAlpha = 1; }
    for (const e of r.fx) if (e.k === 'floor') { const p = e.t / e.l; c.globalAlpha = 1 - p; c.strokeStyle = e.col; c.lineWidth = B * .06 * (1 - p) + 2; c.beginPath(); c.ellipse(e.x, e.y, e.z * p, e.z * p * .26, 0, 0, 7); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); c.globalAlpha = 1; }
    for (const n of front) { const f = F[n], hu = r.t - f.hurt, dg = r.t - f.dodge; let x = f.x, y = Y + f.y, keep = f.rot;
      if (hu < .34) { const p = hu / .34; x -= f.dir * B * .07 * f.push * Math.sin(Math.PI * Math.min(1, p * 1.2)); f.rot = -f.dir * .09 * f.push * (1 - p); } if (dg < .5) { const p = Math.sin(Math.PI * dg / .5); x -= f.dir * B * .34 * p; y -= B * .1 * p; f.rot = -f.dir * .12 * p; figure(f, f.x, Y, .25 * p); }
      if (f.circle > .02) arfCircle(c, f.x, Y, B * .5, f.col, f.circle * Math.min(1, r.at * 4), r.real); if (f.glow > .02) glowDot(x, y - B * .5, B * .75, f.col, .5 * f.glow); if (f.win) glowDot(x, y - B * .5, B * .95, '#ffd86a', .55); if (f.aura && r.t - f.aura[0] < 1.6) glowDot(x, y - B * .45, B * .7, f.aura[1], .5 * (1 - (r.t - f.aura[0]) / 1.6));
      f.ghosts.push([x, y]); if (f.ghosts.length > 7) f.ghosts.shift(); if (f.run) for (const [g, al] of [[0, .12], [3, .24]]) if (f.ghosts[g] && Math.abs(f.ghosts[g][0] - x) > 8) figure(f, ...f.ghosts[g], al);
      figure(f, x, y, f.a); if (hu < .13) { c.save(); c.globalCompositeOperation = 'lighter'; figure(f, x, y, .6 * (1 - hu / .13)); c.restore(); } f.rot = keep;
      if (r.t - f.block < .45) { const p = (r.t - f.block) / .45; c.globalAlpha = (1 - p) * .85; c.lineWidth = B * .035; c.strokeStyle = '#ffe9a0'; c.beginPath(); c.ellipse(x + f.dir * B * .3, y - B * .5, B * .14, B * .46, 0, -1.4, 1.4, f.dir < 0); c.stroke(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.globalAlpha = 1; }
      if (r.t - f.stun < 1.3) for (let s = 0; s < 3; s++) { const an = r.real * 5 + s * 2.1; arfStar(c, x + Math.cos(an) * B * .16, y - B * .98 + Math.sin(an) * B * .035, B * .035, '#ffe25a'); } }
    for (const e of r.fx) { if (e.t < 0) continue; const p = e.t / e.l;
      if (e.k === 'dot') { c.globalAlpha = 1 - p; c.fillStyle = e.col; c.beginPath(); c.arc(e.x, e.y, e.z * (1 - p * .5), 0, 7); c.fill(); }
      else if (e.k === 'puff') { c.globalAlpha = .5 * (1 - p); c.fillStyle = '#fff4dc'; c.beginPath(); c.arc(e.x, e.y, e.z * (.6 + p), 0, 7); c.fill(); }
      else if (e.k === 'star') { const z = e.z * (.7 + .5 * arfEase(p * 2)); c.globalAlpha = p < .4 ? 1 : (1 - p) / .6; c.save(); c.translate(e.x, e.y); c.rotate(e.an); arfPic(c, 3, e.col, -z, -z, z * 2, z * 2); c.restore(); }
      else if (e.k === 'ring') { c.globalAlpha = 1 - p; c.strokeStyle = e.col; c.lineWidth = B * .03 * (1 - p) + 1; c.beginPath(); c.arc(e.x, e.y, e.z * (.25 + p * .8), 0, 7); c.stroke(); }
      else if (e.k === 'cut') { const z = e.z * (.85 + p * .4); c.save(); c.translate(e.x, e.y); c.scale(e.dir, e.up); c.rotate(-.5 + p * .9); c.globalAlpha = p < .5 ? 1 : (1 - p) * 2; arfPic(c, 4, e.col, -z, -z, z * 2, z * 2); c.restore(); }
      else if (e.k === 'pillar') { const zz = e.z * (2.2 + p * 1.3); c.globalAlpha = 1 - p; arfPic(c, 5, e.col, e.x - zz / 2, e.y - zz * .66, zz, zz); const w = e.z * (1 - p * .5); c.globalAlpha = 1 - p; c.drawImage(arfGlow(e.col), e.x - w, e.y - B * 2, w * 2, B * 2.35); c.drawImage(arfGlow('#ffffff'), e.x - w * .4, e.y - B * 1.8, w * .8, B * 2.1); }
      else if (e.k === 'bolt') { const x = e.x + (e.tx - e.x) * p, y = e.y + (e.ty - e.y) * p - Math.sin(p * Math.PI) * B * .1; glowDot(x, y, B * .1, e.col, .95); glowDot(x - (e.tx - e.x) * .06, y, B * .06, '#ffffff', .8); }
      else if (e.k === 'shot') { const x = e.x + (e.tx - e.x) * p, y = e.y + (e.ty - e.y) * p, an = Math.atan2(e.ty - e.y, e.tx - e.x); c.globalAlpha = 1; glowDot(x, y, e.w * .7, e.a.col, .55); c.globalAlpha = Math.min(1, p * 6); c.save(); c.translate(x, y); c.rotate(an); if (Math.cos(an) < 0) c.scale(1, -1); const z = e.w * (e.a.cls === 'archer' ? 1.7 : 1.9); arfPic(c, { archer: 2, caster: 1, summoner: 0 }[e.a.cls] ?? 1, e.a.col, -z * .82, -z * .47, z, z); c.restore(); }
      c.globalAlpha = 1; }
    for (const w of r.fl) { const p = w.t / w.l, z = Math.max(17, B * w.z) * (p < .12 ? .6 + p / .12 * .6 : p < .2 ? 1.2 - (p - .12) / .08 * .2 : 1), y = w.y - B * .16 * arfEase(p); c.globalAlpha = p > .7 ? (1 - p) / .3 : 1; c.font = `800 ${z}px WonderRound, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = '#43206e'; const m = c.measureText(w.txt).width / 2 + W * .05, x = Math.max(m, Math.min(W - m, w.x)); c.strokeText(w.txt, x, y); c.fillStyle = w.col; c.fillText(w.txt, x, y); }
    c.restore(); c.globalAlpha = 1;
  };
  const move = dt => { for (const e of r.fx) { e.t += dt; if (e.vx != null) { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += (e.g || 0) * dt; } } r.fx = r.fx.filter(e => e.t < e.l); for (const w of r.fl) w.t += dt; r.fl = r.fl.filter(w => w.t < w.l); r.shake = Math.max(0, r.shake - dt * 4.5); };
  const tick = now => {
    if (!r.on || !cv.isConnected) { r.on = false; return; } requestAnimationFrame(tick); if (document.hidden) { r.last = now; return; } const raw = Math.min(.05, (now - (r.last || now)) / 1000); r.last = now; size(); if (!r.W) return;
    if (r.wait > 0 && !arfReady(F)) { r.wait -= raw; F.forEach(f => { f.x = -r.W; }); paint(); return; } r.wait = 0;
    r.real += raw; let dt = raw; if (r.slow > 0) { r.slow -= raw; dt = raw * .12; } r.t += dt; step(dt); move(dt); if (r.on) paint();
  };
  r.wait = 2.5; F.forEach(f => { if (f.cls !== 'archer') artBitmap(HERO_ART[f.cls].art + '-fights-' + (HERO_ART[f.cls].fightAt()[f.look] || [0])[0]); else registeredShootBitmap(); }); size(); if (r.W) F.forEach(f => { f.x = -r.W; }); requestAnimationFrame(tick);
  return { stop() { r.on = false; }, r };
}
function arfReady(F) { return F.every(f => f.cls === 'archer' ? !!registeredShootBitmap() : artBitmap(HERO_ART[f.cls].art + '-fights-' + (HERO_ART[f.cls].fightAt()[f.look] || [0])[0])?.naturalWidth); }
const arfGlows = new Map();   // soft light in one colour, painted once
function arfGlow(col) { let v = arfGlows.get(col); if (!v) { v = document.createElement('canvas'); v.width = v.height = 128; const x = v.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(.22, col + (col.length === 7 ? 'e0' : '')); g.addColorStop(1, (col.length === 7 ? col : '#ffffff') + '00'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); arfGlows.set(col, v); } return v; }
function arfStar(c, x, y, z, col) { c.fillStyle = col; c.strokeStyle = '#8a5a10'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? z * .45 : z; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); }
// the circle of runes under whoever calls a big spell
function arfCircle(c, x, y, z, col, al, t) { c.save(); c.translate(x, y); c.scale(1, .28); c.rotate(t * .9); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = z * .05; c.beginPath(); c.arc(0, 0, z, 0, 7); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = z * .018; c.beginPath(); c.arc(0, 0, z, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, z * .72, 0, 7); c.stroke(); for (const s of [0, 1]) { c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 2.094 + s * 1.047; c.lineTo(Math.cos(a) * z * .72, Math.sin(a) * z * .72); } c.closePath(); c.stroke(); } c.restore(); }
// the pictures of the two are fetched while she still looks at the lobby
function arfWarm(src) { const f = arfSide(src), h = heroPainted(); artBitmap('arena-fx'); for (const [cls, look] of [f && [f.cls, f.look], h && [S.hero.cls, saberLook().id]].filter(Boolean)) { artBitmap(HERO_ART[cls].art + '-fights-' + (HERO_ART[cls].fightAt()[look] || [0])[0]); artBitmap(HERO_ART[cls].art + '-look-' + look); } if (!h && typeof registeredShootBitmap === 'function') registeredShootBitmap(); }
// One of the six painted pieces of magic (arena-fx, build-arenafx.py) in the colour of its hero: dark grey = a deep tone, white stays white. Dyed once a colour.
const arfTints = new Map();
function arfPic(c, n, col, x, y, w, h) {
  const im = artBitmap('arena-fx'); if (!im?.naturalWidth) return; const key = n + col; let v = arfTints.get(key);
  if (!v) { if (arfTints.size > 18) arfTints.clear(); const z = im.naturalWidth / 3, q = 600; v = document.createElement('canvas'); v.width = v.height = q; const t = v.getContext('2d', { willReadFrequently: true }); t.imageSmoothingQuality = 'high'; t.drawImage(im, n % 3 * z, (n > 2 ? 1 : 0) * z, z, z, 0, 0, q, q); const d = t.getImageData(0, 0, q, q), a = d.data, C = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16));
    for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const L = a[i] / 255, k = Math.min(1, L / .8), m = Math.max(0, (L - .8) / .2) ** 1.2; for (let j = 0; j < 3; j++) { const deep = C[j] * (.42 + .58 * k * k); a[i + j] = deep + (255 - deep) * m; } } t.putImageData(d, 0, 0); arfTints.set(key, v); }
  c.drawImage(v, x, y, w, h);
}
