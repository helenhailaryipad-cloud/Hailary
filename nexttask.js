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
  usable(s, r) {
    if (r.lock) return false;
    // Guardian Hunt only when a guardian can really be entered now (a Lv. 2 hero after the Try-out had nothing to fight)
    if (r.id === 'dungeon' && typeof DUNGEONS !== 'undefined' && typeof WonderAdventure !== 'undefined' && !this.guardianReady(s)) return false;
    if (typeof Unlocks === 'undefined' || globalThis.WOW_NO_GATE) return true;
    const m = /go\('([A-Za-z]+)'\)/.exec(r.go || ''); if (!m) return true;
    return !Unlocks.why(s, m[1]);
  },
  guardianReady(s) {
    const A = WonderAdventure, lv = typeof level === 'function' ? level() : 1, left = A.energyLeft ? A.energyLeft(s) : 99;
    return DUNGEONS.some(d => lv >= d.recommended && (globalThis.WonderGear?.bossTryout(d.id) ? !A.tryoutDone(s, d.tier) : left >= A.bossEnergy(d.tier)));
  },
  // {kind, text, sub, art, go, n, of}
  pick(s, lv, now = Date.now(), extra = {}) {
    if (typeof MustDo !== 'undefined') {
      const rows = MustDo.list(s, lv, now).filter(r => this.usable(s, r));
      const ready = MustDo.track.findIndex((t, k) => !MustDo.state(s, now).got.includes(k) && MustDo.points(s, lv, now) >= t[0]);
      if (ready >= 0) return { kind: 'chest', text: 'Open your Activity chest', sub: MustDo.points(s, lv, now) + ' activity', art: 'mustdo-bag-' + Math.min(4, ready + 1), go: "mustTab='daily';go('mustdo')" };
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
function nextTaskNow() {
  try {
    const claims = typeof homeClaims === 'function' ? homeClaims() : [];
    let power = null;
    if (typeof hallEntries === 'function') { const e = hallEntries().filter(x => x.due && !(typeof hallLocked === 'function' && hallLocked(x)))[0]; if (e) power = e; }
    return NextTask.pick(S, level(), Date.now(), { claim: claims[0]?.[0], claimGo: claims[0]?.[1], power: power?.name, powerGo: power?.act, powerArt: power?.pic });
  } catch (e) { return { kind: 'done', text: 'Daily Must-Do', sub: '', art: 'hud-quest', go: "go('mustdo')" }; }
}
function homeNextTask() {
  const t = nextTaskNow(), cnt = t.of ? `<em>${t.n}/${t.of}</em>` : '';
  return `<button class="city-quest nt-line nt-${t.kind}" onclick="${t.go.replace(/"/g, '&quot;')}" aria-label="${t.text}">${typeof denPlain !== 'undefined' ? denPlain : ''}<span class="nt-pic"><img src="${artPath(t.art)}" alt="" onerror="this.src=artPath('hud-quest')"></span><span class="nt-txt"><b>${t.text}</b>${t.sub && t.sub !== t.text ? `<small>${t.sub}</small>` : ''}</span>${cnt}<span class="nt-go">${t.kind === 'done' ? '✓' : 'Go ›'}</span></button>`;
}
