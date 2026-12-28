'use strict';
// The guild castle (2026-12-26, stage 3 of docs/PLAN-WORLD.md; the owner chose the castle "with the golden gates and the wall, the whole guild is protected"):
// the guild as a place. Every page of the guild has its house in the courtyard; the members live there; by day it is sunny, from the evening on the sun sets
// (the player's own clock). Together they build six things, one after another, over some weeks: every deed of her day puts a load on her cart by itself
// (nothing from the bag), one tap brings it; the AI members carry theirs every day. A tale by the fire once a day. No power at all, nothing is lost on a missed day.
// Optional save `S.gyard {id, at, b built, c my loads for this one, cart, d, n loads of today, tale, tn, gift}`. Rules first, UI below GUILDYARD_UI. Placeholders.
const GuildYard = {
  builds: [
    { id: 'bell', name: 'Guild bell', per: 60, joy: 'It calls everybody to the fire.' }, { id: 'range', name: 'Archery range', per: 100, joy: 'Two targets and a patient straw man.' },
    { id: 'lion', name: 'Winged lion', per: 150, joy: 'He watches over the gate.' }, { id: 'balloon', name: 'Sky balloon', per: 210, joy: 'From up there you see every island.' },
    { id: 'carousel', name: 'Pegasus carousel', per: 280, joy: 'Everybody wants the front horse.' }, { id: 'ship', name: 'Guild skyship', per: 360, joy: 'Built by all of you.' }],
  carry: 12, dayMax: 20, cartMax: 60,   // loads: an AI member a day, her deeds of a day at most, waiting on the cart at most
  deeds: { dungeon: 1, expdun: 2, matdun: 1, realm: 1, gearhall: 1, harvest: 1, arena: 1, contest: 2, arcade: 2, guildhit: 2, guildwar: 2, quiz: 1, gather: 3, allyhelp: 2, cloudkill: 1, rally: 4, mirage: 3, gallop: 2, walk: 1, journey: 3, siege: 2, fish: 1, dish: 2 },
  gift: i => ({ gold: 5000 * (i + 1), coins: 100 * (i + 1), items: { ascendShard: 1 + Math.floor(i / 2), ['chest' + (i < 2 ? 2 : 3)]: 1 } }),
  daily: b => ({ gold: 1000 * b, coins: 10 * b, items: b > 3 ? { chest1: 1 } : {} }),
  tales: [
    ['The first feather', 'Long ago this rock was empty. A child found a golden feather here and planted it like a seed.', 'By morning there was a gate. A gate with nothing behind it! So the child built the rest.'],
    ['Why the gate is always open', 'Once a storm chased a small grey bird across the whole sky.', 'It knocked at every tower. Only here the gate stood open. The bird still sings on our roof at sunrise.'],
    ['The cook who could not cook', 'Our first cook burned everything, even the soup.', 'But everybody came to the table, because he laughed so much. The food got better. The laughing stayed.'],
    ['The lion made of stone', 'They say the winged lion once really flew, and carried lost children home.', 'Then he grew tired and sat down by our gate. He is not asleep. He is listening.'],
    ['A bridge of lanterns', 'One night the fog was so thick that nobody could find the castle.', 'So every member lit one lantern and stood in line on the clouds. The last ship came home along them.'],
    ['The smallest knight', 'She was too small for the armour and too small for the sword.', 'When the great door jammed, only she fitted through the window. Since then we have a small chair at the big table.'],
    ['The star in the telescope', 'The old stargazer saw the same star every night and waved to it.', 'One night the star waved back. It was a lantern on an island far away, and somebody just as curious.'],
    ['The dragon who was cold', 'A dragon landed in the courtyard, and everybody ran.', 'Only the baker stayed and gave him a blanket. That is why our oven never goes out.'],
    ['Two rivals', 'Two archers argued for ten years who was the better one.', 'Then a wolf came. One held the light, the other shot. They never counted points again.'],
    ['The missing bell', 'The bell vanished on a winter night. In the morning it hung in the valley, over a school that had none.', 'Nobody asked who took it. We simply cast a new one.'],
    ['The garden on the roof', 'Rain had washed the seeds away, all but one.', 'The gardener shared even that one, half for us, half for the neighbours. Do not ask how. It grew in both places.'],
    ['The map without an end', 'Our mapmaker drew until the paper was full, then he glued on more.', 'When he was asked where the world ends, he smiled: wherever you stop asking.'],
    ['The quiet hero', 'Every morning the steps were swept, and nobody knew by whom.', 'It was the strongest warrior of all. He said: anyone can fight, but who thinks of the steps?'],
    ['What the wind said', 'The wind visits every castle, and it tells each one a secret.', 'Ours was short: whoever comes in alone must never go out alone.']],
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  state(s, now = Date.now()) {
    const id = s.guild?.id; if (!id) return null;
    if (!s.gyard || s.gyard.id !== id) s.gyard = { id, at: now, b: id === 'own' ? 0 : 1, c: 0, cart: 0, d: 0, n: 0 };   // an older guild has its bell already
    return s.gyard;
  },
  project(v) { return this.builds[v.b] || null; },
  heads(s) { return (s.guild?.members?.length || 0) + 1; },
  goal(s, v) { const p = this.project(v); return p ? p.per * this.heads(s) : 0; },
  theirs(s, v, now = Date.now()) { return Math.floor((this.heads(s) - 1) * this.carry * Math.max(0, now - v.at) / 864e5); },
  sum(s, v, now = Date.now()) { return Math.min(this.goal(s, v), v.c + this.theirs(s, v, now)); },
  full(s, v, now = Date.now()) { return !!this.project(v) && this.sum(s, v, now) >= this.goal(s, v); },
  // her deeds load the cart by themselves
  tick(s, key, n = 1, now = Date.now()) {
    const w = this.deeds[key]; if (!w || !(n > 0) || !s.guild) return 0; const v = this.state(s, now), d = this.day(now); if (v.d !== d) { v.d = d; v.n = 0; }
    const add = Math.max(0, Math.min(w * Math.min(20, Math.floor(n)), this.dayMax - v.n, this.cartMax - v.cart)); v.n += add; v.cart += add; return add;
  },
  bring(s, now = Date.now()) {
    const v = this.state(s, now); if (!v || !v.cart || !this.project(v) || this.full(s, v, now)) return 0; const n = v.cart; v.cart = 0; v.c += n;
    s.guild.contrib = (s.guild.contrib || 0) + n * 2; s.guild.coins = (s.guild.coins || 0) + n; return n;
  },
  pay(s, g) { s.gold = (s.gold || 0) + g.gold; s.scales = (s.scales || 0) + (g.prisms || 0); s.guild.coins = (s.guild.coins || 0) + g.coins; for (const [id, n] of Object.entries(g.items)) globalThis.WonderGear?.bagAdd?.(s, id, n); return g; },
  open(s, now = Date.now()) { const v = this.state(s, now); if (!v || !this.full(s, v, now)) return null; const i = v.b, p = this.builds[i]; v.b++; v.c = 0; v.at = now; return { build: p, ...this.pay(s, this.gift(i)) }; },
  giftReady(s, now = Date.now()) { const v = this.state(s, now); return !!v && v.b > 0 && v.gift !== this.day(now); },
  takeGift(s, now = Date.now()) { if (!this.giftReady(s, now)) return null; const v = s.gyard; v.gift = this.day(now); return this.pay(s, this.daily(v.b)); },
  tale(s, now = Date.now()) { const v = this.state(s, now), n = v.tale === this.day(now) ? (v.tn || 1) - 1 : v.tn || 0, m = s.guild.members || []; return { t: this.tales[n % this.tales.length], n: n % this.tales.length + 1, who: m.length ? m[this.day(now) % m.length] : null, heard: v.tale === this.day(now) }; },
  hear(s, now = Date.now()) { const v = this.state(s, now); if (!v || v.tale === this.day(now)) return null; v.tale = this.day(now); v.tn = (v.tn || 0) % 9999 + 1; s.guild.contrib = (s.guild.contrib || 0) + 20; s.guild.coins = (s.guild.coins || 0) + 10; return { contrib: 20, coins: 10 }; },
  canBring(s, now = Date.now()) { const v = s.guild && this.state(s, now); return !!v && v.cart > 0 && !!this.project(v) && !this.full(s, v, now); },
  due(s, now = Date.now()) { if (!s.guild) return false; const v = this.state(s, now); return this.canBring(s, now) || this.full(s, v, now) || this.giftReady(s, now) || v.tale !== this.day(now); },
  evening(now = Date.now()) { const h = new Date(now).getHours(); return h >= 19 || h < 7; },
  valid(v) {
    const int = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max, opt = (n, max) => n === undefined || int(n, max);
    return v === undefined || !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.id === 'string' && v.id.length <= 24 && int(v.at, 1e15) && int(v.b, this.builds.length) && int(v.c, 1e7) && int(v.cart, this.cartMax) && int(v.d, 1e6) && int(v.n, this.dayMax)
      && opt(v.tale, 1e6) && opt(v.tn, 1e4) && opt(v.gift, 1e6);
  }
};
if (typeof globalThis !== 'undefined') globalThis.GuildYard = GuildYard;

// GUILDYARD_UI -----------------------------------------------------------------------------------------------------
// Shown inside the guild room as guildPage 'Castle' (screen cityGuild). All places are points of the painting (1024 x 1536); the walkers are the Yard's (ydW ...).
const GYP_BUILD = { bell: [942, 640, 108], range: [398, 872, 126], lion: [617, 874, 106], balloon: [106, 1268, 168], carousel: [852, 884, 236], ship: [876, 1322, 282] };
// [x, y of the name, name, x, y, w, h of the house itself, what it opens]
const GYP_HOUSE = [[555, 262, 'Hall', 355, 10, 410, 455, "guildGo('Info','Info')"], [140, 372, 'Feast', 20, 330, 230, 215, 'guildFeastPop()'], [332, 470, 'Store', 262, 315, 140, 160, "guildGo('Warehouse')"], [776, 502, 'Beast', 690, 330, 160, 165, "guildGo('Beast')"],
  [918, 350, 'Academy', 830, 110, 185, 430, "guildGo('Academy')"], [140, 690, 'Shop', 20, 605, 290, 310, "guildGo('Shop')"], [700, 1052, 'War', 320, 850, 385, 215, "guildGo('War')"], [512, 706, 'Fireside', 455, 540, 114, 130, 'gypTalePop()'], [512, 1258, 'Journey', 390, 1200, 244, 110, "guildGo('Journey')"]];
const GYP_NODE = { P: [512, 1180], G: [512, 1000], A: [505, 880], S: [512, 790], iS: [512, 735], iW: [366, 640], iE: [658, 640], iN: [512, 556], N: [512, 500], ST: [345, 486], K: [212, 528], B: [772, 520], T: [902, 566], L: [226, 645], R: [800, 648], M: [306, 812], F1: [430, 706], F2: [596, 706], F3: [440, 580], F4: [586, 582], SM: [402, 892], DY: [690, 812] };
const GYP_WAY = 'P-G G-A A-S S-iS iS-F1 F1-iW iS-F2 F2-iE iW-F3 F3-iN iE-F4 F4-iN iN-N iW-L iE-R N-ST ST-K N-B B-T T-R K-L L-M A-SM S-DY'.split(' ').map(x => x.split('-'));
const GYP_DOOR = { ST: [336, 466], B: [776, 488], T: [914, 516] }, GYP_START = ['F3', 'F4', 'K', 'R', 'M', 'N'];
const GYP_SAY = ['Good to see you!', 'The gate is open for everyone.', 'I smell fresh bread.', 'Did you hear the tale tonight?', 'My cart is full again.', 'We are stronger together.', 'Look how high the clouds are!', 'Shall we sit by the fire?'];
let gypLifeT = 0, gypSaid = 0;
// The masters at their work (2026-12-26, user liked the town where the smith and the alchemist stand at their places): she walks up, they greet her, their buttons
// open beside them. They open rooms that exist anyway; Back leads to the castle again. [x, y, w of the picture, where she stands, name, greetings, [button, picture, what it does]]
const GYP_MASTER = {
  smith: [292, 964, 154, 'SM', 'Smith', ['The fire is hot!', 'What needs steel?', 'Good to see you!'], [['Enhance', 'hud-forge', () => forgeGo('Forge', 'Enhance')], ['Gems', 'gem-Rb', () => gemsOpen()], ['Make gear', 'hud-gear', () => go('cityCraft')]]],
  dyer: [808, 988, 162, 'DY', 'Dyer', ['Which colour today?', 'Lilac is ready!', 'Mind the splashes!'], [['Make dye', 'garden-moonbell', () => dyesOpen('', 'make')], ['Dye gown', 'drawer-fashion', () => dyesOpen('', 'wear')], ['Pick plants', 'yard-f-basket', () => go('walk')]]],
  cook: [118, 668, 140, 'L', 'Cook', ['Fresh buns!', 'Taste this one!', 'Hungry? Sit down!'], [['Cook', 'garden-cookhouse', () => { gardenTab = 'cook'; go('garden'); }], ['Guild Feast', 'garden-d-feast', () => guildFeastPop()], ['Garden', 'garden-icon', () => { gardenTab = 'beds'; go('garden'); }]]]
};
let gypRet = '';   // the room a master opened: its Back comes back to the castle
function gypMasters(eve) { return Object.entries(GYP_MASTER).map(([k, [x, y, w, , name]]) => `<div class="yd-b gyp-b gyp-m" data-m="${k}" style="${ydPct(x, y)};width:${w / 10.24}%;z-index:${Math.round(y / 4)}" onclick="event.stopPropagation();gypMaster('${k}')"><img src="${artPath('gyard-m-' + k)}" alt="${name}" draggable="false"></div><button class="yd-tag gyp-mt" style="${ydPct(x, y - w * 1.01)}" onclick="event.stopPropagation();gypMaster('${k}')">${denPlain}${name}</button>`).join(''); }
function gypShut() { document.querySelector?.('.gyp-shop')?.remove?.(); }
function gypMaster(k) { const m = GYP_MASTER[k]; if (!m) return; gypShut(); if (ydW.gme.at === m[3] && !ydW.gme.to) return gypGreet(k); gypSend('gme', m[3], () => gypGreet(k)); }
function gypGreet(k) {
  const map = document.querySelector?.('.gyp .yd-map'), [x, y, w, , , say, acts] = GYP_MASTER[k]; if (!gypOn() || !map) return; gypShut(); const el = map.querySelector(`[data-m="${k}"]`); el?.classList.add('hop'); setTimeout(() => el?.classList.remove('hop'), 800);
  map.insertAdjacentHTML('beforeend', `<div class="gyp-shop ${x < 240 ? 'l' : x > 760 ? 'r' : ''}" style="${ydPct(x, y + 8)}" onclick="event.stopPropagation()"><p>${say[Math.floor(Math.random() * say.length)]}</p>${acts.map(([n, pic], i) => `<button onclick="gypDo('${k}',${i})">${denPlain}<img src="${artPath(pic)}" alt=""><span>${n}</span></button>`).join('')}</div>`);
}
function gypDo(k, i) { const from = screen; gypShut(); GYP_MASTER[k][6][i][2](); gypRet = screen !== from ? screen : ''; }
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  if (!gypRet) return; if (screen !== gypRet) { gypRet = ''; return; } if (!e.target?.closest?.('[data-back]')) return;
  e.preventDefault(); e.stopImmediatePropagation(); gypRet = ''; go('cityGuild'); guildPage = 'Castle'; cityGuild();
}, true);
function gypPath(a, b) {   // from node to node, the shortest number of steps
  const seen = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x === b) break; for (const [p, r] of GYP_WAY) { const y = p === x ? r : r === x ? p : ''; if (y && !(y in seen)) { seen[y] = x; q.push(y); } } }
  const out = []; for (let x = b; x && x in seen; x = seen[x]) out.unshift(GYP_NODE[x]); return out;
}
function gypNear(x, y) { return Object.keys(GYP_NODE).reduce((a, k) => Math.hypot(GYP_NODE[k][0] - x, (GYP_NODE[k][1] - y) * 1.3) < Math.hypot(GYP_NODE[a][0] - x, (GYP_NODE[a][1] - y) * 1.3) ? k : a, 'S'); }
function gypSend(key, to, done) { const w = ydW[key], [x, y] = ydNow(w), from = gypNear(x, y); ydSend(key, gypPath(from, to), done); w.at = to; if (key === 'gme') document.querySelector?.('.gyp .yd-map')?.style?.setProperty('--gk', gypSize(GYP_NODE[to][1])); if (key === 'gme') gypAside(to); }
// whoever stands where she is going makes room for her
function gypAside(to) { gypKeys().forEach(k => { const w = ydW[k]; if (!w || w.in || w.at !== to) return; const busy = new Set(['gme', ...gypKeys()].map(q => ydW[q]?.at)), go = ['F1', 'F2', 'F3', 'F4', 'iW', 'iE', 'L', 'M', 'T', 'K'].filter(n => !busy.has(n)); go.sort((a, b) => Math.hypot(GYP_NODE[a][0] - GYP_NODE[to][0], GYP_NODE[a][1] - GYP_NODE[to][1]) - Math.hypot(GYP_NODE[b][0] - GYP_NODE[to][0], GYP_NODE[b][1] - GYP_NODE[to][1])); if (go.length) gypSend(k, go[0], () => { w.next = Date.now() + 8e3; }); }); }
// she grows a little smaller towards the hall, so she never towers over the others there
function gypSize(y) { return Math.max(.74, Math.min(1, .74 + .26 * (y - 500) / 560)).toFixed(3); }
function gypOn() { return screen === 'cityGuild' && guildPage === 'Castle' && !!S.guild; }
function gypKeys() { return (S.guild?.members || []).slice(0, 6).map((id, i) => 'gm' + i); }
function gypLife() {
  if (!gypOn()) { clearInterval(gypLifeT); gypLifeT = 0; return; } if (document.hidden || typeof motionAllowed === 'function' && !motionAllowed()) return;
  const now = Date.now(), R = (a, b) => a + Math.random() * (b - a), keys = gypKeys();
  for (const key of keys) {
    const w = ydW[key]; if (!w || w.to || now < w.next) continue; const rest = (a, b) => () => { w.next = Date.now() + R(a, b); };
    if (w.in) { w.in = 0; [w.x, w.y] = GYP_DOOR[w.at]; ydMoveEl(key); w.next = now + 9e3; setTimeout(() => { if (!w.to && !w.in) ydSend(key, [GYP_NODE[w.at]], rest(4e3, 9e3)); }, 450); continue; }
    if (GYP_DOOR[w.at] && Math.random() < .5) { ydSend(key, [GYP_DOOR[w.at]], () => { w.in = 1; ydMoveEl(key); w.next = Date.now() + R(12e3, 28e3); }); continue; }
    const taken = new Set(Object.keys(ydW).filter(k => k !== key && (k === 'gme' || k.startsWith('gm')) && !ydW[k].in).map(k => ydW[k].at)), eve = GuildYard.evening(now), free = Object.keys(GYP_NODE).filter(k => k !== w.at && !taken.has(k) && !['S', 'iS', 'A', 'G', 'P', 'iN', 'SM', 'DY', ...(S.gyard?.b > 4 ? ['R'] : [])].includes(k));
    const fire = free.filter(k => k[0] === 'F' || k === 'iW' || k === 'iE'), pool = eve && fire.length && Math.random() < .6 ? fire : free; if (pool.length) gypSend(key, pool[Math.floor(Math.random() * pool.length)], rest(6e3, 16e3)); else w.next = now + 4e3;
  }
  if (now > gypSaid) { gypSaid = now + R(11e3, 20e3); const out = keys.filter(k => ydW[k] && !ydW[k].in && !ydW[k].to && !gypHides(k)); if (out.length) gypBubble(out[Math.floor(Math.random() * out.length)], GYP_SAY[Math.floor(Math.random() * GYP_SAY.length)]); }
}
// would the words of this one cover her?
function gypHides(k) { const a = ydW[k], b = ydW.gme; if (!b) return false; return [[b.x, b.y], ydNow(b), ...(b.to ? [b.to] : [])].some(([x, y]) => Math.abs(a.x - x) < 230 && a.y - 300 < y && a.y - 130 > y - 250); }
function gypBubble(key, text) { const el = document.querySelector?.(`[data-w="${key}"]`); if (!el?.insertAdjacentHTML) return; el.querySelector('.gyp-say')?.remove(); el.insertAdjacentHTML('beforeend', `<span class="gyp-say${ydW[key]?.x > 780 ? ' r' : ydW[key]?.x < 240 ? ' l' : ''}">${/^gm\d/.test(key) ? `<b>${esc(folk(S.guild.members[+key[2]]).name)} <small>AI</small></b>` : ''}${text}</span>`); setTimeout(() => el.querySelector('.gyp-say')?.remove(), 4200); }
function gypWalk(e) { gypShut(); const [x, y] = ydSpot(e), k = gypNear(x, y); gypSend('gme', k); }
function gypMember(i) { const id = S.guild.members[i]; if (!id) return; gypBubble('gm' + i, GYP_SAY[Math.floor(Math.random() * GYP_SAY.length)]); }
function showGuildYard() {
  const G = GuildYard, had = JSON.stringify(S.gyard || 0), v = G.state(S), g = WonderGear.guildState(S); if (had !== JSON.stringify(v)) save(); if (!gypLifeT) gypLifeT = setInterval(gypLife, 1000);
  const p = G.project(v), full = p && G.full(S, v), goal = G.goal(S, v), sum = G.sum(S, v), k = goal ? Math.round(sum / goal * 100) : 0, gift = G.giftReady(S), eve = G.evening();
  const at = GYP_NODE.P; ydWalker('gme', at[0], at[1]); ydW.gme.at ||= 'P'; gypKeys().forEach((key, i) => { const n = GYP_START[i], q = GYP_NODE[n]; ydWalker(key, q[0], q[1]); ydW[key].at ||= n; });
  const pic = id => artPath('gyard-b-' + id), put = (id, inner, act, cls) => { const [x, y, w] = GYP_BUILD[id]; return `<div class="yd-b gyp-b ${cls}" data-gb="${id}" style="${ydPct(x, y)};width:${w / 10.24}%;z-index:${Math.round(y / 4)}" onclick="event.stopPropagation();${act}">${inner}</div>`; };
  const built = G.builds.slice(0, v.b).map(b => put(b.id, `<img src="${pic(b.id)}" alt="${b.name}">`, `gypTouch('${b.id}')`, '')).join('');
  const site = p ? put(p.id, `<img class="gh" src="${pic(p.id)}" alt=""><img class="up" style="clip-path:inset(${100 - k}% 0 0 0)" src="${pic(p.id)}" alt="${p.name}"><b>${full ? 'Ready!' : k + '%'}</b>`, 'gypAbout()', 'yd-site') : '';
  const houses = GYP_HOUSE.map(([x, y, n, l, t, w, h, act]) => `<div class="yd-tap" style="left:${l / 10.24}%;top:${t / 15.36}%;width:${w / 10.24}%;height:${h / 15.36}%" onclick="event.stopPropagation();${act}"></div><button class="yd-tag" style="${ydPct(x, y)}" onclick="event.stopPropagation();${act}">${denPlain}${n}</button>`).join('');
  const folkFigs = gypKeys().map((key, i) => { const id = S.guild.members[i], w = ydW[key], [x, y] = ydNow(w); return `<div class="yd-fig gyp-f${w.left ? ' left' : ''}${w.in ? ' gone' : ''}" data-w="${key}" style="${ydPct(x, y)};z-index:${ydZ(y)}" onclick="event.stopPropagation();gypMember(${i})"><img src="${ydFig(id)}" alt="" draggable="false"></div>`; }).join('');
  $('#main').innerHTML = `<section class="yd-page gyp${eve ? ' eve' : ''}" style="--yd-bg:url('${artPath(eve ? 'gyard-eve' : 'gyard-day')}')"><div class="yd-top"><button class="yd-back" data-back aria-label="Back" onclick="go('home')">‹</button><div class="yd-rib">${esc(g.name)} <small>Lv. ${g.lv}</small></div><button class="yd-q" aria-label="Rules" onclick="gypRules()">${denPlain}?</button></div>
    <div class="yd-map" id="ydMap" style="--gk:${gypSize(GYP_NODE[ydW.gme.at][1])}" onclick="gypWalk(event)">${built}${site}${gypMasters(eve)}${houses}${folkFigs}${ydWalkFig('gme', pcHeroFig(), 'me', `<span class="gyp-me">${esc(heroNm())}</span>`)}</div>
    <div class="yd-panel">${p ? `<div class="yd-proj"><img src="${pic(p.id)}" alt=""><div><b>${p.name}</b><span class="gyp-bar"><i style="width:${k}%"></i><em>${fmt(sum)} / ${fmt(goal)}</em></span></div>${full ? `<button class="den-gold" onclick="gypOpen()">${denPlain}Unveil!</button>` : `<button class="den-gold" onclick="${v.cart ? 'gypCarry()' : 'gypAbout()'}">${denPlain}${v.cart ? 'Bring ' + v.cart : 'Fill the cart'}</button>`}</div>`
      : `<div class="yd-proj"><img src="${pic('ship')}" alt=""><div><b>Everything is built!</b><small>Built together by your guild.</small></div></div>`}
      <div class="yd-acts four"><button onclick="gqTab='daily';go('guildQuests')">${denPlain}${wico('quest')}Quests</button><button onclick="guildDeedsPop()">${denPlain}${wico('star')}Deeds</button><button onclick="guildGo('Auction')">${denPlain}${wico('hammer')}Auction</button><button onclick="gypGift()" ${gift ? '' : 'disabled'}>${denPlain}${wico('gift')}${gift ? 'Gift' : 'Tomorrow'}</button></div></div></section>`;
  ydResume();
}
function gypRules() { const G = GuildYard, p = id => `<img class="hw-img" src="${artPath('gyard-b-' + id)}" alt="">`; howPop('Your castle', [[wico('flag'), 'Every house opens', 'Hall, Feast, Store, Beast, Academy, Shop. The gate leads to the Guild War.'], [p('carousel'), 'Build together', 'Whatever you do in a day loads your cart by itself.'], [p('bell'), 'Bring it here', 'One tap. The others carry theirs every day.'], [wico('gift'), 'Gifts for all', 'Every finished thing pays you, and the daily gift grows.']], 'Nothing is lost on a day you miss. In the evening the sun sets here too.'); }
function gypAbout() {
  const G = GuildYard, v = G.state(S), p = G.project(v); if (!p) return; if (G.full(S, v)) return gypOpen(); const goal = G.goal(S, v), sum = G.sum(S, v), a = G.gift(v.b), perDay = (G.heads(S) - 1) * G.carry + Math.max(1, G.dayMax * .7), days = Math.max(1, Math.ceil((goal - sum) / perDay));
  popup(`<div class="yd-pop gyp-about"><img class="big" src="${artPath('gyard-b-' + p.id)}" alt=""><h2>${p.name}</h2><p>${p.joy}</p><span class="gyp-bar"><i style="width:${sum / goal * 100}%"></i><em>${fmt(sum)} / ${fmt(goal)}</em></span><p>About ${days} more day${days > 1 ? 's' : ''}. You brought ${fmt(v.c)}.</p><div class="bag-gains">${gypGains(a)}</div><p><b>Your cart fills by itself:</b> guardians, dungeons, harvests, games, fishing. Today ${v.d === G.day() ? v.n : 0} of ${G.dayMax}.</p></div>`);
}
function gypGains(a) { bagArtVars?.(); guildArtVars(); return `<span class="bag-gain" style="--rarity:#ffcf5a">${uiIcon('gold')}<b>+${fmt(a.gold)}</b><small>Gold</small></span>${a.prisms ? `<span class="bag-gain" style="--rarity:#f0b6ff">${uiIcon('prism')}<b>+${a.prisms}</b><small>Prisms</small></span>` : ''}<span class="bag-gain" style="--rarity:#ffcf5a">${gldIcon(5)}<b>+${a.coins}</b><small>Guild coins</small></span>${Object.entries(a.items).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('')}`; }
function gypCarry() {
  const el = document.querySelector?.('.gyp .yd-site'), n = GuildYard.bring(S); if (!n) return; save(); gypSend('gme', gypNear(...(GYP_BUILD[GuildYard.project(S.gyard).id])));
  const go = () => { if (!gypOn()) return; showGuildYard(); const s = document.querySelector?.('.gyp .yd-site'); s?.classList.add('hop'); s?.insertAdjacentHTML?.('beforeend', `<u>+${n}</u>`); }; go();
}
function gypOpen() {
  const r = GuildYard.open(S); if (!r) return; save(); WonderGear.socialNote(S, 'Your guild finished the ' + r.build.name + '!'); showGuildYard(); gypCall();
  resultShow({ win: true, title: 'It stands!', kicker: r.build.name, stars: null, body: `<img class="gyp-won" src="${artPath('gyard-b-' + r.build.id)}" alt=""><div class="bag-gains">${gypGains(r)}</div>`, buttons: [['Collect', 'gold', '']] });
}
function gypGift() { const r = GuildYard.takeGift(S); if (!r) return; save(); showGuildYard(); resultShow({ win: true, title: 'From everyone', kicker: 'Castle gift', stars: null, body: `<div class="bag-gains">${gypGains(r)}</div>`, buttons: [['Collect', 'gold', '']] }); }
function gypCall() { const spots = ['F1', 'F2', 'F3', 'F4', 'iW', 'iE']; gypKeys().forEach((k, i) => { const w = ydW[k]; if (!w) return; if (w.in) { w.in = 0; [w.x, w.y] = GYP_NODE[w.at]; ydMoveEl(k); } gypSend(k, spots[i], () => { w.next = Date.now() + 9e3 + i * 2e3; }); }); }
function gypTouch(id) {
  const el = document.querySelector?.(`[data-gb="${id}"]`), b = GuildYard.builds.find(x => x.id === id); if (!el) return; el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); el.querySelector('.gyp-say')?.remove();
  el.insertAdjacentHTML('beforeend', `<span class="gyp-say">${b.joy}</span>`); setTimeout(() => el.querySelector('.gyp-say')?.remove(), 4200); if (id === 'bell') { if (typeof WowAudio !== 'undefined') WowAudio.play?.('reward'); gypCall(); }
}
function gypTalePop() {
  const G = GuildYard, t = G.tale(S), who = t.who && folk(t.who);
  popup(`<div class="yd-pop gyp-tale"><h2>${t.t[0]}</h2>${who ? `<div class="gyp-teller">${folkFace(t.who)}<b>${esc(who.name)} <small>AI</small></b></div>` : ''}<p>${t.t[1]}</p><p>${t.t[2]}</p><p class="gyp-soon">Tale ${t.n} of ${G.tales.length}</p>${t.heard ? '<p class="gyp-soon">The next tale comes tomorrow, at 00:00 UTC.</p>' : `<div class="den-actions"><button class="den-gold" onclick="gypHear()">${denPlain}Thank you!</button></div>`}</div>`);
}
function gypHear() { const r = GuildYard.hear(S); $('#modal').close(); if (!r) return; save(); if (gypOn()) showGuildYard(); toast(`+${r.contrib} contribution, +${r.coins} guild coins`); }
