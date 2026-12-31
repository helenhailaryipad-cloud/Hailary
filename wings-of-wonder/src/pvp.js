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
  from(st, name, save) {
    const f = { name: name || '', atk: st.attack || 0, hp: st.health || 1, def: st.defense || 0, pen: st.penetration || 0, crit: st.crit || 0, cdmg: st.critDamage || 150,
      cres: st.critResistance || 0, acc: st.accuracy || 100, dodge: st.dodge || 0, dmgB: st.damageBonus || 0, dmgR: st.damageReduction || 0, block: st.block || 0,
      shield: st.shieldHealth || 0, eatk: st.elementalAttack || 0, edef: st.elementalDefense || 0, speed: st.speed || 100, level: st.level || 1 };
    if (save) { f.pr = this.procsOf(save); if (f.pr.sparkAtk) { f.pr.spark = f.pr.sparkAtk / Math.max(1, f.atk); delete f.pr.sparkAtk; } }
    return f;
  },
  // Talents and companion skills in PvP (2026-12-20, CP audit: they worked only in dungeons). `pr` on a fighter:
  // stun / lash / stunned / regen = Star Talents procs (percent), spark = Elf ATK as a share of hero ATK (Sparkstrike every second),
  // heal = Mount heal share every 10 s, thorns / tide / fury / whip = Mount / Cloak / Footprint / Tail skills on.
  procsOf(save) {
    const pr = {}, T = typeof Talents !== 'undefined' ? Talents : globalThis.Talents, C = typeof CompUp !== 'undefined' ? CompUp : globalThis.CompUp;
    try { if (T?.procs) Object.assign(pr, T.procs(save)); } catch (e) {}
    try {
      if (C?.procOn) {
        if (C.procOn(save, 'elf', 0)) pr.sparkAtk = C.sparkAtk(save) * C.sparkShare;
        if (C.mountOn(save, 0)) pr.heal = C.mountHealShare;
        if (C.mountOn(save, 4)) pr.thorns = 1;
        if (C.procOn(save, 'cloak', 4)) pr.tide = 1;
        if (C.procOn(save, 'footprint', 2)) pr.fury = 1;
        if (C.procOn(save, 'tail', 3)) pr.whip = 1;
      }
    } catch (e) {}
    delete pr.boss;
    return pr;
  },
  // AI adventurers have talents / companions by their level (placeholders; the hero must not get these for free).
  aiProcs(L) {
    // Star Talents open at Lv. 380 with a point a level (a full talent tree ~ Lv. 880); companions by their own levels
    const t = Math.min(1, Math.max(0, L - 400) / 480), pr = { spark: .02, heal: L >= 40 ? .05 : 0 };
    if (t) Object.assign(pr, { stun: +(18 * t).toFixed(1), lash: +(20 * t).toFixed(1), stunned: +(20 * t).toFixed(1), regen: +(5 * t).toFixed(1) });
    if (L >= 150) pr.thorns = 1; if (L >= 200) pr.fury = 1; if (L >= 300) pr.whip = 1; if (L >= 400) pr.tide = 1;
    return pr;
  },
  // proc timing: a PvP second is `secPer` of an even fighter's act time, so a duel lasts ~15 s and the 10 s / 60 s skills can fire
  secPer: 1.6, procCd: { stunImmune: 4, tide: [.1, .5, 3, 60], fury: [.1, 10, 5, 60], whip: [.12, 1.5, 30], thorns: [.2, .25] },
  // Power = WonderScale.cp (the combat formulas, same as stats().power). Fighters are linear in their flat stats.
  power(f) { const W = globalThis.WonderScale; return Math.floor(W.cp(f) * W.mul); },
  mul() { return globalThis.WonderScale?.mul || 1; },
  scaleTo(f, P) {
    const k = globalThis.WonderScale.cpScale(f, P / this.mul());
    if (Number.isFinite(k) && Math.abs(k - 1) > .005) for (const key of this.flat) f[key] *= k;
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
    // percent stats of a full-day player at that level (365-day sim 2026-12-20; Speed, Crit DMG and Shield climb faster past Lv. 900)
    const late = Math.max(0, L - 900);
    Object.assign(f, { pen: f.def * .33, eatk: f.atk * .045, shield: f.hp * (.015 + late * .001), crit: Math.min(75, 8 + L * .12), cdmg: 165 + L * .18 + late * .8, cres: Math.min(30, L * .06),
      acc: 100 + L * .18, dodge: Math.min(30, L * .045), dmgB: L * .05, dmgR: Math.min(50, L * .04), block: Math.min(40, L * .022), speed: 100 + L * .5 + late * 1.2 });
    for (const [k, m] of Object.entries(b.m)) f[k] *= m;
    for (const [k, d] of Object.entries(b.d)) f[k] += d;
    for (const [k, c] of Object.entries(this.caps)) f[k] = Math.min(c, f[k]);
    for (const k of this.flat) f[k] *= .94 + r() * .12;
    f.build = b.id; f.pr = this.aiProcs(L);
    return this.scaleTo(f, P);
  },
  // One blow of a on d.
  hit(a, d, r, skill, mod) {
    const out = { dmg: 0, miss: false, crit: false, block: false, skill: !!skill };
    if (r() >= this.clamp((a.acc - d.dodge) / 100, 0, 1)) { out.miss = true; r(); r(); r(); return out; }
    const pen = Math.min(this.penMax, a.pen / Math.max(1, d.def) * this.penK), def = d.def * (1 - pen), mit = def / (def + Math.max(1, a.atk) * this.defK);
    let dmg = a.atk * (1 - mit) + this.elemK * Math.max(0, a.eatk - d.edef * this.elemDef);
    dmg *= Math.max(0, 1 + a.dmgB / 100) * (1 - Math.min(50, d.dmgR) / 100); // as in the dungeons (world.js) and WonderScale.cp
    if (r() < this.clamp((a.crit + (mod?.crit || 0) - d.cres) / 100, 0, this.critMax)) { out.crit = true; dmg *= Math.max(1, a.cdmg / 100); }
    if (r() < this.clamp(d.block / 100, 0, .6)) { out.block = true; dmg *= this.blockCut; }
    if (skill) dmg *= this.skillMul;
    if (mod?.cut) dmg *= 1 - mod.cut;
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
    const evenSp = (A.speed + B.speed) / 2, ps = F.map(() => ({ spark: 0, tick: 0, furyUntil: -1, furyReady: 0, tideUntil: -1, tideReady: 0, whipReady: 0, stunUntil: -1, stunFree: 0, stagger: 0 }));
    let first = -1;
    for (let k = 0; k < this.maxActs && pool[0] > 0 && pool[1] > 0; k++) {
      const a = next[0] < next[1] || (next[0] === next[1] && A.speed >= B.speed) ? 0 : 1, b = 1 - a;
      if (first < 0) first = a;
      const tNow = next[a], sec = tNow * evenSp / 100 * this.secPer, pa = F[a].pr || {}, pd = F[b].pr || {}, P = ps[a], Q = ps[b];
      next[a] += 100 / Math.max(1, F[a].speed) + (P.stagger || 0); P.stagger = 0;
      const procs = [];
      // ticks since this side's last act: Sparkstrike (every second) and heals (every 10 s)
      if (pa.spark && pool[b] > 0) { const n2 = Math.floor(sec) - P.spark; if (n2 > 0) { P.spark += n2; const e = this.blow(F[a], F[b]).dmg * pa.spark * n2 * form[a]; const d2 = Math.max(1, Math.round(e)); pool[b] = Math.max(0, pool[b] - d2); st[a].dealt += d2; st[a].spark = (st[a].spark || 0) + d2; procs.push({ k: 'spark', n: d2 }); } }
      if ((pa.heal || pa.regen) && pool[a] > 0) { const n3 = Math.floor(sec / 10) - P.tick; if (n3 > 0) { P.tick += n3; const h2 = pool0[a] * ((pa.heal || 0) + (pa.regen || 0) / 100) * n3; const was = pool[a]; pool[a] = Math.min(pool0[a], pool[a] + h2); const got = Math.round(pool[a] - was); if (got > 0) { st[a].healed = (st[a].healed || 0) + got; procs.push({ k: 'heal', n: got }); } } }
      if (pool[b] <= 0 || pool[a] <= 0) { acts.push({ a, dmg: 0, miss: false, procs, hp: [pool[0] / pool0[0], pool[1] / pool0[1]] }); break; }
      if (pa.fury && sec >= P.furyReady && r() < this.procCd.fury[0]) { P.furyUntil = sec + this.procCd.fury[2]; P.furyReady = sec + this.procCd.fury[3]; procs.push({ k: 'fury' }); }
      const tideOn = pd.tide && sec < Q.tideUntil;
      const skill = ++n[a] % this.skillEvery === 0, h = this.hit(F[a], F[b], r, skill, { crit: sec < P.furyUntil ? this.procCd.fury[1] : 0, cut: tideOn ? this.procCd.tide[1] : 0 }), s = st[a]; if (!h.miss) h.dmg = Math.max(1, Math.round(h.dmg * form[a]));
      if (!h.miss) {
        let extra = 0;
        if (pa.stunned && sec < Q.stunUntil) extra += h.dmg * pa.stunned / 100;
        if (pa.lash && r() < pa.lash / 100) { extra += h.dmg * .6; procs.push({ k: 'lash' }); }
        h.dmg = Math.round(h.dmg + extra);
        if (pa.stun && sec >= Q.stunFree && r() < pa.stun / 100) { const d1 = 100 / Math.max(1, F[b].speed) * (1 / this.secPer); next[b] = Math.max(next[b], tNow) + d1 * 1.6; Q.stunUntil = sec + 1; Q.stunFree = sec + this.procCd.stunImmune; procs.push({ k: 'stun' }); }
        if (pd.tide && !tideOn && sec >= Q.tideReady && r() < this.procCd.tide[0]) { Q.tideUntil = sec + this.procCd.tide[2]; Q.tideReady = sec + this.procCd.tide[3]; procs.push({ k: 'tide', d: b }); }
        if (pd.whip && sec >= Q.whipReady && r() < this.procCd.whip[0]) { Q.whipReady = sec + this.procCd.whip[2]; P.stagger = this.procCd.whip[1] / this.secPer * 100 / evenSp; procs.push({ k: 'whip', d: b }); }
      }
      pool[b] = Math.max(0, pool[b] - h.dmg);
      if (!h.miss && pd.thorns && pool[b] > 0 && pool[b] < pool0[b] * this.procCd.thorns[0]) { const back = Math.round(h.dmg * this.procCd.thorns[1]); pool[a] = Math.max(0, pool[a] - back); st[b].dealt += back; procs.push({ k: 'thorns', d: b, n: back }); }
      if (h.miss) s.misses++; else { s.hits++; s.dealt += h.dmg; s.big = Math.max(s.big, h.dmg); if (h.crit) s.crits++; if (skill) s.skills++; }
      if (h.block) st[b].blocked++;
      for (const pc of procs) { const who = pc.d ?? a; st[who].procs = (st[who].procs || 0) + 1; }
      acts.push({ a, ...h, procs, hp: [pool[0] / pool0[0], pool[1] / pool0[1]] });
    }
    const f = [pool[0] / pool0[0], pool[1] / pool0[1]], win = f[1] <= 0 ? f[0] > 0 : f[0] > 0 && f[0] > f[1];
    return { win, hp: f, acts, st, first, timeout: f[0] > 0 && f[1] > 0 };
  },
  // Talents / companions in the many-fighter modes (Storm Brawl, Totem War; 2026-12-20). Real fight time `t` (s) is turned into PvP
  // seconds by `gap` (one even blow = `secPer` PvP seconds). `f` / `o` carry F (stat fighter), hp, maxhp, cd, form, st, ps (proc state).
  // Returns {dmg, back, procs, stun} for one blow of f on o; the caller applies dmg to o, back to f, stun (seconds) to o.cd.
  meleeHit(f, o, t, gap, r, skill, boost = 1) {
    const sec = t * this.secPer / gap, pa = f.F.pr || {}, pd = o.F.pr || {}, procs = [], C = this.procCd;
    const P = f.ps || (f.ps = { spark: sec, tick: sec, furyUntil: -1, furyReady: 0, tideUntil: -1, tideReady: 0, whipReady: 0, stunUntil: -1, stunFree: 0 });
    const Q = o.ps || (o.ps = { spark: sec, tick: sec, furyUntil: -1, furyReady: 0, tideUntil: -1, tideReady: 0, whipReady: 0, stunUntil: -1, stunFree: 0 });
    let extra = 0, heal = 0, stun = 0, back = 0;
    if (pa.spark) { const n = Math.floor(sec - P.spark); if (n > 0) { P.spark += n; const e = Math.max(1, Math.round(this.blow(f.F, o.F).dmg * pa.spark * n * (f.form || 1))); extra += e; f.st && (f.st.spark = (f.st.spark || 0) + e); procs.push({ k: 'spark', n: e }); } }
    if (pa.heal || pa.regen) { const n = Math.floor((sec - P.tick) / 10); if (n > 0) { P.tick += n * 10; heal = f.maxhp * ((pa.heal || 0) + (pa.regen || 0) / 100) * n; const was = f.hp; f.hp = Math.min(f.maxhp, f.hp + heal); const got = Math.round(f.hp - was); if (got > 0) { f.st && (f.st.healed = (f.st.healed || 0) + got); procs.push({ k: 'heal', n: got }); } } }
    if (pa.fury && sec >= P.furyReady && r() < C.fury[0]) { P.furyUntil = sec + C.fury[2]; P.furyReady = sec + C.fury[3]; procs.push({ k: 'fury' }); }
    const tideOn = pd.tide && sec < Q.tideUntil;
    const h = this.hit(f.F, o.F, r, skill, { crit: sec < P.furyUntil ? C.fury[1] : 0, cut: tideOn ? C.tide[1] : 0 });
    let dmg = h.miss ? 0 : Math.max(1, Math.round(h.dmg * (f.form || 1) * boost));
    if (!h.miss) {
      if (pa.stunned && sec < Q.stunUntil) dmg += Math.round(dmg * pa.stunned / 100);
      if (pa.lash && r() < pa.lash / 100) { dmg += Math.round(dmg * .6); procs.push({ k: 'lash' }); }
      if (pa.stun && sec >= Q.stunFree && r() < pa.stun / 100) { stun = gap * 1.6 / this.secPer; Q.stunUntil = sec + 1; Q.stunFree = sec + C.stunImmune; procs.push({ k: 'stun' }); }
      if (pd.tide && !tideOn && sec >= Q.tideReady && r() < C.tide[0]) { Q.tideUntil = sec + C.tide[2]; Q.tideReady = sec + C.tide[3]; procs.push({ k: 'tide', d: 1 }); }
      if (pd.whip && sec >= Q.whipReady && r() < C.whip[0]) { Q.whipReady = sec + C.whip[2]; f.cd = (f.cd || 0) + C.whip[1] * gap / this.secPer; procs.push({ k: 'whip', d: 1 }); }
      const left = o.hp - dmg - extra;
      if (pd.thorns && left > 0 && left < o.maxhp * C.thorns[0]) { back = Math.round(dmg * C.thorns[1]); procs.push({ k: 'thorns', d: 1, n: back }); }
    }
    if (f.st) f.st.procs = (f.st.procs || 0) + procs.filter(x => !x.d).length;
    if (o.st) o.st.procs = (o.st.procs || 0) + procs.filter(x => x.d).length;
    return { ...h, dmg, extra, total: dmg + extra, back, stun, procs };
  },
  odds(A, B, seed = 1, n = 30, hp) { let w = 0; for (let k = 0; k < n; k++) if (this.sim(A, B, seed + k * 101, hp).win) w++; return w / n; },
  // Average damage of a normal blow (no crit, no block) and the share DEF / DMG Reduction take off it.
  blow(a, d) {
    const pen = Math.min(this.penMax, a.pen / Math.max(1, d.def) * this.penK), def = d.def * (1 - pen), mit = def / (def + Math.max(1, a.atk) * this.defK);
    const raw = a.atk + this.elemK * a.eatk, got = (a.atk * (1 - mit) + this.elemK * Math.max(0, a.eatk - d.edef * this.elemDef)) * Math.max(0, 1 + a.dmgB / 100) * (1 - Math.min(50, d.dmgR) / 100);
    return { dmg: got, cut: this.clamp(1 - got / Math.max(1, raw * (1 + a.dmgB / 100)), 0, 1), pen };
  },
  // Stats a player can raise and where they are raised (`w` is no longer used: the tip measures each stat's worth with WonderScale.cp).
  raise: [
    { k: 'atk', name: 'ATK', w: 5, where: 'gear enhance, Starforge, pets' },
    { k: 'hp', name: 'HP', w: 1 / 3, where: 'Sunring, Wings room, companions' },
    { k: 'def', name: 'DEF', w: 4, where: 'Aegis, Forge Awaken' },
    { k: 'pen', name: 'Armor Piercing', w: 3, where: 'Starforge, Hallowed Weapon' },
    { k: 'crit', name: 'Crit Rate', w: 10, where: 'Star Talents, Hallowed Weapon' },
    { k: 'cdmg', name: 'Crit DMG', w: 8, where: 'Star Talents, Astral Grimoire' },
    { k: 'cres', name: 'Crit RES', w: 15, where: 'Sunring, Wings room' },
    { k: 'dodge', name: 'Dodge', w: 18, where: 'Wings room, Footprint' },
    { k: 'acc', name: 'Accuracy', w: 12, where: 'Hallowed Weapon, Pawlight' },
    { k: 'speed', name: 'Speed', w: 1, where: 'boots enhance, Footprint' },
    { k: 'eatk', name: 'ELEM. ATK', w: 3, where: 'necklace and amulet enhance, Cloak' }
  ],
  capOf(k) { return k === 'acc' ? Infinity : this.caps[k] ?? Infinity; },
  // Which stat, for the same amount of power (6% of hers), raises her chance against this foe the most.
  tip(A, B, seed = 7) {
    const base = this.odds(A, B, seed, 24), dP = globalThis.WonderScale.cp(A) * .06, out = [];
    for (const x of this.raise) {
      if (A[x.k] >= this.capOf(x.k)) continue;
      const E = { ...A }, eps = Math.max(1e-3, Math.abs(A[x.k]) * 1e-4); E[x.k] += eps;
      const per = (globalThis.WonderScale.cp(E) - globalThis.WonderScale.cp(A)) / eps; if (!(per > 0)) continue; // worth nothing more (past what counts)
      const C = { ...A }; C[x.k] = Math.min(this.capOf(x.k), C[x.k] + dP / per);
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
    const extra = x => (x.spark || 0) + (x.healed || 0), mx = extra(me), ox = extra(op);
    if (mx || ox || me.procs || op.procs) lines.push({ ok: mx + (me.procs || 0) >= ox + (op.procs || 0), t: 'Talents & companions: ' + (me.procs || 0) + ' effects' + (mx ? ' (' + this.short(mx) + ')' : '') + ' · theirs ' + (op.procs || 0) + (ox ? ' (' + this.short(ox) + ')' : '') });
    if (Math.abs(A.speed - B.speed) / Math.max(A.speed, B.speed) > .08) lines.push({ ok: A.speed > B.speed, t: (A.speed > B.speed ? 'You were faster' : 'They were faster') + ' (Speed ' + Math.round(A.speed) + ' / ' + Math.round(B.speed) + ')' });
    return lines.slice(0, 6);
  },
  short(n) { n = Math.round(n); const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]; for (const [v, s] of u) if (n >= v) return (n / v).toFixed(n >= v * 100 ? 0 : 1).replace(/\.0$/, '') + s; return String(n); },
  // Star Duel: the old duelSim shape ({win, hp, opHp, hits[{mine,dmg,a,b}]}) from a stat fight.
  duel(A, B, seed, hpA = 1) {
    const res = this.sim(A, B, seed, [hpA, 1]);
    return { win: res.win, hp: res.hp[0], opHp: res.hp[1], hits: res.acts.map(x => ({ mine: x.a === 0, dmg: x.dmg, a: x.hp[0], b: x.hp[1], crit: x.crit, miss: x.miss, procs: x.procs })), acts: res.acts, st: res.st };
  }
};
if (typeof globalThis !== 'undefined') globalThis.Pvp = Pvp;
// Words for talent / companion effects in fight replays: [text, colour class, side it shows over (0 attacker, 1 target)].
const PVP_PROC = { spark: ['Elf', 'spark', 1], heal: ['+HP', 'heal', 0], lash: ['Thornlash', 'lash', 1], stun: ['Stunned', 'stun', 1], fury: ['Fury', 'fury', 0], tide: ['Riptide', 'tide', 1], whip: ['Tail Whip', 'whip', 1], thorns: ['Thorns', 'lash', 0] };
function pvpProcWord(pc) { const w = PVP_PROC[pc.k] || [pc.k, '', 0]; return { text: pc.k === 'heal' ? '+' + Pvp.short(pc.n) : pc.n ? w[0] + ' -' + Pvp.short(pc.n) : w[0], cls: w[1], side: w[2] }; }
// Battle report block for any result window (Arena, Star Duel, Storm Brawl, Guild War, Pet Siege, Totem War).
function pvpReport(me, them, st, name, build, cls) {
  const e = typeof esc === 'function' ? esc : x => String(x), lines = Pvp.report(me, them, { st }), tip = Pvp.tip(me, them), b = build || Pvp.builds.find(x => x.id === them.build) || Pvp.builds[4];
  return `<div class="ar-rep ${cls || ''}"><h4>Battle report</h4><p class="ar-rep-foe">${e(name || them.name || 'Rival')}: <b>${b.name}</b> · ${b.line}</p><ul>${lines.map(l => `<li class="${l.ok ? 'ok' : 'bad'}">${l.ok ? '▲' : '▼'} ${e(l.t)}</li>`).join('')}</ul>${tip.best ? `<p class="ar-rep-tip">Best upgrade against such rivals: <b>${tip.best.name}</b> <span class="w">(${e(tip.best.where)})</span></p>` : ''}</div>`;
}
