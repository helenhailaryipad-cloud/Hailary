// Festival Quiz of Two Wings (2026-12-28). User: "they all stand there in a crowd and the quiz goes on for some minutes"; "both answer right, 1 + 1, that is two points"; of the picture she was shown: "yes, I like it".
// During the Evening Parade (parade.js), on the same terrace under the same ship: 20 questions of 20 seconds, 5 more show the right answer (10 and 3 at first; user 2026-12-29: "I do not even manage to read them"). A pair = she and her friend of the day (nobody chosen: whoever stands
// beside her). Both right 2 points, one right 1, nobody 0; nothing is ever taken away; the quicker pair stands higher when the points are equal. Her friend's answer is seen only after the time.
// Everybody who answers `least` questions gets the presents, the best three pairs more; things that are used up only. The clock decides everything (`at`), so all players see the same question at the same moment.
// The other pairs are simulated (labelled AI) until the live server. Optional save `S.vow.fq` {id, c[20] chosen answer, m[20] tenths of a second, w = name of a friend for this quiz, p = paid}, `fd` = day of the last presents.
const FestQuiz = {
  n: 20, ask: 20, show: 5, pre: 20, start: 22 * 60 + 10, own: 0, least: 10, rivals: 11, pictures: [3, 8, 13, 18],   // start = minutes of the day. ONE quiz a day (user 2026-12-29: "how many will that be, sit and answer all day long?"); own = seconds: on a try-out day she begins it herself, once (`S.vow.fs`)
  give: { all: { evoOre: 4, petTreat: 8, badgeOre: 3, awakenCore: 3 }, top: { ascendShard: 1, enchantScroll: 2 }, first: { ascendShard: 3, enchantScroll: 2, wonderCard: 3 } },
  len() { return this.n * (this.ask + this.show) * 1000; },
  // the quiz that is running or comes next (ms); its id = minutes since 1970
  startOf(id) { return this.own && Math.floor(this.own / 60) === id ? this.own * 1000 : id * 6e4; },
  slot(now = Date.now()) {
    if (this.own && now < this.own * 1000 + this.len()) return this.own * 1000;
    for (let d = Vow.day(now); ; d++) if (Vow.isOpen(d) && !(this.own && Vow.day(this.own * 1000) === d) && now < d * 864e5 + this.start * 6e4 + this.len()) return d * 864e5 + this.start * 6e4;
  },
  today(now = Date.now()) { return Vow.day(this.slot(now)) === Vow.day(now); },   // is there still a quiz today
  // try-out days only: may she begin the quiz of the day now
  canStart(now = Date.now()) { return Vow.extra.includes(Vow.day(now)) && this.today(now) && this.at(now).mode === 'wait' && Vow.paradeLeft(now) > this.len() + this.pre * 1000; },
  begin(v, now = Date.now()) { if (!this.canStart(now)) return false; v.fs = this.own = Math.ceil(now / 1000) + this.pre; return true; },
  at(now = Date.now()) {
    const s = this.slot(now), id = Math.floor(s / 6e4), t = now - s, step = (this.ask + this.show) * 1000; if (t < 0) return { id, start: s, mode: t >= -this.pre * 1000 ? 'pre' : 'wait', left: -t };
    const i = Math.floor(t / step), u = t - i * step; return { id, start: s, i, mode: u < this.ask * 1000 ? 'ask' : 'show', t: u, left: u < this.ask * 1000 ? this.ask * 1000 - u : step - u };
  },
  end(id) { return this.startOf(id) + this.len(); },
  // question i of a quiz: from the bank of the Sky Quiz (its own shuffled order), or a picture out of `pool` [{q, name, ...}]: three names, one is right
  q(id, i, pool = []) {
    const run = Math.floor(id / 10), pi = this.pictures.indexOf(i); if (pi < 0 || pool.length < 3) return Quiz.pick(run * this.n + i, 8101);
    const kinds = [...new Set(pool.map(p => p.q))], list = pool.filter(p => p.q === kinds[pi % kinds.length]), o = Quiz.shuffle(list, run * 31 + pi * 7 + 5), it = o[0], a = [it.name]; for (const p of o) if (a.length < 3 && !a.includes(p.name)) a.push(p.name);
    const opts = Quiz.shuffle(a, run + pi * 13 + 3); return { q: it.q, a: opts, right: opts.indexOf(it.name), pic: it };
  },
  // somebody who is simulated: does he know it, how long does he think (seconds)
  knows(id, name, i) { const h = Vow.hash(name); return Vow.mix(id * 3 + h % 9973, i) < .5 + .34 * Vow.mix(h % 9973, 77); },
  thinks(id, name, i) { return 4 + 13 * Vow.mix(id * 5 + Vow.hash(name) % 9973, i + 50); },
  pick(id, name, i, q) { return this.knows(id, name, i) ? q.right : (q.right + 1 + Math.floor(Vow.mix(id + Vow.hash(name) % 997, i + 9) * 2)) % 3; },
  fresh(id, w) { return { id, c: Array(this.n).fill(-1), m: Array(this.n).fill(0), ...(w ? { w } : {}) }; },
  // her answer: she may change it until the time is over; the last tap counts, its moment too
  answer(f, choice, now = Date.now()) { const a = this.at(now); if (!f || f.p || a.id !== f.id || a.mode !== 'ask' || !(choice >= 0 && choice < 3) || f.c[a.i] === choice) return false; f.c[a.i] = choice; f.m[a.i] = Math.min(this.ask * 10, Math.max(1, Math.round(a.t / 100))); return true; },
  answered(f) { return f ? f.c.filter(c => c >= 0).length : 0; },
  // points and time of her pair after k questions
  mine(f, mate, k, pool) { let pts = 0, t = 0; for (let i = 0; i < k; i++) { const q = this.q(f.id, i, pool); if (f.c[i] === q.right) pts++; t += f.c[i] >= 0 ? f.m[i] / 10 : this.ask; if (this.knows(f.id, mate, i)) pts++; t += this.thinks(f.id, mate, i); } return { pts, t }; },
  table(id, k, me = null) {
    const d = Math.floor(id / 1440), skip = new Set(me ? me.names : []), rows = Vow.couples(d, d * 864e5 + 72e6).filter(c => !c.names.some(n => skip.has(n))).slice(0, this.rivals).map(c => { let pts = 0, t = 0; for (let i = 0; i < k; i++) for (const n of c.names) { if (this.knows(id, n, i)) pts++; t += this.thinks(id, n, i); } return { names: c.names, pts, t, ai: true }; });
    if (me) rows.push({ ...me, me: true }); return rows.sort((a, b) => b.pts - a.pts || a.t - b.t || (a.me ? -1 : 0));
  },
  prize(rank) { const o = { ...this.give.all }; for (const [k, n] of Object.entries(rank === 1 ? this.give.first : rank <= 3 ? this.give.top : {})) o[k] = (o[k] || 0) + n; return o; },
  // after the last question: place and presents, once a quiz; presents once a day (later ones of a try-out day are for fun)
  settle(v, name, mate, pool, now = Date.now()) {
    const f = v?.fq; if (!f || f.p || now < this.end(f.id)) return null; f.p = 1; const n = this.answered(f); if (!n) return null;
    const me = this.mine(f, mate, this.n, pool), rank = this.table(f.id, this.n, { names: [name, mate], ...me }).findIndex(r => r.me) + 1, d = Math.floor(f.id / 1440), again = v.fd === d, give = n >= this.least && !again ? this.prize(rank) : null; if (give) v.fd = d;
    return { rank, pts: me.pts, n, give, again, day: d };
  },
  valid(v) { const f = v.fq, L = (a, lo, hi) => Array.isArray(a) && a.length === this.n && a.every(x => Number.isInteger(x) && x >= lo && x <= hi);
    return (v.fd === undefined || Number.isInteger(v.fd)) && (v.fs === undefined || Number.isSafeInteger(v.fs) && v.fs >= 0) && (f === undefined || !!f && typeof f === 'object' && !Array.isArray(f) && Number.isSafeInteger(f.id) && f.id >= 0 && L(f.c, -1, 2) && L(f.m, 0, this.ask * 10) && (f.w === undefined || typeof f.w === 'string' && f.w.length > 0 && f.w.length <= 24) && (f.p === undefined || f.p === 1)); }
};
if (typeof globalThis !== 'undefined') globalThis.FestQuiz = FestQuiz;

// ================================================================================================ FESTQUIZ_UI
// The scene stays the one of the parade (`prdR`): `r.fk` 0 -> 1 carries ship and people to their places for the quiz and back; question and answers are painted things (a silk banner on the ship's chains, three
// wooden boards); all other words are letters on the sky, no plates.
let fqPool = null;
function fqPics() {
  if (fqPool) return fqPool; const sea = { ray: 'A ray', shark: 'A shark', eel: 'An eel', horse: 'A seahorse', puffer: 'A pufferfish', crab: 'A crab', lobster: 'A lobster', octopus: 'An octopus', squid: 'A squid', jelly: 'A jellyfish', star: 'A starfish', turtle: 'A turtle' }, out = [];
  if (typeof mounts !== 'undefined') for (const m of mounts) if (m.icon && !m.ed && m.name.length < 22) out.push({ q: 'Who is this?', name: m.name, art: m.icon });
  try { for (const f of MoonwaterFish.species) if (sea[f.form] && MZ_FISH[f.id]) out.push({ q: 'What is this?', name: sea[f.form], fish: f.id }); } catch { }
  return fqPool = out;
}
function fqMate(r) {   // {name, look}: her friend of the day, else the guest beside her (kept for the whole quiz)
  const v = S.vow, w = v.fq && !v.fq.p && v.fq.w; if (r.fm && r.fmk === v.partner + (w || '')) return r.fm; r.fmk = v.partner + (w || '');
  if (!v.partner) { const g = r.guests.find(x => x.name === w) || r.guests[0]; return r.fm = { name: w || g.name, look: g.look, own: g }; }
  const name = vwName(v.partner), man = vwFolk()[v.partner]?.sex === 'm', cs = man ? ['assassin', 'saber', 'paladin'] : ['caster', 'summoner'], c = cs[Vow.hash(name) % cs.length]; return r.fm = { name, look: { c, l: HERO_ART[c].looks[0].id } };
}
function fqLay(r) {   // where everything stands during the quiz, from the size of the field
  const W = r.W, H = r.H, tall = r.tall, ph = W <= 560 && tall, o = {}; if (r.fl?.W === W && r.fl.H === H) return r.fl;
  o.bw = ph ? Math.min(W * .86, H * .4) : Math.min((W - 24) / 3 - 4, H * .47); o.bh = o.bw * .228; o.step = ph ? o.bh * .86 : 0; o.by = H - (ph ? o.step * 2 + o.bh + 8 : o.bh + H * .016);
  o.feet = o.by - H * (ph ? .012 : tall ? .043 : .04); o.fig = H * (ph ? .165 : tall ? .167 : .216); o.w = ph ? W * 1.15 : tall ? Math.min(W * .735, H * .6) : Math.min(W * .52, H * .71); o.h = o.w * .4411;
  o.y = o.feet - o.fig - (ph ? 34 : tall ? H * .066 : H * .034) - o.h * .97; o.sy = Math.max(4, H * (ph ? .055 : tall ? .045 : .013)); o.sh = o.y + o.h * .25 - o.sy; o.sw = Math.min(W * .94, o.sh / r.sp.ar); o.sh = o.sw * r.sp.ar; o.sy = o.y + o.h * .25 - o.sh; return r.fl = Object.assign(o, { W, H });
}
function fqSpots(r) { const o = fqLay(r), d = r.H * (r.tall ? .197 : .28); return (r.W <= 560 && r.tall ? [[.13, .84, .8], [.87, .84, .8]] : r.tall ? [[.13, .72, .76], [.875, .68, .76], [.3, .58, .72], [.735, .58, .72]] : [[.352, .86, .8], [.712, .86, .8], [.26, .94, .82], [.83, .93, .82], [.14, .8, .8], [.92, .72, .74]]).map(([x, y, z]) => [x * r.W, o.feet - (1 - y) * d, o.fig * z]); }
const fqEase = k => k * k * (3 - 2 * k);
// every picture of the scene: is a quiz on, what does the banner say
function fqStep(r, dt) {
  FestQuiz.own = S.vow.fs || 0;
  const now = Date.now(), a = FestQuiz.at(now), on = a.mode !== 'wait', v = S.vow; if (r.fk === undefined) r.fk = on ? 1 : 0;
  if (v.fq && !v.fq.p && now >= FestQuiz.end(v.fq.id)) fqEnd(r, now);
  r.fk = Math.max(0, Math.min(1, r.fk + (on ? dt : -dt) / 1.2)); const g = r.g, L = document.querySelector('.prd-room');
  if (r.fk > 0) { g.next = Math.max(g.next, g.t + 1); g.wish = Math.max(g.wish, g.t + 6); g.pend = 0; }
  if (on !== r.fon) { r.fon = on; L?.classList?.toggle?.('fq-on', on); r.fq = ''; if (!on) { const e = $('#fqBox'); if (e) e.innerHTML = ''; } }
  if (!on) { const T = $('#prdQ'), s = FestQuiz.today(now) && !FestQuiz.canStart(now) ? 'Quiz in ' + prdClock(a.left - FestQuiz.pre * 1000) : ''; if (T && T.textContent !== s) T.textContent = s; return; }
  if (!v.fq || v.fq.id !== a.id) { r.fm = null; const m = fqMate(r); v.fq = FestQuiz.fresh(a.id, v.partner ? '' : m.name); r.dirty = 1; r.fm = null; }
  const key = a.mode + (a.i ?? '') + (a.mode === 'pre' ? Math.ceil(a.left / 1000) : ''); if (key !== r.fq) { const first = !r.fq || r.fq.replace(/\d+/, '') !== a.mode; r.fq = key; fqPaint(r, a, first); }
}
function fqPaint(r, a, first) {
  const box = $('#fqBox'); if (!box) return; const o = fqLay(r), v = S.vow, f = v.fq, mate = fqMate(r).name, pool = fqPics(), ph = r.W <= 560 && r.tall;
  if (a.mode === 'pre') { const n = Math.ceil(a.left / 1000), el = $('#fqIn'); if (el) { el.textContent = n; return; } }
  const q = a.mode === 'pre' ? null : r.fqq?.k === a.id + '/' + a.i ? r.fqq.q : (r.fqq = { k: a.id + '/' + a.i, q: FestQuiz.q(a.id, a.i, pool) }).q, shown = a.mode === 'show', done = a.mode === 'pre' ? 0 : a.i + (shown ? 1 : 0);
  const rows = FestQuiz.table(a.id, done, { names: [heroNm(), mate], ...FestQuiz.mine(f, mate, done, pool) }), at = rows.findIndex(x => x.me), top = ph ? [] : rows.slice(0, 3); if (at > 2 || ph) top.push(rows[at]);
  const list = done ? top.map(x => `<div class="${x.me ? 'me' : ''}"><i>${rows.indexOf(x) + 1}</i>${x.names.map(esc).join(' \u2726 ')}${x.ai ? ' <s>AI</s>' : ''}<u>${x.pts}</u></div>`).join('') : '';
  const mp = q && shown ? FestQuiz.pick(a.id, mate, a.i, q) : -1, mc = q ? f.c[a.i] : -1;
  const fs = o.w * (ph ? .046 : .045), pic = q?.pic ? `<em class="${q.pic.fish ? 'sea' : ''}" style="${q.pic.fish ? mzFishStyle(q.pic.fish, false) : `background-image:url('${artPath(q.pic.art)}')`}"></em>` : '';
  const text = q ? `<div class="fq-t${pic ? ' pic' : ''}">${pic}<div><small>Question ${a.i + 1} of ${FestQuiz.n}</small><b>${esc(q.q)}</b></div></div>${shown ? `<span class="fq-plus"><b>${mc === q.right && mp === q.right ? '+2</b> both right' : mc === q.right ? '+1</b> you were right' : mp === q.right ? `+1</b> ${esc(mate)} was right` : '0</b> nothing is lost'}</span>` : `<span class="fq-time"><i style="animation:fq-t ${FestQuiz.ask}s linear ${-a.t / 1000}s both"></i></span>`}` : `<div class="fq-t"><div><small>Festival Quiz with ${esc(mate)}</small><b>We begin in <span id="fqIn">${Math.ceil(a.left / 1000)}</span></b><small>Both right: 2 points. One right: 1. Nothing is ever lost.</small></div></div>`;
  const boards = q ? q.a.map((t, i) => { const x = ph ? (r.W - o.bw) / 2 : r.W / 2 + (i - 1) * (o.bw + 4) - o.bw / 2, y = o.by + i * o.step, z = o.bw * (t.length < 13 ? .066 : t.length < 19 ? .057 : .05), who = shown ? [mc === i ? 'You' : '', mp === i ? mate : ''].filter(Boolean).join(' and ') : 'Your answer';
    return `<button class="fq-a ${shown ? i === q.right ? 'ok' : 'off' : mc === i ? 'on' : mc >= 0 ? 'dim' : ''}" ${shown ? 'disabled' : ''} style="left:${x}px;top:${y}px;width:${o.bw}px;height:${o.bh}px;--i:${i}" onclick="fqPick(${i})">${denPlain}<b style="font-size:${Math.max(13, z)}px">${esc(t)}</b>${who ? `<span${shown ? '' : ' class="fq-you"'}>${esc(who)}</span>` : ''}</button>`; }).join('') : '';
  box.innerHTML = `<div class="fq-list"><h3>Festival Quiz</h3>${list}</div><div class="fq-ban ${first && a.mode === 'pre' ? 'in' : ''}" style="left:${(r.W - o.w) / 2}px;top:${o.y}px;width:${o.w}px;height:${o.h}px;font-size:${fs}px">${text}</div>${boards}`;
  if (shown) { const mine = mc === q.right, his = mp === q.right; if (mine) { r.hop = 0; Quiz.know(S); wowSfx?.(his ? 'prism' : 'star'); } else wowSfx?.('pass'); if (mine || his) prdSparks(r, r.W / 2, o.feet - o.fig * .6, 8 * (mine + his), 170); r.dirty = 1; if (a.i % 5 === 4) { save(); r.dirty = 0; } }
}
function fqPick(i) {
  const r = prdR, f = S.vow?.fq; if (!r || !FestQuiz.answer(f, i)) return; r.dirty = 1; document.querySelectorAll('.fq-a').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('dim', k !== i); }); wowSfx?.('tap');
}
function fqEnd(r, now = Date.now()) {
  const mate = fqMate(r).name, x = FestQuiz.settle(S.vow, heroNm(), mate, fqPics(), now); r.fm = null; if (!x) { save(); return; }
  if (x.give) for (const [k, n] of Object.entries(x.give)) WonderGear.bagAdd(S, k, n); save(); r.dirty = 0; bagArtVars?.();
  resultShow({ win: true, title: x.rank <= 3 ? ['First place!', 'Second place!', 'Third place!'][x.rank - 1] : `Place ${x.rank}`, kicker: `<span style="text-transform:none;letter-spacing:0;font-size:1.25em">${esc(heroNm())} \u2726 ${esc(mate)}</span>`, stars: x.rank === 1 ? 3 : x.rank <= 3 ? 2 : 1, label: `Points of ${FestQuiz.n * 2}`, score: x.pts,
    body: x.give ? `<div class="bag-gains">${mustGains({ items: x.give })}</div>` : `<p>${x.again ? "Today's presents are already yours. This one was for fun." : `Presents come from ${FestQuiz.least} answers on. You gave ${x.n}.`}</p>`, buttons: [['To the lanterns', 'gold', '']] });
}
// a quiz she left before its end: the presents come by mail (vowState)
function fqLate() {
  const v = S.vow, f = v?.fq; FestQuiz.own = v?.fs || 0; if (!f || f.p || Date.now() < FestQuiz.end(f.id)) return; const mate = f.w || (v.partner ? vwName(v.partner) : ''); if (!mate) { f.p = 1; return; }
  const x = FestQuiz.settle(v, heroNm(), mate, fqPics()); if (x?.give && WonderGear.mailGift) WonderGear.mailGift(S, { title: 'Festival Quiz: place ' + x.rank, from: 'Wind Courier', text: `You and ${mate} have ${x.pts} points of ${FestQuiz.n * 2}.`, items: x.give });
}
// The sign "Festival Quiz" on the Parade page: [small line, what a tap does] or null when nothing is left today.
function fqSign(now = Date.now()) {
  FestQuiz.own = S.vow.fs || 0; const a = FestQuiz.at(now); if (!FestQuiz.today(now)) return null;
  return a.mode !== 'wait' ? [a.mode === 'pre' ? 'It begins now' : `On now, question ${a.i + 1}`, "vowGo('venue')"] : FestQuiz.canStart(now) ? [`${FestQuiz.n} questions, once today`, 'fqBegin()'] : ['Today at 22:10', "vowGo('venue')"];
}
function fqBegin() { if (FestQuiz.begin(S.vow)) save(); vowGo('venue'); }
