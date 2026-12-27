// Challenge stages are fought (2026-12-27, user: "two just stand there and a bar gets shorter, no fight at all"; then "yes, the battle
// without Skip"). The dungeon crawl engine (startBattle kind 'stage') on the chapter's own clearing: first a guard, right after him the
// stage's boss comes in from the right. Always Auto, no doors, no boss list, no Skip. The stage was already won when it began (her power
// reaches the need, chExplore checks it), so she cannot lose here; the health of both falls along the clock below.
const STG_START = .9, STG_IN = .7;                                     // seconds: she runs up; the boss comes in
const STG_SECS = { full: [3.2, 9.5], easy: [2.4, 6.8] };               // guard, boss
const STG_LOOK = { blossom: [0, 'Petal Guard', '#8fc27a'], frost: [1, 'Frost Guard', '#7fb4e0'], amber: [2, 'Amber Guard', '#e0a050'], moon: [1, 'Moon Guard', '#a08ad8'] };   // row of enemy-motion, name, colour
const stgArena = idx => 'challenge-arena-' + chTheme(idx).id;
function stgDungeon(run) {
  const look = STG_LOOK[chTheme(run.idx).id], boss = exploreBosses[run.idx % 9], name = BOSS_NAMES[boss];
  return { id: 'stage', name: 'Stage ' + chLabel(run.idx), label: 'CHALLENGE', boss: name, enemy: [look[1], look[1], name], recommended: level(), color: look[2], art: boss, gold: 0, wishes: 0, xp: 0 };
}
// Pictures first, then the fight (at most 2.5 s of waiting).
let stgWait = 0;
function stgPreload(idx) { return [stgArena(idx), exploreBosses[idx % 9], 'enemy-motion'].map(id => artBitmap(id)).filter(Boolean); }
function stgBegin(idx, again, easy) {
  const pics = stgPreload(idx), me = ++stgWait, t0 = Date.now();
  const go2 = () => { if (me !== stgWait || screen !== 'cityExplore') return; if (pics.some(i => !i.complete) && Date.now() - t0 < 2500) { setTimeout(go2, 60); return; } stgStart(idx, again, easy); };
  go2();
}
function stgStart(idx, again, easy) {
  if ($('#modal')?.open) $('#modal').close();
  clearInterval(chTimer); stopGame(); screen = 'dungeon'; document.body.dataset.screen = screen; nav(); $('#main').scrollTop = 0;
  startBattle('stage', 'stage', { idx, again: !!again, row: STG_LOOK[chTheme(idx).id][0], secs: STG_SECS[easy ? 'easy' : 'full'], t0: STG_START });
}
// The foes' health is made from what she really deals, so the numbers over them are her own; their blows only scratch her.
function stgEnemy(g) {
  const r = g.stageRun, st = g.stats, boss = g.stage === 2, L = level(), foe = WonderScale.foe(L, 1, 10);
  g.enemy = { name: g.dungeon.enemy[g.stage], def: foe.def, edef: foe.edef, color: g.dungeon.color, boss, accuracy: 100, dodge: 0, crit: 0, critResistance: 0, special: 1 };
  const dps = (st.attack * heroMitK(g) + heroElem(g)) * .64 * (1 + st.damageBonus / 100) * Math.max(1, st.speed / 100);
  g.enemy.hp = g.enemy.maxhp = Math.max(50, Math.round(dps * r.secs[boss ? 1 : 0] * 1.2));
  g.enemy.attack = Math.max(1, Math.round(g.maxhp * (boss ? .035 : .02) * (100 + st.defense * .35) / 100));
  g.enemyCD = 1.6; g.telegraph = 0; g.specialCD = boss ? 3.6 : 9; g.attackCD = .3; battleLog(g.enemy.name + ' appears.');
}
function stgFloor(g) { const r = g.stageRun, t = g.clock - r.t0; return g.enemy.maxhp * Math.max(0, 1 - t / r.secs[g.stage === 2 ? 1 : 0]); }
// The guard is down: the boss comes at once.
function stgNext(g) {
  const a = g.crawl, r = g.stageRun, e = a.enemy;
  for (let i = 0; i < 5; i++) addImpact(g, e.x + (i - 2) * 26, e.y - 40 - (i % 3) * 34, '#ffe3a5');
  g.stage = 2; a.shots = []; a.danger = null; a.exitReady = false; a.engaged = true; e.x = 860; e.y = BOSS_LANE.top; r.in = g.clock; r.t0 = g.clock + STG_IN; stgEnemy(g);
}
function stgTick(g) {
  const a = g.crawl, r = g.stageRun;
  g.hp = Math.max(g.hp, g.maxhp * .25);
  if (r.in != null) { const f = Math.min(1, (g.clock - r.in) / STG_IN); a.enemy.x = 560 + 300 * Math.pow(1 - f, 2); if (f >= 1) r.in = null; }
}
// The clearing: its ring lies under the fighters whatever the window's shape.
function stgScene(c, g, LW, LH, OY) {
  const im = artBitmap(stgArena(g.stageRun.idx)); if (!im?.complete || !im.naturalWidth) return false;
  const k = Math.max(LW / im.naturalWidth, LH / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  c.drawImage(im, (LW - w) / 2, Math.min(0, Math.max(LH - h, OY + 350 - h * .44)), w, h); return true;
}
// Paid the moment the boss falls, shown when he has burst; leaving in between loses nothing.
function stgEnd(g, won) {
  const r = g.stageRun; if (!won) { stgLeave(); return; }
  r.pay = chPay(r.idx, r.again); battleHUD(); g.particles = []; g.crawl.shots = []; g.prize = { loot: null }; g.victoryAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  setTimeout(() => { if (game === g) stgShow(g); }, DUNGEON_WIN_SHOW);
}
function stgShow(g) { const r = g.stageRun; if (r.shown) return; r.shown = true; openScreen('cityExplore'); if (r.pay) chShow(r.idx, r.again, r.pay); }
function stgLeave() {
  const g = game; gamePaused = false; if (g?.stageRun?.pay) { stgShow(g); return; }
  if (g) { g.running = false; g.ended = true; } openScreen('cityExplore');
}
