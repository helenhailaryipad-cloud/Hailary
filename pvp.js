'use strict';
// PvP by stats (2026-12-19, user: "PvP by stats, a very important moment"). A duel is played blow by blow from the two fighters'
// real stats: ATK against DEF (Armor Piercing cuts DEF), Element ATK against Element DEF, Crit Rate against Crit RES, Crit DMG,
// Accuracy against Dodge, Block, DMG Bonus against DMG Reduction, Shield HP, Speed (who acts first and more often). So the same
// power can win or lose depending on how it is built, and the report after the fight says why and what to raise.
// AI adventurers get a stat sheet from the server curve (WonderScale) at the level of their power, shaped by a build (Striker,
// Guardian, Piercer, Swift, Balanced) and scaled back to exactly their shown power. Everything is seeded: the same fight with the
// same seed plays out the same. Placeholders.
const Pvp = {
  maxActs: 40, skillEvery: 4, skillMul: 2.2, hits: 4.5, spread: .3, luck: .3,
  defK: .5, penK: .9, penMax: .75, elemK: 3, elemDef: .5, critMax: .95, blockCut: .5,
  flat: ['atk', 'hp', 'def', 'pen', 'shield', 'eatk', 'edef'],
  caps: { crit: 75, dodge: 30, cres: 30, block: 40, dmgR: 50 },
  // name, flat multipliers, percent changes
  builds: [
    { id: 'striker', name: 'Striker', line: 'hits hard, thin armour', m: { atk: 1.12, hp: 1, def: .96 }, d: { cdmg: 60, crit: 6 } },
    { id: 'guardian', name: 'Guardian', line: 'thick armour and health', m: { atk: .88, hp: 1.12, def: 1.15 }, d: { block: 3, dmgR: 2 } },
    { id: 'piercer', name: 'Piercer', line: 'pierces armour', m: { atk: 1.1, def: .9, pen: 2.4 }, d: { acc: 20 } },
    { id: 'swift', name: 'Swift', line: 'fast, hard to hit', m: { hp: .9, def: .92 }, d: { speed: 40, dodge: 4, cres: 4 } },
    { id: 'balanced', name: 'Balanced', line: 'no weak spot', m: {}, d: {} }
  ],
  rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  clamp(n, a, b) { return Math.max(a, Math.min(b, n)); },
  // A fighter from a stats() object (gear-data.js).
  from(st, name) {
    return { name: name || '', atk: st.attack || 0, hp: st.health || 1, def: st.defense || 0, pen: st.penetration || 0, crit: st.crit || 0, cdmg: st.critDamage || 150,
      cres: st.critResistance || 0, acc: st.accuracy || 100, dodge: st.dodge || 0, dmgB: st.damageBonus || 0, dmgR: st.damageReduction || 0, block: st.block || 0,
      shield: st.shieldHealth || 0, eatk: st.elementalAttack || 0, edef: st.elementalDefense || 0, speed: st.speed || 100, level: st.level || 1 };
  },
  // Same formula as stats().power, split into the part that scales with the flat stats and the rest.
  parts(f) {
    const flat = f.atk * 5 * (1 + f.dmgB / 100) + (f.def * 4 + f.hp / 3) * (1 + f.dmgR / 100) + f.pen * 3 + f.shield / 3 + f.eatk * 3 + f.edef * 3;
    const pct = f.crit * 10 + f.speed + f.block * 15 + (f.acc - 100) * 12 + f.dodge * 18 + (f.cdmg - 165) * 8 + f.cres * 15;
    return { flat, pct };
  },
  mul() { return globalThis.WonderScale?.mul || 1; },
  power(f) { const p = this.parts(f); return Math.floor((p.flat + p.pct) * this.mul()); },
  scaleTo(f, P) {
    const p = this.parts(f), want = P / this.mul();
    // A power below what the percent stats alone are worth (a very weak hero): shrink everything evenly.
    if (want < p.pct * 1.5 && p.pct + p.flat > 0) {
      const u = want / (p.pct + p.flat);
      for (const key of this.flat) f[key] *= u;
      f.crit *= u; f.block *= u; f.dodge *= u; f.cres *= u; f.speed = Math.max(1, f.speed * u);
      f.acc = 100 + (f.acc - 100) * u; f.cdmg = 165 + (f.cdmg - 165) * u;
      return f;
    }
    const k = Math.max(1e-6, (want - p.pct) / Math.max(1, p.flat));
    if (Math.abs(k - 1) > .005) for (const key of this.flat) f[key] *= k;
    return f;
  },
  levelOf(P) {
    const W = globalThis.WonderScale; if (!W) return 1;
    let lo = 1, hi = 1500; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (W.power(m) < P) lo = m; else hi = m; }
    return Math.round((lo + hi) / 2);
  },
  build(seed) { return this.builds[(seed >>> 0) % this.builds.length]; },
  // An AI adventurer of shown power P. `seed` fixes the build and the small spread of its stats.
  ai(P, seed, name) {
    const W = globalThis.WonderScale, L = this.levelOf(P), r = this.rng(seed * 7 + 3), b = this.build(seed);
    const at = k => W ? W.at(L, k) : ({ atk: 90, hp: 1000, def: 55, edf: 10 })[k];
    const f = { name: name || '', level: L, atk: at('atk'), hp: at('hp'), def: at('def'), edef: at('edf') };
    Object.assign(f, { pen: f.def * .27, eatk: f.atk * .05, shield: f.hp * .015, crit: Math.min(75, 8 + L * .09), cdmg: 165 + L * .18, cres: Math.min(30, L * .045),
      acc: 100 + L * .18, dodge: Math.min(30, L * .045), dmgB: L * .05, dmgR: Math.min(50, L * .04), block: Math.min(40, L * .022), speed: 100 + L * .55 });
    for (const [k, m] of Object.entries(b.m)) f[k] *= m;
    for (const [k, d] of Object.entries(b.d)) f[k] += d;
    for (const [k, c] of Object.entries(this.caps)) f[k] = Math.min(c, f[k]);
    for (const k of this.flat) f[k] *= .94 + r() * .12;
    f.build = b.id;
    return this.scaleTo(f, P);
  },
  // One blow of a on d.
  hit(a, d, r, skill) {
    const out = { dmg: 0, miss: false, crit: false, block: false, skill: !!skill };
    if (r() >= this.clamp((a.acc - d.dodge) / 100, 0, 1)) { out.miss = true; r(); r(); r(); return out; }
    const pen = Math.min(this.penMax, a.pen / Math.max(1, d.def) * this.penK), def = d.def * (1 - pen), mit = def / (def + Math.max(1, a.atk) * this.defK);
    let dmg = a.atk * (1 - mit) + this.elemK * Math.max(0, a.eatk - d.edef * this.elemDef);
    dmg *= Math.max(.2, 1 + a.dmgB / 100 - d.dmgR / 100);
    if (r() < this.clamp((a.crit - d.cres) / 100, 0, this.critMax)) { out.crit = true; dmg *= Math.max(1, a.cdmg / 100); }
    if (r() < this.clamp(d.block / 100, 0, .6)) { out.block = true; dmg *= this.blockCut; }
    if (skill) dmg *= this.skillMul;
    out.dmg = Math.max(1, Math.round(dmg * (1 - this.spread + r() * this.spread * 2)));
    return out;
  },
  // Health is scaled so that two even fighters of that level trade about `hits` blows each (whatever the level: at low levels
  // DEF takes more off a blow than at high levels). The same factor for both sides, so it never changes who is stronger.
  poolCache: {},
  poolMul(L) {
    const key = Math.round(Math.max(1, L) / 10); if (this.poolCache[key]) return this.poolCache[key];
    const W = globalThis.WonderScale, P = W ? W.power(key * 10 || 1) : 1e4, a = this.ai(P, 4), b = this.ai(P, 9), bl = this.blow(a, b).dmg;
    const ch = this.clamp((a.crit - b.cres) / 100, 0, this.critMax), avg = bl * (1 + ch * (a.cdmg / 100 - 1)) * (1 + (this.skillMul - 1) / this.skillEvery) * (1 - b.block / 100 * this.blockCut);
    return (this.poolCache[key] = this.hits * avg / Math.max(1, b.hp + b.shield));
  },
  // The whole duel. `hp` = starting health share of each side (Star Duel carries health between fights).
  sim(A, B, seed, hp = [1, 1]) {
    const pm = this.poolMul(((A.level || this.levelOf(this.power(A))) + (B.level || this.levelOf(this.power(B)))) / 2);
    const r = this.rng(seed), F = [A, B], pool0 = F.map(f => (f.hp + f.shield) * pm), pool = pool0.map((p, i) => p * this.clamp(hp[i], 0, 1));
    const next = F.map(f => 100 / Math.max(1, f.speed)), acts = [], n = [0, 0], form = F.map(() => 1 - this.luck + r() * this.luck * 2); // the day's form of each side
    const st = F.map(() => ({ hits: 0, crits: 0, misses: 0, blocked: 0, dealt: 0, skills: 0, big: 0 }));
    let first = -1;
    for (let k = 0; k < this.maxActs && pool[0] > 0 && pool[1] > 0; k++) {
      const a = next[0] < next[1] || (next[0] === next[1] && A.speed >= B.speed) ? 0 : 1, b = 1 - a;
      if (first < 0) first = a;
      next[a] += 100 / Math.max(1, F[a].speed);
      const skill = ++n[a] % this.skillEvery === 0, h = this.hit(F[a], F[b], r, skill), s = st[a]; if (!h.miss) h.dmg = Math.max(1, Math.round(h.dmg * form[a]));
      pool[b] = Math.max(0, pool[b] - h.dmg);
      if (h.miss) s.misses++; else { s.hits++; s.dealt += h.dmg; s.big = Math.max(s.big, h.dmg); if (h.crit) s.crits++; if (skill) s.skills++; }
      if (h.block) st[b].blocked++;
      acts.push({ a, ...h, hp: [pool[0] / pool0[0], pool[1] / pool0[1]] });
    }
    const f = [pool[0] / pool0[0], pool[1] / pool0[1]], win = f[1] <= 0 ? f[0] > 0 : f[0] > 0 && f[0] > f[1];
    return { win, hp: f, acts, st, first, timeout: f[0] > 0 && f[1] > 0 };
  },
  odds(A, B, seed = 1, n = 30, hp) { let w = 0; for (let k = 0; k < n; k++) if (this.sim(A, B, seed + k * 101, hp).win) w++; return w / n; },
  // Average damage of a normal blow (no crit, no block) and the share DEF / DMG Reduction take off it.
  blow(a, d) {
    const pen = Math.min(this.penMax, a.pen / Math.max(1, d.def) * this.penK), def = d.def * (1 - pen), mit = def / (def + Math.max(1, a.atk) * this.defK);
    const raw = a.atk + this.elemK * a.eatk, got = (a.atk * (1 - mit) + this.elemK * Math.max(0, a.eatk - d.edef * this.elemDef)) * Math.max(.2, 1 + a.dmgB / 100 - d.dmgR / 100);
    return { dmg: got, cut: this.clamp(1 - got / Math.max(1, raw * (1 + a.dmgB / 100)), 0, 1), pen };
  },
  // Stats a player can raise, with what they cost in power (the stats() weights) and where they are raised.
  raise: [
    { k: 'atk', name: 'ATK', w: 5, where: 'gear enhance, Soulforge, pets' },
    { k: 'hp', name: 'HP', w: 1 / 3, where: 'Radiance, Wings room, companions' },
    { k: 'def', name: 'DEF', w: 4, where: 'Aegis, Forge Awaken' },
    { k: 'pen', name: 'Armor Piercing', w: 3, where: 'Soulforge, Hallowed Weapon' },
    { k: 'crit', name: 'Crit Rate', w: 10, where: 'Star Talents, Hallowed Weapon' },
    { k: 'cdmg', name: 'Crit DMG', w: 8, where: 'Star Talents, Astral Grimoire' },
    { k: 'cres', name: 'Crit RES', w: 15, where: 'Radiance, Wings room' },
    { k: 'dodge', name: 'Dodge', w: 18, where: 'Wings room, Footprint' },
    { k: 'acc', name: 'Accuracy', w: 12, where: 'Hallowed Weapon, Pet Aura' }
  ],
  capOf(k) { return k === 'acc' ? Infinity : this.caps[k] ?? Infinity; },
  // Which stat, for the same amount of power (6% of hers), raises her chance against this foe the most.
  tip(A, B, seed = 7) {
    const base = this.odds(A, B, seed, 24), dP = this.power(A) * .06 / this.mul(), out = [];
    for (const x of this.raise) {
      if (A[x.k] >= this.capOf(x.k)) continue;
      const C = { ...A }; C[x.k] = Math.min(this.capOf(x.k), C[x.k] + dP / x.w);
      if (C[x.k] - A[x.k] < 1e-6) continue;
      out.push({ ...x, gain: this.odds(C, B, seed, 24) - base, add: C[x.k] - A[x.k] });
    }
    out.sort((a, b) => b.gain - a.gain);
    return { base, best: out[0] && out[0].gain > 0 ? out[0] : null, list: out };
  },
  // Short report lines for the result window.
  report(A, B, res) {
    const me = res.st[0], op = res.st[1], lines = [], mb = this.blow(A, B), ob = this.blow(B, A);
    const pct = n => Math.round(n * 100) + '%';
    lines.push({ ok: mb.dmg >= ob.dmg, t: 'Your normal blow ' + this.short(mb.dmg) + ' · theirs ' + this.short(ob.dmg) });
    if (mb.cut > .2) lines.push({ ok: mb.pen > .2, t: 'Their armour took ' + pct(mb.cut) + ' off your blows' + (mb.pen < .15 ? ' (raise Armor Piercing)' : '') });
    if (me.hits) lines.push({ ok: me.crits / me.hits >= (op.hits ? op.crits / op.hits : 0), t: 'Your crits ' + me.crits + ' of ' + me.hits + ' · theirs ' + op.crits + ' of ' + op.hits });
    if (me.misses || op.misses) lines.push({ ok: op.misses >= me.misses, t: 'You missed ' + me.misses + ' · they missed ' + op.misses });
    if (me.blocked || op.blocked) lines.push({ ok: me.blocked >= op.blocked, t: 'You blocked ' + me.blocked + ' · they blocked ' + op.blocked });
    if (Math.abs(A.speed - B.speed) / Math.max(A.speed, B.speed) > .08) lines.push({ ok: A.speed > B.speed, t: (A.speed > B.speed ? 'You were faster' : 'They were faster') + ' (Speed ' + Math.round(A.speed) + ' / ' + Math.round(B.speed) + ')' });
    return lines.slice(0, 5);
  },
  short(n) { n = Math.round(n); const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]; for (const [v, s] of u) if (n >= v) return (n / v).toFixed(n >= v * 100 ? 0 : 1).replace(/\.0$/, '') + s; return String(n); },
  // Star Duel: the old duelSim shape ({win, hp, opHp, hits[{mine,dmg,a,b}]}) from a stat fight.
  duel(A, B, seed, hpA = 1) {
    const res = this.sim(A, B, seed, [hpA, 1]);
    return { win: res.win, hp: res.hp[0], opHp: res.hp[1], hits: res.acts.map(x => ({ mine: x.a === 0, dmg: x.dmg, a: x.hp[0], b: x.hp[1], crit: x.crit, miss: x.miss })), st: res.st };
  }
};
if (typeof globalThis !== 'undefined') globalThis.Pvp = Pvp;
// Battle report block for any result window (Arena, Star Duel, Storm Brawl, Guild War, Pet Siege, Totem War).
function pvpReport(me, them, st, name, build, cls) {
  const e = typeof esc === 'function' ? esc : x => String(x), lines = Pvp.report(me, them, { st }), tip = Pvp.tip(me, them), b = build || Pvp.builds.find(x => x.id === them.build) || Pvp.builds[4];
  return `<div class="ar-rep ${cls || ''}"><h4>Battle report</h4><p class="ar-rep-foe">${e(name || them.name || 'Rival')}: <b>${b.name}</b> · ${b.line}</p><ul>${lines.map(l => `<li class="${l.ok ? 'ok' : 'bad'}">${l.ok ? '▲' : '▼'} ${e(l.t)}</li>`).join('')}</ul>${tip.best ? `<p class="ar-rep-tip">Best upgrade against such rivals: <b>${tip.best.name}</b> <span class="w">(${e(tip.best.where)})</span></p>` : ''}</div>`;
}
