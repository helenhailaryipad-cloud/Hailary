// Logic tests for Starlight Grace (src/grace.js): emblem stats, levels and costs, the Radiance gate, purchase bands,
// bonus sums and validation.
import fs from 'node:fs'; import vm from 'node:vm';
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync('src/grace.js', 'utf8').split('// GRACE_UI')[0] + ';globalThis.G=Grace', ctx); const G = ctx.G;
let ok = 0; const t = (c, m) => { if (!c) throw Error('FAIL ' + m); ok++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
t(G.list.length === 7 && G.keys.every(k => G.get(k)) && G.valid(undefined), 'seven emblems');
// stats formulas
t(eq(G.stats('a', 0), {}) && eq(G.stats('a', 1), { health: 8000, healthPercent: 8 }), 'Faith Lv.1: HP 4000x2, Base HP 8%');
t(eq(G.stats('b', 20), { attack: 4200, attackPercent: 27 }), 'Valor Lv.20');
t(eq(G.stats('c', 3), { health: 16000, attackPercent: 10 }) && eq(G.stats('d', 3), { attack: 800, healthPercent: 10 }), 'Insight / Patience');
t(eq(G.stats('e', 1), { defense: 400, defensePercent: 16 }) && eq(G.stats('f', 2), { penetration: 600, penetrationPercent: 18 }), 'Resolve / Kindness double percent');
t(eq(G.stats('g', 1), { damageBonus: 1.5, healthPercent: 2, critDamage: 10 }) && eq(G.stats('g', 10), { damageBonus: 4.2, healthPercent: 6.5, critDamage: 19 }), 'Radiance formulas');
// levels cost one own sigil
const s = {};
t(!G.due(s) && G.up(s, 'a') === null && /Faith Sigil/.test(G.why(s, 'a')), 'no sigil, no level');
s.grace = { it: { a: 2, b: 1 } };
t(G.due(s) && G.first(s) === 'a' && eq(G.up(s, 'a'), { k: 'a', level: 1 }) && G.have(s, 'a') === 1, 'activate Faith with its own sigil');
t(G.up(s, 'a').level === 2 && !G.have(s, 'a') && !('a' in s.grace.it) && G.up(s, 'a') === null, 'second level, then out of sigils');
t(G.up(s, 'b').level === 1 && G.total(s) === 3 && G.active(s) === 2, 'total level and active count');
// max levels
s.grace.lv.c = 20; s.grace.it.c = 5; t(G.why(s, 'c') === 'Highest level reached.' && !G.can(s, 'c'), 'outer max 20');
// Radiance gate: level L needs every outer at 2L-1
const r = { grace: { lv: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 0 }, it: { g: 5 } } };
t(/Lv\.1 first \(Kindness\)/.test(G.why(r, 'g')), 'gate names the low emblem');
r.grace.lv.f = 1; t(G.up(r, 'g').level === 1 && /Lv\.3/.test(G.why(r, 'g')), 'Radiance Lv.1 at outer 1, Lv.2 needs 3');
for (const k of G.outer) r.grace.lv[k] = 3; t(G.up(r, 'g').level === 2, 'Radiance Lv.2 at outer 3');
for (const k of G.outer) r.grace.lv[k] = 20; r.grace.lv.g = 10; t(G.why(r, 'g') === 'Highest level reached.', 'Radiance max 10');
// bonus sums keys
const b = G.bonus({ grace: { lv: { a: 1, d: 1, g: 1 } } });
t(b.health === 8000 && b.attack === 400 && b.healthPercent === 18 && b.critDamage === 10 && b.damageBonus === 1.5, 'bonus adds Faith + Patience + Radiance');
// purchase bands
const seq = arr => { let i = 0; return () => arr[i++ % arr.length]; };
const count = got => Object.entries(got).reduce((a, [k, n]) => (a[k === 'g' ? 'core' : 'outer'] += n, a), { outer: 0, core: 0 });
let p = {}; t(eq(count(G.thank(p, 1.09, seq([0]))), { outer: 1, core: 0 }) && p.grace.it.a === 1, 'under 5: one outer');
p = {}; t(eq(count(G.thank(p, 10.99, seq([.5]))), { outer: 2, core: 0 }), '5-20: two outer');
p = {}; t(eq(count(G.thank(p, 20.99, seq([.99, .99, .99, .1]))), { outer: 3, core: 1 }) && p.grace.it.f === 3, '20-50: three outer + lucky Radiance');
p = {}; t(eq(count(G.thank(p, 20.99, seq([.5, .5, .5, .9]))), { outer: 3, core: 0 }), '20-50: no Radiance at 75%');
p = {}; t(eq(count(G.thank(p, 104.99, seq([.2]))), { outer: 4, core: 1 }) && p.grace.it.g === 1, '50+: four outer + one Radiance');
t(eq(G.thank({}, 0), {}) && /3 random Grace Sigils \+ a 25% chance/.test(G.promise(20.99)) && /1 Radiance Sigil/.test(G.promise(60)), 'free nothing; promise words');
p = { grace: { it: { a: 2 } } }; G.thank(p, 1, seq([0])); t(p.grace.it.a === 3, 'sigils stack');
// validation
t(G.valid({}) && G.valid({ lv: { a: 20, b: 19, c: 19, d: 19, e: 19, f: 19, g: 10 }, it: { b: 3 } }) && !G.valid({ lv: { a: 20, g: 10 } }), 'valid saves');
t(!G.valid(null) && !G.valid([]) && !G.valid({ lv: { a: 21 } }) && !G.valid({ lv: { g: 11 } }) && !G.valid({ lv: { x: 1 } }) && !G.valid({ it: { a: -1 } }) && !G.valid({ it: { a: 1.5 } }) && !G.valid({ lv: [] }), 'invalid saves');
console.log('Starlight Grace: ' + ok + ' checks PASS');
