'use strict';
// The hall of six portals (user 2026-12-28 about Solo Sanctum: "I went in, she killed something fast and that was all; Rage 30 and out": no time limit, until her 100 are used up).
// Second look, same day: "not like little coffins ... all turned to the middle, they must look at her and jump out at her", "they jump out by themselves, whatever the order, she need not choose", "no Rage written; doors of different colours, that shining space; one comes out, the door closes".
// A gear hall of realms.js with `arches: true` is played like this: same canvas and fight rules as Treasure Gallop (`Gallop.fight`), another floor (chh-arches). The entry is used when the first boss falls; every boss is paid at once.
const Arches = Object.assign(Object.create(Gallop), {
  rages: [18, 19, 20, 21, 22],                        // in any order, together 100: five bosses a run; the sixth door stays alight
  // where one steps out of the six portals, in shares of the field: a half circle around her; turn = how far it is turned to the middle (1 = half, 2 = from the side; minus = mirrored)
  spots: [[.09, .84], [.085, .42], [.33, .13], [.67, .13], [.915, .42], [.91, .84]], turn: [2, 2, 1, -1, -2, -2],
  walk: .75, blow: 2.2, first: .55, hurt: .045, keepHer: .2, need: 13, pause: .8,
  on: id => !!globalThis.Realms?.get(id)?.arches,
  // foes[0] = the boss chosen in the lobby: he is the first one out
  hall(w, h, foes, soft = 1, rng = Math.random) {
    const g = this.create(w, h, rng), mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, who = mix([0, 1, 2, 3, 4, 5]), col = mix([0, 1, 2, 3, 4, 5]);
    g.B = Math.min(g.B, w * .33); g.G = Math.min(g.B * 1.3, w * .29); g.x = w * .5; g.y = h * .66; g.rage = 0; g.n = 0; g.her = 1; g.soft = soft; g.rages = mix([...this.rages]); g.up = who.indexOf(0); g.wait = 1.3;
    g.gates = this.spots.map(([sx, sy], i) => ({ i, k: col[i], foe: foes[who[i]], sx, sy, turn: this.turn[i], done: 0 })); this.place(g); return g;
  },
  place(g) { for (const a of g.gates) { a.x = a.sx * g.w; a.y = a.sy * g.h; } },
  over(g) { return g.rage >= 100; },
  // the next door: any one that is still alight, rather not the one she stands at
  next(g) { const l = g.gates.filter(a => !a.done), far = l.filter(a => Math.hypot(a.x - g.x, a.y - g.y) > g.B * 1.2), q = far.length ? far : l; return q[Math.floor(g.rng() * q.length)].i; },
  // he jumps at her: lands in front of her on the way from his door; if there is no room she rides a step aside
  land(g, a) {
    const B = g.B, dx = a.x - g.x, dy = a.y - g.y, d = Math.hypot(dx, dy) || 1, k = Math.min(1, Math.max(0, d - B * .7) / d, B * 1.45 / d), X = Math.max(B * .8, Math.min(g.w - B * .8, g.x + dx * k)), Y = Math.max(g.h * .24, Math.min(g.h * .97, g.y + dy * k));
    return [X, Y, Math.abs(X - g.x) < B * 1.25 && Math.abs(Y - g.y) < B * .7 ? [Math.max(0, Math.min(g.w, X + (g.x < X || g.x === X && X > g.w / 2 ? -1 : 1) * B * 1.4)), Math.min(g.h, Math.max(g.y, Y + B * .3))] : null];
  },
  chest(g) { const a = g.gates[g.at]; g.foe = null; a.done = g.t || .01; g.wait = this.pause; g.ev.push(['shut', a]); if (!this.over(g)) g.up = this.next(g); },
  step(g, dt, hit) {
    this.tick(g, dt); if (g.foe) { g.her = g.foe.her; return; } if (this.over(g) || (g.wait -= dt) > 0) return;
    const a = g.gates[g.up], [X, Y, side] = this.land(g, a), [tx, ty] = [g.tx, g.ty], rage = g.rages[g.n]; g.at = a.i; g.up = -1;
    const f = this.meet(g, a.x - Math.sign(a.turn) * g.G * .1, a.y - g.B * .06, a.foe.art, hit); f.hx = X; f.hy = Y; f.max = f.hp = Math.round(hit * Math.max(5, (this.need + (rage - 20) * .4) * g.soft)); f.next = this.walk + this.first; f.her = g.her; f.art = a.foe.art; f.hop = 1; f.rage = rage;
    if (g.held) [g.tx, g.ty] = [tx, ty]; else [g.tx, g.ty] = side || [g.x, g.y]; g.ev.push(['open', a]);
  },
  // --- what a run is worth: the same as one boss of the lobby before (`Realms.part`, first time twice, merged entries), a quarter a boss, five bosses
  total(s, id, f, b, merge = 1) { const p = Realms.part(id, f, b); return Realms.scale(Realms.mask(s, id, f) & (1 << b) ? p : Realms.double(p), merge); },
  part(total, n) { const q = v => Math.floor(v * n / 4) - Math.floor(v * (n - 1) / 4), o = {}; for (const [k, v] of Object.entries(total)) { if (k === 'items') { const it = Object.fromEntries(Object.entries(v).map(([i, m]) => [i, q(m)]).filter(e => e[1])); if (Object.keys(it).length) o.items = it; } else if (q(v)) o[k] = q(v); } return o; },
  // the first boss of a run has fallen: the entries are used, this boss of the tier counts as beaten
  begin(s, id, f, b, merge, now = Date.now()) {
    const v = Realms.state(s, now); if (Realms.left(s, id, now) < merge) return null; v.used[id] = (v.used[id] || 0) + merge; (v.beat[id] ??= {})[f] = (v.beat[id][f] || 0) | (1 << b);
    if (v.beat[id][f] === 15 && f > (v.best[id] || 0)) { v.best[id] = f; return 'cleared'; } return 'used';
  },
  log(s, id, f, k, m, r, now = Date.now()) { const v = Realms.raw(s); v.log.unshift({ t: now, id, f, k, m, r }); v.log.length = Math.min(v.log.length, Realms.logMax); }
});
globalThis.Arches = Arches;

/* ARCHES_UI */
let arcR = null;
function arcStart(id, f, b, merge = 1) {
  const R = Realms.get(id), power = stats().power; if (Realms.left(S, id) < merge) return realmNotice(id);
  if (!Realms.open(S, id, f) || !Realms.ready(S, id, f, b, power)) return rlPop(`<h2>Not yet</h2><p>This boss of T${f} needs <b>Lv. ${Realms.gearLv(f, b)}</b>; you are Lv. ${Realms.heroLv(S)}. Your entry is kept.</p>${rlLower(id, f, power)}`);
  // the chosen boss and five others of this hall wait behind the gates
  const top = Realms.floorsOf(id), g2 = f < top ? f + 1 : f - 1, foes = [...[0, 1, 2, 3].map(i => Realms.boss(id, f, i)), Realms.boss(id, g2, 0), Realms.boss(id, g2, 1)].map(x => ({ art: x.art, name: x.name })); foes.forEach(x => artBitmap(x.art)); artBitmap('chh-arches');
  clearInterval(realmTimer); tglVars(); tglBuild(); const lv = Realms.boss(id, f, b).lv, soft = Math.max(.45, Math.min(1, Math.pow(lv / Math.max(1, level()), 1.2)));
  $('#main').innerHTML = `<section class="tgl-room ride arc-room"><canvas id="tglCv" style="background-image:url('${artPath('chh-arches')}')" aria-label="Hall of six portals. Hold a finger where she should ride."></canvas>
    <div class="tgl-top"><button data-back aria-label="Back" onclick="arcLeave()">‹</button><div class="tgl-hud"><span class="arc-rage"><small>Rage</small><i><u id="arcBar"></u></i><b id="arcN">0/100</b></span><span>${uiIcon('gold')}<b id="arc-gold">0</b></span><span>${uiIcon('equipment')}<b id="arc-gear">0</b></span></div></div>
    <div class="tgl-say" id="tglSay" hidden></div></section>`;
  const st = WonderGear.stats(S), e = WonderScale.foe(level(), 1, 10), q = { stats: st, enemy: { def: e.def, edef: e.edef } };
  const cv = $('#tglCv'), r = { on: true, tall: ARC_ART.tall, cv, c: cv.getContext?.('2d'), id, f, b, merge, total: Arches.total(S, id, f, b, merge), got: {}, fx: [], num: [], f: 0, go: 0, t: 0, size: .8, used: false, tier: f, hit1: Math.max(1, Math.round((st.attack * heroMitK(q) + heroElem(q)) * .64 * (1 + (st.damageBonus || 0) / 100))), make: (w, h) => Arches.hall(w, h, foes, soft), fit: g => Arches.place(g) };
  arcR = r; tglSize(r); if (!r.g) { arcR = null; return showRealm(id); }
  let pid = null; const at = ev => { const b = cv.getBoundingClientRect(); r.g.held = true; r.g.tx = Math.max(0, Math.min(r.g.w, ev.clientX - b.left - r.x0)); r.g.ty = Math.max(0, Math.min(r.g.h, ev.clientY - b.top - r.y0)); };
  cv.onpointerdown = ev => { pid = ev.pointerId; try { cv.setPointerCapture(pid); } catch { } at(ev); ev.preventDefault(); }; cv.onpointermove = ev => { if (ev.pointerId === pid) at(ev); }; cv.onpointerup = cv.onpointercancel = ev => { if (ev.pointerId === pid) { pid = null; r.g.held = false; } };
  tglSay('Here they come!', '#e2bf6e', true); let last = performance.now();
  const loop = now => { if (arcR !== r || !r.on) return; if (screen !== 'realms' || !cv.isConnected) { arcStop(r); return; } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!$('#modal')?.open) arcStep(r, dt); if (r.on) tglDraw(r); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
function arcStep(r, dt) {
  tglSize(r); const g = r.g; r.t += dt; if (r.end) { if ((r.end += dt) > 2.1) { r.on = false; arcShow(r); return; } }
  Arches.step(g, dt, r.hit1); const v = Math.hypot(g.vx, g.vy) / g.sp; r.go += ((v > .1 ? 1 : 0) - r.go) * Math.min(1, dt * 10); r.f = (r.f + dt * (12 + 13 * v)) % 16;
  for (const [n, x] of g.ev.splice(0)) {
    if (n === 'open') { r.name = x.foe.name; r.nameW = 0; r.bar = null; wowSfx?.('open'); }
    else if (n === 'fell') arcPaid(r, x);
    else if (n === 'left') { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 190; r.fx.push({ x: x.x, y: x.y - g.B * .4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, t: 0, l: .5 + Math.random() * .3, k: 1, s: 4 + Math.random() * 5 }); } }
    else if (n === 'shut') { if (Arches.over(g) && !r.end) { r.end = .01; tglSay('Rage is full!', '#e2bf6e', true); wowSfx?.('levelup'); } }
    else tglFightEv(r, n, x);
  }
}
// A boss is down: his Rage is added, his share is hers at once.
function arcPaid(r, f) {
  const g = r.g, B = g.B; g.n++; g.rage = Math.min(100, g.rage + f.rage); r.num = r.num.slice(-1); wowSfx?.('crit');
  if (!r.used) { r.used = true; vowWin(); r.clear = Arches.begin(S, r.id, r.tier, r.b, r.merge) === 'cleared'; if (typeof trailTick === 'function') { trailTick('realm'); rlHallTick(r.id, null); } }
  const add = Arches.part(r.total, g.n); if (add.gold) add.gold = Math.round(add.gold * Realms.goldMul()); Realms.give(S, add, r.id, r.tier); r.got = Realms.add(r.got, add); save(); wallet?.();
  if (Object.keys(add).length) tglPop(r, { x: f.x, y: f.y, big: true }, add);
  const bar = $('#arcBar'), n = $('#arcN'); if (bar?.style) bar.style.width = g.rage + '%'; if (n) n.textContent = g.rage + '/100'; for (const k of ['gold', 'gear']) { const el = $('#arc-' + k); if (el) el.textContent = tglN(r.got[k] || 0); }
}
function arcStop(r) { if (!r || r.shut) return; r.shut = true; r.on = false; if (arcR === r) arcR = null; if (r.used) { Arches.log(S, r.id, r.tier, r.g.n, r.merge, r.got); save(); } }
function arcShow(r) {
  arcStop(r); if (screen !== 'realms') return; realmMerge = 1; showRealm(r.id); const left = Realms.left(S, r.id), n = r.g.n;
  resultShow({ title: r.clear ? 'Tier cleared!' : 'Victory!', kicker: `${Realms.get(r.id).name} · T${r.tier} · ${n} ${n === 1 ? 'boss' : 'bosses'} beaten${r.merge > 1 ? ' · Merge ×' + r.merge : ''}`, stars: n >= 5 ? 3 : n >= 3 ? 2 : 1, win: true, body: `<div class="bag-gains">${rlGains(r.got)}</div>`, buttons: [...(left ? [[`Again · ${left} left`, 'gold', `resultClose();arcStart('${r.id}',${r.tier},${r.b})`]] : []), ['Collect', left ? 'violet' : 'gold', '']] });
}
function arcLeave() {
  const r = arcR; if (!r?.on) { showRealm(realmPick); return; } if (r.end) return;
  if (!r.used) { arcStop(r); showRealm(r.id); return; }
  sureAsk('Leave the hall?', [['keep', 'What the beaten bosses paid is yours.'], ['lose', `The rest of this run: ${100 - r.g.rage} Rage.`]], 'Leave', () => arcShow(r), { no: 'Fight on' });
}
function arcRules() { howPop('Six portals', [[arcPic(), 'They come by themselves', 'Any door, straight at you.'], [howPic('guardian-t16'), 'Beat them', 'She shoots by herself.'], [howPic('trek-chest-open'), 'Five bosses', 'Then Rage is 100. Each one pays.']], 'No time limit. Hold a finger to ride away from his shadow.'); }
// --- the portals: every door is a light of its own colour; its boss steps out and the wooden door closes behind him.
// The pictures lie below the floor in the same file (scripts/build-arches-art.py writes ARC_ART: cells, outline of the hole).
const ARC_ART = {"s":{"w":579,"h":670,"hole":[[0.602,0.125],[0.582,0.13],[0.561,0.143],[0.542,0.16],[0.527,0.177],[0.517,0.195],[0.506,0.212],[0.498,0.23],[0.491,0.247],[0.484,0.265],[0.491,0.283],[0.48,0.299],[0.467,0.316],[0.468,0.334],[0.464,0.351],[0.463,0.369],[0.465,0.386],[0.462,0.404],[0.462,0.421],[0.462,0.439],[0.463,0.456],[0.463,0.474],[0.464,0.491],[0.471,0.509],[0.491,0.513],[0.493,0.53],[0.502,0.545],[0.511,0.563],[0.497,0.579],[0.482,0.596],[0.487,0.614],[0.496,0.631],[0.503,0.649],[0.514,0.666],[0.53,0.684],[0.549,0.7],[0.561,0.708],[0.582,0.723],[0.602,0.719],[0.622,0.716],[0.642,0.703],[0.661,0.685],[0.676,0.668],[0.686,0.65],[0.694,0.633],[0.703,0.615],[0.71,0.598],[0.717,0.58],[0.724,0.563],[0.728,0.545],[0.732,0.528],[0.736,0.51],[0.738,0.493],[0.74,0.475],[0.74,0.458],[0.741,0.44],[0.742,0.423],[0.741,0.405],[0.738,0.388],[0.738,0.37],[0.737,0.353],[0.734,0.335],[0.731,0.318],[0.725,0.3],[0.721,0.283],[0.714,0.265],[0.709,0.247],[0.702,0.23],[0.694,0.212],[0.686,0.195],[0.676,0.177],[0.664,0.16],[0.646,0.142],[0.626,0.132],[0.605,0.126]]},"m":{"w":612,"h":653,"hole":[[0.596,0.129],[0.576,0.134],[0.556,0.142],[0.536,0.154],[0.516,0.17],[0.497,0.188],[0.481,0.207],[0.468,0.226],[0.457,0.244],[0.447,0.263],[0.438,0.282],[0.436,0.3],[0.427,0.319],[0.42,0.338],[0.415,0.356],[0.412,0.375],[0.41,0.394],[0.41,0.413],[0.409,0.431],[0.41,0.45],[0.41,0.469],[0.41,0.487],[0.412,0.506],[0.422,0.523],[0.442,0.534],[0.437,0.553],[0.451,0.571],[0.444,0.59],[0.434,0.609],[0.435,0.627],[0.445,0.646],[0.457,0.665],[0.471,0.684],[0.488,0.702],[0.508,0.717],[0.527,0.732],[0.547,0.739],[0.567,0.742],[0.587,0.734],[0.607,0.733],[0.627,0.723],[0.647,0.712],[0.667,0.694],[0.684,0.675],[0.696,0.656],[0.707,0.638],[0.717,0.619],[0.726,0.6],[0.734,0.581],[0.74,0.563],[0.746,0.544],[0.751,0.525],[0.754,0.507],[0.757,0.488],[0.759,0.469],[0.76,0.451],[0.76,0.432],[0.759,0.413],[0.759,0.395],[0.758,0.376],[0.755,0.357],[0.751,0.338],[0.748,0.32],[0.743,0.301],[0.738,0.282],[0.731,0.264],[0.721,0.245],[0.714,0.226],[0.702,0.208],[0.691,0.189],[0.676,0.17],[0.657,0.152],[0.637,0.141],[0.617,0.134],[0.597,0.129]]},"at":{"m":[8,2888],"M":[628,2888],"s":[8,3549],"S":[595,3549],"g":[1182,3549]},"tall":1.46771};
const ARC_HUE = [[168, 196, 0, '#5fd6c4'], [203, 236, 0, '#6fa6ff'], [252, 282, .05, '#a884ff'], [328, 300, .1, '#ee8fd0'], [45, 30, .2, '#f3c65e'], [12, 348, .1, '#f08a5a']], ARC_FOOT = { s: [.8, .8], m: [.67, .86] }, arcLights = [];
// the galaxy of one colour: the painted blue one with its hues turned (pixels, because iPad Safari has no canvas filter)
function arcLight(k) {
  if (arcLights[k]) return arcLights[k]; const im = artBitmap('chh-arches'); if (!im?.complete || !im.naturalWidth) return null; const n = 320, v = document.createElement('canvas'); v.width = v.height = n; const c = v.getContext('2d', { willReadFrequently: true }); c.drawImage(im, ...ARC_ART.at.g, 512, 512, 0, 0, n, n);
  // two tones: what is light blue in the painting takes the first hue, what is violet the second; warm colours are lifted, or their darks turn brown
  const d = c.getImageData(0, 0, n, n), p = d.data, [h1, h2, up] = ARC_HUE[k], turn = ((h2 - h1 + 540) % 360) - 180, hue = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = m => { const q = (m + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1))); }; return [f(0), f(8), f(4)]; };
  for (let i = 0; i < p.length; i += 4) { const R = p[i], G = p[i + 1], B = p[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), l0 = (mx + mn) / 510, s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255)), v = Math.max(0, Math.min(1, .5 + (R - G) / 90)); const [r, g, b] = hue((h1 + turn * v + 360) % 360, Math.min(1, s * (.92 + up * 2)), up + (1 - up) * l0); p[i] = r; p[i + 1] = g; p[i + 2] = b; }
  c.putImageData(d, 0, 0); return arcLights[k] = v;
}
const arcGlows = {}; function arcGlow(k) { if (arcGlows[k]) return arcGlows[k]; const v = arcGlows[k] = document.createElement('canvas'); v.width = v.height = 128; const c = v.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64), q = ARC_HUE[k][3]; g.addColorStop(0, q + 'e0'); g.addColorStop(.45, q + '70'); g.addColorStop(1, q + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return v; }
// one gate in its own small space: (0,0) = the place where one steps out, u = size of a picture's pixel, turn = 1 | 2 (minus = mirrored), k = colour, shut = 0 ... 1
function arcPaint(c, u, turn, k, shut, t, hot) {
  const im = artBitmap('chh-arches'); if (!im?.complete || !im.naturalWidth || !ARC_ART.s) return; const s = Math.abs(turn) > 1 ? 's' : 'm', q = ARC_ART[s], [ax, ay] = ARC_FOOT[s], F = ARC_ART.at[s], E = ARC_ART.at[s.toUpperCase()], X = -ax * q.w, Y = -ay * q.h;
  const b = q.box ??= (() => { const xs = q.hole.map(p => p[0] * q.w), ys = q.hole.map(p => p[1] * q.h), l = Math.min(...xs), r = Math.max(...xs), o = Math.min(...ys), w = Math.max(...ys), mx = (l + r) / 2, my = (o + w) / 2, hx = (r - l) / 2, hy = (w - o) / 2; return { l, r, mx, my, hx, hy, R: Math.max(...xs.map((x, i) => Math.hypot((x - mx) / hx, (ys[i] - my) / hy))) }; })();
  c.save(); c.scale(turn < 0 ? -u : u, u); const on = 1 - shut;
  if (on > 0) { const L = b.hy * (hot ? 4.4 : 3.5); c.globalAlpha = on * (hot ? .95 : .7); c.drawImage(arcGlow(k), X + b.mx - L * .42, Y + b.my - L / 2, L * .84, L); c.globalAlpha = on * .75; c.drawImage(arcGlow(k), -b.hy * .95, -b.hy * .3, b.hy * 1.9, b.hy * .62); }
  c.globalAlpha = 1; if (shut < 1) {
    c.save(); c.beginPath(); q.hole.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](X + p[0] * q.w, Y + p[1] * q.h)); c.clip();
    const g = arcLight(k); if (g) { c.save(); c.translate(X + b.mx, Y + b.my); c.scale(b.hx * b.R, b.hy * b.R); c.rotate(t * .5); c.drawImage(g, -1, -1, 2, 2); c.restore(); }
    if (shut > 0) { const m = b.mx, z = .06 + .94 * shut; for (const o of [0, 1]) { const x0 = o ? m : 0, w = o ? q.w - m : m, e = o ? b.r : b.l; c.save(); c.translate(X + e, 0); c.scale(z, 1); c.drawImage(im, E[0] + x0, E[1], w, q.h, x0 - e, Y, w, q.h); c.restore(); } } c.restore();
  }
  c.drawImage(im, ...F, q.w, q.h, X, Y, q.w, q.h); if (shut >= 1) c.drawImage(im, ...E, q.w, q.h, X, Y, q.w, q.h); c.restore();
}
function arcGate(c, r, a, D) {
  const g = r.g, f = g.foe && g.at === a.i ? g.foe : null, shut = a.done ? 1 : f?.in ? Math.min(1, Math.max(0, f.t - Arches.walk) / .5) : 0;
  c.save(); c.translate(r.x0 + a.x, r.y0 + a.y); arcPaint(c, g.G * D * .00186, a.turn, a.k, shut * shut * (3 - 2 * shut), r.t + a.i * 2, g.up === a.i && g.wait < .5 || f && !f.in); c.restore();
}
// the same door for the rules window
function arcPic() { try { const v = document.createElement('canvas'); v.width = 220; v.height = 260; const c = v.getContext('2d'); c.translate(150, 226); arcPaint(c, 210 / ARC_ART.m.w, 1, 1, 0, 1); return `<img src="${v.toDataURL()}" alt="">`; } catch { return howPic('guardian-t16'); } }
