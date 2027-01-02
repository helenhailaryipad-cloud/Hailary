// Wishwell (pulls in today's gacha turn
// into tickets for the NEXT one). Own name, art and wording. It sits on top of Star Rites (src/rites.js):
// - Goals (`goals`): pulls in the running rite earn tickets of the NEXT rite, claimed by hand (Claim, or tap the well for all).
//   Goals reached but not claimed when the rite ends can still be claimed from the well during the next rite (they then
//   pay tickets of the rite that is running, which was the "next" one). There is no percentage carry-over (user: they
//   are not returns, they are tickets for the next gacha). Rites keeps the finished event's pulls in `S.rites.prev`.
// - Wish Coins: one per pull, plus daily Tasks; spent in the Fox’s Wishes (limits per rite).
// Rules are pure (node scripts/test-wishwell.mjs); the screen is below WISHWELL_UI. All numbers are placeholders.
const Wishwell = {
  coinPerPull: 1,
  // from 65 pulls (user 2026-12-27: who gets there pays; under 5,000 tickets in all)
  goals: [{ at: 65, n: 1100 }, { at: 110, n: 1200 }, { at: 160, n: 1250 }, { at: 235, n: 1250 }],
  was: { 60: 65, 100: 110, 135: 160, 240: 235 },   // goals claimed before 2026-12-28 count as the new ones
  tasks: [
    { id: 'free', name: 'Make today\'s free pull', goal: 1, coins: 10, kind: 'free' },
    { id: 'p1', name: 'Pull once today', goal: 1, coins: 10, kind: 'pulls' },
    { id: 'p10', name: 'Pull 10 times today', goal: 10, coins: 30, kind: 'pulls' },
    { id: 'p30', name: 'Pull 30 times today', goal: 30, coins: 60, kind: 'pulls' },
    { id: 'p60', name: 'Pull 60 times today', goal: 60, coins: 100, kind: 'pulls' }
  ],
  wares: [
    { id: 'next', name: 'Next Rite Tickets', n: 100, price: 30, limit: 10, kind: 'next' },
    { id: 'cur', name: 'Current Rite Tickets', n: 100, price: 40, limit: 5, kind: 'cur' },
    { id: 'wish', name: 'Wish Ticket', n: 1, price: 15, limit: 10, kind: 'item' },
    { id: 'chest2', name: 'Moon Chest', n: 1, price: 25, limit: 5, kind: 'item' },
    { id: 'gembox', name: 'Jewel Box', n: 1, price: 40, limit: 3, kind: 'item' },
    { id: 'petegg', name: 'Pet Egg', n: 1, price: 60, limit: 2, kind: 'item' },
    { id: 'chest3', name: 'Winged Chest', n: 1, price: 90, limit: 1, kind: 'item' },
    { id: 'orb', name: 'Wish Orb', n: 1, price: 150, limit: 1, kind: 'orb' }
  ],
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  // The save part with the clocks applied. New pulls since the last look are counted for coins and today's tasks.
  state(s, now = Date.now()) {
    const r = Rites.state(s, now), today = this.day(now);
    const v = s.wishwell || (s.wishwell = { day: today, dayPulls: 0, done: [], coins: 0, seen: { period: r.ev.period, pulls: 0 }, bp: r.ev.period, buys: {} });
    if (v.day !== today) { v.day = today; v.dayPulls = 0; v.done = []; }
    let fresh = 0;
    if (r.prev && v.seen.period === r.prev.period) fresh += Math.max(0, r.prev.pulls - v.seen.pulls) + r.ev.pulls;
    else if (v.seen.period === r.ev.period) fresh += Math.max(0, r.ev.pulls - v.seen.pulls);
    else fresh += r.ev.pulls;
    if (fresh) { v.coins += fresh * this.coinPerPull; v.dayPulls += fresh; }
    v.seen = { period: r.ev.period, pulls: r.ev.pulls };
    if (v.bp !== r.ev.period) { v.bp = r.ev.period; v.buys = {}; }
    for (const x of [v.g, v.pg]) if (x) x.got = [...new Set(x.got.map(at => this.was[at] || at))];
    // Goal claims: `g` for the running rite, `pg` for the one before. Goals the old rules paid automatically (they are
    // in the rite's `got`) count as claimed.
    if (!v.g || v.g.p !== r.ev.period) {
      v.pg = v.g && v.g.p === r.ev.period - 1 ? v.g : null;
      v.g = { p: r.ev.period, got: (r.ev.got || []).filter(at => this.goals.some(x => x.at === at)) };
    }
    return v;
  },
  goalState(s, at, now = Date.now()) {
    const v = this.state(s, now), r = Rites.state(s, now);
    return v.g.got.includes(at) ? 'got' : r.ev.pulls >= at ? 'ready' : 'open';
  },
  claimGoal(s, at, now = Date.now()) {
    const m = this.goals.find(x => x.at === at); if (!m || this.goalState(s, at, now) !== 'ready') return 0;
    const v = this.state(s, now), r = Rites.state(s, now), next = Rites.rite(r.ev.period + 1);
    v.g.got.push(at); r.t[next.id] = (r.t[next.id] || 0) + m.n; return m.n;
  },
  // Reached but unclaimed goals of the finished rite (paid in tickets of the running rite).
  leftover(s, now = Date.now()) {
    const v = this.state(s, now), r = Rites.state(s, now);
    if (!v.pg || !r.prev || r.prev.period !== v.pg.p) return [];
    return this.goals.filter(m => r.prev.pulls >= m.at && !v.pg.got.includes(m.at));
  },
  // Tickets waiting in the well: ready goals of this rite + leftovers of the last one.
  due(s, now = Date.now()) {
    return this.goals.filter(m => this.goalState(s, m.at, now) === 'ready').reduce((a, m) => a + m.n, 0) + this.leftover(s, now).reduce((a, m) => a + m.n, 0);
  },
  claimAll(s, now = Date.now()) {
    const v = this.state(s, now), r = Rites.state(s, now), cur = Rites.rite(r.ev.period), out = { next: 0, cur: 0 };
    for (const m of this.leftover(s, now)) { v.pg.got.push(m.at); r.t[cur.id] = (r.t[cur.id] || 0) + m.n; out.cur += m.n; }
    for (const m of this.goals) out.next += this.claimGoal(s, m.at, now);
    return out;
  },
  progress(s, t, now = Date.now()) { const v = this.state(s, now); return t.kind === 'free' ? (Rites.state(s, now).ev.free === this.day(now) ? 1 : 0) : v.dayPulls; },
  claimTask(s, id, now = Date.now()) {
    const t = this.tasks.find(x => x.id === id), v = this.state(s, now);
    if (!t || v.done.includes(id) || this.progress(s, t, now) < t.goal) return 0;
    v.done.push(id); v.coins += t.coins; return t.coins;
  },
  left(s, w, now = Date.now()) { return w.limit - (this.state(s, now).buys[w.id] || 0); },
  buy(s, id, now = Date.now(), rng = Math.random) {
    const w = this.wares.find(x => x.id === id), v = this.state(s, now);
    if (!w) return { ok: false, why: 'Unknown ware' };
    if (this.left(s, w, now) < 1) return { ok: false, why: 'Sold out for this rite' };
    if (v.coins < w.price) return { ok: false, why: 'Not enough Wish Coins' };
    const r = Rites.state(s, now), p = r.ev.period;
    v.coins -= w.price; v.buys[w.id] = (v.buys[w.id] || 0) + 1;
    if (w.kind === 'next' || w.kind === 'cur') { const rite = Rites.rite(w.kind === 'next' ? p + 1 : p); r.t[rite.id] = (r.t[rite.id] || 0) + w.n; return { ok: true, tickets: w.n, rite }; }
    if (w.kind === 'orb') { const missing = Rites.orbs.filter(o => !r.orbs[o[0]]), pool = missing.length ? missing : Rites.orbs, o = pool[Math.floor(rng() * pool.length)]; const got = Rites.give(s, r, { kind: 'orb', id: o[0], name: o[1], rarity: 'epic' }); return { ok: true, orb: o[1], got }; }
    if (typeof WonderGear !== 'undefined') WonderGear.bagAdd(s, w.id, w.n); else { s.bag = s.bag || {}; s.bag[w.id] = (s.bag[w.id] || 0) + w.n; }
    return { ok: true, item: w.id };
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isSafeInteger(n) && n >= 0 && n <= 1e9;
    const gl = g => g === undefined || g === null || !!g && typeof g === 'object' && Number.isSafeInteger(g.p) && Array.isArray(g.got) && g.got.length <= 8 && g.got.every(at => at === 15 || at === 30 || !!this.was[at] || this.goals.some(m => m.at === at));
    return !!v && typeof v === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(v.day) && int(v.dayPulls) && Array.isArray(v.done) && v.done.every(id => this.tasks.some(t => t.id === id))
      && int(v.coins) && !!v.seen && Number.isSafeInteger(v.seen.period) && int(v.seen.pulls) && (v.claimed === undefined || Number.isSafeInteger(v.claimed)) && Number.isSafeInteger(v.bp) && gl(v.g) && gl(v.pg)
      && !!v.buys && typeof v.buys === 'object' && Object.entries(v.buys).every(([k, n]) => this.wares.some(w => w.id === k) && int(n));
  }
};
if (typeof module !== 'undefined') module.exports = { Wishwell };

// WISHWELL_UI
// Screen `wishwell` (2027-01-02, gmLobby): the fox at the well on top, ONE golden frame with the pull goals (or the tasks of the day) as rows,
// one painted button, the golden bar Goals | Tasks | Fox | Rules. A taken gift = a green tick, no window, no message.
let wellTab = 'goals', wellTimer = 0;
function wellCoin(cls = '') { return `<img class="ww-coin ${cls}" src="${artPath('wishwell-coin')}" alt="Wish Coin">`; }
function wellStop() { clearInterval(wellTimer); wellTimer = 0; }
function wellTick() { if (screen !== 'wishwell') return wellStop(); if (!Rites.ends) return; const ms = Rites.ends(Rites.period()) - Date.now(); document.querySelectorAll('[data-ww-clock]').forEach(el => { el.textContent = riteClock(ms); }); }
function wellGo(tab) { if (tab === 'shop') return storeOpen('wish'); wellTab = tab; showWishwell(); }
// one gift as an enamel square with its step under it: ready = golden light, a tap takes it
function wellGift(pic, n, hue, name, step, st, act, why) {
  return `<div class="wel-g${st === 'ready' ? ' ready' : st === 'got' ? ' got' : ''}">${kitSq(pic, n, hue, name, st === 'ready' ? act : st === 'got' ? '' : kitOff(why)).replace('<button ', st === 'ready' ? '<button data-mk="1" ' : '<button ')}<b>${st === 'got' ? '✓' : step}</b></div>`;
}
function showWishwell() {
  const r = Rites.state(S), v = Wishwell.state(S), p = r.ev.period, rite = Rites.rite(p), next = Rites.rite(p + 1), due = Wishwell.due(S);
  save(); bagArtVars?.();
  const can = t => !v.done.includes(t.id) && Wishwell.progress(S, t) >= t.goal, tasks = Wishwell.tasks.filter(can).length;
  let gifts, ready, line;
  if (wellTab === 'tasks') {
    ready = tasks; const top = Wishwell.tasks[Wishwell.tasks.length - 1].goal;
    gifts = Wishwell.tasks.map(t => wellGift(wellCoin(), t.coins, '#eab54a', t.name, t.kind === 'free' ? 'Free' : t.goal, v.done.includes(t.id) ? 'got' : can(t) ? 'ready' : '', `wellTask('${t.id}')`, t.name));
    line = kitLine(riteTicket(rite), 'Pulls today', Math.min(top, v.dayPulls), top);
  } else {
    const left = Wishwell.leftover(S).reduce((a, m) => a + m.n, 0), st = Wishwell.goals.map(m => Wishwell.goalState(S, m.at)), top = (Wishwell.goals.find(m => r.ev.pulls < m.at) || Wishwell.goals[Wishwell.goals.length - 1]).at;
    ready = st.filter(x => x === 'ready').length + (left ? 1 : 0);
    gifts = Wishwell.goals.map((m, i) => wellGift(riteTicket(next), m.n, next.hue, next.ticket, m.at, st[i], `wellGoal(${m.at})`, `At ${m.at} pulls in ${rite.name}. You have ${r.ev.pulls}.`));
    if (left) gifts.unshift(wellGift(riteTicket(rite), left, rite.hue, rite.ticket, 'Last rite', 'ready', 'wellLeft()'));
    line = kitLine(riteTicket(rite), 'Pulls', r.ev.pulls, top);
  }
  const all = wellTab === 'tasks' ? 'wellTasksAll()' : 'wellClaim()';
  gmLobby({ id: 'wel twg gml-side gml-fit', title: 'Wishwell', rib: 1, bg: 'wishwell-bg', back: "go('home')",
    top: [[riteTicket(rite), fgBank(Rites.tickets(S, rite.id)), "go('rites')"], [riteTicket(next), fgBank(Rites.tickets(S, next.id))], [wellCoin(), fgBank(v.coins), "wellGo('shop')"]],
    pic: '<div class="wel-s"></div>',
    frame: [`<h2 class="skp-nm">${wellTab === 'tasks' ? 'Today' : `Tickets for ${next.name}`}</h2>`, gmlLine(wellTab === 'tasks' ? 'Wish Coins for every pull of the day' : `Pull in ${rite.name}, <b data-ww-clock>${riteClock(Rites.ends(p) - Date.now())}</b> left`),
      line, `<div class="wel-gs">${gifts.join('')}</div>`, ready > 1 ? `<div class="gml-go"><i></i><button class="gml-play" data-mk="1" onclick="${all}">${denPlain}<b>Take all</b></button><i></i></div>` : gmlPlay('Star Rites', "go('rites')")],
    bar: [[riteTicket(next), 'Goals', "wellGo('goals')", due > 0, wellTab !== 'tasks'], ['quest', 'Tasks', "wellGo('tasks')", tasks > 0, wellTab === 'tasks'], [wellCoin(), 'Fox', "wellGo('shop')"]],
    steps: [[riteTicket(rite), 'Pull in Star Rites', 'The goals pay tickets of the next rite.'], [riteTicket(next), 'Take them here', 'What you forget waits for the next rite.'], [wellCoin(), 'Wish Coins', 'One a pull, for the Fox’s Wishes.']],
    foot: `Goals at ${Wishwell.goals.map(m => m.at).join(' / ')} pulls.` });
  wellStop(); wellTimer = setInterval(wellTick, 30000);
}
function wellSound() { if (typeof WowAudio !== 'undefined') WowAudio.sfx('reward'); showWishwell(); }
function wellClaim() { const r = Wishwell.claimAll(S); if (!r.next && !r.cur) return; save(); wellSound(); }
function wellLeft() { wellClaim(); }
function wellGoal(at) { if (!Wishwell.claimGoal(S, at)) return; save(); wellSound(); }
function wellTask(id) { if (!Wishwell.claimTask(S, id)) return; save(); wellSound(); }
function wellTasksAll() { let n = 0; for (const t of Wishwell.tasks) n += Wishwell.claimTask(S, t.id); if (!n) return; save(); wellSound(); }
