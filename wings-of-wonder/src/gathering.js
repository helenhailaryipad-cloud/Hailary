'use strict';
// Guild Gathering (2026-12-05, user: "an event like a pool or a ball: all guild members come and just sit there, and EXP
// is credited, not much but still not bad; also by time"). Screen `gathering`. Own names, art and wording.
// - Two venues alternate by UTC day, same rules: Starlight Ball (ballroom terrace under the stars) and Moonpool Springs
//   (a warm lagoon pool). Open once a day in `window` (UTC hours; placeholder 20:00-20:30).
// - Only for a guild member. While she keeps the venue screen open during the window, every `tick` seconds she gains
//   `xpPerTick(level)` hero EXP x (1 + `perMate` per guildmate present). Seconds attended today are kept, so leaving and
//   coming back goes on where she was; the day's cap is the window itself. Nothing ticks outside the window, on another
//   screen or while the page is hidden (the UI only adds seconds it watched).
// - AI guildmates arrive and leave through the window at moments seeded by guild id + member + day (`mates`).
// - Cheers (ball: Toast, pool: Splash) once every `cheerEvery` seconds: `cheerTicks` ticks of EXP and an emote.
// - Sitting `attendSecs` counts for the daily lists (trailTick('gather'): Wayfarer, Day Plan Time Limited window).
// Optional save `S.gather {day, secs, xp, cheers, last}` (`Gathering.valid`). Rules first (pure), UI below GATHERING_UI.
// Open to everyone (2026-12-12, user: "the pool once a day, sit there and get EXP and small rewards"): without a guild
// the AI guests are the social folk (`guests`, `crowd`); a home icon (`gatherHomeIcon`) glows while it is open; after
// `attendSecs` a Gathering Chest (`chest`, `claimChest`, optional `S.gather.chest`) is opened by hand once a day.
// All numbers are placeholders.
const Gathering = {
  guests: ['nyra', 'kael', 'pip', 'vesper', 'briar', 'orin', 'wren', 'juno', 'lumi', 'thane'],
  // who comes: guild members (key = guild id) or, without a guild, the AI guests
  crowd(s) { return this.inGuild(s) ? { key: s.guild.id, ids: s.guild.members || [] } : { key: 'guest', ids: this.guests }; },
  // Gathering Chest after `attendSecs`: a little gold, Moon Pearls and EXP drops (bag items)
  chest(lv) { lv = Math.max(1, lv || 1); return { gold: 800 + 5 * lv, pearls: 100, items: [['exp1', 2], ['gold1', 1]] }; },
  chestReady(s, now = Date.now()) { const v = s.gather; return !!v && v.day === this.day(now) && v.secs >= this.attendSecs && !v.chest; },
  claimChest(s, now = Date.now(), lv = 1) {
    if (!this.chestReady(s, now)) return null;
    s.gather.chest = 1; return this.chest(lv);
  },
  window: [20, 20.5],                 // UTC hours: 20:00-20:30
  tick: 10,                           // seconds per EXP tick
  perMate: .02,                       // +2% EXP per guildmate present
  cheerEvery: 60, cheerTicks: 3,      // a Toast / Splash every 60 s = 3 ticks of EXP
  attendSecs: 300,                    // 5 minutes count for the daily lists
  skipOdds: .2,                       // an AI guildmate misses the day
  venues: [
    { id: 'ball', name: 'Starlight Ball', art: 'gather-ball', cheer: 'Toast', emote: '🥂', pose: 'dance', where: 'on the dance floor',
      lines: ['What a lovely evening!', 'May I have this dance?', 'The chandeliers are glowing tonight.', 'Cheers to our guild!', 'Who taught you that step?',
        'The stars feel close enough to touch.', 'Save me a slice of the moon cake!', 'Our guild looks wonderful tonight.', 'One more waltz before we go.'] },
    { id: 'pool', name: 'Moonpool Springs', art: 'gather-pool', cheer: 'Splash', emote: '💦', pose: 'bathe', where: 'in the warm water',
      lines: ['Ahh, the water is perfect.', 'Splash fight! Watch out!', 'My shoulders feel brand new.', 'Did anyone bring a rubber duck?', 'The waterfall sounds so calm.',
        'Best way to end a day of dungeons.', 'Lotus tea, anyone?', 'I could stay here all night.', 'Mind the steam, it fogs my glasses!'] }
  ],
  xpPerTick(lv) { return Math.max(1, Math.round(1 + Math.max(1, lv || 1) / 100)); },
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  dayNo(now = Date.now()) { return Math.floor(now / 864e5); },
  venue(now = Date.now()) { return this.venues[this.dayNo(now) % this.venues.length]; },
  length() { return Math.round((this.window[1] - this.window[0]) * 3600); },
  span(now = Date.now()) { const d = this.dayNo(now) * 864e5; return { start: d + this.window[0] * 36e5, end: d + this.window[1] * 36e5 }; },
  live(now = Date.now()) { const { start, end } = this.span(now); return now >= start && now < end; },
  // the next opening (today's when it is still ahead or live, else tomorrow's)
  next(now = Date.now()) { const sp = this.span(now); return now < sp.end ? sp : this.span(now + 864e5); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; },  // FNV-1a + a final mix (keys that differ only at the end spread over the range)
  frac(str) { return this.hash(str) / 4294967296; },
  state(s, now = Date.now()) {
    let v = s.gather;
    if (!v || typeof v !== 'object' || Array.isArray(v) || v.day !== this.day(now)) v = s.gather = { day: this.day(now), secs: 0, xp: 0, cheers: 0, last: 0, chest: 0 };
    return v;
  },
  inGuild(s) { return !!(s && s.guild && s.guild.id); },
  // AI guildmates of the day: when each arrives and leaves (ms), seeded by guild + member + day; skipped ones are left out.
  mates(s, now = Date.now()) {
    const g = this.crowd(s), { start } = this.span(now), len = this.length() * 1000, day = this.day(now), out = [];
    g.ids.forEach((id, i) => {
      const h = 'ga' + g.key + '#' + id + day;
      if (this.frac(h + 'x') < this.skipOdds) return;
      const at = start + Math.floor(this.frac(h + 'a') * .55 * len), stay = Math.floor((.3 + .65 * this.frac(h + 's')) * len);
      out.push({ id, i, at, out: Math.min(start + len, at + stay), spot: i });
    });
    return out;
  },
  present(s, now = Date.now()) { return this.live(now) ? this.mates(s, now).filter(m => now >= m.at && now < m.out) : []; },
  // Warmth (2026-12-26, user: collective bonuses in the pool): everybody's stay, cheers and right quiz answers fill ONE gauge; each step raises the EXP of
  // all until the end and opens a gift for everybody who stayed `attendSecs`. Goals are per head, so more people never make it harder.
  warm: { steps: [300, 700, 1100], mul: [1, 1.1, 1.2, 1.3], cheer: 30, quiz: 40, ai: 1.3, gifts: [{ pearls: 60 }, { items: { exp1: 2 } }, { pearls: 100, items: { wish: 1 } }] },
  warmth(s, now = Date.now()) {   // warmth per head tonight
    const { start, end } = this.span(now), t = Math.min(now, end), W = this.warm, v = s.gather && s.gather.day === this.day(now) ? s.gather : null; if (t <= start) return 0;
    const ai = this.mates(s, t).reduce((n, m) => n + Math.max(0, Math.min(t, m.out) - m.at) / 1000 * W.ai, 0), me = v ? v.secs + v.cheers * W.cheer + (v.q || 0) * W.quiz : 0;
    return (ai + me) / (this.crowd(s).ids.length + 1);
  },
  warmStep(s, now = Date.now()) { const w = this.warmth(s, now); return this.warm.steps.filter(x => w >= x).length; },
  giftReady(s, i, now = Date.now()) { const v = s.gather; return !!v && v.day === this.day(now) && v.secs >= this.attendSecs && !(v.wg || []).includes(i) && this.warmStep(s, now) > i; },
  gift(s, i, now = Date.now()) { if (!this.giftReady(s, i, now)) return null; s.gather.wg = [...(s.gather.wg || []), i]; return this.warm.gifts[i]; },
  // Evening quiz: a question every `every` s, open for `open` s, then `show` s with the answer. Everybody there answers; a right one = `ticks` ticks of EXP.
  quiz: { every: 120, open: 45, show: 15, ticks: 3, ai: .65 },
  quizAt(now = Date.now()) {
    if (!this.live(now) || typeof Quiz === 'undefined') return null; const t = (now - this.span(now).start) / 1000, k = Math.floor(t / this.quiz.every), at = t - k * this.quiz.every;
    return { k, phase: at < this.quiz.open ? 'ask' : at < this.quiz.open + this.quiz.show ? 'show' : 'rest', left: Math.ceil((at < this.quiz.open ? this.quiz.open : at < this.quiz.open + this.quiz.show ? this.quiz.open + this.quiz.show : this.quiz.every) - at), q: Quiz.evening(k, now) };
  },
  quizMine(s, k, now = Date.now()) { const v = s.gather; return v && v.day === this.day(now) ? (v.qa || {})[k] : undefined; },
  quizAnswer(s, choice, now = Date.now(), lv = 1, mates = 0) {
    const z = this.quizAt(now); if (!z || z.phase !== 'ask' || this.quizMine(s, z.k, now) !== undefined || !(choice >= 0 && choice < 3)) return null;
    const step = this.warmStep(s, now), v = this.state(s, now), ok = choice === z.q.right; (v.qa ||= {})[z.k] = choice; if (!ok) return { ok, xp: 0 };
    const xp = Math.round(this.quiz.ticks * this.rate(lv, mates, step)); v.q = (v.q || 0) + 1; v.xp = Math.min(1e9, v.xp + xp); return { ok, xp };
  },
  quizKnew(s, k, now = Date.now()) { const l = this.present(s, now); return { all: l.length, ok: l.filter(m => this.frac('gzq' + m.id + this.day(now) + k) < this.quiz.ai).length }; },
  rate(lv, mates, step = 0) { return Math.round(this.xpPerTick(lv) * (1 + this.perMate * mates) * this.warm.mul[step] * 100) / 100; },
  // Adds `secs` seconds of sitting (only inside the window, never more than the window has run, never past its length).
  // Returns {xp, ticks, secs, attended}: xp = base EXP to award (the UI passes it to gain()).
  sit(s, secs, now = Date.now(), lv = 1, mates = 0) {
    if (!this.live(now) || !(secs > 0)) return { xp: 0, ticks: 0, secs: 0, attended: false };
    const step = this.warmStep(s, now), v = this.state(s, now), ran = Math.floor((now - this.span(now).start) / 1000) + 1, cap = Math.min(this.length(), ran);
    const add = Math.max(0, Math.min(Math.floor(secs), cap - v.secs)); if (!add) return { xp: 0, ticks: 0, secs: 0, attended: false };
    const was = v.secs, ticks = Math.floor((was + add) / this.tick) - Math.floor(was / this.tick);
    v.secs = was + add;
    const xp = Math.round(ticks * this.rate(lv, mates, step));
    v.xp = Math.min(1e9, v.xp + xp);
    return { xp, ticks, secs: add, attended: was < this.attendSecs && v.secs >= this.attendSecs };
  },
  cheerLeft(s, now = Date.now()) { const v = this.state(s, now); return Math.max(0, v.last + this.cheerEvery * 1000 - now); },
  cheer(s, now = Date.now(), lv = 1, mates = 0) {
    if (!this.live(now) || this.cheerLeft(s, now) > 0) return null;
    const step = this.warmStep(s, now), v = this.state(s, now), xp = Math.round(this.cheerTicks * this.rate(lv, mates, step));
    v.last = now; v.cheers = Math.min(1000, v.cheers + 1); v.xp = Math.min(1e9, v.xp + xp);
    return { xp };
  },
  // What a full window gives with n guildmates (for the rules card).
  full(lv, mates) { return Math.round(this.length() / this.tick * this.rate(lv, mates)); },
  due(s, now = Date.now()) {
    if (this.chestReady(s, now) || this.warm.steps.some((x, i) => this.giftReady(s, i, now))) return true;
    if (!this.live(now)) return false;
    const v = s.gather; return !(v && v.day === this.day(now) && v.secs >= this.attendSecs);
  },
  // AI chat lines: one every `chatEvery` ms, from a guildmate present at that moment (seeded, the same after a reload).
  chatEvery: 35e3,
  chat(s, now = Date.now(), n = 4) {
    if (!this.live(now)) return [];
    const ven = this.venue(now), { start } = this.span(now), out = [];
    for (let k = Math.floor((now - start) / this.chatEvery); k >= 0 && out.length < n; k--) {
      const t = start + k * this.chatEvery, here = this.present(s, t); if (!here.length) continue;
      const h = 'gc' + this.crowd(s).key + this.day(now) + '#' + k, m = here[Math.floor(this.frac(h) * here.length)];
      const text = ven.lines[Math.floor(this.frac(h + 'l') * ven.lines.length)]; if (out.some(o => o.text === text)) continue;
      out.unshift({ from: m.id, text, t });
    }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
    return !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.day)
      && int(v.secs, this.length()) && int(v.xp, 1e9) && int(v.cheers, 1000) && int(v.last, 1e15) && (v.chest === undefined || v.chest === 0 || v.chest === 1)
      && (v.q === undefined || int(v.q, 15)) && (v.wg === undefined || Array.isArray(v.wg) && new Set(v.wg).size === v.wg.length && v.wg.every(i => int(i, 2))) && (v.qa === undefined || !!v.qa && typeof v.qa === 'object' && !Array.isArray(v.qa) && Object.entries(v.qa).every(([k, c]) => /^\d+$/.test(k) && +k < 15 && int(c, 2)));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Gathering = Gathering;

// GATHERING_UI -----------------------------------------------------------------------------------------------------
// Full-screen light room on the venue painting: top bar (Back, venue ribbon, clock pill), the figures on the floor /
// in the water (the hero in front, AI guildmates around her, labelled AI), an ivory status card (EXP today, minutes,
// mates bonus, next tick), a small live chat strip and the gold Toast / Splash button. Closed: a light card with the
// next opening in the viewer's time and a countdown. Not in a guild: "Join a guild first".
let ggTimer = 0, ggLast = 0, ggAcc = 0, ggShown = '', ggMine = [];
// Places on the stage (% of the room: left, bottom) for the guildmates; the hero stands at GG_HERO.
const GG_SPOTS = [[18, 30], [82, 30], [33, 41], [67, 41], [13, 12], [87, 12], [27, 4], [73, 4], [50, 46], [40, 54]];
const GG_HERO = [50, 11];
const GG_FIGS = { f: [2, 4, 6, 8], m: [1, 3, 5, 7] };
// each guildmate a different figure of their sex (in the order of the guild's member list, offset by the guild id)
function ggFig(id) {
  const sex = x => (typeof folk === 'function' ? folk(x)?.sex : '') === 'f' ? 'f' : 'm', list = GG_FIGS[sex(id)];
  const c = Gathering.crowd(S), same = c.ids.filter(x => sex(x) === sex(id)), k = same.indexOf(id);
  return 'arena-fig-' + list[((k < 0 ? Gathering.hash(id) : k) + Gathering.hash(c.key)) % list.length];
}
function ggName(id) { return id === 'me' ? esc(heroNm()) : esc(folk(id)?.name || id) + ' <small>AI</small>'; }
function ggClock(ms) { const t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); }
function ggLocal(t) { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function ggStop() { if (ggTimer) { clearInterval(ggTimer); ggTimer = 0; } }
function ggStart() { if (!ggTimer) { ggLast = Date.now(); ggAcc = 0; ggTimer = setInterval(ggTick, 1000); } }
function gatherOpen() { go('gathering'); }
function ggMates() { return Gathering.inGuild(S) ? 'Guildmates' : 'Guests'; }
function ggBack() { if (Gathering.inGuild(S) && ggFrom === 'guild') guildGo('Info'); else go('home'); }
let ggFrom = 'home';
// the Gathering Chest button: progress to `attendSecs`, then Open, then a tick
function ggChestHtml(now = Date.now()) {
  const v = Gathering.state(S, now), need = Gathering.attendSecs;
  if (v.chest) return `<button class="gg-chest done" id="ggChest" disabled>${denPlain}${bagIcon('chest2')}<span>Chest opened ✓</span></button>`;
  if (v.secs >= need) return `<button class="gg-chest ready" id="ggChest" onclick="ggChestOpen()">${denPlain}<span>${wico('gift')} Open the chest</span></button>`;
  return `<button class="gg-chest" id="ggChest" disabled>${denPlain}<span>${wico('gift')} Chest in ${ggClock((need - v.secs) * 1000)}</span><i style="width:${v.secs / need * 100}%"></i></button>`;
}
function ggChestOpen() {
  const now = Date.now(), r = Gathering.claimChest(S, now, level()); if (!r) return;
  S.gold += r.gold; S.pearls = (S.pearls || 0) + r.pearls;
  for (const [id, n] of r.items) WonderGear.bagAdd(S, id, n);
  save();
  const g = { gold: r.gold, pearls: r.pearls, items: Object.fromEntries(r.items) };
  if (typeof bagArtVars === 'function') bagArtVars();
  resultShow({ win: true, title: 'Gathering Chest', kicker: esc(Gathering.venue(now).name), stars: null,
    body: `<div class="bag-gains">${typeof mustGains === 'function' ? mustGains(g) : ''}</div>`, buttons: [['Collect', 'gold', '']] });
  const b = document.getElementById?.('ggChest'); if (b) b.outerHTML = ggChestHtml(now);
}
// Moonpool Springs: everyone in swimsuits (2026-12-12). Reina = her hair + the `swim` wardrobe layer (no bow, wings, extras);
// a painted class = its own swimsuit painting; AI guests = the Sky Arena fighters repainted (gather-swim-fig-<n>).
function ggHeroPic(ven) {
  try {
    if (ven && ven.id === 'pool') return typeof heroSaber === 'function' && heroSaber() ? artPath('gather-swim-' + heroArt('look').split('-')[0]) : registeredLookPath('swim', registeredLook().hair, 0, '', '');
    return reinaWorldLookPath();
  } catch { return artPath('title-archer'); }
}
function ggFigure(id, k, ven, hero) {
  const at = hero ? GG_HERO : GG_SPOTS[k % GG_SPOTS.length], src = hero ? ggHeroPic(ven) : artPath(ven.id === 'pool' ? ggFig(id).replace('arena-fig-', 'gather-swim-fig-') : ggFig(id));
  return `<div class="gg-fig ${hero ? 'me' : ''} gg-${ven.pose}" data-ga="${id}" style="left:${at[0]}%;bottom:${at[1]}%;--d:${(Gathering.hash(id) % 9) / 3}s;--z:${hero ? 30 : 20 - Math.round(at[1] / 3)}">
    <div class="gg-body"><img src="${src}" alt="" draggable="false"></div>${ven.pose === 'bathe' ? '<i class="gg-water"></i>' : ''}<b class="gg-tag">${ggName(id)}</b></div>`;
}
function ggRules() {
  const G = Gathering, lv = level(), sp = G.next();
  howPop('Evening Gathering', [
    [howPic(G.venue(sp.start).id === 'pool' ? 'gather-pool' : 'gather-ball', 'cover'), 'Every evening', `${ggLocal(sp.start)}–${ggLocal(sp.end)}, your time.`],
    [uiIcon('exp'), 'Stay and earn EXP', `+${G.xpPerTick(lv)} every ${G.tick} s, more with guests.`],
    [howPic('blessings-banner', 'cover'), 'Quiz every 2 minutes', 'Right answers warm everyone up.'],
    [uiIcon('chest'), 'Gifts for all', `Stay ${G.attendSecs / 60} minutes: your chest and the shared gifts.`]],
    `Tap ${G.venues[0].cheer} or ${G.venues[1].cheer} once a minute for a bit more.`);
}
function showGathering() {
  const now = Date.now(), ven = Gathering.venue(now), live = Gathering.live(now), g = S.guild;
  const sp = Gathering.next(now), nv = Gathering.venue(sp.start);
  const top = (title, pill) => `<div class="gg-top"><button class="gg-back" data-back aria-label="Back" onclick="ggBack()">‹</button><div class="gg-ribbon">${title}</div>${pill}<button class="gg-q" aria-label="Rules" onclick="ggRules()">${denPlain}?</button></div>`;
  if (!live) {
    ggStop();
    const v = Gathering.state(S, now), today = v.secs > 0;
    $('#main').innerHTML = `<section class="gfl-room gg-room closed" style="--gg-bg:url('${artPath(nv.art)}')">${top(esc(nv.name), '')}
      <div class="gg-card"><h3>The guild gathers soon</h3><p>The <b>${esc(nv.name)}</b> opens at <b>${ggLocal(sp.start)}</b> and lasts until <b>${ggLocal(sp.end)}</b> (your time). Stay a while for hero EXP; after ${Gathering.attendSecs / 60} minutes a chest waits for you.</p>
      <p class="gg-next">Next opening in <b id="ggWait">${ggClock(sp.start - now)}</b></p>
      ${today ? `<p class="gg-today">Today you stayed ${Math.round(v.secs / 60)} min and gained <b>${fmt(v.xp)}</b> EXP.</p>` : ''}
      ${v.secs >= Gathering.attendSecs ? `<div class="gg-act">${ggChestHtml(now)}</div>` : ''}
      ${today && now >= Gathering.span(now).end ? ggWarmHtml(now) : ''}
      <button class="gg-gold" onclick="quizOpen('gathering')">${denPlain}Sky Quiz${Quiz.left(S, now) ? ' · ' + Quiz.left(S, now) + ' questions' : ''}</button></div></section>`;
    ggShown = 'closed'; ggStart();
    return;
  }
  const v = Gathering.state(S, now), here = Gathering.present(S, now), lv = level(), rate = Gathering.rate(lv, here.length, Gathering.warmStep(S, now));
  ggShown = here.map(m => m.id).join(',');
  const figs = here.map(m => ggFigure(m.id, m.spot, ven, false)).join('') + ggFigure('me', 0, ven, true);
  $('#main').innerHTML = `<section class="gfl-room gg-room gg-v-${ven.id}" style="--gg-bg:url('${artPath(ven.art)}')">
    ${top(esc(ven.name), `<span class="gg-pill">Ends in <b id="ggLeft">${ggClock(Gathering.span(now).end - now)}</b></span>`)}
    <div class="gg-stage" id="ggStage">${figs}<div class="gg-fx" id="ggFx"></div></div>
    <div class="gg-panel kit-plate">
      <div class="gg-stats"><span><small>EXP today</small><b id="ggXp">${xpFmt(v.xp)}</b></span><span><small>Stayed</small><b id="ggMin">${ggClock(v.secs * 1000)}</b><em>/ ${Gathering.length() / 60}:00</em></span>
        <span><small>${ggMates()}</small><b id="ggMates">${here.length}</b><em id="ggBonus">+${Math.round(here.length * Gathering.perMate * 100)}% EXP</em></span><span><small>Every ${Gathering.tick} s</small><b id="ggRate">+${xpFmt(rate)}</b><em>EXP</em></span></div>
      <div id="ggWarm">${ggWarmHtml(now)}</div>
      <div class="gg-chat" id="ggChat">${ggMidHtml(now)}</div>
      <div class="gg-act">${ggChestHtml(now)}<button class="gg-gold" id="ggCheer" onclick="ggCheer()">${denPlain}<span>${ven.emote} ${ven.cheer}</span><small id="ggCd"></small></button></div>
    </div></section>`;
  ggPaintCheer(now); ggStart();
}
function ggWarmHtml(now) {
  const W = Gathering.warm, w = Gathering.warmth(S, now), k = Gathering.warmStep(S, now), top = W.steps[W.steps.length - 1], got = S.gather?.day === Gathering.day(now) ? S.gather.wg || [] : [];
  return `<div class="gg-warm"><b>Together<small>${k ? 'EXP +' + Math.round((W.mul[k] - 1) * 100) + '%' : 'EXP grows'}</small></b><div class="gg-wbar"><i style="width:${Math.min(100, Math.round(w / top * 100))}%"></i>${W.steps.map((x, i) => `<button class="${got.includes(i) ? 'got' : Gathering.giftReady(S, i, now) ? 'ready' : k > i ? 'on' : ''}" style="left:${x / top * 100}%" aria-label="Gift ${i + 1}" onclick="ggGift(${i})">${denPlain}${got.includes(i) ? '✓' : wico('gift')}</button>`).join('')}</div></div>`;
}
function ggGift(i) {
  const now = Date.now(), g = Gathering.gift(S, i, now);
  if (!g) { const got = (S.gather?.wg || []).includes(i); return toast(got ? 'Taken' : Gathering.warmStep(S, now) > i ? `Stay ${Gathering.attendSecs / 60} minutes to take it` : 'Stay, cheer and answer the quiz: everyone fills this together'); }
  S.pearls = (S.pearls || 0) + (g.pearls || 0); for (const [id, n] of Object.entries(g.items || {})) WonderGear.bagAdd(S, id, n); save(); bagArtVars?.();
  resultShow({ win: true, title: 'Together!', kicker: esc(Gathering.venue(now).name), stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] });
  if (Gathering.live(now)) ggPaintWarm(now); else showGathering();
}
function ggPaintWarm(now) { const e = document.getElementById?.('ggWarm'), h = ggWarmHtml(now); if (e && e._h !== h) { e._h = h; e.innerHTML = h; } }
// The middle of the panel: the quiz question while one is open, else the chat with the time to the next question.
function ggMidHtml(now) {
  const z = Gathering.quizAt(now); if (!z) return ggChatHtml(now);
  const mine = Gathering.quizMine(S, z.k, now), shown = z.phase === 'show' || (z.phase === 'ask' && mine !== undefined);
  if (z.phase === 'rest') return ggChatHtml(now) + '<p class="gg-qnext">Next question in <b data-ggq></b></p>';
  const kn = Gathering.quizKnew(S, z.k, now);
  return `<div class="gg-quiz"><b>${esc(z.q.q)}</b><div>${z.q.a.map((t, i) => `<button class="${shown ? i === z.q.right ? 'right' : i === mine ? 'wrong' : 'dim' : ''}" ${shown ? 'disabled' : ''} onclick="ggQuizPick(${i})">${denPlain}${esc(t)}</button>`).join('')}</div>
    <small>${shown ? (mine === z.q.right ? 'Right! ' : '') + (kn.all ? `${kn.ok} of ${kn.all} here knew it` : '') : 'Everyone is thinking · <b data-ggq></b>'}</small></div>`;
}
function ggPaintMid(now) {
  const e = document.getElementById?.('ggChat'), h = ggMidHtml(now); if (e && e._h !== h) { e._h = h; e.innerHTML = h; }
  const c = e?.querySelector?.('[data-ggq]'), z = Gathering.quizAt(now), t = z ? ggClock(z.left * 1000) : ''; if (c && c.textContent !== t) c.textContent = t;
}
function ggQuizPick(i) {
  const now = Date.now(), here = Gathering.present(S, now), r = Gathering.quizAnswer(S, i, now, level(), here.length); if (!r) return ggPaintMid(now);
  if (r.ok) { Quiz.know(S, now); if (typeof trailTick === 'function') trailTick('quiz'); const got = gain(0, 0, r.xp).xp; ggFloat('Right!', [GG_HERO[0], GG_HERO[1] + 52], 'xp'); ggFloat('+' + fmt(got) + ' EXP', [GG_HERO[0] + 8, GG_HERO[1] + 44], 'xp'); }
  save(); ggPaintMid(now); ggPaintWarm(now);
}
function ggChatHtml(now) {
  const lines = Gathering.chat(S, now, 3).map(c => ({ ...c, who: c.from })).concat(ggMine.filter(c => c.day === Gathering.day(now))).sort((a, b) => a.t - b.t).slice(-3);
  return lines.length ? lines.map(c => `<p><b>${ggName(c.who)}:</b> ${esc(c.text)}</p>`).join('') : `<p class="gg-quiet">Your guildmates are on their way…</p>`;
}
function ggPaintCheer(now) {
  const left = Gathering.cheerLeft(S, now), b = document.getElementById?.('ggCheer'), cd = document.getElementById?.('ggCd');
  if (b) b.disabled = left > 0; if (cd) cd.textContent = left > 0 ? 'again in ' + Math.ceil(left / 1000) + ' s' : '+' + fmt(Math.round(Gathering.cheerTicks * Gathering.rate(level(), Gathering.present(S, now).length, Gathering.warmStep(S, now)))) + ' EXP';
}
function ggFloat(text, at, cls = '') {
  const fx = document.getElementById?.('ggFx'); if (!fx || typeof document.createElement !== 'function') return;
  const n = document.createElement('i'); n.className = 'gg-float ' + cls; n.textContent = text; n.style.left = at[0] + '%'; n.style.bottom = at[1] + '%';
  fx.appendChild(n); setTimeout(() => n.remove(), 2200);
}
function ggCheer() {
  const now = Date.now(), here = Gathering.present(S, now), ven = Gathering.venue(now), r = Gathering.cheer(S, now, level(), here.length);
  if (!r) { ggPaintCheer(now); return; }
  const got = gain(0, 0, r.xp).xp;
  ggFloat(ven.emote, [GG_HERO[0], GG_HERO[1] + 52], 'emote'); ggFloat('+' + fmt(got) + ' EXP', [GG_HERO[0] + 8, GG_HERO[1] + 44], 'xp');
  const t = [ven.cheer === 'Toast' ? 'A toast to our guild!' : 'Splash! Gotcha!', ven.cheer === 'Toast' ? 'To many more adventures together!' : 'Who wants a splash?'][S.gather.cheers % 2];
  ggMine.push({ who: 'me', text: t, t: now, day: Gathering.day(now) }); ggMine = ggMine.slice(-6);
  // a guildmate answers a moment later
  if (here.length) { const m = here[S.gather.cheers % here.length]; ggMine.push({ who: m.id, text: ven.cheer === 'Toast' ? 'Cheers! 🥂' : 'Hey! 💦 Splash back!', t: now + 1, day: Gathering.day(now) }); }
  const xpEl = document.getElementById?.('ggXp'); if (xpEl) xpEl.textContent = xpFmt(S.gather.xp);
  ggPaintMid(now); ggPaintWarm(now);
  ggPaintCheer(now);
}
function ggTick() {
  if (typeof screen === 'undefined' || screen !== 'gathering') return ggStop();
  const now = Date.now(), dt = (now - ggLast) / 1000; ggLast = now;
  if (typeof document !== 'undefined' && document.hidden) return;
  const live = Gathering.live(now);
  if (ggShown === 'closed') {
    if (live) return showGathering();
    const w = document.getElementById?.('ggWait'); if (w) w.textContent = ggClock(Gathering.next(now).start - now); return;
  }
  if (!live) {   // the window just closed while she was there
    const v = Gathering.state(S, now - 1000); save(); showGathering();
    if (v.xp) resultShow({ win: true, title: 'See you tomorrow!', kicker: esc(Gathering.venue(now - 1000).name) + ' is over', stars: null, score: v.xp, label: 'EXP today',
      body: `<p class="gg-wr">You stayed ${Math.round(v.secs / 60)} minutes with your guild and raised ${v.cheers} ${Gathering.venue(now - 1000).cheer === 'Toast' ? 'toasts' : 'splashes'}.</p>`, buttons: [['OK', 'gold', '']] });
    return;
  }
  const here = Gathering.present(S, now);
  if (here.map(m => m.id).join(',') !== ggShown) {   // someone arrived or left: redraw the figures only
    const old = ggShown ? ggShown.split(',') : [];
    ggShown = here.map(m => m.id).join(',');
    const st = document.getElementById?.('ggStage'), ven = Gathering.venue(now);
    if (st) { const fx = st.querySelector?.('#ggFx'); st.innerHTML = here.map(m => ggFigure(m.id, m.spot, ven, false)).join('') + ggFigure('me', 0, ven, true); if (fx) st.appendChild(fx); else st.insertAdjacentHTML?.('beforeend', '<div class="gg-fx" id="ggFx"></div>'); }
    for (const m of here) if (!old.includes(m.id)) ggMine.push({ who: m.id, text: Gathering.venue(now).pose === 'dance' ? 'Good evening, everyone!' : 'Room for one more?', t: now, day: Gathering.day(now) });
  }
  ggAcc += Math.min(Math.max(0, dt), 3);
  const whole = Math.floor(ggAcc);
  if (whole) {
    ggAcc -= whole;
    const r = Gathering.sit(S, whole, now, level(), here.length);
    if (r.attended && typeof trailTick === 'function') trailTick('gather');
    if (r.attended) { const b = document.getElementById?.('ggChest'); if (b) b.outerHTML = ggChestHtml(now); }
    if (r.xp) { const got = gain(0, 0, r.xp).xp; ggFloat('+' + fmt(got) + ' EXP', [GG_HERO[0] + (Math.random() - .5) * 10, GG_HERO[1] + 46], 'xp'); }
    else if (r.attended) save();
    // now and then a guildmate shows an emote
    if (here.length && Math.random() < .18) { const m = here[Math.floor(Math.random() * here.length)], at = GG_SPOTS[m.spot % GG_SPOTS.length]; ggFloat(Gathering.venue(now).emote, [at[0], at[1] + 40], 'emote small'); }
  }
  const v = Gathering.state(S, now), set = (id, t) => { const e = document.getElementById?.(id); if (e && e.textContent !== t) e.textContent = t; };
  set('ggLeft', ggClock(Gathering.span(now).end - now)); set('ggXp', xpFmt(v.xp)); set('ggMin', ggClock(v.secs * 1000)); set('ggMates', String(here.length));
  set('ggBonus', '+' + Math.round(here.length * Gathering.perMate * 100) + '% EXP'); set('ggRate', '+' + xpFmt(Gathering.rate(level(), here.length, Gathering.warmStep(S, now))));
  ggPaintMid(now); if (now % 5000 < 1000) ggPaintWarm(now);
  ggPaintCheer(now);
  const cb = document.getElementById?.('ggChest'); if (cb && !v.chest && v.secs < Gathering.attendSecs) cb.outerHTML = ggChestHtml(now);
}
// Home icon (right column): the venue's name, "Open · 12:04" / "in 6h" and a glow while it is open; "!" = Gathering.due.
function gatherBadge(now = Date.now()) {
  const live = Gathering.live(now), sp = Gathering.next(now), m = Math.ceil((live ? Gathering.span(now).end - now : sp.start - now) / 6e4);
  const t = m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60 ? m % 60 + 'm' : '') : m + 'm';
  return live ? `<em class="fish-open gg-badge">Open · ${t.trim()}</em>` : `<em class="fish-shut gg-badge">in ${t.trim()}</em>`;
}
function gatherHomeIcon() {
  const now = Date.now(), live = Gathering.live(now), ven = Gathering.venue(Gathering.next(now).start);
  return `<button class="city-icon gg-home${live ? ' live' : ''}" onclick="ggFrom='home';gatherOpen()" aria-label="${esc(ven.name)}"><span class="city-glyph"><img src="${artPath(ven.id === 'pool' ? 'hi-pool' : 'hi-ball')}" alt="">${Gathering.due(S, now) ? '<i class="city-notice" aria-hidden="true">!</i>' : ''}</span><span class="city-caption">${ven.id === 'pool' ? 'Moonpool' : 'Ball'}</span></button>`;
}
// Guild Info banner (cityGuild) and the Day Plan / home hooks read this.
function gatherBanner() {
  const now = Date.now(), live = Gathering.live(now), sp = Gathering.next(now), ven = Gathering.venue(sp.start);
  return `<button class="gg-banner" style="--gg-bg:url('${artPath(ven.art)}')" onclick="ggFrom='guild';gatherOpen()">${denPlain}<b>${esc(ven.name)}</b><small>${live ? 'Live now · gather for EXP' : 'Guild Gathering · ' + ggLocal(sp.start)}</small>${Gathering.due(S, now) ? '<i class="gld-dot"></i>' : ''}</button>`;
}
