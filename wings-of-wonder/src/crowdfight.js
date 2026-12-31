// The crowd battles (2026-12-31, the user: "they just stand there like avatars and lose health, that will not do; we need a fight"):
// Storm Brawl and Totem War drawn as real fighters on one canvas over the whole window. The rules (Brawl.tick, warStep) are untouched;
// this only shows them: who walks, who strikes whom (g.ev = the blows of a step), health, falls. A picture bigger than the window slides
// with the hero. Pictures: crowd-fighters (scripts/build-crowd-art.py), magic of arenafight.js. Names crw* / .crw-*.
const CRW_CREW = [['saber', 'storm', 1, [188, 323, 291, 323, 174, 323]], ['assassin', 'viper', 1, [201, 324, 217, 324, 174, 323]], ['paladin', 'frost', 1, [273, 323, 280, 323, 234, 322]], ['saber', 'dragon', 1, [187, 324, 286, 324, 178, 324]], ['assassin', 'crimson', 1, [224, 323, 235, 323, 171, 323]], ['paladin', 'celestial', 1, [270, 323, 282, 323, 315, 323]], ['caster', 'frost', 0, [188, 323, 258, 323, 173, 322]], ['summoner', 'phoenix', 0, [252, 324, 241, 323, 172, 324]], ['caster', 'ember', 0, [195, 324, 229, 323, 171, 324]], ['summoner', 'koi', 0, [239, 323, 235, 323, 190, 323]], ['caster', 'tide', 0, [196, 323, 229, 323, 169, 323]], ['summoner', 'star', 0, [236, 323, 217, 324, 180, 323]], ['caster', 'cosmos', 0, [216, 323, 234, 324, 190, 324]], ['summoner', 'owl', 0, [238, 323, 239, 323, 175, 323]]];
const CRW_W = 480, CRW_H = 330, CRW_BODY = 320, CRW_MEN = ['Kael', 'Pip', 'Orin', 'Thane', 'Corin', 'Dax'];
let crwNow = null;
// every name gets a figure of its own (men and women apart)
function crwCast(list) { const used = [new Set(), new Set()], ids = [[], []]; CRW_CREW.forEach((c, i) => ids[c[2]].push(i)); return list.map(({ name, male }) => { const L = ids[male ? 1 : 0], U = used[male ? 1 : 0]; if (U.size >= L.length) U.clear(); let k = [...String(name)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7) % L.length; while (U.has(k)) k = (k + 1) % L.length; U.add(k); return L[k]; }); }
// the hero in the same three poses, painted once: { cv, feet, scale }
function crwHero(me) {
  const col = HERO_ART[me.cls]?.looks.find(l => l.id === me.look)?.col || ARF_COL[me.cls], pic = document.createElement('canvas');
  if (me.cls === 'archer') {
    if (!registeredShootBitmap() || !registeredCombatBitmap()) return null; const W = 760, H = 560, c = pic.getContext('2d'); pic.width = W * 3; pic.height = H; c.imageSmoothingQuality = 'high';
    [1.2, 1.2, .04].forEach((age, n) => { const g = { clock: 50, heroShotAt: 50 - age, crawl: { enemy: { x: 9 }, hero: { x: 0, y: 0, tx: 0, ty: 0 }, engaged: true } }; c.save(); c.beginPath(); c.rect(W * n, 0, W, H); c.clip(); drawReina(c, g, W * n + 340, 540, 450 * 420 / 740, 420); c.restore(); });
    return { im: pic, w: W, h: H, feet: [340, 540, 340, 540, 340, 540], body: 420, col, row: 0 };
  }
  const P = HERO_ART[me.cls], at = P.fightAt()[me.look] || [0, 0], sh = artBitmap(P.art + '-fights-' + at[0]), M = P.fight()[me.look]; if (!sh?.naturalWidth) return null;
  const k = 420 * SABER_BODY / (M[0][1] - M[0][2]), W = Math.ceil(1536 * k), H = Math.ceil(1024 * k), u = sh.naturalHeight / 3072, c = pic.getContext('2d'); pic.width = W * 3; pic.height = H; c.imageSmoothingQuality = 'high';
  for (let f = 0; f < 3; f++) c.drawImage(sh, 1536 * u * at[1], 1024 * f * u, 1536 * u, 1024 * u, W * f, 0, W, H);
  return { im: pic, w: W, h: H, feet: M.slice(0, 3).flatMap(m => [m[0] * k, m[1] * k]), body: 420, col, row: 0 };
}
function crwStop() { if (crwNow) { crwNow.on = false; crwNow = null; } }
// o = { bg, pw: width of the picture / its height, map: f => [u, v] on the picture, who: [{ i, hero, name, male, ring }], size: height of a figure (share of the picture),
//       sim: () => the fight, foeOf(f, all), under(c, map, s, dt), over(...), tap(i | null, u, v), state() }
function crwPlay(box, o) {
  crwStop(); const cv = document.createElement('canvas'), c = cv.getContext?.('2d'); if (!c) return null;
  cv.className = 'crw-cv'; box.prepend(cv); artBitmap('crowd-fighters'); artBitmap('arena-fx'); artBitmap(o.bg);
  const cast = crwCast(o.who.filter(w => !w.hero)), me = arfMe(); let n = 0;
  if (me.cls === 'archer') registeredShootBitmap(); else arfSheets(me.cls, me.look);
  const F = o.who.map(w => { const k = w.hero ? null : CRW_CREW[cast[n++]], cls = w.hero ? me.cls : k[0], col = w.hero ? '' : HERO_ART[k[0]].looks.find(l => l.id === k[1])?.col || ARF_COL[k[0]]; return { ...w, cls, col, near: !!ARF_NEAR[cls], row: k ? CRW_CREW.indexOf(k) : 0, feet: k?.[3], x: 0, y: 0, dir: 1, ox: 0, oy: 0, hp: 1, a: 0, atk: null, next: Math.random() * 1.5, hurt: -9, gone: 0, phase: Math.random() * 6 }; });
  const r = crwNow = { F, on: true, t: 0, fx: [], fl: [], cx: .5, cy: .5, wait: 4, shake: 0, ready: false, first: true };
  const P = (u, v) => [r.x0 + u * r.pw, r.y0 + v * r.ph], pal = f => f.hero ? r.hero : { im: artBitmap('crowd-fighters'), w: CRW_W, h: CRW_H, feet: f.feet, body: CRW_BODY, row: f.row };
  const size = () => { const W = box.clientWidth, H = box.clientHeight + 44; if (!W) return false; if (r.W !== W || r.H !== H) { const q = Math.min(2, window.devicePixelRatio || 1); r.W = W; r.H = H; r.q = q; cv.width = Math.round(W * q); cv.height = Math.round(H * q); cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; r.ph = Math.max(H, W / o.pw) * (o.zoom?.(W, H) || 1); r.pw = r.ph * o.pw; r.first = true; } return true; };
  const B = f => r.ph * o.size * (.84 + f.y * .3);   // farther away = a little smaller
  const dots = (x, y, col, n, v) => { for (let i = 0; i < n; i++) { const an = Math.random() * 6.28, s = v * (.35 + Math.random() * .75); r.fx.push({ k: 'dot', x, y, vx: Math.cos(an) * s, vy: Math.sin(an) * s - v * .3, g: 460, l: .3 + Math.random() * .35, t: 0, z: 1.5 + Math.random() * 3, col: i % 3 ? col : '#ffffff' }); } };
  // a strike of a on o (another fighter or a point): ev = the real blow, none = a clash without harm between two blows
  const strike = (a, on, ev) => { if (a.gone || a.hp <= 0 && !ev) return; if (a.atk && a.atk.ev && !ev) return; a.atk = { t: 0, on, ev, skill: ev?.skill, done: false }; a.next = 1 + Math.random() * 1.1; };
  const land = (a, k) => { const on = k.on, ev = k.ev, b = B(a), x = on.sx ?? 0, y = (on.sy ?? 0) - b * (on.F ? .45 : .4), big = ev && (ev.crit || ev.skill);
    if (ev?.miss) { on.dodge = r.t; } else { on.hurt = r.t; on.push = ev ? big ? 1.4 : 1 : .4; on.from = a.dir; const z = b * (big ? .5 : ev ? .32 : .2); r.fx.push({ k: 'star', x, y, l: big ? .4 : .26, t: 0, z, col: a.col, an: Math.random() * 3 }); if (ev && a.near) r.fx.push({ k: 'cut', x, y, l: .26, t: 0, z: z * 1.15, dir: a.dir, up: Math.random() < .5 ? -1 : 1, col: a.col }); if (big) r.fx.push({ k: 'floor', x, y: on.sy, l: .5, t: 0, z: b * .8, col: a.col }); dots(x, y, a.col, ev ? big ? 14 : 8 : 4, b * (ev ? 1.4 : .8)); }
    if (ev && (a.hero || on.hero || ev.crit)) { const mine = a.hero || on.hero; r.fl.push({ x: x + (Math.random() - .5) * b * .3, y: y - b * .5, txt: ev.miss ? 'Miss' : (ev.crit ? 'Crit ' : '') + '−' + Pvp.short(ev.dmg), col: ev.miss ? '#cfe4ff' : on.hero ? '#ff9a8a' : ev.crit ? '#ffe25a' : '#ffffff', z: mine ? big ? .3 : .24 : .17, b, l: 1, t: 0 }); if (mine) { r.shake = Math.max(r.shake, big ? .8 : .25); try { WowAudio?.play?.(big ? 'crit' : 'hit'); } catch { /* no sound */ } } } };
  const step = dt => {
    const g = o.sim(), list = g.fighters, foes = o.foeOf;
    for (const e of (g.ev || []).splice(0)) { const a = F[e.a]; if (e.o != null) strike(a, F[e.o], e); else if (!a.atk && a.next <= 0) strike(a, r.spots[e.spot], null); }
    for (const f of F) { const s = list[f.i], [u, v] = o.map(s), dead = s.dead === true || s.dead > 0;
      if (dead && !f.gone) { f.gone = r.t; f.atk = null; } if (!dead && f.gone) { f.gone = 0; f.a = 0; f.x = u; f.y = v; r.fx.push({ k: 'beam', x: 0, y: 0, f, l: .7, t: 0, col: f.col }); }
      if (r.first) { f.x = u; f.y = v; } const px = f.x, py = f.y, q = 1 - Math.exp(-dt * 3.2); if (!f.gone) { f.x += (u - f.x) * q; f.y += (v - f.y) * q; } f.go = Math.hypot((f.x - px) * r.pw, (f.y - py) * r.ph) / Math.max(dt, .001) / B(f);
      f.hp += (Math.max(0, s.hp / s.maxhp) - f.hp) * (1 - Math.exp(-dt * 6)); f.a = f.gone ? Math.max(0, 1 - (r.t - f.gone) / .9) : Math.min(1, f.a + dt * 2); f.boost = s.boost > g.time;
      const foe = foes(s, list), on = f.atk?.on, tx = on ? on.x : foe != null ? F[foe].x : o.goal?.(s)?.[0]; if (f.go > .35 && !on) f.dir = f.x > px ? 1 : -1; else if (tx != null && Math.abs(tx - f.x) > .004) f.dir = tx > f.x ? 1 : -1;
      f.next -= dt; if (foe != null && !f.atk && f.next <= 0 && !f.gone && !g.over) strike(f, F[foe], null);
      if (f.atk) { f.atk.t += dt * (f.atk.skill ? .8 : 1); const T = f.near ? .34 : .4; if (!f.atk.done && f.atk.t >= T) { f.atk.done = true; land(f, f.atk); } if (f.atk.t > .8) f.atk = null; } }
    // nobody stands inside another
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j]; if (a.gone || b.gone) continue; const z = B(a), dx = (b.x + b.ox - a.x - a.ox) * r.pw / (z * .86), dy = (b.y + b.oy - a.y - a.oy) * r.ph / (z * .4), d = Math.hypot(dx, dy); if (d < 1) { const m = (1 - d) * dt * 3.2, nx = d > .01 ? dx / d : (i % 2 ? 1 : -1), ny = d > .01 ? dy / d : .2; a.ox -= nx * m * z / r.pw; b.ox += nx * m * z / r.pw; a.oy -= ny * m * z * .4 / r.ph; b.oy += ny * m * z * .4 / r.ph; } }
    for (const f of F) { const k = Math.exp(-dt * .35); f.ox *= k; f.oy *= k; }
    // the picture slides with her
    const h = F.find(f => f.hero), fw = r.W / r.pw, fh = (r.H - 44) / r.ph, lim = (v, w, lo = 0, hi = 1) => hi - lo <= w ? (lo + hi) / 2 : Math.max(lo + w / 2, Math.min(hi - w / 2, v)), k = r.first ? 1 : 1 - Math.exp(-dt * 2.4);
    if (!h.gone || r.first) { r.cx += (lim(h.x, fw) - r.cx) * k; r.cy += (lim(h.y - o.size * .4, fh, -Math.min(96, r.H * .11) / r.ph) - r.cy) * k; } r.x0 = r.W / 2 - r.cx * r.pw; r.y0 = (r.H - 44) / 2 - r.cy * r.ph; r.first = false;
    for (const f of F) { [f.sx, f.sy] = P(f.x + f.ox, f.y + f.oy); }
    r.spots = (o.spots || []).map(([u, v]) => { const [sx, sy] = P(u, v); return { x: u, sx, sy, spot: 1 }; });
    for (const e of r.fx) { e.t += dt; if (e.vx != null) { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += e.g * dt; } } r.fx = r.fx.filter(e => e.t < e.l); for (const w of r.fl) w.t += dt; r.fl = r.fl.filter(w => w.t < w.l); r.shake = Math.max(0, r.shake - dt * 4);
  };
  const glow = (x, y, z, col, al) => { c.globalAlpha = al; c.drawImage(arfGlow(col), x - z, y - z, z * 2, z * 2); c.globalAlpha = 1; };
  const figure = f => {
    const A = pal(f), b = B(f); if (!A?.im || !(A.im.width || A.im.naturalWidth) || f.a <= 0) return; const k = f.atk, hu = r.t - f.hurt, dg = r.t - (f.dodge ?? -9); let pose = 0, x = f.sx, y = f.sy, rot = 0, sq = 1;
    if (k) { const t = k.t, reach = Math.max(0, Math.abs(k.on.sx - x) - b * .5), go = arfEase(arfPart(t, .04, .3)) - arfEase(arfPart(t, .52, .78)); pose = t < .3 ? 1 : t < .62 ? 2 : 0;
      if (f.near) { x += Math.sign(k.on.sx - x || 1) * Math.min(reach, b * .9) * go; y += Math.max(-b * .4, Math.min(b * .4, k.on.sy - y)) * go * .8 - Math.sin(Math.PI * Math.min(1, t / .34)) * b * (k.skill ? .5 : .12) * (t < .34 ? 1 : 0); rot = f.dir * .1 * go; } else x -= f.dir * b * .06 * Math.sin(Math.PI * arfPart(t, .3, .6)); }
    else if (f.go > .25 && !f.gone) { const s = Math.abs(Math.sin(r.t * 7.5 + f.phase)); y -= s * b * .07; rot = f.dir * .09; }
    if (hu < .3) { const p = hu / .3; x += (f.from || 1) * b * .07 * f.push * Math.sin(Math.PI * p); rot += (f.from || 1) * .08 * f.push * (1 - p); } if (dg < .45) { const p = Math.sin(Math.PI * dg / .45); x -= f.dir * b * .28 * p; y -= b * .08 * p; }
    if (f.gone) { const p = Math.min(1, (r.t - f.gone) / .9); rot -= f.dir * .3 * p; y -= p * b * .12; if (Math.random() < .5) r.fx.push({ k: 'dot', x: x + (Math.random() - .5) * b * .5, y: y - Math.random() * b * .8, vx: 0, vy: -b * .3, g: 0, l: .8, t: 0, z: 2 + Math.random() * 3, col: Math.random() < .4 ? '#ffffff' : f.col }); }
    const small = f.hero ? 1 : pose === 1 && (f.cls === 'caster' || f.cls === 'summoner') ? 1.16 : 1, s = b / A.body * small, [fx, fy] = [A.feet[pose * 2], A.feet[pose * 2 + 1]], br = 1 + Math.sin(r.t * 3 + f.phase) * .008;
    c.globalAlpha = .28 * f.a; c.fillStyle = '#2f1f4a'; c.beginPath(); c.ellipse(f.sx + (x - f.sx) * .9, f.sy, b * .24, b * .06, 0, 0, 7); c.fill();
    if (f.boost) glow(x, y - b * .45, b * .75, '#7ad8ff', .6);
    c.save(); c.globalAlpha = f.a; c.translate(x, y); c.rotate(rot); c.scale(f.dir / br * sq, br); c.drawImage(A.im, A.w * pose, A.h * A.row, A.w, A.h, -fx * s, -fy * s, A.w * s, A.h * s);
    if (hu < .12) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55 * (1 - hu / .12) * f.a; c.drawImage(A.im, A.w * pose, A.h * A.row, A.w, A.h, -fx * s, -fy * s, A.w * s, A.h * s); } c.restore(); c.globalAlpha = 1;
    // what flies: arrows, comets, spirits
    if (k && !f.near && k.t > .24 && !k.done) { const p = (k.t - .24) / .16, X = f.sx + f.dir * b * .34, Y = f.sy - b * (f.cls === 'archer' ? .66 : .56), tx = k.on.sx, ty = k.on.sy - b * .45, an = Math.atan2(ty - Y, tx - X), z = b * (k.skill ? .8 : k.ev ? .55 : .4); glow(X + (tx - X) * p, Y + (ty - Y) * p, z * .5, f.col, .5); c.save(); c.translate(X + (tx - X) * p, Y + (ty - Y) * p); c.rotate(an); if (Math.cos(an) < 0) c.scale(1, -1); arfPic(c, { archer: 2, caster: 1, summoner: 0 }[f.cls] ?? 1, f.col, -z * .82, -z * .47, z, z); c.restore(); }
  };
  const bar = f => { if (f.gone || f.a < .5) return; const b = B(f), w = b * (f.hero ? .5 : .36), h = Math.max(4, b * .035), x = f.sx - w / 2, y = f.sy + b * .07; c.fillStyle = '#3a2450'; c.beginPath(); c.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, h); c.fill(); c.fillStyle = f.bar || (f.hero ? '#5fd36a' : '#ff8a5a'); c.beginPath(); c.roundRect(x, y, Math.max(h, w * f.hp), h, h); c.fill();
    if (f.hero || o.aim?.() === f.i) { const z = Math.max(13, b * .095); c.font = `800 ${z}px WonderRound, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = z * .24; c.strokeStyle = '#43206e'; c.strokeText(f.name, f.sx, y + h + 3); c.fillStyle = '#fff4d8'; c.fillText(f.name, f.sx, y + h + 3); } };
  const paint = dt => {
    const { W, H, q } = r; c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.save(); if (r.shake) c.translate((Math.random() - .5) * r.shake * 8, (Math.random() - .5) * r.shake * 8);
    const b = artBitmap(o.bg); if (b?.naturalWidth) { c.drawImage(b, r.x0, r.y0, r.pw, r.ph); const e = r.y0 + r.ph; if (r.y0 > 0) { c.save(); c.translate(0, 2 * r.y0); c.scale(1, -1); c.drawImage(b, r.x0, r.y0, r.pw, r.ph); c.restore(); } if (e < H) { c.save(); c.translate(0, 2 * e); c.scale(1, -1); c.drawImage(b, r.x0, r.y0, r.pw, r.ph); c.restore(); } }
    o.under?.(c, P, r, F);
    for (const f of F) { if (f.gone) continue; const b2 = B(f), aim = o.aim?.() === f.i, col = f.ring || (f.hero ? '#ffd24e' : aim ? '#ff5a4a' : ''); if (f.hero) glow(f.sx, f.sy, b2 * .45, '#ffe07a', .75); if (col) { c.lineWidth = Math.max(2, b2 * .022); c.strokeStyle = col; c.globalAlpha = f.hero || aim ? 1 : .8; c.beginPath(); c.ellipse(f.sx, f.sy, b2 * .27, b2 * .075, 0, 0, 7); c.stroke(); if (aim) { c.beginPath(); c.ellipse(f.sx, f.sy, b2 * .33, b2 * .095, 0, 0, 7); c.strokeStyle = '#ff5a4a'; c.stroke(); } c.globalAlpha = 1; } }
    for (const e of r.fx) if (e.k === 'floor') { const p = e.t / e.l; c.globalAlpha = 1 - p; c.strokeStyle = e.col; c.lineWidth = e.z * .08 * (1 - p) + 1; c.beginPath(); c.ellipse(e.x, e.y, e.z * p, e.z * p * .28, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    const all = [...F.map(f => [f.sy, () => figure(f)]), ...(o.things?.(c, P, r) || [])].sort((a, b) => a[0] - b[0]); for (const x of all) x[1]();
    F.forEach(bar);
    for (const e of r.fx) { const p = e.t / e.l; if (e.k === 'dot') { c.globalAlpha = 1 - p; c.fillStyle = e.col; c.beginPath(); c.arc(e.x, e.y, e.z * (1 - p * .5), 0, 7); c.fill(); }
      else if (e.k === 'star') { const z = e.z * (.7 + .5 * arfEase(p * 2)); c.globalAlpha = p < .4 ? 1 : (1 - p) / .6; c.save(); c.translate(e.x, e.y); c.rotate(e.an); arfPic(c, 3, e.col, -z, -z, z * 2, z * 2); c.restore(); }
      else if (e.k === 'cut') { const z = e.z * (.85 + p * .4); c.save(); c.translate(e.x, e.y); c.scale(e.dir, e.up); c.rotate(-.5 + p * .9); c.globalAlpha = p < .5 ? 1 : (1 - p) * 2; arfPic(c, 4, e.col, -z, -z, z * 2, z * 2); c.restore(); }
      else if (e.k === 'beam') { const x = e.f ? e.f.sx : e.x, y = e.f ? e.f.sy : e.y, b = e.z || B(e.f), w = b * .5 * (1 - p * .5); c.globalAlpha = 1 - p; c.drawImage(arfGlow(e.col), x - w, y - b * 1.6, w * 2, b * 1.9); }
      c.globalAlpha = 1; }
    o.over?.(c, P, r, F);
    for (const w of r.fl) { const p = w.t / w.l, z = Math.max(15, w.b * w.z) * (p < .12 ? .6 + p / .12 * .6 : p < .2 ? 1.2 - (p - .12) / .08 * .2 : 1), y = w.y - w.b * .25 * arfEase(p); c.globalAlpha = p > .7 ? (1 - p) / .3 : 1; c.font = `800 ${z}px WonderRound, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = '#43206e'; const m = c.measureText(w.txt).width / 2 + 6, x = Math.max(m, Math.min(W - m, w.x)); c.strokeText(w.txt, x, y); c.fillStyle = w.col; c.fillText(w.txt, x, y); }
    c.restore(); c.globalAlpha = 1;
  };
  const tick = now => {
    if (!r.on || !cv.isConnected) { r.on = false; if (crwNow === r) crwNow = null; return; } requestAnimationFrame(tick); if (document.hidden) { r.last = now; return; } const dt = Math.min(.05, (now - (r.last || now)) / 1000); r.last = now; if (!size()) return;
    if (!r.hero && (r.hero = crwHero(me))) F.find(f => f.hero).col = r.hero.col; if (!r.ready) { r.wait -= dt; r.ready = !!(r.hero && artBitmap('crowd-fighters')?.naturalWidth && artBitmap(o.bg)?.naturalWidth) || r.wait < 0; }
    r.t += dt; step(dt); o.each?.(r, dt); paint(dt);
  };
  cv.addEventListener('pointerdown', e => { const R = cv.getBoundingClientRect(), k = R.width / r.W || 1, x = (e.clientX - R.left) / k, y = (e.clientY - R.top) / k; let best = null, d = 1; for (const f of F) { if (f.hero || f.gone) continue; const b = B(f), q = Math.hypot((x - f.sx) / (b * .32), (y - f.sy + b * .45) / (b * .6)); if (q < d) { d = q; best = f.i; } } o.tap?.(best, (x - r.x0) / r.pw, (y - r.y0) / r.ph); });
  size(); r.last = performance.now(); requestAnimationFrame(tick); return r;
}
