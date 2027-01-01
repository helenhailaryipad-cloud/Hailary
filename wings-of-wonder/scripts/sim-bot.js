// Economy bot (plan step 4, 2026-12-11). Runs inside the game's vm context (see sim-economy.mjs): every simulated UTC day it
// does every daily activity with the game's own reward rules, then spends what it has on the game's own upgrade rules.
// Engagement "full" = a player who closes every daily (the user's own play); "half" skips roughly half of it.
var SIM_STAGES = 3;
var SIM = { fail: {}, log: [] };
var SIM_RES = { gold: s => s.gold || 0, prisms: s => s.scales || 0, pearls: s => s.pearls || 0, wishes: s => s.tickets || 0, crystals: s => WonderGear.state(s).materials.stone || 0, shards: s => WonderGear.state(s).materials.shard || 0, essence: s => WonderGear.state(s).materials.essence || 0, treats: s => (s.bag || {}).petTreat || 0, ritetix: s => Object.values(s.rites?.t || {}).reduce((a, b) => a + b, 0) + (s.rites?.v || 0) };
var SIM_GLYPH_DEW = 20;
function simTry(tag, f) { SIM.tag = tag; const b = {}; for (const k in SIM_RES) b[k] = SIM_RES[k](S); try { return f(); } finally { if (SIM.flow) for (const k in SIM_RES) { const d = SIM_RES[k](S) - b[k]; if (d) { const o = SIM.flow[k] ??= {}; o[tag] = (o[tag] || 0) + d; } } } }
function simTryOld(tag, f) { try { return f(); } catch (e) { SIM.fail[tag] = (SIM.fail[tag] || 0) + 1; SIM.lastErr = SIM.lastErr || {}; SIM.lastErr[tag] = String(e && e.message || e).slice(0, 140); return null; } }
var simRand = (() => { let x = 12345; return () => (x = (x * 16807) % 2147483647) / 2147483647; })();
function simNow() { return Date.now(); }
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
  if (mode === 'visit') return simVisit(now);
  const lv = simLv(), A = WonderAdventure, light = mode === 'light', half = mode === 'half' || light;
  // Guardian Hunt: all free energy on the hardest guardian her level allows (tier = gear tier)
  simTry('guardian', () => {
    const ok = DUNGEONS.filter(d => d.recommended <= lv && !WonderGear.bossTryout(d.id));
    const d = ok[ok.length - 1]; if (!d) return;
    let n = 0; while (simGuardian(d, now) && n < 60) { n++; if (half && n >= (light ? 4 : 7)) break; }
    if (!half) { let t = 0; while (n < 60 && t++ < 60 && WonderGear.bagCount(S, 'stam') > 0 && WonderGear.useBagItem(S, 'stam', 1)?.ok) { while (simGuardian(d, now) && n < 60) n++; } }
    SIM.day.guardians = n; SIM.day.tier = d.tier;
  });
  // mail: the daily courier, event letters (Realm Warden, Hunt Master ...): claim everything, then clear the claimed ones
  simTry('mail', () => { const G = WonderGear; if (typeof titansRealmState === 'function') titansRealmState(); G.socialTick(S, now, simRand); const ids = G.socialState(S).mail.filter(m => !m.claimed).map(m => m.id); if (ids.length) G.mailClaim(S, ids); G.mailDelete(S, G.socialState(S).mail.map(m => m.id)); });
  simTry('wheel', () => { A.stepClaimAll && A.stepClaimAll(S); let k = 0; while (A.spin(S, simRand) && k++ < 20); });
  // EXP Forest: two entries with two AI allies (x2)
  simTry('expForest', () => { if (SIM_PAY && !SIM_NOEXPBUY) expBuyRule(S, 10, now); for (let i = 0; i < (light ? 1 : 2) + ((S.expDungeon && S.expDungeon.bought) || 0); i++) if (WonderProgress.consume(S, now)) { gain(0, 0, expBaseXP() * 2); trailTick('expdun'); } });
  // Material Dungeons: Auto Sweep
  simTry('matdun', () => { const lv = simLv(), pw = simPower(); for (const d of MatDun.list) { let k = 0; while (k++ < 6 && MatDun.left(S, d.id, now) > 0) { let done = false; for (let i = 3; i >= 0 && !done; i--) { if (!MatDun.unlocked(d.id, i, lv)) continue; const r = MatDun.raid(S, d.id, i, pw, lv, now); if (r?.win) done = true; } if (!done) break; } } });
  simTry('moonbloom', () => simMoonbloom(now, mode));
  simTry('skyship', () => simSkyship(now, mode));
  // Celestial Atlas (Lv. 650): the comet, first stars, then any star the dust pays for (bright stars first), then Brightness
  simTry('atlas', () => { const A = Atlas, lv = simLv(); if (lv < A.OPEN_LV) return; A.state(S, now, lv); let k = 0, nx; while (k++ < 60 && (nx = A.next(S, now, lv)) && A.light(S, nx[0], nx[1], now, lv)); for (let c = 0; c < 6; c++) while (A.brighten(S, c, now, lv)); });
  // Resource Realms: push a floor when every boss is ready, else sweep the best floor
  if (!light) simTry('realms', () => {
    const pw = simPower();
    for (const R of Realms.list) {
      if (R.gear || R.paid) continue;
      if (Realms.hallOpen && !Realms.hallOpen(S, R.id)) continue;
      let guard = 0;
      while (Realms.left(S, R.id, now) > 0 && guard++ < 6) {
        const v = Realms.state(S, now), f = (v.best[R.id] || 0) + 1;
        const r = f <= Realms.floorsOf(R.id) && Realms.fresh(S, R.id, f, pw, now) ? Realms.run(S, R.id, f, -1, pw, 1, now) : null;
        if (r && r.win) { trailTick('realm'); continue; }
        if (!Realms.sweep(S, R.id, 1, now)) break; trailTick('realm');
      }
    }
  });
  // Challenge: idle loot, then every stage her power clears
  simTry('challenge', () => { Challenge.claimIdle(S, now); const pw = simPower(); let k = 0; while (pw >= Challenge.power(S.exploreCleared || 0) && k++ < SIM_STAGES && Challenge.win(S, S.exploreCleared || 0, now));  while (Challenge.replay(S, pw, now)); });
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
    if (SIM_PAY) { for (let i = Store.mats.length - 1; i >= 0; i--) for (let k = 0; k < 5; k++) if (!Store.matBuy(S, i, now)?.ok) break; let g = 0; while ((S.scales || 0) >= Rites.packMore + (SIM_PAY === 'whale' ? 0 : 1000) && g++ < 40) if (!Rites.buyPack(S, Rites.packs.length, now)) break; }
    if (!SIM_NOSWAP) { const spare = Math.floor(((S.pearls || 0) - SIM_PEARL_KEEP) / Topup.pearlTicket); if (spare > 0) Topup.pearlSwap(S, spare, now); }
    let k = 0; while (Rites.tickets(S, id) >= Rites.cost && k++ < 400) { const r = Rites.pull(S, 1, simRand, now); if (!r || r.ok === false) break; SIM.pulls = SIM.pulls || {}; SIM.pulls[per] = (SIM.pulls[per] || 0) + 1; simNovelty(per, r.results); }
    // Celestial Essence: copies of the strongest pair first (it counts in full), then the next
    for (const w of Rites.wingList(S)) { let g = 0; while (g++ < 30 && Rites.essBuy(S, w.id, 1)); }
  });
  // PvP and faction modes (economy pass 2026-12-15): Sky Arena, Cloud War, Sky Contest, Cloud Hunt, Guild Beast; their currencies go to their shops
  const dayStart = Math.floor(now / 864e5) * 864e5;
  simTry('arena', () => { const pw = simPower(); Ladder.roll(S, pw, now); let k = 0; while (Ladder.state(S, now).att > 0 && k++ < 12) { const fs3 = Ladder.rivals(S, now, pw), f = fs3[Ladder.best(S, fs3, pw)]; if (!Ladder.fight(S, f.i, pw, now)) break; } for (const w of Ladder.shop) { let j = 0; while (j++ < 20 && Ladder.shopBuy(S, w[0], now)); } });
  if (!light && Unlocks.open(S, 'cloud')) simTry('cloud', () => { const G = WonderGear; let k = 0;
    for (const role of ['Guard', 'Guard', 'Elite', 'Boss'].flatMap(r => Array(8).fill(r))) { if (k++ > 40) break; const got = G.cloudGain(S, cloudCarnageCost[role], now); if (!got) break; for (const [id, n] of Object.entries(cloudLootRoll(role, simRand))) G.bagAdd(S, id, n); }
    G.cloudPointRewards.forEach((_, n) => G.cloudClaim(S, n, now));
    for (let r = 0; r < (half ? 1 : 3); r++) { const t = dayStart + (10 + r * 4) * 36e5; G.cloudNewRound(S, {}, t); [['Capital', 0], ['Fortress', 1], ['Fortress', 2], ['Island', 3], ['Island', 4], ['Island', 5]].forEach(([rank, i]) => G.cloudOwnTake(S, i, rank, t)); }
    for (const w of G.cloudShop) { let j = 0; while (j++ < 10 && G.buyCloud(S, w.id)); } });
  if (!light && Unlocks.open(S, 'contest')) simTry('contest', () => { const G = WonderGear, pw = simPower();
    for (let i = 0; i < G.warRules.daily; i++) { const paid = G.warStart(S, now), g = G.warNew(0, simRand, typeof Pvp === "object" ? Pvp.from(G.stats(S), S.name, S) : null); let k = 0; while (!g.over && k++ < 2000) { G.warStep(g, simRand); G.warQuestsDue(S, g, paid); } G.warSettle(S, g, paid, now); }
    for (let i = 0; i < Brawl.daily; i++) { const paid = Brawl.start(S, now), g = Brawl.fresh(simRand, typeof Pvp === "object" ? Pvp.from(WonderGear.stats(S), S.name, S) : null); let k = 0; while (!g.over && k++ < 5000) Brawl.tick(g, simRand); Brawl.settle(S, g, paid, now); }
    Hunt.roll(S, pw, now); let k = 0; while (k++ < 5 && Hunt.hunt(S, pw, simRand, now)); for (const n of Hunt.mileDue(Hunt.state(S, now))) Hunt.claim(S, n, now);
    for (const w of G.contestShop) { let j = 0; while (j++ < 10 && G.buyContest(S, w.id)); } });
  if (!light && Unlocks.open(S, 'cloud')) simTry('cloudhunt', () => { const pw = simPower(); CloudHunt.roll(S, pw, now);
    for (let h = 8; h < 24 && CloudHunt.left(CloudHunt.state(S, now)) > 0; h++) { const t = dayStart + h * 36e5 + 30 * 6e4; for (const b of CloudHunt.onMap(S, t)) if (CloudHunt.left(CloudHunt.state(S, t)) > 0 && CloudHunt.need(b, CloudHunt.state(S, t).base) <= pw) CloudHunt.hunt(S, b.id, pw, t, simRand); } });
  if (S.guild) simTry('guildbeast', () => { const G = WonderGear, t = dayStart + 22 * 36e5; G.guildReserve && G.guildReserve(S, t); let k = 0; while (k++ < 3 && G.guildHit(S, simRand, t)); G.guildBossClaim(S, simRand, t); for (const w of G.guildShop) { let j = 0; while (j++ < 10 && G.guildBuy(S, w.id, t)); } });
  // daily lists: Wayfarer Quests (all three tabs) and Day Plan chests
  simTry('trail', () => { for (const t of (light ? ['s'] : ['s', 'g', 'd'])) Trail.claimAll(S, t, now); });
  simTry('mustdo', () => { for (let k = 0; k < (light ? 2 : MustDo.track.length); k++) MustDo.claim(S, k, simLv(), now); });
  // open every chest in the bag (Bag Sort)
  simTry('chests', () => {
    for (let pass = 0; pass < 4; pass++) for (const [id, n] of Object.entries(S.bag || {})) {
      const it = WonderGear.bagItemById[id]; if (!it || !n) continue;
      if (BAG_OPEN_KINDS.includes(it.kind) || BAG_OPEN_IDS.includes(id)) WonderGear.useBagItem(S, id, n, simRand);
    }
  });
}
var SIM_PACKS = false, SIM_PAY = '', SIM_EUR = 0;
var SIM_NOSWAP = false, SIM_PEARL_KEEP = 50000; // Moon Pearls above the reserve go to rite tickets (Prism Bazaar swap)
var SIM_NOEXPBUY = false;
var SIM_PAYPLAN = { pay: { w1: 1, w2: 1, w3: 1 }, whale: { w1: 4, w2: 4, w3: 2, w4: 1, w5: 1, p7: 1 } };
function simPay(now) { const plan = SIM_PAYPLAN[SIM_PAY]; if (!plan) return; simTry('topup', () => { for (const [id, n] of Object.entries(plan)) for (let i = 0; i < n; i++) { const w = Topup.weekly.find(x => x.id === id) || Topup.prismPacks.find(x => x.id === id); if (Topup.left(S, id, now) <= 0) break; Topup.grant(S, id, simRand, now); SIM_EUR += w.eur; } }); }
// power each system adds: stats with the system's save field removed
var SIM_SRC = { skyship: ['skyship'], rainbow: ['rainbow'], atlas: ['atlas'], moonbloom: ['moonbloom'], loom: ['loom'], gear: ['equipment', 'enhance'], forge: ['forge'], gems: ['gems'], pets: ['petLevels', 'petStars', 'petBadges', 'petGear', 'petTalents', 'petEvo', 'petRebirth'], companions: ['companions', 'compup'], relics: ['relics'], rites: ['rites'], wings: ['wingroom', 'wingup'], soulforge: ['sforge'], holy: ['holyw'], aegis: ['aegis'], dragon: ['sdragon'], aura: ['paura'], radiance: ['radiance'], talents: ['heroTalents'], titles: ['titles'], guild: ['guild'], garden: ['garden'], supreme: ['supreme'], apparel: ['apparel'], patron: ['patron'], devour: ['devour'], advance: ['advance'], starform: ['starform'], zephyr: ['zephyr'], bloom: ['lvine'], starmask: ['starmask'], ascent: ['scrown', 'pheart', 'slantern', 'grimoire', 'zodiac'], titans: ['titans'], mind: ['mind'], grace: ['grace'], glyphs: ['glyph'] };
function simSources() { const base = simPower(), keep = S, out = {}; for (const [k, keys] of Object.entries(SIM_SRC)) { const c = JSON.parse(JSON.stringify(keep)); let any = false; for (const f of keys) if (f in c) { delete c[f]; any = true; } if (!any) continue; S = c; try { const p = simPower(); if (base - p) out[k] = base - p; } catch (e) { out[k] = 'err'; } S = keep; } return out; }
function simSys() { const o = {}; for (const n of SIM_ROOMS) { const R = globalThis[n] || eval(n); o[n] = R.level(S); } const c = S.companions || {}; o.comp = Object.values(c).map(x => x.level || 0).join('/'); const eq = WonderGear.state(S); o.tierMax = Math.max(0, ...Object.values(eq.equipped).filter(Boolean).map(u => { const e = eq.items.find(x => x.uid === u); return e ? WonderGear.catalog[e.template].tier : 0; })); o.relics = Object.keys((S.relics || {}).own || {}).length; o.pets = WonderGear.petTeam(S).filter(Boolean).map(id => WonderGear.petLevel ? WonderGear.petLevel(S, id) : (S.petLevels || {})[id] || 0).join('/'); return o; }
// Skyship Voyage (Lv. 350): visits (full 4, half 3, light 2) 4 hours apart: collect, send every free crew (a new island to chart
// first, else the most timber an hour; the last visit sends the 8-hour islands overnight), then Level up all evenly
function simSkyship(now, mode) {
  const K = Skyship, lv = simLv(); if (lv < K.OPEN_LV) return;
  const V = mode === 'light' ? 2 : mode === 'half' ? 3 : 4;
  for (let j = 0; j < V; j++) {
    const t = now + j * 4 * 3600e3, last = j === V - 1;
    K.collectAll(S, t, simRand);
    for (let k = K.freeBerth(S, lv); k >= 0; k = K.freeBerth(S, lv)) {
      const open = K.islands.map((x, i) => i).filter(i => K.islandOpen(S, i) && !K.atSea(S, i)); if (!open.length) break;
      let i = open.find(q => !K.charted(S, q));
      if (i === undefined) i = open.sort((a, b) => last ? K.islands[b].h - K.islands[a].h || (K.islands[b].give.svTimber || 0) - (K.islands[a].give.svTimber || 0) : (K.islands[b].give.svTimber || 0) / K.islands[b].h - (K.islands[a].give.svTimber || 0) / K.islands[a].h)[0];
      if (!K.send(S, k, i, t, lv)) break;
    }
    K.even(S);
  }
}
// Moonbloom Terrace (Lv. 550): visits every 3 hours (full 5, half 3, light 2): harvest, Moon Dew where it makes a bed ripe, plant;
// short seeds by day, the longest ones on the last visit (they grow overnight)
function simMoonbloom(now, mode) {
  const M = Moonbloom, lv = simLv(); if (lv < M.OPEN_LV) return;
  const V = mode === 'light' ? 2 : mode === 'half' ? 3 : 5;
  for (let k = 0; k < V; k++) {
    const t = now + k * 3 * 3600e3, last = k === V - 1;
    M.harvestAll(S, t, simRand);
    for (let j = 0; j < 6; j++) for (let i = 0; i < M.beds(lv); i++) { const b = M.bed(S, i); if (b && M.left(b, t) > 0 && M.dewToRipe(b, t) <= M.have(S, 'mbDew')) { M.dew(S, i, 99, t); M.harvest(S, i, t, simRand); } if (!M.bed(S, i)) M.plantAll(S, t, lv, simRand, last ? [3, 2, 1, 0] : [0, 1, 2, 3]); }
    M.plantAll(S, t, lv, simRand, last ? [3, 2, 1, 0] : [0, 1, 2, 3]);
  }
}
var SIM_ROOMS = ['WingRoom', 'SoulRoom', 'HolyRoom', 'AegisRoom', 'DragonRoom', 'AuraRoom', 'RadRoom'];

// Ancient Titans (Lv. 650 + R11): tomb chests every day, the Forgotten Realm on its evenings, then fill the next titan's tablet
// with the free stones that meet its mix (backtracking over rotations), summon, fill spare cells, enhance placed stones, smelt the rest
function simTitanFill(tid) {
  const T = Titans, t = T.get(tid), W = T.W, H = T.H, grid = T.grid(S, tid).map(v => v ? 1 : 0), free = T.free(S);
  const pick = [], used = new Set();
  for (const [q, n] of t.need.slice().sort((a, b) => b[0] - a[0])) for (let j = 0; j < n; j++) {
    const c = free.filter(p => !used.has(p.i) && p.q >= q).sort((a, b) => a.q - b.q || T.shape(a.s, 0).length - T.shape(b.s, 0).length || b.l - a.l)[0];
    if (!c) return false; used.add(c.i); pick.push(c);
  }
  pick.sort((a, b) => T.shape(b.s, 0).length - T.shape(a.s, 0).length);
  const put = []; let steps = 0;
  const solve = i => { if (i === pick.length) return true; if (++steps > 2e5) return false;
    for (let r = 0; r < 4; r++) { const c = T.shape(pick[i].s, r);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!c.every(([a, b]) => x + a < W && y + b < H && !grid[(y + b) * W + x + a])) continue;
        c.forEach(([a, b]) => grid[(y + b) * W + x + a] = 1); put.push([pick[i].i, x, y, r]);
        if (solve(i + 1)) return true;
        c.forEach(([a, b]) => grid[(y + b) * W + x + a] = 0); put.pop();
      } }
    return false; };
  if (!solve(0)) return false;
  const v = T.data(S); for (const e of put) (v.g[tid] = v.g[tid] || []).push(e);
  return true;
}
function simTitanSpare(tid) { const T = Titans; for (const p of T.free(S).sort((a, b) => b.q - a.q || b.l - a.l)) { let done = false; for (let r = 0; r < 4 && !done; r++) for (let y = 0; y < T.H && !done; y++) for (let x = 0; x < T.W && !done; x++) if (T.fits(S, tid, p, x, y, r)) { const v = T.data(S); (v.g[tid] = v.g[tid] || []).push([p.i, x, y, r]); done = true; } } }
function simTitans(now) {
  if (!Unlocks.open(S, 'titans')) return;
  const T = Titans, lv = simLv();
  simTry('titans', () => {
    T.openAll(S, true, simRand, now);
    const day = new Date(now).getUTCDay();
    if (T.realmDays.includes(day) && S.guild && S.guild.id) { const d0 = Math.floor(now / 864e5) * 864e5;
      for (let m = 1; m < T.realmTo - T.realmFrom && T.realmLeft(S, d0 + (T.realmFrom + m) * 6e4) > 0; m += 3) { const t2 = d0 + (T.realmFrom + m) * 6e4, b = T.bosses.find(b => T.realmBoss(b.id, t2).st === 'alive' && !T.realmWhy(S, b.id, t2)); if (b) T.challenge(S, b.id, simPower(), simRand, t2); } }
    while (!T.unlockWhy(S, lv) && T.unlock(S, lv));
    let k = 0; while (k++ < 3 && T.data(S).on.length < T.slots(S)) { const t = T.list.find(t => !T.isOn(S, t.id)); if (!t) break;
      if (!T.meets(S, t.id)) { T.clear(S, t.id); if (!simTitanFill(t.id)) break; }
      if (!T.summon(S, t.id, lv)) break; }
    for (const tid of T.data(S).on) simTitanSpare(tid);
    const spare = T.free(S).sort((a, b) => b.q - a.q || b.l - a.l).slice(40).map(p => p.i); if (spare.length) T.smelt(S, spare);
    for (const tid of T.data(S).on) for (const p of T.placed(S, tid).sort((a, b) => b.q - a.q)) { T.enhance(S, p.i, 'all'); let n = 0; while (n++ < 3 && !T.tierWhy(S, p.i) && T.tierUp(S, p.i)) T.enhance(S, p.i, 'all'); }
  });
}
function simSpend() {
  // Rank Advance first: a real player pays its marks before other gold sinks (ranks open systems on the Level road)
  simTry('advance', () => { let k = 0; while (k++ < 4) { const ctx = advCtx(); Advance.activateAll(S, ctx); Advance.quick(S); if (Advance.phase(S) !== 3 || !Advance.trial(S, ctx.power)?.win) break; } });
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
  simTry('talentshop', () => { let k = 0; while (k++ < 9 && WonderGear.petTeam(S).slice(0, 3).some(id => WonderGear.petRebirth(S, id) < 5 && WonderGear.petLevel(S, id) >= WonderGear.petCapOf(S, id) && WonderGear.bagCount(S, 'rebirthStone') < WonderGear.petRebirthCost(S, id).stones) && PetEvo.buy(S, 'rebirthStone', simNow())); k = 0; while (k++ < 3 && PetEvo.buy(S, 'mythPlume', simNow())); k = 0; while (k++ < 10 && WonderGear.bagCount(S, 'petTreat') < 20 && PetEvo.buy(S, 'petTreat', simNow())); });
  simTry('badges', () => { const G = WonderGear; for (const id of G.petTeam(S).filter(Boolean)) { let k = 0; while (k++ < 20) { const rank = G.badgeRank(S, id), c = G.badgeCost(S, id); if (rank >= 20 || G.bagCount(S, 'badgeOre') < c) break; G.bagTake(S, 'badgeOre', c); (S.petBadges ??= {})[id] = rank + 1; } } });
  // pets: hatch eggs, Meadow Call with Wish Tickets then pearls (a daily budget), Star Orbs into Advanced, star up, deploy the strongest
  simTry('summon', () => { const G = WonderGear; let k = 0; const eggs = G.bagCount(S, 'petegg'); if (eggs) G.useBagItem(S, 'petegg', eggs, simRand);
    const budget = SIM_PAY === 'whale' ? 400 : SIM_PAY ? 80 : SIM.mode === 'light' ? 5 : SIM.mode === 'half' ? 10 : 20; let n = 0;
    while (n < 200 && G.bagCount(S, 'wish') > 0 && G.summonDraw(S, 'basic', 1, simRand)?.ok) n++;
    let b = 0; while (b < budget && G.summonDraw(S, 'basic', 1, simRand)?.ok) b++;
    while (k++ < 50 && (G.summonState(S).orbs || 0) > 0 && G.summonDraw(S, 'advanced', 1, simRand)?.ok);
    SIM.summons = (SIM.summons || 0) + n + b; });
  simTry('petstars', () => { const G = WonderGear; for (const id of S.owned || []) { let k = 0; while (k++ < 6 && G.starFamiliar(S, id)); } });
  simTry('deploy', () => { const G = WonderGear, ids = (S.owned || []).filter(id => /^d\d+$/.test(id)).sort((a, b) => G.petAttack(S, b) - G.petAttack(S, a));
    if (!ids.length) return; S.dragon = ids[0]; S.petPartners = ids.slice(1, 3); S.petAssist = ids.slice(3, 3 + G.assistSlots(S)); });
  simTry('petevo', () => { for (const id of WonderGear.petTeam(S).filter(Boolean)) { let k = 0; while (k++ < 3 && PetEvo.can(S, id)) PetEvo.evolve(S, id); } });
  simTry('xpItems', () => { for (const id of ['exp1', 'exp2']) { const n = WonderGear.bagCount(S, id); if (n) WonderGear.useBagItem(S, id, n); } });
  simTry('pets', () => { for (const id of WonderGear.petTeam(S).filter(Boolean)) { let k = 0; while (k++ < 300) { const r = WonderGear.trainPet(S, id); if (!r?.ok) { if (!WonderGear.rebirthPet(S, id)?.ok) break; } } } });
  simTry('petGear', () => { for (let sl = 0; sl < 3; sl++) for (let p = 0; p < 8; p++) { let k = 0; while (k++ < 60 && WonderGear.upgradePetGear(S, sl, p)?.ok); } });
  simTry('forge', () => { for (const { id: slot } of WonderGear.slots) { let k = 0; while (k++ < 25 && !Forge.awakenWhy(S, slot) && Forge.awaken(S, slot)); for (let i = 0; i < Forge.sets.length; i++) if (!Forge.setWhy(S, slot, i)) Forge.forge(S, slot, i); } });
  simTry('tierup', () => { const eq = WonderGear.state(S); for (const uid of Object.values(eq.equipped)) if (uid) { let k = 0; while (k++ < 10 && !WonderGear.tierUpWhy(S, uid) && WonderGear.tierUpGear(S, uid)?.ok); } });
  // companions level only through CompUp (the old improveCompanion path has no button any more)
  simTry('compup', () => { for (const key of ['elf', 'mount', 'cloak', 'back', 'footprint', 'tail']) {
    if (key !== 'back') CompUp.upgrade(S, key, 999); let k = 0; while (k++ < 20 && CompUp.tierUp(S, key));
    for (let i = 0; i < 3; i++) CompUp.useCharm(S, key, i, 999);
    if (key === 'back') { const l = CompUp.ownedSkins(S, 'back'); let g = 0; while (g++ < 400) { const x = l.slice().sort((a, b) => CompUp.backTier(S, a.id) - CompUp.backTier(S, b.id))[0]; if (!x || !CompUp.backUp(S, x)) break; } }
    CompUp.fastEquip(S, key); { const sp = CompUp.spares(S, key).map(p => p.u); if (sp.length) CompUp.smelt(S, sp); } for (const p of CompUp.worn(S, key)) if (p) CompUp.enhance(S, p.u, 999); } });
  simTry('talents', () => { let k = 0; while (Talents.left(S) > 0 && k++ < 400) { const t = Talents.list.find(t => Talents.learn(S, t.key, 1)); if (!t) break; } });
  for (const name of SIM_ROOMS) simTry('room:' + name, () => {
    const R = globalThis[name] || eval(name);
    for (const f of R.feeds || R.feathers || R.souls || []) { const use = R.useFeather || R.useSoul || R.useFeed; if (use) use.call(R, S, f.id, 9999); }
    let k = 0; while (k++ < 300) { if (R.breakthrough && R.gate && R.gate(S)) { if (!R.breakthrough(S)) break; continue; } if (R.upgradeWhy(S) || !R.upgrade(S)) break; }
  });
  simTry('starform', () => { StarForm.improve(S, true); Lumenvine.improve(S, true); });
  simTry('loom', () => { if (!S.loom && !(S.bag && S.bag.slSpool)) return; Loom.state(S);
    // gather one colour for a Radiant Tapestry: recolour the cheapest other threads while Spools last, then spin and weave
    const val = {}; for (const t of Loom.threads(S)) val[t.k] = (val[t.k] || 0) + t.n * Loom.gradeMul[t.g - 1]; for (const c of Loom.cells(S)) if (c) val[c[0]] = (val[c[0]] || 0) + Loom.gradeMul[+c[1] - 1];
    const main = Object.keys(val).sort((a, b) => val[b] - val[a])[0];
    if (main) for (const t of Loom.threads(S).filter(t => t.k !== main).sort((a, b) => a.g - b.g)) { let k = 0; while (k++ < t.n && Loom.recolour(S, t.key, main)); }
    Loom.spinAll(S); Loom.autoWeave(S); });
  simTry('zephyr', () => { if (Unlocks.open(S, 'zephyr')) Zephyr.even(S); });
  // Rainbow Bridge (Lv. 850): every Light Trial the power allows; shards go to the arch in bloom (half price), the rest evenly
  simTry('rainbow', () => { if (!Unlocks.open(S, 'rainbow')) return; const R = Rainbow, t = Date.now(); while (R.trial(S, simPower()) >= 0);
    const bl = R.bloomOf(t); if (bl < R.lit(S)) R.feedMax(S, bl, t);
    for (let k = 0; k < 800; k++) { let lo = -1; for (let i = 0; i < R.lit(S); i++) if (!R.stepWhy(S, i, t) && (lo < 0 || R.level(S, i) < R.level(S, lo))) lo = i; if (lo < 0 || !R.step(S, lo, t)) break; } });
  simTry('ascent', () => { for (const c of ASCENT.all()) { let k = 0; while (k++ < 300 && !c.upgradeWhy(S) && c.upgrade(S)); for (const f of c.feeds) c.useFeed(S, f.id, 9999); for (const m of c.looks) { let j = 0; while (j++ < 25 && !c.ascWhy(S, m.id) && c.ascend(S, m.id)); } } });
  simTry('spares', () => { for (const it of Object.keys(S.bag || {})) if (Spares.spare(S, it) > 0) Spares.dismantle(S, it); });
  simTry('morph', () => { for (const x of WonderGear.bagItems) if (x.shard) while (Shards.make(S, x.shard)); for (const name of SIM_ROOMS) { const R = globalThis[name] || eval(name); for (const m of R.looks || R.morph || []) { let k = 0; while (k++ < 25 && !R.ascWhy(S, m.id) && R.ascend(S, m.id)); } } });
  simTry('crystals', () => { for (const R of [StarForm, Lumenvine]) for (const f of R.crystals || []) R.useCrystal(S, f.id, 9999); });
  simTry('starmask', () => { for (const m of Starmask.all) { let k = 0; while (k++ < 12 && !Starmask.tierWhy(S, m.id) && Starmask.tierUp(S, m.id)); if (Starmask.tier(S, m.id) >= 0) Starmask.enhance(S, m.id, true); } for (let g = 1; g <= 4; g++) { let k = 0; while (k++ < 50 && !Starmask.cultWhy(S, g) && Starmask.cultUp(S, Math.random, g)); } });
  simTry('wingup', () => { for (const id of WingUp.owned(S)) { WingUp.levelUp(S, id, 50); let k = 0; while (k++ < 5 && WingUp.starUp(S, id)); } });
  simTry('compgear', () => { for (const key of ['elf', 'mount', 'cloak', 'back', 'footprint', 'tail']) for (const p of CompUp.worn(S, key)) if (p) { let k = 0; while (k++ < 30 && !CompUp.advanceWhy(S, p.u) && CompUp.advance(S, p.u)); k = 0; while (k++ < 5 && !CompUp.sublimeWhy(S, p.u) && CompUp.sublime(S, p.u)); } });
  simTry('backtier', () => { for (const sk of (typeof companionSkins !== 'undefined' ? companionSkins.back : [])) if (typeof companionOwns !== 'function' || companionOwns('back', sk.id)) { let k = 0; while (k++ < 300 && !CompUp.backWhy(S, sk) && CompUp.backUp(S, sk)); } });
  // systems the bot used to skip: titles, free VIP, guild Academy, Starlight Grace, Mind
  simTry('titles', () => { Titles.check(S); for (const id of Object.keys(S.titles?.got || {})) Titles.activate(S, id); });
  simTry('vip', () => { for (let lv = 1; lv <= Patron.vipLevel(S); lv++) if (!(S.patron?.vip || []).includes(lv)) Patron.vipClaim(S, lv); if (Patron.dailyReady(S)) Patron.dailyClaim(S); });
  simTry('guild', () => { const G = WonderGear; if (!S.guild) return; G.guildSign(S); let k = 0; while (k++ < 3 && G.guildDonate(S, 'gold')); k = 0; while (k++ < 200) { if (!G.guildAcademy.some(a => G.guildLearn(S, a.key))) break; } });
  simTry('grace', () => { let k = 0; while (k++ < 50) { const f = Grace.first(S); if (!f || !Grace.up(S, f)) break; } });
  simTry('mind', () => { if (!Mind.open(S)) return; const G = WonderGear;
    for (const w of Mind.market) { let k = 0; while (k++ < w.max && (S.pearls || 0) > 5000 && Mind.buy(S, w.id)); }
    const c = G.bagCount(S, 'mindChest'); for (let i = 0; i < c; i++) { G.bagTake(S, 'mindChest', 1); Mind.chestRoll(S, simRand); }
    Mind.quick(S); const sp = Mind.spares(S).map(p => p.u); if (sp.length) Mind.smelt(S, sp);
    for (let i = 0; i < 9; i++) { let k = 0; while (k++ < 10 && Mind.advance(S, i)); k = 0; while (k++ < 10 && Mind.temperUp(S, i)); Mind.enhance(S, i, 200); } });
  // Elder Glyphs (2026-12-18): both isle runs, the Dew Orb with gold above a reserve, a set of four of one kind, Advance, Tier-up, dust, essences
  simTry('glyphs', () => { if (typeof Glyphs === 'undefined' || !Glyphs.open(S)) return; const G = Glyphs, now = Date.now(), pw = simPower();
    let k = 0; while (k++ < 3 && G.isleRun(S, pw, simRand, now));
    const keep = 3e6; if ((S.gold || 0) > keep + G.orb('dew').cost) G.draw(S, 'dew', Math.min(SIM_GLYPH_DEW, Math.floor((S.gold - keep) / G.orb('dew').cost)), simRand);
    if (SIM_PAY && (S.scales || 0) > 2000) G.draw(S, 'prism', Math.min(10, Math.floor((S.scales - 2000) / 60)), simRand);
    G.twTake(S); const v = G.data(S);
    // Advance: lowest fodder first, the worn glyphs and the best bag glyph of each kind and slot
    for (let r = 0; r < 40; r++) { const cand = [...v.eq.filter(Boolean), ...v.bag].filter(p => !G.advWhy(S, p)).sort((a, b) => G.rank(b) - G.rank(a)); if (!cand.length || !G.advance(S, cand[0].u)) break; }
    // the kind whose best four make the strongest set
    let best = null; for (const K of G.kinds) { const pick = [0, 1, 2, 3].map(i => [...v.bag, ...v.eq.filter(Boolean)].filter(p => p.k === K.id && p.s === i && p.t <= G.tier(S)).sort((a, b) => G.piecePower(S, b) - G.piecePower(S, a))[0]); if (pick.some(x => !x)) continue; const sc = pick.reduce((n, p) => n + G.piecePower(S, p), 0) * (1 + Math.max(0, Math.min(...pick.map(p => G.rank(p))) - 8) * .05); if (!best || sc > best.sc) best = { sc, pick }; }
    if (best) for (const p of best.pick) if (!v.eq.some(x => x && x.u === p.u)) { const i = p.s; if (v.eq[i]) { v.bag.push(v.eq[i]); v.eq[i] = null; } G.equip(S, p.u); } else G.quick(S);
    G.learn(S); for (const kk of Object.keys(v.sk)) if (!v.use.includes(kk)) G.toggleUse(S, kk); v.use.sort((a, b) => (v.sk[b] || 0) - (v.sk[a] || 0)); v.use = v.use.slice(0, G.useCap(S));
    for (let i = 0; i < 4; i++) { const p = v.eq[i]; let j = 0; while (p && j++ < 12 && !G.tuWhy(S, p) && G.tierUp(S, p.u)); }
    for (const K of G.kinds) { let j = 0; while (j++ < 10 && G.essUp(S, K.id)); }
    const spare = v.bag.filter(p => p.q === 0 || (v.bag.length > 70 && p.q === 1)).map(p => p.u); if (spare.length) G.smelt(S, spare); if (v.tw.length) G.twSmelt(S, 1);
    for (let i = 0; i < 4; i++) G.enhance(S, i, 200); SIM.day.glyph = G.total(S); });
  simTry('enhance', () => {
    const eq = WonderGear.state(S); let k = 0, any = true;
    while (any && k++ < 400) { any = false; for (const uid of Object.values(eq.equipped)) if (uid && WonderGear.perform(S, uid, 'enhance').ok) any = true; }
  });
}
function simSnap(d) {
  const m = WonderGear.state(S).materials;
  const st = WonderGear.stats(S);
  return { d, lv: simLv(), pw: simPower(), atk: st.attack, hp: st.health, def: st.defense, ele: st.elementalAttack, edf: st.elementalDefense, shd: st.shieldHealth, f: typeof Pvp !== 'undefined' ? Pvp.from(st) : null, ench: (() => { const q = S.equipment; if (!q) return null; const o = {}; for (const [k, u] of Object.entries(q.equipped)) { const it = q.items.find(i => i.uid === u); if (it) o[k] = it.enhance; } return o; })(), eur: Math.round(SIM_EUR), gold: S.gold, prisms: S.scales || 0, pearls: S.pearls || 0, wishes: S.tickets, stone: m.stone, shard: m.shard, gem: m.gem, ess: m.essence, syn: m.synthesis, ...SIM.day };
}
// A visitor (economy check 2026-12-16): comes every other day for a few minutes, two guardians, one EXP Forest run,
// a couple of material dungeons, the mail, the wheel, a few gacha pulls with what tickets there are; buys nothing.
function simVisit(now) {
  if (Math.floor(now / 864e5) % 2) return;
  const A = WonderAdventure, lv = simLv();
  simTry('guardian', () => { const ok = DUNGEONS.filter(d => d.recommended <= lv && !WonderGear.bossTryout(d.id)), d = ok[ok.length - 1]; if (!d) return; let n = 0; while (n < 2 && simGuardian(d, now)) n++; SIM.day.guardians = n; SIM.day.tier = d.tier; });
  simTry('mail', () => { const G = WonderGear; G.socialTick(S, now, simRand); const ids = G.socialState(S).mail.filter(m => !m.claimed).map(m => m.id); if (ids.length) G.mailClaim(S, ids); G.mailDelete(S, G.socialState(S).mail.map(m => m.id)); });
  simTry('wheel', () => { A.stepClaimAll && A.stepClaimAll(S); let k = 0; while (A.spin(S, simRand) && k++ < 20); });
  simTry('expForest', () => { if (WonderProgress.consume(S, now)) { gain(0, 0, expBaseXP() * 2); trailTick('expdun'); } });
  simTry('matdun', () => { const pw = simPower(); let did = 0; for (const d of MatDun.list) { if (did >= 2) break; for (let i = 3; i >= 0; i--) { if (!MatDun.unlocked(d.id, i, lv)) continue; const r = MatDun.raid(S, d.id, i, pw, lv, now); if (r?.win) { did++; break; } } } });
  simTry('rites', () => { if (Rites.freeReady(S, now)) Rites.pull(S, 1, simRand, now, true); const id = Rites.rite(Rites.period(now)).id; let k = 0; while (k++ < 3 && Rites.tickets(S, id) >= Rites.cost) Rites.pull(S, 1, simRand, now); });
  simTry('chests', () => { for (const [id, n] of Object.entries(S.bag || {})) { const it = WonderGear.bagItemById[id]; if (it && n && (BAG_OPEN_KINDS.includes(it.kind) || BAG_OPEN_IDS.includes(id))) WonderGear.useBagItem(S, id, n, simRand); } });
}
// gacha novelty (2026-12-16): per rite, showpieces won and how many were new to her
function simNovelty(per, results) { const R = SIM.nov = SIM.nov || {}, x = R[per] = R[per] || { show: 0, nw: 0 }, v = S.rites || {}; SIM.relSeen = SIM.relSeen || {};
  for (const r of results || []) { let c = -1;
    if (r.kind === 'aura') c = v.auras?.[r.id] || 0; else if (r.kind === 'skin') c = v.sk?.[r.id] || 0; else if (r.kind === 'wings' || r.kind === 'ultra') c = 1 + (v.wc?.[r.id] || 0);
    else if (r.kind === 'item' && Object.values(Rites.relicBy).flat().some(([id]) => id === r.id)) { c = SIM.relSeen[r.id] = (SIM.relSeen[r.id] || 0) + 1; }
    if (c < 0) continue; x.show++; if (c === 1) x.nw++; } }
function simWrapXp() {
  const W = WonderProgress, award = W.award.bind(W); SIM.xp = {}; SIM.gold = {};
  W.award = (s, x, b) => { const lv0 = W.level(s.xp), xp0 = s.xp, r = award(s, x, b); const t = SIM.tag || '?'; SIM.xp[t] = (SIM.xp[t] || 0) + (s.xp - xp0); return r; };
}
function simRun(days, args) { simWrapXp(); SIM.flow = {}; SIM_LIFE = !args.includes('--nolife'); { const a = args.find(x => x.startsWith('--beauty=')); if (a) SIM_BEAUTY = +a.slice(9); } SIM_ALTS = +((args.find(a => a.startsWith('--alts=')) || '').slice(7) || 0); SIM_SPIN = +((args.find(a => a.startsWith('--spin=')) || '').slice(7) || 0);
  SIM_NOEXPBUY = args.includes('--noexpbuy'); SIM_NOSWAP = args.includes('--noswap'); SIM_PAY = (args.find(a => a.startsWith('--pay=')) || '').slice(6); SIM_EUR = 0; SIM_PACKS = args.includes('--packs') || !!SIM_PAY; const mode = args.includes('--visit') ? 'visit' : args.includes('--light') ? 'light' : args.includes('--half') ? 'half' : 'full', spend = !args.includes('--nospend'); SIM.mode = mode;
  { const a = args.find(x => x.startsWith('--dup=')); if (a) Rites.dupStep = +a.slice(6); const b = args.find(x => x.startsWith('--need=')); if (b) Rites.copyNeed = b.slice(7).split(',').map(Number); }
  S = defaults(); if (typeof normalizeAdventure === 'function') simTry('norm', () => normalizeAdventure(S));
  const t0 = Date.UTC(2026, 11, 14, 12), rows = [];
  for (let d = 0; d < days; d++) {
    __setClock(t0 + d * 864e5); SIM.day = {};
    const bagOf = () => { const m = WonderGear.state(S).materials, o = { ...(S.bag || {}) }; for (const k of ['stone', 'shard', 'gem', 'essence', 'synthesis']) o['$' + k] = m[k] || 0; return o; };
    const A = bagOf(); const now = Date.now(); if (d % 7 === 0) simPay(now); simDaily(now, mode); simLife(now, mode); if (!S.guild && WonderGear.guildJoin) WonderGear.guildJoin(S, "dawn"); const B = bagOf(); if (SIM_ALTS) simAlts(A, B); if (spend) { simSpend(); simTitans(now); } SIM.left = { gold: S.gold || 0, pearls: S.pearls || 0 }; const C = bagOf();
    SIM.items = SIM.items || {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B), ...Object.keys(C)])) { const r = SIM.items[k] = SIM.items[k] || [0, 0]; r[0] += (B[k] || 0) - (A[k] || 0); r[1] += (B[k] || 0) - (C[k] || 0); }
    rows.push(simSnap(d + 1));
    if (args.includes('--json') && ((d + 1) % 5 === 0 || d === 0)) rows[rows.length - 1].sys = simSys();
  }
  if (args.includes('--save')) console.log('SAVE' + JSON.stringify(S));
  if (args.includes('--json')) { console.log('JSON' + JSON.stringify({ rows, xp: SIM.xp, flow: SIM.flow, fail: SIM.fail, err: SIM.lastErr || {}, src: simSources(), sys: simSys(), pulls: SIM.pulls || {}, rites: { auras: (S.rites||{}).auras, wc: (S.rites||{}).wc, sk: (S.rites||{}).sk, dust: (S.rites||{}).dust, orbs: (S.rites||{}).orbs, wings: ((S.reinaFashion||{}).wingSkins||[]).length, skins: (S.companionSkins||[]).length, log: ((S.rites||{}).log||[]).length }, bag: S.bag, eur: SIM_EUR, items: SIM.items })); return; }
  const show = rows.filter(r => r.d <= 10 || r.d % 5 === 0 || r.d === days);
  console.log('day  lv   power       gold      prisms  pearls   wishes  crystals shards gems ess syn  guards tier');
  for (const r of show) console.log([r.d, r.lv, r.pw, r.gold, r.prisms, r.pearls, r.wishes, r.stone, r.shard, r.gem, r.ess, r.syn, r.guardians, r.tier].map((x, i) => String(x ?? '').padStart([4, 5, 10, 10, 8, 8, 8, 9, 7, 5, 4, 4, 7, 5][i])).join(' '));
  const tot = Object.values(SIM.xp).reduce((a, b) => a + b, 0); console.log('XP by source', Object.entries(SIM.xp).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(v / tot * 100) + '% (' + Math.round(v / days) + '/day)').join(', '));
  for (const [k, o] of Object.entries(SIM.flow)) console.log(k.padEnd(9), Object.entries(o).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).map(([t, v]) => t + ' ' + Math.round(v / days)).join(', '));
  console.log('pulls per rite', JSON.stringify(SIM.pulls||{}), 'prisms left', S.scales);
  { const n = Object.values(SIM.nov || {}), P = Object.values(SIM.pulls || {}); const k = P.length || 1; console.log('NOVELTY rites', k, 'pulls/rite', Math.round(P.reduce((a, b) => a + b, 0) / k), 'showpieces/rite', (n.reduce((a, b) => a + b.show, 0) / k).toFixed(2), 'new/rite', (n.reduce((a, b) => a + b.nw, 0) / k).toFixed(2), 'rites with nothing new', k - n.filter(x => x.nw).length, 'power', simPower()); }
  if (SIM_LIFE) console.log('LIFE garden Lv', Garden.level(S).lv, 'cook', Garden.cookLevel(S).lv, 'animals', (S.garden?.farm || []).length, 'orders/day', ((SIM.orders || 0) / days).toFixed(1), 'furniture', (SIM.sets || []).length, 'by day 7/14/30:', [7, 14, 30].map(d => (SIM.sets || []).filter(x => x <= d).length).join('/'), 'all for gold on day', SIM.goldDone || '-', 'yard built', S.yard ? Yard.done(S.yard) : 0, 'castle', SIM.castle || 0);
  console.log('failures', JSON.stringify(SIM.fail), JSON.stringify(SIM.lastErr || {}));
  const bag = Object.entries(S.bag || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([id, n]) => id + ':' + n).join(' ');
  console.log('bag top', bag);
  if (args.includes('--items')) { const end = { ...(S.bag || {}) }, m = WonderGear.state(S).materials; for (const k of ['stone', 'shard', 'gem', 'essence', 'synthesis']) end['$' + k] = m[k] || 0;
    console.log('ITEM in/day out/day end'); for (const [k, [i, o]] of Object.entries(SIM.items).filter(([, [i, o]]) => i || o).sort((a, b) => b[1][0] - a[1][0])) console.log('ITEM', k, (i / days).toFixed(1), (o / days).toFixed(1), end[k] || 0); }
}
function simRoomProbe(save) { S = save; const base = simPower(), out = {};
  for (const n of SIM_ROOMS) { const R = globalThis[n] || eval(n), v = R.state(S), lv = v.lv; v.lv = Math.max(0, lv - 50); const p = simPower(); v.lv = lv; out[n] = { lv, per50: base - p }; }
  for (const k of ['elf', 'mount', 'cloak', 'footprint', 'tail']) { const c = S.companions[k], lv = c.level; c.level = lv - 50; out['comp-' + k] = { lv, per50: base - simPower() }; c.level = lv; }
  const cut = (name, f) => { const keep = S; S = JSON.parse(JSON.stringify(keep)); try { f(S); out[name] = { per50: base - simPower() }; } catch (e) { out[name] = 'err ' + e.message; } S = keep; };
  cut('comp:levels', s => { for (const c of Object.values(s.companions)) { c.level = 1; c.tier = 1; } });
  cut('comp:charms', s => { if (s.compup) s.compup.ch = {}; });
  cut('comp:gear', s => { if (s.compup) s.compup.eq = {}; });
  cut('comp:morph', s => { if (s.compup) s.compup.st = {}; });
  cut('comp:back', s => { if (s.compup) { s.compup.bt = {}; s.compup.bk = {}; } });
  cut('pets', s => { s.petLevels = {}; s.petStars = {}; });
  console.log('PROBE' + JSON.stringify({ base, out })); }
function simProbe() {
  S = defaults(); simTry('norm', () => normalizeAdventure(S));
  console.log('fresh power', simPower(), 'lv', simLv(), 'xpBonus', xpBonusNow());
  for (const L of [1, 50, 100, 300, 600, 900, 1200, 1500]) { const ok = DUNGEONS.filter(d => d.recommended <= L && !WonderGear.bossTryout(d.id)), d = ok[ok.length - 1]; if (!d) { console.log('Lv', L, 'no guardian'); continue; } console.log('Lv', L, 'guardian', d.id, 'T' + d.tier, 'xp', d.xp, 'gold', d.gold, 'energy', WonderAdventure.bossEnergy(d.tier), 'need', WonderProgress.need(L)); }
}
// Premium probe (economy pass 2026-12-13): power a paid / gacha showpiece adds to a bot's save, as % of its power.
// node scripts/sim-economy.mjs --premium=<file with a SAVE line>
function simPremium(save) { const base = (S = save, simPower()), out = {};
  const try1 = (name, f) => { const keep = S; S = JSON.parse(JSON.stringify(keep)); try { f(S); const p = simPower(); out[name] = { d: p - base, pct: +((p - base) / base * 100).toFixed(2) }; } catch (e) { out[name] = 'err ' + e.message; } S = keep; };
  const wing = id => s => { s.reinaFashion ??= { owned: 0, equipped: 0 }; s.reinaFashion.wingSkins = [...new Set([...(s.reinaFashion.wingSkins || []), id])]; };
  for (const p of WonderGear.supremePieceIds) try1('elite:' + p, s => WonderGear.supremeBuy(s, p));
  try1('elite:full set (6 x EUR 10.99)', s => { for (const p of WonderGear.supremePieceIds) WonderGear.supremeBuy(s, p); });
  try1('rite grand wings', wing(Rites.list.find(r => r.wings).wings));
  try1('rite aura', s => { s.rites ??= {}; s.rites.auras = { ...(s.rites.auras || {}), moon: 1 }; });
  try1('rite set wings', wing('fashion-wing-36'));
  try1('UR elf skin', s => { s.companionSkins = [...(s.companionSkins || []), 'elf:hoardember']; s.rites ??= {}; s.rites.sk = { ...(s.rites.sk || {}), hoardember: 1 }; });
  try1('MR grand elf', s => { s.companionSkins = [...(s.companionSkins || []), 'elf:hoarddrake']; s.rites ??= {}; s.rites.sk = { ...(s.rites.sk || {}), hoarddrake: 1 }; });
  try1('golden ultra wings', wing(Rites.ultra.id));
  try1('UR soulforge relic', s => { SoulRoom.state(s).ms.twinblade = 1; });
  try1('MR soulforge relic', s => { SoulRoom.state(s).ms.runewheel = 1; });
  console.log('PREMIUM' + JSON.stringify({ base, lv: simLv(), out })); }
function simStatDump(save) { S = save; const st = WonderGear.stats(S); console.log('STATS' + JSON.stringify(st)); }
function simPctProbe(save) { S = save; const base = simPower(), keep = Rites.wingStats, out = {};
  for (const [k, st] of Object.entries({ 'ATK%+10': { attackPercent: 10 }, 'HP%+10': { healthPercent: 10 }, 'DEF%+10': { defensePercent: 10 }, 'all3 +10': { attackPercent: 10, healthPercent: 10, defensePercent: 10 }, 'DMG+10': { damageBonus: 10 }, 'none': {} })) {
    Rites.wingStats = st; const c = JSON.parse(JSON.stringify(save)); S = c; c.reinaFashion ??= { owned: 0, equipped: 0 }; c.reinaFashion.wingSkins = [...new Set([...(c.reinaFashion.wingSkins || []), 'fashion-wing-30'])];
    const had = (save.reinaFashion?.wingSkins || []).includes('fashion-wing-30'); out[k] = had ? 'owned' : +((simPower() - base) / base * 100).toFixed(2); S = save; }
  Rites.wingStats = keep; console.log('PCT' + JSON.stringify({ base, out })); }
function simWingDiff(save) { S = save; const a = WonderGear.stats(S); const c = JSON.parse(JSON.stringify(save)); c.reinaFashion.wingSkins.push('fashion-wing-30'); S = c; const b = WonderGear.stats(S); const d = {}; for (const k in a) if (typeof a[k] === 'number' && Math.abs(a[k] - b[k]) > 1e-9) d[k] = [a[k], b[k]]; console.log('DIFF' + JSON.stringify(d));
  const srcs = {}; for (const [k, keys] of Object.entries(SIM_SRC)) { const x = JSON.parse(JSON.stringify(save)), y = JSON.parse(JSON.stringify(c)); for (const f of keys) { delete x[f]; delete y[f]; } S = x; const px = simPower(); S = y; const py = simPower(); if (px !== py) srcs[k] = py - px; } console.log('BYSRC-removed', JSON.stringify(srcs)); }
// --premium=<save> --parts: power lost when one part of the save is removed (gacha parts, titans), and the All Stats Bonus in force
function simParts(save) { const base = (S = save, simPower()), out = {};
  const cut = (name, f) => { const keep = S; S = JSON.parse(JSON.stringify(keep)); try { f(S); const p = simPower(); out[name] = +((base - p) / base * 100).toFixed(1); } catch (e) { out[name] = 'err ' + e.message; } S = keep; };
  cut('rites: orbs', s => { if (s.rites) delete s.rites.orbs; });
  cut('rites: auras', s => { if (s.rites) delete s.rites.auras; });
  cut('rites: skins', s => { if (s.rites) delete s.rites.sk; s.companionSkins = (s.companionSkins || []).filter(x => !Rites.allSkins.some(k => x.endsWith(':' + k.id))); });
  cut('rites: wings', s => { if (s.rites) delete s.rites.wc; s.reinaFashion.wingSkins = (s.reinaFashion.wingSkins || []).filter(w => !Rites.riteWingIds().includes(w) && w !== Rites.ultra.id); });
  cut('rites: all', s => { delete s.rites; });
  cut('titans', s => { delete s.titans; });
  console.log('PARTS' + JSON.stringify({ base, lv: simLv(), final: WonderGear.stats(S).finalPercent || 0, out, skins: (S.companionSkins || []).length })); }
