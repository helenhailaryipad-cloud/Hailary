'use strict';
// Next task (2026-12-18). User: "the one game I stayed with because it is clear what to do: come in, do the dailies, close it;
// if a game is messy a normal player just closes it. Progress must be clear, that is the main system." Like the reference's quest
// line above its chat, one line on the home screen always names the ONE next thing to do and a tap goes there. It walks the day's
// route (Day Plan rows in a fixed order), then rewards waiting, then an upgrade that can be done now, then "all done".
const NextTask = {
  // the day's route: Day Plan row ids in the order a player would do them
  order: ['dungeon', 'exp', 'md-*', 'challenge', 'flight', 'gallop', 'realms', 'wheel', 'arena', 'carnage', 'cloudhunt', 'contest', 'tomb', 'guildsign',
    'allyhelp', 'mirage', 'summon', 'pull', 'guildwar', 'siege', 'flower', 'arcade'],
  verb: { dungeon: 'Defeat guardians', exp: 'Run the EXP Forest', challenge: 'Clear Challenge stages', realms: 'Raid Resource Realms', flight: 'Fly to the islands', gallop: 'Ride for treasure chests', wheel: 'Spin the Boss Roulette',
    arena: 'Fight in the Sky Arena', carnage: 'Fight in the Cloud War', cloudhunt: 'Hunt sky beasts', contest: 'Join the Sky Contest', tomb: 'Search the Titan tomb',
    guildsign: 'Sign in at the guild', allyhelp: 'Help an ally', mirage: 'Team up in Twin Mirage', summon: 'Summon a pet', pull: 'Pull in Star Rites',
    guildwar: 'Attack in the Guild War', siege: 'Join the Pet Siege', flower: 'Send Star Candy to friends', arcade: 'Play the featured mini game' },
  rank(id) { const i = this.order.indexOf(id.startsWith('md-') ? 'md-*' : id); return i < 0 ? 99 : i; },
  // a row is usable when its level and its screen are open
  // can this be done right now? (no attempts left, a stage above her power, a closed war: come back to it later)
  doable(s, r, now = Date.now()) {
    const copy = (k, f) => f({ ...s, [k]: s[k] ? JSON.parse(JSON.stringify(s[k])) : undefined });   // their `state()` writes: a look must not change the save
    try {
      if (r.id === 'arena' && typeof Ladder !== 'undefined') return !s.arena || copy('arena', c => Ladder.state(c, now).att) > 0;
      if (r.id === 'challenge' && typeof Challenge !== 'undefined') return copy('challenge', c => Challenge.ready(c, WonderGear.stats(s).power, now));
      if (r.id === 'guildwar' && typeof GuildWar !== 'undefined' && s.gwar && s.gwar.week === GuildWar.week(now)) return copy('gwar', c => { const v = GuildWar.state(c, now); return GuildWar.left(v) > 0 && GuildWar.targets(v).length > 0; });
      if (r.id === 'flight' && typeof SkyFlight !== 'undefined') return SkyFlight.due(s, now);
      if (r.id === 'gallop' && typeof Gallop !== 'undefined') return Gallop.due(s, now);
      if (r.id === 'carnage') return WonderGear.cloudWin(now).open;
      if (r.id === 'realms' && typeof Realms !== 'undefined') return !s.realms || copy('realms', c => Realms.list.some(x => !x.gear && !x.paid && Realms.can(c, x.id, WonderGear.stats(s).power, now)));
      if (r.id === 'siege' && typeof Siege !== 'undefined' && s.siege && s.siege.period === Siege.period(now)) return Siege.cities.some((_, c) => Siege.cityLeft(s.siege, c) > 0);
      if (r.id === 'rally' && typeof SkyRally !== 'undefined') return !!SkyRally.live(now);
    } catch { /* a system not loaded: let the row stand */ }
    return true;
  },
  usable(s, r, now = Date.now()) {
    if (r.lock) return false;
    // Guardian Hunt only when a guardian can really be entered now (a Lv. 2 hero after the Try-out had nothing to fight)
    if (r.id === 'dungeon' && typeof DUNGEONS !== 'undefined' && typeof WonderAdventure !== 'undefined' && !this.guardianReady(s)) return false;
    if (!this.doable(s, r, now)) return false;
    if (typeof Unlocks === 'undefined' || globalThis.WOW_NO_GATE) return true;
    const m = /go\('([A-Za-z]+)'\)/.exec(r.go || ''); if (m && Unlocks.why(s, m[1])) return false;
    // any other opener too (`titanOpen(...)`: the line sent a Lv. 29 hero to the Titan tomb of Lv. 650, and home then hid the whole line)
    return typeof unlockOfCall !== 'function' || !unlockOfCall(r.go || '', Unlocks.list.filter(u => !Unlocks.open(s, u)));
  },
  guardianReady(s) {
    const A = WonderAdventure, lv = typeof level === 'function' ? level() : 1, left = A.energyLeft ? A.energyLeft(s) : 99;
    return DUNGEONS.some(d => lv >= d.recommended && (globalThis.WonderGear?.bossTryout(d.id) ? !A.tryoutDone(s, d.tier) : left >= A.bossEnergy(d.tier)));
  },
  task(r) { return { kind: 'task', text: this.verb[r.id] || 'Raid the ' + r.name, sub: r.id.startsWith('md-') ? 'Material Dungeon' : r.name, art: r.art || (r.mat ? 'forge-' + r.mat : 'hud-quest'), go: r.go, n: r.n, of: r.times }; },
  // the list behind the line (user 2026-12-27: yes): the next step and what is still open today, a few rows only
  todayMax: 5,
  today(s, lv, now, first, max = this.todayMax) {
    const out = first && first.kind !== 'done' ? [first] : [];
    if (typeof MustDo !== 'undefined') for (const r of MustDo.list(s, lv, now).filter(r => !r.done && this.usable(s, r, now)).sort((a, b) => this.rank(a.id) - this.rank(b.id))) { if (out.length >= max) break; if (!out.some(o => o.go === r.go)) out.push(this.task(r)); }
    return out;
  },
  // {kind, text, sub, art, go, n, of}
  pick(s, lv, now = Date.now(), extra = {}) {
    if (typeof MustDo !== 'undefined') {
      const rows = MustDo.list(s, lv, now).filter(r => this.usable(s, r, now));
      const ready = MustDo.track.findIndex((t, k) => !MustDo.state(s, now).got.includes(k) && MustDo.points(s, lv, now) >= t[0]);
      if (ready >= 0) return { kind: 'chest', text: 'Open your Activity chest', sub: MustDo.points(s, lv, now) + ' activity', art: 'mustdo-bag-' + Math.min(4, ready + 1), go: "mustTab='daily';go('mustdo')" };
      if (extra.gear) return extra.gear;
      const todo = rows.filter(r => !r.done).sort((a, b) => this.rank(a.id) - this.rank(b.id))[0];
      if (todo) return this.task(todo);
    }
    if (extra.claim) return { kind: 'claim', text: 'Collect your rewards', sub: extra.claim, art: 'tool-rewards', go: extra.claimGo || "go('mustdo')" };
    if (extra.power) return { kind: 'power', text: 'Power up: ' + extra.power, sub: 'Upgrade Hall', art: extra.powerArt || 'tool-upgrade', go: extra.powerGo || "go('powerHall')" };
    return { kind: 'done', text: 'All done for today!', sub: 'New tasks at 00:00 UTC', art: 'hud-quest', go: "mustTab='daily';go('mustdo')" };
  }
};
globalThis.NextTask = NextTask;

// NEXTTASK_UI
// Gear before the next fight: better pieces lying in the bag, then worn gear far behind her level that she can afford to enhance.
const GEAR_LAG = .6, GEAR_STEPS = 10, GEAR_SPARE = 40, GEAR_GAIN = .02, PET_LAG = .2;
// No "N upgrades are ready" line: the Upgrade button in the middle of the dock carries the flame (user 2026-12-26: no duplicates)
function gearStep() {
  const better = typeof gearBetter === 'function' ? gearBetter() : 0;
  if (better && gearBetterGain >= GEAR_GAIN) return { kind: 'power', text: 'Put on better gear', sub: better + (better > 1 ? ' stronger pieces' : ' stronger piece'), art: 'hud-bag', go: "cityBagFilter='Common';go('cityBag')" };
  const eq = WonderGear.state(S).items;
  if (eq.length >= GEAR_SPARE && typeof devourSafe === 'function' && devourSafe().length >= GEAR_SPARE) return { kind: 'power', text: 'Feed your spare gear', sub: 'It makes you stronger', art: 'comp-bag-maw', go: "go('cityDevour');devourPop(0)" };
  const lead = WonderGear.petTeam(S).find(Boolean);
  if (lead && typeof hallPetFeed === 'function' && WonderGear.petLevel(S, lead) < level() * PET_LAG && hallPetFeed(5)) return { kind: 'power', text: 'Feed your pet', sub: 'It fights beside you', art: 'forge-petTreat', go: "petMode='Feeding';go('cityPet')" };
  if (typeof fgEnhPiece !== 'function' || typeof forgeGo !== 'function') return null;
  const r = WonderGear, low = r.slots.map(x => fgEnhPiece(x.id)).filter(p => p && !fgEnhWhy(p)).sort((a, b) => (a.enhance || 0) - (b.enhance || 0))[0];
  if (!low) return null;
  const c = r.cost(low, 'enhance'), m = r.state(S).materials || {};
  if ((low.enhance || 0) >= Math.min(r.enhanceCap(low) - 5, level() * GEAR_LAG) || (S.gold || 0) < c.gold * GEAR_STEPS || (m.stone || 0) < c.stone * GEAR_STEPS) return null;
  return { kind: 'power', text: 'Enhance your gear', sub: 'Stronger in one tap', art: 'hud-forge', go: "forgeGo('Forge','Enhance')" };
}
function nextTaskNow() {
  try {
    const shut = typeof unlockOfCall === 'function' && !globalThis.WOW_NO_GATE ? Unlocks.list.filter(u => !Unlocks.open(S, u)) : [];
    const claims = (typeof homeClaims === 'function' ? homeClaims() : []).filter(c => !shut.length || !unlockOfCall(String(c[1] || ''), shut));
    let power = null;
    if (typeof hallEntries === 'function') { const e = hallEntries().filter(x => x.due && !(typeof hallLocked === 'function' && hallLocked(x)))[0]; if (e) power = e; }
    return NextTask.pick(S, level(), Date.now(), { gear: gearStep(), claim: claims[0]?.[0], claimGo: claims[0]?.[1], power: power?.name, powerGo: power?.act, powerArt: power?.pic });
  } catch (e) { return { kind: 'done', text: 'Day Plan', sub: '', art: 'hud-quest', go: "go('mustdo')" }; }
}
// To do (2026-12-31, the user with two photos of a game she plays: the list of the day hangs right on the picture at the left in short lines and folds away with one tap): short lines beside the To do icon, on the painting itself, no
// window. A tap on a line leads there, a tap on the icon folds the list away or brings it back (kept per device, `wow-todo`). First the next step, then a gift that waits, then what is still open today. The whole day stands in Day Plan.
const ntOpen = () => { try { return localStorage.getItem('wow-todo') !== '0'; } catch { return true; } };
function homeNextTask() {
  const on = ntOpen() && !(typeof tutActive === 'function' && tutActive());
  return `<button class="city-reward city-todo" onclick="ntToday()" aria-label="To do" aria-expanded="${on}"><img src="${homeArt('home-todo')}" alt=""><small>To do</small></button>${on ? ntList() : ''}`;
}
let ntAt = 0;   // how far the list was scrolled: home is redrawn often
// every open thing of today in one list: the next step, the gifts that wait, then all tasks; about three lines are seen, the finger scrolls the rest
function ntRows() {
  const first = nextTaskNow(), shut = typeof unlockOfCall === 'function' && !globalThis.WOW_NO_GATE ? Unlocks.list.filter(u => !Unlocks.open(S, u)) : [], rest = NextTask.today(S, level(), Date.now(), first, 99), out = rest.slice(0, 1);
  for (const c of (typeof homeClaims === 'function' ? homeClaims() : []).filter(c => !shut.length || !unlockOfCall(String(c[1] || ''), shut))) if (!out.some(o => o.go === c[1])) out.push({ kind: 'claim', text: c[0], sub: 'A gift waits', art: 'hi-claim', go: c[1] });
  for (const t of rest.slice(1)) if (!out.some(o => o.go === t.go)) out.push(t);
  return out.length ? out : [first];
}
function ntList() {
  return `<div class="nt-list" onscroll="ntAt=this.scrollTop">${ntRows().map(t => `<button class="nl-row nl-${t.kind}" onclick="${t.go.replace(/"/g, '&quot;')}">${typeof denPlain !== 'undefined' ? denPlain : ''}<img src="${artPath(t.art)}" alt="" onerror="this.src=artPath('hud-quest')"><span><b>${t.text.replace(/^Raid the (.+ Dungeon)$/, '$1')}</b><small>${t.of ? t.n + ' / ' + t.of : t.sub || 'Go'}</small></span></button>`).join('')}</div>`;
}
function ntToday() {
  const old = document.querySelector?.('.nt-list'), btn = document.querySelector?.('.city-todo'); if (!btn) return false; try { localStorage.setItem('wow-todo', old ? '0' : '1'); } catch { /* this visit only */ }
  if (old) old.remove(); else btn.insertAdjacentHTML('afterend', ntList()); btn.setAttribute('aria-expanded', String(!old)); if (!old) homeLeftFit(); return true;
}
