'use strict';
// Holiday fair (2026-12-26, user: "seasonal events with tasks of their own"; and: content for creativity, not only for power). Every holiday of the Holiday
// Shop calendar (season.js) has its own fair: a picture at dusk that grows bright with every light hung on it.
// - Three tasks a UTC day out of the holiday's seven (`kinds[].tasks`, counted by trailTick). Each finished one gives a light; she picks its colour and the
//   place on the picture. All three done: a friend (AI, labelled) hangs one too. Lights wait, nothing is lost on a missed day.
// - `goals` = presents by the number of lights: the holiday's avatar frame and chat bubble (the free theme line), materials, prisms. What was reached and not
//   opened comes by mail when the holiday ends, and the picture with her lights stays in the festival album (`al`).
// - Holidays may overlap (February): each has its own picture and counts at the same time.
// Optional save `S.hol {e:{id:{y, d, c{}, t[], w, l[[x, y, colour, who?]], g[]}}, al[[id, year, lights]]}`. Rules first, UI below HOLIDAY_UI. Placeholders.
const Holiday = {
  perDay: 3, maxLights: 80, albumMax: 12,
  tasksOf: { dungeon: [5, "go('dungeons')"], flower: [3, "socialOpen('Friends')"], harvest: [4, "go('garden')", 'garden'], fish: [3, "go('fishing')", 'fishing'], quiz: [2, "quizOpen('season')"], allyhelp: [2, "allyHelpOpen('board','season')"], expdun: [1, "go('expLobby')"] },   // key: goal, opener, Level road id
  keys: ['dungeon', 'flower', 'harvest', 'fish', 'quiz', 'allyhelp', 'expdun'],
  // theme = frame / bubble, shape of a light, colours, picture (when the holiday has none of its own), task names in the order of `keys`
  kinds: {
    xmas: { theme: 'holly', shape: 'star', cols: ['#ffd76a', '#ff8a7a', '#8fe0a0', '#a9d4ff'], tasks: ['Guard the gift sleigh', 'Send winter wishes to friends', 'Bring food for the feast', 'Go ice fishing', 'Solve fireside riddles', "Be a friend's secret helper", 'Walk the snowy forest'] },
    icefest: { theme: 'northlight', shape: 'lantern', cols: ['#ffe3a0', '#8fe6ff', '#c9b0ff', '#a6f0d0'], tasks: ['Bring ice from the guardians', 'Invite friends to the ice', 'Pick berries for hot tea', 'Look under the ice', 'Read the lantern riddles', "Carry a friend's lantern", 'Skate through the forest'] },
    lunar: { theme: 'lantern', shape: 'lantern', cols: ['#ff7a5a', '#ffd060', '#ff9ec0', '#ffb04a'], tasks: ['Chase the old year away', 'Send lucky wishes', 'Gather filling for dumplings', 'Catch the fish of luck', 'Guess the lantern riddles', 'Help carry the lion', 'Walk the lantern path'] },
    carnival: { theme: 'carnival', shape: 'spark', cols: ['#ffd060', '#ff8ad0', '#8ae0e6', '#c39bff'], tasks: ['Unmask the guardians', 'Throw flowers from the float', 'Bring sweets for the parade', 'Take a boat over the lake', 'Guess who is behind the mask', "Join a friend's dance", 'Lead the parade'] },
    valentine: { theme: 'rose', shape: 'heart', cols: ['#ff7fa8', '#ffc0d4', '#ffd98a', '#e6a0ff'], tasks: ['Win back the stolen hearts', 'Give flowers', 'Pick berries for chocolates', 'Spend a quiet hour at the lake', 'Read sweet riddles', 'Stand by a friend', 'Take a walk for two'] },
    clover: { theme: 'foxwood', shape: 'spark', pic: 'place-grove', cols: ['#a6f08a', '#ffd76a', '#8fe6c0', '#fff0a0'], tasks: ['Find the hidden gold', 'Share your luck', 'Look for four leaves', 'Catch a lucky fish', 'Outwit the little folk', 'Bring luck to a friend', 'Follow the rainbow'] },
    easter: { theme: 'bunny', shape: 'spark', pic: 'place-grove', cols: ['#ffd98a', '#ffb0cc', '#b0e6ff', '#c8f0a0'], tasks: ['Find the hidden eggs', 'Give spring flowers', 'Feed the bunnies', 'Look for eggs at the lake', 'Crack egg riddles', "Fill a friend's basket", 'Search the forest nests'] },
    sakura: { theme: 'sakura', shape: 'lantern', pic: 'sunny-garden', cols: ['#ffb8d4', '#ffe0a0', '#d8c0ff', '#ffffff'], tasks: ['Guard the blossom tree', 'Send petals to friends', 'Pack a picnic', 'Fish among the petals', 'Read poems and riddles', 'Hold the picnic place', 'Walk under the blossoms'] },
    summer: { theme: 'seaside', shape: 'lantern', pic: 'place-bay', cols: ['#ffd76a', '#7fe6f0', '#ff9a7a', '#fff0b0'], tasks: ['Win back the beach', 'Send holiday cards', 'Bring fruit to the shore', 'Fish from the pier', 'Play beach riddles', "Build a friend's sandcastle", 'Rest in the shade'] },
    harvest: { theme: 'harvest', shape: 'lantern', pic: 'place-fortress', cols: ['#ffc060', '#ff9a5a', '#ffe59a', '#d8a0ff'], tasks: ['Guard the full barns', 'Invite friends to the table', 'Bring in the harvest', 'Fish by moonlight', 'Riddles by the fire', "Help in a friend's field", 'Gather mushrooms'] },
    halloween: { theme: 'pumpkin', shape: 'lantern', pic: 'place-grove', cols: ['#ffa040', '#c08aff', '#9af08a', '#ffe08a'], tasks: ['Scare the guardians', 'Treats for friends', 'Pick the biggest pumpkin', 'Fish in the fog', 'Spooky riddles', 'Walk a friend home', 'Cross the dark forest'] }
  },
  goals: [{ at: 3, deco: 'frame' }, { at: 7, gold: 5000, items: { chest1: 3 } }, { at: 12, deco: 'bubble' }, { at: 18, prisms: 40, items: { chest2: 1 } }, { at: 24, pearls: 2000, items: { chest3: 1 } }],
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return h >>> 0; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  event(id) { return Season.events.find(e => e.id === id); },
  year(id, now = Date.now()) { return new Date(Season.start(this.event(id), now)).getUTCFullYear(); },
  running(now = Date.now()) { return typeof Season === 'undefined' ? [] : Season.active(now).filter(e => this.kinds[e.id]).map(e => e.id); },
  // her fair of a running holiday (read only; `state` writes it)
  peek(s, id, now = Date.now()) { const v = s.hol?.e?.[id], y = this.year(id, now), d = this.day(now), x = v && v.y === y ? v : { y, d, c: {}, t: [], w: 0, l: [], g: [] }; return x.d === d ? x : { ...x, d, c: {}, t: [] }; },
  state(s, id, now = Date.now()) { s.hol ??= {}; s.hol.e ??= {}; return s.hol.e[id] = this.peek(s, id, now); },
  tasks(s, id, now = Date.now()) {
    const U = globalThis.Unlocks, v = this.peek(s, id, now), d = this.day(now), K = this.kinds[id], ok = k => { const u = this.tasksOf[k][2]; return !u || !U || globalThis.WOW_NO_GATE || U.open(s, u); };
    return this.keys.map((k, i) => [k, i]).filter(x => ok(x[0])).sort((a, b) => this.hash('hq' + id + d + a[0]) - this.hash('hq' + id + d + b[0])).slice(0, this.perDay).map(([key, i]) => { const [goal, go] = this.tasksOf[key], done = v.t.includes(key); return { key, name: K.tasks[i], goal, go, done, n: done ? goal : Math.min(goal, v.c[key] || 0) }; });
  },
  on(s) { const U = globalThis.Unlocks; return !U || globalThis.WOW_NO_GATE || U.open(s, 'season'); },
  tick(s, key, n = 1, now = Date.now()) {
    if (!(n > 0) || !this.tasksOf[key] || !this.on(s)) return;
    for (const id of this.running(now)) {
      const t = this.tasks(s, id, now).find(x => x.key === key); if (!t || t.done) continue; const v = this.state(s, id, now);
      v.c[key] = Math.min(9999, (v.c[key] || 0) + Math.floor(n)); if (v.c[key] < t.goal) continue;
      v.t.push(key); v.w++; if (v.t.length === this.perDay) this.friend(s, id, v);
    }
  },
  friend(s, id, v) {
    const all = globalThis.WonderGear?.socialFolk || []; if (!all.length || v.l.length >= this.maxLights) return; const h = this.hash('hf' + id + v.d), f = (s.social?.friends || []).filter(x => all.some(a => a.id === x)), who = f.length ? f[h % f.length] : all[h % all.length].id;
    v.l.push([8 + (h >>> 3) % 85, 6 + (h >>> 11) % 60, (h >>> 19) % 4, who]);
  },
  hang(s, id, x, y, c, now = Date.now()) {
    if (!this.running(now).includes(id)) return false; const v = this.state(s, id, now), k = n => Math.round(Math.max(2, Math.min(98, n)) * 10) / 10; if (!(v.w > 0) || !(x >= 0) || !(y >= 0) || ![0, 1, 2, 3].includes(c) || v.l.length >= this.maxLights) return false;
    v.w--; v.l.push([k(x), k(y), c]); return true;
  },
  bright(n) { return Math.min(1, n / this.goals[this.goals.length - 1].at); },
  ready(s, id, i, now = Date.now()) { const v = this.peek(s, id, now); return !!this.goals[i] && v.l.length >= this.goals[i].at && !v.g.includes(i); },
  gift(s, id, i) {
    const g = this.goals[i], W = globalThis.WonderGear; s.gold = (s.gold || 0) + (g.gold || 0); s.scales = (s.scales || 0) + (g.prisms || 0); s.pearls = (s.pearls || 0) + (g.pearls || 0); for (const [k, n] of Object.entries(g.items || {})) W.bagAdd(s, k, n);
    if (g.deco) { const v = W.supremeState(s), st = W.decoKinds[g.deco].store, t = this.kinds[id].theme; v[st][t] = (v[st][t] || 0) + 1; if (!v[g.deco]) v[g.deco] = t; W.supremePack(s, v); }
    return g;
  },
  open(s, id, i, now = Date.now()) { if (!this.running(now).includes(id) || !this.ready(s, id, i, now)) return null; this.state(s, id, now).g.push(i); return this.gift(s, id, i); },
  // holidays that are over: presents reached and not opened are given, the picture goes into the album
  roll(s, now = Date.now()) {
    const e = s.hol?.e; if (!e) return []; const out = [], run = this.running(now);
    for (const [id, v] of Object.entries(e)) {
      if (run.includes(id) && v.y === this.year(id, now)) continue; delete e[id]; const got = this.goals.map((g, i) => i).filter(i => v.l.length >= this.goals[i].at && !v.g.includes(i)); got.forEach(i => this.gift(s, id, i));
      if (v.l.length) s.hol.al = [...(s.hol.al || []), [id, v.y, v.l.map(x => x.slice(0, 3))]].slice(-this.albumMax); out.push({ id, got: got.map(i => this.goals[i]) });
    }
    return out;
  },
  due(s, now = Date.now()) { return this.running(now).some(id => this.peek(s, id, now).w > 0 || this.goals.some((g, i) => this.ready(s, id, i, now))); },
  valid(v) {
    if (v === undefined) return true; const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
    const lights = l => Array.isArray(l) && l.length <= this.maxLights && l.every(x => Array.isArray(x) && (x.length === 3 || x.length === 4 && typeof x[3] === 'string' && x[3].length <= 24) && x[0] >= 0 && x[0] <= 100 && x[1] >= 0 && x[1] <= 100 && int(x[2], 3));
    return obj(v) && (v.e === undefined || obj(v.e) && Object.entries(v.e).every(([id, x]) => !!this.kinds[id] && obj(x) && int(x.y, 9999) && int(x.d, 1e6) && obj(x.c) && Object.entries(x.c).every(([k, n]) => !!this.tasksOf[k] && int(n, 9999)) && Array.isArray(x.t) && x.t.length <= this.perDay && x.t.every(k => !!this.tasksOf[k]) && int(x.w, 200) && lights(x.l) && Array.isArray(x.g) && new Set(x.g).size === x.g.length && x.g.every(i => int(i, this.goals.length - 1))))
      && (v.al === undefined || Array.isArray(v.al) && v.al.length <= this.albumMax && v.al.every(x => Array.isArray(x) && x.length === 3 && !!this.kinds[x[0]] && int(x[1], 9999) && lights(x[2])));
  }
};
if (typeof globalThis !== 'undefined') globalThis.Holiday = Holiday;

// HOLIDAY_UI -------------------------------------------------------------------------------------------------------
let fairCol = 0, fairView = 'fair';
const FAIR_SHAPES = { star: 'M12 1l3 7.6 8 .6-6.2 5.2 2 7.9L12 18l-6.8 4.3 2-7.900L1 9.200l8-.6z', lantern: 'M9 2h6v2h-6zM7 4h10l3 5v5l-3 5H7l-3-5V9zM10 19h4v4h-4z', spark: 'M12 0l2.6 9.400L24 12l-9.4 2.600L12 24l-2.6-9.400L0 12l9.4-2.600z', heart: 'M12 22C4 16 1 12 1 7.500A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 11 2.500C23 12 20 16 12 22z' };
function fairPicture(id) { return Holiday.event(id).items.length ? artPath('season-' + id) : (Holiday.kinds[id].pic === 'sunny-garden' ? 'assets/sunny-garden.webp' : artPath(Holiday.kinds[id].pic)); }
function fairLight(K, l) { return `<i class="fair-light" style="left:${l[0]}%;top:${l[1]}%;--c:${K.cols[l[2]]}"${l[3] ? ` title="${esc(folk(l[3])?.name || '')} AI"` : ''}><svg viewBox="0 0 24 24"><path d="${FAIR_SHAPES[K.shape]}"/></svg></i>`; }
function fairPic(id, lights, tap = false) { const K = Holiday.kinds[id]; return `<div class="fair-pic${tap ? ' tap' : ''}" ${tap ? `onclick="fairHang(event,'${id}')"` : ''}><img src="${fairPicture(id)}" alt=""><span class="fair-dusk" style="opacity:${(.62 * (1 - Holiday.bright(lights.length))).toFixed(2)}"></span>${lights.map(l => fairLight(K, l)).join('')}</div>`; }
function fairGiftPic(id, g) { const t = Holiday.kinds[id].theme; return g.deco === 'frame' ? frameArt(t, true, 'fair-frame') : g.deco === 'bubble' ? `<span class="fair-bub">${bubbleArt(t, 'Hi!')}</span>` : g.prisms ? `<img src="${artPath('ui-prism')}" alt="">` : bagIcon(Object.keys(g.items)[0]); }
function fairGiftName(id, g) { const n = WonderGear.frameById[Holiday.kinds[id].theme].name; return g.deco ? n + (g.deco === 'frame' ? ' avatar frame' : ' chat bubble') : [g.gold ? fmt(g.gold) + ' gold' : '', g.prisms ? g.prisms + ' prisms' : '', g.pearls ? fmt(g.pearls) + ' Moon Pearls' : '', ...Object.entries(g.items || {}).map(([k, c]) => WonderGear.bagItemById[k].name + ' ×' + c)].filter(Boolean).join(', '); }
function fairHtml(id) {
  const H = Holiday, v = H.peek(S, id), K = H.kinds[id], n = v.l.length, top = H.goals[H.goals.length - 1].at, friend = [...v.l].reverse().find(l => l[3]); bagArtVars?.();
  const say = v.w > 0 ? `<b>${v.w} light${v.w === 1 ? '' : 's'} to hang.</b> Pick a colour, then tap the picture.` : n ? `${n} light${n === 1 ? '' : 's'} so far.${friend ? ` ${esc(folk(friend[3])?.name || '')} <small>AI</small> hung one too!` : ''}` : 'It is getting dark at the fair. Light it up!';
  return `${fairPic(id, v.l, v.w > 0)}
    <div class="fair-say"><p>${say}</p>${v.w > 0 ? `<div class="fair-cols">${K.cols.map((c, i) => `<button class="${i === fairCol ? 'on' : ''}" style="--c:${c}" aria-label="Colour ${i + 1}" onclick="fairCol=${i};showSeason()">${denPlain}<svg viewBox="0 0 24 24"><path d="${FAIR_SHAPES[K.shape]}"/></svg></button>`).join('')}</div>` : ''}</div>
    <div class="fair-gifts"><span class="fair-line"><i style="width:${Math.min(100, n / top * 100)}%"></i></span>${H.goals.map((g, i) => { const got = v.g.includes(i), rd = H.ready(S, id, i); return `<button class="${got ? 'got' : rd ? 'ready' : ''}" onclick="fairGift('${id}',${i})" aria-label="${esc(fairGiftName(id, g))}">${denPlain}<span>${fairGiftPic(id, g)}</span><b>${got ? '✓' : g.at}</b></button>`; }).join('')}</div>
    <h3 class="fair-h">Today at the fair</h3>
    <div class="fair-tasks">${H.tasks(S, id).map(t => `<div class="${t.done ? 'done' : ''}"><b>${t.name}</b><span class="glf-bar"><i style="width:${t.n / t.goal * 100}%"></i><em>${fairWhat(t.key, t.goal)} · ${t.n} / ${t.goal}</em></span>${t.done ? '<u>✓</u>' : `<button onclick="${t.go}">${denPlain}Go</button>`}</div>`).join('')}</div>
    <p class="fair-foot">Every task gives a light. All three: a friend brings one too.<br>Until ${sureDay(Season.ends(H.event(id)) - 1)}. Unopened presents come to you after the fair.</p>
    ${S.hol?.al?.length ? `<h3 class="fair-h">Festival album</h3><div class="fair-album">${[...S.hol.al].reverse().map(([k, y, l]) => `<figure>${fairPic(k, l)}<figcaption>${esc(H.event(k).name)} ${y}</figcaption></figure>`).join('')}</div>` : ''}`;
}
function fairWhat(key) { return { dungeon: 'Guardians', flower: 'Flowers to friends', harvest: 'Garden harvests', fish: 'Casts', quiz: 'Right answers', allyhelp: 'Friends helped', expdun: 'EXP Forest' }[key]; }
function fairHang(ev, id) {
  const box = ev.currentTarget?.getBoundingClientRect?.(); if (!box) return; const x = (ev.clientX - box.left) / box.width * 100, y = (ev.clientY - box.top) / box.height * 100;
  if (!Holiday.hang(S, id, x, y, fairCol)) return; save(); const room = $('.hol-room'), top = room?.scrollTop || 0; showSeason(); const r2 = $('.hol-room'); if (r2) r2.scrollTop = top;
  const all = document.querySelectorAll?.('.fair-pic:first-of-type .fair-light'), last = all?.[all.length - 1]; last?.classList?.add('new');
}
function fairGift(id, i) {
  const H = Holiday, g = H.goals[i], v = H.peek(S, id), name = fairGiftName(id, g);
  if (!H.ready(S, id, i)) { popup(`<div class="glf-pop fair-pop"><h2>${v.g.includes(i) ? 'Yours already' : `${g.at} lights`}</h2><span class="fair-big">${fairGiftPic(id, g)}</span><p>${esc(name)}</p>${v.g.includes(i) ? '' : `<p>${g.at - v.l.length} more to hang.</p>`}</div>`); return; }
  H.open(S, id, i); save(); showSeason();
  resultShow({ win: true, title: 'A present!', kicker: H.event(id).name, stars: null, body: g.deco ? `<span class="fair-big">${fairGiftPic(id, g)}</span><p>${esc(name)}</p>` : `<div class="bag-gains">${mustGains(g)}</div>`, buttons: g.deco ? [['Fashion', 'violet', "resultClose();go('fashion')"], ['Collect', 'gold', '']] : [['Collect', 'gold', '']] });
}
// on home and in the shop: a fair that is over
function fairRoll() {
  const out = Holiday.roll(S); if (!out.length) return; save(); const o = out.find(x => x.got.length); if (!o) return; bagArtVars?.();
  resultShow({ win: true, title: 'The fair is over', kicker: Holiday.event(o.id).name, stars: null, body: `<p>Your presents, and your picture is in the festival album:</p><ul class="fair-over">${o.got.map(g => `<li>${esc(fairGiftName(o.id, g))}</li>`).join('')}</ul>`, buttons: [['Collect', 'gold', '']] });
}
