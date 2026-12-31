'use strict';
// Players together on one platform (2026-12-24, user: "there must be other players too, they have to be seen and they can move their hero as well ... if I make two
// characters, one paid, one free, how can one see the other? ... on one platform, so they do not cross each other"). Every device sends where its hero is (about ten
// times a second, only while something changes) and draws the others where they are; each one steps aside when two would stand on the same spot.
// Ways: the chat preview's live room (`claude.use('room')`: everybody who has the page open right now) or the game server (`POST /api/place`). Her OTHER heroes on this
// device that nobody plays at the moment stroll on the platform by themselves ("yours"). AI adventurers stay up in the sky (neighbors.js). Nothing here is saved.
const Together = {
  max: 40, everyMs: 90, goneMs: 9000,
  floor: [2, 3], islands: [3, 4],   // [phone, wide screen]: how many others stand on the platform beside her, and how many floating islands there are
  words: ['Hello! 👋', 'Follow me!', 'Nice wings!', 'Thank you!', 'Let’s fly!', 'See you! ♥'],
  // Where she is as shares of her own area, so every screen size shows the same place: u -1..1 sideways, w 0..1 on the ground (near), -1..0 up in the sky.
  pack(p, g) { const c = v => Math.round(Math.max(-1, Math.min(1, v)) * 1e3) / 1e3; return { u: c(p.x / (p.x < 0 ? -g.l : g.r)), w: c(p.y >= g.floor ? (p.y - g.floor) / (g.b - g.floor) : -(g.floor - p.y) / (g.floor - g.t)) }; },
  unpack(m, g) { return [m.u * (m.u < 0 ? -g.l : g.r), m.w >= 0 ? g.floor + m.w * (g.b - g.floor) : g.floor + m.w * (g.floor - g.t)]; },
  // What came over the network is never trusted: numbers in range, a clean short name, a look the game knows, one of our own phrases.
  clean(m) {
    if (!m || typeof m !== 'object' || m.v !== 1) return null; const n = (x, a, b) => Number.isFinite(+x) ? Math.max(a, Math.min(b, +x)) : a > 0 ? a : 0, look = Neighbors.clean(m.ap); if (!look || !/^[a-z]{1,12}$/.test(m.pl || '')) return null;
    let name = Heroes.cleanName(String(m.n || '').slice(0, 24)) || 'Traveller'; if (typeof Profanity !== 'undefined' && Profanity.bad(name)) name = 'Traveller';
    return { pl: m.pl, name, level: Math.round(n(m.l, 1, 9999)), power: Math.round(n(m.pw, 0, 1e16)), look, u: n(m.u, -1, 1), w: n(m.w, -1, 1), d: m.d < 0 ? -1 : 1, j: Math.round(n(m.j, 0, 1e6)), say: Number.isInteger(m.s) && this.words[m.s] ? m.s : -1, st: n(m.t, 0, 1e15), h: Number.isInteger(m.h) && m.h >= 0 && m.h < 9 ? m.h : -1 };
  },
  // Who stands where (2026-12-25, user: "what if there are more players than islands?"): the first few on the platform with her (her own heroes, then whoever came first; nobody loses a
  // place while they stay), the next ones each on an island, AI adventurers only on the islands left over. More than that: the islands change people every `turnMs`, and everyone is in the list.
  turnMs: 40e3,
  seat(list, small, now = 0) {
    const cap = this.floor[small ? 0 : 1], isl = this.islands[small ? 0 : 1], q = e => (e.from === 'own' || e.mine ? 0 : 2) + (e.far === false ? 0 : 1), all = [...list].sort((a, b) => q(a) - q(b) || (a.at || 0) - (b.at || 0)), near = all.slice(0, cap), far = all.slice(cap).sort((a, b) => (a.at || 0) - (b.at || 0));
    const k = far.length > isl ? Math.floor(now / this.turnMs) * isl % far.length : 0; return { near, isles: [...far.slice(k), ...far.slice(0, k)].slice(0, isl), more: Math.max(0, far.length - isl) };
  },
  // Everyone a little smaller when the platform fills up.
  crowd(n) { return n < 1 ? 1 : n < 3 ? .84 : .74; },
  // Two on one spot: where `a` steps aside to, or null when it is free. Places are shares of the platform (5 across, 3 deep); whoever has the smaller id stays.
  aside(a, list, B, g) {
    const need = o => B * (a.ride || o.ride ? .92 : .60), far = (x, y, o) => Math.hypot(x - o.x, (y - o.y) * 2.3) / need(o), on = list.filter(o => !o.sky); if (a.y < g.floor - 1 || !on.some(o => o.id < a.id && far(a.x, a.y, o) < .8)) return null;
    let best = null, q = -1e9; for (const u of [0, -.4, .4, -.78, .78]) for (const w of [.3, .9, 0]) { const [x, y] = this.unpack({ u, w }, g), m = Math.min(1, ...on.map(o => far(x, y, o))), v = m * 4 - Math.hypot(x - a.x, y - a.y) / B * .5; if (v > q) { q = v; best = [x, y]; } } return best;
  }
};
if (typeof globalThis !== 'undefined') globalThis.Together = Together;

// ================================================================================================ TOGETHER_UI
const tg = { room: null, peers: new Map(), mine: '', at: 0, sent: '', j: 0, say: -1, st: 0, own: null, ownKey: '', poll: 0, busy: false };
// Everyone on the platform now: Map id -> person {id, from: live | own, name, level, power, look, x, y, ...} (drawn by live.js scPeople).
const tgAll = () => [...tg.peers.values()];
function tgList() { return tgAll().filter(e => !e.far); }   // on the platform; the others (`far`) stand on the islands
function tgSmall(g) { return g.right - g.left < (g.B0 || g.B) * 1.7; }
function tgSeat(g) { const s = Together.seat(tgAll(), tgSmall(g), Date.now()), near = new Set(s.near); for (const e of tgAll()) { const far = !near.has(e); if (e.far && !far) { e.x = undefined; e.a = 0; if (e.from === 'own') Object.assign(e, { x: 0, y: g.b * .3 }); } e.far = far; } tg.isles = s.isles; tg.more = s.more; }
function tgState(g) { const p = strollP; return { v: 1, h: tgSlot(), n: S.name, l: level(), pw: tg.pw || 0, pl: placeNow().id, ap: tg.ap || (tg.ap = Neighbors.mine(S)), d: p.dir, j: tg.j, s: tg.say, t: tg.st, ...Together.pack(p, g) }; }
function tgSlot() { try { return heroRoster().active; } catch { return 0; } }
// Someone's news: a new person walks in, a known one gets a new goal; people of another place are not here.
function tgHear(id, raw, mine = false, who = id) {
  const from = 'live', m = Together.clean(raw); if (!m || m.pl !== placeNow().id || Neighbors.isBlocked(S, who)) { tg.peers.delete(id); return; } let e = tg.peers.get(id);
  if (!e) { if (tg.peers.size >= Together.max) return; e = { id, from, at: Date.now(), kind: 'run', mine, who, a: 0, r: 0, f: 0, flap: 0, hold: 0, air: 0, jump: -1, vx: 0, vy: 0, dir: m.d, j: m.j, st: m.st }; tg.peers.set(id, e); }
  if (m.j !== e.j) { e.j = m.j; if (e.jump < 0) e.jump = 0; } if (m.say >= 0 && m.st !== e.st) { e.st = m.st; e.say = Together.words[m.say]; e.sayTo = sc.t + 5; } Object.assign(e, { name: m.name, level: m.level, power: m.power, look: m.look, u: m.u, w: m.w, d: m.d, h: m.h, seen: Date.now() });
}
const tgPeer = p => 'r' + String(p).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
function tgConnect() {   // the live room of the chat preview; elsewhere claude is absent and nothing happens
  if (tg.asked || typeof globalThis.claude?.use !== 'function') return; tg.asked = true;
  globalThis.claude.use('room').then(r => { if (!r) return; tg.room = r; r.onPeers(c => { for (const p of c.peers) if (!p.sameTab && p.kind === 'viewer') tgHear(tgPeer(p.peer), p.presence, p.isMe, p.by ? 'u' + Neighbors.hash(p.by).toString(36) : tgPeer(p.peer)); for (const p of c.left) tg.peers.delete(tgPeer(p.peer)); }, () => { tg.room = null; for (const e of tgAll()) if (e.from === 'live') tg.peers.delete(e.id); }); tg.sent = ''; }).catch(() => { });
}
async function tgPoll(st) {   // the game server: my place goes up, everyone else's comes back
  if (tg.busy) return; tg.busy = true; try { const r = await onReq('/place', { slot: Online.slot, lease: Online.lease, st }), here = new Set(); for (const o of r.others || []) { const id = 'p' + o.id; here.add(id); tgHear(id, o.st, !!o.mine); } for (const e of tgAll()) if (e.from === 'live' && !here.has(e.id)) tg.peers.delete(e.id); } catch { } finally { tg.busy = false; }
}
// Called by the scene before every picture.
function tgStep(dt) {
  const g = strollGeo, now = Date.now(); tgConnect(); if (now - (tg.lookAt || 0) > 2000) { tg.lookAt = now; tg.ap = Neighbors.mine(S); try { tg.pw = stats().power; } catch { } tgOwn(); }
  const srv = typeof Online !== 'undefined' && Online.on && Online.lease && Online.state !== 'locked', on = nbOn();
  if ((tg.room || srv) && now - tg.at > (srv ? 160 : Together.everyMs)) { const st = tgState(g), key = JSON.stringify(st); if (srv || key !== tg.sent) { tg.at = now; tg.sent = key; if (srv) tgPoll(st); else tg.room.presence(st).catch(() => { }); } }
  tgSeat(g);
  for (const e of tgAll()) { if (!on || e.from === 'live' && srv && now - e.seen > Together.goneMs) { tg.peers.delete(e.id); continue; } if (e.far) continue; if (e.from === 'own') tgWalk(e, dt, g); else tgFollow(e, dt, g); }
  g.B0 ??= g.B; const B = g.B0 * Together.crowd(tgList().length); if (Math.abs(g.B - B) > .2) { g.B += (B - g.B) * (1 - Math.exp(-dt * 3)); g.sp = g.B * 1.55; }
  // step aside from whoever stands on the same spot (only when nobody leads her)
  const p = strollP; tg.free = p.stick || p.target || p.on || p.go || p.air ? 0 : (tg.free || 0) + dt; if (tg.free > .5) { tg.free = 0; const d = Together.aside({ id: 'y~', x: p.x, y: p.y, ride: !!currentMount() }, tgList().filter(e => e.v < .05).map(e => ({ id: e.from === 'own' ? 'z' : e.id, x: e.x, y: e.y, ride: !!e.look.m, sky: e.y < g.floor - 1 })), g.B, g); if (d) { p.self = true; p.target = d; } }
}
function tgFollow(e, dt, g) { const [tx, ty] = Together.unpack(e, g); if (e.x === undefined) { e.x = tx; e.y = ty; } const m = 1 - Math.exp(-dt * 10), dx = (tx - e.x) * m, dy = (ty - e.y) * m; e.x += dx; e.y += dy; e.vx = dx / dt; e.vy = dy / dt; e.v = Math.hypot(e.vx, e.vy) / g.sp; if (Math.abs(e.vx) > g.sp * .08) e.dir = e.vx < 0 ? -1 : 1; else if (e.v < .03) e.dir = e.d; }
// Her other heroes of this device: they live their own small life on the platform while nobody plays them.
function tgOwn() {
  let r = null; try { r = heroRoster(); } catch { return; } if (!r) return; const live = new Set(tgAll().filter(e => e.from === 'live').map(e => e.h)), keep = new Set();
  r.slots.forEach((s, i) => { if (!s || i === r.active || live.has(i) && tgAll().some(e => e.from === 'live' && e.mine && e.h === i && e.name === s.name)) return; const id = 'own' + i; keep.add(id); let e = tg.peers.get(id); if (e && e.upd === s.updated) return; const look = tgParked(i); if (!look) return; if (!e) { const g = strollGeo, k = i % 2 ? 1 : -1; e = { id, from: 'own', at: 0, kind: 'run', mine: true, who: id, a: 0, r: 0, f: 0, flap: 0, hold: 0, air: 0, jump: -1, vx: 0, vy: 0, dir: 1, go: 0, x: k * g.B * .95, y: g.floor * .4, wait: 6 + i * 5 }; tg.peers.set(id, e); } Object.assign(e, { upd: s.updated, name: s.name, level: s.lv || 1, power: s.power || 0, look, slot: i }); });
  for (const e of tgAll()) if (e.from === 'own' && !keep.has(e.id)) tg.peers.delete(e.id);
}
function tgParked(i) { let s = null; try { s = JSON.parse(localStorage.getItem(Heroes.slotKey(i)) || 'null'); } catch { } if (!s) return null; const mine = S; try { S = s; return Neighbors.clean(JSON.parse(JSON.stringify(Neighbors.mine(s)))); } catch { return null; } finally { S = mine; } }
function tgWalk(e, dt, g) {
  e.wait -= dt; if (!e.target && e.wait < 0) { e.wait = 9 + Math.random() * 14; const h = Math.random(); e.target = h < .22 ? [(Math.random() - .5) * g.r, g.t * .6] : [g.l + (g.r - g.l) * Math.random(), g.b * Math.random() * .7]; e.back = h < .22; }
  if (!e.target) { const d = Together.aside({ id: e.id, x: e.x, y: e.y, ride: !!e.look.m }, [{ id: 'a', x: strollP.x, y: strollP.y, ride: !!currentMount(), sky: strollP.y < g.floor - 1 }, ...tgList().filter(o => o !== e && o.v < .05).map(o => ({ id: o.id, x: o.x, y: o.y, ride: !!o.look.m, sky: o.y < g.floor - 1 }))], g.B, g); if (d && !strollBusy()) e.target = d; }
  let w = [0, 0]; if (e.target) { w = Stroll.toward(e, e.target[0], e.target[1], g); if (!w[0] && !w[1]) { e.target = e.back ? [e.x * .7, g.b * .3] : null; e.back = false; } } e.v = Stroll.step(e, w[0] * .8, w[1] * .8, dt, g); if (e.v < .02) e.v = 0;
}
// Her own short words over her head, seen by everyone here.
function tgSay(i) { if (!Together.words[i]) return; tg.say = i; tg.st = Date.now(); tg.sayText = Together.words[i]; tg.sayTo = sc.t + 5; tg.sent = ''; $('#modal').close(); }
async function tgPlay(i) { $('#modal').close(); if (await heroSwitch(i)) { tg.peers.clear(); tg.sayText = ''; tg.say = -1; tg.ap = null; tg.lookAt = 0; tg.sent = ''; strollReset(); go('home'); } }
function tgPerson(id) { return tg.peers.get(id) || null; }
// Everybody who is in this place now (opened by "+n more here" between the islands).
function tgCrowd() {
  const row = p => `<button class="soc-row" onclick="nbCard('${p.id}')">${denPlain}<b>${esc(p.name)}</b><span>Lv. ${p.level}${p.ai ? ' · AI' : p.mine ? ' · Your hero' : ''}</span></button>`;
  popup(`<h2>${esc(placeNow().name)}</h2><p>Players here now: ${tgAll().length + 1}</p><div class="soc-list tg-crowd">${tgAll().sort((a, b) => b.level - a.level).map(row).join('')}</div>`);
}
