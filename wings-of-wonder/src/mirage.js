'use strict';
// Twin Mirage (2026-12-15): a small daily team dungeon for two. User photos of the reference's Team Dungeon ->
// "Synchronized Illusion" (a couple, or a single player with someone of the opposite sex, beats a boss together; then both
// make a "tacit choice" of one of three items: the same pick doubles the rewards). Own names, art and numbers.
// Her partner is an AI adventurer of ANY sex (user 2026-12-15: two girlfriends or two friends may team up as well; no real players).
// 1 free run a UTC day, then one bought entry from each side: hers for prisms, the partner's (free when they share 3+ hearts) = 3 at most. Rewards: Mirage Shards (they raise Heart Sync, a small lasting stat track), Star Candies (Two
// Wings' pouch), intimacy with the partner. A matching pick (Hearts in Tune) doubles them. Placeholders throughout.
const Mirage = {
  free: 1, buyPrice: [20], mateEntry: { hearts: 3, prisms: 40 }, openLv: 190,
  give: { mirShard: 5, rose: 6 },        // per run; x2 when the picks match
  hearts: 20, heartsTune: 20,                         // intimacy points (100 = one heart)
  tuneBase: .34, tunePerHeart: .06, tuneVow: .1,      // chance that the partner makes the same pick
  syncMax: 300, syncPer: { attack: 30, health: 600, defense: 15, attackPercent: .04, healthPercent: .04 },
  tokens: [['rose', 'Candy'], ['ring', 'Tea'], ['box', 'Basket']],
  bosses: [['guardian-t15', 'Mirage Brigand'], ['guardian-t19', 'Glass Duelist'], ['guardian-t21', 'Veil Corsair'], ['guardian-t12', 'Echo Marauder']],
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  hash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; },
  // read() never writes the save (the Level road grandfathers systems by their save field); state() does
  read(s, now = Date.now()) {
    const d = this.day(now), v = s.mirage && typeof s.mirage === 'object' ? s.mirage : null;
    if (!v) return { day: d, used: 0, bought: 0, pb: 0, mate: null, lv: 0, runs: 0, tune: 0 };
    return v.day === d ? v : { ...v, day: d, used: 0, bought: 0, pb: 0 };
  },
  state(s, now = Date.now()) { const v = this.read(s, now); s.mirage = v; return v; },
  left(s, now) { const v = this.read(s, now); return Math.max(0, this.free + v.bought + (v.pb || 0) - v.used); },
  total(s, now) { const v = this.read(s, now); return this.free + v.bought + (v.pb || 0); },
  buyCost(s, now) { const v = this.read(s, now); return v.bought < this.buyPrice.length ? this.buyPrice[v.bought] : null; },
  buy(s, now = Date.now()) {
    const c = this.buyCost(s, now); if (c === null) return { ok: false, err: 'max' };
    if ((s.scales || 0) < c) return { ok: false, err: 'prisms' };
    s.scales -= c; this.state(s, now).bought++; return { ok: true, cost: c };
  },
  // the partner's entry: once a day, a gift from a partner with `mateEntry.hearts` hearts or more, else she pays for it
  mateCost(s, hearts = 0, now) { const v = this.read(s, now); return v.pb ? null : hearts >= this.mateEntry.hearts ? 0 : this.mateEntry.prisms; },
  mateBuy(s, hearts = 0, now = Date.now()) { const c = this.mateCost(s, hearts, now); if (c === null) return { ok: false, err: 'max' }; if ((s.scales || 0) < c) return { ok: false, err: 'prisms' }; s.scales -= c; this.state(s, now).pb = 1; return { ok: true, cost: c }; },
  // her partner: the folk list is passed in (AI adventurers with a sex); the Two Wings partner comes first
  mates(s, folk) { const vp = s.vow?.partner, pp = s.pact?.p; return folk.slice().sort((a, b) => (b.id === pp) - (a.id === pp) || (b.id === vp) - (a.id === vp)); },
  mate(s, folk) { const v = this.read(s), list = this.mates(s, folk); return list.find(f => f.id === v.mate) || list[0] || null; },
  pick(s, id, folk) { const f = this.mates(s, folk).find(x => x.id === id); if (!f) return false; this.state(s).mate = id; return true; },
  tune(s, mate, hearts = 0) { return Math.min(.8, this.tuneBase + this.tunePerHeart * Math.min(5, hearts) + (mate && s.vow?.partner === mate ? this.tuneVow : 0)); },
  boss(s, now = Date.now()) { const v = this.read(s, now), b = this.bosses[(this.day(now) + v.used) % this.bosses.length]; return { art: b[0], name: b[1] }; },
  // one run: the fight is always won (a small daily quest); `choice` 0-2 is her pick, `hearts` the partner's hearts (0-5)
  run(s, choice, mateId, hearts = 0, now = Date.now()) {
    const v = this.state(s, now); if (this.left(s, now) <= 0) return null; if (!mateId) return null;
    v.used++; v.runs = (v.runs || 0) + 1; v.mate = mateId;
    const p = this.tune(s, mateId, hearts), tuned = this.hash('tm|' + v.day + '|' + v.used + '|' + mateId) < p;
    const his = tuned ? choice : (choice + 1 + Math.floor(this.hash('tmo|' + v.day + '|' + v.used) * 2)) % 3;
    const k = tuned ? 2 : 1, give = Object.fromEntries(Object.entries(this.give).map(([id, n]) => [id, n * k]));
    if (tuned) v.tune = (v.tune || 0) + 1;
    if (!s.vow && typeof Vow !== 'undefined') s.vow = Vow.fresh(now);
    if (typeof Vow !== 'undefined' && s.vow) Vow.take(s.vow, { rose: give.rose });
    if (typeof WonderGear !== 'undefined') { WonderGear.bagAdd(s, 'mirShard', give.mirShard); if (WonderGear.socialGiftHearts) WonderGear.socialGiftHearts(s, mateId, this.hearts + (tuned ? this.heartsTune : 0), now); }
    const coin = typeof Pact !== 'undefined' ? Pact.mirage(s, mateId) : 0;   // Star Pact: Union Coins while the pact holds
    return { tuned, mine: choice, his, give, chance: p, coin };
  },
  // Heart Sync: one level 0-300 for Mirage Shards
  cost(lv) { return 10 + lv; },
  level(s) { return Math.min(this.syncMax, (s.mirage && s.mirage.lv) || 0); },
  up(s, many = false) {
    const v = this.state(s); let n = 0;
    while (v.lv < this.syncMax) { const c = this.cost(v.lv); if (WonderGear.bagCount(s, 'mirShard') < c) break; WonderGear.bagTake(s, 'mirShard', c); v.lv++; n++; if (!many) break; }
    return n;
  },
  statsAt(lv) { return Object.fromEntries(Object.entries(this.syncPer).map(([k, n]) => [k, Math.round(n * lv * 100) / 100])); },
  bonus(s) { const lv = this.level(s); return lv ? this.statsAt(lv) : {}; },
  canUp(s) { try { return this.level(s) < this.syncMax && WonderGear.bagCount(s, 'mirShard') >= this.cost(this.level(s)); } catch { return false; } },
  due(s, now = Date.now()) { return this.left(s, now) > 0 || this.canUp(s); },
  valid(v) {
    if (v === undefined) return true;
    const i = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
    return !!v && typeof v === 'object' && i(v.day, 0, 1e7) && i(v.used, 0, 9) && i(v.bought, 0, this.buyPrice.length) && (v.pb === undefined || i(v.pb, 0, 1)) && i(v.lv, 0, this.syncMax)
      && (v.mate === null || v.mate === undefined || typeof v.mate === 'string') && (v.runs === undefined || i(v.runs, 0, 1e7)) && (v.tune === undefined || i(v.tune, 0, 1e7));
  }
};
if (typeof WonderGear !== 'undefined' && !WonderGear.bagItemById.mirShard) {
  const x = { id: 'mirShard', name: 'Mirage Shard', kind: 'Material', rarity: 'p', mat: true, art: true, mirage: true, text: 'Raises Heart Sync: lasting ATK, HP and DEF. From the Twin Mirage team dungeon every day.' };
  WonderGear.bagItems.push(x); WonderGear.bagItemById.mirShard = x;
}

// ---------------------------------------------------------------- MIRAGE_UI
let mirTab = 'run', mirPlay = null, mirTimer = 0, mirFrom = '';
function mirFolk() { return typeof WonderGear !== 'undefined' ? WonderGear.socialFolk : []; }
function mirHearts(id) { try { return WonderGear.heartsOf(S, id); } catch { return 0; } }
function mirageOpen(tab, from) { mirTab = tab || 'run'; mirFrom = from || (screen === 'mirage' ? mirFrom : screen) || 'cityGameplay'; go('mirage'); }
function mirBack() { mirStop(); mirPlay = null; const f = mirFrom || 'cityGameplay'; mirFrom = ''; if (f === 'cityGameplay') { go('cityGameplay'); playSection = 2; cityGameplay(); } else go(f); }
function mirStop() { if (mirTimer) { clearInterval(mirTimer); mirTimer = 0; } }
function mirIco(k) { if (typeof vowArtVars === 'function') vowArtVars(); return vwIco(k, 'tm-ico'); }
function mirVows() { if (typeof vowArtVars === 'function') vowArtVars(); }
const mirTeamOf = m => [{ name: m?.name || '', male: m?.sex !== 'f' }];
// The page is the place of the fight (2027-01-01, like the EXP Forest): she and her partner stand before the beast of the day, below them only faces to choose from and one button
function showMirage() {
  if (mirPlay) return mirFightView();
  if (mirTab === 'sync') return mirSync();
  mirVows(); const all = Mirage.mates(S, mirFolk()), m = Mirage.mate(S, mirFolk()), b = Mirage.boss(S), left = Mirage.left(S), more = Mirage.buyCost(S) !== null || m && Mirage.mateCost(S, mirHearts(m.id)) !== null, row = all.slice(0, 8);
  if (m && !row.includes(m)) row[row.length - 1] = m;
  lbyPage({ cls: 'lby-ally lby-mir', bg: 'realm-mirage', bare: true, back: 'mirBack()',
    me: arfCard('Twin Mirage', left ? left + ' of ' + Mirage.total(S) + (Mirage.total(S) === 1 ? ' run' : ' runs') + ' left today' : 'New run at 00:00 UTC'), foe: arfCard(esc(b.name), 'Lv. ' + (level() + 3)),
    row: row.map(f => [folkFace(f.id), esc(f.name), `mirPick('${f.id}')`, f === m]),
    line: m ? `<img class="ah-badge" src="${artPath('forge-mirShard')}" alt=""> ${Mirage.give.mirShard} <span class="mir-c">${mirIco('rose')}</span> ${Mirage.give.rose} · same pick as <b>${esc(m.name)}</b> <b>${Math.round(Mirage.tune(S, m.id, mirHearts(m.id)) * 100)}%</b> = twice` : 'Choose a friend to go with',
    play: ['Enter', 'mirEnter()', !left || !m],
    pics: [[`<img class="ah-badge" src="${artPath('forge-mirShard')}" alt="">`, 'Sync', "mirTab='sync';showMirage()", Mirage.canUp(S)], ...(more ? [['gift', 'More', 'mirBuyPop()']] : []), ['scroll', 'Rules', 'mirRules()']] });
  crwHunt({ bg: 'realm-mirage', ring: .75, calm: 1, team: mirTeamOf(m), foe: { art: b.art } });
}
// Heart Sync: one level for Mirage Shards, drawn like the forge
function mirSync() {
  const lv = Mirage.level(S), top = lv >= Mirage.syncMax, have = WonderGear.bagCount(S, 'mirShard'), need = Mirage.cost(lv);
  fgRoom({ id: 'mirs', title: 'Heart Sync', bg: 'mirage-bg', back: "mirTab='run';showMirage()", mid: `<span class="twg-t frg-big" style="--rarity:#e77fd6"><img src="${artPath('forge-mirShard')}" alt=""></span>`,
    frame: [`<h2 class="frg-h">${fgStep('Heart Sync', 'Lv.' + lv, top ? '' : 'Lv.' + (lv + 1))}</h2>`, `<div class="frg-st">${fgRows(Mirage.statsAt(lv), Mirage.statsAt(top ? lv : lv + 1))}</div>`,
      top ? '' : `<div class="gml-go frg-go"><span class="frg-c">${fgCost(`<img src="${artPath('forge-mirShard')}" alt="">`, have, need)}</span>${fgPlay('Upgrade', 'mirUp(false)', have < need)}<span class="frg-r"><button class="gml-2" ${have < need ? 'disabled' : ''} onclick="mirUp(true)">${denPlain}<span>Upgrade all</span></button></span></div>`,
      top || have >= need ? '' : whyGet('No Mirage Shards.', 'mirShard', 'frg-why')],
    bar: [['hi-companion', 'Team', "mirTab='run';showMirage()"], ['forge-mirShard', 'Sync', '', 1]].map(([p, n, f, on]) => `<button class="${on ? 'on' : ''}" onclick="${f}">${denPlain}${artImage(p, '')}<span>${n}</span></button>`).join('') });
}
function mirRules() {
  const at = (id, c, r, n, w = 60, h = 60) => `<span style="display:block;width:${w}px;height:${h}px;background:url('${artPath(id)}') ${c > 1 ? (n % c) / (c - 1) * 100 : 0}% ${r > 1 ? Math.floor(n / c) / (r - 1) * 100 : 0}% / ${c * 100}% ${r * 100}% no-repeat"></span>`;
  howPop('Twin Mirage', [
    [howPic('mirage-bg', 'cover'), 'Team up', 'You and a partner beat the boss.'],
    [at('comp-vow-icons', 4, 2, 0, 36, 36) + at('comp-vow-icons', 4, 2, 1, 36, 36), 'Pick the same', 'Same pick: double rewards.'],
    [howPic('forge-mirShard'), 'Heart Sync', 'Shards give lasting ATK, HP and DEF.']],
    `${Mirage.free} free run a day, then one extra from each of you.`);
}
function mirBuyPop() {
  const m = Mirage.mate(S, mirFolk()), h = m ? mirHearts(m.id) : 0, mine = Mirage.buyCost(S), his = m ? Mirage.mateCost(S, h) : null;
  popup(`<div class="tm-pop"><h3>More runs today</h3><p class="tm-note">One extra entry from each of you.</p><div class="tm-list">
    <button ${mine === null ? 'disabled' : ''} onclick="mirBuy()">${denPlain}${portrait('reina')}<span><b>My entry</b><small>${mine === null ? 'Used today' : mine + ' prisms'}</small></span></button>
    ${m ? `<button ${his === null ? 'disabled' : ''} onclick="mirMateBuy()">${denPlain}${folkFace(m.id)}<span><b>${esc(m.name)}'s entry <small>AI</small></b><small>${his === null ? 'Used today' : his === 0 ? 'A gift from your partner (3+ hearts)' : his + ' prisms · free from 3 hearts'}</small></span></button>` : ''}</div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'tm-mpop');
}
function mirMateBuy() { const m = Mirage.mate(S, mirFolk()); if (!m) return; const r = Mirage.mateBuy(S, mirHearts(m.id)); if (!r.ok) return toast(r.err === 'prisms' ? 'Not enough prisms' : 'Used today'); save(); $('#modal').close(); showMirage(); }
function mirBuy() { if ($('#modal').open) $('#modal').close(); const r = Mirage.buy(S); if (!r.ok) return toast(r.err === 'prisms' ? 'Not enough prisms' : 'No more runs today'); save(); showMirage(); }
function mirUp(many) { fgDo(() => Mirage.up(S, many), mirSync, () => Mirage.statsAt(Mirage.level(S)), 'star'); }
function mirPick(id) { if (Mirage.pick(S, id, mirFolk())) { save(); showMirage(); } }
function mirEnter() { const m = Mirage.mate(S, mirFolk()); if (m && Mirage.left(S) > 0) mirStart(m.id); }
const MIR_BEAT = 460;
function mirStart(mateId) {
  if (typeof vowState === 'function') vowState();
  const b = Mirage.boss(S), power = stats().power, beats = 22, ev = []; let foe = 100;
  for (let i = 0; i < beats; i++) { const mine = i % 4 !== 3; if (mine) { foe = i >= beats - 2 ? Math.max(0, foe - 50) : Math.max(4, foe - 100 / (beats * .7) * (.7 + Math.random() * .6)); ev.push({ me: true, who: i % 2 ? 'mate' : 'me', foe, dmg: Math.round(power * (.3 + Math.random() * .5)), crit: Math.random() < .15 }); } else ev.push({ me: false, dmg: Math.round(power * (.1 + Math.random() * .15)) }); }
  ev.push({ me: true, who: 'me', foe: 0, dmg: Math.round(power * .9), crit: true });
  mirPlay = { mate: mateId, boss: b, ev, shown: 0, at: Date.now(), foe: 100, done: false };
  if (screen !== 'mirage') go('mirage'); else mirFightView();
}
function mirFightView() {
  const p = mirPlay, m = WonderGear.socialById[p.mate];
  $('#main').innerHTML = crwPage({ bg: 'realm-mirage', me: arfCard(esc(heroNm()) + ' & ' + esc(m?.name || ''), 'Twin Mirage'), foe: arfCard(esc(p.boss.name), 'Lv. ' + (level() + 3)) });
  crwHunt({ bg: 'realm-mirage', ring: .75, team: mirTeamOf(m), foe: { art: p.boss.art } }); crwBar(0, 100); crwBar(1, 100);
  mirStop(); mirTimer = setInterval(mirTick, 60);
}
function mirTick() {
  const p = mirPlay; if (!p || p.done || screen !== 'mirage') { mirStop(); return; }
  if (typeof crwNow !== 'undefined' && crwNow && !crwNow.ready) { p.at = Date.now(); return; }
  const due = Math.floor((Date.now() - p.at) / MIR_BEAT);
  while (p.shown < Math.min(due, p.ev.length)) {
    const e = p.ev[p.shown++]; if (e.me) p.foe = e.foe; else p.team = Math.max(45, (p.team || 100) - 9);
    crwHit(e.me ? { by: e.who === 'mate' ? 1 : 0, dmg: e.dmg, crit: e.crit, skill: p.shown % 6 === 0 } : { by: 'foe', on: p.shown % 2, dmg: e.dmg, cost: .1 }); if (p.shown === p.ev.length) setTimeout(crwFall, 380);
  }
  crwBar(1, p.foe); crwBar(0, p.team || 100);
  if (p.shown >= p.ev.length) { mirStop(); p.done = true; setTimeout(mirChoice, 1500); }
}
let mirChoiceT = 0;
function mirChoice() {
  const p = mirPlay; if (!p) return;
  popup(`<div class="tm-pop tm-tacit"><h3>Your pick</h3><p class="tm-note">The same as ${esc(WonderGear.socialById[p.mate]?.name || 'your partner')} = double rewards!</p><div class="tm-opts">${Mirage.tokens.map(([k, n], i) => `<button onclick="mirChoose(${i})" aria-label="${n}">${denPlain}${mirIco(k)}<small>${n}</small></button>`).join('')}</div><div class="tm-bar"><u id="tmBar"></u></div><p class="tm-note" id="tmLeft">A random token in 9 s</p></div>`);
  $('#modal')?.classList?.add('bw-pop', 'tm-mpop', 'tm-nox');
  let n = 9; const bar = document.getElementById('tmBar'); if (bar) { bar.style.transition = 'width 9s linear'; requestAnimationFrame(() => { bar.style.width = '100%'; }); }
  clearInterval(mirChoiceT); mirChoiceT = setInterval(() => { n--; const l = document.getElementById('tmLeft'); if (l) l.textContent = 'A random token in ' + n + ' s'; if (n <= 0) mirChoose(Math.floor(Math.random() * 3)); }, 1000);
}
function mirChoose(i) {
  clearInterval(mirChoiceT); const p = mirPlay; if (!p || p.out) return;
  const out = Mirage.run(S, i, p.mate, mirHearts(p.mate)); if (!out) { mirPlay = null; $('#modal').close(); return showMirage(); }
  p.out = out; if (typeof trailTick === 'function') trailTick('mirage'); save();
  const t = Mirage.tokens, m = WonderGear.socialById[p.mate];
  const box = document.querySelector('.tm-tacit'); if (box) box.innerHTML = `<h3>Heart Sync choice</h3><div class="tm-picked"><span><small>My choice</small>${mirIco(t[out.mine][0])}</span><i class="${out.tuned ? 'tuned' : ''}">${out.tuned ? '♥' : '≠'}</i><span><small>${esc(m?.name || '')}'s choice</small>${mirIco(t[out.his][0])}</span></div><p class="tm-note">${out.tuned ? 'Hearts in Tune! Double rewards.' : 'Different picks this time.'}</p>`;
  setTimeout(mirFinish, 1800);
}
function mirFinish() {
  const p = mirPlay; if (!p || !p.out) return; mirPlay = null; if ($('#modal').open) $('#modal').close();
  const o = p.out; showMirage();
  const tiles = [bagGain({ kind: 'item', id: 'mirShard', n: o.give.mirShard })].join('') + `<span class="bag-gain" style="--rarity:#f2b53c">${mirIco('rose')}<b>+${o.give.rose}</b></span>`;
  resultShow({ win: true, title: 'Victory!', kicker: o.tuned ? 'Hearts in Tune · double rewards' : esc(p.boss.name) + ' defeated', stars: 3,
    body: `<div class="bag-gains tm-gains">${tiles}</div><p class="ah-wr small">Friendship +${Mirage.hearts + (o.tuned ? Mirage.heartsTune : 0)}.</p>`,
    buttons: [['Heart Sync', 'violet', "mirTab='sync';showMirage()"], ['Collect', 'gold', '']] });
}
// Gameplay -> Team Dungeon: the doors of the two team dungeons
function teamDungeonList() {
  const e = WonderProgress.entries(S);
  return gpDoors([['mat-arena-forest', 'EXP Forest', `${e.left} of ${e.free + e.bought} today`, "go('expLobby')", '', 'keeper'], ['mirage-bg', 'Twin Mirage', `${Mirage.left(S)} of ${Mirage.total(S)} today`, "mirageOpen('run','cityGameplay')", 'mirage', Mirage.boss(S).art]]);
}
