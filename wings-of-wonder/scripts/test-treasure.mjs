// Logic tests for the Treasure Hunt (src/treasure.js): free / stored dice, moves and laps, tiles, storm, dig, merchant,
// lap rewards, ranking roll-over with the mailed result, validation.
import fs from 'node:fs'; import vm from 'node:vm';
const bag = {};
const ctx = vm.createContext({ WonderGear: { bagAdd: (s, id, n) => { s.bag ??= {}; s.bag[id] = (s.bag[id] || 0) + n; } } });
vm.runInContext(fs.readFileSync('src/treasure.js', 'utf8').split('// TREASURE_UI')[0] + ';globalThis.T=Treasure', ctx); const T = ctx.T;
let ok = 0; const t = (c, m) => { if (!c) throw Error('FAIL ' + m); ok++; };
const day = Date.UTC(2026, 11, 2, 10), s = { gold: 0, scales: 100, pearls: 0 };
t(T.board.length === 30 && T.board[0] === 'start' && T.board.every(k => T.kinds[k]) && T.valid(undefined), 'thirty known tiles, start first');
t(T.period(T.anchor) === 0 && T.ends(0) - T.starts(0) === 7 * 864e5, 'seven-day events');
let v = T.state(s, day); t(T.freeLeft(v, day) === 3 && T.diceLeft(v, day) === 3 && T.due(s, day), 'three free dice, due');
// fixed rolls: rng 0 -> 1
const one = () => 0;
let r = T.roll(s, day, one); t(r.n === 1 && s.treasure.pos === 1 && T.board[1] === 'gold' && s.gold === T.tileGold(0) && T.freeLeft(s.treasure, day) === 2, 'roll 1 onto gold');
r = T.roll(s, day, one); t(s.treasure.pos === 2 && Object.keys(s.bag).length === 1, 'item tile pays a bag item');
r = T.roll(s, day, one); t(s.pearls === T.pearls && !T.freeLeft(s.treasure, day) && !T.diceLeft(s.treasure, day) && T.roll(s, day, one).err === 'dice', 'pearls; out of dice');
t(T.roll(s, day + 864e5, one).n === 1 && T.freeLeft(s.treasure, day + 864e5) === 2, 'free dice refill at 00:00 UTC');
t(s.treasure.pos === 4 && s.treasure.dig && T.roll(s, day + 864e5, one).err === 'dig', 'dig site blocks the next roll');
const grid = T.digGrid(s.treasure.dig.seed); t(grid.length === 9 && grid.filter(c => c.kind === 'grand').length <= 1, 'dig grid of nine, at most one grand chest');
const g0 = s.gold; T.dig(s, 0, day + 864e5); T.dig(s, 1, day + 864e5); t(!T.dig(s, 1, day + 864e5), 'a mound is dug once');
const last = T.dig(s, 2, day + 864e5); t(last.done && s.treasure.dig === null && s.gold >= g0, 'three picks finish the dig');
let seedG = 0; while (!T.digGrid(seedG).some(c => c.kind === 'grand')) seedG++; t(seedG < 50, 'grand chests appear');
// buy dice
s.scales = 100; s.treasure.dice = 0;
t(T.buy(s, 1, day + 864e5).ok && s.scales === 80 && s.treasure.dice === 1 && T.buy(s, 10, day + 864e5).err === 'limit' && T.buy(s, 9, day + 864e5).err === 'prisms', 'buy dice: price and limit');
// quest / must-do dice
for (let i = 0; i < 5; i++) T.earn(s, 'quest', day + 864e5); t(s.treasure.dice === 1 + T.questMax, 'quest dice capped a day');
t(T.earn(s, 'must', day + 864e5, 1) === 1 && T.earn(s, 'must', day + 864e5, 0) === 0, 'Day Plan 120 chest gives a die');
// storm: rng .99 first (n=6) then <.5 back
s.treasure.pos = 0; const seq = [.99 * 0 + 5 / 6 + .01, .1]; let k = 0; const rs = () => seq[k++] ?? .1;
r = T.roll(s, day + 864e5, rs); t(r.n === 6 && r.kind === 'storm' && r.storm === 'back' && s.treasure.pos === 3, 'squall: back three tiles');
s.treasure.pos = 0; k = 0; seq[1] = .9; r = T.roll(s, day + 864e5, rs); t(r.storm === 'calm' && s.treasure.calm, 'squall: becalmed');
const p0 = s.treasure.pos; r = T.roll(s, day + 864e5, one); t(r.lost && s.treasure.pos === p0 && !s.treasure.calm, 'the next roll is lost');
// laps
s.treasure.pos = 28; s.treasure.dice = 5; r = T.roll(s, day + 864e5, () => .5); t(r.n === 4 && r.laps === 1 && s.treasure.laps === 1 && s.treasure.pos === 2, 'passing the harbor is a lap');
t(T.lapReady(s.treasure).length === 1 && T.claimLap(s, 0, day + 864e5) && !T.claimLap(s, 0, day + 864e5) && !T.claimLap(s, 1, day + 864e5), 'lap reward once, only when reached');
// merchant
s.treasure.pos = 9; s.gold = 1e6; s.pearls = 1e5; r = T.roll(s, day + 864e5, one); t(r.shop && s.treasure.shop, 'merchant opens');
const offer = T.offers(s.treasure.shop.seed); t(offer.length === 3 && new Set(offer.map(o => o.id)).size === 3, 'three different deals');
const cheap = offer.find(o => !o.cost.prisms) || offer[0]; s.scales = 1000;
t(T.shopBuy(s, cheap.id, day + 864e5).ok && T.shopBuy(s, cheap.id, day + 864e5).err === 'sold', 'a deal once');
T.roll(s, day + 864e5, one); t(s.treasure.shop === null, 'the merchant leaves on the next roll');
t(T.valid(JSON.parse(JSON.stringify(s.treasure))), 'state validates');
// ranking and roll-over
const f = T.field(0, T.ends(0)); t(f.length === 40 && f.every(x => x.ai) && f[0].laps >= f[39].laps, '40 AI explorers, sorted');
t(T.rankOf(0, 0, 0) === 0 && T.rankOf(999, 0, 0, T.ends(0)) === 1, 'rank by laps');
const laps = s.treasure.laps, dice = s.treasure.dice, later = T.ends(T.period(day)) + 1000;
const due = T.takeDue(s, later); t(due && due.laps === laps && due.rank >= 1 && s.treasure.laps === 0 && s.treasure.dice === dice && s.treasure.period === T.period(later), 'new event: result due, board fresh, dice kept');
t(!T.takeDue(s, later), 'the result is paid once');
// validation
const bad = (f2) => { const c = JSON.parse(JSON.stringify(s.treasure)); f2(c); return !T.valid(c); };
t(bad(c => c.pos = 30) && bad(c => c.got = [4]) && bad(c => c.fused = 9) && bad(c => c.dig = { seed: 1, picks: [9] }) && bad(c => c.shop = { seed: 1, bought: ['nope'] }) && bad(c => c.calm = 1), 'validation');
console.log('Treasure Hunt: ' + ok + ' checks passed');
