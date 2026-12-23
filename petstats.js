'use strict';
// Pet stats (2026-12-19, user: "pet characteristics"). Every pet has a role and a stat sheet, so pet-vs-pet fights (Pet Siege)
// are played blow by blow with the PvP formula (pvp.js `Pvp.hit`) instead of plain ATK sums. ATK is the pet's own ATK
// (WonderGear.petAttack: level, stars, rebirth, evolution, Mythic). The role shapes the rest: Striker hits hard and crits,
// Guardian has thick health / armour, blocks and draws enemy blows, Swift acts often and dodges, Mystic carries element power,
// accuracy and crit resistance. Rarity, stars, evolution and the badge rank add on top. Placeholders.
const PetStats = {
  roles: [
    { id: 'striker', name: 'Striker', line: 'hits hard, crits often', hp: .9, def: .85, crit: 12, cdmg: 40, speed: 0, dodge: 0, block: 0, acc: 5, cres: 0, eatk: .05 },
    { id: 'guardian', name: 'Guardian', line: 'thick armour, draws blows', hp: 1.35, def: 1.35, crit: 0, cdmg: 0, speed: -10, dodge: 0, block: 12, acc: 0, cres: 6, eatk: .03 },
    { id: 'swift', name: 'Swift', line: 'acts often, hard to hit', hp: .95, def: .9, crit: 5, cdmg: 10, speed: 35, dodge: 10, block: 0, acc: 8, cres: 2, eatk: .04 },
    { id: 'mystic', name: 'Mystic', line: 'element power, never misses', hp: 1, def: 1, crit: 4, cdmg: 20, speed: 10, dodge: 3, block: 0, acc: 18, cres: 8, eatk: .22 }
  ],
  rar: { Common: 0, Rare: 1, Epic: 2, 'Super Rare': 3, Legendary: 4, Mythic: 5 },
  hpK: 2.4, defK: .45, taunt: .55, maxActs: 70,
  // d0 Grove = Guardian, d1 Ember = Striker, d2 Moon = Mystic, d3 Star = Swift; familiars by their number.
  roleOf(id) { const n = Number(String(id).slice(1)) || 0, map = [1, 0, 3, 2]; return this.roles[n < 4 ? map[n] : (n * 3 + Math.floor(n / 10)) % 4]; },
  rarityOf(id) { const p = (globalThis.WonderGear?.familiars || []).find(x => x.id === id); return p ? (p.family === 'Fairies' ? 'Rare' : p.rarity) : ['Common', 'Rare', 'Epic', 'Super Rare'][Number(String(id).slice(1))] || 'Common'; },
  starsOf(s, id) { return id === 'd1' ? s?.emberStars || 0 : s?.petStars?.[id] || 0; },
  // A stat sheet from ATK and growth marks; `o` = {stars, evo, badge, level}.
  build(id, atk, o = {}) {
    const r = this.roleOf(id), q = this.rar[this.rarityOf(id)] || 0, st = o.stars || 0, ev = o.evo || 0, bd = o.badge || 0, L = o.level || 1;
    const A = Math.max(1, atk), bh = 1 + .03 * bd;
    return {
      id, name: o.name || '', role: r.id, atk: A, hp: A * this.hpK * r.hp * bh, def: A * this.defK * r.def * bh, pen: A * .1, shield: 0,
      eatk: A * r.eatk, edef: A * .08, crit: Math.min(75, 5 + r.crit + st * 2 + ev * 3 + q), cdmg: 150 + r.cdmg + ev * 10 + st * 3,
      cres: Math.min(30, r.cres + q * 1.5 + bd * .5), acc: 100 + r.acc + bd * .5, dodge: Math.min(30, r.dodge + ev), dmgB: q * 2 + ev * 2, dmgR: Math.min(40, q * 1.5 + bd * .3),
      block: Math.min(40, r.block + bd * .3), speed: 100 + r.speed + q * 4 + ev * 5 + Math.min(40, L * .2), level: L
    };
  },
  of(s, id) {
    const G = globalThis.WonderGear, atk = G ? G.petAttack(s, id) : 100, nm = (typeof item === 'function' && item(id)?.name) || id;
    return this.build(id, atk, { stars: this.starsOf(s, id), evo: globalThis.PetEvo ? PetEvo.stage(s, id) : 0, badge: G ? G.badgeRank(s, id) : 0, level: G ? G.petLevel(s, id) : 1, name: nm });
  },
  // A defender's pet of ATK `atk`, its marks from how strong it is.
  ai(id, atk, seed) {
    const r = globalThis.Pvp ? Pvp.rng(seed * 13 + 5) : Math.random, st = Math.min(6, Math.floor(r() * 4 + Math.log10(Math.max(10, atk)) - 1));
    return this.build(id, atk * (.9 + r() * .2), { stars: st, evo: Math.min(3, Math.floor(st / 2)), badge: Math.floor(r() * 6), level: 10 + Math.floor(Math.log10(Math.max(10, atk)) * 12) });
  },
  // Five against five. Each pet acts on its own speed clock; it strikes the weakest enemy, but an enemy Guardian draws `taunt` of
  // the blows. `hp` = starting health share of each side. Returns the acts (for the animation), totals and per-pet damage.
  fight(A, B, seed = 1, hp = [1, 1]) {
    const P = globalThis.Pvp, r = P.rng(seed), T = [A, B];
    const max = T.map(t => t.map(f => f.hp + f.shield)), cur = max.map((m, i) => m.map(x => x * Math.max(0, Math.min(1, hp[i]))));
    const clock = [], n = T.map(t => t.map(() => 0)), dealt = T.map(t => t.map(() => 0)), st = T.map(() => ({ hits: 0, crits: 0, misses: 0, blocked: 0, kos: 0, skills: 0 }));
    T.forEach((t, s) => t.forEach((f, i) => { if (cur[s][i] > 0) clock.push({ s, i, t: 100 / Math.max(1, f.speed) * (.6 + r() * .4) }); }));
    const acts = [];
    for (let k = 0; k < this.maxActs; k++) {
      const alive = cur.map(c => c.some(x => x > 0)); if (!alive[0] || !alive[1]) break;
      clock.sort((a, b) => a.t - b.t || a.s - b.s); const c = clock.find(x => cur[x.s][x.i] > 0); if (!c) break;
      const a = T[c.s][c.i], o = 1 - c.s, foes = T[o].map((f, j) => j).filter(j => cur[o][j] > 0);
      const guards = foes.filter(j => T[o][j].role === 'guardian');
      const j = guards.length && r() < this.taunt ? guards[Math.floor(r() * guards.length)] : foes.reduce((m, x) => cur[o][x] / max[o][x] < cur[o][m] / max[o][m] ? x : m, foes[0]);
      c.t += 100 / Math.max(1, a.speed);
      const skill = ++n[c.s][c.i] % P.skillEvery === 0, h = P.hit(a, T[o][j], r, skill), sx = st[c.s];
      const dmg = h.miss ? 0 : Math.min(cur[o][j], h.dmg);
      cur[o][j] -= dmg; dealt[c.s][c.i] += dmg;
      if (h.miss) sx.misses++; else { sx.hits++; if (h.crit) sx.crits++; if (skill) sx.skills++; }
      if (h.block) st[o].blocked++;
      const ko = !h.miss && cur[o][j] <= 0; if (ko) sx.kos++;
      acts.push({ s: c.s, i: c.i, j, got: dmg, dmg: h.miss ? 0 : h.dmg, miss: h.miss, crit: h.crit, block: h.block, skill, ko, hp: cur[o][j] / max[o][j] });
    }
    const tot = max.map(m => m.reduce((a, b) => a + b, 0)), left = cur.map((c, i) => c.reduce((a, b) => a + b, 0) / tot[i]);
    return { acts, left, dealt, st, win: left[1] <= 0 && left[0] > 0, share: dealt[0].reduce((a, b) => a + b, 0) / tot[1] };
  },
  // Lines for a team report after a fight.
  report(A, B, res) {
    const me = res.st[0], op = res.st[1], P = globalThis.Pvp, avg = (t, k) => t.reduce((a, f) => a + f[k], 0) / t.length, lines = [];
    const best = res.dealt[0].reduce((m, x, i) => x > res.dealt[0][m] ? i : m, 0);
    lines.push({ ok: res.win, t: res.win ? 'Every defender pet fell' : Math.round(res.left[1] * 100) + '% of their pets\' health left' });
    lines.push({ ok: me.crits >= op.crits, t: 'Crits ' + me.crits + ' · theirs ' + op.crits + ' · misses ' + me.misses + ' · blocked ' + op.blocked });
    lines.push({ ok: true, t: 'Best: ' + (A[best].name || A[best].id) + ' (' + this.role(A[best].role).name + ')' });
    let tip = '';
    const bl = A.map(f => P.blow(f, B[0]).dmg), ob = B.map(f => P.blow(f, A[0]).dmg);
    if (avg(A, 'speed') < avg(B, 'speed') - 8) tip = 'Their pets are faster: evolve pets and raise their rarity for Speed.';
    else if (bl.reduce((a, b) => a + b, 0) < ob.reduce((a, b) => a + b, 0) * .85) tip = 'Their blows are heavier: feed, star and rebirth pets for ATK.';
    else if (!A.some(f => f.role === 'guardian') && B.some(f => f.role === 'striker')) tip = 'Take a Guardian: it draws their blows and blocks.';
    else if (avg(A, 'crit') < avg(B, 'crit')) tip = 'Stars and evolution raise Crit Rate.';
    else tip = 'More pet levels and stars bring more damage.';
    return { lines, tip };
  },
  role(id) { return this.roles.find(r => r.id === id) || this.roles[0]; },
  // Dungeon halls and the Cloud War hall (2026-12-19, user: "pets are not only for PvP"): the same sheet shapes the pet's bolts.
  // Speed shortens the time between bolts (at most x`paceMax`), Crit Rate / Crit DMG crit the bolt, element power adds to it,
  // and every Guardian pet in the team has `guardOdds` to take part of a blow meant for the hero (`guardCut`), at most `guardMax`.
  paceMax: 1.35, elemMax: .5, guardOdds: .2, guardMax: .45, guardCut: .5,
  dun(f) {
    return { pace: 1 / Math.min(this.paceMax, Math.max(1, 1 + (f.speed - 100) / 300)), crit: Math.min(.6, f.crit / 100), cdmg: Math.max(1.2, f.cdmg / 100),
      elem: 1 + Math.min(this.elemMax, f.eatk / Math.max(1, f.atk)) };
  },
  bolt(f, dmg, r = Math.random) { const d = this.dun(f), crit = r() < d.crit; return { dmg: Math.max(1, Math.round(dmg * d.elem * (crit ? d.cdmg : 1))), crit }; },
  guardChance(team) { return Math.min(this.guardMax, team.filter(f => f && f.role === 'guardian').length * this.guardOdds); }
};
globalThis.PetStats = PetStats;
