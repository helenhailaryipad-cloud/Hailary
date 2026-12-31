'use strict';
// The Walk (2026-12-26, user: "you walk through the forest and gather berries, metals; that was good grinding; but it all rests on mana, you cannot gather all the
// time"). The places of the World Map as clearings: seven finds each, she walks to what is tapped and picks it. Instead of mana a basket: `daily` finds a UTC day,
// up to `most` wait for her, so a missed day is not lost. A neighbour from the Yard comes along and gives one find for every finished clearing. The finds become dyes (dye.js).
// Optional save `S.walk {d last refill day, b basket, pl place, k clearing, g picked bits, n finds ever}`. Rules first, UI below FORAGE_UI. Placeholders.
const Forage = {
  finds: {
    sunpetal: { name: 'Sunpetal', art: 'garden-sunpetal' }, dewleaf: { name: 'Dewleaf', art: 'garden-dewleaf' }, moonbell: { name: 'Moonbell', art: 'garden-moonbell' }, redberry: { name: 'Starberry', art: 'garden-starberry' },
    woodberry: { name: 'Wood berries', art: 'garden-berry' }, emberroot: { name: 'Emberroot', art: 'garden-emberroot' }, lotus: { name: 'Lotus', art: 'garden-lotus' }, skybloom: { name: 'Skybloom', art: 'garden-wishblossom' }
  },
  grows: { garden: ['sunpetal', 'sunpetal', 'dewleaf', 'dewleaf', 'redberry'], grove: ['moonbell', 'moonbell', 'woodberry', 'woodberry', 'redberry', 'dewleaf'], fortress: ['emberroot', 'emberroot', 'emberroot', 'redberry', 'sunpetal'], bay: ['lotus', 'lotus', 'lotus', 'moonbell', 'woodberry'], spire: ['skybloom', 'skybloom', 'skybloom', 'moonbell', 'sunpetal'],
    snow: ['redberry', 'redberry', 'redberry', 'moonbell', 'dewleaf'], oasis: ['sunpetal', 'sunpetal', 'emberroot', 'emberroot', 'lotus'], crystal: ['moonbell', 'moonbell', 'lotus', 'skybloom', 'dewleaf'], roost: ['emberroot', 'emberroot', 'skybloom', 'sunpetal', 'woodberry'], star: ['skybloom', 'skybloom', 'skybloom', 'moonbell', 'moonbell'] },
  daily: 20, most: 40, each: 7, twin: .12,
  // where things grow, in 1024 x 1536 units (the clearing is mirrored every other time): the garden's lawn, elsewhere round the stone circle
  lawn: [[190, 640], [400, 610], [640, 620], [830, 660], [270, 770], [520, 740], [740, 790], [170, 900], [410, 900], [620, 920], [840, 930], [260, 1040], [500, 1060], [360, 1160], [600, 1130]],
  ring: [[120, 895], [280, 868], [512, 850], [745, 868], [905, 895], [80, 1000], [945, 1010], [75, 1110], [950, 1120], [190, 1190], [345, 1172], [512, 1192], [680, 1172], [835, 1190], [425, 1250]],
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
  add(s, id, n) { const f = Dyes.state(s).f; f[id] = Math.min(1e6, (f[id] || 0) + n); },
  pick(s, i, now = Date.now(), rng = Math.random) {
    const v = this.state(s, now), c = this.clearing(v)[i]; if (!c || c.got || v.b < 1) return null; v.b--; v.g |= 1 << i; v.n = Math.min(1e6, v.n + 1); const n = rng() < this.twin ? 2 : 1; this.add(s, c.id, n);
    const out = { id: c.id, n }; if (this.done(v)) { const l = this.grows[v.pl]; out.gift = l[this.hash('fgg' + v.pl + v.k) % l.length]; this.add(s, out.gift, 1); } return out;
  },
  next(s, now = Date.now()) { const v = this.state(s, now); v.k = (v.k + 1) % 1e6; v.g = 0; },
  go(s, pl, now = Date.now()) { const v = this.state(s, now); if (!this.grows[pl] || v.pl === pl) return false; v.pl = pl; v.k = (v.k + 1) % 1e6; v.g = 0; return true; },
  where(id) { return Object.keys(this.grows).filter(p => this.grows[p].includes(id)); },
  valid(v) { const int = (n, a, b) => Number.isSafeInteger(n) && n >= a && n <= b; return v === undefined || !!v && typeof v === 'object' && int(v.d, 0, 1e6) && int(v.b, 0, this.most) && v.pl in this.grows && int(v.k, 0, 1e6) && int(v.g, 0, 127) && int(v.n, 0, 1e6); }
};
if (typeof globalThis !== 'undefined') globalThis.Forage = Forage;

// FORAGE_UI ---------------------------------------------------------------------------------------------------------
let wkBusy = -1;
function walkOpen() { go('walk'); }
function wkMate() { const v = ydState(), k = Yard.hash('wk' + v.d) % 4; return v.r[k]; }
function wkBg(p) { return p.id === 'garden' ? artPath('garden-bg') : artPath(p.art); }   // the garden's own wide lawn, not the terrace of the home screen
function wkArt(id) { return `<span class="wk-pl"><img src="${artPath(Forage.finds[id].art)}" alt="${Forage.finds[id].name}" draggable="false"></span>`; }
function showWalk() {
  const v = Forage.state(S), left = v.b, P = PLACES.find(p => p.id === v.pl) || PLACES[0], c = Forage.clearing(v), done = Forage.done(v), mate = wkMate(), L = level(), bg = wkBg(P), f = Dyes.look(S).f;
  ydWalker('wk', 580, 1200); ydWalker('wc', 390, 1235);
  $('#main').innerHTML = `<section class="yd-page wk" style="--yd-bg:url('${bg}')"><div class="yd-top"><button class="yd-back" data-back aria-label="Back" onclick="go('yard')">‹</button><div class="yd-rib">${P.name}</div><button class="yd-q" aria-label="Rules" onclick="wkRules()">${denPlain}?</button></div>
    <div class="yd-map" id="ydMap" onclick="wkTap(event)"><div class="wk-bg${v.k % 2 ? ' fl' : ''}"></div>${c.map((x, i) => x.got ? '' : `<button class="wk-f" data-i="${i}" aria-label="${Forage.finds[x.id].name}" style="${ydPct(x.x, x.y)};z-index:${Math.round(x.y / 4)};--k:${(.74 + (x.y - Forage.top(v.pl)) / (1240 - Forage.top(v.pl)) * .4).toFixed(2)}" onclick="event.stopPropagation();wkPick(${i})">${denPlain}<i class="wk-tuft"></i>${wkArt(x.id)}</button>`).join('')}
      ${mate ? ydWalkFig('wc', ydFig(mate), 'mate', `<b class="wk-name">${ydName(mate)} <small>${ydTag(mate)}</small></b>`) : ''}${ydWalkFig('wk', pcHeroFig(), 'me')}</div>
    <div class="yd-panel"><div class="wk-head"><img src="${artPath('yard-f-basket')}" alt=""><div><b>${left ? `${left} finds left` : 'The basket is full'}</b><small>${left ? 'Tap a plant to pick it.' : `Room for ${Forage.daily} more in ${sureTime((Forage.day() + 1) * 864e5 - Date.now())}.`}</small></div><button class="den-gold" onclick="wkNext()" ${left ? '' : 'disabled'}>${denPlain}${done ? 'Walk on' : 'Other path'}</button></div>
      <div class="wk-have">${Object.keys(Forage.finds).map(id => `<span class="${f[id] ? '' : 'no'}">${wkArt(id)}<b>${f[id] || 0}</b></span>`).join('')}</div>
      <div class="yd-row wk-places">${PLACES.map(p => { const lock = !window.WOW_NO_GATE && L < p.lv; return `<button class="${p.id === v.pl ? 'on' : ''}" onclick="wkGo('${p.id}')" aria-label="${p.name}">${denPlain}<i style="background-image:url('${wkBg(p)}')"></i><small>${lock ? 'Lv. ' + p.lv : p.name.split(' ').pop()}</small></button>`; }).join('')}</div>
      <div class="yd-acts"><button onclick="dyesOpen('walk')">${denPlain}${dyeJar('violet')}Make dyes</button></div></div></section>`;
  ydResume();
}
function wkRules() { howPop('The Walk', [[howPic('garden-moonbell'), 'Pick what grows', 'Every place has its own plants.'], [howPic('yard-f-basket'), `${Forage.daily} finds a day`, `Up to ${Forage.most} wait for you if you skip a day.`], [dyeJar('rose'), 'Make dyes', 'Plants become colours for your gowns.']], 'A neighbour comes along: one extra find for every finished clearing.'); }
function wkTap(e) { const [x, y] = ydSpot(e); wkBusy = -1; wkWalk([Math.round(Math.max(70, Math.min(954, x))), Math.round(Math.max(Forage.top(S.walk.pl), Math.min(1290, y)))]); }
function wkWalk(to, done) { const w = ydW.wk; w.pace = 1.9; ydSend('wk', [to], done); const c = ydW.wc; if (c) { c.pace = 2.3; ydSend('wc', [[Math.max(70, Math.min(954, to[0] + (to[0] > ydNow(w)[0] ? -165 : 165))), Math.min(1300, to[1] + 26)]]); } }
function wkPick(i) {
  const v = Forage.state(S), c = Forage.clearing(v)[i]; if (!c || c.got) return; if (v.b < 1) return toast('The basket is full. Room again at 00:00 UTC.'); wkBusy = i; const key = v.pl + v.k;
  wkWalk([c.x + (ydNow(ydW.wk)[0] < c.x ? -64 : 64), c.y + 6], () => {
    if (screen !== 'walk' || wkBusy !== i || S.walk.pl + S.walk.k !== key) return; wkBusy = -1; const r = Forage.pick(S, i); if (!r) return; if (typeof trailTick === 'function') trailTick('walk'); save();
    const el = document.querySelector(`.wk-f[data-i="${i}"]`); if (el) { el.insertAdjacentHTML('beforeend', `<b class="wk-plus">+${r.n}</b>`); el.classList.add('got'); }
    setTimeout(() => { if (screen !== 'walk') return; showWalk(); if (r.gift) toast(`${ydName(wkMate())} found one too: +1 ${Forage.finds[r.gift].name}`); }, 520);
  });
}
function wkNext() { Forage.next(S); wkEnter(); }
function wkGo(id) { const p = PLACES.find(x => x.id === id); if (!window.WOW_NO_GATE && level() < p.lv) return toast(`${p.name} opens at Lv. ${p.lv}. You are Lv. ${level()}.`); if (Forage.go(S, id)) wkEnter(); }
function wkEnter() { wkBusy = -1; save(); for (const [k, x] of [['wk', 580], ['wc', 390]]) { const w = ydW[k]; if (w) { clearTimeout(w.tm); w.to = null; w.path = []; w.x = x; w.y = 1340; } } showWalk(); requestAnimationFrame(() => { if (screen === 'walk') wkWalk([600, 1180]); }); }
