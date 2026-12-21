'use strict';
// Twin Mirage (2026-12-15): a small daily team dungeon for two. User photos of the reference's Team Dungeon ->
// "Synchronized Illusion" (a couple, or a single player with someone of the opposite sex, beats a boss together; then both
// make a "tacit choice" of one of three items: the same pick doubles the rewards). Own names, art and numbers.
// Her partner is an AI adventurer of ANY sex (user 2026-12-15: two girlfriends or two friends may team up as well; no real players).
// 1 free run a UTC day, then one bought entry from each side: hers for prisms, the partner's (free when they share 3+ hearts) = 3 at most. Rewards: Mirage Shards (they raise Heart Sync, a small lasting stat track), Heart Crystals and Red Roses (Blossom
// Vow's pouch), intimacy with the partner. A matching pick (Hearts in Tune) doubles them. Placeholders throughout.
const Mirage = {
  free: 1, buyPrice: [20], mateEntry: { hearts: 3, prisms: 40 }, openLv: 200,
  give: { mirShard: 5, crystal: 8, rose: 5 },        // per run; x2 when the picks match
  hearts: 20, heartsTune: 20,                         // intimacy points (100 = one heart)
  tuneBase: .34, tunePerHeart: .06, tuneVow: .1,      // chance that the partner makes the same pick
  syncMax: 300, syncPer: { attack: 30, health: 600, defense: 15, attackPercent: .04, healthPercent: .04 },
  tokens: [['crystal', 'Heart'], ['rose', 'Flower'], ['ring', 'Ring']],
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
  // her partner: the folk list is passed in (AI adventurers with a sex); the Blossom Vow partner comes first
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
    if (typeof Vow !== 'undefined' && s.vow) Vow.take(s.vow, { rose: give.rose, crystal: give.crystal });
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
  const x = { id: 'mirShard', name: 'Mirage Shard', kind: 'Material', rarity: 'p', mat: true, art: true, mirage: true, text: 'Half of a crystal heart from the Twin Mirage. Raises Heart Sync, a lasting bonus to ATK, HP and DEF. Gameplay -> Team Dungeon -> Twin Mirage gives it every day.' };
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
function mirTile(id, n) { const pic = id === 'mirShard' ? `<img src="${artPath('forge-mirShard')}" alt="">` : mirIco(id === 'crystal' ? 'crystal' : 'rose'); const name = id === 'mirShard' ? 'Mirage Shard' : id === 'crystal' ? 'Heart Crystal' : 'Red Rose';
  return `<button class="tm-tile" onclick="${id === 'mirShard' ? "bagOpen('i:mirShard')" : "toast('" + name + ": Blossom Vow gift pouch')"}" aria-label="${name}">${denPlain}${pic}<b>${n}</b></button>`; }
function mirHeroPic() { try { return reinaWorldLookPath(); } catch { return artPath('title-archer'); } }
function mirMateFig(id) { const men = [1, 3, 5, 7], women = [2, 4, 6, 8], f = WonderGear.socialById[id], list = f?.sex === 'f' ? women : men; return artPath('arena-fig-' + list[Math.floor(Mirage.hash('fig' + id) * 4)]); }
function showMirage() {
  if (mirPlay) return mirFightView();
  const lv = level(), v = Mirage.read(S), m = Mirage.mate(S, mirFolk()), hearts = m ? mirHearts(m.id) : 0, ch = m ? Mirage.tune(S, m.id, hearts) : 0, left = Mirage.left(S), cost = Mirage.buyCost(S);
  const top = `<div class="tm-top"><button class="tm-back" data-back aria-label="Back" onclick="mirBack()">‹</button><b class="tm-ribbon">Twin Mirage</b><span class="tm-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span><button class="tm-help" onclick="mirRules()" aria-label="Rules">${denPlain}?</button></div>`;
  const tabs = `<div class="tm-tabs"><button class="${mirTab === 'run' ? 'on' : ''}" onclick="mirTab='run';showMirage()">${denPlain}Team Challenge${left ? '<i class="tm-dot"></i>' : ''}</button><button class="${mirTab === 'sync' ? 'on' : ''}" onclick="mirTab='sync';showMirage()">${denPlain}Heart Sync${Mirage.canUp(S) ? '<i class="tm-dot"></i>' : ''}</button></div>`;
  let body;
  if (mirTab === 'sync') {
    const sl = Mirage.level(S), now = Mirage.statsAt(sl), next = Mirage.statsAt(Math.min(Mirage.syncMax, sl + 1)), have = WonderGear.bagCount(S, 'mirShard'), need = Mirage.cost(sl);
    const lab = { attack: 'ATK', health: 'HP', defense: 'DEF', attackPercent: 'ATK Bonus', healthPercent: 'HP Bonus' }, pct = k => k.endsWith('Percent');
    const rows = Object.keys(Mirage.syncPer).map(k => `<div><span>${lab[k]}</span><b>${pct(k) ? (now[k] || 0).toFixed(2) + '%' : fmt(now[k] || 0)}</b>${sl < Mirage.syncMax ? `<em>▲ ${pct(k) ? (next[k] - (now[k] || 0)).toFixed(2) + '%' : fmt(next[k] - (now[k] || 0))}</em>` : ''}</div>`).join('');
    body = `<div class="tm-panel tm-sync"><div class="tm-heart"><img src="${artPath('forge-mirShard')}" alt=""><b>Heart Sync Lv.${sl}</b><small>${sl}/${Mirage.syncMax}</small></div>
      <div class="tm-stats">${rows}</div>
      ${sl < Mirage.syncMax ? `<div class="tm-cost"><img src="${artPath('forge-mirShard')}" alt=""><b class="${have >= need ? '' : 'short'}">${fmt(have)}/${fmt(need)}</b> Mirage Shards</div>
      <div class="tm-acts"><button class="tm-gold" ${have >= need ? '' : 'disabled'} onclick="mirUp(false)">${denPlain}Upgrade</button><button class="tm-lilac" ${have >= need ? '' : 'disabled'} onclick="mirUp(true)">${denPlain}Upgrade all</button></div>` : '<p class="tm-note">Heart Sync is at its peak.</p>'}
      <p class="tm-note">Every Team Challenge gives Mirage Shards, twice as many when your picks match.</p></div>`;
  } else {
    const mates = m ? `<button class="tm-mate" onclick="mirTeam()">${denPlain}${folkFace(m.id)}<span><b>${esc(m.name)} <small>AI</small></b><small>${'♥'.repeat(Math.floor(hearts))}${'♡'.repeat(5 - Math.floor(hearts))} · same pick ${Math.round(ch * 100)}%</small></span></button>` : '<p class="tm-note">No partner yet</p>';
    body = `<div class="tm-panel"><p class="tm-sug">You and your partner · Lv. ${lv}</p>
      <div class="tm-gives">${Object.entries(Mirage.give).map(([id, n]) => mirTile(id, n)).join('')}</div>
      <div class="tm-row">${mates}<div class="tm-att"><small>Attempts</small><b>${left}/${Mirage.total(S)}</b>${cost !== null || (m && Mirage.mateCost(S, hearts) !== null) ? `<button class="tm-plus" onclick="mirBuyPop()" aria-label="Buy an attempt">${denPlain}+</button>` : ''}</div></div>
      <div class="tm-acts"><button class="tm-lilac" onclick="mirTeam()">${denPlain}My Team</button><button class="tm-gold" ${left && m ? '' : 'disabled'} onclick="mirAsk()">${denPlain}Team Challenge</button></div>
      <p class="tm-note">After the fight you both pick a heart, a flower or a ring. The same pick doubles the rewards.</p></div>`;
  }
  $('#main').innerHTML = `<section class="tm-room" style="--tm-bg:url('${artPath('mirage-bg')}')">${top}<div class="tm-stage"></div>${tabs}${body}</section>`;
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
function mirUp(many) { if (Mirage.up(S, many)) { save(); showMirage(); } }
function mirTeam() {
  const list = Mirage.mates(S, mirFolk()), cur = Mirage.mate(S, mirFolk());
  popup(`<div class="tm-pop"><h3>My Team</h3><p class="tm-note">Choose your partner for the Twin Mirage.</p><div class="tm-list">${list.map(f => { const h = mirHearts(f.id); return `<button class="${cur && cur.id === f.id ? 'on' : ''}" onclick="mirPick('${f.id}')">${denPlain}${folkFace(f.id)}<span><b>${esc(f.name)} <small>AI</small>${S.vow?.partner === f.id ? ' · Blossom Vow' : ''}</b><small>${'♥'.repeat(Math.floor(h))}${'♡'.repeat(5 - Math.floor(h))} · same pick ${Math.round(Mirage.tune(S, f.id, h) * 100)}%</small></span></button>`; }).join('')}</div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'tm-mpop');
}
function mirPick(id) { if (Mirage.pick(S, id, mirFolk())) { save(); $('#modal').close(); showMirage(); } }
function mirAsk() {
  const m = Mirage.mate(S, mirFolk()); if (!m || Mirage.left(S) <= 0) return;
  popup(`<div class="tm-pop tm-ask"><h3>Twin Mirage · Lv. ${level()}</h3><p class="tm-note">You enter when both of you agree.</p><div class="tm-pair"><span>${portrait('reina')}<b>${esc(heroNm())}</b><i class="tm-ok">Accept</i></span><span id="tmMate">${folkFace(m.id)}<b>${esc(m.name)}</b><i class="tm-ok wait">…</i></span></div><div class="tm-bar"><u id="tmBar"></u></div><div class="tm-acts"><button class="tm-lilac" onclick="$('#modal').close()">${denPlain}Decline</button></div></div>`);
  $('#modal')?.classList?.add('bw-pop', 'tm-mpop');
  const bar = document.getElementById('tmBar'); if (bar) requestAnimationFrame(() => { bar.style.width = '100%'; });
  setTimeout(() => { const t = document.querySelector('#tmMate .tm-ok'); if (t) { t.classList.remove('wait'); t.textContent = 'Accept'; } }, 900);
  setTimeout(() => { if (!document.getElementById('tmMate')) return; $('#modal').close(); mirStart(m.id); }, 1700);
}
const MIR_BEAT = 420;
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
  $('#main').innerHTML = `<section class="tm-room tm-fight" style="--tm-bg:url('${artPath('mirage-bg')}')">
    <div class="tm-top"><b class="tm-ribbon">Twin Mirage</b><span class="tm-pill">Auto battle</span></div>
    <div class="tm-quest"><b>Twin Mirage</b><small>Defeat the ${esc(p.boss.name)} together. Then pick a heart, a flower or a ring: the same pick doubles the rewards.</small></div>
    <div class="tm-hpw"><b>${esc(p.boss.name)} · Lv. ${level() + 3}</b><i><u id="tmFoe"></u></i></div>
    <div class="tm-arena"><img class="tm-me" src="${mirHeroPic()}" alt=""><img class="tm-he" src="${mirMateFig(p.mate)}" alt=""><span class="tm-tag a">${esc(heroNm())}</span><span class="tm-tag b">${esc(m?.name || '')} <small>AI</small></span>
      <img class="tm-foe" id="tmFoeImg" src="${artPath(p.boss.art)}" alt="" draggable="false"><div class="tm-pops" id="tmPops"></div></div></section>`;
  mirStop(); mirTimer = setInterval(mirTick, 60);
}
function mirTick() {
  const p = mirPlay; if (!p || p.done || screen !== 'mirage') { mirStop(); return; }
  const due = Math.floor((Date.now() - p.at) / MIR_BEAT), pops = document.getElementById('tmPops');
  while (p.shown < Math.min(due, p.ev.length)) {
    const e = p.ev[p.shown++]; if (e.me) p.foe = e.foe;
    if (pops) { const n = document.createElement('i'); n.className = 'tm-num' + (e.me ? (e.who === 'mate' ? ' mate' : '') : ' hurt') + (e.crit ? ' crit' : ''); n.textContent = (e.crit ? 'Crit ' : '') + '-' + fmt(e.dmg); n.style.left = (e.me ? 58 + Math.random() * 28 : 10 + Math.random() * 30) + '%'; n.style.top = (14 + Math.random() * 36) + '%'; pops.appendChild(n); setTimeout(() => n.remove(), 1000); }
    const el = e.me ? document.getElementById('tmFoeImg') : document.querySelector('.tm-me'); if (el?.classList) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  }
  const f = document.getElementById('tmFoe'); if (f) f.style.width = p.foe + '%';
  if (p.shown >= p.ev.length) { mirStop(); p.done = true; setTimeout(mirChoice, 700); }
}
let mirChoiceT = 0;
function mirChoice() {
  const p = mirPlay; if (!p) return;
  popup(`<div class="tm-pop tm-tacit"><h3>Heart Sync choice</h3><p class="tm-note">Pick the same token as your partner and you both get double rewards!</p><div class="tm-opts">${Mirage.tokens.map(([k, n], i) => `<button onclick="mirChoose(${i})" aria-label="${n}">${denPlain}${mirIco(k)}<small>${n}</small></button>`).join('')}</div><div class="tm-bar"><u id="tmBar"></u></div><p class="tm-note" id="tmLeft">A random token in 9 s</p></div>`);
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
  const tiles = [bagGain({ kind: 'item', id: 'mirShard', n: o.give.mirShard })].join('') + `<span class="tm-wt">${mirIco('crystal')}<b>${o.give.crystal}</b></span><span class="tm-wt">${mirIco('rose')}<b>${o.give.rose}</b></span>`;
  resultShow({ win: true, title: 'Victory!', kicker: o.tuned ? 'Hearts in Tune · double rewards' : esc(p.boss.name) + ' defeated', stars: 3,
    body: `<div class="bag-gains tm-gains">${tiles}</div><p class="ah-wr small">Heart Crystals and Red Roses went to your Blossom Vow pouch. Intimacy +${Mirage.hearts + (o.tuned ? Mirage.heartsTune : 0)}.</p>`,
    buttons: [['Heart Sync', 'violet', "mirTab='sync';showMirage()"], ['Collect', 'gold', '']] });
}
// Gameplay -> Team Dungeon: the two team dungeons as cards (the tab used to show one EXP Forest button)
function teamDungeonList() {
  const lockM = typeof Unlocks !== 'undefined' && !Unlocks.open(S, 'mirage'), ul = typeof Unlocks !== 'undefined' ? Unlocks.list.find(u => u.id === 'mirage') : null;
  const exp = typeof WonderProgress !== 'undefined' && WonderProgress.entries ? WonderProgress.entries(S) : null;
  const card = (art, name, line, js, dot, lock) => `<button class="td2-card${lock ? ' locked' : ''}" style="--td2:url('${artPath(art)}')" onclick="${js}">${denPlain}<span><b>${name}</b><small>${line}</small></span>${lock ? `<em class="td2-lock">🔒 Lv. ${lock}</em>` : dot ? '<i class="tm-dot"></i>' : ''}</button>`;
  return `<div class="td2-list">${card('challenge-training', 'EXP Forest', exp ? `Solo adventure · ${exp.left} / ${exp.free + exp.bought} entries today` : 'Solo adventure for EXP', "go('expLobby')", exp && exp.left > 0, 0)}
    ${card('mirage-bg', 'Twin Mirage', `A team of two · ${Mirage.left(S)} run${Mirage.left(S) === 1 ? '' : 's'} left today`, "mirageOpen('run','cityGameplay')", !lockM && Mirage.due(S), lockM && ul ? ul.lv : 0)}</div>`;
}
