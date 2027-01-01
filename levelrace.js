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
    [60, { items: { chest2: 1, wish: 2, ascendShard: 1 } }],
    [100, { pearls: 3000, items: { ascendShard: 2, chest2: 2, stonebag: 2 } }],
    [150, { items: { ascendShard: 3, chest3: 1, petegg: 1 } }],
    [200, { items: { ascendShard: 4, chest3: 2, wish: 3 } }],
    [250, { items: { ascendShard: 5, chest3: 2, petegg: 2 } }],
    [300, { items: { ascendShard: 8, chest3: 3, petegg: 2, wish: 5 } }]
  ],
  ranks: [
    { from: 1, to: 1, items: { ascendShard: 20, chest3: 5, petegg: 3, wish: 10 } },
    { from: 2, to: 3, items: { ascendShard: 12, chest3: 3, petegg: 2, wish: 6 } },
    { from: 4, to: 10, items: { ascendShard: 6, chest3: 2, wish: 4 } },
    { from: 11, to: 20, items: { ascendShard: 3, chest2: 3, wish: 2 } },
    { from: 21, to: 41, items: { ascendShard: 1, chest2: 1, chest1: 2 } }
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
      v.due = { rank, top: v.top, prisms: 0, items: tier ? { ...tier.items } : {} };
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
// Screen `levelRace` (2027-01-01): the painted way IS the page: seven islands with their levels, the racers' faces and hers where they
// stand now; below it only the chosen level: what it gives and one button. Prizes = a page of rows, Ranking a window.
let lrPick = -1, lrPage = 'way';
const LR_AT = [[1, 50, 78], [30, 32, 64.5], [60, 68, 57.5], [100, 28, 46.5], [150, 65, 39], [200, 45, 28.5], [250, 68, 21.5], [300, 63, 12.5]];
function lrAt(lv) { let i = 1; while (i < LR_AT.length - 1 && lv > LR_AT[i][0]) i++; const [a, x, y] = LR_AT[i - 1], [b, u, w] = LR_AT[i], k = Math.max(0, Math.min(1, (lv - a) / (b - a))); return [x + (u - x) * k, y + (w - y) * k]; }
function lrClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function lrTiles(g) { return (g.gold ? kitSq(uiIcon('gold'), g.gold, '#f0b43a', 'Gold') : '') + (g.pearls ? kitSq(uiIcon('pearl'), g.pearls, '#7fb4ea', 'Moon Pearls') : '') + kitItems(g.items); }
function levelRaceState() {
  const d = LevelRace.takeDue(S), v = S.lrace;
  if (d) {
    if (WonderGear.mailGift && Object.keys(d.items).length) WonderGear.mailGift(S, { title: 'Skyward Sprint: No.' + d.rank, from: 'Race Marshal', text: 'The Skyward Sprint is over. You reached Lv. ' + d.top + ' and finished No.' + d.rank + ' of the racers.' + (d.prisms ? ' ' + d.prisms + ' prisms were added to your purse.' : ''), items: d.items });
    else for (const [k, n] of Object.entries(d.items)) WonderGear.bagAdd(S, k, n);
    if (WonderGear.socialNote) WonderGear.socialNote(S, 'Skyward Sprint ended: No.' + d.rank + ', rewards sent by mail.');
    save();
  }
  return v;
}
function lrGo(p) { lrPage = p; showLevelRace(); }
function showLevelRace() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const now = Date.now(); LevelRace.state(S, now); const v = levelRaceState(), end = LevelRace.ends(v), at = Math.min(now, end), live = !v.done && now < end, M = LevelRace.miles;
  const list = LevelRace.board(v, at), me = list.findIndex(x => x.you), ahead = me > 0 ? list[me - 1] : null, ready = v.done ? [] : LevelRace.ready(v), keep = document.querySelector('#main .gml-lrs .kmap')?.scrollTop;
  let frame, wide = '';
  if (lrPage === 'prizes') {
    frame = [`<p class="gml-line">${v.done ? '' : 'By mail when the race ends'}</p>`, `<div class="skp-ls">${LevelRace.ranks.map(r => `<div class="skp-tk lrs-p${!v.done && me + 1 >= r.from && me + 1 <= r.to ? ' ready' : ''}"><em>${r.from === r.to ? 'No. 1' : r.from + '-' + r.to}</em><span class="gqs-s">${kitItems(r.items)}</span><div class="twg-act"></div></div>`).join('')}</div>`];
  } else {
    const next = M.findIndex(([lv], k) => v.top < lv), k = lrPick >= 0 ? lrPick : ready[0] ?? (next < 0 ? M.length - 1 : next), [lv, g] = M[k], got = v.got.includes(k), ok = ready.includes(k);
    const near = list.map((x, i) => ({ x, i })).filter(({ i }) => i < 2 || Math.abs(i - me) < 3).filter(({ x }) => !x.you);
    const folk = near.map(({ x, i }, n) => { const [px, py] = lrAt(x.lv); const a = arfOf(x.name); return `<img class="lrs-f" style="left:${px + [-11, 11, -17, 17, -6, 6][n % 6]}%;top:${py + [1, 1.4, 2.4, 2.8, 3.6, 3.9][n % 6]}%" src="${artPath(HERO_ART[a.cls].art + '-face-' + a.look)}" alt="${esc(x.name)}">`; }).join('');
    const pins = M.map(([l], i) => { const [, x, y] = LR_AT[i + 1]; return `<button class="lrs-m${i === k ? ' on' : ''}${v.got.includes(i) ? ' got' : ''}" style="left:${x}%;top:${y}%" ${ready.includes(i) ? 'data-mk="1"' : ''} onclick="lrPick=${i};showLevelRace()">${denPlain}<b>Lv. ${l}${v.got.includes(i) ? ' <u>✓</u>' : ''}</b></button>`; }).join('');
    const [hx, hy] = lrAt(Math.max(1, Math.min(LevelRace.goal, v.top)));
    wide = kitMap('race-bg', `${folk}${v.done ? '' : `<img class="lrs-f me" style="left:${hx}%;top:${hy - 1}%" src="${lrFace()}" alt="">`}${pins}`, (LR_AT[k + 1][2] * .6 + (v.done ? LR_AT[k + 1][2] : hy) * .4) / 100 - .02);
    frame = [`<h2 class="skp-nm">Level ${lv}</h2>`, `<div class="skp-all lrs-g">${lrTiles(g)}</div>`,
      `<p class="gml-line cup-l">${v.done ? `<span>You were past Lv. ${LevelRace.goal} before the race began</span>` : `<span>${live ? 'Left <b>' + lrClock(end - now) + '</b>' : 'The race is over'}</span><span>You <b>No. ${me + 1}</b></span>${ahead ? `<span>${esc(ahead.name)} <b>${ahead.fin ? 'at the goal' : 'Lv. ' + ahead.lv}</b></span>` : ''}`}</p>`,
      `<div class="twg-two">${got ? '<span class="twg-done">✓ Taken</span>' : ok ? `<button class="gml-play" data-mk="1" onclick="lrClaim(${k})">${denPlain}<b>Take</b></button>` : skpBtn('Get EXP', "go('expLobby')")}</div>`];
  }
  gmLobby({ id: 'lrs twg gml-side' + (lrPage === 'prizes' ? ' gml-long gml-fit' : ''), title: 'Skyward Sprint', rib: 1, bg: 'race-bg', back: "go('home')", wide, top: [], pic: '', frame,
    bar: [['flag', 'Race', "lrGo('way')", ready.length, lrPage !== 'prizes'], ['cup', 'Ranking', 'lrRanking()'], ['gift', 'Prizes', "lrGo('prizes')", 0, lrPage === 'prizes']],
    steps: [[wico('flag'), `Race to Lv. ${LevelRace.goal}`, `${LevelRace.days} days from your hero's first day.`], [wico('gift'), 'A gift on every island', 'Tap it when you are there.'], [wico('cup'), 'Your place', 'Prizes come by mail at the end.']], foot: 'The other racers are AI adventurers.' });
  if (typeof kitMapLook === 'function' && lrPage !== 'prizes') kitMapLook(lrPick >= 0 ? keep : undefined);
  if (typeof faceWhenReady === 'function') faceWhenReady('#main .lrs-f.me', 'levelRace');
}
function lrFace() { const u = typeof reinaFaceUrl === 'function' ? reinaFaceUrl() : ''; return u || artPath('reina-avatar'); }
function lrClaim(k) { if (LevelRace.claim(S, k)) { lrPick = -1; save(); showLevelRace(); } }
function lrRanking() {
  const v = S.lrace, list = LevelRace.board(v, Math.min(Date.now(), LevelRace.ends(v))), me = list.findIndex(x => x.you), show = list.map((x, i) => ({ x, i })).filter(({ i }) => i < 10 || Math.abs(i - me) < 4);
  popup(`<h2>Ranking</h2>${lbyRows(show.map(({ x, i }) => ({ me: x.you, n: i + 1, name: x.name, v: x.fin ? 'Goal' : 'Lv. ' + x.lv })))}`);
}
