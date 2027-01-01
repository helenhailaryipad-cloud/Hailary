'use strict';
// Schedule (2026-12-21, user: "write the whole timetable by server time: when the Ball is, Cloud War, Fishing, the Guild Boss; gachas
// change every 3-4 days; a timetable for the whole day"). Read-only: every time comes from the system that owns it, so the page can never
// disagree with the game. Server time = UTC. Three tabs: Today (the day's timed events in order, live / in / done), This week (weekday
// rotations) and Rotations (what runs now and what comes next).
const Schedule = {
  day: 864e5,
  dayStart(now = Date.now()) { return Math.floor(now / this.day) * this.day; },
  // the timed events of one UTC day, minutes after 00:00 UTC; `screen` decides the Level-road lock, `go` opens it
  today(now = Date.now()) {
    const d0 = this.dayStart(now), wd = new Date(d0).getUTCDay(), out = [];
    const add = (from, to, o) => out.push({ from, to, s: d0 + from * 6e4, e: d0 + to * 6e4, ...o });
    add(0, 1, { id: 'reset', name: 'Daily reset', line: 'Tasks, energy and attempts renew', art: 'mustdo-banner', go: "go('mustdo')", screen: 'mustdo', mark: true });
    const win = globalThis.WonderGear?.cloudWindows || [[0, 90], [5, 90], [11, 90], [19, 90]];
    win.forEach(([h, m], i) => add(h * 60, h * 60 + m, { id: 'cloud' + i, name: 'Cloud War', line: 'Fight for your cities', art: 'cloud-war-citadel', go: "go('cloudWar')", screen: 'cloudWar' }));
    if (typeof SkyRally !== 'undefined') SkyRally.times.forEach(([h, m], i) => { const f = h * 60 + m; add(f, f + Math.round((SkyRally.rallyS + SkyRally.fightS) / 60), { id: 'rally' + i, name: 'Sky Rally', line: 'One boss for the whole server', art: 'left-rally', go: "go('skyRally')", screen: 'skyRally' }); });
    if (typeof Gathering !== 'undefined') { const [a, b] = Gathering.window, v = Gathering.venue(now); add(a * 60, b * 60, { id: 'gather', name: v.name, line: 'Sit with friends: EXP and a chest', art: 'gather-icon', go: "go('gathering')", screen: 'gathering' }); }
    if (typeof MustDo !== 'undefined') for (const t of MustDo.timed) if (t.id !== 'gather') add(t.from * 60, t.to * 60, { id: 'tl-' + t.id, name: t.name, line: t.bonus, art: t.art, go: t.go, bonus: true });
    if (typeof Titans !== 'undefined' && Titans.realmDays.includes(wd)) add(Titans.realmFrom, Titans.realmTo, { id: 'realm', name: 'Forgotten Realm', line: 'Fallen Titans rise · 2 entries', art: 'titan-boss-f1', go: "titanOpen('realm','schedule')", screen: 'titans' });
    if (typeof Vow !== 'undefined' && Vow.open(now)) {
      add(0, 24 * 60, { id: 'vowd', name: 'Two Wings', line: 'Dungeons bring treats for a friend', art: 'left-vow', go: "go('vow')", screen: 'vow' });
      add(Vow.closeHour * 60, Vow.closeHour * 60 + 1, { id: 'vow', name: 'Two Wings ranking closes', line: 'The pairs of the day are paid', art: 'left-vow', go: "go('vow')", screen: 'vow', mark: true });
      add(...(Vow.extra.includes(Vow.day(now)) ? [0, 24 * 60] : Vow.parade), { id: 'vowc', name: 'Evening Parade', line: 'Lanterns, quiz and piñatas', art: 'left-vow', go: "go('vow')", screen: 'vow' });
      if (typeof FestQuiz !== 'undefined' && !(FestQuiz.own && Vow.day(FestQuiz.own * 1000) === Vow.day(now))) add(FestQuiz.start, FestQuiz.start + 9, { id: 'festq', name: 'Festival Quiz', line: '20 questions with your friend', art: 'left-vow', go: "go('vow');vowGo('witness')", screen: 'vow' });
    }
    if (typeof Ladder !== 'undefined') add(Ladder.settleHour * 60, Ladder.settleHour * 60 + 1, { id: 'arena', name: 'Sky Arena rewards', line: 'Your Arena place pays', art: 'arena-bg', go: "go('cityGameplay');playSection=3;cityGameplay()", screen: 'cityGameplay', mark: true });
    if (typeof FISH_ALWAYS !== 'undefined' && !FISH_ALWAYS && typeof FISH_TIMES !== 'undefined') FISH_TIMES.forEach(([a, b], i) => add(a * 60, b * 60, { id: 'fish' + i, name: 'Fishing', line: 'The lake is open for an hour', art: 'cover-fishing', go: "go('fishing')", screen: 'fishing' }));
    return out.sort((a, b) => a.from - b.from || a.to - b.to);
  },
  // always open: no clock
  anytime() {
    const fishAll = typeof FISH_ALWAYS === 'undefined' || FISH_ALWAYS;
    return [
      ['Sky Garden', 'Plant, harvest, farm, cook', 'garden-sunpetal', "go('garden')", 'garden'],
      ['Home', 'Neighbours, presents, your house', 'drawer-yard', "yardOpen('schedule')", 'yard'],
      ['The Walk', '20 finds a day, up to 40 wait', 'garden-moonbell', "walkOpen()", 'yard'],
      ['Guild Beast', '3 challenges a day', 'guardian-t21', "guildGo('Beast')", 'cityGuild'],
      ['Guardian Hunt', 'Boss energy renews at 00:00', 'scene-dungeons', "go('dungeons')", 'dungeons'],
      ['Material Dungeons', '2 free attempts each a day', 'realm-gold', "go('cityGameplay');playSection=0;cityGameplay()", 'cityGameplay'],
      ['Sky Flight', 'New islands every day', 'skf-card', "skyFlightOpen('schedule')", 'skyflight'],
      ['Treasure Gallop', 'Chests against the clock, twice a day', 'chh-meadow', "gallopOpen('schedule')", 'gallop'],
      ['EXP Forest', '2 free entries a day', 'forge-zphEssence', "go('expLobby')", 'expLobby'],
      ...(fishAll ? [['Fishing', 'Ten casts a day · rarest fish 22:00-23:00', 'cover-fishing', "go('fishing')", 'fishing']] : []),
      ['Sky Quiz', 'Five new questions a day', 'blessings-banner', "quizOpen('schedule')", ''],
      ['Mini Games', 'New event game every ' + (typeof ARCADE !== 'undefined' ? ARCADE.days : 2) + ' days', 'comp-minigames-icon', "go('games')", 'games']
    ];
  },
  // seven days from today: weekday rotations
  week(now = Date.now()) {
    const d0 = this.dayStart(now), out = [];
    for (let k = 0; k < 7; k++) {
      const t = d0 + k * this.day + 12 * 36e5, wd = new Date(t).getUTCDay(), row = { t, k, wd, items: [] };
      const it = (label, value, go, screen) => row.items.push({ label, value, go, screen });
      if (typeof RankRush !== 'undefined') it('Sky Cup', RankRush.theme(t).name.replace(' Ranking', ''), "go('rankRush')", 'rankRush');
      if (typeof Gathering !== 'undefined') it('Evening 20:00', Gathering.venue(t).name, "go('gathering')", 'gathering');
      if (typeof Titans !== 'undefined' && Titans.realmDays.includes(wd)) it('Forgotten Realm', tiRealmDays().split(', ')[1].replace(' UTC', ''), "titanOpen('realm','schedule')", 'titans');
      if (typeof Glyphs !== 'undefined') { const id = Glyphs.isle(t), k2 = Glyphs.kinds.find(x => x.id === id); it('Elder Isles', id === 'rift' ? 'Prism Rift (all)' : (k2 ? k2.name : id) + ' Isle', "glyphsOpen('schedule')", 'glyphs'); }
      if (typeof Rainbow !== 'undefined') it('Rainbow Bridge', Rainbow.arches[Rainbow.bloomOf(t)].name + ' blooms', "rainbowOpen('schedule')", 'bridgeRoom');
      if (typeof Zephyr !== 'undefined' && Zephyr.storm(t)) it('Gale Ridge', 'Storm: double essence', "zephyrOpen('schedule')", 'zephyrRoom');
      out.push(row);
    }
    return out;
  },
  // what runs now and what comes next
  rotations(now = Date.now()) {
    const out = [];
    if (typeof Rites !== 'undefined') { const p = Rites.period(now); out.push({ id: 'rites', name: 'Star Rites', every: Rites.eventDays + ' days each', art: 'left-rites', go: "go('rites')",
      now: Rites.rite(p).name, ends: Rites.ends(p), next: [1, 2, 3].map(k => ({ name: Rites.rite(p + k).name, at: Rites.ends(p + k - 1) })) }); }
    if (typeof ARCADE !== 'undefined') { const sl = ARCADE.slot(now), nm = id => (typeof MINI_GAMES !== 'undefined' && MINI_GAMES.find(g => g[0] === id)?.[2]) || id;
      out.push({ id: 'arcade', name: 'Mini game event', every: ARCADE.days + ' days each · the ranking and its prize pet go by it', art: 'comp-minigames-icon', go: "go('games')",
        now: nm(ARCADE.game(sl)), ends: ARCADE.ends(sl), next: [1, 2, 3].map(k => ({ name: nm(ARCADE.game(sl + k)), at: ARCADE.start(sl + k) })) }); }
    if (typeof cloudModeNow === 'function') { const w = 7 * this.day, wk = globalThis.WonderGear?.cloudWeek, endW = wk ? (7 * (wk(now) + 1) - 3) * this.day : now + w;
      out.push({ id: 'cloud', name: 'Cloud War', every: 'a new war every Monday · 4 windows a day', art: 'cloud-war-citadel', go: "go('cloudWar')",
        now: cloudModeNow(now).name, ends: endW, next: [{ name: cloudModeNow(now + w).name, at: endW }] }); }
    const WG = globalThis.WonderGear;
    if (WG?.supremeSale) { const a = WG.supremeSale(now), b = WG.supremeSale(a.end + 1e3), c = WG.supremeSale(b.end + 1e3);
      out.push({ id: 'elite', name: 'Crown Boutique', every: WG.supremeRules.saleDays + ' days each', art: 'left-elite', go: "go('eliteSale')", now: a.set.name, ends: a.end, next: [{ name: b.set.name, at: a.end }, { name: c.set.name, at: b.end }] }); }
    if (WG?.featPet) { const nm = id => WG.familiars.find(p => p.id === id)?.name || id, e = WG.featEnds(now);
      out.push({ id: 'feat', name: 'Guest of the Week', every: 'a new pet every Monday', art: 'comp-summon-oracle', go: "go('citySummon')", now: nm(WG.featPet(now)), ends: e, next: [{ name: nm(WG.featPet(now, 1)), at: e }] }); }
    if (typeof Hunt !== 'undefined') { const wk = Hunt.week(now), e = Hunt.weekEnds(now);
      out.push({ id: 'hunt', name: 'Shadow Hunt boss', every: 'a new boss every Monday', art: 'hunt-lair', go: "go('cityContest')", now: Hunt.boss(wk).name, ends: e, next: [{ name: Hunt.boss(wk + 1).name, at: e }] }); }
    if (typeof SkyPass !== 'undefined') { const op = SkyPass.open(now), e = SkyPass.ends(now);
      out.push({ id: 'pass', name: 'Sky Pass', every: 'with every second Star Rites', art: 'skypass-chest', go: "go('skyPass')", now: op ? 'Running' : 'Resting', ends: e, next: [{ name: op ? 'Resting' : 'Running', at: e }] }); }
    if (typeof Holiday !== 'undefined' && typeof Season !== 'undefined') { const id = Holiday.running(now)[0], ev = id && Holiday.event(id);
      if (ev) { const e = Season.ends(ev, now), nx = Holiday.running(e + 1e3)[0]; out.push({ id: 'fair', name: 'Holiday fair', every: 'three small tasks a day', art: ev.items.length ? 'left-' + id : 'left-xmas', go: "seasonOpen('schedule')", now: ev.name, ends: e, next: nx ? [{ name: Holiday.event(nx).name, at: e }] : [] }); } }
    return out;
  },
  // server time HH:MM from minutes or a timestamp
  hm(min) { const h = Math.floor(min / 60) % 24, m = Math.round(min % 60); return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); },
  clock(t = Date.now()) { const d = new Date(t); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'); },
  left(ms) { const m = Math.max(1, Math.ceil(ms / 6e4)); if (m < 60) return m + 'm'; const h = Math.floor(m / 60); if (h < 24) return h + 'h ' + (m % 60) + 'm'; return Math.floor(h / 24) + 'd ' + (h % 24) + 'h'; },
  status(r, now = Date.now()) {
    if (r.e - r.s <= 6e4) return now < r.s ? { k: 'soon', t: 'in ' + this.left(r.s - now) } : { k: 'done', t: 'Done today' };
    if (now >= r.s && now < r.e) return { k: 'live', t: 'Live · ' + this.left(r.e - now) + ' left' };
    return now < r.s ? { k: 'soon', t: 'in ' + this.left(r.s - now) } : { k: 'done', t: 'Done today' };
  }
};
globalThis.Schedule = Schedule;

/* SCHEDULE_UI */
let schTab = 'today', schFrom = 'home', schTimer = 0;
function scheduleOpen(from) { if (typeof screen !== 'undefined' && screen !== 'schedule') schFrom = from || screen || 'home'; go('schedule'); }
function schBack() { const to = schFrom && schFrom !== 'schedule' ? schFrom : 'home'; schFrom = 'home'; go(to); }
function schLocal(t) { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch { return ''; } }
function schDate(t) { try { return new Date(t).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch { return ''; } }
function schLock(screenId) { try { return typeof Unlocks !== 'undefined' && !window.WOW_NO_GATE ? Unlocks.why(S, screenId) : ''; } catch { return ''; } }
function schGo(code) { try { (new Function(code))(); } catch (e) { console.warn(e); } }
function schRow(r, now) {
  const st = Schedule.status(r, now), lock = r.screen && schLock(r.screen), inst = r.e - r.s <= 6e4;
  return `<div class="sch-row ${st.k}${r.bonus ? ' bonus' : ''}" data-s="${r.s}" data-e="${r.e}">
    <div class="sch-time"><b>${Schedule.hm(r.from)}${inst ? '' : '<i>–</i>' + Schedule.hm(r.to)}</b><small>your time ${schLocal(r.s)}</small></div>
    <img class="sch-art" src="${artPath(r.art)}" alt="">
    <div class="sch-txt"><b>${esc(r.name)}${r.bonus ? ' <em>bonus hour</em>' : ''}</b><span>${esc(r.line)}</span></div>
    <div class="sch-side"><span class="sch-st">${st.t}</span>${lock ? `<span class="sch-lock">${wico('lock')} ${esc(lock.replace('Opens at ', ''))}</span>` : `<button class="sch-go" onclick="schGo(${esc(JSON.stringify(r.go))})">${denPlain}Go</button>`}</div></div>`;
}
function schToday(now) {
  const rows = Schedule.today(now);
  return `<div class="sch-list">${rows.map(r => schRow(r, now)).join('')}</div>
    <h3 class="sch-h">Any time</h3><div class="sch-any">${Schedule.anytime().map(([n, l, a, g, sc]) => { const lock = schLock(sc);
      return `<button class="sch-card" ${lock ? 'disabled' : `onclick="schGo(${esc(JSON.stringify(g))})"`}>${denPlain}<img src="${artPath(a)}" alt=""><b>${esc(n)}</b><span>${lock ? wico('lock') + ' ' + esc(lock) : esc(l)}</span></button>`; }).join('')}</div>`;
}
function schWeek(now) {
  return `<div class="sch-week">${Schedule.week(now).map(d => `<div class="sch-day${d.k ? '' : ' today'}"><div class="sch-dh"><b>${d.k ? schDate(d.t) : 'Today'}</b>${d.k ? '' : `<small>${schDate(d.t)}</small>`}</div>
    <ul>${d.items.map(i => { const lock = schLock(i.screen); return `<li><span>${esc(i.label)}</span><b>${esc(i.value)}</b>${lock ? '<em>' + wico('lock') + '</em>' : ''}</li>`; }).join('')}</ul></div>`).join('')}</div>`;
}
function schRot(now) {
  return `<div class="sch-rot">${Schedule.rotations(now).map(r => `<div class="sch-rc"><img src="${artPath(r.art)}" alt=""><div class="sch-rb"><div class="sch-rt"><b>${esc(r.name)}</b><small>${esc(r.every)}</small></div>
    <div class="sch-now"><span>Now</span><b>${esc(r.now)}</b><em>ends in ${Schedule.left(r.ends - now)}</em></div>
    <ol>${r.next.map(n => `<li><span>${schDate(n.at)} ${Schedule.clock(n.at)}</span><b>${esc(n.name)}</b></li>`).join('')}</ol>
    <button class="sch-go" onclick="schGo(${esc(JSON.stringify(r.go))})">${denPlain}Open</button></div></div>`).join('')}</div>`;
}
function showSchedule() {
  const now = Date.now();
  $('#main').innerHTML = `<section class="sch-room">
    <div class="sch-top"><button class="sch-back" data-back onclick="schBack()" aria-label="Back">‹</button><h2>Schedule</h2>
      <div class="sch-clock"><b id="schClock">${Schedule.clock(now)}</b><small>server time (UTC)</small><small>your time <i id="schLocal">${schLocal(now)}</i></small></div></div>
    <div class="sch-tabs">${[['today', 'Today'], ['week', 'This week'], ['rot', 'Rotations']].map(([k, n]) => `<button class="${schTab === k ? 'on' : ''}" onclick="schTab='${k}';showSchedule()">${denPlain}${n}</button>`).join('')}</div>
    <div class="sch-body" id="schBody">${schTab === 'week' ? schWeek(now) : schTab === 'rot' ? schRot(now) : schToday(now)}</div></section>`;
  if (schTab === 'today') { const f = document.querySelector('.sch-row.live,.sch-row.soon'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'center' }); }
  clearInterval(schTimer); schTimer = setInterval(schTick, 20e3);
}
function schTick() {
  if (typeof screen === 'undefined' || screen !== 'schedule') { clearInterval(schTimer); return; }
  if (document.hidden) return;
  const now = Date.now(), c = document.getElementById('schClock'), l = document.getElementById('schLocal');
  if (c) c.textContent = Schedule.clock(now); if (l) l.textContent = schLocal(now);
  if (Math.floor(now / 864e5) !== Math.floor((now - 20e3) / 864e5)) { showSchedule(); return; }
  document.querySelectorAll('.sch-row').forEach(el => { const r = { s: +el.dataset.s, e: +el.dataset.e }, st = Schedule.status(r, now), sp = el.querySelector('.sch-st');
    el.classList.remove('live', 'soon', 'done'); el.classList.add(st.k); if (sp) sp.textContent = st.t; });
}
// small server clock on the home screen (opens the schedule)
function scheduleHome() { return `<button class="city-clock" onclick="scheduleOpen('home')" aria-label="Schedule, server time"><img src="${artPath('drawer-schedule')}" alt=""><b data-sch-clock>${Schedule.clock()}</b></button>`; }
setInterval(() => { try { if (document.hidden) return; document.querySelectorAll('[data-sch-clock]').forEach(e => { e.textContent = Schedule.clock(); }); } catch { } }, 15e3);

// The call (2026-12-29, user: "a big window with Enter, through everything I am doing, 10 seconds, it interrupts nothing; and if I come later and Cloud War is
// still on, it calls again; nobody makes himself a timetable"): when a timed event starts, a big card comes over ANY screen, fights too, and leaves by itself after
// CALL_SHOW ms. Whoever comes into the game (or back to it) later is called once more to everything that is on and not visited yet. While an event runs it also
// stands on the home screen (`callSide`). Not called: locked systems, what is already done, during the beginner tips and in games held by a finger (CALL_WAIT: after
// them). Keys per device: localStorage `wow-herald`; off in Settings (`herald`).
const CALL_SHOW = 10000, CALL_AWAY = 3 * 6e4, CALL_WAIT = /^(title|heroes|heroNew|dash|glide|skyflight|racers|swarm|jungle|burrow|cascade|petal|blocks|pairs)$/;
// id -> [cell of the Day Plan pictures (mustdo.js), icon on the home screen]
const CALL_ART = { cloud: ['carnage', 'cloud-war-citadel'], rally: ['rally', 'left-rally'], gather: ['gather', 'gather-icon'], realm: ['', 'titan-bosshead-f1'], vowc: ['', 'parade-shiptall'], festq: ['', 'parade-shiptall'], 'tl-beast': ['beast', 'guardian-t21'], 'tl-moon': ['moon', 'fishing-crowned-goldfish'], fish: ['moon', 'fishing-crowned-goldfish'] };
// one word for the home screen
const callShort = r => ({ rally: 'Rally', realm: 'Realm', vowc: 'Parade', festq: 'Quiz', 'tl-beast': 'Beast', 'tl-moon': 'Fishing', gather: r.name.split(' ')[r.name.startsWith('Moonpool') ? 0 : r.name.split(' ').length - 1] })[r.k] || r.name;
const callKind = id => Object.keys(CALL_ART).find(k => id === k || new RegExp('^' + k + '\\d$').test(id)) || '';
// nothing left to do there
function callDone(k, now) {
  try {
    if (k === 'rally') { const a = SkyRally.live(now); return !a || !['rally', 'fight'].includes(SkyRally.phase(S, a, now)); }
    if (k === 'cloud') return Object.values(WonderGear.cloudState(S, now).rk).some(n => n > 0);   // one visit a day is enough: no more calls after it
    if (k === 'gather') return S.gather?.day === Gathering.day(now) && S.gather.chest === 1;
    if (k === 'tl-beast') { const g = WonderGear.guildState(S, now); return !g || g.hits >= WonderGear.guildRules.bossHits; }
    if (k === 'realm') return Titans.realmLeft(S, now) < 1;
  } catch { }
  return false;
}
function callLive(now = Date.now()) {
  if (typeof S === 'undefined') return [];
  return Schedule.today(now).filter(r => callKind(r.id) && now >= r.s && now < r.e && !(r.screen && schLock(r.screen)) && !callDone(callKind(r.id), now) && (callKind(r.id) !== 'tl-beast' || !schLock('cityGuild')))
    .map(r => ({ ...r, k: callKind(r.id), key: r.id + '@' + r.s })).sort((a, b) => a.e - b.e);
}
function callSeen() { try { return JSON.parse(localStorage.getItem('wow-herald') || '{}') || {}; } catch { return {}; } }
function callMark(keys, v = 1) { const o = callSeen(), now = Date.now(); for (const k of Object.keys(o)) if (!(o[k]?.[0] > now - 2 * 864e5)) delete o[k]; for (const k of keys) o[k] = [now, Math.max(v, o[k]?.[1] || 0)]; try { localStorage.setItem('wow-herald', JSON.stringify(o)); } catch { } }
let callBack = true, callAway = 0, callTimer = 0;   // callBack: she has just come into the game
function callCan() {
  if (typeof S === 'undefined' || typeof screen === 'undefined' || window.WOW_NO_GATE || document.hidden || document.getElementById('boot') || document.getElementById('wowIdle') || document.querySelector('.evc')) return false;
  if (typeof WowSettings !== 'undefined' && WowSettings.get().herald === 0) return false;
  if (CALL_WAIT.test(screen) || (typeof tglG !== 'undefined' && tglG?.on) || document.getElementById('modal')?.open) return false;
  return !(typeof tutActive === 'function' && tutActive());
}
function callTick() {
  try {
    const live = callLive(), here = typeof screen === 'undefined' ? '' : screen, on = live.filter(r => r.screen === here && here !== 'home');
    if (on.length) callMark(on.map(r => r.key), 2);          // she is there: no more calls to it
    if (here === 'home' && callSide(live)) { homeLeftFit(); strollGeo = null; }
    if (!callCan()) return;
    const seen = callSeen(), list = live.filter(r => (seen[r.key]?.[1] || 0) < (callBack ? 2 : 1)); callBack = false;
    if (list.length) callShow(list.slice(0, 3));
  } catch (e) { console.warn(e); }
}
const callPic = r => { const c = CALL_ART[r.k]; return c[0] && typeof muPic === 'function' ? muPic(c[0]) : `<span class="mu-pic evc-own"><img src="${artPath(r.k === 'realm' ? 'titan-boss-f1' : c[1])}" alt=""></span>`; };
function callShow(list) {
  callMark(list.map(r => r.key)); const el = document.createElement('div'), one = list.length === 1; el.className = 'evc' + (one ? ' one' : '');
  el.innerHTML = `<button class="evc-x" aria-label="Close"></button><h3>Now on!</h3>${list.map((r, i) => `<div class="evc-row">${callPic(r)}<div><b>${esc(r.name)}</b><span>${Schedule.left(r.e - Date.now())} left</span></div><button class="evc-go" data-i="${i}">Enter</button></div>`).join('')}<i class="evc-bar"></i>`;
  const off = () => { clearTimeout(callTimer); el.classList.add('out'); setTimeout(() => el.remove(), 350); };
  el.querySelector('.evc-x').onclick = off;
  el.querySelectorAll('.evc-go').forEach(b => b.onclick = () => { const r = list[+b.dataset.i]; callMark([r.key], 2); off(); schGo(r.go); });
  (document.getElementById('stage') || document.body).appendChild(el); el.style.setProperty('--evc', CALL_SHOW + 'ms');
  clearTimeout(callTimer); callTimer = setTimeout(off, CALL_SHOW); if (typeof wowSfx === 'function') wowSfx('open');
}
// What is on right now stands in the right column of the home screen beside Games, an icon like every other with the time left in green. Cloud War and Fishing
// stand there anyway and only get the time; Rally and Moonpool / Ball come over from the left side while they run (classes ev-rally, ev-gather hide them there).
const CALL_SIDE = { cloud: "go('cloudWar')", 'tl-moon': "go('fishing')", fish: "go('fishing')" };
function callSide(live = callLive()) {
  const hud = document.querySelector?.('#main .city-hud'), ex = hud?.querySelector?.('.city-extra'); if (!ex) return false;
  const mine = live.filter(r => !CALL_SIDE[r.k]).slice(0, 3), key = live.map(r => r.key).join(), left = r => Schedule.left(r.e - Date.now());
  if (ex.dataset.ev === key) { for (const r of live) { const e = ex.querySelector(`[data-evt="${r.k}"]`), t = left(r); if (e && e.textContent !== t) e.textContent = t; } return false; }
  ex.dataset.ev = key; for (const e of ex.querySelectorAll('.evr,[data-evt]')) e.remove();
  for (const k of ['rally', 'gather']) hud.classList.toggle('ev-' + k, mine.some(r => r.k === k));
  for (const r of live) { const go = CALL_SIDE[r.k], b = go && [...ex.children].find(x => (x.getAttribute('onclick') || '').includes(/'(\w+)'/.exec(go)[1])); if (b) b.insertAdjacentHTML('beforeend', `<small class="city-time" data-evt="${r.k}">${left(r)}</small>`); }
  const more = ex.querySelector?.('.rx-br'), into = h => more ? more.insertAdjacentHTML('beforebegin', h) : ex.insertAdjacentHTML('beforeend', h);
  into(mine.map(r => `<button class="city-icon evr" onclick="callMark(['${r.key}'],2);schGo(${esc(JSON.stringify(r.go))})" aria-label="${esc(r.name)}, on now"><span class="city-glyph"><img src="${r.k==='gather'?artPath('hi-'+(/pool/i.test(r.name)?'pool':'ball')):homeArt(CALL_ART[r.k][1])}" alt=""></span><span class="city-caption">${esc(callShort(r))}</span><small class="city-time" data-evt="${r.k}">${left(r)}</small></button>`).join(''));
  return true;
}
if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.addEventListener) {
  setInterval(callTick, 5000); setTimeout(callTick, 2500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) callAway = Date.now(); else if (callAway && Date.now() - callAway > CALL_AWAY) { callBack = true; setTimeout(callTick, 1200); } });
}
