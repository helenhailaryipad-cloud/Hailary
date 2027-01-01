'use strict';
// The guardian fight goes on while she is busy elsewhere (user 2026-12-28: "while he fights the boss, those twenty seconds, you look into your bag and upgrade
// something; then you go and choose the next boss"). ONE fight at a time, every guardian is chosen by hand: no queue, no repeating.
// Leaving a running Guardian Hunt plays the rest of the fight at once on the same rules (updateBattle), so the length and the end are the real ones; the save keeps
// only that outline (S.hb) and it is paid when its time has come, also after a reload.
const BgFight = {
  maxS: 180,
  valid(v) {
    return v === undefined || !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 8 && typeof v.id === 'string' && /^[a-z0-9-]{3,24}$/.test(v.id) &&
      [v.s, v.e].every(n => Number.isFinite(n) && n > 0) && v.e >= v.s && v.e - v.s <= 200000 && (v.w === 0 || v.w === 1) && [v.f0, v.f1, v.h0, v.h1].every(n => Number.isFinite(n) && n >= 0 && n <= 1);
  },
  // how far it is: 0 ... 1
  part: (v, now) => v.e <= v.s ? 1 : Math.max(0, Math.min(1, (now - v.s) / (v.e - v.s))),
  left: (v, now) => Math.max(0, Math.ceil((v.e - now) / 1000))
};
/* BGFIGHT_UI */
let bgfDone = null;   // a finished fight whose loot she has not looked at yet (already paid)
const bgfCan = () => !!(game && game.kind === 'battle' && game.mode === 'dungeon' && !game.ended && !(typeof tutActive === 'function' && tutActive()));
// The home dock stands in the hall too (user 2026-12-28: "why not add the whole lower row while the boss is being beaten: she could change her clothes meanwhile"): pets, companion, bag, fashion, forge ...
// She looks in, the fight goes on (go() hands it over). Rooms she has not opened yet are left out.
function fightDock(war) {
  const t = document.createElement?.('div'); if (!t?.querySelectorAll) return ''; t.innerHTML = homeDock();
  if (typeof unlockOfBtn === 'function') for (const b of [...t.querySelectorAll('button')]) if (unlockOfBtn(b)) b.remove();
  return `<div class="fight-dock">${t.innerHTML}</div>${fightMenu(war)}`;
}
// Menu (user 2026-12-31: "while the boss is beaten you forget him and do your upgrades; every button is there, you tap whatever is marked"): one button under her card opens
// every door of the home screen in the golden frame, with its flames. A tap hands the fight over (go('home')) and opens the room; the cross then leads to home, the tag at the cross back into the hall.
function fightMenu(war) {
  const t = document.createElement?.('div'); if (!t?.querySelectorAll) return '';
  const door = (pic, name, act) => `<button class="city-icon" onclick="${act}" aria-label="${name}"><span class="city-glyph"><img src="${homeArt(pic)}" alt=""></span><span class="city-caption">${name}</span></button>`;
  t.innerHTML = door('wing-menu-daily', 'Daily', "mustTab='daily';go('mustdo')") + door('wing-menu-gameplay', 'Gameplay', "go('cityGameplay')") + door('wing-menu-bounty', 'Bounty', "go('cityTrail')") + door('wing-menu-hunting', 'Hunting', "go('dungeons')") +
    door('left-explore', 'Challenge', "go('cityExplore')") + door('garden-icon', 'Garden', "go('garden')") + door('drawer-yard', 'Home', "yardOpen('home')") + door('fishing-crowned-goldfish', 'Fishing', "go('fishing')") + door('comp-minigames-icon', 'Games', "go('games')") + (war ? '' : door('cloud-war-citadel', 'Cloud War', "go('cloudWar')")) +
    cityGroups[0].map(i => cityIcon(i, 'left-')).join('') + homeGacha() + cityGroups[1].map(i => cityIcon(i, 'left-')).join('') + cityDrawerItems.map(([icon, label, target], i) => icon === 'tips' ? '' : `<button class="city-icon" data-go="${target}" onclick="cityDrawerAction(${i});returnToDrawer=false" aria-label="${label}"${!['summon', 'treasure'].includes(icon) && cityDue(icon) ? ' data-mk="1"' : ''}><span class="city-glyph"><img src="${homeArt('drawer-' + icon)}" alt=""></span><span class="city-caption">${label}</span></button>`).join('');
  for (const b of [...t.querySelectorAll('button')]) if (typeof unlockOfBtn === 'function' && unlockOfBtn(b)) b.remove(); else { if (b.querySelector('.city-notice')) b.dataset.mk = '1'; for (const x of b.querySelectorAll('.city-time,.city-notice')) x.remove(); }
  const daily = t.querySelector('[aria-label=Daily]'); try { if (daily && MustDo.due(S, level())) daily.dataset.mk = '1'; } catch { /* no plan */ }
  return `<button class="fgm-btn" aria-label="Menu" aria-expanded="false" onclick="fgmToggle()"><img src="${homeArt('drawer-more')}" alt=""><span>Menu</span></button>${war ? `<button class="fgm-btn fgm-map" aria-label="Map" onclick="cloudMapOver()"><img src="${homeArt('cloud-war-citadel')}" alt=""><span>Map</span></button>` : ''}<div class="fgm-box" hidden><div class="fgm-in">${t.innerHTML}</div></div>`;
}
function fgmToggle(open) {
  const b = document.querySelector('.fgm-btn'), x = document.querySelector('.fgm-box'); if (!b || !x) return;
  const on = open === undefined ? x.hidden : !!open; x.hidden = !on; b.setAttribute('aria-expanded', on); if (on) x.querySelector('.fgm-in').scrollTop = 0; if (typeof marksSoon === 'function') marksSoon();
}
// a tap on a door: first the fight is handed over, then the door's own action runs; a tap anywhere else closes the menu
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const x = document.querySelector?.('.fgm-box'); if (!x || x.hidden || !e.target?.closest) return;
  if (e.target.closest('.fgm-btn')) return; const b = e.target.closest('.fgm-box button');
  if (b) { if (!/firstPackShow/.test(b.getAttribute('onclick') || '')) go('home'); else fgmToggle(false); return; }
  if (!e.target.closest('.fgm-box')) { fgmToggle(false); if (!e.target.closest('button')) { e.preventDefault(); e.stopPropagation(); } }
}, true);
// Leave the hall for the room `id`; the fight goes on.
function bgfLeave(id) {
  const g = game;
  if (g?.mode === 'dungeon' && g.ended && g.victoryAt && !g.bgRun) { if (lootSeen(g)) { gamePaused = false; openScreen(id); return; } bgfDone = () => dungeonVictory(g); gamePaused = false; openScreen(id); bgfPill(); return; }
  if (!bgfCan()) { go(id); return; }
  const share = (a, b) => Math.max(0, Math.min(1, a / Math.max(1, b))), f0 = share(g.enemy.hp, g.enemy.maxhp), h0 = share(g.hp, g.maxhp);
  gamePaused = false; g.auto = true; g.autoHold = 0; g.bgRun = true; g.bgEnd = null;
  let n = 0; while (!g.bgEnd && n < BgFight.maxS * 30) { updateBattle(1 / 30); n++; }
  const won = !!g.bgEnd?.won, now = Date.now();
  S.hb = { id: g.source, s: now, e: now + Math.round(n / 30 * 1000), w: won ? 1 : 0, f0, f1: won ? 0 : share(g.enemy.hp, g.enemy.maxhp), h0, h1: won ? share(g.hp, g.maxhp) : 0 };
  g.running = false; g.ended = true; save(); openScreen(id); bgfPill();
}
// Its time has come: pay it exactly like a fight she watched (endBattle), show the loot when she asks for it.
function bgfSettle() {
  const v = S.hb, d = v && DUNGEONS.find(x => x.id === v.id); delete S.hb; if (!d) { save(); return; }
  const keep = game, g = { kind: 'battle', mode: 'dungeon', source: d.id, dungeon: d, bgRun: true, bgPay: true, log: [], particles: [], cleared: 0, stage: 2, stats: stats(),
    hp: Math.round(v.h1 * 1000), maxhp: 1000, enemy: { name: d.enemy?.[2] || d.boss, hp: Math.round(v.f1 * 1000), maxhp: 1000 } };
  game = g; try { endBattle(!!v.w); } finally { game = keep; }
  bgfDone = g.bgShow || null; if (bgfDone) bgfDone.won = !!v.w;
}
function bgfOpen() {
  if (bgfDone) { const f = bgfDone; bgfDone = null; bgfPill(); f(); return; }
  const v = S.hb; if (!v) return;
  if (Date.now() >= v.e) { bgfTick(); if (bgfDone) bgfOpen(); return; }
  // back into the hall, where the fight stands now
  const k = BgFight.part(v, Date.now()); delete S.hb; save(); resultClose(); stopGame(); screen = 'dungeon'; document.body.dataset.screen = screen; nav(); startBattle('dungeon', v.id);
  const g = game; if (!g?.enemy) return; const f = Math.max(.02, v.f0 + (v.f1 - v.f0) * k);
  g.enemy.hp = Math.max(1, Math.round(g.enemy.maxhp * f)); g.hp = Math.max(1, Math.round(g.maxhp * Math.max(.05, v.h0 + (v.h1 - v.h0) * k)));
  if (g.crawl) { g.crawl.engaged = true; g.crawl.engagedAt = g.crawl.roomTime - AUTO_BOSS_MIN * (1 - f); }
  bgfPill();
}
function bgfTick() {
  if (typeof S === 'undefined' || !S) return;
  if (S.hb && Date.now() >= S.hb.e) { bgfSettle(); if (bgfDone && screen === 'dungeons' && !$('#modal')?.open && !document.getElementById('resultCard')) { dungeonLobby(); bgfOpen(); } else if (screen === 'home' && typeof wallet === 'function') wallet(); }
  bgfPill();
}
// A small tag on the lower edge of the cross (the one place that is free in every room): who she fights and how long; "Victory" waits for a tap.
function bgfPill() {
  if (typeof document.createElement !== 'function' || typeof document.getElementById !== 'function') return;
  const v = S.hb, on = (v || bgfDone) && screen !== 'dungeon' && !document.body.dataset.playing && !document.getElementById('resultCard'); let el = document.getElementById('bgfPill');
  if (!on) { el?.remove(); return; }
  if (!el) { el = document.createElement('button'); el.id = 'bgfPill'; el.className = 'bgf-pill'; el.onclick = bgfOpen; (document.getElementById('stage') || document.body).append(el); }
  const d = v && DUNGEONS.find(x => x.id === v.id), html = v ? `<img src="${artPath(d?.art || v.id)}" alt="${esc(d?.boss || '')}"><b>${BgFight.left(v, Date.now())} s</b>` : `<b>${bgfDone.won === false ? 'Defeat' : 'Victory'}</b>`;
  if (el.__h !== html) { el.__h = html; el.classList.toggle('done', !v); el.innerHTML = html; }
}
if (typeof window !== 'undefined' && typeof setInterval === 'function' && !window.WOW_NO_BGF) setInterval(bgfTick, 500);
