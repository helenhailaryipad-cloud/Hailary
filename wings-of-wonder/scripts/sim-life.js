// The peaceful half of the day for the economy bot (2026-12-26): Sky Garden, the yard and its furniture, the walk, quiz, evening gathering, mentor, Ally Help,
// guild feast / deeds / castle, holiday fairs. Runs after simDaily (see sim-bot.js); `--nolife` leaves it out, `--spin=<minutes>` = a player who does nothing
// but turn the Order Board for that long every day (finds taps without a limit).
var SIM_LIFE = true, SIM_SPIN = 0, SIM_BEAUTY = .2;
var SIM_VISITS = { visit: 1, light: 2, half: 4, full: 8 };   // garden visits in the 11 hours after noon
var lifeOpen = id => !Unlocks.list.some(x => x.id === id) || Unlocks.open(S, id);
function lifeWorth(need) { return Object.entries(need).reduce((a, [k, n]) => a + Garden.goods[k].sell * n, 0); }
function lifeOrders(t) { let n = 0; for (let i = 0; i < Garden.orderSlots; i++) { const o = Garden.board(S, t)[i]; if (Garden.canDeliver(S, o, t) && Garden.deliver(S, i, t)) n++; else if (!Garden.canDeliver(S, o, t) && !Object.entries(o.need).every(([k, c]) => Garden.have(S, k) * 2 >= c)) Garden.skipOrder(S, i, t); } SIM.orders = (SIM.orders || 0) + n; return n; }
function lifeGarden(t, gap) {
  const G = Garden, v = G.state(S, t), L = () => G.level(S).lv;
  simTry('g:harvest', () => { for (let i = 0; i < v.open; i++) if (G.harvest(S, i, t, simRand)) trailTick('harvest'); G.chests.forEach((_, i) => G.chestClaim(S, i)); });
  simTry('g:farm', () => { G.collectAll(S, t); G.honey(S, t); });
  simTry('g:work', () => { for (const id of Object.keys(v.shops)) G.collectShop(S, id, t); });
  simTry('g:orders', () => lifeOrders(t));
  // grow: never more than a tenth of the purse at once (a new hero: a half)
  simTry('g:invest', () => { const ok = c => c <= (S.gold || 0) * (simLv() < 60 ? .5 : .1); if (v.open < G.beds && ok(G.bedPrice[v.open])) G.buyBed(S); for (const w of G.shopsList) if (!v.shops[w.id] && ok(w.price)) G.buyShop(S, w.id);
    let k = 0, a; while (k++ < 4 && (a = G.nextAnimal(S)) && ok(a.cost)) G.buyAnimal(S, t); while (v.hives.length < 3 && ok(G.hives[v.hives.length].price) && G.buyHive(S, t)); for (const p of G.petsList) if (p.gold && ok(p.gold)) G.adopt(S, p.id, t); });
  // plant: feed the animals first, then what the workshops need, then the dearest seed that is ripe at the next visit
  simTry('g:seeds', () => {
    const eat = {}; for (const f of v.farm) { const a = G.animal(f.k); eat[a.eat] = (eat[a.eat] || 0) + Math.min(6, Math.ceil(gap / (a.min * 6e4))); }
    const want = { wheat: 14, carrot: 8, potato: 8, corn: 8, beet: 8, berry: 8, tomato: 6, apple: 6, pumpkin: 4 };
    for (let i = 0; i < v.open; i++) { if (v.plots[i]) continue;
      const can = G.seeds.filter((sd, j) => G.unlocked(S, j) && sd.min * 6e4 <= gap), key = sd => Object.keys(sd.give.feed || sd.give.crop || {})[0], cash = sd => (sd.give.gold || 0) + (sd.give.xp || 0) * 3 + (sd.give.stone || 0) * 10 + (sd.give.items ? 300 : 0) - sd.price;
      const coming = k => v.plots.filter(p => p && key(G.seed(p.seed)) === k).length * 3, food = can.filter(key).filter(sd => G.have(S, key(sd)) + coming(key(sd)) < (eat[key(sd)] || 0) + want[key(sd)]).sort((a, b) => b.min - a.min)[0];
      const sd = i < 4 && food || can.filter(x => !key(x)).sort((a, b) => cash(b) - cash(a))[0] || can[0]; if (sd) G.plant(S, i, sd.id, t); }
    for (let i = 0; i < v.open; i++) G.water(S, i, t);
    for (const f of G.friends || ['nyra', 'kael', 'pip', 'vesper', 'briar']) G.friendWater(S, typeof f === 'string' ? f : f.id, t); });
  const ask = {}; for (const o of v.orders) for (const [k, c] of Object.entries(o.need)) ask[k] = Math.max(0, (ask[k] || 0) + c);
  simTry('g:work', () => { for (const w of G.shopsList) { if (!v.shops[w.id]) continue; for (let j = 0; j < G.queue; j++) {
    const l = w.recipes.map((rc, r) => [rc, r, w.cook ? (rc.cexp || 0) + (G.have(S, rc.out) < 2 ? 50 : 0) : (ask[rc.out] > G.have(S, rc.out) ? 1000 : 0) + G.goods[rc.out].sell / Math.max(1, G.have(S, rc.out)) - lifeWorth(rc.need) * .5]).sort((a, b) => b[2] - a[2]); if (!l.some(x => G.make(S, w.id, x[1], t, w.cook ? 1 : Math.max(1, G.makeMax(S, x[0]))))) break; } } });
}
function lifeSell(t) { simTry('g:sell', () => { const v = Garden.state(S, t); for (const [k, n] of [...Object.entries(v.feed), ...Object.entries(v.store)]) { const keep = Garden.goods[k].cook ? 4 : Garden.goods[k].sell < 30 ? 40 : 14; if (n > keep) Garden.sell(S, k, n - keep); } }); }
function lifeYard(t) {
  if (!lifeOpen('yard')) return; const Y = Yard; if (typeof Museum !== 'undefined') while (Museum.take(S));
  simTry('y:gifts', () => { const v = Y.state(S, t, typeof ydFolk === 'function' ? ydFolk() : null); for (let k = 0; k < 4; k++) { Y.visit(S, k, t); Y.askGive(S, k, t); while (Y.heartReady(v, k) && Y.heartTake(S, k, t)); } Y.praise(S, v.d % 4, t);
    for (const g of Object.keys(Y.build(v.p)?.need || {})) Y.bring(S, g, t); Y.finish(S, t); Y.basketTake(S, t); Y.greet(S, t); if (Y.canSwap(S, v)) Y.swap(S, t); for (const [i, id] of Object.keys(v.own).entries()) if (v.f.length < 14 && Y.spare(v, id) > 0) Y.place(S, id, 150 + i * 60, 700, t); });
  // furniture: a fifth of what the day brought is put aside (`--beauty=<share>`), and the cheapest piece she lacks is bought from it
  simTry('y:furniture', () => { const v = Y.state(S, t), F = SIM.fund ??= { gold: 0, pearls: 0 }, day = Math.round((t - Date.UTC(2026, 11, 14)) / 864e5) + 1;
    for (const pay of ['gold', 'pearls']) { const inc = Math.floor(Math.max(0, (S[pay] || 0) - (SIM.left?.[pay] || 0)) * SIM_BEAUTY); S[pay] -= inc; F[pay] += inc;
      const list = [...Object.keys(Y.sets).filter(k => Y.sets[k].pay === pay && Y.onSale(k, t)).flatMap(k => Y.setMissing(v, k)).map(id => [Y.furn[id].cost, id]), ...Object.entries(Y.rooms).filter(([id, m]) => m.pay === pay && !Y.hasRoom(v, id)).map(([id, m]) => [m.cost, '#' + id])].sort((a, b) => a[0] - b[0]);
      for (const [c, id] of list) { if (F[pay] < c) break; S[pay] += c; if (id[0] === '#' ? Y.roomBuy(S, id.slice(1), t) : Y.buy(S, id, t)) { F[pay] -= c; (SIM.sets = SIM.sets || []).push(day); } else S[pay] -= c; }
      if (!list.length && pay === 'gold' && !SIM.goldDone) SIM.goldDone = day; } });
}
function lifeEvening(t0) {   // 20:00 UTC: the ball or the pool (full: all of it, half: ten minutes, light: five)
  simTry('gathering', () => { const day = Math.floor(t0 / 864e5) * 864e5, secs = SIM.mode === 'full' ? 1800 : SIM.mode === 'half' ? 600 : 300, lv = simLv(); let xp = 0;
    for (let s = 10; s < secs; s += 10) { const t = day + 20 * 36e5 + s * 1000, m = Gathering.present(S, t).length; xp += Gathering.sit(S, 10, t, lv, m).xp; if (s % 60 === 0) xp += Gathering.cheer(S, t, lv, m)?.xp || 0;
      const q = Gathering.quizAt(t); if (q?.phase === 'ask' && Gathering.quizMine(S, q.k, t) === undefined && simRand() < .7) xp += Gathering.quizAnswer(S, simRand() < .7 ? q.q.right : 3 - q.q.right > 2 ? 0 : 2, t, lv, m)?.xp || 0; }
    const t = day + 20 * 36e5 + secs * 1000 - 1e4, c = Gathering.claimChest(S, t, lv); gain(0, 0, xp); trailTick('gather');
    for (const g of [c, ...[0, 1, 2].map(i => Gathering.gift(S, i, day + 20.5 * 36e5 - 1))]) if (g) { S.gold += g.gold || 0; S.pearls = (S.pearls || 0) + (g.pearls || 0); for (const [id, n] of Array.isArray(g.items) ? g.items : Object.entries(g.items || {})) WonderGear.bagAdd(S, id, n); } });
}
function simLife(now, mode) {
  // the lake: all casts of the day (a light player leaves some), half the basket feeds the aquarium
  if (typeof Lake !== 'undefined') simTry('lake', () => { const n = mode === 'light' ? 5 : 10; for (let i = 0; i < n && Lake.cast(S, now); i++) { trailTick('fish'); Lake.catch(S, 1, now, simRand); } for (const id of Object.keys(S.fishCards || {})) if (Lake.basket(S) > 20) Lake.feedFish(S, id, now); });
  // Sky Flight: the light half of the players visits half of the islands
  if (typeof SkyFlight !== 'undefined' && lifeOpen('skyflight')) simTry('flight', () => { const v = SkyFlight.state(S, now), L = simLv(); SkyFlight.sky(v.d, SkyFlight.wings(S)).forEach((o, i) => { for (const f of [0, 1]) { const a = SkyFlight.pick(S, i, f, L, now); if (a) Realms.give(S, a.add.tickets ? { ...a.add, tickets: a.add.tickets * 5 } : a.add); } trailTick('flight'); }); });
  // Treasure Gallop: every ride of the day, a middling rider, then the boss and his last chest
  if (typeof Gallop !== 'undefined' && lifeOpen('gallop')) simTry('gallop', () => { const v = Gallop.state(S, now), L = simLv(); let k = Gallop.left(S, now); while (k-- > 0) { v.used++; v.runs++; trailTick('gallop'); [[2, 1], [1, 1], [2, 1]].forEach((n, c) => n.forEach((m, big) => { while (m-- > 0) Realms.give(S, Gallop.loot(L, c, big)); })); v.top = 8; Realms.give(S, Gallop.loot(L, 1, 2)); } });
  if (!SIM_LIFE || (mode === 'visit' && Math.floor(now / 864e5) % 2)) return;
  const lv = simLv(), n = SIM_VISITS[mode] || 1, gap = 11 * 36e5 / n;
  simTry('quiz', () => { let k = 0; while (k++ < Quiz.daily && Quiz.left(S, now) > 0) { const q = Quiz.ask(Quiz.state(S, now).n, now); Quiz.answer(S, simRand() < .7 ? q.right : (q.right + 1) % 3, now); trailTick('quiz'); } Quiz.miles.forEach((_, i) => Quiz.claimMile(S, i)); });
  if (mode !== 'visit') simTry('allyhelp', () => { const c = AllyHelp.ctx(); let k, g = 0; while (g++ < 8 && (k = AllyHelp.payK(S, now)) >= 0) { AllyHelp.help(S, k, now, simRand, c.lv, c.tier); trailTick('allyhelp'); } const m = WonderGear.socialState(S).mail.filter(x => !x.claimed).map(x => x.id); if (m.length) WonderGear.mailClaim(S, m);
    for (const w of AllyHelp.wares(S, now)) { let j = 0; while (j++ < 10 && AllyHelp.buy(S, w.id, now)); } });
  if (lifeOpen('garden')) { for (let i = 0; i < n; i++) { const t = now + i * gap, last = i === n - 1; __setClock(t); lifeGarden(t, last ? 13 * 36e5 : gap); if (i === n - 1) { lifeYard(t); lifeSell(t); } } __setClock(now); }
  if (SIM_SPIN && lifeOpen('garden')) simTry('g:SPIN', () => { let c = 0; for (let m = 0; m < SIM_SPIN; m += 2) { const t = now + 6e4 + m * 6e4; for (let i = 0; i < 6; i++) { const o = Garden.board(S, t)[i]; if (Garden.orderPay(S, o, t).prisms && Garden.canDeliver(S, o, t) && Garden.deliver(S, i, t)) c++; else Garden.skipOrder(S, i, t); } } SIM.spun = (SIM.spun || 0) + c; });
  simTry('mentor', () => { if (typeof Mentor === 'undefined') return; if (!Mentor.partner(S, lv)) { const l = Mentor.teaching(lv) ? Mentor.candidates(S, now).slice(0, 3) : Mentor.mentors(S); if (l[0]) Mentor.choose(S, l[0], lv, now); } const a = Mentor.ask(S, lv, now); if (a && !a.done) { Mentor.tick(S, a.key, a.goal, lv, now); Mentor.lesson(S, Math.floor(simRand() * 3), lv, now); } Mentor.graduate(S, lv); Mentor.collect(S, now); });
  if (S.guild) simTry('guildlife', () => { const t = now + 9 * 36e5; if (mode !== 'visit') for (const id of GuildLife.foods()) while (Garden.have(S, id) > 3 && !GuildLife.bringWhy(S, id, t)) { GuildLife.bring(S, id, t); trailTick('dish'); } GuildLife.eat(S, t); for (const d of GuildLife.deeds) GuildLife.claimDeed(S, d[0], t);
    GuildYard.state(S, now); GuildYard.bring(S, now); if (GuildYard.open(S, now)) SIM.castle = (SIM.castle || 0) + 1; GuildYard.takeGift(S, now); GuildYard.hear(S, now);
    { const v = Caravan.state(S); if (v.j < 0) Caravan.depart(S, v.n % 4); if (Caravan.answer(S, v.n % 3, lv, now)) trailTick('journey'); if (v.c >= 0) Caravan.go(S, lv); while (Caravan.mile(S)); if (mode !== 'visit') Caravan.potGive(S); } });
  simTry('holiday', () => { for (const id of Holiday.running(now)) { let k = 0; const v = Holiday.state(S, id, now); while (v.w > 0 && k++ < 9 && Holiday.hang(S, id, 50, 50, 0, now)); Holiday.goals.forEach((_, i) => Holiday.open(S, id, i, now)); } Holiday.roll(S, now); });
  if (mode !== 'visit') lifeEvening(now);
}

var SIM_ALTS = 0;   // n more heroes of hers, played half a day each, who keep nothing: what they earn lands in this hero's bag (no gold, pearls, prisms, gear)
function simAlts(A, B) { for (const k of Object.keys(B)) { const d = Math.floor(Math.max(0, B[k] - (A[k] || 0)) * SIM_ALTS); if (!d) continue; if (k[0] === '$') WonderGear.state(S).materials[k.slice(1)] += d; else if (Pact.exOk(k)) WonderGear.bagAdd(S, k, d); } }
