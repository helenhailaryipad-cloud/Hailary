'use strict';
// The hall of six arches (user 2026-12-28 about Solo Sanctum: "I went in, she killed something fast and that was all; Rage 30 and out". "Think of closed windows, five or six arches; the bosses jump out of them,
// not that huge, you choose which one: you beat him, 23 Rage, then you run to the next; no time limit, until her 100 are used up").
// A gear hall of realms.js with `arches: true` is played like this: same canvas and fight rules as Treasure Gallop (`Gallop.fight`), another floor (chh-arches), the gates of the chest halls.
// Every arch shows the Rage it costs, every boss pays the same, so the small ones first = five bosses instead of four. The entry is used when the first boss falls; every boss is paid at once.
const Arches = Object.assign(Object.create(Gallop), {
  rages: [18, 22, 24, 27, 30, 33],                    // together 154: always four or five bosses until 100
  // feet of the six gates in shares of the field: all along the edges (user drew it: against the walls, the middle stays free for the fight); the boss lands towards the middle
  spots: [[.03, .76], [.03, .37], [.22, .03], [.78, .03], [.97, .37], [.97, .76]],
  walk: .75, blow: 2.2, first: .55, hurt: .045, keepHer: .2, need: 13,
  on: id => !!globalThis.Realms?.get(id)?.arches,
  hall(w, h, foes, soft = 1, rng = Math.random) {
    const g = this.create(w, h, rng), l = [...this.rages]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    g.B = Math.min(g.B, w * .33); g.G = Math.min(g.B * 1.3, w * .29); g.x = w * .5; g.y = h * .66; g.rage = 0; g.n = 0; g.her = 1; g.goal = -1; g.soft = soft; g.gates = l.map((rage, i) => ({ i, rage, foe: foes[i], sx: this.spots[i][0], sy: this.spots[i][1], done: 0 })); this.place(g); return g;
  },
  place(g) { for (const a of g.gates) { a.x = a.sx * g.w; a.y = a.sy * g.h; const dx = g.w * .5 - a.x, dy = g.h * .58 - a.y, d = Math.hypot(dx, dy) || 1, k = g.B * 1.3; a.bx = a.x + dx / d * k; a.by = a.y + Math.max(dy / d * k, g.B * .12); } },
  // where she stands to fight the boss of a gate: a little below him, on the side with more room, never on another gate
  stand(g, a) { const s = a.bx < g.w * .5 ? 1 : -1; return [Math.max(0, Math.min(g.w, a.bx + s * g.B * (g.w > 520 ? 1.3 : .95))), Math.min(g.h, a.by + g.B * (g.w > 520 ? .55 : .72))]; },
  over(g) { return g.rage >= 100 || g.gates.every(a => a.done); },
  // a finger on a closed gate = ride there; on the floor = ride where it is
  tap(g, x, y) {
    if (!g.foe && !this.over(g)) for (const a of g.gates) if (!a.done && Math.abs(x - a.x) < g.G * .5 && y > a.y - g.G * 1.02 && y < a.y + g.G * .12) { g.goal = a.i; [g.tx, g.ty] = this.stand(g, a); return a.i; }
    g.goal = -1; g.tx = Math.max(0, Math.min(g.w, x)); g.ty = Math.max(0, Math.min(g.h, y)); return -1;
  },
  chest(g) { const a = g.gates[g.at]; g.foe = null; g.tx = null; a.done = g.t || .01; g.ev.push(['shut', a]); },
  step(g, dt, hit) {
    this.tick(g, dt); if (g.foe) { g.her = g.foe.her; return; }
    const a = g.gates[g.goal]; if (!a || a.done) return; const [x, y] = this.stand(g, a); if (Math.hypot(g.x - x, g.y - y) > g.B * .45) return;
    g.goal = -1; g.at = a.i; const need = Math.max(5, (this.need + (a.rage - 25) * .3) * g.soft), f = this.meet(g, a.x, a.y - g.B * .06, a.foe.art, hit); f.hx = a.bx; f.hy = a.by; f.max = f.hp = Math.round(hit * need); f.next = this.walk + this.first; f.her = g.her; f.art = a.foe.art; f.hop = 1; f.rage = a.rage; [g.tx, g.ty] = [x, y]; g.ev.push(['open', a]);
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
  const top = Realms.floorsOf(id), g2 = f < top ? f + 1 : f - 1, foes = [...[0, 1, 2, 3].map(i => Realms.boss(id, f, i)), Realms.boss(id, g2, 0), Realms.boss(id, g2, 1)].map(x => ({ art: x.art, name: x.name })); foes.forEach(x => artBitmap(x.art)); artBitmap('chh-chests'); artBitmap('chh-arches');
  clearInterval(realmTimer); tglVars(); tglBuild(); const lv = Realms.boss(id, f, b).lv, soft = Math.max(.45, Math.min(1, Math.pow(lv / Math.max(1, level()), 1.2)));
  $('#main').innerHTML = `<section class="tgl-room ride arc-room"><canvas id="tglCv" style="background-image:url('${artPath('chh-arches')}')" aria-label="Hall of six arches. Tap an arch to call its boss out."></canvas>
    <div class="tgl-top"><button data-back aria-label="Back" onclick="arcLeave()">‹</button><div class="tgl-hud"><span class="arc-rage"><small>Rage</small><i><u id="arcBar"></u></i><b id="arcN">0/100</b></span><span>${uiIcon('gold')}<b id="arc-gold">0</b></span><span>${uiIcon('equipment')}<b id="arc-gear">0</b></span></div></div>
    <div class="tgl-say" id="tglSay" hidden></div></section>`;
  const st = WonderGear.stats(S), e = WonderScale.foe(level(), 1, 10), q = { stats: st, enemy: { def: e.def, edef: e.edef } };
  const cv = $('#tglCv'), r = { on: true, cv, c: cv.getContext?.('2d'), id, f, b, merge, total: Arches.total(S, id, f, b, merge), got: {}, fx: [], num: [], f: 0, go: 0, t: 0, size: .8, used: false, tier: f, hit1: Math.max(1, Math.round((st.attack * heroMitK(q) + heroElem(q)) * .64 * (1 + (st.damageBonus || 0) / 100))), make: (w, h) => Arches.hall(w, h, foes, soft), fit: g => Arches.place(g) };
  arcR = r; tglSize(r); if (!r.g) { arcR = null; return showRealm(id); }
  let pid = null; const at = (ev, first) => { const x = ev.clientX - cv.getBoundingClientRect().left - r.x0, y = ev.clientY - cv.getBoundingClientRect().top - r.y0; if (first) Arches.tap(r.g, x, y); else if (r.g.goal < 0) { r.g.tx = Math.max(0, Math.min(r.g.w, x)); r.g.ty = Math.max(0, Math.min(r.g.h, y)); } };
  cv.onpointerdown = ev => { pid = ev.pointerId; try { cv.setPointerCapture(pid); } catch { } at(ev, true); ev.preventDefault(); }; cv.onpointermove = ev => { if (ev.pointerId === pid) at(ev); }; cv.onpointerup = cv.onpointercancel = ev => { if (ev.pointerId === pid) pid = null; };
  tglSay('Choose an arch!', '#e2bf6e', true); let last = performance.now();
  const loop = now => { if (arcR !== r || !r.on) return; if (screen !== 'realms' || !cv.isConnected) { arcStop(r); return; } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!$('#modal')?.open) arcStep(r, dt); if (r.on) tglDraw(r); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
function arcStep(r, dt) {
  tglSize(r); const g = r.g; r.t += dt; if (r.end) { if ((r.end += dt) > 2.1) { r.on = false; arcShow(r); return; } }
  Arches.step(g, dt, r.hit1); const v = Math.hypot(g.vx, g.vy) / g.sp; r.go += ((v > .1 ? 1 : 0) - r.go) * Math.min(1, dt * 10); r.f = (r.f + dt * (12 + 13 * v)) % 16;
  for (const [n, x] of g.ev.splice(0)) {
    if (n === 'open') { r.name = x.foe.name; r.nameW = 0; r.bar = null; wowSfx?.('open'); }
    else if (n === 'fell') arcPaid(r, x);
    else if (n === 'left') { for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, s = 60 + Math.random() * 190; r.fx.push({ x: x.x, y: x.y - g.B * .4, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, t: 0, l: .5 + Math.random() * .3, k: 1, s: 4 + Math.random() * 5 }); } }
    else if (n === 'shut') { if (Arches.over(g) && !r.end) { r.end = .01; tglSay(g.rage >= 100 ? 'Rage is full!' : 'All arches are empty!', '#e2bf6e', true); wowSfx?.('levelup'); } }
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
function arcRules() { howPop('Six arches', [[`<div class="chh-hw" style="background-image:url('${artPath('chh-chests')}')"></div>`, 'Tap an arch', 'Its boss jumps out.'], [howPic('guardian-t16'), 'Beat him', 'Each boss pays the same and adds his Rage.'], [howPic('trek-chest-open'), 'Until Rage is 100', 'Small Rage first: five bosses instead of four.']], 'No time limit. Move aside when a shadow shows where he throws.'); }
// --- the gates: closed with their Rage on a plate, open while the boss is out, dim when he is beaten
function arcGate(c, r, a, D) {
  const g = r.g, im = artBitmap('chh-chests'); if (!im?.complete || !im.naturalWidth) return; const x = r.x0 + a.x, y = r.y0 + a.y, h = g.G * D, w = h * 720 / 792, out = g.foe && g.at === a.i, lit = out ? Math.min(1, g.foe.t / .18) * (g.foe.dead ? 1 - Math.min(1, g.foe.dead / Gallop.fade) : 1) : 0, want = g.goal === a.i;
  c.globalAlpha = .9; c.drawImage(tglGlow(), x - w * .55, y - h * .09, w * 1.1, h * .18);
  if (want || lit) { c.globalAlpha = want ? .8 : lit; const L = w * 1.35; c.drawImage(tglShine(), x - L / 2, y - h * .52 - L / 2, L, L); }
  c.globalAlpha = a.done ? .5 : 1; c.drawImage(im, 0, 990, 720, 792, x - w / 2, y - h + 4, w, h); if (lit) { c.globalAlpha = lit; c.drawImage(im, 720, 990, 720, 792, x - w / 2, y - h + 4, w, h); }
  c.globalAlpha = 1; if (a.done || out) return;
  const sm = r.W < 560, t = 'Rage ' + a.rage, fw = sm ? 62 : 82, fh = sm ? 20 : 25, py = y - h * .47; c.fillStyle = '#fffaf0f2'; c.strokeStyle = '#d9b25c'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x - fw / 2, py - fh / 2, fw, fh, fh / 2); c.fill(); c.stroke(); c.fillStyle = '#8a3a1c'; c.font = `800 ${sm ? 13 : 16}px Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, py + 1);
}
