'use strict';
// Mentor and pupil (2026-12-26, user: "a lasting mentor / pupil pair; helping somebody weaker must be worth it"). A third tab of the Ally Help room.
// - Below hero Lv. `full` she may have a MENTOR (an AI friend); from Lv. `full` on she may take a PUPIL (an AI newcomer) herself.
// - Once a UTC day the partner wants to do ONE thing with her (`ask`, counted by trailTick); then she chooses the lesson: Courage, Kindness or Wisdom.
//   The lesson pays her at once; for a pupil it also decides who the pupil becomes.
// - After `lessons` lessons the pupil graduates (Ranger, Healer, Scholar by the lessons given), stays hers for good and sends a small parcel every week
//   (`parcel`, up to `keepWeeks` weeks wait). Missed days cost nothing. Everybody here is AI and labelled so.
// Optional save `S.mentor {m, p, at, cd, c, d, l[3], al[[id, way, week]], wk, y, gr, lw (last lesson)}`. Rules first, UI below MENTOR_UI. Placeholders.
const Mentor = {
  full: 100, lessons: 12, keepWeeks: 4, senders: 6, alumniMax: 40,
  pupils: [['tansy', 'Tansy', 2], ['milo', 'Milo', 1], ['odette', 'Odette', 4], ['finn', 'Finn', 3], ['hazel', 'Hazel', 6], ['robin', 'Robin', 5], ['posy', 'Posy', 8], ['edrik', 'Edrik', 7]],   // id, name, arena-fig picture
  about: ['Wants to see the whole sky.', 'Lost a map, found a wish.', 'Talks to every bird.', 'Always the last to leave the garden.', 'Collects lucky feathers.', 'Laughs at thunder.', 'Asks a hundred questions.', 'Dreams of a dragon friend.'],
  ways: [
    { id: 'might', name: 'Courage', line: 'How to stand your ground', job: 'Ranger', icon: 'skill-normal', learn: { gold: 800, items: { stonebag: 1 } }, parcel: { ascendShard: 1 } },
    { id: 'care', name: 'Kindness', line: 'How to look after others', job: 'Healer', icon: 'hud-pet', learn: { gold: 800, items: { petTreat: 6 } }, parcel: { petTreat: 6 } },
    { id: 'wise', name: 'Wisdom', line: 'How to see what matters', job: 'Scholar', icon: 'drawer-guide', learn: { gold: 800, items: { exp1: 2 } }, parcel: { exp1: 3 } }
  ],
  // one of these a day: [trail key, what they want, how many, opener, Level road id]
  asks: [['dungeon', 'beat 3 guardians', 3, "go('dungeons')"], ['expdun', 'walk through the EXP Forest', 1, "go('expLobby')"], ['fish', 'cast a line 3 times', 3, "go('fishing')", 'fishing'],
    ['harvest', 'harvest 3 beds in the garden', 3, "go('garden')", 'garden'], ['allyhelp', 'help a friend in a fight', 1, "allyGo('board')"]],
  teach(lv) { return { gold: 1000 + 10 * lv, items: { helpBadge: 2 } }; },
  gradGift: { items: { ascendShard: 2, helpBadge: 10, chest3: 1 } }, bigGift: { items: { ascendShard: 3, chest3: 1, helpBadge: 5 } },   // a pupil's graduation; her own at Lv. `full`
  said: [
    ['I hit the target! Well... the wall behind it.', 'I did not run away today. Not even a little.', 'The guardian blinked first!', 'I carried the banner all the way home.'],
    ['I gave my cake to a lost pup. It was worth it.', 'I waited for the slowest one. We came in last and happy.', 'I mended a bird\'s wing with you in mind.', 'Somebody cried, and I knew what to say.'],
    ['I read the map before the walk this time!', 'I counted the stars. Then I counted again.', 'The answer was a question. I think I see it now.', 'I wrote today down so I never forget it.']],
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  week(now = Date.now()) { return Math.floor((this.day(now) + 3) / 7); },   // changes on Monday 00:00 UTC
  raw(s) { return s.mentor || {}; },
  teaching(lv) { return lv >= this.full; },
  pupil(id) { const i = this.pupils.findIndex(x => x[0] === id), x = this.pupils[i]; return x ? { id, name: x[1], fig: x[2], about: this.about[i] } : null; },
  partner(s, lv) { const v = this.raw(s); return (this.teaching(lv) ? v.p : v.m) || ''; },
  mentors(s) { const all = globalThis.WonderGear?.socialFolk || [], f = s.social?.friends || []; return [...all.filter(x => f.includes(x.id)), ...all.filter(x => !f.includes(x.id))].filter(x => x.lv > 0).slice(0, 3).map(x => x.id); },
  // three newcomers a week; graduates do not come again before everyone had a turn
  candidates(s, now = Date.now()) { const al = (this.raw(s).al || []).map(x => x[0]), n = id => al.filter(x => x === id).length, w = this.week(now); return this.pupils.map(x => x[0]).sort((a, b) => n(a) - n(b) || this.hash('mt' + w + a) - this.hash('mt' + w + b)).slice(0, 3); },
  choose(s, id, lv, now = Date.now()) {
    const v = s.mentor ??= {};
    if (this.teaching(lv)) { if (v.p || !this.candidates(s, now).includes(id)) return false; v.p = id; v.l = [0, 0, 0]; } else { if (!this.mentors(s).includes(id)) return false; v.m = id; }
    v.at = now; return true;
  },
  leave(s, lv) { const v = s.mentor; if (!v) return; if (this.teaching(lv)) { delete v.p; delete v.l; } else delete v.m; },
  ask(s, lv, now = Date.now()) {
    const id = this.partner(s, lv); if (!id) return null; const U = globalThis.Unlocks, ok = this.asks.filter(a => !a[4] || !U || globalThis.WOW_NO_GATE || U.open(s, a[4])), d = this.day(now), v = this.raw(s);
    const a = ok[this.hash('ma' + d + id) % ok.length], done = v.d === d, n = done ? a[2] : v.cd === d ? Math.min(a[2], v.c || 0) : 0; return { key: a[0], text: a[1], goal: a[2], go: a[3], n, ready: !done && n >= a[2], done };
  },
  tick(s, key, n = 1, lv = 1, now = Date.now()) { if (!s.mentor || !(n > 0)) return; const a = this.ask(s, lv, now); if (!a || a.key !== key || a.done) return; const v = s.mentor, d = this.day(now); v.c = Math.min(999, (v.cd === d ? v.c || 0 : 0) + Math.floor(n)); v.cd = d; },
  given(s) { return (this.raw(s).l || []).reduce((a, b) => a + b, 0); },
  pay(s, g) { s.gold = (s.gold || 0) + (g.gold || 0); s.scales = (s.scales || 0) + (g.prisms || 0); for (const [id, n] of Object.entries(g.items || {})) globalThis.WonderGear?.bagAdd?.(s, id, n); return g; },
  // the lesson of the day
  lesson(s, way, lv, now = Date.now()) {
    const a = this.ask(s, lv, now), w = this.ways[way]; if (!a?.ready || !w) return null; const v = s.mentor, id = this.partner(s, lv); v.d = this.day(now);
    if (!this.teaching(lv)) { v.y = Math.min(9999, (v.y || 0) + 1); return { gift: this.pay(s, w.learn), way, id }; }
    v.l ??= [0, 0, 0]; v.l[way]++; const gift = this.pay(s, this.teach(lv)), said = this.said[way][this.hash('ms' + v.d + id) % 4], n = this.given(s);
    if (n < this.lessons) return { gift, way, id, said, n };
    const best = v.l.indexOf(Math.max(...v.l)); v.al = [...(v.al || []), [id, best, this.week(now)]].slice(-this.alumniMax); delete v.p; delete v.l; this.pay(s, this.gradGift);
    return { gift, way, id, said, n, grad: this.ways[best], extra: this.gradGift };
  },
  // her own graduation at Lv. `full` (only who had a mentor)
  canGrad(s, lv) { const v = this.raw(s); return this.teaching(lv) && !!v.m && !v.gr; },
  graduate(s, lv) { if (!this.canGrad(s, lv)) return null; s.mentor.gr = 1; return this.pay(s, this.bigGift); },
  // weekly parcels of the last graduates
  parcel(s, now = Date.now()) {
    const v = this.raw(s), w = this.week(now), items = {}; let from = 0;
    for (const [, way, at] of (v.al || []).slice(-this.senders)) { const n = Math.min(this.keepWeeks, w - Math.max(at, v.wk || 0)); if (n < 1) continue; from++; for (const [id, k] of Object.entries(this.ways[way].parcel)) items[id] = (items[id] || 0) + k * n; }
    return { items, from };
  },
  collect(s, now = Date.now()) { const p = this.parcel(s, now); if (!p.from) return null; s.mentor.wk = this.week(now); this.pay(s, p); return p; },
  due(s, lv, now = Date.now()) { return !!this.ask(s, lv, now)?.ready || !this.partner(s, lv) || this.canGrad(s, lv) || this.parcel(s, now).from > 0; },
  valid(v) {
    if (v === undefined) return true; const int = (n, max) => n === undefined || Number.isSafeInteger(n) && n >= 0 && n <= max, P = this.pupils.map(x => x[0]);
    return !!v && typeof v === 'object' && !Array.isArray(v) && (v.m === undefined || typeof v.m === 'string' && v.m.length <= 24) && (v.p === undefined || P.includes(v.p)) && int(v.at, 1e14) && int(v.cd, 1e6) && int(v.c, 999) && int(v.d, 1e6) && int(v.wk, 1e6) && int(v.y, 9999) && int(v.gr, 1) && int(v.lw, 2)
      && (v.l === undefined || Array.isArray(v.l) && v.l.length === 3 && v.l.every(n => Number.isInteger(n) && n >= 0 && n <= this.lessons))
      && (v.al === undefined || Array.isArray(v.al) && v.al.length <= this.alumniMax && v.al.every(x => Array.isArray(x) && P.includes(x[0]) && Number.isInteger(x[1]) && x[1] >= 0 && x[1] < 3 && Number.isInteger(x[2]) && x[2] >= 0 && x[2] < 1e6));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Mentor = Mentor;

// MENTOR_UI --------------------------------------------------------------------------------------------------------
// A garden of its own (2027-01-01, lbyPage): she and her pupil / mentor stand there together; below them what today is about, one line, one button.
const MTR_BG = 'mentor-garden', MTR_CLS = ['', 'saber', 'caster', 'saber', 'caster', 'saber', 'paladin', 'assassin', 'caster'], MTR_COL = ['', '#8fd0ff', '#ff8a4a', '#7fd07a', '#c79bff', '#6aa8ff', '#ffd25a', '#b06aff', '#6fe0d0'];
let mtrSel = 0, mtrWho = '';
function mtrFig(n) { return { art: 'arena-fig-' + n, cls: MTR_CLS[n], col: MTR_COL[n], big: .94 }; }
// a mentor is a grown hero; never in the very clothes she wears herself
function mtrElder(id) { const male = folk(id)?.sex !== 'f', n = Mentor.hash('me' + id), cs = male ? ['saber', 'paladin', 'assassin'] : ['caster', 'summoner'], cls = cs[n % cs.length], h = HERO_ART[cls], L = h.looks.slice(1, 7), look = L[(n >>> 5) % L.length]; return { art: h.art + '-look-' + look.id, cls, col: look.col }; }
function mtrTabName() { return Mentor.teaching(level()) ? 'My pupil' : 'My mentor'; }
function mtrFace(id) { const p = Mentor.pupil(id); return p ? `<img src="${artPath('arena-face-' + p.fig)}" alt="">` : folkFace(id); }
function mtrName(id) { return esc(Mentor.pupil(id)?.name || folk(id)?.name || ''); }
function showMentor() {
  const M = Mentor, lv = level(), T = M.teaching(lv), v = M.raw(S), id = M.partner(S, lv), par = M.parcel(S), al = v.al || [];
  let who = id, row = null, line, play;
  if (M.canGrad(S, lv)) { who = v.m; line = `You have learned it all! Now <b>you can teach</b>`; play = ['Graduate', 'mtrGraduate()']; }
  else if (!id) {
    const L = T ? M.candidates(S) : M.mentors(S); who = L.includes(mtrWho) ? mtrWho : L[0];
    row = L.map(x => [mtrFace(x), mtrName(x), `mtrWho='${x}';showAllyHelp()`, x === who]);
    line = `${T ? `<b>${mtrName(who)}</b>: “${esc(M.pupil(who).about)}”` : `<b>${mtrName(who)}</b> is ready to teach you`}<br>${T ? `One lesson a day, ${M.lessons} in all` : `One lesson a day until Lv. ${M.full}`}`; play = [T ? 'Teach' : 'Learn', `mtrChoose('${who}')`];
  } else {
    const a = M.ask(S, lv), n = M.given(S);
    if (a.done) { line = `${T && n ? `“${esc(M.said[v.lw ?? 0][M.hash('ms' + v.d + id) % 4])}”<br>` : ''}Next lesson in <b>${sureTime((M.day() + 1) * 864e5 - Date.now())}</b>`; play = ['Tomorrow', '', true]; }
    else if (a.ready) { const w = M.ways[mtrSel] || M.ways[0]; row = M.ways.map((w, i) => [`<img src="${artPath(w.icon)}" alt="">`, w.name, `mtrSel=${i};showAllyHelp()`, M.ways[mtrSel] ? i === mtrSel : !i]); line = T ? `What will you teach? <b>${w.line}</b>` : `What do you want to learn? <b>${mtrGiftText(w.learn)}</b>`; play = [T ? 'Teach' : 'Learn', `mtrLesson(${M.ways.indexOf(w)})`]; }
    else { line = `“Today I want to <b>${a.text}</b> with you!”${a.goal > 1 ? ` · <b>${a.n}/${a.goal}</b>` : ''}`; play = ['Go', a.go]; }
  }
  const n = M.given(S), sub = id ? mtrName(id) + (T ? ` · Lesson ${n}/${M.lessons}` : ` · ${v.y || 0} lesson${v.y === 1 ? '' : 's'}`) : '';
  lbyPage({ cls: 'lby-mentor', bg: MTR_BG, bare: true, back: 'allyBack()', name: M.canGrad(S, lv) ? mtrName(who) + ' is proud of you' : id ? sub : T ? 'Who will you teach?' : 'Who will teach you?', row, line, play,
    pics: [['friends', 'Ally Help', "allyGo('board')", AllyHelp.due(S)], ...(par.from ? [['gift', 'Parcels', 'mtrCollect()', true]] : []), ...(al.length ? [['cup', 'Graduates', 'mtrPast()']] : []), ...(id ? [['renew', 'Change', 'mtrLeave()']] : []), ['scroll', 'Rules', 'mtrRules()']] });
  const p = M.pupil(who), W = $('#main')?.clientWidth || 900, H = $('#main')?.clientHeight || 900, slim = W < 561, tall = W < H;
  crwHunt({ bg: MTR_BG, calm: 1, plain: 1, ease: 1, ring: slim && H < 740 ? .59 : .68, y: slim ? H < 740 ? .41 : .54 : tall ? .6 : .58, k: slim ? H < 740 ? 1.35 : 1.75 : tall ? 1.3 : 1.15, at: [[slim ? .31 : tall ? .38 : .42, 0], [slim ? .69 : tall ? .62 : .58, .01]], team: [{ name: '', ...(p ? mtrFig(p.fig) : mtrElder(who)) }] });
}
function mtrRules() {
  const M = Mentor, T = M.teaching(level());
  howPop(mtrTabName(), [[wico('sprout'), 'Do it together', 'One small wish a day.'], [howPic('drawer-guide'), 'Then a lesson', T ? 'You choose what you teach.' : 'You choose what you learn. Each one brings a gift.'], [wico('cup'), 'Graduation', T ? `After ${M.lessons} lessons. Your last ${M.senders} pupils send a parcel every Monday.` : `At Lv. ${M.full}. Then you teach others.`]], 'A missed day costs nothing · pupils are AI for now.');
}
function mtrPast() { const M = Mentor, al = M.raw(S).al || []; popup(`<h2>You taught them</h2><div class="lby-list">${[...al].reverse().map(([x, w]) => `<div>${mtrFace(x)}<span>${mtrName(x)} <small>AI</small></span><i>${M.ways[w].job}</i></div>`).join('')}</div>`); }
function mtrGiftText(g) { return [g.gold ? fmt(g.gold) + ' gold' : '', ...Object.entries(g.items || {}).map(([id, n]) => WonderGear.bagItemById[id].name + ' ×' + n)].filter(Boolean).join(', '); }
function mtrRedraw() { save(); if (screen === 'allyHelp') showAllyHelp(); }
function mtrChoose(id) { if (Mentor.choose(S, id, level())) mtrRedraw(); }
function mtrLeave() {
  const M = Mentor, lv = level(), id = M.partner(S, lv), T = M.teaching(lv), n = M.given(S); if (!id) return;
  sureAsk(T ? 'Choose another pupil?' : 'Choose another mentor?', T ? [...(n ? [['lose', `${n} lesson${n === 1 ? '' : 's'} with ${esc(M.pupil(id).name)}`]] : []), ['keep', 'The gifts of every lesson and your graduates'], ['know', 'No waiting: you can choose at once.']] : [['keep', 'Every gift you got'], ['know', 'No waiting: you can choose at once.']], 'Choose another', () => { Mentor.leave(S, level()); mtrRedraw(); }, { no: 'Stay together' });
}
function mtrLesson(i) {
  const r = Mentor.lesson(S, i, level()); if (!r) return; S.mentor.lw = i; mtrRedraw(); const name = esc(Mentor.pupil(r.id)?.name || folk(r.id)?.name || '');
  const g = r.extra ? { gold: r.gift.gold, items: { ...r.gift.items, ...r.extra.items, helpBadge: r.gift.items.helpBadge + r.extra.items.helpBadge } } : r.gift;
  resultShow({ win: true, title: r.grad ? 'Graduation!' : 'Lesson learned', kicker: r.grad ? `${name} is a ${r.grad.job} now` : Mentor.ways[i].name + ' · ' + name, stars: null, body: `${r.said && !r.grad ? `<p class="mtr-say">“${esc(r.said)}”</p>` : ''}${r.grad ? `<div class="mtr-gradpic">${mtrFace(r.id)}</div><p class="mtr-say">“Thank you for every day. I will write!”</p>` : ''}<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] });
}
function mtrGraduate() { const g = Mentor.graduate(S, level()); if (!g) return; mtrRedraw(); resultShow({ win: true, title: 'Graduation!', kicker: 'You are a mentor now', stars: null, body: `<div class="bag-gains">${mustGains(g)}</div>`, buttons: [['Collect', 'gold', '']] }); }
function mtrCollect() { const p = Mentor.collect(S); if (!p) return; mtrRedraw(); resultShow({ win: true, title: 'They remember you', kicker: 'Parcels from your pupils', stars: null, body: `<div class="bag-gains">${mustGains(p)}</div>`, buttons: [['Collect', 'gold', '']] }); }
