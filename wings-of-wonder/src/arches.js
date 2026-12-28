'use strict';
// The hall of six arches (user 2026-12-28 about Solo Sanctum: "I went in, she killed something fast and that was all; Rage 30 and out". "Think of closed windows, five or six arches; the bosses jump out of them,
// not that huge, you choose which one: you beat him, 23 Rage, then you run to the next; no time limit, until her 100 are used up").
// A gear hall of realms.js with `arches: true` is played like this: same canvas and fight rules as Treasure Gallop (`Gallop.fight`), another floor (chh-arches), the gates of the chest halls.
// Every arch shows the Rage it costs, every boss pays the same, so the small ones first = five bosses instead of four. The entry is used when the first boss falls; every boss is paid at once.
const Arches = Object.assign(Object.create(Gallop), {
  rages: [18, 22, 24, 27, 30, 33],                    // together 154: always four or five bosses until 100
  // where one steps out of the six gates, in shares of the field: two at the back look at us, the others stand in the side walls and look at the middle (user: "like coffins ... turn them, at the sides, so that there is room to fight")
  spots: [[.05, .83], [.05, .39], [.23, .09], [.77, .09], [.95, .39], [.95, .83]], turn: [1, 1, 0, 0, -1, -1],
  walk: .75, blow: 2.2, first: .55, hurt: .045, keepHer: .2, need: 13,
  on: id => !!globalThis.Realms?.get(id)?.arches,
  hall(w, h, foes, soft = 1, rng = Math.random) {
    const g = this.create(w, h, rng), l = [...this.rages]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    g.B = Math.min(g.B, w * .33); g.G = Math.min(g.B * 1.3, w * .29); g.x = w * .5; g.y = h * .66; g.rage = 0; g.n = 0; g.her = 1; g.goal = -1; g.soft = soft; g.gates = l.map((rage, i) => ({ i, rage, foe: foes[i], sx: this.spots[i][0], sy: this.spots[i][1], turn: this.turn[i], done: 0 })); this.place(g); return g;
  },
  place(g) { for (const a of g.gates) { a.x = a.sx * g.w; a.y = a.sy * g.h; const dx = g.w * .5 - a.x, dy = g.h * .58 - a.y, d = Math.hypot(dx, dy) || 1, k = g.B * 1.3; a.bx = a.x + dx / d * k; a.by = a.y + Math.max(dy / d * k, g.B * .12); } },
  // where she stands to fight the boss of a gate: a little below him, on the side with more room, never on another gate
  stand(g, a) { const s = a.bx < g.w * .5 ? 1 : -1; return [Math.max(0, Math.min(g.w, a.bx + s * g.B * (g.w > 520 ? 1.3 : .95))), Math.min(g.h, a.by + g.B * (g.w > 520 ? .55 : .72))]; },
  over(g) { return g.rage >= 100 || g.gates.every(a => a.done); },
  // a finger on a closed gate = ride there; on the floor = ride where it is
  tap(g, x, y) {
    if (!g.foe && !this.over(g)) for (const a of g.gates) if (!a.done && Math.abs(x - a.x + a.turn * g.G * .22) < g.G * .5 && y > a.y - g.G * 1.25 && y < a.y + g.G * .16) { g.goal = a.i; [g.tx, g.ty] = this.stand(g, a); return a.i; }
    g.goal = -1; g.tx = Math.max(0, Math.min(g.w, x)); g.ty = Math.max(0, Math.min(g.h, y)); return -1;
  },
  chest(g) { const a = g.gates[g.at]; g.foe = null; g.tx = null; a.done = g.t || .01; g.ev.push(['shut', a]); },
  step(g, dt, hit) {
    this.tick(g, dt); if (g.foe) { g.her = g.foe.her; return; }
    const a = g.gates[g.goal]; if (!a || a.done) return; const [x, y] = this.stand(g, a); if (Math.hypot(g.x - x, g.y - y) > g.B * .45) return;
    g.goal = -1; g.at = a.i; const need = Math.max(5, (this.need + (a.rage - 25) * .3) * g.soft), f = this.meet(g, a.x - a.turn * g.G * .14, a.y - g.B * .06, a.foe.art, hit); f.hx = a.bx; f.hy = a.by; f.max = f.hp = Math.round(hit * need); f.next = this.walk + this.first; f.her = g.her; f.art = a.foe.art; f.hop = 1; f.rage = a.rage; [g.tx, g.ty] = [x, y]; g.ev.push(['open', a]);
  },
  // --- what a run is worth: the same as one boss of the lobby before (`Realms.part`, first time twice, merged entries), a quarter a boss; the fifth one comes on top
  total(s, id, f, b, merge = 1) { const p = Realms.part(id, f, b); return Realms.scale(Realms.mask(s, id, f) & (1 << b) ? p : Realms.double(p), merge); },
  part(total, n) { const q = v => Math.floor(v * n / 4) - Math.floor(v * (n - 1) / 4), o = {}; for (const [k, v] of Object.entries(total)) { if (k === 'items') { const it = Object.fromEntries(Object.entries(v).map(([i, m]) => [i, q(m)]).filter(e => e[1])); if (Object.keys(it).length) o.items = it; } else if (q(v)) o[k] = q(v); } return o; },
  // the first boss of a run has fallen: the entries are used, this boss of the tier counts as beaten
  begin(s, id, f, b, merge, now = Date.now()) {
    const v = Realms.state(s, now); if (Realms.left(s, id, now) < merge) return null; v.used[id] = (v.used[id] || 0) + merge; (v.beat[id] ??= {})[f] = (v.beat[id][f] || 0) | (1 << b);
    if (v.beat[id][f] === 15 && f > (v.best[id] || 0)) { v.best[id] = f; return 'cleared'; } return 'used';
  },
  log(s, id, f, k, m, r, now = Date.now()) { const v = Realms.raw(s); v.log.unshift({ t: now, id, f, k, m, r }); v.log.length = Math.min(v.log.length, Realms.logMax); },
  // a rider for the tests: the smallest Rage first
  pilot(g) { if (g.foe || g.goal >= 0 || this.over(g)) return; const a = g.gates.filter(a => !a.done).sort((a, b) => a.rage - b.rage)[0]; this.tap(g, a.x, a.y - g.G * .4); }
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
  $('#main').innerHTML = `<section class="tgl-room ride arc-room"><canvas id="tglCv" style="background-image:url('${artPath('chh-arches')}')" aria-label="Hall of six arches. Tap a door to call its boss out."></canvas>
    <div class="tgl-top"><button data-back aria-label="Back" onclick="arcLeave()">‹</button><div class="tgl-hud"><span class="arc-rage"><small>Rage</small><i><u id="arcBar"></u></i><b id="arcN">0/100</b></span><span>${uiIcon('gold')}<b id="arc-gold">0</b></span><span>${uiIcon('equipment')}<b id="arc-gear">0</b></span></div></div>
    <div class="tgl-say" id="tglSay" hidden></div></section>`;
  const st = WonderGear.stats(S), e = WonderScale.foe(level(), 1, 10), q = { stats: st, enemy: { def: e.def, edef: e.edef } };
  const cv = $('#tglCv'), r = { on: true, tall: ARC_ART.tall, cv, c: cv.getContext?.('2d'), id, f, b, merge, total: Arches.total(S, id, f, b, merge), got: {}, fx: [], num: [], f: 0, go: 0, t: 0, size: .8, used: false, tier: f, hit1: Math.max(1, Math.round((st.attack * heroMitK(q) + heroElem(q)) * .64 * (1 + (st.damageBonus || 0) / 100))), make: (w, h) => Arches.hall(w, h, foes, soft), fit: g => Arches.place(g) };
  arcR = r; tglSize(r); if (!r.g) { arcR = null; return showRealm(id); }
  let pid = null; const at = (ev, first) => { const x = ev.clientX - cv.getBoundingClientRect().left - r.x0, y = ev.clientY - cv.getBoundingClientRect().top - r.y0; if (first) Arches.tap(r.g, x, y); else if (r.g.goal < 0) { r.g.tx = Math.max(0, Math.min(r.g.w, x)); r.g.ty = Math.max(0, Math.min(r.g.h, y)); } };
  cv.onpointerdown = ev => { pid = ev.pointerId; try { cv.setPointerCapture(pid); } catch { } at(ev, true); ev.preventDefault(); }; cv.onpointermove = ev => { if (ev.pointerId === pid) at(ev); }; cv.onpointerup = cv.onpointercancel = ev => { if (ev.pointerId === pid) pid = null; };
  tglSay('Choose a door!', '#e2bf6e', true); let last = performance.now();
  const loop = now => { if (arcR !== r || !r.on) return; if (screen !== 'realms' || !cv.isConnected) { arcStop(r); return; } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!$('#modal')?.open) arcStep(r, dt); if (r.on) tglDraw(r); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
function arcStep(r, dt) {
  tglSize(r); const g = r.g; r.t += dt; if (r.end) { if ((r.end += dt) > 2.1) { r.on = false; arcShow(r); return; } }
  Arches.step(g, dt, r.hit1); const v = Math.hypot(g.vx, g.vy) / g.sp; r.go += ((v > .1 ? 1 : 0) - r.go) * Math.min(1, dt * 10); r.f = (r.f + dt * (12 + 13 * v)) % 16;
  for (const [n, x] of g.ev.splice(0)) {
    if (n === 'open') { r.name = x.foe.name; r.nameW = 0; r.bar = null; wowSfx?.('open'); }
    else if (n === 'fell') arcPaid(r, x);
    else if (n === 'left') { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 190; r.fx.push({ x: x.x, y: x.y - g.B * .4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, t: 0, l: .5 + Math.random() * .3, k: 1, s: 4 + Math.random() * 5 }); } }
    else if (n === 'shut') { if (Arches.over(g) && !r.end) { r.end = .01; tglSay(g.rage >= 100 ? 'Rage is full!' : 'All doors are closed!', '#e2bf6e', true); wowSfx?.('levelup'); } }
    else tglFightEv(r, n, x);
  }
}
// A boss is down: his Rage is added, his share is hers at once.
function arcPaid(r, f) {
  const g = r.g, B = g.B; g.n++; g.rage = Math.min(100, g.rage + f.rage); r.num = r.num.slice(-1); wowSfx?.('crit');
  if (!r.used) { r.used = true; r.clear = Arches.begin(S, r.id, r.tier, r.b, r.merge) === 'cleared'; if (typeof trailTick === 'function') { trailTick('realm'); rlHallTick(r.id, null); } }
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
function arcRules() { howPop('Six arches', [[arcPic(), 'Tap a door', 'Its boss jumps out.'], [howPic('guardian-t16'), 'Beat him', 'Each boss pays the same and adds his Rage.'], [howPic('trek-chest-open'), 'Until Rage is 100', 'Blue doors cost the least, red ones the most.']], 'No time limit. Move aside when a shadow shows where he throws.'); }
// --- the gates: every door is a light of its own colour (blue and green = little Rage, amber and red = much); its boss steps out and the wooden door closes behind him.
// The pictures lie below the floor in the same file (scripts/build-arches-art.py writes ARC_ART: cells, outline of the hole).
const ARC_ART = {"v":"B","f":{"w":694,"h":907,"hole":[[0.494,0.151],[0.47,0.18],[0.44,0.208],[0.42,0.236],[0.388,0.265],[0.353,0.292],[0.323,0.314],[0.308,0.342],[0.293,0.371],[0.27,0.394],[0.248,0.411],[0.241,0.44],[0.235,0.469],[0.217,0.486],[0.221,0.515],[0.222,0.543],[0.205,0.559],[0.212,0.587],[0.206,0.613],[0.225,0.642],[0.235,0.671],[0.256,0.699],[0.249,0.716],[0.25,0.74],[0.259,0.768],[0.264,0.797],[0.263,0.826],[0.26,0.854],[0.269,0.88],[0.263,0.909],[0.287,0.929],[0.316,0.942],[0.354,0.94],[0.391,0.941],[0.429,0.93],[0.466,0.929],[0.504,0.925],[0.541,0.928],[0.579,0.928],[0.616,0.926],[0.654,0.93],[0.681,0.94],[0.707,0.926],[0.74,0.911],[0.735,0.883],[0.737,0.857],[0.738,0.829],[0.736,0.8],[0.74,0.771],[0.748,0.743],[0.758,0.714],[0.742,0.703],[0.761,0.675],[0.772,0.646],[0.793,0.617],[0.794,0.59],[0.795,0.561],[0.781,0.546],[0.78,0.518],[0.784,0.489],[0.766,0.473],[0.762,0.444],[0.753,0.415],[0.736,0.39],[0.711,0.376],[0.696,0.347],[0.681,0.319],[0.658,0.295],[0.621,0.271],[0.59,0.243],[0.565,0.214],[0.537,0.185],[0.517,0.157]]},"s":{"w":410,"h":919,"hole":[[0.687,0.174],[0.658,0.193],[0.641,0.212],[0.617,0.23],[0.59,0.249],[0.564,0.268],[0.531,0.287],[0.509,0.306],[0.499,0.325],[0.49,0.344],[0.479,0.363],[0.449,0.377],[0.444,0.396],[0.422,0.415],[0.419,0.434],[0.419,0.452],[0.392,0.466],[0.394,0.485],[0.398,0.504],[0.388,0.521],[0.383,0.54],[0.391,0.559],[0.377,0.577],[0.385,0.596],[0.403,0.615],[0.429,0.633],[0.437,0.652],[0.463,0.671],[0.479,0.69],[0.485,0.709],[0.487,0.728],[0.5,0.747],[0.51,0.765],[0.513,0.784],[0.508,0.803],[0.498,0.822],[0.495,0.841],[0.538,0.85],[0.58,0.841],[0.622,0.826],[0.663,0.814],[0.698,0.795],[0.722,0.777],[0.739,0.758],[0.743,0.739],[0.733,0.72],[0.76,0.702],[0.756,0.683],[0.763,0.664],[0.771,0.645],[0.784,0.626],[0.783,0.607],[0.796,0.588],[0.806,0.57],[0.819,0.551],[0.816,0.532],[0.821,0.513],[0.811,0.494],[0.814,0.475],[0.82,0.456],[0.805,0.437],[0.804,0.419],[0.804,0.4],[0.785,0.381],[0.784,0.362],[0.78,0.343],[0.773,0.324],[0.765,0.305],[0.744,0.287],[0.728,0.268],[0.717,0.249],[0.709,0.23],[0.703,0.211],[0.699,0.192]]},"at":{"f":[8,2888],"F":[710,2888],"s":[8,3803],"S":[426,3803],"g":[844,3803]},"tall":1.64236};
const ARC_HUE = [[168, 196, 0, '#5fd6c4'], [203, 236, 0, '#6fa6ff'], [252, 282, .05, '#a884ff'], [328, 300, .1, '#ee8fd0'], [45, 30, .2, '#f3c65e'], [12, 348, .1, '#f08a5a']], ARC_FOOT = { A: [[.5, .95], [.8, .8]], B: [[.5, .95], [.76, .84]] }, arcLights = [];
// the galaxy of one colour: the painted blue one with its hues turned (pixels, because iPad Safari has no canvas filter)
function arcLight(k) {
  if (arcLights[k]) return arcLights[k]; const im = artBitmap('chh-arches'); if (!im?.complete || !im.naturalWidth) return null; const n = 320, v = document.createElement('canvas'); v.width = v.height = n; const c = v.getContext('2d', { willReadFrequently: true }); c.drawImage(im, ...ARC_ART.at.g, 512, 512, 0, 0, n, n);
  // two tones: what is light blue in the painting takes the first hue, what is violet the second; warm colours are lifted, or their darks turn brown
  const d = c.getImageData(0, 0, n, n), p = d.data, [h1, h2, up] = ARC_HUE[k], turn = ((h2 - h1 + 540) % 360) - 180, hue = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = m => { const q = (m + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(q - 3, 9 - q, 1))); }; return [f(0), f(8), f(4)]; };
  for (let i = 0; i < p.length; i += 4) { const R = p[i], G = p[i + 1], B = p[i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B), l0 = (mx + mn) / 510, s = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255)), v = Math.max(0, Math.min(1, .5 + (R - G) / 90)); const [r, g, b] = hue((h1 + turn * v + 360) % 360, Math.min(1, s * (.92 + up * 2)), up + (1 - up) * l0); p[i] = r; p[i + 1] = g; p[i + 2] = b; }
  c.putImageData(d, 0, 0); return arcLights[k] = v;
}
const arcGlows = {}; function arcGlow(k) { if (arcGlows[k]) return arcGlows[k]; const v = arcGlows[k] = document.createElement('canvas'); v.width = v.height = 128; const c = v.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64), q = ARC_HUE[k][3]; g.addColorStop(0, q + 'e0'); g.addColorStop(.45, q + '70'); g.addColorStop(1, q + '00'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return v; }
// one gate in its own small space: (0,0) = the place where one steps out, u = size of a picture's pixel, turn = -1 | 0 | 1, k = colour, shut = 0 ... 1
function arcPaint(c, u, turn, k, shut, t, hot) {
  const im = artBitmap('chh-arches'); if (!im?.complete || !im.naturalWidth || !ARC_ART.f) return; const s = turn ? 's' : 'f', q = ARC_ART[s], [ax, ay] = ARC_FOOT[ARC_ART.v][turn ? 1 : 0], F = ARC_ART.at[s], E = ARC_ART.at[s.toUpperCase()], X = -ax * q.w, Y = -ay * q.h;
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
  const g = r.g, f = g.foe && g.at === a.i ? g.foe : null, k = Arches.rages.indexOf(a.rage), h = g.G * 1.28 * D * (ARC_ART.v === 'A' ? .8 : 1), shut = a.done ? 1 : f?.in ? Math.min(1, Math.max(0, f.t - Arches.walk) / .5) : 0;
  c.save(); c.translate(r.x0 + a.x, r.y0 + a.y); arcPaint(c, h / (ARC_ART.f?.h || 900), a.turn, k, shut * shut * (3 - 2 * shut), r.t + a.i * 2, g.goal === a.i || f && !f.in); c.restore();
}
// the same door for the rules window
function arcPic() { try { const v = document.createElement('canvas'); v.width = 220; v.height = 260; const c = v.getContext('2d'); c.translate(110, 246); arcPaint(c, 244 / ARC_ART.f.h, 0, 1, 0, 1); return `<img src="${v.toDataURL()}" alt="">`; } catch { return howPic('guardian-t16'); } }
