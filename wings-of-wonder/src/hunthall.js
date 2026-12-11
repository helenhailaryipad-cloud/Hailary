'use strict';
// Hunt Hall (user 2026-12-06, photos of the reference's Gear Hunt / Supreme Treasure Hunt and the Ranking Rush key packs:
// "the number of key chests differs for first and later places"). Own names and wording, placeholders throughout.
// Two draw pools: Gear Hunt (Treasure Keys) and Supreme Hunt (Supreme Keys). A draw costs one key or 20 prisms; ten
// 10 / 200, fifty 45 / 900 (-10%). Every draw +10 Luck; at `luckMax` 360 the next draw is the grand piece (then Luck
// resets). Grand / orb prizes are equipment of her open tier (a weapon and four accessories), the rest bag items.
// Every draw +1 Hunt Mark for the hall's shop (weekly limits). Keys come from the Ranking Rush key packs (rankrush.js,
// `keyPack` 25 / 15 / 10 / 5 by bracket: choose Treasure or Supreme keys) and the hall shop.
// Optional save `S.hunt2 {luck{gear,supreme}, n{gear,supreme}, marks, log[], shop{week,b{}}, skip}` (`HuntHall.valid`).
const HuntHall = {
  luckStep: 10, luckMax: 360, prism: 20, logMax: 30,
  draws: [[1, 1, 20], [10, 10, 200], [50, 45, 900]],          // [draws, keys, prisms]
  pools: {
    gear: {
      name: 'Gear Hunt', key: 'huntKey', grand: ['bow', 5], grands: [[13, 7]], // 4-Star Dark Gold weapon; from T13 a 5-Star Relic
      orbs: [['spiritluck', 4], ['necklace', 4], ['amulet', 4], ['spiritguard', 4]], // 3-Star Red accessories
      odds: { grand: .004, orb: .06 },
      common: [['ascendShard', 2, 14], ['enchantScroll', 2, 14], ['gembox', 1, 10], ['awakenCore', 3, 14], ['gearbox', 1, 12], ['evoOre', 2, 14], ['stonebag', 2, 22]],
    },
    supreme: {
      name: 'Supreme Hunt', key: 'supremeKey', grand: ['bow', 6], grands: [[13, 8]], // 5-Star Pink weapon; from T13 a Rainbow one
      orbs: [['crown', 5], ['armor', 5], ['bracers', 5], ['boots', 5]], // 4-Star Dark Gold armour
      odds: { grand: .003, orb: .05 },
      common: [['setSun', 1, 8], ['setMoon', 2, 14], ['divineSpark', 1, 10], ['titanSeal', 1, 8], ['hoardCoffer', 1, 6], ['evoOre', 3, 18], ['enchantScroll', 3, 18], ['ascendShard', 3, 18]],
    },
  },
  // Hunt Marks shop, limits per UTC week (Monday)
  shop: [['huntKey', 1, 30, 10], ['supremeKey', 1, 60, 5], ['ascendShard', 3, 20, 10], ['enchantScroll', 3, 20, 10], ['divineSpark', 1, 45, 3], ['chest3', 1, 120, 1]],
  week(now = Date.now()) { return Math.floor((now / 864e5 + 3) / 7); },
  data(s) {
    let v = s.hunt2;
    if (!v || typeof v !== 'object') v = s.hunt2 = { luck: { gear: 0, supreme: 0 }, n: { gear: 0, supreme: 0 }, marks: 0, log: [] };
    v.luck ||= { gear: 0, supreme: 0 }; v.n ||= { gear: 0, supreme: 0 }; v.log ||= [];
    return v;
  },
  // Grand piece for her open tier (user 2026-12-11: "we can make Rainbow reachable, no need to copy their experience"):
  // from T13 Gear Hunt gives a 5-Star Relic weapon and Supreme Hunt a Rainbow one (Divine Rainbow is crafted from it 1:1).
  grandOf(p, tier) { const P = this.pools[p]; let r = P.grand[1]; for (const [t, q] of P.grands || []) if (tier >= t) r = q; return [P.grand[0], r]; },
  left(s, p) { const v = this.data(s); return Math.max(1, Math.ceil((this.luckMax - (v.luck[p] || 0)) / this.luckStep)); },
  // what a draw costs now: keys first, else prisms
  cost(s, p, i) { const [, k, pr] = this.draws[i], have = WonderGear.bagCount(s, this.pools[p].key); return have >= k ? { key: k } : { prisms: pr }; },
  why(s, p, i) { const c = this.cost(s, p, i); return c.prisms && (s.scales || 0) < c.prisms ? 'Not enough keys or prisms' : ''; },
  roll(rng, P) { const r = rng(); if (r < P.odds.grand) return 'grand'; if (r < P.odds.grand + P.odds.orb) return 'orb'; return 'common'; },
  pickCommon(rng, P) { const tot = P.common.reduce((a, c) => a + c[2], 0); let x = rng() * tot; for (const c of P.common) { x -= c[2]; if (x < 0) return c; } return P.common[0]; },
  draw(s, p, i, rng = Math.random, now = Date.now()) {
    const P = this.pools[p], [n] = this.draws[i]; if (!P || !n || this.why(s, p, i)) return null;
    const c = this.cost(s, p, i), v = this.data(s), G = WonderGear, tier = G.unlockedTier(s);
    if (c.key) G.bagTake(s, P.key, c.key); else s.scales -= c.prisms;
    const out = [];
    for (let k = 0; k < n; k++) {
      v.luck[p] = (v.luck[p] || 0) + this.luckStep; v.n[p] = (v.n[p] || 0) + 1; v.marks = (v.marks || 0) + 1;
      let kind = this.roll(rng, P); if (v.luck[p] > this.luckMax) kind = 'grand';
      if (kind === 'grand') v.luck[p] = 0;
      if (kind === 'common') { const [id, m] = this.pickCommon(rng, P); G.bagAdd(s, id, m); out.push({ kind, id, n: m }); continue; }
      const [slot, rank] = kind === 'grand' ? this.grandOf(p, tier) : P.orbs[Math.floor(rng() * P.orbs.length)], e = G.addDrop(s, tier, slot, rank);
      if (e.converted) { G.bagAdd(s, 'stonebag', 3); out.push({ kind: 'common', id: 'stonebag', n: 3 }); continue; }
      out.push({ kind, slot, rank, uid: e.uid, tier });
      v.log.unshift({ p, kind, slot, rank, tier, at: now }); v.log.length = Math.min(v.log.length, this.logMax);
    }
    return { cost: c, out };
  },
  // shop
  shopLeft(s, i, now = Date.now()) { const v = this.data(s), w = this.week(now); if (!v.shop || v.shop.week !== w) v.shop = { week: w, b: {} }; return this.shop[i][3] - (v.shop.b[i] || 0); },
  buy(s, i, now = Date.now()) {
    const w = this.shop[i], v = this.data(s); if (!w || this.shopLeft(s, i, now) <= 0 || (v.marks || 0) < w[2]) return false;
    v.marks -= w[2]; v.shop.b[i] = (v.shop.b[i] || 0) + 1; WonderGear.bagAdd(s, w[0], w[1]); return true;
  },
  // Ranking Rush key pack: take all packs as one kind of key
  openPack(s, key, n) {
    if (!['huntKey', 'supremeKey'].includes(key)) return 0; n = Math.min(n || 0, WonderGear.bagCount(s, 'keyPack')); if (!(n > 0)) return 0;
    WonderGear.bagTake(s, 'keyPack', n); WonderGear.bagAdd(s, key, n); return n;
  },
  due(s) { return ['gear', 'supreme'].some(p => WonderGear.bagCount(s, this.pools[p].key) > 0) || WonderGear.bagCount(s, 'keyPack') > 0; },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const pair = o => o === undefined || (o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, n]) => ['gear', 'supreme'].includes(k) && Number.isInteger(n) && n >= 0 && n <= 1e7));
    if (!pair(v.luck) || !pair(v.n) || (v.luck && Object.values(v.luck).some(n => n > this.luckMax))) return false;
    if (v.marks !== undefined && !(Number.isInteger(v.marks) && v.marks >= 0)) return false;
    if (v.log !== undefined && !(Array.isArray(v.log) && v.log.length <= this.logMax && v.log.every(x => x && ['gear', 'supreme'].includes(x.p)))) return false;
    if (v.shop !== undefined && !(v.shop && Number.isInteger(v.shop.week) && v.shop.b && typeof v.shop.b === 'object')) return false;
    if (v.skip !== undefined && typeof v.skip !== 'boolean') return false;
    return true;
  },
};
if (typeof module !== 'undefined') module.exports = HuntHall;

// HUNTHALL_UI
let huntTab = 'gear', huntFrom = 'home';
function huntHallOpen(tab, from) { if (tab) huntTab = tab; huntFrom = from || (typeof screen !== 'undefined' && screen !== 'huntHall' ? screen : huntFrom); go('huntHall'); }
function huntBack() { go(huntFrom && huntFrom !== 'huntHall' ? huntFrom : 'home'); }
function huntGear(slot, rank, tier, cls = '') {
  const r = eqRules(), t = r.catalog[slot + '-t' + tier] || r.catalog[slot + '-t1'], q = r.gearRanks[rank];
  return `<span class="hh-gear ${cls}${rank >= 8 && rank <= 9 ? ' rb' : ''}" style="--q:${q.color}">${gearArt(t)}<small>${esc(q.name)}</small></span>`;
}
function showHuntHall() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const H = HuntHall, v = H.data(S), P = H.pools[huntTab], tier = WonderGear.unlockedTier(S), keys = WonderGear.bagCount(S, P.key), packs = WonderGear.bagCount(S, 'keyPack'), gp = H.grandOf(huntTab, tier);
  const orb = (o, i) => `<button class="hh-orb hh-o${i}" onclick="huntPiece('${o[0]}',${o[1]})">${denPlain}${huntGear(o[0], o[1], tier)}</button>`;
  const btn = i => { const [n, k, p] = H.draws[i], c = H.cost(S, huntTab, i); return `<div class="hh-dw"><button class="hh-draw" ${H.why(S, huntTab, i) ? 'disabled' : ''} onclick="huntDraw(${i})">${denPlain}${i === 2 ? '<em>-10%</em>' : ''}Draw ×${n}</button><small>${huntPrism()}${p} or ${bagIcon(P.key)}${k}${c.key ? ' ✓' : ''}</small></div>`; };
  const wallet = `<span>${huntPrism()}${fmt(S.scales || 0)}</span><span>${bagIcon(P.key)}${fmt(keys)}</span>`;
  $('#main').innerHTML = `<section class="hh-room" style="--hh-bg:url('${artPath('hunt-bg')}')">
    <div class="hh-top"><button class="hh-back" data-back aria-label="Back" onclick="huntBack()">‹</button><div class="hh-wallet">${wallet}</div></div>
    <h1 class="hh-title">${P.name}</h1>
    <div class="hh-side"><button onclick="huntHistory()">${denPlain}<i>📜</i>History</button><button onclick="huntShop()">${denPlain}<i>🏷</i>Shop<b>${fmt(v.marks || 0)}</b></button><button onclick="huntRules()">${denPlain}<i>?</i>Rules</button></div>
    <div class="hh-stage"><button class="hh-grand" onclick="huntPiece('${gp[0]}',${gp[1]})">${denPlain}${huntGear(gp[0], gp[1], tier, 'big')}<em>Grand prize · ${esc(eqRules().gearRanks[gp[1]].name)}</em></button>${P.orbs.map(orb).join('')}</div>
    <div class="hh-low">
      <div class="hh-pill">Grand prize in draw ×${H.left(S, huntTab)}</div>
      <div class="hh-common">${P.common.map(c => `<button onclick="bagOpen('i:${c[0]}')">${denPlain}${bagIcon(c[0])}<b>${c[1]}</b></button>`).join('')}</div>
      <div class="hh-luck"><span>Luck</span><i><u style="width:${Math.min(100, (v.luck[huntTab] || 0) / H.luckMax * 100)}%"></u><b>${v.luck[huntTab] || 0}/${H.luckMax}</b></i><button class="hh-skip ${v.skip ? 'on' : ''}" onclick="huntSkip()">${denPlain}<i>${v.skip ? '✓' : ''}</i>Skip</button></div>
      <p class="hh-note">The grand prize is certain when Luck is full. Keys owned: <b>${fmt(keys)}</b>${packs ? ` · <button class="hh-pack" onclick="bagOpen('i:keyPack')">${denPlain}${bagIcon('keyPack')}Key packs ×${packs}</button>` : ''}</p>
      <div class="hh-draws">${[0, 1, 2].map(btn).join('')}</div>
    </div>
    <div class="hh-nav">${[['rune', 'Rune Hunt', "titansOpenTomb()"], ['cloud', 'Cloud Hunt', "go('cityCloudWar')"], ['gear', 'Gear Hunt', "huntTab='gear';showHuntHall()"], ['supreme', 'Supreme Hunt', "huntTab='supreme';showHuntHall()"]].map(([k, n, js]) => `<button class="${huntTab === k ? 'on' : ''}" onclick="${js}">${denPlain}${n}${['gear', 'supreme'].includes(k) && WonderGear.bagCount(S, H.pools[k].key) ? '<em class="mu-dot"></em>' : ''}</button>`).join('')}</div>
  </section>`;
}
function titansOpenTomb() { go('titans'); if (typeof tiGo === 'function') tiGo('tomb'); }
function huntPrism() { return `<img class="hh-prism" src="${artPath('ui-prism')}" alt="prisms">`; }
function huntPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'hh-pop'); }
function huntPiece(slot, rank) {
  const r = eqRules(), tier = WonderGear.unlockedTier(S), t = r.catalog[slot + '-t' + tier], q = r.gearRanks[rank], d = r.detail({ template: slot + '-t' + tier, stars: q.stars, rank, enhance: 0, gems: 0 });
  huntPop(`<div class="hh-card"><div class="hh-chead" style="--q:${q.color}">${huntGear(slot, rank, tier)}<div><b>${esc(q.name)} · ${esc(t.name)}</b><small>Tier ${tier} · ${esc(r.slots.find(x => x.id === slot).name)}</small><small>Gear Power ${fmt(d.power)}</small></div></div><p>Drawn at your open tier (T${tier}). Equipment goes to the bag; craft, enhance and tier it up as usual.</p></div>`);
}
function huntDraw(i) {
  const H = HuntHall, P = H.pools[huntTab], res = H.draw(S, huntTab, i);
  if (!res) return toast(H.why(S, huntTab, i) || 'Cannot draw');
  if (typeof trailTick === 'function') trailTick('hunt', H.draws[i][0]);
  save(); showHuntHall();
  const good = res.out.filter(x => x.kind !== 'common'), sum = {};
  for (const x of res.out) if (x.kind === 'common') sum[x.id] = (sum[x.id] || 0) + x.n;
  const tiles = good.map(x => `<span class="hh-win ${x.kind}">${huntGear(x.slot, x.rank, x.tier)}${x.kind === 'grand' ? '<em>GRAND</em>' : ''}</span>`).join('') + Object.entries(sum).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('');
  const again = H.why(S, huntTab, i) ? [] : [['Draw ×' + H.draws[i][0], 'violet', 'huntDraw(' + i + ')']];
  resultShow({ win: true, title: good.some(x => x.kind === 'grand') ? 'Grand Prize!' : P.name, kicker: res.out.length + ' draw' + (res.out.length > 1 ? 's' : '') + ' · ' + (res.cost.key ? res.cost.key + ' key' + (res.cost.key > 1 ? 's' : '') : res.cost.prisms + ' prisms'), body: `<div class="hh-wins">${tiles}</div>`, buttons: [['Confirm', 'gold', ''], ...again] });
  if (H.data(S).skip) { const c = document.querySelector('#resultCard'); if (c) c.classList.add('hh-fast'); }
}
function huntSkip() { const v = HuntHall.data(S); v.skip = !v.skip; save(); showHuntHall(); }
function huntHistory() {
  const v = HuntHall.data(S), r = eqRules();
  huntPop(`<div class="hh-list"><h3>History</h3>${v.log.length ? v.log.map(x => `<div class="hh-row"><span>${huntGear(x.slot, x.rank, x.tier)}</span><b>${esc(r.gearRanks[x.rank].name)} ${esc(r.slots.find(s => s.id === x.slot).name)}</b><small>${HuntHall.pools[x.p].name}${x.kind === 'grand' ? ' · Grand' : ''}</small></div>`).join('') : '<p>No equipment drawn yet. Small prizes are not listed.</p>'}</div>`);
}
function huntShop() {
  const H = HuntHall, v = H.data(S);
  huntPop(`<div class="hh-list"><h3>Hunt Mark Shop <small>${fmt(v.marks || 0)} marks · one per draw · restock Monday 00:00 UTC</small></h3><div class="hh-shop">${H.shop.map((w, i) => { const left = H.shopLeft(S, i); return `<div class="hh-ware">${bagIcon(w[0])}<b>${esc(WonderGear.bagItemById[w[0]]?.name || w[0])} ×${w[1]}</b><small>${left}/${w[3]} this week</small><button ${left > 0 && (v.marks || 0) >= w[2] ? '' : 'disabled'} onclick="huntBuy(${i})">${denPlain}${w[2]} marks</button></div>`; }).join('')}</div></div>`);
}
function huntBuy(i) { if (!HuntHall.buy(S, i)) return toast('Not enough Hunt Marks'); save(); huntShop(); showHuntHall(); huntShop(); }
function huntRules() {
  const H = HuntHall;
  huntPop(`<div class="hh-list"><h3>Hunt Hall</h3><p>• Gear Hunt takes Treasure Keys, Supreme Hunt takes Supreme Keys. A draw costs one key, or ${H.prism} prisms when keys run out; ×50 costs 45 keys or 900 prisms.</p><p>• Every draw adds ${H.luckStep} Luck. When Luck is full (${H.luckMax}) the next draw is the grand weapon, then Luck starts again.</p><p>• Gear Hunt: grand ${(H.pools.gear.odds.grand * 100).toFixed(1)}% (4-Star Dark Gold weapon, from T13 a 5-Star Relic), accessories ${H.pools.gear.odds.orb * 100}% (3-Star Red). Supreme Hunt: grand ${(H.pools.supreme.odds.grand * 100).toFixed(1)}% (5-Star Pink weapon, from T13 a Rainbow one: craft it into Divine Rainbow), armour ${H.pools.supreme.odds.orb * 100}% (4-Star Dark Gold). Equipment is of your open tier.</p><p>• Keys come from the Ranking Rush key packs (No.1 25, No.2-3 15, No.4-10 10, No.11-20 5) and the Hunt Mark Shop.</p></div>`);
}
// key pack card buttons (gear-ui bagOpen)
function huntPackTake(key) { const n = HuntHall.openPack(S, key, WonderGear.bagCount(S, 'keyPack')); if (!n) return; save(); $('#modal').close(); toast('+' + n + ' ' + WonderGear.bagItemById[key].name + (n > 1 ? 's' : '')); if (screen === 'huntHall') showHuntHall(); else if (screen === 'cityBag' && typeof cityBag === 'function') cityBag(); }
