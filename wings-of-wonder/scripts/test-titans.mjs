// node scripts/test-titans.mjs: every titan's awakening mix can be placed on its tablet (largest shapes, rotations allowed)
import fs from 'fs'; import vm from 'vm';
const ctx = { globalThis: {}, console }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../src/titans.js', import.meta.url), 'utf8'), ctx);
const T = ctx.Titans;
let bad = 0;
for (const t of T.list) {
  let ok = false;
  for (let trial = 0; trial < 6 && !ok; trial++) {
    const pieces = []; let k = trial;
    for (const [q, n] of t.need) for (let j = 0; j < n; j++) { const z = T.sizes[q]; pieces.push({ s: T.shapeIx(k % 8, Math.max(...z), (k + trial) % 2), cells: Math.max(...z) }); k++; }
    pieces.sort((a, b) => b.cells - a.cells);
    const blk = T.blocked(t), grid = Array.from({ length: 40 }, (_, i) => blk.has(i) ? 1 : 0);
    let steps = 0;
    const solve = i => {
      if (i === pieces.length) return true; if (++steps > 2e6) return false;
      for (let r = 0; r < 4; r++) { const c = T.shape(pieces[i].s, r);
        for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
          if (!c.every(([a, b]) => x + a < 5 && y + b < 8 && !grid[(y + b) * 5 + x + a])) continue;
          c.forEach(([a, b]) => grid[(y + b) * 5 + x + a] = 1);
          if (solve(i + 1)) return true;
          c.forEach(([a, b]) => grid[(y + b) * 5 + x + a] = 0);
        } }
      return false;
    };
    ok = solve(0);
  }
  const cells = t.need.reduce((a, [q, n]) => a + n * Math.max(...T.sizes[q]), 0);
  if (!ok) { bad++; console.error(t.id, T.cellsOf(t), cells, 'does not fit'); }
}
if (bad) { console.error(bad + ' titans cannot be filled'); process.exit(1); }
console.log('PASS: every titan mix fits its tablet with the largest stones of its qualities');

// Forgotten Realm: boss lives, per-life settlement once, Lucky Prize weights, Retrieve Chest, guild, old saves
{
  const fail = m => { console.error(m); process.exit(1); };
  const tue = Date.UTC(2026, 11, 1, 20, 45), w = T.realmWin(tue + 6e4);
  if (!w.open || w.start !== tue) fail('window');
  // timeline: lives inside the window, each 9-16 min, the next 20 min after a fall; seeded and the same every call
  for (const b of T.bosses) {
    const L = T.realmLives(w.start, b.id); if (!L.length || L[0].a < w.start || L[0].a > w.start + T.realmRise * 6e4 || JSON.stringify(L) !== JSON.stringify(T.realmLives(w.start, b.id))) fail('lives seeded');
    for (const l of L) { if (l.d < 9 * 6e4 || l.d > 16 * 6e4 || l.e > w.end) fail('life length'); }
    for (let i = 1; i < L.length; i++) if (L[i].a !== L[i - 1].a + L[i - 1].d + T.realmRespawn) fail('respawn 20 min');
    const a = T.realmBoss(b.id, L[0].a + 6e4); if (a.st !== 'alive' || !(a.hp < 1 && a.hp > .8)) fail('alive with HP falling');
    const d = T.realmBoss(b.id, L[0].e + 6e4); if (d.st !== 'dead' || (L[1] && d.back !== L[1].a)) fail('dead, returns');
    if (T.realmBoss(b.id, w.end + 1).st !== 'closed') fail('closed after the window');
  }
  if (T.realmHuntersIn(w.start - 1) !== 0 || !(T.realmHuntersIn(w.end - 1) >= T.realmHuntersIn(w.start + 6e4))) fail('hunters entered');
  // guild needed
  const s = {}; T.data(s); s.scales = 0;
  const L1 = T.realmLives(w.start, 'f1')[0], t0 = L1.a + 2 * 6e4;
  if (L1.a > w.start && (T.realmBoss('f1', w.start).st !== 'dead' || !T.realmBoss('f1', w.start).pre)) fail('not risen yet');
  if (T.challenge(s, 'f1', 5e4, T.rngOf('t'), t0) || T.realmWhy(s, 'f1', t0).indexOf('guild') < 0 || T.realmLeft(s, t0)) fail('guild needed');
  s.guild = { id: 'dawn', name: 'Dawnfeather' };
  if (T.challenge(s, 'f1', 5e4, T.rngOf('t'), L1.e + 6e4)) fail('challenged a fallen boss');
  const r1 = T.challenge(s, 'f1', 5e4, T.rngOf('t'), t0); if (!r1 || r1.life !== 0) fail('challenge failed');
  const r2 = T.challenge(s, 'f1', 5e4, T.rngOf('u'), t0 + 6e4); if (!r2 || s.titans.fr.hits.length !== 1 || s.titans.fr.hits[0][2] !== r1.dmg + r2.dmg) fail('damage of one life adds up');
  if (T.challenge(s, 'w1', 5e4, T.rngOf('t'), t0) || T.realmLeft(s, t0)) fail('two entries a window');
  const n0 = s.titans.p.length, d0 = s.titans.dust;
  if (T.realmTake(s, L1.e - 1)) fail('paid while the life lives');
  const m = T.realmTake(s, L1.e + 1e3), v = s.titans;
  if (!m || m.length !== 1 || m[0].b !== 'f1' || m[0].k !== 0) fail('one letter for the life');
  const list = T.lifeList(w.start, 'f1', 0, 5e4, r1.dmg + r2.dmg), me = list.find(x => x.me), P = T.realmPay(T.realmPrize(me.rank, 2), 'fallen');
  if (T.realmPrize(900, 1).top !== 5 || T.realmPrize(900, 2).top !== 3 || T.realmPrize(1, 1).top !== 1 || s.titans.fr.hits[0][4] !== 2) fail('her own effort sets the least she gets');
  const lucky = m[0].lucky ? T.realmLucky.dust : 0;
  if (m[0].rank !== me.rank || v.p.length - n0 !== P.n || v.dust - d0 !== P.dust + lucky || v.p.slice(n0).some(p => p.q !== P.q) || v.frl.rank !== me.rank) fail('life payout wrong');
  if (!T.valid(v) || T.realmTake(s, L1.e + 6e4) || T.realmTake(s, w.end + 864e5)) fail('paid twice');
  if (L1.fled ? m[0].blow !== 0 : !m[0].blow || !m[0].by) fail('final blow recorded');
  if (m[0].blow === 1 && !(m[0].items.titanSeal >= T.realmChest.titanSeal)) fail('Realm Chest in the letter');
  // brackets and tiers
  if (T.realmRanks.map(r => T.realmRank(r.top).top).join() !== '1,3,5,19,999' || T.realmRank(1).card !== 1 || T.realmRank(2).card) fail('brackets wrong');
  const pf = T.realmPay(T.realmRank(1), 'fallen'), pw = T.realmPay(T.realmRank(1), 'wraith'); if (!(pf.dust > pw.dust && pf.q > pw.q && pf.card && !pw.card)) fail('Fallen pays more');
  // lucky draw weights 5/4/3/2/1
  const cnt = [0, 0, 0, 0, 0]; for (let i = 0; i < 6000; i++) cnt[T.luckyDraw('x' + i)]++;
  for (let i = 0; i < 5; i++) if (Math.abs(cnt[i] / 6000 - (5 - i) / 15) > .025) fail('lucky weights ' + cnt);
  // Retrieve Chest: no damage in the last closed window, once, 50 prisms
  const e = {}; T.data(e); e.scales = 120; const after = w.end + 36e5;
  if (T.retrieveWhy(e, tue + 6e4).indexOf('open') < 0) fail('no retrieve while open');
  const rr = T.retrieve(e, T.rngOf('r'), after); if (!rr || e.scales !== 70 || e.titans.rtv !== w.start || rr.got.length !== T.retrievePay().n) fail('retrieve');
  if (T.retrieve(e, T.rngOf('r'), after + 6e4) || !T.valid(e.titans)) fail('retrieve once');
  if (T.retrieveWhy(s, after).indexOf('fought') < 0) fail('no retrieve after fighting');
  // validation and old saves
  const bad = JSON.parse(JSON.stringify(v)); bad.frl.rank = 1000; if (T.valid(bad)) fail('valid() accepts a bad frl');
  const bad2 = JSON.parse(JSON.stringify(v)); bad2.frd = { w: 1, rank: 1, dmg: 1, items: { gold: 5 } }; if (T.valid(bad2)) fail('valid() accepts bad frd items');
  const bad3 = JSON.parse(JSON.stringify(v)); bad3.fr.hits = [['zz', 0, 1, 1]]; if (T.valid(bad3)) fail('valid() accepts a bad hit');
  const old = { fr: { w: w.start, used: 1, dmg: 90000, log: [['w1', 90000]], pw: 5e4 }, frl: { w: 1, rank: 3, dmg: 5, q: 4, n: 2, dust: 400 }, frd: { w: 1, rank: 3, dmg: 5, items: { titanKey: 2 } } };
  if (!T.valid(old)) fail('old save refused');
  const os = { titans: JSON.parse(JSON.stringify(old)), guild: { id: 'dawn' } }; T.data(os);
  const om = T.realmTake(os, w.end + 1e3); if (!om || om.length !== 2 || !os.titans.frl || os.titans.frl.w !== w.start || !T.valid(os.titans)) fail('old window settles once');
  if (T.realmTake(os, w.end + 6e4)) fail('old window paid twice');
  console.log('PASS: Forgotten Realm lives, per-life settlement once, lucky weights, retrieve once, old saves load');
}
