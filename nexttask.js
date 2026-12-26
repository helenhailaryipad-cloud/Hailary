'use strict';
// Next task (2026-12-18). User: "the one game I stayed with because it is clear what to do: come in, do the dailies, close it;
// if a game is messy a normal player just closes it. Progress must be clear, that is the main system." Like the reference's quest
// line above its chat, one line on the home screen always names the ONE next thing to do and a tap goes there. It walks the day's
// route (Daily Must-Do rows in a fixed order), then rewards waiting, then an upgrade that can be done now, then "all done".
const NextTask = {
  // the day's route: Daily Must-Do row ids in the order a player would do them
  order: ['dungeon', 'exp', 'md-*', 'challenge', 'realms', 'wheel', 'arena', 'carnage', 'cloudhunt', 'contest', 'tomb', 'guildsign',
    'allyhelp', 'mirage', 'summon', 'pull', 'guildwar', 'siege', 'flower', 'arcade'],
  verb: { dungeon: 'Defeat guardians', exp: 'Run the EXP Forest', challenge: 'Clear Challenge stages', realms: 'Raid Resource Realms', wheel: 'Spin the Boss Roulette',
    arena: 'Fight in the Sky Arena', carnage: 'Fight in the Cloud War', cloudhunt: 'Hunt sky beasts', contest: 'Join the Sky Contest', tomb: 'Search the Titan tomb',
    guildsign: 'Sign in at the guild', allyhelp: 'Help an ally', mirage: 'Team up in Twin Mirage', summon: 'Summon a pet', pull: 'Pull in Star Rites',
    guildwar: 'Attack in the Guild War', siege: 'Join the Pet Siege', flower: 'Send flowers to friends', arcade: 'Play the featured mini game' },
  rank(id) { const i = this.order.indexOf(id.startsWith('md-') ? 'md-*' : id); return i < 0 ? 99 : i; },
  // a row is usable when its level and its screen are open
  // can this be done right now? (no attempts left, a stage above her power, a closed war: come back to it later)
  doable(s, r, now = Date.now()) {
    const copy = (k, f) => f({ ...s, [k]: s[k] ? JSON.parse(JSON.stringify(s[k])) : undefined });   // their `state()` writes: a look must not change the save
    try {
      if (r.id === 'arena' && typeof Ladder !== 'undefined') return !s.arena || copy('arena', c => Ladder.state(c, now).att) > 0;
      if (r.id === 'challenge' && typeof Challenge !== 'undefined') return copy('challenge', c => Challenge.ready(c, WonderGear.stats(s).power, now));
      if (r.id === 'guildwar' && typeof GuildWar !== 'undefined' && s.gwar && s.gwar.week === GuildWar.week(now)) return copy('gwar', c => { const v = GuildWar.state(c, now); return GuildWar.left(v) > 0 && GuildWar.targets(v).length > 0; });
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
  // {kind, text, sub, art, go, n, of}
  pick(s, lv, now = Date.now(), extra = {}) {
    if (typeof MustDo !== 'undefined') {
      const rows = MustDo.list(s, lv, now).filter(r => this.usable(s, r, now));
      const ready = MustDo.track.findIndex((t, k) => !MustDo.state(s, now).got.includes(k) && MustDo.points(s, lv, now) >= t[0]);
      if (ready >= 0) return { kind: 'chest', text: 'Open your Activity chest', sub: MustDo.points(s, lv, now) + ' activity', art: 'mustdo-bag-' + Math.min(4, ready + 1), go: "mustTab='daily';go('mustdo')" };
      if (extra.gear) return extra.gear;
      const todo = rows.filter(r => !r.done).sort((a, b) => this.rank(a.id) - this.rank(b.id))[0];
      if (todo) return { kind: 'task', text: this.verb[todo.id] || 'Raid the ' + todo.name, sub: todo.id.startsWith('md-') ? 'Material Dungeon' : todo.name, art: todo.art || (todo.mat ? 'forge-' + todo.mat : 'hud-quest'), go: todo.go, n: todo.n, of: todo.times };
    }
    if (extra.claim) return { kind: 'claim', text: 'Collect your rewards', sub: extra.claim, art: 'tool-rewards', go: extra.claimGo || "go('mustdo')" };
    if (extra.power) return { kind: 'power', text: 'Power up: ' + extra.power, sub: 'Upgrade Hall', art: extra.powerArt || 'tool-upgrade', go: extra.powerGo || "go('powerHall')" };
    return { kind: 'done', text: 'All done for today!', sub: 'New tasks at 00:00 UTC', art: 'hud-quest', go: "mustTab='daily';go('mustdo')" };
  }
};
globalThis.NextTask = NextTask;

// NEXTTASK_UI
// Gear before the next fight: better pieces lying in the bag, then worn gear far behind her level that she can afford to enhance.
const GEAR_LAG = .6, GEAR_STEPS = 10, GEAR_FULL = 70, GEAR_GAIN = .02, PET_LAG = .2, HALL_MANY = 4, HALL_REST = 20 * 6e4;   // the bag holds 80 pieces; past that a drop turns into a crystal
// Many upgrades waiting in the Upgrade Hall: one look there, then twenty minutes of peace
function hallStep() {
  if (typeof hallEntries !== 'function' || Date.now() - hallSeenAt < HALL_REST) return null;
  const n = hallEntries().filter(x => x.due && !hallLocked(x)).length;
  return n < HALL_MANY ? null : { kind: 'power', text: n + ' upgrades are ready', sub: 'Upgrade Hall', art: 'tool-upgrade', go: "hallTab='ready';go('powerHall')" };
}
function gearStep() {
  const better = typeof gearBetter === 'function' ? gearBetter() : 0;
  if (better && gearBetterGain >= GEAR_GAIN) return { kind: 'power', text: 'Put on better gear', sub: better + (better > 1 ? ' stronger pieces' : ' stronger piece') + ' in your bag', art: 'hud-bag', go: "cityBagFilter='Common';go('cityBag')" };
  const eq = WonderGear.state(S).items;
  if (eq.length >= GEAR_FULL && typeof devourSafe === 'function' && devourSafe().length >= 20) return { kind: 'power', text: 'Feed your spare gear', sub: 'Your gear bag is nearly full', art: 'comp-bag-maw', go: "go('cityDevour');devourPop(0)" };
  const lead = WonderGear.petTeam(S).find(Boolean);
  if (lead && typeof hallPetFeed === 'function' && WonderGear.petLevel(S, lead) < level() * PET_LAG && hallPetFeed(5)) return { kind: 'power', text: 'Feed your pet', sub: 'It fights beside you', art: 'forge-petTreat', go: "petMode='Feeding';go('cityPet')" };
  if (typeof fgEnhPiece !== 'function' || typeof forgeGo !== 'function') return null;
  const r = WonderGear, low = r.slots.map(x => fgEnhPiece(x.id)).filter(p => p && !fgEnhWhy(p)).sort((a, b) => (a.enhance || 0) - (b.enhance || 0))[0];
  if (!low) return hallStep();
  const c = r.cost(low, 'enhance'), m = r.state(S).materials || {};
  if ((low.enhance || 0) >= Math.min(r.enhanceCap(low) - 5, level() * GEAR_LAG) || (S.gold || 0) < c.gold * GEAR_STEPS || (m.stone || 0) < c.stone * GEAR_STEPS) return hallStep();
  return { kind: 'power', text: 'Enhance your gear', sub: 'Stronger in one tap', art: 'hud-forge', go: "forgeGo('Forge','Enhance')" };
}
function nextTaskNow() {
  try {
    const shut = typeof unlockOfCall === 'function' && !globalThis.WOW_NO_GATE ? Unlocks.list.filter(u => !Unlocks.open(S, u)) : [];
    const claims = (typeof homeClaims === 'function' ? homeClaims() : []).filter(c => !shut.length || !unlockOfCall(String(c[1] || ''), shut));
    let power = null;
    if (typeof hallEntries === 'function') { const e = hallEntries().filter(x => x.due && !(typeof hallLocked === 'function' && hallLocked(x)))[0]; if (e) power = e; }
    return NextTask.pick(S, level(), Date.now(), { gear: gearStep(), claim: claims[0]?.[0], claimGo: claims[0]?.[1], power: power?.name, powerGo: power?.act, powerArt: power?.pic });
  } catch (e) { return { kind: 'done', text: 'Daily Must-Do', sub: '', art: 'hud-quest', go: "go('mustdo')" }; }
}
function homeNextTask() {
  const t = nextTaskNow(), cnt = t.of ? `<em>${t.n}/${t.of}</em>` : '';
  return `<button class="city-quest nt-line nt-${t.kind}" onclick="${t.go.replace(/"/g, '&quot;')}" aria-label="${t.text}">${typeof denPlain !== 'undefined' ? denPlain : ''}<span class="nt-pic"><img src="${artPath(t.art)}" alt="" onerror="this.src=artPath('hud-quest')"></span><span class="nt-txt"><b>${t.text}</b>${t.sub && t.sub !== t.text ? `<small>${t.sub}</small>` : ''}</span>${cnt}<span class="nt-go">${t.kind === 'done' ? '✓' : 'Go ›'}</span></button>`;
}
