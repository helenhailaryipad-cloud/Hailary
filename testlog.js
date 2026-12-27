'use strict';
// Test journal (2026-12-19, plan for the owner's closed 30-day test: "one hero grows free, the other pays from a limited test
// budget; every day record power growth, resources, spending, battles, ranking places; compare the free and the paid hero at
// day 7, 14 and 30"). Rules first (TestLog), UI below TESTLOG_UI.
// - S.test {m: 'free'|'paid', b: budget in EUR, at: start ms}: the hero's test mark. A free hero gets no test purchases, a
//   paid one only while its budget lasts (wowTestPay in app.js reads `canPay`). No mark = test purchases as before.
// - S.tlog {d, p0, l[3], a[6], k{}, r[], p[]}: d = UTC day being counted, p0 = power at its start, l = last seen gold /
//   Moon Pearls / prisms, a = earned / spent of each that day (summed from balance changes at every save), k = activity
//   counts of the day (trailTick keys), r = closed days {d, lv, pw, p0, a, k, c (cents paid that day), rt [rite period,
//   pulls, new prizes], ar (Sky Arena place), hw (Hall of Wonders place among the server's bots)}, p = purchases [time, cents, label] (every real-money grant, Patron.addEur).
const TestLog = {
  budgets: [20, 50, 100, 200, 500],
  keys: ['dungeon', 'expdun', 'matdun', 'realm', 'arena', 'contest', 'carnage', 'cloudhunt', 'summon', 'pull', 'wheel', 'fish', 'harvest', 'arcade', 'allyhelp', 'guildhit', 'tomb'],
  keyName: { dungeon: 'Guardians', expdun: 'EXP Forest', matdun: 'Material', realm: 'Realms', arena: 'Arena', contest: 'Sky Contest', carnage: 'Carnage', cloudhunt: 'Cloud Hunt', summon: 'Summons', pull: 'Pulls', wheel: 'Roulette', fish: 'Fishing', harvest: 'Harvests', arcade: 'Mini games', allyhelp: 'Ally help', guildhit: 'Guild Beast', tomb: 'Tomb chests' },
  rowMax: 200, buyMax: 400,
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  power(s) { try { return Math.round(WonderGear.stats(s).power || 0); } catch { return 0; } },
  level(s) { try { return WonderProgress.level(s.xp || 0); } catch { return 1; } },
  bal(s) { return [s.gold || 0, s.pearls || 0, s.scales || 0]; },
  log(s, now = Date.now()) {
    let t = s.tlog;
    if (!t || typeof t !== 'object') t = s.tlog = { d: this.day(now), p0: this.power(s), l: this.bal(s), a: [0, 0, 0, 0, 0, 0], k: {}, r: [], p: [] };
    if (t.d !== this.day(now)) this.close(s, now);
    return t;
  },
  // A new UTC day: the day counted so far becomes a row (its end = what the save holds now: nothing happened since).
  close(s, now = Date.now()) {
    const t = s.tlog, pw = this.power(s), ev = s.rites?.ev, d0 = t.d * 864e5, d1 = d0 + 864e5;
    let ar = 0, hw = 0; try { if (s.arena && typeof Ladder !== 'undefined') ar = Ladder.rankOf(s.arena.pts); } catch { } try { if (typeof Bots !== 'undefined') hw = this.hall(s, pw, now - 1); } catch { }
    const c = (t.p || []).filter(b => b[0] >= d0 && b[0] < d1).reduce((n, b) => n + b[1], 0);
    t.r.push({ d: t.d, lv: this.level(s), pw, p0: t.p0 || 0, a: t.a, k: t.k, c, ...(ev ? { rt: [ev.period, ev.pulls || 0, ev.nw || 0] } : {}), ...(ar ? { ar } : {}), ...(hw ? { hw } : {}) });
    if (t.r.length > this.rowMax) t.r.splice(0, t.r.length - this.rowMax);
    t.d = this.day(now); t.p0 = pw; t.a = [0, 0, 0, 0, 0, 0]; t.k = {}; t.l = this.bal(s);
  },
  onSave(s, now = Date.now()) {
    if (!s) return; const t = this.log(s, now), cur = this.bal(s);
    if (!Array.isArray(t.l) || t.l.length !== 3) t.l = cur;
    for (let i = 0; i < 3; i++) { const d = cur[i] - t.l[i]; if (d > 0) t.a[2 * i] += d; else if (d < 0) t.a[2 * i + 1] -= d; if (i === 2 && d) this.prism(t, d); }
    t.l = cur; this.paid = false;
  },
  // Prisms by place (2026-12-27, user: "the free hero's test will show how much he needs prisms and where he uses them"):
  // t.ps {screen: [earned, spent]} since the test began; a real-money grant counts as 'bought'.
  prism(t, d) {
    let k = 'home'; try { k = String(screen || 'home'); } catch { } if (!/^[A-Za-z]{1,30}$/.test(k)) k = 'home'; if (d > 0 && this.paid) k = 'bought';
    const ps = t.ps || (t.ps = {}); if (!ps[k] && Object.keys(ps).length >= 120) k = 'home';
    const o = ps[k] || (ps[k] = [0, 0]); o[d > 0 ? 0 : 1] += Math.abs(d);
  },
  prisms(s) {
    const e = Object.entries(s.tlog?.ps || {}), pick = i => e.filter(([, v]) => v[i] > 0).map(([k, v]) => [this.place(k), v[i]]).sort((a, b) => b[1] - a[1]);
    const free = e.filter(([k]) => k !== 'bought').reduce((n, [, v]) => n + v[0], 0);
    return { got: pick(0), used: pick(1), free, bought: s.tlog?.ps?.bought?.[0] || 0, spent: e.reduce((n, [, v]) => n + v[1], 0) };
  },
  places: { bought: 'Bought', home: 'Main screen', mustdo: 'Daily Must-Do', cityTrail: 'Wayfarer Quests', quests: 'Quest Journal', citySocial: 'Mail', bossWheel: 'Boss Roulette', blessings: 'Daily Blessings', cityGuild: 'Guild', cityExplore: 'Challenge', cityGameplay: 'Gameplay', garden: 'Sky Garden', yard: 'Home', quiz: 'Sky Quiz', museum: 'Museum', allyHelp: 'Ally Help', season: 'Holiday', rites: 'Star Rites', citySummon: 'Summon', shop: 'General Store', eliteSale: 'Elite Sale', topup: 'Prism Bazaar', dungeon: 'Guardians', expDungeon: 'EXP Forest', patron: 'SVIP', wishwell: 'Wishwell', realms: 'Realms', titans: 'Titans', huntHall: 'Gear Hunt', levelRace: 'Skyward Sprint', album: 'Wonder Album', fashion: 'Fashion', cityPet: 'Pets', cityCompanion: 'Companion' },
  place(k) { return this.places[k] || k.replace(/^city(?=[A-Z])/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, c => c.toUpperCase()); },
  tick(s, key, n = 1) { if (!s || !this.keys.includes(key) || !(n > 0)) return; const t = this.log(s); t.k[key] = Math.min(1e9, (t.k[key] || 0) + n); },
  buy(s, eur, label, now = Date.now()) {
    if (!s || !(eur > 0)) return; const t = this.log(s, now); this.paid = true;
    t.p.push([now, Math.round(eur * 100), String(label || 'Purchase').slice(0, 40)]);
    if (t.p.length > this.buyMax) t.p.splice(0, t.p.length - this.buyMax);
  },
  // Test mark and budget.
  set(s, m, b, now = Date.now()) { const old = s.test; if (!old && s.tlog) delete s.tlog.ps; s.test = { m, b: m === 'paid' ? b : 0, at: old?.at || now }; },
  startDay(s) { if (s.test?.at) return this.day(s.test.at); const r = s.tlog?.r?.[0]; return r ? r.d : (s.tlog?.d ?? this.day()); },
  testDay(s, now = Date.now()) { return this.day(now) - this.startDay(s) + 1; },
  spent(s) { const at = s.test?.at || 0; return (s.tlog?.p || []).filter(b => b[0] >= at).reduce((n, b) => n + b[1], 0) / 100; },
  spentAll(s) { return (s.tlog?.p || []).reduce((n, b) => n + b[1], 0) / 100; },
  left(s) { return s.test?.m === 'paid' ? Math.max(0, s.test.b - this.spent(s)) : 0; },
  canPay(s) { if (!s?.test) return true; return s.test.m === 'paid' && this.left(s) > 0; },
  // Power at the end of test day n (n = 1 the start day); today = the power now.
  powerAt(s, n, now = Date.now()) {
    const d = this.startDay(s) + n - 1; if (d === this.day(now)) return this.power(s); if (d > this.day(now)) return null;
    const r = (s.tlog?.r || []).find(x => x.d === d); return r ? r.pw : null;
  },
  // Star Rites by rite: the highest pulls / new prizes seen for each rite period.
  rites(s) {
    const m = new Map(), add = (p, pulls, nw) => { const o = m.get(p) || [0, 0]; m.set(p, [Math.max(o[0], pulls), Math.max(o[1], nw)]); };
    for (const r of s.tlog?.r || []) if (r.rt) add(r.rt[0], r.rt[1], r.rt[2]);
    const ev = s.rites?.ev; if (ev && ev.pulls > 0) add(ev.period, ev.pulls, ev.nw || 0);
    return [...m.entries()].filter(([, v]) => v[0] > 0).sort((a, b) => b[0] - a[0]).map(([p, [pulls, nw]]) => ({ p, pulls, nw, name: (typeof Rites !== 'undefined' && Rites.rite(p)?.name) || 'Rite ' + p }));
  },
  // Hall of Wonders place: the server's bots and her other test heroes on the same server.
  hall(s, pw, now = Date.now()) { let n = typeof Bots !== 'undefined' ? Bots.rank(s, pw, now) : 1; try { if (s === S && typeof Online !== 'undefined' && Online.on) n += onlineMates().filter(m => m.power > pw).length; else if (s === S && s.test && typeof tjMates === 'function') n += tjMates().filter(m => m.power > pw).length; } catch { } return n; },
  valid(test, log) {
    const okT = test === undefined || (!!test && typeof test === 'object' && (test.m === 'free' || test.m === 'paid') && Number.isFinite(test.b) && test.b >= 0 && test.b <= 1e6 && Number.isFinite(test.at) && test.at > 0);
    const okL = log === undefined || (!!log && typeof log === 'object' && Number.isInteger(log.d) && Array.isArray(log.r) && log.r.length <= this.rowMax && Array.isArray(log.p) && log.p.length <= this.buyMax && Array.isArray(log.a) && log.a.length === 6 && !!log.k && typeof log.k === 'object' && (log.ps === undefined || (!!log.ps && typeof log.ps === 'object' && Object.keys(log.ps).length <= 121 && Object.values(log.ps).every(v => Array.isArray(v) && v.length === 2 && v.every(n => Number.isFinite(n) && n >= 0)))));
    return okT && okL;
  }
};
if (typeof globalThis !== 'undefined') globalThis.TestLog = TestLog;

// TESTLOG_UI
let tjFrom = 'character';
function testJournalOpen(from) { tjFrom = from || 'character'; const m = document.querySelector('#modal'); if (m?.open) m.close(); go('testJournal'); }
function tjPct(a, b) { return b > 0 ? ((a - b) / b * 100) : 0; }
function tjBig(n) { return n == null ? '–' : WonderProgress.fmtBig(n); }
function tjEur(n) { return '€' + (Math.round(n * 100) / 100).toFixed(2); }
function tjDate(d) { const x = new Date(d * 864e5); return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }); }
function tjInOut(a, i, name) { return `<span class="tj-io"><b>${name}</b><i class="in">+${WonderProgress.fmtBig(a[2 * i])}</i><i class="out">−${WonderProgress.fmtBig(a[2 * i + 1])}</i></span>`; }
function tjActs(k) { const e = TestLog.keys.filter(x => k?.[x]); return e.length ? e.map(x => `<span class="tj-chip">${TestLog.keyName[x]} <b>${fmt(k[x])}</b></span>`).join('') : '<span class="tj-none">Nothing done yet</span>'; }
function tjMode(s) {
  const t = s.test; if (!t) return '<span class="tj-mode none">Not marked</span>';
  return t.m === 'free' ? '<span class="tj-mode free">Free hero</span>' : `<span class="tj-mode paid">Paid hero · ${tjEur(t.b)}</span>`;
}
function tjModePop() { if (globalThis.WOW_SERVER) { toast('On the test server the account decides: free, or test purchases.'); return; }
  const t = S.test;
  popup(`<div class="tj-pop"><h2>Test mark</h2><p>A free hero never gets test purchases. A paid hero buys for free (nothing is charged) until its test budget is used up. The level tool is off for marked heroes.</p>
    <button class="tj-pick${t?.m === 'free' ? ' on' : ''}" onclick="tjSet('free',0)">${denPlain}Free hero</button>
    <p class="tj-sub">Paid hero · test budget</p><div class="tj-budgets">${TestLog.budgets.map(b => `<button class="tj-pick${t?.m === 'paid' && t.b === b ? ' on' : ''}" onclick="tjSet('paid',${b})">${denPlain}€${b}</button>`).join('')}</div></div>`);
}
// One shared test server (2026-12-19, user agreed): the first time a hero is marked it joins the server of a hero marked before
// (same `srv` = same server day and the same 40 bots); both stand in one Hall of Wonders, still without any transfers.
function tjJoin() { const o = tjHeroes().find(x => !x.me && x.s.test && Number.isFinite(x.s.srv)); if (o && o.s.srv < (S.srv || Infinity)) S.srv = o.s.srv; }
// The other heroes of this device on the same server (Hall of Wonders shows them as players).
function tjMates() {
  let r = null; try { r = heroRoster(); } catch { return []; } const out = [];
  r.slots.forEach((x, i) => { if (!x || i === r.active) return; let h = null; try { h = JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null'); } catch { } if (!h || !h.test || h.srv !== S.srv) return; out.push({ id: 'hero' + i, name: h.name || x.name, level: TestLog.level(h), power: TestLog.power(h), face: x.face || '' }); });
  return out;
}
function tjSet(m, b, ok) {
  if (!S.test && !ok) return sureAsk('Mark this hero for the test?', [['know', `Your heroes cannot exchange things or be friends until ${sureDay(Date.now() + Pact.testDays * 864e5)}.`], ['know', 'The mark stays. You can only change free / paid.']], 'Mark it', () => tjSet(m, b, true), { back: tjModePop });
  if (!S.test) tjJoin(); TestLog.set(S, m, b); save(); document.querySelector('#modal')?.close?.(); showTestJournal(); }
function tjHeroes() {
  // Every hero on this device: the active one is S, the others are parked saves.
  let r = null; try { r = typeof heroRoster === 'function' ? heroRoster() : null; } catch { }
  if (!r) return [{ s: S, me: true }];
  return r.slots.map((x, i) => { if (!x) return null; if (i === r.active) return { s: S, me: true }; let s = null; try { s = JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null'); } catch { } return s ? { s, me: false } : null; }).filter(Boolean);
}
// Where the hero's prisms come from and what they go into.
function tjPrisms(s) {
  const p = TestLog.prisms(s), list = (a, sign) => a.length ? a.slice(0, 12).map(([n, v]) => `<div class="tj-buy tj-pr"><b>${esc(n)}</b><em>${sign}${fmt(v)}</em></div>`).join('') : '<p class="tj-none">Nothing yet.</p>';
  return `<div class="tj-card"><h3>Prisms</h3><p class="tj-note">Free ${fmt(p.free)} · Bought ${fmt(p.bought)} · Spent ${fmt(p.spent)} · Left ${fmt(s.scales || 0)}</p><div class="tj-prs"><div><h4>Came from</h4>${list(p.got, '+')}</div><div><h4>Went into</h4>${list(p.used, '−')}</div></div></div>`;
}
function showTestJournal() {
  const s = S, t = TestLog.log(s), pw = TestLog.power(s), lv = TestLog.level(s), day = TestLog.testDay(s), gain = pw - (t.p0 || 0);
  const budget = globalThis.WOW_SERVER && s.test ? `<p class="tj-note">${s.test.m === 'paid' ? `Test purchases on (nothing is charged) · ${tjEur(TestLog.spent(s))} logged` : 'No purchases for this hero. Everything comes from playing.'} · mode set by the server</p>` : s.test?.m === 'paid' ? `<div class="tj-bud"><div class="tj-bar"><i style="width:${Math.min(100, TestLog.spent(s) / Math.max(1, s.test.b) * 100)}%"></i></div><span>${tjEur(TestLog.spent(s))} of ${tjEur(s.test.b)} spent · ${tjEur(TestLog.left(s))} left</span></div>` : s.test?.m === 'free' ? '<p class="tj-note">No purchases for this hero. Everything comes from playing.</p>' : '<p class="tj-note">Mark this hero for the 30-day test: free, or paid with a test budget.</p>';
  const rows = (t.r || []).slice().reverse().slice(0, 60).map(r => { const n = r.d - TestLog.startDay(s) + 1, g = tjPct(r.pw, r.p0); return `<tr${[7, 14, 30].includes(n) ? ' class="mark"' : ''}><td>${n > 0 ? n : '·'}<small>${tjDate(r.d)}</small></td><td>${r.lv}</td><td>${tjBig(r.pw)}</td><td class="${g > 0 ? 'up' : 'flat'}">${g > 0 ? '+' : ''}${g.toFixed(1)}%</td><td>${r.c ? tjEur(r.c / 100) : '–'}</td><td>${r.k?.pull || 0}${r.rt ? `<small>${r.rt[2]} new</small>` : ''}</td><td>${r.hw ? '#' + r.hw : '–'}</td><td>${r.ar ? '#' + fmt(r.ar) : '–'}</td></tr>`; }).join('');
  const rites = TestLog.rites(s).map(x => `<div class="tj-rite${x.pulls >= 100 && !x.nw ? ' dry' : ''}"><b>${x.name}</b><span>${fmt(x.pulls)} pulls</span><em>${x.nw ? x.nw + ' new prize' + (x.nw > 1 ? 's' : '') : 'nothing new'}</em></div>`).join('') || '<p class="tj-none">No pulls yet.</p>';
  const buys = (t.p || []).slice().reverse().slice(0, 40).map(b => `<div class="tj-buy"><span>${new Date(b[0]).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span><b>${esc(b[2])}</b><em>${tjEur(b[1] / 100)}</em></div>`).join('') || '<p class="tj-none">No purchases yet.</p>';
  const cmp = tjHeroes().map(({ s: h, me }) => {
    const pAt = n => TestLog.powerAt(h, n), d = TestLog.testDay(h), rr = TestLog.rites(h), pulls = rr.reduce((n, x) => n + x.pulls, 0), nw = rr.reduce((n, x) => n + x.nw, 0);
    return `<div class="tj-hero${me ? ' me' : ''}"><div class="tj-hh"><b>${esc(typeof heroNice === 'function' ? heroNice(h.name || 'Hero') : (h.name || 'Hero'))}</b>${tjMode(h)}<span>Day ${d}</span></div><div class="tj-hg"><span><i>Now</i>${tjBig(TestLog.power(h))}</span><span><i>Day 7</i>${tjBig(pAt(7))}</span><span><i>Day 14</i>${tjBig(pAt(14))}</span><span><i>Day 30</i>${tjBig(pAt(30))}</span></div><div class="tj-hf"><span>Lv. ${TestLog.level(h)}</span><span>Spent ${tjEur(TestLog.spentAll(h))}</span><span>${fmt(pulls)} pulls · ${nw} new</span></div></div>`;
  }).join('');
  $('#main').innerHTML = `<section class="tj-room">
    <div class="tj-top"><button class="tj-back" data-back aria-label="Back" onclick="go(tjFrom)">‹</button><h2>Test journal</h2><button class="tj-markb" onclick="tjModePop()">${denPlain}${s.test ? 'Change mark' : 'Mark hero'}</button></div>
    <div class="tj-list">
      <div class="tj-card"><div class="tj-hh"><b>${esc(heroNm())}</b>${tjMode(s)}<span>Test day ${day}${day <= 30 ? ' of 30' : ''}</span></div>${budget}</div>
      <div class="tj-card"><h3>Today</h3><div class="tj-today"><span><i>Level</i>${lv}</span><span><i>Power</i>${tjBig(pw)}</span><span><i>Hall of Wonders</i>#${TestLog.hall(s, pw)} of ${(typeof Bots !== 'undefined' ? Bots.rows(s).length : 0) + 1 + (s.test && typeof tjMates === 'function' ? tjMates().length : 0)}</span><span><i>Today</i><b class="${gain > 0 ? 'up' : 'flat'}">${gain > 0 ? '+' + tjBig(gain) : '0'} (${tjPct(pw, t.p0).toFixed(1)}%)</b></span></div>
        <div class="tj-ios">${tjInOut(t.a, 0, 'Gold')}${tjInOut(t.a, 1, 'Moon Pearls')}${tjInOut(t.a, 2, 'Prisms')}</div><div class="tj-acts">${tjActs(t.k)}</div></div>
      ${tjPrisms(s)}
      <div class="tj-card"><h3>Heroes side by side</h3>${cmp}</div>
      <div class="tj-card"><h3>Day by day</h3>${rows ? `<table class="tj-tab"><thead><tr><th>Day</th><th>Lv</th><th>Power</th><th>Growth</th><th>Paid</th><th>Pulls</th><th>Hall</th><th>Arena</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="tj-none">The first day closes at 00:00 UTC.</p>'}</div>
      <div class="tj-card"><h3>Star Rites</h3>${rites}</div>
      <div class="tj-card"><h3>Purchases</h3>${buys}</div>
      ${globalThis.WOW_SERVER ? "" : `<div class="tj-card"><h3>Balance knobs <small>this device only</small></h3>${tjKnobs()}</div>`}
    </div></section>`;
}
// Balance knobs (2026-12-20): Star Rites wing numbers to try on a test device, kept in localStorage `wow-tune` (read by Rites.tune at load).
function tjTune() { if (globalThis.WOW_SERVER) return {}; try { return JSON.parse(localStorage.getItem('wow-tune') || '{}') || {}; } catch (e) { return {}; } }
function tjKnobs() {
  if (typeof Rites === 'undefined') return '';
  const row = (name, key, opts, f) => `<div class="tj-knob"><span>${name}</span><div>${opts.map(o => `<button class="${Rites[key] === o ? 'on' : ''}" onclick="tjSetKnob('${key}',${o})">${denPlain}${f(o)}</button>`).join('')}</div></div>`;
  return row('Wings that are not your strongest pair count', 'collShare', [.1, .25, .5, 1], o => Math.round(o * 100) + '%') + row('Celestial Gift every', 'catchDays', [180, 90, 30, 7], o => o + ' days')
    + (typeof SkyRally !== 'undefined' ? `<div class="tj-knob"><span>Sky Rally: AI fighters who come</span><div>${[-1, 0, 1, 2, 5].map(o => `<button class="${(SkyRally.cap ?? -1) === o ? 'on' : ''}" onclick="tjSetKnob('rally',${o})">${denPlain}${o < 0 ? 'All' : o}</button>`).join('')}</div></div>` : '')
    + `<p class="tj-none">Celestial Essence: MR wings ${Rites.essRate.set}, grand ${Rites.essRate.grand}, ultra ${Rites.essRate.ultra} a repeat. Saves keep copies, so changing a knob never loses progress.</p>`;
}
function tjSetKnob(key, n) { const t = tjTune(); t[key] = n; try { localStorage.setItem('wow-tune', JSON.stringify(t)); } catch (e) { } if (key === 'rally') { if (n < 0) delete t.rally; try { localStorage.setItem('wow-tune', JSON.stringify(t)); } catch (e) { } if (typeof ryTune === 'function') ryTune(); } Rites.tune(t); showTestJournal(); }
