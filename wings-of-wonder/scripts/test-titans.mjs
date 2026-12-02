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

// Forgotten Realm rank rewards: paid once after the window closes, only with damage dealt
{
  const fail = m => { console.error(m); process.exit(1); };
  let t0 = Date.UTC(2026, 11, 1, 20, 50); while (!T.realmWin(t0).open) t0 += 864e5;
  const w = T.realmWin(t0), s = {}; T.data(s);
  if (!T.challenge(s, 'w1', 50000, T.rngOf('t'), t0)) fail('challenge failed');
  const n0 = s.titans.p.length, d0 = s.titans.dust;
  if (T.realmTake(s, t0 + 6e4)) fail('paid while the window is open');
  const after = w.end + 5e3, d = T.realmTake(s, after), v = s.titans, b = T.realmRank(d ? d.rank : 99);
  if (!d || d.rank < 1 || d.rank > 25 || v.frl.rank !== d.rank || v.p.length - n0 !== b.n || v.dust - d0 !== b.dust || v.p.slice(n0).some(p => p.q !== b.q)) fail('rank payout wrong');
  if (!Object.keys(d.items).length || !Object.keys(d.items).every(k => ['titanKey', 'titanTorch', 'titanCard'].includes(k))) fail('mail items wrong');
  if (!T.valid(v)) fail('settled save invalid');
  if (T.realmTake(s, after + 6e4) || T.realmTake(s, after + 7 * 864e5) || v.dust - d0 !== b.dust) fail('paid twice');
  const e = {}; T.data(e); T.realm(e, t0); if (T.realmTake(e, after) || e.titans.frl) fail('paid without damage');
  const bad = JSON.parse(JSON.stringify(v)); bad.frl.rank = 40; if (T.valid(bad)) fail('valid() accepts a bad frl');
  const bad2 = JSON.parse(JSON.stringify(v)); bad2.frd = { w: 1, rank: 1, dmg: 1, items: { gold: 5 } }; if (T.valid(bad2)) fail('valid() accepts bad frd items');
  if (T.realmRanks.map(r => T.realmRank(r.top).top).join() !== '1,3,10,25' || T.realmRank(1).card !== 1 || T.realmRank(2).card) fail('brackets wrong');
  console.log('PASS: Forgotten Realm rank rewards pay once after the window, only with damage, and validate');
}
