// The crowd battles (2026-12-31, the user: "they just stand there like avatars and lose health, that will not do; we need a fight"):
// Storm Brawl and Totem War drawn as real fighters on one canvas over the whole window. The rules (Brawl.tick, warStep) are untouched;
// this only shows them: who walks, who strikes whom (g.ev = the blows of a step), health, falls. A picture bigger than the window slides
// with the hero. Pictures: crowd-fighters (scripts/build-crowd-art.py), magic of arenafight.js. Names crw* / .crw-*.
const CRW_CREW = [['saber', 'storm', 1, [188, 323, 291, 323, 174, 323]], ['assassin', 'viper', 1, [201, 324, 217, 324, 174, 323]], ['paladin', 'frost', 1, [273, 323, 280, 323, 234, 322]], ['saber', 'dragon', 1, [187, 324, 286, 324, 178, 324]], ['assassin', 'crimson', 1, [224, 323, 235, 323, 171, 323]], ['paladin', 'celestial', 1, [270, 323, 282, 323, 315, 323]], ['caster', 'frost', 0, [188, 323, 258, 323, 173, 322]], ['summoner', 'phoenix', 0, [252, 324, 241, 323, 172, 324]], ['caster', 'ember', 0, [195, 324, 229, 323, 171, 324]], ['summoner', 'koi', 0, [239, 323, 235, 323, 190, 323]], ['caster', 'tide', 0, [196, 323, 229, 323, 169, 323]], ['summoner', 'star', 0, [236, 323, 217, 324, 180, 323]], ['caster', 'cosmos', 0, [216, 323, 234, 324, 190, 324]], ['summoner', 'owl', 0, [238, 323, 239, 323, 175, 323]]];
const CRW_W = 480, CRW_H = 330, CRW_BODY = 320, CRW_MEN = ['Kael', 'Pip', 'Orin', 'Thane', 'Corin', 'Dax'];
let crwNow = null;
// every name gets a figure of its own (men and women apart)
function crwCast(list) { const used = [new Set(), new Set()], ids = [[], []]; CRW_CREW.forEach((c, i) => ids[c[2]].push(i)); return list.map(({ name, male }) => { const L = ids[male ? 1 : 0], U = used[male ? 1 : 0]; if (U.size >= L.length) U.clear(); let k = [...String(name)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7) % L.length; while (U.has(k)) k = (k + 1) % L.length; U.add(k); return L[k]; }); }
// the hero in the same three poses, painted once: { cv, feet, scale }. A picture that came out empty (a device short of memory) is painted again, else only a shadow would fight.
function crwHero(me) { const h = crwHeroPic(me); if (!h) return null; const t = document.createElement('canvas'), c = t.getContext('2d'); t.width = 12; t.height = 8; c.drawImage(h.im, 0, 0, 12, 8); try { const d = c.getImageData(0, 0, 12, 8).data; for (let i = 3; i < d.length; i += 4) if (d[i] > 12) return h; } catch { return h; } return null; }
function crwHeroPic(me) {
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
// a whole painted figure that only stands there (newcomers, pupils, a mentor, a painted hero): measured once, where its feet are
const crwStood = {};
function crwStand(art) {
  const im = artBitmap(art); if (!im?.naturalWidth) return { im: null, feet: [0, 0] }; if (crwStood[art]) return crwStood[art];
  const w = im.naturalWidth, h = im.naturalHeight, k = 160 / h, t = document.createElement('canvas'), W = t.width = Math.ceil(w * k), c = t.getContext('2d', { willReadFrequently: true }); t.height = 160; c.drawImage(im, 0, 0, W, 160); let top = 0, low = 159, x = W / 2;
  try { const d = c.getImageData(0, 0, W, 160).data, row = y => { const a = []; for (let i = 0; i < W; i++) if (d[(y * W + i) * 4 + 3] > 120) a.push(i); return a; }; while (top < 150 && !row(top).length) top++; while (low > top && !row(low).length) low--; const feet = []; for (let y = Math.max(top, low - 9); y <= low; y++) feet.push(...row(y)); feet.sort((a, b) => a - b); x = (feet[0] + feet[feet.length - 1]) / 2; const mid = row(Math.round((top + low) / 2)); if (mid.length) x = (x + mid[mid.length >> 1]) / 2; } catch { /* unreadable: the middle */ }
  return crwStood[art] = { im, w, h, feet: [1, 1, 1].flatMap(() => [x / k, (low + 1) / k]), body: (low + 1 - top) / k, row: 0, one: true };
}
// she herself, standing with free hands
function crwAtEase(me) {
  if (me.cls !== 'archer') { const a = crwStand(HERO_ART[me.cls].art + '-look-' + me.look); return a.im ? { ...a, col: HERO_ART[me.cls].looks.find(l => l.id === me.look)?.col || ARF_COL[me.cls] } : null; }
  const im = registeredBareBitmap(); if (!im) return null; const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height; return { im, w, h, feet: [1, 1, 1].flatMap(() => [w / 2, h - 122]), body: 1380, col: ARF_COL.archer, row: 0, one: true };
}
function crwStop() { if (crwNow) { crwNow.on = false; crwNow = null; } }
// o = { bg, pw: width of the picture / its height, map: f => [u, v] on the picture, who: [{ i, hero, name, male, ring }], size: height of a figure (share of the picture),
//       sim: () => the fight, foeOf(f, all), under(c, map, s, dt), over(...), tap(i | null, u, v), state() }
function crwPlay(box, o) {
  crwStop(); const cv = document.createElement('canvas'), c = cv.getContext?.('2d'); if (!c) return null;
  cv.className = 'crw-cv'; box.prepend(cv); artBitmap('crowd-fighters'); artBitmap('arena-fx'); if (!o.clear) artBitmap(o.bg);
  const cast = crwCast(o.who.filter(w => !w.hero && !w.beast && !w.art)), me = arfMe(); let n = 0;
  if (me.cls === 'archer') registeredShootBitmap(); else arfSheets(me.cls, me.look);
  const F = o.who.map(w => { if (w.beast) return { ...w, cls: 'beast', col: w.col || '#ff9a5a', near: true, row: 0, x: 0, y: 0, dir: -1, ox: 0, oy: 0, hp: 1, a: 0, atk: null, next: 9, hurt: -9, gone: 0, phase: 0 }; if (w.art) return { ...w, near: !!ARF_NEAR[w.cls], row: 0, x: 0, y: 0, dir: 1, ox: 0, oy: 0, hp: 1, a: 0, atk: null, next: 9, hurt: -9, gone: 0, phase: Math.random() * 6 }; const k = w.hero ? null : CRW_CREW[cast[n++]], cls = w.hero ? me.cls : k[0], col = w.hero ? '' : HERO_ART[k[0]].looks.find(l => l.id === k[1])?.col || ARF_COL[k[0]]; return { ...w, cls, col, near: !!ARF_NEAR[cls], row: k ? CRW_CREW.indexOf(k) : 0, feet: k?.[3], x: 0, y: 0, dir: 1, ox: 0, oy: 0, hp: 1, a: 0, atk: null, next: Math.random() * 1.5, hurt: -9, gone: 0, phase: Math.random() * 6 }; });
  const r = crwNow = { F, on: true, t: 0, fx: [], fl: [], cx: .5, cy: .5, wait: 4, shake: 0, ready: false, first: true };
  const P = (u, v) => [r.x0 + u * r.pw, r.y0 + v * r.ph], pal = f => f.hero ? r.hero : f.art ? /^arena-fig|-look-/.test(f.art) ? crwStand(f.art) : { im: artBitmap(f.art), w: 600, h: 900, feet: [300, 876, 300, 876, 300, 876], body: 850, row: 0, one: true } : { im: artBitmap('crowd-fighters'), w: CRW_W, h: CRW_H, feet: f.feet, body: CRW_BODY, row: f.row };
  const size = () => { const W = box.clientWidth, H = box.clientHeight + 44; if (!W) return false; if (r.W !== W || r.H !== H) { const q = Math.min(2, window.devicePixelRatio || 1); r.W = W; r.H = H; r.q = q; cv.width = Math.round(W * q); cv.height = Math.round(H * q); cv.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`; r.ph = Math.max(H, W / o.pw) * (o.zoom?.(W, H) || 1); r.pw = r.ph * o.pw; r.first = true; } return true; };
  const B = f => (o.px ? o.px(r) * (f.big || 1) : r.ph * o.size * (.84 + f.y * .3));   // farther away = a little smaller
  const dots = (x, y, col, n, v) => { for (let i = 0; i < n; i++) { const an = Math.random() * 6.28, s = v * (.35 + Math.random() * .75); r.fx.push({ k: 'dot', x, y, vx: Math.cos(an) * s, vy: Math.sin(an) * s - v * .3, g: 460, l: .3 + Math.random() * .35, t: 0, z: 1.5 + Math.random() * 3, col: i % 3 ? col : '#ffffff' }); } };
  // a strike of a on o (another fighter or a point): ev = the real blow, none = a clash without harm between two blows
  const strike = (a, on, ev) => { if (a.gone || a.hp <= 0 && !ev) return; if (a.atk && a.atk.ev && !ev) return; a.atk = { t: 0, on, ev, skill: ev?.skill, done: false }; a.next = 1 + Math.random() * 1.1; };
  const land = (a, k) => { const on = k.on, ev = k.ev, b = a.beast && !on.beast ? B(on) : B(a), x = on.sx ?? 0, y = (on.sy ?? 0) - (on.beast ? B(on) * (.3 + Math.random() * .25) : b * .4), big = ev && (ev.crit || ev.skill);
    if (ev?.miss) { on.dodge = r.t; } else { on.hurt = r.t; on.push = ev ? big ? 1.4 : 1 : .4; on.from = a.dir; const z = b * (big ? .5 : ev ? .32 : .2); r.fx.push({ k: 'star', x, y, l: big ? .4 : .26, t: 0, z, col: a.col, an: Math.random() * 3 }); if (ev && a.near) r.fx.push({ k: 'cut', x, y, l: .26, t: 0, z: z * 1.15, dir: a.dir, up: Math.random() < .5 ? -1 : 1, col: a.col }); if (big) r.fx.push({ k: 'rays', x, y, l: ev.skill ? .85 : .55, t: 0, z: (on.beast ? B(on) * .75 : b) * (ev.skill ? 1.1 : .75), col: a.col, n: ev.skill && (a.cls === 'archer' || a.cls === 'summoner') ? 7 : 6 }); dots(x, y, a.col, ev ? big ? 14 : 8 : 4, b * (ev ? 1.4 : .8)); }
    if (ev && (a.hero || on.hero || ev.crit)) { const mine = a.hero || on.hero, big2 = on.beast && B(on); r.fl.push({ x: big2 ? on.sx + big2 * (.1 + Math.random() * .3) : x - on.dir * b * (.44 + Math.random() * .12), y: big2 ? on.sy - big2 * (.82 + Math.random() * .14) : y - b * .5, txt: ev.miss ? 'Miss' : (ev.crit ? 'Crit ' : '') + '−' + Pvp.short(ev.dmg), col: ev.miss ? '#cfe4ff' : on.hero ? '#ff9a8a' : ev.crit ? '#ffe25a' : '#ffffff', z: mine ? big ? .3 : .24 : .17, b, l: 1, t: 0 }); if (mine) { r.shake = Math.max(r.shake, big ? .8 : .25); try { WowAudio?.play?.(big ? 'crit' : 'hit'); } catch { /* no sound */ } } } };
  const step = dt => {
    o.sim().move?.(dt);
    const g = o.sim(), list = g.fighters, foes = o.foeOf;
    for (const e of (g.ev || []).splice(0)) { const a = F[e.a]; if (e.o != null) strike(a, F[e.o], e); else if (!a.atk && a.next <= 0) strike(a, r.spots[e.spot], null); }
    if (g.next) { const f = F.find(f => f.beast); if (f) { f.beast = g.next.art; f.gold = g.next.gold; f.a = 0; f.x0 = 1; } g.next = null; }
    for (const f of F) { const s = list[f.i], [u, v] = o.map(s, r), dead = s.dead === true || s.dead > 0;
      if (dead && !f.gone) { f.gone = r.t; f.atk = null; } if (!dead && f.gone) { f.gone = 0; f.a = 0; f.x = u; f.y = v; r.fx.push({ k: 'beam', x: 0, y: 0, f, l: .7, t: 0, col: f.col }); }
      if (r.first) { f.x = u; f.y = v; } const px = f.x, py = f.y, q = 1 - Math.exp(-dt * 3.2); if (!f.gone) { f.x += (u - f.x) * q; f.y += (v - f.y) * q; } f.go = Math.hypot((f.x - px) * r.pw, (f.y - py) * r.ph) / Math.max(dt, .001) / B(f);
      f.hp += (Math.max(0, s.hp / s.maxhp) - f.hp) * (1 - Math.exp(-dt * 6)); f.a = f.gone ? Math.max(0, 1 - (r.t - f.gone) / .9) : Math.min(1, f.a + dt * 2); f.boost = s.boost > g.time;
      const foe = foes(s, list), on = f.atk?.on, tx = on ? on.x : foe != null ? F[foe].x : o.goal?.(s)?.[0]; if (f.go > .35 && !on) f.dir = f.x > px ? 1 : -1; else if (tx != null && Math.abs(tx - f.x) > .004) f.dir = tx > f.x ? 1 : -1;
      f.next -= dt; if (foe != null && !f.atk && f.next <= 0 && !f.gone && !g.over) strike(f, F[foe], null);
      if (f.atk) { f.atk.t += dt * (f.atk.skill ? .8 : 1); const T = f.near ? .34 : .4; if (!f.atk.done && f.atk.t >= T) { f.atk.done = true; land(f, f.atk); } if (f.atk.t > .8) f.atk = null; } }
    // nobody stands inside another
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j]; if (a.gone || b.gone || o.fix) continue; const z = B(a), dx = (b.x + b.ox - a.x - a.ox) * r.pw / (z * .86), dy = (b.y + b.oy - a.y - a.oy) * r.ph / (z * .4), d = Math.hypot(dx, dy); if (d < 1) { const m = (1 - d) * dt * 3.2, nx = d > .01 ? dx / d : (i % 2 ? 1 : -1), ny = d > .01 ? dy / d : .2; a.ox -= nx * m * z / r.pw; b.ox += nx * m * z / r.pw; a.oy -= ny * m * z * .4 / r.ph; b.oy += ny * m * z * .4 / r.ph; } }
    for (const f of F) { const k = Math.exp(-dt * .35); f.ox *= k; f.oy *= k; }
    // the picture slides with her
    const h = F.find(f => f.hero), fw = r.W / r.pw, fh = (r.H - 44) / r.ph, lim = (v, w, lo = 0, hi = 1) => hi - lo <= w ? (lo + hi) / 2 : Math.max(lo + w / 2, Math.min(hi - w / 2, v)), k = r.first ? 1 : 1 - Math.exp(-dt * 2.4);
    if (o.fix) { const w = o.fix(r); r.cx = lim(o.at?.(r) ?? .5, fw); r.cy = lim(w, fh, 0, 1 + (o.low || 0)); } else if (!h.gone || r.first) { r.cx += (lim(h.x, fw) - r.cx) * k; r.cy += (lim(h.y - o.size * .4, fh, -Math.min(96, r.H * .11) / r.ph) - r.cy) * k; } r.x0 = r.W / 2 - r.cx * r.pw; r.y0 = (r.H - 44) / 2 - r.cy * r.ph; r.first = false;
    for (const f of F) { [f.sx, f.sy] = P(f.x + f.ox, f.y + f.oy); }
    r.spots = (o.spots || []).map(([u, v]) => { const [sx, sy] = P(u, v); return { x: u, sx, sy, spot: 1 }; });
    for (const e of r.fx) { e.t += dt; if (e.vx != null) { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += e.g * dt; } } r.fx = r.fx.filter(e => e.t < e.l); for (const w of r.fl) w.t += dt; r.fl = r.fl.filter(w => w.t < w.l); r.shake = Math.max(0, r.shake - dt * 4);
  };
  const glow = (x, y, z, col, al) => { c.globalAlpha = al; c.drawImage(arfGlow(col), x - z, y - z, z * 2, z * 2); c.globalAlpha = 1; };
  const figure = f => {
    if (f.beast) return beast(f);
    const A = pal(f), b = B(f); if (!A?.im || !(A.im.width || A.im.naturalWidth) || f.a <= 0) return; const k = f.atk, hu = r.t - f.hurt, dg = r.t - (f.dodge ?? -9); let pose = 0, x = f.sx, y = f.sy, rot = 0, sq = 1;
    if (k) { const t = k.t, reach = Math.max(0, Math.abs(k.on.sx - x) - (k.on.beast ? B(k.on) * (CRW_SHEET[k.on.beast] ? .78 : .42) : b * .5)), go = arfEase(arfPart(t, .04, .3)) - arfEase(arfPart(t, .52, .78)); pose = t < .3 ? 1 : t < .62 ? 2 : 0;
      if (f.near) { x += Math.sign(k.on.sx - x || 1) * Math.min(reach, b * (o.fix ? 9 : .9)) * go; y += Math.max(-b * .4, Math.min(b * .4, k.on.sy - y)) * go * .8 - Math.sin(Math.PI * Math.min(1, t / .34)) * b * (k.skill ? .5 : .12) * (t < .34 ? 1 : 0); rot = f.dir * .1 * go; } else x -= f.dir * b * .06 * Math.sin(Math.PI * arfPart(t, .3, .6)); }
    else if (f.go > .25 && !f.gone) { const s = Math.abs(Math.sin(r.t * 7.5 + f.phase)); y -= s * b * .07; rot = f.dir * .09; }
    if (hu < .3) { const p = hu / .3; x += (f.from || 1) * b * .07 * f.push * Math.sin(Math.PI * p); rot += (f.from || 1) * .08 * f.push * (1 - p); } if (dg < .45) { const p = Math.sin(Math.PI * dg / .45); x -= f.dir * b * .28 * p; y -= b * .08 * p; }
    if (f.gone) { const p = Math.min(1, (r.t - f.gone) / .9); rot -= f.dir * .3 * p; y -= p * b * .12; if (Math.random() < .5) r.fx.push({ k: 'dot', x: x + (Math.random() - .5) * b * .5, y: y - Math.random() * b * .8, vx: 0, vy: -b * .3, g: 0, l: .8, t: 0, z: 2 + Math.random() * 3, col: Math.random() < .4 ? '#ffffff' : f.col }); }
    const small = f.hero ? 1 : pose === 1 && (f.cls === 'caster' || f.cls === 'summoner') ? 1.16 : 1, s = b / A.body * small, [fx, fy] = [A.feet[pose * 2], A.feet[pose * 2 + 1]], br = 1 + Math.sin(r.t * 3 + f.phase) * .008;
    c.globalAlpha = .28 * f.a; c.fillStyle = '#2f1f4a'; c.beginPath(); c.ellipse(f.sx + (x - f.sx) * .9, f.sy, b * .24, b * .06, 0, 0, 7); c.fill();
    if (f.boost) glow(x, y - b * .45, b * .75, '#7ad8ff', .6);
    c.save(); c.globalAlpha = f.a; c.translate(x, y); c.rotate(rot); c.scale(f.dir / br * sq, br); c.drawImage(A.im, A.w * (A.one ? 0 : pose), A.h * A.row, A.w, A.h, -fx * s, -fy * s, A.w * s, A.h * s);
    if (hu < .12) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55 * (1 - hu / .12) * f.a; c.drawImage(A.im, A.w * (A.one ? 0 : pose), A.h * A.row, A.w, A.h, -fx * s, -fy * s, A.w * s, A.h * s); } c.restore(); c.globalAlpha = 1;
    // what flies: arrows, comets, spirits
    if (k && !f.near && k.t > .24 && !k.done) { const p = (k.t - .24) / .16, X = f.sx + f.dir * b * .34, Y = f.sy - b * (f.cls === 'archer' ? .66 : .56), tx = k.on.sx, ty = k.on.sy - (k.on.beast ? B(k.on) : b) * .45, an = Math.atan2(ty - Y, tx - X), z = b * (k.skill ? .8 : k.ev ? .55 : .4); glow(X + (tx - X) * p, Y + (ty - Y) * p, z * .5, f.col, .5); c.save(); c.translate(X + (tx - X) * p, Y + (ty - Y) * p); c.rotate(an); if (Math.cos(an) < 0) c.scale(1, -1); arfPic(c, { archer: 2, caster: 1, summoner: 0 }[f.cls] ?? 1, f.col, -z * .82, -z * .47, z, z); c.restore(); }
  };
  // a beast: the painted sheet with its own strike where there is one (cloud-foe-t<n>: two breaths, wind-up, lunge), else its picture leaps
  const beast = f => {
    const n = +String(f.beast).split('-t')[1], own = CRW_SHEET[f.beast], m = own || typeof CLOUD_FOE_META !== 'undefined' && CLOUD_FOE_META[n], im = artBitmap(m && !own ? 'cloud-foe-t' + n : f.beast), b = B(f); if (!im?.naturalWidth || f.a <= 0) return; const k = f.atk, hu = r.t - f.hurt, t = k ? k.t : 9; let x = f.sx, y = f.sy, rot = 0, sx = 1, sy = 1 + Math.sin(r.t * 2.4) * .012, cell = Math.sin(r.t * 1.9) > 0 ? 0 : 1;
    if (k) { const go = arfEase(arfPart(t, .1, .34)) - arfEase(arfPart(t, .46, .78)), d = Math.max(0, Math.abs(k.on.sx - x) - b * .5), st = m?.[4]; x -= (st ? Math.min(d, b * .12) : d) * go; if (!st) y += (k.on.sy - y) * go * .7 - Math.sin(Math.PI * arfPart(t, .1, .36)) * b * .14; cell = t < .22 ? 2 : t < .6 ? 3 : 0; if (!m) { rot = -.13 * go + .07 * arfPart(t, 0, .1) * (t < .16 ? 1 : 0); sx = 1 + .05 * go; } }
    if (hu < .28) { const p = hu / .28, q = Math.sin(Math.PI * p) * f.push; x += b * .035 * q; sx *= 1 - .035 * q; sy *= 1 + .02 * q; }
    if (f.gone) { const p = Math.min(1, (r.t - f.gone) / .9); y -= p * b * .06; sx *= 1 + p * .1; sy *= 1 + p * .1; if (Math.random() < .9) r.fx.push({ k: 'dot', x: x + (Math.random() - .5) * b * .8, y: y - Math.random() * b * .8, vx: 0, vy: -b * .3, g: 0, l: .9, t: 0, z: 3 + Math.random() * 5, col: Math.random() < .4 ? '#ffffff' : f.col }); }
    c.globalAlpha = .3 * f.a; c.fillStyle = '#2f1f4a'; c.beginPath(); c.ellipse(x, f.sy - (m?.[4] ? b * .03 : 0), b * (m?.[4] ? .8 : .42), b * (m?.[4] ? .05 : .075), 0, 0, 7); c.fill(); if (f.gold) glow(x, y - b * .45, b * .7, '#ffd86a', .55 * f.a);
    const Z = m ? im.naturalHeight : 0, s = m ? b / m[3] * .96 : b / im.naturalHeight, w = m ? Z * s : im.naturalWidth * s, h = m ? Z * s : b, X = m ? -(m[0] + m[2] / 2) * s : -w / 2, bd = globalThis.WonderArtMeta?.[f.beast]?.bounds, Y = m ? -(m[1] + m[3]) * s : -h + (bd ? Math.max(0, im.naturalHeight - bd[1] - bd[3]) * s : 0)/* its paws on the ground, not the edge of the picture */, at = m?.[4] ? [0, 0, 1, 2][cell] : cell, put = () => m ? c.drawImage(im, at * Z, 0, Z, Z, X, Y, w, h) : c.drawImage(im, X, Y, w, h);
    c.save(); c.globalAlpha = f.a; c.translate(x, y); c.rotate(rot); c.scale(sx, sy); put(); if (hu < .11) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4 * (1 - hu / .11) * f.a; put(); } c.restore(); c.globalAlpha = 1;
  };
  const bar = f => { if (o.calm && !o.names || o.names && (f.atk && f.near || f.hero && o.names === 2) || f.gone || f.a < .5 || f.beast || o.low && !f.hero) return; const b = B(f), w = b * (f.hero ? .5 : .36), h = Math.max(4, b * .035), x = f.sx - w / 2, y = f.sy + b * .07; if (!o.names) { c.fillStyle = '#3a2450'; c.beginPath(); c.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, h); c.fill(); c.fillStyle = f.bar || (f.hero ? '#5fd36a' : '#ff8a5a'); c.beginPath(); c.roundRect(x, y, Math.max(h, w * f.hp), h, h); c.fill(); }
    if (f.hero || f.tag || o.aim?.() === f.i) { const z = Math.max(13, b * .095); c.font = `800 ${z}px WonderRound, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.lineJoin = 'round'; c.lineWidth = z * .24; c.strokeStyle = '#43206e'; c.strokeText(f.name, f.sx, y + h + 3); c.fillStyle = '#fff4d8'; c.fillText(f.name, f.sx, y + h + 3); } };
  const paint = dt => {
    const { W, H, q } = r; c.setTransform(q, 0, 0, q, 0, 0); c.globalAlpha = 1; c.imageSmoothingQuality = 'high'; c.save(); if (r.shake) c.translate((Math.random() - .5) * r.shake * 8, (Math.random() - .5) * r.shake * 8);
    const b = o.clear ? null : artBitmap(o.bg); if (o.clear) c.clearRect(-20, -20, W + 40, H + 40); if (b?.naturalWidth) { c.drawImage(b, r.x0, r.y0, r.pw, r.ph); const e = r.y0 + r.ph; if (r.y0 > 0) { c.save(); c.translate(0, 2 * r.y0); c.scale(1, -1); c.drawImage(b, r.x0, r.y0, r.pw, r.ph); c.restore(); } if (e < H) { c.save(); c.translate(0, 2 * e); c.scale(1, -1); c.drawImage(b, r.x0, r.y0, r.pw, r.ph); c.restore(); } }
    o.under?.(c, P, r, F);
    for (const f of F) { if (f.gone || f.beast) continue; const b2 = B(f), aim = o.aim?.() === f.i, col = f.ring || (f.hero ? '#ffd24e' : aim ? '#ff5a4a' : ''); if (f.hero && !o.plain) glow(f.sx, f.sy, b2 * .45, '#ffe07a', .75); if (col && !o.plain) { c.lineWidth = Math.max(2, b2 * .022); c.strokeStyle = col; c.globalAlpha = f.hero || aim ? 1 : .8; c.beginPath(); c.ellipse(f.sx, f.sy, b2 * .27, b2 * .075, 0, 0, 7); c.stroke(); if (aim) { c.beginPath(); c.ellipse(f.sx, f.sy, b2 * .33, b2 * .095, 0, 0, 7); c.strokeStyle = '#ff5a4a'; c.stroke(); } c.globalAlpha = 1; } }
    for (const e of r.fx) if (e.k === 'rays') fxRays(c, e.n, e.col, e.x, e.y, e.z, e.t / e.l);
    for (const e of r.fx) if (e.k === 'floor') { const p = e.t / e.l; c.globalAlpha = 1 - p; c.strokeStyle = e.col; c.lineWidth = e.z * .08 * (1 - p) + 1; c.beginPath(); c.ellipse(e.x, e.y, e.z * p, e.z * p * .28, 0, 0, 7); c.stroke(); c.globalAlpha = 1; }
    const all = [...F.map(f => [f.sy + (f.near && f.atk?.on?.beast ? 1e4 : 0), () => figure(f)]), ...(o.things?.(c, P, r) || [])].sort((a, b) => a[0] - b[0]); for (const x of all) x[1]();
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
    if (!r.hero && (r.hero = o.ease ? crwAtEase(me) : crwHero(me))) F.find(f => f.hero).col = r.hero.col; if (!r.ready) { r.wait -= dt; r.ready = !!(r.hero && artBitmap('crowd-fighters')?.naturalWidth && (o.clear || artBitmap(o.bg)?.naturalWidth)) || r.wait < 0; }
    r.t += dt; step(dt); o.each?.(r, dt); paint(dt);
  };
  cv.addEventListener('pointerdown', e => { const R = cv.getBoundingClientRect(), k = R.width / r.W || 1, x = (e.clientX - R.left) / k, y = (e.clientY - R.top) / k; let best = null, d = 1; for (const f of F) { if (f.hero || f.gone) continue; const b = B(f), q = Math.hypot((x - f.sx) / (b * .32), (y - f.sy + b * .45) / (b * .6)); if (q < d) { d = q; best = f.i; } } o.tap?.(best, (x - r.x0) / r.pw, (y - r.y0) / r.ph); });
  size(); r.last = performance.now(); requestAnimationFrame(tick); return r;
}

// ---- Heroes against a beast (Shadow Hunt, Cloud Hunt, Ally Help, Twin Mirage, the runs of the realms). The page keeps its own clock and only tells
// this picture what happens: crwHit({ by: 0.. | 'foe', dmg, crit, on }), crwFall(), crwFoe(art, gold).
let crwBeast = null;
const CRW_SHEET = { 'skf-lion': [216, 537, 796, 653], 'rally-levi': [98, 575, 1046, 615, 1] };   // a fifth number: three cells, he breathes without changing the picture   // beasts with a sheet of their own: the box of the first cell
// the page: { bg, me: card, foe: card, skip, back, more }
function crwPage(p) { return `<section class="crw gfl-room"><div class="ar-duel2 crw-box" style="--abg:url('${artPath(p.bg)}')"><div class="ar-side me">${p.me}</div><div class="ar-side foe">${p.foe}</div><div class="ar-banner"></div>${p.more || ''}<div class="crw-low">${p.skip ? `<button onclick="${p.skip}">${denPlain}Skip</button>` : ''}</div></div>${p.back ? `<button data-back aria-label="Back" onclick="${p.back}">‹</button>` : ''}</section>`; }
// o = { bg, pw, ring: height of the painted ring (share of the picture), team: [{ name, male }] beside her, foe: { art, gold } }
function crwHunt(o) {
  crwBeast = null; const box = document.querySelector?.('.crw-box'); if (!box?.prepend || !document.createElement) return;
  const n = 1 + (o.team?.length || 0), at = o.at || (n === 1 ? [[.25, 0]] : n === 2 ? [[.32, .05], [.16, -.12]] : o.team[0].art && !o.fresh ? [[.37, .05], [.235, -.11], [.105, .06]] : [[.35, .02], [.17, -.17], [.17, .2]]), g = { time: 0, ev: [], over: false, fighters: [...at.map((p, i) => ({ i, p, hp: 1, maxhp: 1, dead: false })), { i: n, p: o.beastAt || [.71, .02], hp: 1, maxhp: 1, dead: false }], next: o.foe };
  crwBeast = g; g.n = n; g.move = dt => { g.time += dt; };
  crwPlay(box, { bg: o.bg, calm: o.calm, plain: o.plain, ease: o.ease, names: o.names, clear: o.clear, pw: o.pw || 1.5, sim: () => g, px: r => crwPx(r, n) * (o.k || 1), fix: r => { const V = r.H - 44; return (V / 2 - V * (V < 500 ? o.yl || (o.y ? .7 : .82) : o.y || .66)) / r.ph + (o.ring || .7); }, zoom: (W, H) => o.clear ? 3 : Math.max(1, H * 1.06 / Math.max(H, W / (o.pw || 1.5))),
    map: (s, r) => { const b = crwPx(r, n) * (o.k || 1); return [r.cx + (s.p[0] - .5) * r.W / r.pw, (o.ring || .7) + (s.p[1] + .1) * b * 1.5 / r.ph]; },
    who: [{ i: 0, hero: 1, name: heroNm() }, ...(o.team || []).map((t, i) => ({ i: i + 1, name: t.name, male: t.male, tag: n < 3 || !!t.art || !!o.names, ...(t.art ? { art: t.art, cls: t.cls, col: t.col, big: t.big } : {}) })), ...(!o.foe ? [] : [{ i: n, beast: o.foe.art, gold: o.foe.gold, big: o.big || (n > 1 ? 1.75 : 1.65), name: '' }])], foeOf: () => null });
}
const crwPx = (r, n) => { const V = r.H - 44; return Math.min(V * (V < 500 ? .4 : .29), r.W * (n > 1 ? .31 : .36)); };   // how tall a hero stands
function crwHit(e) { const g = crwBeast; if (!g || g.fighters[g.n].dead) return; const b = e.by === 'foe'; g.ev.push(b ? { a: g.n, o: e.on || 0, dmg: e.dmg, crit: e.crit, skill: e.skill } : { a: e.by || 0, o: g.n, dmg: e.dmg, crit: e.crit, skill: e.skill }); if (b) { const f = g.fighters[e.on || 0]; f.hp = Math.max(.35, f.hp - (e.cost || .05)); } }
function crwFall() { const g = crwBeast; if (g) g.fighters[g.n].dead = true; }
function crwLose() { const g = crwBeast; if (g) for (let i = 0; i < g.n; i++) { g.fighters[i].hp = 0; g.fighters[i].dead = true; } }
function crwFoe(art, gold) { const g = crwBeast; if (!g) return; g.fighters[g.n].dead = false; g.next = { art, gold }; }
function crwBar(who, v) { const el = document.querySelectorAll?.('.crw-box .ar-hud i em')[who]; if (el?.style) el.style.width = Math.max(0, Math.min(100, v)) + '%'; }
function crwText(sel, t) { const el = document.querySelector?.(sel); if (el && el.textContent !== t) el.textContent = t; }
// She beats foe after foe (runs of the realms, the Elder Isles). o = { n, foe(i) -> { art, name, sub }, fell(i) -> [[icon, name, count]], live(), end() -> words, done() };
// the cards hold .crw-t2 (name) and .crw-t3 (sub), .crw-get takes what a foe leaves.
function crwRun(o) {
  const st = stats(), live = () => o.live() && !!document.querySelector('.crw-box'); let i = 0;
  const fight = () => {
    if (!live()) return; if (crwNow && !crwNow.ready) return setTimeout(fight, 120);
    if (i >= o.n) { const b = document.querySelector('.crw .ar-banner'); if (b) { b.textContent = o.end(); b.className = 'ar-banner me on'; } return setTimeout(o.done, 1500); }
    const x = o.foe(i); if (i) crwFoe(x.art); else crwBar(0, 100); crwText('.crw-t2', x.name); crwText('.crw-t3', x.sub); crwBar(1, 100);
    let n = 0; const blows = 5, blow = () => {
      if (!live()) return; n++; const left = 100 * (1 - n / blows); crwHit({ by: 0, dmg: Math.round(st.power * (.04 + Math.random() * .04)), crit: Math.random() < .2, skill: n === blows }); setTimeout(() => live() && crwBar(1, left), 380);
      if (n === 2 || n === 4) setTimeout(() => { if (live()) { crwHit({ by: 'foe', dmg: Math.round(st.health * .05), cost: .05 }); crwBar(0, 100 - (i + n / 5) / o.n * 45); } }, 420);
      if (n < blows) return setTimeout(blow, 850);
      setTimeout(() => { if (!live()) return; crwFall(); const ob = document.querySelector('.crw-get'); if (ob) { for (const [icon, name, k] of o.fell(i)) { const d = document.createElement('div'); d.innerHTML = `${icon}<b>+${fmt(k)}</b> ${esc(name)}`; ob.prepend(d); } while (ob.children.length > 5) ob.lastChild.remove(); } i++; setTimeout(fight, 1250); }, 460);
    };
    setTimeout(blow, 650);
  };
  setTimeout(fight, 250);
}

// ---- The page before a fight (2026-12-31, the user: "no empty space, no huge plates; the players, the arena and the shop for the points must be seen"): Star Duel,
// Totem War, Storm Brawl, Shadow Hunt. It IS the place of the fight: whoever fights stands there already, below them one line, one button, small pictures.
// o = { cls, bg, me, foe: cards ('' = none), html (in the scene), row: [[picture, name, js, on, mark]], line, play: [text, js, off], pics: [[icon, name, js, mark]] (half left, half right of the button), tag }
const LBY_BAR = [['Duel', 'swords', 'Duel', "duelGo(Marks.duel()||duelTab)"], ['War', 'flag', 'Totems', "contestGo('War')"], ['Brawl', 'shield', 'Brawl', "contestGo('Brawl')"], ['Hunt', 'paw', 'Hunt', "contestGo('Hunt')"]];
function lbyPage(o) {
  crwStop(); lbyShow?.stop?.(); lbyShow = null;
  const pic = ([i, t, js, dot]) => `<button class="lby-pic" onclick="${js}">${denPlain}<i>${i.startsWith('<') ? i : wico(i)}</i><small>${t}</small>${dot ? '<i class="mk"></i>' : ''}</button>`, n = Math.ceil(o.pics.length / 2), P = o.play;
  $('#main').innerHTML = `<section class="crw gfl-room lby ${o.cls}"><div class="ar-duel2 crw-box" style="--abg:url('${artPath(o.bg)}')">${o.me ? `<div class="ar-side me">${o.me}</div>` : ''}${o.foe ? `<div class="ar-side foe">${o.foe}</div>` : ''}<div class="ar-banner"></div>${o.html || ''}</div>${o.name ? `<b class="kit-tag lby-name">${o.name}</b>` : ''}
   <button data-back aria-label="Back" onclick="${o.back || 'contestLeave()'}">‹</button>
   <div class="gfl-foot"><div class="lby-mid">${o.row ? `<div class="lby-row">${o.row.map(([p, t, js, on, dot, done]) => `<button class="${on ? 'on' : ''}${done ? ' done' : ''}" aria-pressed="${!!on}" onclick="${js}">${denPlain}<i>${p}</i><small>${t}</small>${dot ? '<i class="mk"></i>' : ''}</button>`).join('')}</div>` : ''}
    <p class="lby-line">${o.line}</p><div class="lby-go"><span class="lby-pl">${o.pics.slice(0, n).map(pic).join('')}</span><button class="gml-play" onclick="${P[1]}" ${P[2] ? 'disabled' : ''}>${denPlain}<b>${P[0]}</b></button><span class="lby-pr">${o.pics.slice(n).map(pic).join('')}</span></div></div>
    ${o.bare ? '' : `<div class="gfl-low"><span class="kit-tag">${o.tag || warIcon(3) + '<b>' + fmt(WonderGear.contestState(S).medals) + '</b>'}</span></div>
    <div class="gfl-bar">${LBY_BAR.map(([k, i, t, js]) => `<button class="${o.cls.includes('lby-' + k.toLowerCase()) ? 'on' : ''}" data-pic="${i}" onclick="${js}">${denPlain}<span>${t}</span></button>`).join('')}</div>`}</div></section>`;
  return document.querySelector?.('.crw-box');
}
// a ranking in a window: [{ me, n, name, v, sub }]
function lbyRows(L) { return `<div class="lby-list">${L.map(x => { const a = !x.me && arfOf(x.name); return `<div class="${x.me ? 'me' : ''}"><b>${x.n}</b>${a ? `<img src="${artPath(HERO_ART[a.cls].art + '-face-' + a.look)}" alt="">` : `<img src="${(typeof reinaFaceUrl === 'function' && reinaFaceUrl()) || artPath('reina-avatar')}" alt="">`}<span>${x.me ? esc(heroNm()) : esc(x.name) + ' <small>AI</small>'}</span>${x.ic || ''}${x.sub ? `<i>${x.sub}</i>` : ''}<em>${typeof x.v === 'number' ? fmt(x.v) : x.v}</em></div>`; }).join('')}</div>`; }
let lbyShow = null;
// two who will meet, face to face (the drawing of arenafight.js); foe / me = { cls, look } | null = nobody yet
function lbyTwo(box, bg, me, foe, y) { if (box?.prepend && document.createElement && me && foe) { lbyShow = arfPlay(box, { me, foe, bg, y, banner: () => { }, bars: () => { }, end: () => { }, done: () => { } }); document.querySelectorAll('.lby .ar-hud i em').forEach(e => { if (e.style) e.style.width = '100%'; }); } }
