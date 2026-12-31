// Challenge stages are fought (2026-12-27, user: "two just stand there and a bar gets shorter, no fight at all"; then "yes, the battle
// without Skip"). The dungeon crawl engine (startBattle kind 'stage') on the chapter's own clearing: first a guard, right after him the
// stage's boss comes in from the right. Always Auto, no doors, no boss list, no Skip. The stage was already won when it began (her power
// reaches the need, chExplore checks it), so she cannot lose here; the health of both falls along the clock below.
const STG_START = .9, STG_IN = .7;                                     // seconds: she runs up; the boss comes in
const STG_SECS = { full: [3.2, 9.5], easy: [2.4, 6.8] };               // guard, boss
const STG_LOOK = { blossom: [0, 'Petal Guard', '#8fc27a'], frost: [1, 'Frost Guard', '#7fb4e0'], amber: [2, 'Amber Guard', '#e0a050'], moon: [1, 'Moon Guard', '#a08ad8'] };   // row of enemy-motion, name, colour
const stgArena = run => run.md ? MAT_PLACE[run.md.diff][0] : 'challenge-arena-' + chTheme(run.idx).id;
// the picture of a guardian is its `art`, not its id (trial guardians borrow one: by the id the boss was invisible)
const stgFoeArt = id => DUNGEONS.find(d => d.id === id)?.art || id;
const stgBossArt = run => run.md ? stgFoeArt(run.md.boss) : exploreBosses[run.idx % 9];
const stgSec = g => { const r = g.stageRun; return r.md ? r.secs[g.stage] : r.secs[g.stage === 2 ? 1 : 0]; };
// Material dungeons are fought the same way, every height at its own place: picture, guard, row of enemy-motion, colour.
const MAT_PLACE = [['challenge-arena-blossom', 'Meadow Guard', 0, '#8fc27a'], ['mat-arena-clouds', 'Cloud Guard', 1, '#8db4e0'], ['mat-arena-storm', 'Storm Guard', 2, '#8f8fc8'], ['mat-arena-starlight', 'Star Guard', 1, '#a894d8']];
// (user 2026-12-28: "I try to go through it and it just sweeps"): two guards, then a boss of its own for every dungeon and difficulty.
const MAT_SECS = [4.2, 4.6, 11.5];
function matRun(id, diff) {
  const n = MatDun.list.findIndex(d => d.id === id), bosses = DUNGEONS.filter(d => !WonderGear.bossTryout(d.id));
  return { md: { id, diff, boss: bosses[(n * 5 + diff * 3) % bosses.length].id }, row: MAT_PLACE[diff][2], secs: MAT_SECS, t0: STG_START };
}
function stgDungeon(run) {
  if (run.md) { const look = MAT_PLACE[run.md.diff], b = DUNGEONS.find(d => d.id === run.md.boss), d = MatDun.get(run.md.id);
    return { id: 'stage', name: d.name, label: 'MATERIAL DUNGEON', boss: MatDun.diffs[run.md.diff], enemy: [look[1], look[1] + ' II', b.boss], recommended: level(), color: look[3], art: b.art || b.id, gold: 0, wishes: 0, xp: 0 }; }
  const look = STG_LOOK[chTheme(run.idx).id], boss = exploreBosses[run.idx % 9], name = BOSS_NAMES[boss];
  return { id: 'stage', name: 'Stage ' + chLabel(run.idx), label: 'CHALLENGE', boss: name, enemy: [look[1], look[1], name], recommended: level(), color: look[2], art: boss, gold: 0, wishes: 0, xp: 0 };
}
// Pictures first, then the fight (at most 2.5 s of waiting).
let stgWait = 0;
function stgPreload(run) { if (typeof run === 'number') run = { idx: run }; return [stgArena(run), stgBossArt(run), 'enemy-motion'].map(id => artBitmap(id)).filter(Boolean); }
function stgBegin(idx, again, easy) {
  const run = typeof idx === 'object' ? idx : null, pics = stgPreload(run || idx), me = ++stgWait, t0 = Date.now(), from = run ? 'cityGameplay' : 'cityExplore';
  const go2 = () => { if (me !== stgWait || screen !== from) return; if (pics.some(i => !i.complete) && Date.now() - t0 < 2500) { setTimeout(go2, 60); return; } stgStart(idx, again, easy); };
  go2();
}
// One stage after another (user 2026-12-29: "Explore starts it, then she goes on by herself; the more stages the better, until the bosses are stronger than she is"): `chain` = what this walk has brought so far. It ends when the next stage
// needs more power than she has, when the day's three replays are done, or with the cross; only then the map and ONE window with everything come.
const STG_NEXT = 1900;                                                 // ms after a boss has fallen until the next stage begins
function stgMore(r) {
  const cl = S.exploreCleared || 0, power = stats().power; if (r.md) return null; if (r.again) return Challenge.canReplay(S, power) ? { idx: cl - 1, again: true, easy: true } : null;
  const need = Challenge.power(cl); return power >= need ? { idx: cl, again: false, easy: power >= need * Challenge.easy } : null;
}
function stgSum(chain, pay) { chain.n++; for (const k of ['gold', 'xp', 'prisms', 'gem', 'essence', 'stone']) if (pay[k]) chain.sum[k] = (chain.sum[k] || 0) + pay[k]; for (const [k, n] of Object.entries(pay.items || {})) (chain.sum.items ||= {})[k] = (chain.sum.items[k] || 0) + n; }
function stgCap(r, pay) {
  const w = document.querySelector('.stage-fight .canvas-wrap'); if (!w?.append) return; let e = w.querySelector('.stg-cap'); if (!e) { e = document.createElement('div'); e.className = 'stg-cap'; w.append(e); }
  e.innerHTML = `<b>Stage ${chLabel(r.idx)}${pay ? ' cleared!' : ''}</b>${pay ? `<span>${[pay.gold && '+' + fmt(pay.gold) + ' gold', pay.xp && '+' + xpFmt(pay.xp) + ' EXP'].filter(Boolean).join(' · ')}</span>` : ''}`;
}
function stgStart(idx, again, easy, chain) {
  if ($('#modal')?.open) $('#modal').close();
  clearInterval(chTimer); stopGame(); screen = 'dungeon'; document.body.dataset.screen = screen; nav(); $('#main').scrollTop = 0;
  startBattle('stage', 'stage', typeof idx === 'object' ? idx : { idx, again: !!again, row: STG_LOOK[chTheme(idx).id][0], secs: STG_SECS[easy ? 'easy' : 'full'], t0: STG_START, chain: chain || { from: idx, n: 0, sum: {} } }); if (typeof idx !== 'object') stgCap(game.stageRun);
}
// The foes' health is made from what she really deals, so the numbers over them are her own; their blows only scratch her.
function stgEnemy(g) {
  const r = g.stageRun, st = g.stats, boss = g.stage === 2, L = level(), foe = WonderScale.foe(L, 1, 10);
  g.enemy = { name: g.dungeon.enemy[g.stage], def: foe.def, edef: foe.edef, color: g.dungeon.color, boss, accuracy: 100, dodge: 0, crit: 0, critResistance: 0, special: 1 };
  const dps = (st.attack * heroMitK(g) + heroElem(g)) * .64 * (1 + st.damageBonus / 100) * Math.max(1, st.speed / 100);
  g.enemy.hp = g.enemy.maxhp = Math.max(50, Math.round(dps * stgSec(g) * 1.2));
  g.enemy.attack = Math.max(1, Math.round(g.maxhp * (boss ? .035 : .02) * (100 + st.defense * .35) / 100));
  g.enemyCD = 1.6; g.telegraph = 0; g.specialCD = boss ? 3.6 : 9; g.attackCD = .3; battleLog(g.enemy.name + ' appears.');
}
function stgFloor(g) { const r = g.stageRun, t = g.clock - r.t0; return g.enemy.maxhp * Math.max(0, 1 - t / stgSec(g)); }
// The guard is down: the boss comes at once.
function stgNext(g) {
  const a = g.crawl, r = g.stageRun, e = a.enemy;
  for (let i = 0; i < 5; i++) addImpact(g, e.x + (i - 2) * 26, e.y - 40 - (i % 3) * 34, '#ffe3a5');
  g.stage = r.md ? g.stage + 1 : 2; a.shots = []; a.danger = null; a.exitReady = false; a.engaged = true; e.x = 860; e.y = g.stage === 2 ? BOSS_LANE.top : 300; r.in = g.clock; r.t0 = g.clock + STG_IN; stgEnemy(g);
}
function stgTick(g) {
  const a = g.crawl, r = g.stageRun;
  g.hp = Math.max(g.hp, g.maxhp * .25);
  if (r.in != null) { const f = Math.min(1, (g.clock - r.in) / STG_IN); a.enemy.x = 560 + 300 * Math.pow(1 - f, 2); if (f >= 1) r.in = null; }
}
// The clearing: its ring lies under the fighters whatever the window's shape.
function stgScene(c, g, LW, LH, OY) {
  const im = artBitmap(stgArena(g.stageRun)); if (!im?.complete || !im.naturalWidth) return false;
  const k = Math.max(LW / im.naturalWidth, LH / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
  c.drawImage(im, (LW - w) / 2, Math.min(0, Math.max(LH - h, OY + 350 - h * .44)), w, h); return true;
}
// Paid the moment the boss falls, shown when he has burst; leaving in between loses nothing.
function stgEnd(g, won) {
  const r = g.stageRun; if (!won) { stgLeave(); return; }
  r.pay = r.md ? matPay(r.md.id, r.md.diff) : chPay(r.idx, r.again); if (r.md && r.pay) vowWin(); battleHUD(); g.particles = []; g.crawl.shots = []; g.prize = { loot: null }; g.victoryAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let more = null; if (!r.md && r.pay) { stgSum(r.chain, r.pay); stgCap(r, r.pay); more = stgMore(r); if (more) stgPreload(more.idx); }
  if (more) setTimeout(() => { if (game === g) stgShow(g, true); }, STG_NEXT); else winWait(g, () => { if (game === g) stgShow(g, true); });
}
function stgShow(g, on) { const r = g.stageRun; if (r.shown) return; r.shown = true; if (r.md) { stgMatBack(r); if (r.pay && !lootSeen(g)) matShow(r.pay.first ? 'Cleared!' : 'Victory!', r.pay, MatDun.get(r.md.id)); return; } const more = on && r.pay && stgMore(r); if (more) { stgStart(more.idx, more.again, more.easy, r.chain); return; } openScreen('cityExplore'); if (r.chain.n) chShow(r); }
function stgMatBack(r) { matPick = r.md.id; matDiff = r.md.diff; openScreen('cityGameplay'); playSection = 0; cityGameplay(); }
function stgLeave() {
  const g = game; gamePaused = false; if (g?.stageRun?.pay) { stgShow(g); return; }
  if (g) { g.running = false; g.ended = true; } if (g?.stageRun?.md) { stgMatBack(g.stageRun); return; } openScreen('cityExplore'); if (g?.stageRun?.chain?.n) chShow(g.stageRun);
}
