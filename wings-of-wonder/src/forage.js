'use strict';
// The Walk (2026-12-26, user: "you walk through the forest and gather berries, metals; that was good grinding; but it all rests on mana, you cannot gather all the
// time"). The places of the World Map as clearings: seven finds each, she walks to what is tapped and picks it. Instead of mana a basket: `daily` finds a UTC day,
// up to `most` wait for her, so a missed day is not lost. A neighbour from the Yard comes along and gives one find for every finished clearing. The plants go into the kitchen of the Sky Garden (user, 2026-12-31: no dyes any more); wood berries are the garden's own berries.
// Optional save `S.walk {d last refill day, b basket, pl place, k clearing, g picked bits, n finds ever, p {plant: n}}`. Rules first, UI below FORAGE_UI. Placeholders.
const Forage = {
  finds: {
    sunpetal: { name: 'Sunpetal', art: 'garden-sunpetal' }, dewleaf: { name: 'Dewleaf', art: 'garden-dewleaf' }, moonbell: { name: 'Moonbell', art: 'garden-moonbell' }, redberry: { name: 'Starberry', art: 'garden-starberry' },
    woodberry: { name: 'Berries', art: 'garden-berry' }, emberroot: { name: 'Emberroot', art: 'garden-emberroot' }, lotus: { name: 'Lotus', art: 'garden-lotus' }, skybloom: { name: 'Skybloom', art: 'garden-wishblossom' }
  },
  grows: { garden: ['sunpetal', 'sunpetal', 'dewleaf', 'dewleaf', 'redberry'], grove: ['moonbell', 'moonbell', 'woodberry', 'woodberry', 'redberry', 'dewleaf'], fortress: ['emberroot', 'emberroot', 'emberroot', 'redberry', 'sunpetal'], bay: ['lotus', 'lotus', 'lotus', 'moonbell', 'woodberry'], spire: ['skybloom', 'skybloom', 'skybloom', 'moonbell', 'sunpetal'],
    snow: ['redberry', 'redberry', 'redberry', 'moonbell', 'dewleaf'], oasis: ['sunpetal', 'sunpetal', 'emberroot', 'emberroot', 'lotus'], crystal: ['moonbell', 'moonbell', 'lotus', 'skybloom', 'dewleaf'], roost: ['emberroot', 'emberroot', 'skybloom', 'sunpetal', 'woodberry'], star: ['skybloom', 'skybloom', 'skybloom', 'moonbell', 'moonbell'] },
  daily: 20, most: 40, each: 7, twin: .12,
  // where things grow, in 1024 x 1536 units (the clearing is mirrored every other time): the garden's lawn, elsewhere round the stone circle
  lawn: [[190, 640], [400, 610], [640, 620], [830, 660], [270, 770], [520, 740], [740, 790], [170, 900], [410, 900], [620, 920], [840, 930], [260, 1040], [270, 1160], [800, 1060]],
  ring: [[120, 895], [280, 868], [512, 850], [745, 868], [905, 895], [80, 1000], [945, 1010], [75, 1110], [950, 1120], [190, 1190], [835, 1190], [240, 1260]],
  spots(pl) { return pl === 'garden' ? this.lawn : this.ring; }, top(pl) { return pl === 'garden' ? 590 : 840; },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  left(s, now = Date.now()) { const v = s.walk; return v ? Math.min(this.most, v.b + Math.max(0, this.day(now) - v.d) * this.daily) : this.daily; },
  state(s, now = Date.now()) { const v = s.walk ??= { d: this.day(now), b: this.daily, pl: 'garden', k: 0, g: 0, n: 0 }, b = this.left(s, now); if (this.day(now) > v.d) { v.d = this.day(now); v.b = b; } return v; },
  // the seven finds of this clearing: [{id, x, y, got}]
  clearing(v) {
    const h = i => this.hash('fg' + v.pl + v.k + '#' + i), sp = this.spots(v.pl).map((p, i) => [p, h('s' + i)]).sort((a, b) => a[1] - b[1]).slice(0, this.each).map(x => x[0]).sort((a, b) => a[1] - b[1]), l = this.grows[v.pl];
    return sp.map(([x, y], i) => ({ id: l[h(i) % l.length], x: v.k % 2 ? 1024 - x : x, y, got: !!(v.g >> i & 1) }));
  },
  done(v) { return v.g === (1 << this.each) - 1; },
  plants(s, w) { return w ? this.state(s).p ??= {} : s.walk?.p || {}; },
  have(s, id) { return id === 'woodberry' ? s.garden?.store?.berry || 0 : this.plants(s)[id] || 0; },
  add(s, id, n) { if (id === 'woodberry') return Garden.put(s, 'berry', n); const p = this.plants(s, true); p[id] = Math.min(1e6, (p[id] || 0) + n); },
  // The dyes left the game on 2026-12-31: plants already gathered stay hers, every jar (also the ones on a gown) comes back as material, by letter.
  refund(s, now = Date.now()) {
    const y = s.dyes; if (y === undefined) return; delete s.dyes; if (!y || typeof y !== 'object') return; const int = n => Number.isSafeInteger(n) && n > 0 ? n : 0;
    for (const [id, n] of Object.entries(y.f || {})) if (this.finds[id] && int(n)) this.add(s, id, n);
    const jars = Object.values(y.d || {}).reduce((a, n) => a + int(n), 0) + Object.values(y.on || {}).reduce((a, o) => a + (Array.isArray(o) ? o[1] ? 1 : 6 : 0), 0);
    if (jars) WonderGear.mailGift(s, { title: 'For your dyes', from: 'Sky Garden Post', text: 'There are no dyes any more. Your gowns have their own colours again, and this is for every jar you made.', items: { awakenCore: Math.min(9999, jars), ascendShard: Math.min(9999, Math.ceil(jars / 4)) } }, now);
  },
  pick(s, i, now = Date.now(), rng = Math.random) {
    const v = this.state(s, now), c = this.clearing(v)[i]; if (!c || c.got || v.b < 1) return null; v.b--; v.g |= 1 << i; v.n = Math.min(1e6, v.n + 1); const n = rng() < this.twin ? 2 : 1; this.add(s, c.id, n);
    const out = { id: c.id, n }; if (this.done(v)) { const l = this.grows[v.pl]; out.gift = l[this.hash('fgg' + v.pl + v.k) % l.length]; this.add(s, out.gift, 1); } return out;
  },
  next(s, now = Date.now()) { const v = this.state(s, now); v.k = (v.k + 1) % 1e6; v.g = 0; },
  go(s, pl, now = Date.now()) { const v = this.state(s, now); if (!this.grows[pl] || v.pl === pl) return false; v.pl = pl; v.k = (v.k + 1) % 1e6; v.g = 0; return true; },
  where(id) { return Object.keys(this.grows).filter(p => this.grows[p].includes(id)); },
  valid(v) { const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b; return v === undefined || !!v && typeof v === 'object' && int(v.d, 0, 1e6) && int(v.b, 0, this.most) && v.pl in this.grows && int(v.k, 0, 1e6) && int(v.g, 0, 127) && int(v.n, 0, 1e6) && (v.p === undefined || !!v.p && typeof v.p === 'object' && !Array.isArray(v.p) && Object.entries(v.p).every(([k, n]) => k in this.finds && int(n, 0, 1e6))); }
};
if (typeof globalThis !== 'undefined') globalThis.Forage = Forage;

// FORAGE_UI ---------------------------------------------------------------------------------------------------------
function walkOpen() { go('walk'); }
function wkMate() { const v = ydState(), k = Yard.hash('wk' + v.d) % 4; return v.r[k]; }
function wkBg(p) { return p.id === 'garden' ? artPath('garden-bg') : artPath(p.art); }   // the garden's own wide lawn, not the terrace of the home screen
function wkArt(id) { return `<span class="wk-pl"><img src="${artPath(Forage.finds[id].art)}" alt="${Forage.finds[id].name}" draggable="false"></span>`; }
// The clearing fills the whole window and slides under the finger (2026-12-31); a tap on a plant picks it at once, she and the neighbour stand and wait.
const WK_ME = [596, 1236], WK_MATE = [448, 1262]; let wkX = null, wkKey = '';
function showWalk() {
  const v = Forage.state(S), P = PLACES.find(p => p.id === v.pl) || PLACES[0], c = Forage.clearing(v), done = Forage.done(v), mate = wkMate(), m = $('#main'), W = document.body.clientWidth || 1376, H = m.clientHeight || 925, u = Math.max(W / 1024, H / 1536, .56), view = document.querySelector('.wk-view'), key = v.pl + v.k + W;
  if (view) wkX = [view.scrollLeft, view.scrollTop]; if (key !== wkKey) wkX = null; wkKey = key; const at = (x, y, w, z = 0) => `left:${(x / 10.24).toFixed(2)}%;top:${(y / 15.36).toFixed(2)}%;width:${w}px;z-index:${z || Math.round(y)}`, big = Math.min(158 * u, Math.max(84, Math.min(W, H) * .15));
  m.innerHTML = `<section class="gfl-room wk-room" style="--u:${Math.min(u, 1).toFixed(4)}px;--land:none"><div class="gfl-view wk-view" style="height:${H + 44}px"><div class="gfl-map yl-map" style="width:${Math.round(u * 1024)}px;height:${Math.round(u * 1536)}px"><div class="wk-land${v.k % 2 ? ' fl' : ''}" style="background-image:url('${wkBg(P)}')"></div>
    ${c.map((x, i) => x.got ? '' : `<button class="gfl-o wk-p" data-i="${i}" aria-label="${Forage.finds[x.id].name}" style="${at(x.x, x.y, Math.round(big * (.8 + (x.y - Forage.top(v.pl)) / (1240 - Forage.top(v.pl)) * .3)))}" onclick="wkPick(${i})">${denPlain}<i class="wk-tuft"></i>${wkArt(x.id)}</button>`).join('')}
    ${mate ? `<span class="gfl-o" style="${at(...WK_MATE, Math.round(big * 1.1))}"><img src="${ydFig(mate)}" alt=""></span><span class="yl-rb" style="${at(WK_MATE[0], WK_MATE[1], 0, 1900).replace('width:0px;', '')};margin-top:${-Math.round(big * 1.1 * 1.62)}px"><b>${ydName(mate)} <small>${ydTag(mate)}</small></b></span>` : ''}<span class="gfl-o" style="${at(...WK_ME, Math.round(big * 1.35))}"><img src="${pcHeroFig()}" alt=""></span></div></div>
   <div class="gfl-top"><button data-back aria-label="Back" onclick="wkX=null;go('yard')">‹</button></div>
   <div class="gfl-foot"><div class="gfl-low"><span class="kit-tag wk-left"><img src="${artPath('yard-f-basket')}" alt=""><b id="wkLeft">${v.b}</b></span></div><div class="gfl-bar"><button onclick="wkPlaces()">${denPlain}<img src="${artPath('place-map')}" alt=""><span>Places</span></button><button onclick="wkNext()" data-pic="renew">${denPlain}<span>${done ? 'Walk on' : 'New path'}</span></button><button onclick="wkHave()">${denPlain}<img src="${artPath('garden-moonbell')}" alt=""><span>Plants</span></button><button onclick="wkCook()" data-pic="bowl">${denPlain}<span>Cook</span></button><button onclick="wkRules()" data-pic="book">${denPlain}<span>Rules</span></button></div></div></section>`;
  const q = document.querySelector('.wk-view'); if (q) { if (!wkX) wkX = [u * 512 - W / 2, Math.min(u * 1536 - H, Math.max(0, u * 1262 - H * (W <= 560 ? .71 : .8)))]; q.scrollLeft = wkX[0]; q.scrollTop = wkX[1]; }
}
function wkPlaces() { const L = level(), v = Forage.state(S); popup(`<div class="gd-pop gfl-pop"><h2>Where to?</h2><div class="wk-pg">${PLACES.map(p => { const lock = !window.WOW_NO_GATE && L < p.lv; return `<button class="${p.id === v.pl ? 'on' : ''}${lock ? ' lk' : ''}" onclick="wkGo('${p.id}')" aria-label="${p.name}">${denPlain}<i style="background-image:url('${wkBg(p)}')"></i><b>${p.name}</b><small>${lock ? `${wico('lock')}Lv. ${p.lv}` : [...new Set(Forage.grows[p.id])].map(id => `<img src="${artPath(Forage.finds[id].art)}" alt="">`).join('')}</small></button>`; }).join('')}</div></div>`); }
function wkHave() { const f = Object.fromEntries(Object.keys(Forage.finds).map(id => [id, Forage.have(S, id)])); popup(`<div class="gd-pop gfl-pop"><h2>Your plants</h2><div class="gfl-tiles">${Object.entries(Forage.finds).map(([id, x]) => `<span class="gfl-q ${f[id] ? 'ok' : ''}"><img src="${artPath(x.art)}" alt="${x.name}"><b>${fmt(f[id] || 0)}</b></span>`).join('')}</div><p>Cook with them in your garden.</p></div>`); }
function wkCook() { gardenTab = 'cook'; go('garden'); }
function wkRules() { howPop('The Walk', [[howPic('garden-moonbell'), 'Pick what grows', 'Every place has its own plants.'], [howPic('yard-f-basket'), `${Forage.daily} finds a day`, `Up to ${Forage.most} wait for you if you skip a day.`], [howPic('garden-d-starpie'), 'Cook with them', 'Dishes make you stronger for two hours.']], 'A neighbour comes along: one extra find for every finished clearing.'); }
function wkPick(i) {
  const v = Forage.state(S), c = Forage.clearing(v)[i]; if (!c || c.got) return; if (v.b < 1) return toast(`The basket is full. Room again in ${sureTime((Forage.day() + 1) * 864e5 - Date.now())}.`);
  const r = Forage.pick(S, i); if (!r) return; if (typeof trailTick === 'function') trailTick('walk'); save(); wowSfx?.('star'); const el = document.querySelector(`.wk-p[data-i="${i}"]`), at = (x, y) => `left:${x / 10.24}%;top:${y / 15.36}%;z-index:2500`;
  ylUp(c.x, c.y - 70, artPath(Forage.finds[r.id].art), '+' + r.n); if (r.gift) ylUp(WK_MATE[0], WK_MATE[1] - 210, artPath(Forage.finds[r.gift].art), '+1'); ylFly(document.querySelector('.wk-room .yl-map'), at); if (el) { el.classList.add('got'); el.disabled = true; }
  const n = document.querySelector('#wkLeft'); if (n) n.textContent = S.walk.b; if (r.gift || !S.walk.b) setTimeout(() => { if (screen === 'walk') showWalk(); }, 900);
}
function wkNext() { Forage.next(S); wkEnter(); }
function wkGo(id) { const p = PLACES.find(x => x.id === id); if (!window.WOW_NO_GATE && level() < p.lv) return toast(`${p.name} opens at Lv. ${p.lv}. You are Lv. ${level()}.`); $('#modal').close?.(); if (Forage.go(S, id)) wkEnter(); }
function wkEnter() { wkX = null; save(); showWalk(); }
