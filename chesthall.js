'use strict';
// Halls the player walks through herself (user 2026-12-28: "part of the dungeons may run by themselves, others must involve you: she beats the boss, runs, takes a chest; in
// the second hall two chests, in the third three; a Rage counter to 100, then ten seconds and everybody is thrown out. Not 30 of them: three or four a day, more with SVIP").
// A gear hall of realms.js with `rooms: true` is played here instead of the automatic run: three bosses one after another (the crawl engine, kind 'chest'), after each one
// the chests stand on the floor and only SHE opens them (walk into them), then the gate wakes. Auto may fight, it never collects or walks.
// The entry is used when the first boss falls, so an interrupted start costs nothing; every chest is paid the moment it opens. A chest that is still
// closed when the time is up (or when she leaves) is gone (user 2026-12-28: "your chest is only the one you managed to open"); the hall, the rules and the leave card say so before.
const ChestHall = {
  halls: 3, chests: [1, 2, 3], rage: [33, 66, 100], outS: 10,
  secs: [9, 11, 14],            // the shortest fight per hall on Auto
  foeF: [.55, .7, .85],         // strength of the three bosses against a hero of that level
  spots: [[[430, 335]], [[330, 320], [520, 372]], [[270, 372], [410, 318], [545, 384]]],
  gate: [640, 318],
  on: id => !!globalThis.Realms?.get(id)?.rooms,
  // which of the three halls she can enter in this tier
  open(s, f) { let n = 0; while (n < ChestHall.halls && (globalThis.window?.WOW_NO_GATE === true || Realms.heroLv(s) >= Realms.gearLv(f, n))) n++; return n; },
  // what lies in the chests: the whole run is worth what four bosses paid before (x `mul` for the fewer entries), six chests, the later ones richer; a hall's first time pays twice
  loot(s, id, f) {
    const R = Realms.get(id), r = R.reward(f), out = [[], [], []], flat = [[0, 0], [1, 0], [1, 1], [2, 0], [2, 1], [2, 2]], w = [.1, .13, .13, .2, .2, .24], box = flat.map((_, i) => ({ gold: Math.round((r.gold || 0) * R.mul * w[i]), items: {} }));
    for (const k of ['stone', 'shard', 'gem', 'essence']) if (r[k]) box.forEach((b, i) => { b[k] = Math.max(1, Math.round(r[k] * R.mul * w[i])); });
    let at = 5; for (const [k, n] of Object.entries(r.items || {})) for (let i = Math.round(n * 4 * R.mul); i > 0; i--) { box[at].items[k] = (box[at].items[k] || 0) + 1; at = at ? at - 1 : 5; }
    flat.forEach(([h, i], n) => { const first = !(Realms.mask(s, id, f) & (1 << h)); out[h][i] = first ? Realms.double(box[n]) : box[n]; });
    return out;
  },
  total(s, id, f, halls = 3) { let o = {}; ChestHall.loot(s, id, f).slice(0, halls).forEach(h => h.forEach(r => { o = Realms.add(o, r); })); return o; },
  // the first boss of a run has fallen: the entry is used
  enter(s, id, now) { const v = Realms.state(s, now); if (Realms.left(s, id, now) < 1) return false; v.used[id] = (v.used[id] || 0) + 1; return true; },
  beat(s, id, f, h) { const v = Realms.raw(s); (v.beat[id] ??= {})[f] = (v.beat[id][f] || 0) | (1 << h); },
  log(s, id, f, k, r, now = Date.now()) { const v = Realms.raw(s); v.log.unshift({ t: now, id, f, k, m: 1, r }); v.log.length = Math.min(v.log.length, Realms.logMax); }
};
globalThis.ChestHall = ChestHall;

/* CHESTHALL_UI */
const CHH_TINT = ['70,150,220', '235,140,80', '120,190,130'];   // water, fire, earth: a light veil that makes the three halls differ
function chhDungeon(run) { const b = Realms.boss(run.id, run.f, 0), names = [0, 1, 2].map(i => Realms.boss(run.id, run.f, i).name); return { id: 'chest', name: Realms.get(run.id).name + ' · T' + run.f, label: 'CHEST HALL', boss: b.name, enemy: names, recommended: b.lv, color: '#8fc4ef', art: b.art, gold: 0, wishes: 0, xp: 0 }; }
function chhStart(id, f) {
  const n = ChestHall.open(S, f); if (Realms.left(S, id) < 1) return realmNotice(id);
  if (!n) return rlPop(`<h2>Not yet</h2><p>T${f} opens at <b>Lv. ${Realms.gearLv(f, 0)}</b>; you are Lv. ${Realms.heroLv(S)}. Your entry is kept.</p>${rlLower(id, f, stats().power)}`);
  const run = { id, f, open: n, hall: 0, loot: ChestHall.loot(S, id, f), box: [], got: {}, n: 0, rage: 0, out: 0, kills: 0, used: false };
  [Realms.boss(id, f, 0), Realms.boss(id, f, 1), Realms.boss(id, f, 2)].forEach(b => artBitmap(b.art)); ['realm-' + id, 'chh-gate', 'trek-chest', 'trek-chest-open'].forEach(a => artBitmap(a));
  clearInterval(realmTimer); stopGame(); screen = 'dungeon'; document.body.dataset.screen = screen; nav(); $('#main').scrollTop = 0;
  startBattle('chest', id, run);
}
function chhEnemy(g) {
  const r = g.chestRun, h = r.hall, b = Realms.boss(r.id, r.f, h), st = WonderScale.foe(b.lv, ChestHall.foeF[h], 10), hp = Math.max(50, Math.round(st.hp * foeWeakMul(b.lv)));
  g.dungeon.art = b.art; g.dungeon.boss = b.name; g.dungeon.recommended = b.lv;
  g.enemy = { name: b.name, maxhp: hp, hp, attack: st.attack, special: st.special, def: st.def, edef: st.edef, color: g.dungeon.color, boss: true, accuracy: 100, dodge: 6, crit: 8, critResistance: 10 };
  g.enemyCD = 1.8; g.telegraph = 0; g.specialCD = 5; g.attackCD = .5; battleLog(b.name + ' appears.');
}
const chhMin = g => ChestHall.secs[g.chestRun.hall];
// The boss of this hall is down: his chests fall to the floor.
function chhDown(g) {
  const r = g.chestRun, a = g.crawl, h = r.hall;
  if (!r.used) { r.used = true; ChestHall.enter(S, r.id); if (typeof trailTick === 'function') { trailTick('realm'); trailTick('gearhall'); } }
  if (typeof trailTick === 'function') trailTick('hall_' + r.id);
  ChestHall.beat(S, r.id, r.f, h); r.kills++; r.rage = ChestHall.rage[h]; save();
  const e = a.enemy; for (let i = 0; i < 6; i++) addImpact(g, e.x + (i - 2.5) * 30, e.y - 40 - (i % 3) * 40, '#ffe3a5');
  g.particles.forEach(p => { p.life = Math.min(p.life, .3); });
  a.exitReady = true; a.danger = null; a.shots = []; a.petShots = []; g.telegraph = 0; g.poison = null; a.hero.tx = a.hero.x; a.hero.ty = a.hero.y;
  r.box = ChestHall.spots[h].map(([x, y], i) => ({ x, y, from: [e.x, e.y - 90], at: g.clock + .15 + i * .14, loot: r.loot[h][i], open: 0 }));
  if (h >= r.open - 1 || h === ChestHall.halls - 1) r.out = g.clock + ChestHall.outS + 1;   // the last hall she may enter: ten seconds
}
function chhGain(g, b) {
  const r = g.chestRun; if (b.open) return; b.open = g.clock || .01; r.n++; const l = { ...b.loot }; if (l.gold) l.gold = Math.round(l.gold * Realms.goldMul()); Realms.give(S, l, r.id, r.f); r.got = Realms.add(r.got, l); save();
  b.lines = rlLines(l).map(x => [x.name, x.n]); if (typeof wowSfx === 'function') wowSfx('coin');
}
// Every step of the engine while no boss stands: she walks, chests open where she passes, the gate takes her on.
function chhTick(g) {
  const r = g.chestRun, a = g.crawl, h = a.hero; if (!a.exitReady || g.ended) return;
  for (const b of r.box) if (!b.open && g.clock > b.at + .45 && Math.hypot(h.x - b.x, (h.y - b.y) * 1.3) < 52) chhGain(g, b);
  const all = r.box.every(b => b.open);
  if (r.out) { if (all) r.out = Math.min(r.out, g.clock + 2.2); if (g.clock >= r.out) { endBattle(true); return; } return; }
  if (all && Math.hypot(h.x - ChestHall.gate[0], h.y - ChestHall.gate[1]) < 60) { r.hall++; r.box = []; r.enter = g.clock; crawlRoom(g); g.stage = 2; a.enemy.y = BOSS_LANE.top; g.hp = Math.min(g.maxhp, g.hp + g.maxhp * .25); battleEnemy(); }
}
// A tap on a chest or on the gate walks exactly there.
function chhTap(g, x, y) {
  const r = g.chestRun; if (!g.crawl.exitReady) return false;
  for (const b of r.box) if (!b.open && Math.hypot(x - b.x, y - (b.y - 34)) < 62) { moveRanger(b.x, b.y); return true; }
  if (!r.out && Math.hypot(x - ChestHall.gate[0], (y - ChestHall.gate[1] + 80) * .6) < 80) { moveRanger(...ChestHall.gate); return true; }
  return false;
}
// --- pictures: the realm's own painting, its ring under the fighters
function chhScene(c, g, LW, LH, OY) {
  const r = g.chestRun, im = artBitmap('realm-' + r.id); if (!im?.complete || !im.naturalWidth) return false;
  const W = im.naturalWidth, H = im.naturalHeight, ry = .595, y0 = OY + 352, k = Math.max(LW / W, y0 / ry / H, (LH - y0) / (1 - ry) / H), w = W * k, h = H * k;
  c.save(); if (r.hall === 1) { c.translate(LW, 0); c.scale(-1, 1); } c.drawImage(im, (LW - w) / 2, y0 - h * ry, w, h); c.restore();
  c.fillStyle = `rgba(${CHH_TINT[r.hall]},.13)`; c.fillRect(0, 0, LW, LH); return true;
}
function chhGate(c, g) {
  const r = g.chestRun, a = g.crawl, im = artBitmap('chh-gate'); if (r.hall >= r.open - 1 || r.hall >= ChestHall.halls - 1 || !im?.complete || !im.naturalWidth) return;
  const on = a.exitReady && r.box.every(b => b.open), cw = im.naturalWidth / 2, ch = im.naturalHeight, hh = 178, ww = hh * cw / ch, [x, y] = ChestHall.gate;
  if (on) crawlSpot(c, x, y + 2, 95, '255,214,120');
  c.drawImage(im, on ? cw : 0, 0, cw, ch, x + 16 - ww / 2, y + 8 - hh, ww, hh);
}
function chhChests(c, g) {
  const r = g.chestRun; if (!g.crawl.exitReady) return;
  for (const b of r.box) {
    const t = Math.max(0, Math.min(1, (g.clock - b.at) / .45)); if (!t) continue;
    const x = b.from[0] + (b.x - b.from[0]) * t, y = b.from[1] + (b.y - b.from[1]) * t - Math.sin(t * Math.PI) * 70, im = artBitmap(b.open ? 'trek-chest-open' : 'trek-chest'), sz = 78;
    if (t === 1) crawlSpot(c, x, y, b.open ? 46 : 62, '255,214,120');
    if (im?.complete && im.naturalWidth) { const hh = sz * im.naturalHeight / im.naturalWidth; c.drawImage(im, x - sz / 2, y - hh + 6, sz, hh); }
  }
}
// What came out of a chest rises over it, always readable.
function chhWords(c, g) {
  const r = g.chestRun, K = Math.max(1, crawlHudK() * .8);
  for (const b of r.box) { const t = b.open ? g.clock - b.open : 9; if (t > 2.2) continue; c.save(); c.globalAlpha = Math.min(1, (2.2 - t) * 2); c.textAlign = 'center'; c.lineJoin = 'round'; c.font = `800 ${Math.round(18 * K)}px WonderRound,Arial,sans-serif`;
    b.lines.forEach(([n, v], i) => { const y = b.y - 166 - 22 * K * (b.lines.length - 1 - i) - Math.min(16, t * 26), s = n + ' ×' + fmt(v); c.lineWidth = 5; c.strokeStyle = '#4a2c10'; c.strokeText(s, b.x, y); c.fillStyle = '#fff2c4'; c.fillText(s, b.x, y); }); c.restore(); }
}
// One line that says what to do now.
function chhSay(g) {
  const r = g.chestRun; if (!g.crawl.exitReady) return r.hall ? '' : ''; const left = r.box.filter(b => !b.open).length;
  if (r.out) { const s = Math.max(0, Math.min(ChestHall.outS, Math.ceil(r.out - g.clock))); return left ? `Collect the chests! Out in ${s} s` : `All collected · out in ${s} s`; }
  return left ? (left === 1 ? 'Run to the chest!' : `Run to the ${left} chests!`) : 'Now through the gate!';
}
function chhList(g) {
  const r = g.chestRun, rows = [0, 1, 2].map(h => { const shut = h >= r.open, done = h < r.hall || h === r.hall && g.crawl.exitReady, opened = h < r.hall ? ChestHall.chests[h] : h === r.hall ? r.box.filter(b => b.open).length : 0;
    return `<div class="cl-row ${done ? 'done' : h === r.hall ? 'now' : 'next'}"><b>Hall ${h + 1}</b><span>${shut ? 'Lv. ' + Realms.gearLv(r.f, h) : `<img class="chh-c" src="${artPath('trek-chest')}" alt="chests"> ${opened}/${ChestHall.chests[h]}`}</span></div>`; }).join('');
  const say = chhSay(g); paintGameHTML('#crawlList', `<div class="chh-rage"><span>Rage <b>${r.rage}</b>/100</span><i><u style="width:${r.rage}%"></u></i></div>${rows}`);
  let el = $('#chhSay'); if (!el && $('#crawlInfo')) { el = document.createElement('div'); el.id = 'chhSay'; $('#crawlInfo').parentNode.append(el); } if (el) { if (el.textContent !== say) el.textContent = say; if (el.hidden !== !say) el.hidden = !say; }
}
// The end: thrown out with what she opened, beaten, or left.
function chhEnd(g, won) {
  const r = g.chestRun, shut = r.box.filter(b => !b.open).length; if (r.used) ChestHall.log(S, r.id, r.f, r.kills, r.got); save(); wallet();
  const R = Realms.get(r.id), any = Object.keys(r.got).length, left = Realms.left(S, r.id); rlPick(r.id); realmFloor = r.f; openScreen('realms');
  if (!won && !any) { resultShow({ win: false, title: 'Defeat', kicker: g.enemy.name, stars: 0, body: '<p class="wr-line">Your entry is kept.</p>', buttons: [['Try again', 'gold', `resultClose();chhStart('${r.id}',${r.f})`], ['Close', 'violet', '']] }); return; }
  resultShow({ title: !won ? 'Out of the hall' : shut ? 'Time is up!' : 'All collected!', kicker: `${R.name} · T${r.f} · ${shut ? `${r.n} of ${r.n + shut} chests` : r.n === 1 ? '1 chest' : r.n + ' chests'}`, stars: Math.min(3, r.kills), win: won, body: `${any ? `<div class="bag-gains">${rlGains(r.got)}</div>` : ''}${shut ? `<p class="wr-line">${shut === 1 ? '1 chest stayed closed.' : shut + ' chests stayed closed.'}</p>` : ''}`, buttons: [...(left > 0 ? [[`Again · ${left} left`, 'gold', `resultClose();chhStart('${r.id}',${r.f})`]] : []), [any ? 'Collect' : 'Close', left > 0 ? 'violet' : 'gold', '']] });
}
function chhRules() {
  howPop('Chest halls', [[howPic('guardian-t16'), 'Beat the boss', 'Rage rises with every hall.'], [howPic('trek-chest-open'), 'Run to the chests', 'One, two, then three. Tap where to go.'], [`<div class="chh-hw" style="background-image:url('${artPath('chh-gate')}')"></div>`, 'Through the gate', 'In the last hall you have ten seconds.']],
    `${Realms.get(realmPick)?.free || 3} runs a day, more with SVIP. Only a chest you open is yours.`);
}
function chhLeave(to) {
  const g = game, r = g?.chestRun; if (!r || g.ended) { openScreen(to || 'realms'); return; }
  const was = gamePaused, shut = r.box.filter(b => !b.open).length; gamePaused = true;
  sureAsk('Leave the hall?', r.used ? [['keep', 'The chests you opened are yours.'], ...(shut ? [['lose', shut === 1 ? 'The chest you did not open.' : `The ${shut} chests you did not open.`]] : []), ...(r.out ? [] : [['lose', 'The other halls of this run.']])] : [['keep', 'Your entry is not used yet.']], 'Leave', () => { gamePaused = false; if (game === g) { g.running = false; g.ended = true; if (r.used) { ChestHall.log(S, r.id, r.f, r.kills, r.got); save(); } } openScreen(to || 'realms'); }, { no: 'Stay' });
  $('#modal').addEventListener('close', () => { if (game === g && !g.ended) gamePaused = was; }, { once: true });
}
