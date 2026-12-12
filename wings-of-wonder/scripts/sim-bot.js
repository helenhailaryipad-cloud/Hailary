// Economy bot (plan step 4, 2026-12-11). Runs inside the game's vm context (see sim-economy.mjs): every simulated UTC day it
// does every daily activity with the game's own reward rules, then spends what it has on the game's own upgrade rules.
// Engagement "full" = a player who closes every daily (the user's own play); "half" skips roughly half of it.
var SIM_STAGES = 3;
var SIM = { fail: {}, log: [] };
var SIM_RES = { gold: s => s.gold || 0, prisms: s => s.scales || 0, pearls: s => s.pearls || 0, wishes: s => s.tickets || 0, crystals: s => WonderGear.state(s).materials.stone || 0, shards: s => WonderGear.state(s).materials.shard || 0, essence: s => WonderGear.state(s).materials.essence || 0, treats: s => (s.bag || {}).petTreat || 0, ritetix: s => Object.values(s.rites?.t || {}).reduce((a, b) => a + b, 0) + (s.rites?.v || 0) };
function simTry(tag, f) { SIM.tag = tag; const b = {}; for (const k in SIM_RES) b[k] = SIM_RES[k](S); try { return f(); } finally { if (SIM.flow) for (const k in SIM_RES) { const d = SIM_RES[k](S) - b[k]; if (d) { const o = SIM.flow[k] ??= {}; o[tag] = (o[tag] || 0) + d; } } } }
function simTryOld(tag, f) { try { return f(); } catch (e) { SIM.fail[tag] = (SIM.fail[tag] || 0) + 1; SIM.lastErr = SIM.lastErr || {}; SIM.lastErr[tag] = String(e && e.message || e).slice(0, 140); return null; } }
var simRand = (() => { let x = 12345; return () => (x = (x * 16807) % 2147483647) / 2147483647; })();
function simPower() { return WonderGear.stats(S).power; }
function simLv() { return WonderProgress.level(S.xp); }
// one guardian win, paid like Boss Sweep (sweepGo) without the sweep limit
function simGuardian(d, now) {
  const A = WonderAdventure;
  if (!A.spendStamina(S, now, A.bossEnergy(d.tier))) return false;
  S.dungeonWins = (S.dungeonWins || 0) + 1;
  WonderGear.bossLoot(S, d.id, simRand); const bonus = A.victory(S, d.id);
  gain(Math.round(d.gold * MustDo.timedMul('gold', now)) + bonus, d.wishes, d.xp);
  WonderGear.addSeals(S, 30); S.pearls = (S.pearls || 0) + Topup.guardianPearls; WonderGear.bagAdd(S, 'chest1', Patron.perk(S, 'chests'));
  trailTick('dungeon'); Trail.pay(S, { voucher: Trail.dungeonTickets }, now);
  return true;
}
function simDaily(now, mode) {
  const lv = simLv(), A = WonderAdventure, half = mode === 'half';
  // Guardian Hunt: all free energy on the hardest guardian her level allows (tier = gear tier)
  simTry('guardian', () => {
    const ok = DUNGEONS.filter(d => d.recommended <= lv && !WonderGear.bossTryout(d.id));
    const d = ok[ok.length - 1]; if (!d) return;
    let n = 0; while (simGuardian(d, now) && n < 60) { n++; if (half && n >= 7) break; }
    SIM.day.guardians = n; SIM.day.tier = d.tier;
  });
  simTry('wheel', () => { A.stepClaimAll && A.stepClaimAll(S); let k = 0; while (A.spin(S, simRand) && k++ < 20); });
  // EXP Forest: two entries with two AI allies (x2)
  simTry('expForest', () => { for (let i = 0; i < 2; i++) if (WonderProgress.consume(S)) { gain(0, 0, expBaseXP() * 2); trailTick('expdun'); } });
  // Material Dungeons: Auto Sweep
  simTry('matdun', () => { const lv = simLv(), pw = simPower(); for (const d of MatDun.list) { let k = 0; while (k++ < 6 && MatDun.left(S, d.id, now) > 0) { let done = false; for (let i = 3; i >= 0 && !done; i--) { if (!MatDun.unlocked(d.id, i, lv)) continue; const r = MatDun.raid(S, d.id, i, pw, lv, now); if (r?.win) done = true; } if (!done) break; } } });
  // Resource Realms: push a floor when every boss is ready, else sweep the best floor
  simTry('realms', () => {
    const pw = simPower();
    for (const R of Realms.list) {
      if (R.gear || R.paid) continue;
      if (Realms.hallOpen && !Realms.hallOpen(S, R.id)) continue;
      let guard = 0;
      while (Realms.left(S, R.id, now) > 0 && guard++ < 6) {
        const v = Realms.state(S, now), f = (v.best[R.id] || 0) + 1;
        const r = f <= Realms.floorsOf(R.id) && Realms.open(S, R.id, f) ? Realms.run(S, R.id, f, -1, pw, 1, now) : null;
        if (r && r.win) { trailTick('realm'); continue; }
        if (!Realms.sweep(S, R.id, 1, now)) break; trailTick('realm');
      }
    }
  });
  // Challenge: idle loot, then every stage her power clears
  simTry('challenge', () => { Challenge.claimIdle(S, now); const pw = simPower(); let k = 0; while (pw >= Challenge.power(S.exploreCleared || 0) && k++ < SIM_STAGES && Challenge.win(S, S.exploreCleared || 0, now)); });
  if (!half) {
    // mini games: two rewarded runs of the five run-limited games, at a middling score (placeholder income per run)
    simTry('minigames', () => { for (let i = 0; i < 10; i++) gain(450, 120, 60); });
    simTry('blessings', () => Blessings.claim(S, now));
    simTry('store', () => Store.claimGift(S, now));
    simTry('rites', () => { if (Rites.freeReady(S, now)) Rites.pull(S, 1, simRand, now, true); });
  }
  // gacha: swap all vouchers, claim Wishwell goals, pull with every ticket (no prisms); count pulls per rite
  simTry('gacha', () => {
    const v = S.rites || {}; if (v.v) Rites.redeem(S, v.v, now);
    if (typeof Wishwell !== 'undefined') Wishwell.claimAll(S, now);
    const per = Rites.period(now), id = Rites.rite(per).id; S.rites.auto = false;
    if (SIM_PACKS) for (let i = 0; i < Rites.packs.length; i++) if ((S.scales || 0) >= Rites.packs[i]) Rites.buyPack(S, i, now);
    let k = 0; while (Rites.tickets(S, id) >= Rites.cost && k++ < 400) { const r = Rites.pull(S, 1, simRand, now); if (!r || r.ok === false) break; SIM.pulls = SIM.pulls || {}; SIM.pulls[per] = (SIM.pulls[per] || 0) + 1; }
  });
  // daily lists: Wayfarer Quests (all three tabs) and Daily Must-Do chests
  simTry('trail', () => { for (const t of ['s', 'g', 'd']) Trail.claimAll(S, t, now); });
  simTry('mustdo', () => { for (let k = 0; k < MustDo.track.length; k++) MustDo.claim(S, k, simLv(), now); });
  // open every chest in the bag (Bag Sort)
  simTry('chests', () => {
    for (let pass = 0; pass < 4; pass++) for (const [id, n] of Object.entries(S.bag || {})) {
      const it = WonderGear.bagItemById[id]; if (!it || !n) continue;
      if (BAG_OPEN_KINDS.includes(it.kind) || BAG_OPEN_IDS.includes(id)) WonderGear.useBagItem(S, id, n, simRand);
    }
  });
}
var SIM_PACKS = false;
var SIM_ROOMS = ['WingRoom', 'SoulRoom', 'HolyRoom', 'AegisRoom', 'DragonRoom', 'AuraRoom', 'RadRoom'];
function simSpend() {
  simTry('equip', () => autoEquipBest());
  simTry('craft', () => { const G = WonderGear, top = [3, 4, 5, 6, 7, 8, 9]; let made = 1, guard = 0;
    while (made && guard++ < 40) { made = 0;
      for (let t = 1; t <= G.maxTier; t++) for (const group of G.gearGroups) for (const rank of top) {
        const rec = G.craftRecipe(rank, t, 0); if (!rec || rec.up) continue;
        const ins = G.craftInputs(S, group, t, rank, 0); if (ins.length < rec.need) continue;
        const m = G.state(S).materials; if (Object.entries(rec.mats).some(([k, n]) => (m[k] || 0) < n)) continue;
        const eq = G.state(S), slots = G.slots.filter(sl => G.gearGroup(sl.id + '-t1') === group);
        const worn = sl => { const e = eq.items.find(x => x.uid === eq.equipped[sl.id]); return e ? G.catalog[e.template].tier * 20 + G.gearRanks[G.gearRank(e)].bonus * 10 : 0; };
        const slot = slots.sort((a, b) => worn(a) - worn(b))[0];
        if (G.craftGear(S, slot.id, t, rank, ins.slice(0, rec.need).map(e => e.uid))?.ok) made++;
      } }
  });
  simTry('equip2', () => autoEquipBest());
  simTry('devour', () => { const G = WonderGear, ids = G.devourable(S).filter(e => G.gearFood(G.gearRank(e))).map(e => e.uid); if (ids.length) G.devourGear(S, ids); });
  simTry('gems', () => { for (const g of WonderGear.gemKinds) Gems.synthAll(S, g.k); Gems.quickAll(S); const eq = WonderGear.state(S); for (const uid of Object.values(eq.equipped)) if (uid) { let k = 0; while (k++ < 3 && WonderGear.perform(S, uid, 'gem').ok); } });
  simTry('relics', () => { for (const r of Relics.list) { let k = 0; while (k++ < 6 && Relics.can(S, r.id)) Relics.act(S, r.id); } });
  simTry('badges', () => { const G = WonderGear; for (const id of G.petTeam(S).filter(Boolean)) { let k = 0; while (k++ < 20) { const rank = G.badgeRank(S, id), c = G.badgeCost(S, id); if (rank >= 20 || G.bagCount(S, 'badgeOre') < c) break; G.bagTake(S, 'badgeOre', c); (S.petBadges ??= {})[id] = rank + 1; } } });
  simTry('petevo', () => { for (const id of WonderGear.petTeam(S).filter(Boolean)) { let k = 0; while (k++ < 3 && PetEvo.can(S, id)) PetEvo.evolve(S, id); } });
  simTry('xpItems', () => { for (const id of ['exp1', 'exp2']) { const n = WonderGear.bagCount(S, id); if (n) WonderGear.useBagItem(S, id, n); } });
  simTry('pets', () => { for (const id of WonderGear.petTeam(S).filter(Boolean)) { let k = 0; while (k++ < 300) { const r = WonderGear.trainPet(S, id); if (!r?.ok) { if (!WonderGear.rebirthPet(S, id)?.ok) break; } } } });
  simTry('petGear', () => { for (let sl = 0; sl < 3; sl++) for (let p = 0; p < 8; p++) { let k = 0; while (k++ < 60 && WonderGear.upgradePetGear(S, sl, p)?.ok); } });
  simTry('forge', () => { for (const { id: slot } of WonderGear.slots) { let k = 0; while (k++ < 25 && !Forge.awakenWhy(S, slot) && Forge.awaken(S, slot)); k = 0; while (k++ < 12 && !Forge.evoWhy(S, slot) && Forge.evolve(S, slot)); for (let i = 0; i < Forge.sets.length; i++) if (!Forge.setWhy(S, slot, i)) Forge.forge(S, slot, i); } });
  simTry('tierup', () => { const eq = WonderGear.state(S); for (const uid of Object.values(eq.equipped)) if (uid) { let k = 0; while (k++ < 10 && !WonderGear.tierUpWhy(S, uid) && WonderGear.tierUpGear(S, uid)?.ok); } });
  simTry('companions', () => { for (const key of Object.keys(WonderGear.companionTypes||{elf:1,mount:1,cloak:1,back:1,footprint:1,tail:1})) { let k = 0; while (k++ < 50 && WonderGear.improveCompanion(S, key)?.ok); } });
  simTry('compup', () => { for (const key of ['elf', 'mount', 'cloak', 'back', 'footprint', 'tail']) {
    if (key !== 'back') CompUp.upgrade(S, key, 999); let k = 0; while (k++ < 20 && CompUp.tierUp(S, key));
    for (let i = 0; i < 3; i++) CompUp.useCharm(S, key, i, 999);
    CompUp.fastEquip(S, key); for (const p of CompUp.worn(S, key)) if (p) CompUp.enhance(S, p.u, 999); } });
  simTry('talents', () => { let k = 0; while (Talents.left(S) > 0 && k++ < 400) { const t = Talents.list.find(t => Talents.learn(S, t.key, 1)); if (!t) break; } });
  for (const name of SIM_ROOMS) simTry('room:' + name, () => {
    const R = globalThis[name] || eval(name);
    for (const f of R.feeds || R.feathers || R.souls || []) { const use = R.useFeather || R.useSoul || R.useFeed; if (use) use.call(R, S, f.id, 9999); }
    let k = 0; while (k++ < 300 && !R.upgradeWhy(S) && R.upgrade(S));
  });
  simTry('starform', () => { StarForm.improve(S, true); Lumenvine.improve(S, true); });
  simTry('ascent', () => { for (const c of ASCENT.all()) { let k = 0; while (k++ < 300 && !c.upgradeWhy(S) && c.upgrade(S)); } });
  simTry('enhance', () => {
    const eq = WonderGear.state(S); let k = 0, any = true;
    while (any && k++ < 400) { any = false; for (const uid of Object.values(eq.equipped)) if (uid && WonderGear.perform(S, uid, 'enhance').ok) any = true; }
  });
}
function simSnap(d) {
  const m = WonderGear.state(S).materials;
  return { d, lv: simLv(), pw: simPower(), gold: S.gold, prisms: S.scales || 0, pearls: S.pearls || 0, wishes: S.tickets, stone: m.stone, shard: m.shard, gem: m.gem, ess: m.essence, syn: m.synthesis, ...SIM.day };
}
function simWrapXp() {
  const W = WonderProgress, award = W.award.bind(W); SIM.xp = {}; SIM.gold = {};
  W.award = (s, x, b) => { const lv0 = W.level(s.xp), xp0 = s.xp, r = award(s, x, b); const t = SIM.tag || '?'; SIM.xp[t] = (SIM.xp[t] || 0) + (s.xp - xp0); return r; };
}
function simRun(days, args) { simWrapXp(); SIM.flow = {};
  SIM_PACKS = args.includes('--packs'); const mode = args.includes('--half') ? 'half' : 'full', spend = !args.includes('--nospend');
  S = defaults(); if (typeof normalizeAdventure === 'function') simTry('norm', () => normalizeAdventure(S));
  const t0 = Date.UTC(2026, 11, 14, 12), rows = [];
  for (let d = 0; d < days; d++) {
    __setClock(t0 + d * 864e5); SIM.day = {};
    const bagOf = () => { const m = WonderGear.state(S).materials, o = { ...(S.bag || {}) }; for (const k of ['stone', 'shard', 'gem', 'essence', 'synthesis']) o['$' + k] = m[k] || 0; return o; };
    const A = bagOf(); const now = Date.now(); simDaily(now, mode); const B = bagOf(); if (spend) simSpend(); const C = bagOf();
    SIM.items = SIM.items || {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B), ...Object.keys(C)])) { const r = SIM.items[k] = SIM.items[k] || [0, 0]; r[0] += (B[k] || 0) - (A[k] || 0); r[1] += (B[k] || 0) - (C[k] || 0); }
    rows.push(simSnap(d + 1));
  }
  const show = rows.filter(r => r.d <= 10 || r.d % 5 === 0 || r.d === days);
  console.log('day  lv   power       gold      prisms  pearls   wishes  crystals shards gems ess syn  guards tier');
  for (const r of show) console.log([r.d, r.lv, r.pw, r.gold, r.prisms, r.pearls, r.wishes, r.stone, r.shard, r.gem, r.ess, r.syn, r.guardians, r.tier].map((x, i) => String(x ?? '').padStart([4, 5, 10, 10, 8, 8, 8, 9, 7, 5, 4, 4, 7, 5][i])).join(' '));
  const tot = Object.values(SIM.xp).reduce((a, b) => a + b, 0); console.log('XP by source', Object.entries(SIM.xp).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(v / tot * 100) + '% (' + Math.round(v / days) + '/day)').join(', '));
  for (const [k, o] of Object.entries(SIM.flow)) console.log(k.padEnd(9), Object.entries(o).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([t, v]) => t + ' ' + Math.round(v / days)).join(', '));
  console.log('pulls per rite', JSON.stringify(SIM.pulls||{}), 'prisms left', S.scales);
  console.log('failures', JSON.stringify(SIM.fail), JSON.stringify(SIM.lastErr || {}));
  const bag = Object.entries(S.bag || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([id, n]) => id + ':' + n).join(' ');
  console.log('bag top', bag);
  if (args.includes('--items')) { const end = { ...(S.bag || {}) }, m = WonderGear.state(S).materials; for (const k of ['stone', 'shard', 'gem', 'essence', 'synthesis']) end['$' + k] = m[k] || 0;
    console.log('ITEM in/day out/day end'); for (const [k, [i, o]] of Object.entries(SIM.items).filter(([, [i, o]]) => i || o).sort((a, b) => b[1][0] - a[1][0])) console.log('ITEM', k, (i / days).toFixed(1), (o / days).toFixed(1), end[k] || 0); }
}
function simProbe() {
  S = defaults(); simTry('norm', () => normalizeAdventure(S));
  console.log('fresh power', simPower(), 'lv', simLv(), 'xpBonus', xpBonusNow());
  for (const L of [1, 50, 100, 300, 600, 900, 1200, 1500]) { const ok = DUNGEONS.filter(d => d.recommended <= L && !WonderGear.bossTryout(d.id)), d = ok[ok.length - 1]; if (!d) { console.log('Lv', L, 'no guardian'); continue; } console.log('Lv', L, 'guardian', d.id, 'T' + d.tier, 'xp', d.xp, 'gold', d.gold, 'energy', WonderAdventure.bossEnergy(d.tier), 'need', WonderProgress.need(L)); }
}
