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
