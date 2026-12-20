// Skyward Sprint (2026-12-07, user: "systems opened bit by bit; at first there was a level push to about 300, even a
// competition who gets there first"). A new hero's race to Lv. 300 against 40 simulated racers (labelled AI).
// Rules `LevelRace` (pure); UI below LEVELRACE_UI. The race starts the first time a save below Lv. 300 is seen and lasts
// `days` 14 UTC days from that day; a save already at Lv. 300 never races (`done`). Level milestones are claimed by hand;
// the final ranking (finish time at Lv. 300 first, then level, then the time that level was reached) is paid once when
// the race ends: prisms at once, bag items by mail ("Race Marshal"). Optional save `S.lrace {start, top, at, fin, got[],
// paid, done, due?}` (`LevelRace.valid`). All numbers are placeholders.
'use strict';
const LevelRace = {
  days: 14,
  goal: 300,
  miles: [
    [30, { gold: 20000, items: { exp1: 3, chest1: 2 } }],
    [60, { prisms: 50, items: { chest2: 1, wish: 2 } }],
    [100, { prisms: 80, pearls: 3000, items: { chest2: 2, stonebag: 2 } }],
    [150, { prisms: 120, items: { chest3: 1, petegg: 1 } }],
    [200, { prisms: 150, items: { chest3: 2, wish: 3 } }],
    [250, { prisms: 200, items: { chest3: 2, petegg: 2 } }],
    [300, { prisms: 300, items: { chest3: 3, petegg: 2, wish: 5 } }]
  ],
  ranks: [
    { from: 1, to: 1, prisms: 1000, items: { chest3: 5, petegg: 3, wish: 10 } },
    { from: 2, to: 3, prisms: 600, items: { chest3: 3, petegg: 2, wish: 6 } },
    { from: 4, to: 10, prisms: 300, items: { chest3: 2, wish: 4 } },
    { from: 11, to: 20, prisms: 150, items: { chest2: 3, wish: 2 } },
    { from: 21, to: 41, prisms: 60, items: { chest2: 1, chest1: 2 } }
  ],
  names: ['Aster', 'Bryn', 'Calla', 'Dax', 'Eira', 'Fenn', 'Gilda', 'Hale', 'Ione', 'Jarek', 'Kira', 'Lorne', 'Mira', 'Niall', 'Odette',
    'Pax', 'Quinn', 'Rhea', 'Silas', 'Tamsin', 'Ulla', 'Vale', 'Wren', 'Xavi', 'Yara', 'Zane', 'Arwen', 'Bastian', 'Celyn', 'Dorian',
    'Esme', 'Flint', 'Greer', 'Hollis', 'Ingrid', 'Jude', 'Kael', 'Lark', 'Milo', 'Nessa'],
  dayMs: 864e5,
  day(now = Date.now()) { return Math.floor(now / this.dayMs); },
  level(s) { return globalThis.WonderProgress ? globalThis.WonderProgress.level(s.xp || 0) : 1; },
  mix(a, b) { let h = (Math.imul(a | 0, 2654435761) ^ Math.imul((b | 0) + 0x9e37, 1597334677)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; },
  ends(v) { return (v.start + this.days) * this.dayMs; },
  // read with the clock: starts the race once, follows her level, settles the ranking once when it ends
  state(s, now = Date.now()) {
    let v = s.lrace;
    if (!v) {
      const L = this.level(s);
      v = s.lrace = L >= this.goal ? { start: this.day(now), top: L, at: now, fin: 0, got: [], paid: true, done: true }
        : { start: this.day(now), top: L, at: now, fin: 0, got: [], paid: false, done: false };
    }
    if (v.done) return v;
    const end = this.ends(v), live = now < end, L = Math.min(this.goal, this.level(s));
    if (live && L > v.top) { v.top = L; v.at = now; if (L >= this.goal && !v.fin) v.fin = now; }
    if (!live && !v.paid) {
      v.paid = true;
      const rank = this.rankOf(v, end), tier = this.tier(rank);
      v.due = { rank, top: v.top, prisms: tier ? tier.prisms : 0, items: tier ? { ...tier.items } : {} };
    }
    return v;
  },
  active(s, now = Date.now()) { const v = this.state(s, now); return !v.done && now < this.ends(v); },
  // the 40 racers: each has a top speed; levels climb fast at first, slower later (like hers)
  field(v, now = Date.now()) {
    const t0 = v.start * this.dayMs, T = this.days * this.dayMs, f = Math.min(1, Math.max(0, (now - t0) / T));
    return this.names.map((name, i) => {
      const r = this.mix(v.start + 31, i), cap = Math.round(140 + r * r * 260), g = x => 1 - Math.pow(1 - x, 1.7);
      const lv = Math.max(1, Math.min(this.goal, Math.floor(1 + (cap - 1) * g(f))));
      let fin = 0;
      if (cap > this.goal) { let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (1 + (cap - 1) * g(m) >= this.goal) hi = m; else lo = m; } if (hi <= f) fin = t0 + Math.round(hi * T); }
      const at = fin || t0 + Math.round(f * T * (.6 + .4 * this.mix(v.start + 7, i)));
      return { name, ai: true, lv, fin, at };
    });
  },
  better(a, b) { if (a.fin || b.fin) return a.fin && (!b.fin || a.fin < b.fin); return a.lv > b.lv || (a.lv === b.lv && a.at < b.at); },
  me(v) { return { name: 'me', lv: v.top, fin: v.fin, at: v.at }; },
  rankOf(v, now = Date.now()) { const m = this.me(v); return 1 + this.field(v, now).filter(x => this.better(x, m)).length; },
  board(v, now = Date.now()) {
    const m = { ...this.me(v), you: true }, list = [...this.field(v, now), m];
    return list.sort((a, b) => this.better(a, b) ? -1 : this.better(b, a) ? 1 : 0);
  },
  tier(rank) { return this.ranks.find(t => rank >= t.from && rank <= t.to) || null; },
  ready(v) { return this.miles.map((m, k) => k).filter(k => !v.got.includes(k) && v.top >= this.miles[k][0]); },
  claim(s, k, now = Date.now()) {
    const v = this.state(s, now), m = this.miles[k];
    if (!m || v.done || v.got.includes(k) || v.top < m[0]) return null;   // a hero past Lv. 300 at the start never raced
    v.got.push(k); this.pay(s, m[1]); return m[1];
  },
  pay(s, g) {
    if (g.gold) s.gold = (s.gold || 0) + g.gold;
    if (g.prisms) s.scales = (s.scales || 0) + g.prisms;
    if (g.pearls) s.pearls = (s.pearls || 0) + g.pearls;
    for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n);
  },
  takeDue(s, now = Date.now()) { const v = this.state(s, now), d = v.due; if (!d) return null; delete v.due; if (d.prisms) s.scales = (s.scales || 0) + d.prisms; return d; },
  due(s, now = Date.now()) { try { const v = this.state(s, now); return !v.done && (this.ready(v).length > 0 || !!v.due); } catch { return false; } },
  valid(v) {
    if (v === undefined) return true;
    const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max, num = x => Number.isFinite(x) && x >= 0 && x <= 1e15;
    if (!v || typeof v !== 'object' || Array.isArray(v) || !int(v.start, 1e7) || !int(v.top, 1500) || !num(v.at) || !num(v.fin)
      || typeof v.paid !== 'boolean' || typeof v.done !== 'boolean') return false;
    if (!Array.isArray(v.got) || v.got.length > this.miles.length || new Set(v.got).size !== v.got.length || !v.got.every(k => int(k, this.miles.length - 1) && v.top >= this.miles[k][0])) return false;
    if (v.due !== undefined && !(v.due && typeof v.due === 'object' && int(v.due.rank, 1e3) && int(v.due.top, 1500) && int(v.due.prisms, 1e6)
      && v.due.items && typeof v.due.items === 'object' && Object.values(v.due.items).every(n => int(n, 999)))) return false;
    return true;
  }
};
if (typeof globalThis !== 'undefined') globalThis.LevelRace = LevelRace;

// ---------------------------------------------------------------------------------------------------- LEVELRACE_UI
// Screen `levelRace` (light, full screen): the painted sky course behind, her card (face, Lv. n / 300, bar, rank, the
// racer just ahead), seven milestone rows (Claim / Claimed / locked), bottom bar Ranking / Rank rewards / Gain EXP / ?.
function lrClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function lrPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'lr-pop'); }
function lrPrism() { return typeof prismIcon === 'function' ? prismIcon() : uiIcon('prism'); }
function lrGains(g) {
  if (typeof bagArtVars === 'function') bagArtVars();
  const pe = typeof pearlIcon === 'function' ? pearlIcon() : '';
  return (g.gold ? bagGain({ kind: 'gold', n: g.gold }) : '')
    + (g.prisms ? `<span class="bag-gain" style="--rarity:#a35ee8">${lrPrism()}<b>+${fmt(g.prisms)}</b><small>Prisms</small></span>` : '')
    + (g.pearls ? `<span class="bag-gain" style="--rarity:#5aa8e8">${pe}<b>+${fmt(g.pearls)}</b><small>Moon Pearls</small></span>` : '')
    + Object.entries(g.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('');
}
function levelRaceState() {
  const d = LevelRace.takeDue(S), v = S.lrace;
  if (d) {
    if (WonderGear.mailGift && Object.keys(d.items).length) WonderGear.mailGift(S, { title: 'Skyward Sprint: No.' + d.rank, from: 'Race Marshal', text: 'The Skyward Sprint is over. You reached Lv. ' + d.top + ' and finished No.' + d.rank + ' of the racers.' + (d.prisms ? ' ' + d.prisms + ' prisms were added to your purse.' : ''), items: d.items });
    else for (const [k, n] of Object.entries(d.items)) WonderGear.bagAdd(S, k, n);
    if (WonderGear.socialNote) WonderGear.socialNote(S, 'Skyward Sprint ended: No.' + d.rank + ', rewards sent by mail.');
    if (typeof toast === 'function') toast('Skyward Sprint: No.' + d.rank + ' · rewards sent by mail');
    save();
  }
  return v;
}
function lrFace() { const u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; return u || artPath('reina-avatar'); }
function showLevelRace() {
  const now = Date.now(); LevelRace.state(S, now); const v = levelRaceState(), G = LevelRace.goal, end = LevelRace.ends(v), live = !v.done && now < end;
  const rank = LevelRace.rankOf(v, Math.min(now, end)), list = LevelRace.board(v, Math.min(now, end)), i = list.findIndex(x => x.you), ahead = i > 0 ? list[i - 1] : null;
  const pct = Math.min(100, v.top / G * 100), lvNow = LevelRace.level(S);
  const rows = LevelRace.miles.map(([lv, g], k) => {
    const got = v.got.includes(k), ok = !v.done && v.top >= lv;
    const btn = got ? `<span class="lr-done">Claimed ✓</span>` : ok ? `<button class="lr-claim" onclick="lrClaim(${k})">${denPlain}Claim</button>` : `<span class="lr-need">${v.done ? '—' : 'Lv. ' + lv}</span>`;
    return `<div class="lr-row${ok && !got ? ' ready' : ''}${got ? ' got' : ''}"><span class="lr-flag"><b>${lv}</b><small>Lv.</small></span><div class="lr-gains">${lrGains(g)}</div>${btn}</div>`;
  }).join('');
  const status = v.done ? 'Your hero was already past Lv. ' + G + ' when the race began.' : !live ? 'The race is over: No.' + rank + '.'
    : v.fin ? 'Finished! Your place holds unless faster racers come in.' : ahead ? `Ahead of you: <b>${esc(ahead.name)}</b> <i class="lr-ai">AI</i> · Lv. ${ahead.lv}` : 'You are leading the race!';
  $('#main').innerHTML = `<section class="lr-room">
    <img class="lr-bg" src="${artPath('race-bg')}" alt="">
    <div class="lr-top"><button class="lr-back" data-back aria-label="Back" onclick="go('home')">‹</button>
      <div class="lr-title"><b>Skyward Sprint</b><small>Race to Lv. ${G}</small></div>
      <span class="lr-time">${live ? '⏳ <b>' + lrClock(end - now) + '</b>' : '<b>Ended</b>'}</span></div>
    <div class="lr-me"><img class="lr-face" src="${lrFace()}" alt="">
      <div class="lr-mid"><div class="lr-line"><b>${esc(S.name)}</b><span>Lv. ${Math.min(lvNow, 1500)}</span></div>
        <div class="lr-bar"><i style="width:${pct}%"></i>${[100, 200].map(x => `<em style="left:${x / G * 100}%"></em>`).join('')}</div>
        <small>${status}</small></div>
      <div class="lr-rank"><small>Rank</small><b>${rank}</b></div></div>
    <div class="lr-list">${rows}</div>
    <div class="lr-bottom"><button onclick="lrRanking()">${denPlain}Ranking</button><button onclick="lrRewards()">${denPlain}Rank rewards</button>
      <button class="gold" onclick="go('expLobby')">${denPlain}Gain EXP</button><button class="lr-q" onclick="lrRules()" aria-label="Rules">${denPlain}?</button></div>
  </section>`;
  if (!lrFace().includes('reina-avatar')) return;
  setTimeout(() => { const img = document.querySelector('.lr-face'), u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; if (img && u && screen === 'levelRace') img.src = u; }, 900);
}
function lrClaim(k) {
  const g = LevelRace.claim(S, k); if (!g) return;
  save(); showLevelRace();
  resultShow({ title: 'Milestone!', kicker: 'Skyward Sprint · Lv. ' + LevelRace.miles[k][0], win: true, stars: 3, body: `<div class="bag-gains">${lrGains(g)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function lrRanking() {
  const v = S.lrace, now = Math.min(Date.now(), LevelRace.ends(v)), list = LevelRace.board(v, now);
  const row = (x, n) => `<div class="lr-rk${x.you ? ' you' : ''}"><span class="n">${n}</span><b>${x.you ? esc(S.name) : esc(x.name)}${x.ai ? ' <i class="lr-ai">AI</i>' : ''}</b><span>${x.fin ? 'Finished' : 'Lv. ' + x.lv}</span></div>`;
  const me = list.findIndex(x => x.you);
  lrPop(`<h2>Racers</h2><p class="lr-sub">Finishers by time, then by level. Racers marked AI are simulated.</p><div class="lr-rks">${list.map((x, k) => x.you ? '' : row(x, k + 1)).join('')}</div><div class="lr-pin">${row(list[me], me + 1)}</div>`);
  setTimeout(() => { const r = document.querySelectorAll('.lr-rks .lr-rk')[Math.max(0, me - 3)]; r?.scrollIntoView?.({ block: 'start' }); }, 60);
}
function lrRewards() {
  lrPop(`<h2>Rank rewards</h2><p class="lr-sub">Paid once when the race ends: prisms at once, items by mail.</p>${LevelRace.ranks.map(t => `<div class="lr-tier"><b>${t.from === t.to ? 'No.' + t.from : 'No.' + t.from + '-' + t.to}</b><div class="lr-gains">${lrGains({ prisms: t.prisms, items: t.items })}</div></div>`).join('')}`);
}
function lrRules() {
  lrPop(`<h2>Skyward Sprint</h2><ul class="lr-rules"><li>A new hero races to Lv. ${LevelRace.goal} for ${LevelRace.days} days.</li><li>Each milestone level pays a reward: claim it here.</li><li>Whoever reaches Lv. ${LevelRace.goal} first leads; the others rank by level.</li><li>The other racers are simulated adventurers (AI).</li><li>Rank rewards come when the race ends.</li></ul>`);
}
