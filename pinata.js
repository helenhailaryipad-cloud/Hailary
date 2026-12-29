// Festival Pinatas (2026-12-29). User: "those paper things that people beat with sticks on a holiday ... one can beat with one's own weapon ... they can follow the holidays: a tree and a penguin for New Year, a bat for Halloween, ice cream in summer".
// The last part of the Evening Parade (parade.js), after the quiz, under the same ship: five small ones one after another, then the big one. Everybody strikes together with the own weapon; every blow counts the same,
// strong or new; more people = quicker, never harder. When one bursts, EVERYBODY who struck it gets the same kind of present; things that are used up only. The set follows the season (`seasons`).
// The clock says when they begin (`start`); on a try-out day after her quiz. Guests are simulated (labelled AI) until the live server. Optional save `S.vow.pn` {d = day, g = bits of presents taken, o = 1 all done}, `S.vow.ps` = own start in seconds (try-out days).
const Pinata = {
  start: 18 * 60 + 31, small: 5, pause: 3.4, need: 2, gap: .16, hold: .3, bots: 4.2,   // need = blows for a present; gap / hold = seconds between her taps / while the finger rests; bots = blows a second of all guests together
  hp: [96, 106, 116, 126, 136, 400],
  sets: { party: ['Fish', 'Moon', 'Little Dragon', 'Owl', 'Balloon'], winter: ['Penguin', 'Santa', 'Snowman', 'Gingerbread House', 'Bell', 'Little Deer'] },
  big: { party: 'The Yellow Star', winter: 'The Great Tree' },
  star: { winter: 1 },   // hangs every Saturday of its season, as the fifth, right before the big one
  // Ten seasons of 4 to 7 Saturdays (user 2026-12-29: "every month and a half, so that they do not become boring"): [month, day it begins, set]. A set that is not painted yet = the party set. Paint each one BEFORE its first day.
  seasons: [[1, 8, 'lunar'], [2, 8, 'party'], [3, 8, 'easter'], [4, 19, 'garden'], [6, 1, 'sea'], [7, 16, 'sweet'], [9, 1, 'harvest'], [10, 8, 'spooky'], [11, 3, 'lights'], [12, 1, 'winter']],
  gifts: [['petTreat', 3, 24], ['badgeOre', 2, 18], ['evoOre', 2, 20], ['awakenCore', 2, 18], ['relicDust', 3, 20, 'relics']],
  bigGift: { ascendShard: 2, enchantScroll: 2, wonderCard: 2, stonebag: 1 },
  season(now = Date.now()) { const d = new Date(now), k = (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); return (this.seasons.filter(([m, t]) => m * 100 + t <= k).pop() || this.seasons.at(-1))[2]; },
  set(now = Date.now()) { const s = this.season(now); return this.sets[s] ? s : 'party'; },
  // the six of a day: five small ones out of the set (all of them take turns), then the big one; -> cells of the atlas, 6 = the big picture
  row(d, set) { const st = this.star[set], l = this.sets[set].map((_, i) => i).filter(i => i !== st), week = Math.floor(d / 7), n = this.small - (st === undefined ? 0 : 1); return Array.from({ length: n }, (_, i) => l[(week + i) % l.length]).sort((a, b) => a - b).concat(st === undefined ? [] : st, -1); },
  name(set, cell) { return cell < 0 ? this.big[set] : this.sets[set][cell]; },
  len() { return Math.ceil(this.hp.reduce((a, h) => a + h / this.bots + this.pause, 0)) * 1000 + 8000; },   // the guests alone are through by then
  startOf(v, d) {
    if (v?.ps && Vow.day(v.ps * 1000) === d) return v.ps * 1000;
    if (v?.fs && Vow.extra.includes(d) && Vow.day(v.fs * 1000) === d) return v.fs * 1000 + FestQuiz.len() + 25e3;
    return d * 864e5 + this.start * 6e4;
  },
  at(v, now = Date.now()) {
    const d = Vow.day(now); if (!Vow.isOpen(d) || v?.pn?.d === d && v.pn.o) return { mode: 'off', d }; const s = this.startOf(v, d), t = now - s;
    return t < 0 ? { mode: 'wait', d, left: -t } : t < this.len() ? { mode: 'on', d, t: t / 1000 } : { mode: 'off', d };
  },
  // a try-out day whose quiz is over already: they begin soon after she has come, once
  begin(v, now = Date.now(), wait = 40) {
    const d = Vow.day(now); if (!Vow.extra.includes(d) || v.ps || v.pn?.d === d && v.pn.o || FestQuiz.today(now) || Vow.paradeLeft(now) < this.len() + 6e4 || this.at(v, now).mode !== 'off') return false; v.ps = Math.ceil(now / 1000) + wait; return true;
  },
  // which one hangs there after t seconds when only the guests have struck: {i, hp}
  hung(t) { for (let i = 0; i < this.hp.length; i++) { const s = this.hp[i] / this.bots; if (t < s) return { i, hp: Math.max(4, this.hp[i] - t * this.bots) }; t -= s + this.pause; if (t < 0) return { i: Math.min(this.small, i + 1), hp: this.hp[Math.min(this.small, i + 1)] }; } return { i: this.small, hp: 4 }; },
  // the present of the i-th (0-5) of the day, once: {item: n} or null
  take(v, i, d, rnd = Math.random, open = () => true) {
    if (v.pn?.d !== d) v.pn = { d, g: 0 }; if (v.pn.g & 1 << i) return null; v.pn.g |= 1 << i; if (i === this.small) return { ...this.bigGift };
    const list = this.gifts.filter(x => !x[3] || open(x[3])); let r = rnd() * list.reduce((a, x) => a + x[2], 0); const it = list.find(x => (r -= x[2]) < 0) || list[0]; return { [it[0]]: it[1] };
  },
  over(v, d) { if (v.pn?.d !== d) v.pn = { d, g: 0 }; v.pn.o = 1; },
  valid(v) { const p = v.pn; return (v.ps === undefined || Number.isSafeInteger(v.ps) && v.ps >= 0) && (p === undefined || !!p && typeof p === 'object' && !Array.isArray(p) && Number.isInteger(p.d) && Number.isInteger(p.g) && p.g >= 0 && p.g < 64 && (p.o === undefined || p.o === 1)); }
};
if (typeof globalThis !== 'undefined') globalThis.Pinata = Pinata;

// ================================================================================================ PINATA_UI
// The scene stays the one of the parade (`prdR`): `r.pk` 0 -> 1 carries ship and people to their places and back, `r.pn` = what hangs there. Everything is drawn on the parade's canvas; only the title is html (#pnBox).
const PN_COL = ['#f0c14b', '#fff1cf', '#b697dd', '#c25a78', '#7f9d57', '#7288b8'], pnBolts = new Map();
const pnImg = (set, big) => artBitmap('pinata-' + set + (big ? '-big' : '')), pnOk = im => im?.complete && im.naturalWidth;
function pnLay(r) {   // places of ship, pinata and people for the size of the field
  const W = r.W, H = r.H, ph = W <= 560 && r.tall; if (r.pl?.W === W && r.pl.H === H) return r.pl; const o = { W, H };
  o.sw = ph ? Math.min(W * .8, H * .42) : r.tall ? Math.min(W * .58, H * .42) : Math.min(W * .4, H * .57); o.sh = o.sw * r.sp.ar; o.sy = ph ? Math.max(74, H * .1) : r.tall ? H * .082 : 8; o.top = o.sy + o.sh * .925;
  o.feet = H * (ph ? .86 : r.tall ? .87 : .85); o.fig = H * (ph ? .165 : r.tall ? .167 : .216); const room = o.feet - o.fig * (ph ? 1.18 : .35) - o.top; o.h0 = Math.min(H * (ph ? .23 : .3), room); o.h1 = Math.min(H * (r.tall ? .36 : .55), room, W * (ph ? .8 : .5));
  if (!r.tall) o.h0 = Math.min(H * .4, room); o.x0 = ph ? .33 : r.tall ? .3 : .375; o.x1 = ph ? .33 : r.tall ? .2 : .29;
  o.spots = ph ? [[.13, .5, .8], [.87, .5, .8]] : r.tall ? [[.1, .55, .78], [.9, .55, .78], [.22, .2, .72], [.78, .2, .72]] : [[.245, .3, .78], [.755, .3, .78], [.165, .75, .84], [.835, .75, .84], [.075, .4, .8], [.925, .4, .8]];
  return r.pl = o;
}
function pnSpots(r) { const o = pnLay(r), d = r.H * .16; return o.spots.map(([x, y, z]) => [x * r.W, o.feet - (1 - y) * d, o.fig * z]); }
const pnHero = r => { const o = pnLay(r), b = r.pn?.b || 0; return o.x0 + (o.x1 - o.x0) * b; };
// every picture of the scene: do they hang there, what happens to them
function pnStep(r, dt) {
  const v = S.vow, now = Date.now(), a = Pinata.at(v, now), on = a.mode === 'on' || !!r.pn && !r.pn.end, L = document.querySelector('.prd-room');
  if (r.pk === undefined) r.pk = on ? 1 : 0; r.pk = Math.max(0, Math.min(1, r.pk + (on ? dt : -dt) / 1.2));
  if (on && !r.pn) { const set = Pinata.set(now), h = Pinata.hung(a.t || 0); pnImg(set); pnImg(set, 1); artBitmap('pinata-' + set + '-broken'); artBitmap('pinata-' + set + '-torn'); artBitmap('pinata-sweets'); r.pn = { set, d: a.d, row: Pinata.row(a.d, set), i: h.i, hp: h.hp, sw: 0, sv: 0, in: 0, b: h.i === Pinata.small ? 1 : 0, bots: 0, mine: 0, last: -9, sh: [], cf: [], bang: [], num: [], st: 0, jump: {} }; r.pn.st = pnStage(r.pn); L?.classList?.add?.('pn-on'); pnTitle(r); }
  if (!on && r.pk === 0 && r.pn) { r.pn = null; L?.classList?.remove?.('pn-on'); const e = $('#pnBox'); if (e) e.innerHTML = ''; }
  const p = r.pn, g = r.g; if (!p) return; if (r.pk > 0) { g.next = Math.max(g.next, g.t + 1); g.wish = Math.max(g.wish, g.t + 6); g.pend = 0; }
  p.t = (p.t || 0) + dt; p.in = Math.min(1, p.in + dt / .8); p.sv += (-p.sw * 26 - p.sv * 2.1) * dt; p.sw += p.sv * dt; const big = p.i === Pinata.small; p.b += ((big ? 1 : 0) - p.b) * Math.min(1, dt * 2.4);
  for (const c of p.cf) { c.t += dt; c.vy += 260 * dt; c.vx *= Math.exp(-dt * 1.1); c.vy *= Math.exp(-dt * .9); c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; if (c.y > c.fl) { c.y = c.fl; c.vx = c.vy = c.va = 0; c.t = Math.max(c.t, c.l - .9); } } p.cf = p.cf.filter(c => c.t < c.l).slice(-190);
  for (const l of [p.bang, p.num]) for (const b of l) b.t += dt; p.bang = p.bang.filter(b => b.t < .26); p.num = p.num.filter(b => b.t < b.l); r.quake = Math.max(0, (r.quake || 0) - dt);
  if (p.pop !== undefined) { p.pop += dt; if (p.pop >= Pinata.pause && !p.end) { if (big) { p.end = 1; Pinata.over(v, p.d); save(); r.dirty = 0; r.say = { ship: 1, i: 0, text: 'Thank you for coming!', t: g.t }; return; } delete p.pop; p.i++; p.hp = Pinata.hp[p.i]; p.st = 0; p.hit = 0; p.mine = 0; p.in = 0; p.sw = p.sv = 0; p.sh = []; pnTitle(r); } return; }
  if (r.pk < 1 || p.in < .7) return;
  if (p.held && g.t - p.last >= Pinata.hold) pnBlow(r, -1);
  p.bots += dt * Pinata.bots * (.75 + Math.random() * .5); while (p.bots >= 1) { p.bots--; const n = Math.min(r.guests.length, pnLay(r).spots.length) + 1; p.turn = ((p.turn || 0) + 1 + Math.floor(Math.random() * (n - 1))) % n; pnBlow(r, p.turn); }
  for (const s of p.sh) { s.t += dt; if (s.t >= s.l && !s.done) { s.done = 1; pnLand(r, s); if (p.pop !== undefined) break; } } p.sh = p.sh.filter(s => !s.done);
}
function pnTitle(r) {
  const p = r.pn, e = $('#pnBox'); if (!e) return; const im = c => c < 0 ? `background-image:url('${artPath('pinata-' + p.set + '-big')}');background-size:contain;background-position:50% 0` : `background-image:url('${artPath('pinata-' + p.set)}');background-size:300% 200%;background-position:${c % 3 * 50}% ${Math.floor(c / 3) * 100}%`;
  e.innerHTML = `<h3>${Pinata.name(p.set, p.row[p.i])}</h3><div>${p.row.map((c, i) => `<i class="${i < p.i ? 'done' : i === p.i ? 'now' : ''}${c < 0 ? ' big' : ''}" style="${im(c)}"></i>`).join('')}</div><p ${p.told ? 'hidden' : ''}>Tap the piñata!</p>`;
}
// who: -1 = she, 0 = her friend, 1 ... = the guests. Runs a step ahead, the weapon's light flies over, the blow counts when it lands.
function pnBlow(r, who) {
  const p = r.pn, g = r.g; if (!p || p.pop !== undefined || r.pk < 1) return false; if (who < 0) { if (g.t - p.last < Pinata.gap) return false; p.last = g.t; if (!p.told && ++p.mine > 2) { p.told = 1; const e = document.querySelector('#pnBox p'); if (e) e.hidden = true; } }
  const o = pnLay(r), at = pnWhere(r, who); if (!at) return false; const [x, y, h, look] = at, P = pnBox(r); p.jump[who] = g.t; const tx = P.x + (Math.random() - .5) * P.h * .42, ty = P.y + P.h * (.5 + Math.random() * .3);
  p.sh.push({ who, x: x + Math.sign(r.W / 2 - x) * h * .2, y: y - h * .55, tx, ty, t: 0, l: .2 + Math.random() * .08, k: look.c === 'archer' ? 'arrow' : HERO_ART[look.c]?.bolt || 'orb', col: look.c === 'archer' ? '#ffe08a' : HERO_ART[look.c]?.looks.find(l => l.id === look.l)?.col || '#ffe08a' }); return true;
}
function pnWhere(r, who) {
  const o = pnLay(r); if (who < 0) return [pnHero(r) * r.W, o.feet, o.fig, prdMineOf(r)]; if (who === 0) return [(1 - pnHero(r)) * r.W, o.feet, o.fig, fqMate(r).look]; const own = fqMate(r).own, q = pnSpots(r)[who - 1], u = r.guests[who - 1]; return q && u && u !== own ? [...q, u.look] : null;
}
function pnBox(r) { const o = pnLay(r), p = r.pn, h = o.h0 + (o.h1 - o.h0) * p.b, e = 1 - Math.pow(1 - p.in, 3); return { x: r.W / 2, y: o.top - (1 - e) * h * .7, h, a: e }; }
function pnStrips(r, x, y, n, v, big) { const p = r.pn; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v * (.3 + Math.random() * .7); p.cf.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .3, a: a, va: (Math.random() - .5) * 14, t: 0, l: 2 + Math.random() * 1.6, w: 4 + Math.random() * 5, h: 9 + Math.random() * 9, c: PN_COL[Math.floor(Math.random() * 6)], fl: r.H * (.8 + Math.random() * .15), s: big && Math.random() < .4 ? Math.floor(Math.random() * 8) : -1 }); } }
// A blow that lands (user: "there must be animation, numbers going up, sparkling, so that something happens"): a star of light, paper strips, the toy lights up and swings; HER blows are counted aloud, every tenth with a word;
// at a quarter, a half and three quarters it tears open (`pnSkin`) and sweets fall out.
const PN_WORD = ['Bam!', 'Pow!', 'Whack!', 'Boom!', 'Wow!'];
const pnStage = p => { const k = 1 - p.hp / Pinata.hp[p.i]; return k >= .74 ? 3 : k >= .48 ? 2 : k >= .22 ? 1 : 0; };
function pnCall(r, text, x, y, f, l = .85) { r.pn.num.push({ text, x, y, f, l, t: 0, a: (Math.random() - .5) * .3 }); if (r.pn.num.length > 9) r.pn.num.shift(); }
function pnLand(r, s) {
  const p = r.pn, me = s.who < 0; if (p.pop !== undefined) return; p.hp--; if (me) p.hit = (p.hit || 0) + 1; p.sv += (s.tx > s.x ? 1 : -1) * (me ? 1.5 : .45) * (1 - p.b * .5); if (me) p.flash = r.g.t; p.bang.push({ x: s.tx, y: s.ty, t: 0, a: Math.random() * 6.28, z: me ? 1 : .42 }); pnStrips(r, s.tx, s.ty, me ? 9 : 2, me ? 330 : 150); prdSparks(r, s.tx, s.ty, me ? 8 : 1, me ? 230 : 150);
  if (me) { const P = pnBox(r), n = p.hit, ten = n % 10 === 0, f = Math.max(32, r.fig * .23); wowSfx?.(ten ? 'crit' : 'hit'); pnCall(r, String(n), P.x + (n % 2 ? 1 : -1) * P.h * (.3 + Math.random() * .16), P.y + P.h * (.3 + Math.random() * .2), f * (1 + Math.min(.7, n / 45))); if (ten) { pnCall(r, PN_WORD[(n / 10 - 1) % 5], P.x, P.y + P.h * .3, f * 2, 1.1); r.quake = .16; } }
  if (p.hp <= 0) return pnBurst(r); const st = pnStage(p); if (st > p.st) { p.st = st; p.flash = r.g.t; const P = pnBox(r); pnStrips(r, P.x, P.y + P.h * .6, p.b > .5 ? 60 : 30, 380, true); prdSparks(r, P.x, P.y + P.h * .6, 16, 280); r.quake = .22; p.sv += (Math.random() < .5 ? -1 : 1) * 1.2; wowSfx?.('crit'); }
}
function pnBurst(r) {
  const p = r.pn, P = pnBox(r), big = p.i === Pinata.small, cx = P.x, cy = P.y + P.h * .6; p.pop = 0; p.sh = []; p.num = []; r.quake = big ? .7 : .4; p.boxAt = P; pnStrips(r, cx, cy, big ? 150 : 80, big ? 620 : 430, true); prdSparks(r, cx, cy, big ? 40 : 18, big ? 420 : 280); wowSfx?.('pop'); setTimeout(() => wowSfx?.(big ? 'win' : 'prism'), 160);
  for (let i = -1; i < 7; i++) p.jump[i] = r.g.t + Math.random() * .3; const some = (p.hit || 0) >= Pinata.need, give = some ? Pinata.take(S.vow, p.i, p.d, Math.random, id => typeof Unlocks === 'undefined' || Unlocks.open(S, id)) : null; p.hit = 0;
  if (give) { const [x, y, h] = pnWhere(r, -1); Object.entries(give).forEach(([k, n], j, l) => { WonderGear.bagAdd(S, k, n); artBitmap('forge-' + k); r.fx.push({ kind: 'item', id: k, n, x: x + (j - (l.length - 1) / 2) * r.g.B * .95, y: y - h * .9, t: 0, l: 2.6 }); prdGot(r, k, n); }); save(); r.dirty = 0; }
}
function pnTouch(r, down) { const p = r.pn; if (!p) return; p.held = down; if (down) pnBlow(r, -1); }
// how far somebody has run ahead at a blow: [towards the middle, up], shares of the height
function pnLeap(r, who) { const p = r.pn, u = p && p.jump[who] !== undefined ? (r.g.t - p.jump[who]) / .34 : 9; if (!(u >= 0 && u < 1)) return [0, 0]; const s = Math.sin(u * Math.PI); return [s * .13, s * .1]; }
function pnBolt(kind, col) {   // the light of a weapon, painted once per kind and colour; flies to the right
  const key = kind + col; if (pnBolts.has(key)) return pnBolts.get(key); const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.translate(64, 64); const gr = c.createRadialGradient(0, 0, 0, 0, 0, 62); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = .5; c.fillStyle = gr; c.fillRect(-64, -64, 128, 128); c.globalAlpha = 1; c.lineCap = 'round'; c.lineJoin = 'round';
  const line = (w, s, f) => { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); f(); c.stroke(); }, two = f => { line(13, col, f); line(5, '#fffdf2', f); };
  if (kind === 'arrow') { two(() => { c.moveTo(-46, 0); c.lineTo(38, 0); }); c.fillStyle = '#fffdf2'; c.beginPath(); c.moveTo(56, 0); c.lineTo(30, -13); c.lineTo(36, 0); c.lineTo(30, 13); c.fill(); }
  else if (kind === 'sword') { c.fillStyle = col; c.beginPath(); c.arc(-14, 0, 50, -1.25, 1.25); c.arc(-36, 0, 54, 1.02, -1.02, true); c.fill(); line(5, '#fffdf2', () => c.arc(-14, 0, 47, -1.1, 1.1)); }
  else if (kind === 'dagger') { two(() => { c.moveTo(-30, -26); c.quadraticCurveTo(14, -20, 36, 16); }); two(() => { c.moveTo(-30, 26); c.quadraticCurveTo(14, 20, 36, -16); }); }
  else if (kind === 'hammer') { line(12, col, () => c.arc(0, 0, 34, 0, 6.3)); line(5, '#fffdf2', () => c.arc(0, 0, 34, 0, 6.3)); c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(0, 0, 13, 0, 6.3); c.fill(); }
  else { c.fillStyle = col; c.beginPath(); c.arc(0, 0, 25, 0, 6.3); c.fill(); c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(4, -3, 13, 0, 6.3); c.fill(); if (kind === 'spirit') { c.fillStyle = col; for (const [x, y, z] of [[-34, 10, 9], [-46, -8, 6], [-22, -30, 6]]) { c.beginPath(); c.arc(x, y, z, 0, 6.3); c.fill(); } } }
  pnBolts.set(key, cv); return cv;
}
// The toy as it looks after `st` tears, painted once per step: more and more of its torn picture shows over the whole one (both lie exactly on each other).
const pnSkins = new Map(), PN_OPEN = { big: [[.57, .38, .24], [.33, .6, .27]], small: [[.68, .72, .26], [.36, .72, .24]] };
function pnSkin(set, cell, st) {
  const big = cell < 0, key = set + cell + ':' + st; if (pnSkins.has(key)) return pnSkins.get(key); const im = pnImg(set, big), br = st ? artBitmap('pinata-' + set + (big ? '-broken' : '-torn')) : null; if (!pnOk(im) || br && !pnOk(br)) return st ? pnSkin(set, cell, 0) : null;
  const n = im.naturalWidth / (big ? 1 : 3), cut = (d, i) => d.drawImage(i, big ? 0 : cell % 3 * n, big ? 0 : Math.floor(cell / 3) * n, n, n, 0, 0, n, n), cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'); cut(c, st > 2 ? br : im);
  if (br && st < 3) { const m = document.createElement('canvas'); m.width = m.height = n; const d = m.getContext('2d'); for (const [x, y, q] of PN_OPEN[big ? 'big' : 'small'].slice(0, st)) { const g = d.createRadialGradient(x * n, y * n, q * n * .7, x * n, y * n, q * n); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = g; d.fillRect(0, 0, n, n); } d.globalCompositeOperation = 'source-in'; cut(d, br); c.drawImage(m, 0, 0); }
  pnSkins.set(key, cv); return cv;
}
// its bright outline for the moment of a blow, and the star of light where it lands
let pnStarCv = null; const pnWhites = new Map();
function pnWhite(set, cell) { const k = set + cell; if (pnWhites.has(k)) return pnWhites.get(k); const s = pnSkin(set, cell, 0); if (!s) return null; const cv = document.createElement('canvas'); cv.width = cv.height = 320; const c = cv.getContext('2d'); c.drawImage(s, 0, 0, 320, 320); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff6d8'; c.fillRect(0, 0, 320, 320); pnWhites.set(k, cv); return cv; }
function pnStarOf() { if (pnStarCv) return pnStarCv; const cv = pnStarCv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'); c.translate(128, 128); const star = (R, q, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, k = i % 2 ? R * q : R * (i % 4 ? .72 : 1); c.lineTo(Math.cos(a) * k, Math.sin(a) * k); } c.fill(); }; star(126, .42, '#f2a83c'); star(108, .42, '#ffdf7d'); star(76, .44, '#fffdf0'); return cv; }
// behind the people: the pinata on its rope, its inner light growing with every blow; or its pieces
function pnDraw(r) {
  const p = r.pn, c = r.c; if (!p || !r.pk) return; const cell = p.row[p.i], im = pnSkin(p.set, cell, p.pop === undefined ? p.st : 3), P = p.boxAt && p.pop !== undefined ? p.boxAt : pnBox(r), gl = prdGlow(), t = r.g.t; if (p.end && r.pk < 1) return;
  const h = P.h; c.save(); c.globalAlpha = r.pk;
  if (p.pop === undefined) {
    const k = 1 - p.hp / Pinata.hp[p.i], fl = Math.max(0, 1 - (t - (p.flash ?? -9)) / .16), G = h * (1 + k * .7 + fl * .1); c.globalAlpha = r.pk * (.15 + k * .8); c.drawImage(gl, P.x - G * .75, P.y + h * .58 - G * .75, G * 1.5, G * 1.5); c.globalAlpha = r.pk; c.translate(P.x, P.y); c.rotate(p.sw + Math.sin(t * 1.3) * .012 + Math.sin(t * 40) * .012 * Math.max(0, k - .7) * 3); const z = 1 + fl * .07; c.scale(z, 2 - z);
    if (im) c.drawImage(im, -h / 2, 0, h, h); const wh = fl > 0 && pnWhite(p.set, cell); if (wh) { c.globalAlpha = r.pk * fl * .3; c.drawImage(wh, -h / 2, 0, h, h); }
  } else if (p.pop < 1.5 && im) {   // nine pieces fly apart
    const u = p.pop, n = 9, cx = P.x, cy = P.y + h * .58, R = h * .9, A = Math.max(0, 1 - u / .35), G = h * (1.2 + u * 5); if (A) { c.globalAlpha = A; c.drawImage(gl, cx - G, cy - G, G * 2, G * 2); }
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, m = a + 3.1416 / n, v = h * (.75 + i * 37 % 10 / 22); c.save(); c.globalAlpha = Math.max(0, 1 - u / 1.4); c.translate(cx + Math.cos(m) * v * u, cy + Math.sin(m) * v * u * .8 + 420 * u * u); c.rotate((i % 2 ? 1 : -1) * u * 2.4); c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * R, Math.sin(a) * R); c.lineTo(Math.cos(a + 6.283 / n) * R, Math.sin(a + 6.283 / n) * R); c.clip(); c.drawImage(im, -h / 2, -h * .58, h, h); c.restore(); }
  }
  c.restore();
}
// before the people: the lights of the weapons, paper strips, sweets
function pnFront(r) {
  const p = r.pn, c = r.c; if (!p) return; const sw = artBitmap('pinata-sweets'), z = Math.max(44, r.fig * .34);
  for (const b of p.bang) { const u = b.t / .26, Z = r.fig * .62 * b.z * (.45 + .75 * Math.sqrt(u)); c.save(); c.globalAlpha = 1 - u * u; c.translate(b.x, b.y); c.rotate(b.a); c.drawImage(pnStarOf(), -Z / 2, -Z / 2, Z, Z); c.restore(); }
  for (const s of p.sh) { const u = s.t / s.l, x = s.x + (s.tx - s.x) * u, y = s.y + (s.ty - s.y) * u - Math.sin(u * 3.14) * 18, a = Math.atan2(s.ty - s.y, s.tx - s.x), Z = z * (s.who < 0 ? 1.35 : 1); c.save(); c.translate(x, y); c.rotate(a); c.drawImage(pnBolt(s.k, s.col), -Z / 2, -Z / 2, Z, Z); c.restore(); }
  for (const f of p.cf) { c.save(); c.globalAlpha = Math.min(1, (f.l - f.t) * 1.6) * Math.min(1, r.pk * 2 + (p.end ? 0 : 1)); c.translate(f.x, f.y); c.rotate(f.a); if (f.s >= 0 && pnOk(sw)) { const q = sw.naturalWidth / 4, Z = f.h * 2.9; c.drawImage(sw, f.s % 4 * q, Math.floor(f.s / 4) * q, q, q, -Z / 2, -Z / 2, Z, Z); } else if (f.s < 0) { c.fillStyle = f.c; const w = f.w * Math.abs(Math.cos(f.t * 7 + f.h)); c.fillRect(-w / 2, -f.h / 2, w + 1, f.h); } c.restore(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const b of p.num) { const u = b.t / b.l, z = b.t < .16 ? .5 + b.t / .16 * .75 : 1.25 - Math.min(.25, (b.t - .16) * 2.5); c.save(); c.globalAlpha = Math.min(1, (1 - u) * 2.6); c.translate(b.x, b.y - u * r.fig * .32); c.rotate(b.a); c.scale(z, z); c.font = `700 ${b.f}px Georgia,serif`; c.lineWidth = b.f * .2; c.strokeStyle = '#3b2358'; c.strokeText(b.text, 0, 0); c.fillStyle = '#ffd95e'; c.fillText(b.text, 0, 0); c.restore(); }
  c.globalAlpha = 1;
}
