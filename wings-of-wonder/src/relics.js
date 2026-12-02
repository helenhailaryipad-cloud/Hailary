'use strict';
// Relics (2026-12-02): twelve original magic artefacts (the reference's Relic tab of Fashion / Supreme Set, own names
// and art). A relic is unlocked with Relic Dust (bag item `relicDust`), then raised ★0 -> ★5 with dust and gold; a copy
// from a Relic Chest (`relicChest`) unlocks it or lights a star for free (a copy of a ★5 relic turns into dust). Every
// owned relic adds its two stats for good; owning 4 / 8 / 12 adds the collection bonuses (`sets`). Stats go through
// `Relics.bonus` in `stats()` (gear-data.js). Relic Dust: 2 per dungeon guardian (`bossBag`), Shadow Hunt caches, the
// Honor Shop and the Contest Shop; Relic Chest 3% per guardian (`bossRare`). Optional save `S.relics {own:{id:star}}`
// (`Relics.valid`). Rules first (pure), UI below RELICS_UI. All numbers are placeholders.
const Relics = {
  maxStar: 5,
  dust: 'relicDust', chest: 'relicChest',
  rar: { sr: { name: 'SR', unlock: 30, mul: 1 }, ssr: { name: 'SSR', unlock: 60, mul: 1.6 }, ur: { name: 'UR', unlock: 120, mul: 2.4 } },
  // stats at ★0; each star adds `starPct` % of them
  list: [
    { id: 'conch', name: 'Tidecaller Conch', rar: 'sr', stats: { health: 500, elementalDefense: 20 }, text: 'Sings with the voice of the tide that carried the first sky islands.' },
    { id: 'compass', name: 'Starwoven Compass', rar: 'sr', stats: { accuracy: 1.5, speed: 8 }, text: 'Its star needle points to whatever its keeper is truly looking for.' },
    { id: 'lantern', name: 'Lantern of Lost Wishes', rar: 'sr', stats: { attack: 40, expBonus: 2 }, text: 'Every forgotten wish in the valley drifts into its light.' },
    { id: 'chalice', name: 'Dewdrop Chalice', rar: 'sr', stats: { health: 450, defense: 25 }, text: 'Fills itself with morning dew that never dries.' },
    { id: 'hourglass', name: 'Moonlit Hourglass', rar: 'ssr', stats: { health: 900, dodge: 1.5 }, text: 'Its moon sand falls upwards on the night of a full moon.' },
    { id: 'mirror', name: 'Frostglass Mirror', rar: 'ssr', stats: { defense: 60, damageReduction: 1.5 }, text: 'A blow aimed at its keeper meets only a cold reflection.' },
    { id: 'horn', name: 'Stormcaller Horn', rar: 'ssr', stats: { attack: 80, penetration: 4 }, text: 'One long note and the clouds answer with thunder.' },
    { id: 'starbook', name: 'Whispering Starbook', rar: 'ssr', stats: { elementalAttack: 40, crit: 1.5 }, text: 'Its pages are blank by day and full of spells by starlight.' },
    { id: 'embercrown', name: 'Ember Crown Shard', rar: 'ur', stats: { attack: 150, critDamage: 8 }, text: 'A piece of the crown of the last Ember King, still burning.' },
    { id: 'seed', name: 'Verdant Seed of Ages', rar: 'ur', stats: { health: 1800, healthPercent: 2 }, text: 'Planted, it would grow the Great Grove anew in a single night.' },
    { id: 'feather', name: 'Phoenix Dawn Feather', rar: 'ur', stats: { attack: 120, damageBonus: 2 }, text: 'Shed by a phoenix at sunrise; it is warm to the touch forever.' },
    { id: 'aegis', name: 'Sunscale Aegis', rar: 'ur', stats: { defense: 120, block: 2 }, text: 'Forged from the scales of a sun dragon; no shadow can pass it.' }
  ],
  starPct: 25,
  starDust: [10, 20, 35, 55, 80],          // SR dust for star st -> st+1 (x rarity mul)
  starGold: [5000, 12000, 25000, 45000, 80000],
  // collection bonuses by relics owned
  sets: [
    { n: 4, name: 'Seeker', stats: { attack: 120, health: 1500 } },
    { n: 8, name: 'Curator', stats: { attackPercent: 3, healthPercent: 3 } },
    { n: 12, name: 'Keeper of Wonders', stats: { damageBonus: 3, damageReduction: 3 } }
  ],
  copyDust: 20,                            // a copy of a relic already at ★5 becomes this much dust
  chestDust: 15,                           // dust in every Relic Chest
  chestCopy: .2,                           // chance of a random relic copy in a Relic Chest
  chestOdds: { sr: .6, ssr: .3, ur: .1 },  // rarity of that copy
  pct: new Set(['accuracy', 'dodge', 'crit', 'critDamage', 'damageBonus', 'damageReduction', 'healthPercent', 'attackPercent', 'defensePercent', 'block', 'expBonus']),
  get(id) { return this.list.find(r => r.id === id) || null; },
  own(s) { const o = s?.relics?.own; return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; },
  // -1 = not owned, else the star level
  star(s, id) { const n = this.own(s)[id]; return Number.isInteger(n) && n >= 0 && this.get(id) ? Math.min(n, this.maxStar) : -1; },
  has(s, id) { return this.star(s, id) >= 0; },
  count(s) { return this.list.filter(r => this.has(s, r.id)).length; },
  round(k, v) { return this.pct.has(k) ? Math.round(v * 10) / 10 : Math.round(v); },
  stats(id, star = 0) {
    const r = this.get(id), out = {};
    if (!r || star < 0) return out;
    for (const [k, v] of Object.entries(r.stats)) out[k] = this.round(k, v * (1 + star * this.starPct / 100));
    return out;
  },
  // cost of the next step: unlock (star -1) or star st -> st+1; null at ★5
  cost(id, star) {
    const r = this.get(id); if (!r || star >= this.maxStar) return null;
    const m = this.rar[r.rar];
    if (star < 0) return { dust: m.unlock, gold: 0 };
    return { dust: Math.ceil(this.starDust[star] * m.mul), gold: Math.round(this.starGold[star] * m.mul) };
  },
  have(s) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, this.dust) : 0; },
  // '' when the next step can be taken now, otherwise why not
  why(s, id) {
    if (!this.get(id)) return 'Unknown relic.';
    const st = this.star(s, id);
    if (st >= this.maxStar) return 'All five stars lit.';
    const c = this.cost(id, st);
    if (this.have(s) < c.dust) return 'Not enough Relic Dust (' + this.have(s) + ' / ' + c.dust + ').';
    if ((s.gold || 0) < c.gold) return 'Not enough gold.';
    return '';
  },
  data(s) {
    const v = s.relics && typeof s.relics === 'object' && !Array.isArray(s.relics) ? s.relics : {};
    v.own = v.own && typeof v.own === 'object' && !Array.isArray(v.own) ? v.own : {};
    s.relics = v; return v;
  },
  // unlock or star-up; returns {kind:'unlock'|'star', star} or null
  act(s, id) {
    if (this.why(s, id)) return null;
    const st = this.star(s, id), c = this.cost(id, st);
    globalThis.WonderGear.bagTake(s, this.dust, c.dust); s.gold -= c.gold;
    this.data(s).own[id] = st + 1;
    return { kind: st < 0 ? 'unlock' : 'star', star: st + 1 };
  },
  // a free copy: unlocks, lights a star, or (at ★5) turns into dust
  copy(s, id) {
    if (!this.get(id)) return null;
    const st = this.star(s, id);
    if (st >= this.maxStar) { globalThis.WonderGear?.bagAdd?.(s, this.dust, this.copyDust); return { id, star: st, dust: this.copyDust }; }
    this.data(s).own[id] = st + 1;
    return { id, star: st + 1, fresh: st < 0 };
  },
  // the relic part of a Relic Chest (the dust is the item's own `give`): a copy with `chestCopy` odds
  chestRoll(s, rng = Math.random) {
    if (rng() >= this.chestCopy) return null;
    let x = rng(), rar = 'ur';
    for (const [k, p] of Object.entries(this.chestOdds)) { if (x < p) { rar = k; break; } x -= p; }
    const pool = this.list.filter(r => r.rar === rar);
    return this.copy(s, pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))].id);
  },
  setsOn(s) { const n = this.count(s); return this.sets.filter(x => n >= x.n); },
  bonus(s) {
    const b = {}, add = o => { for (const [k, v] of Object.entries(o)) b[k] = this.round(k, (b[k] || 0) + v); };
    for (const r of this.list) { const st = this.star(s, r.id); if (st >= 0) add(this.stats(r.id, st)); }
    for (const x of this.setsOn(s)) add(x.stats);
    return b;
  },
  can(s, id) { return !this.why(s, id); },
  first(s) { return (this.list.find(r => this.has(s, r.id) && this.can(s, r.id)) || this.list.find(r => this.can(s, r.id)) || {}).id || ''; },
  due(s) { try { return !!this.first(s); } catch { return false; } },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (v.own === undefined) return true;
    if (!v.own || typeof v.own !== 'object' || Array.isArray(v.own)) return false;
    return Object.entries(v.own).every(([id, n]) => !!this.get(id) && Number.isInteger(n) && n >= 0 && n <= this.maxStar);
  }
};
if (typeof globalThis !== 'undefined') globalThis.Relics = Relics;

// ---------------------------------------------------------------------------------------------------- RELICS_UI
// Screen `relics` (light, full screen): top bar (Back, title, owned n/12, dust and gold), the chosen relic (big art,
// rarity, stars, stats now -> next, cost, Unlock / Star-up, reason when blocked), then the grid of twelve cards, the
// collection bonus rows and the total. Opened from the Fashion bottom bar, the home Power Up menu and the bag item cards.
let relicSel = '', relicFrom = 'home';
function relicsOpen(from) {
  relicFrom = from || 'home';
  if (!Relics.get(relicSel)) relicSel = Relics.first(S) || Relics.list[0].id;
  go('relics');
}
function relicBack() { go(relicFrom === 'fashion' ? 'fashion' : relicFrom === 'bag' ? 'cityBag' : 'home'); }
function relicPick(id) { relicSel = id; showRelics(); }
const relicStars = (n, cls = '') => `<span class="rc-stars ${cls}">${[0, 1, 2, 3, 4].map(k => `<i class="${k < n ? 'on' : ''}">★</i>`).join('')}</span>`;
const RC_LOCK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="2.5" y="7" width="11" height="8" rx="2" fill="currentColor"/></svg>';
function relicVal(k, v) { return Relics.pct.has(k) ? (+v).toFixed(1).replace(/\.0$/, '') + '%' : fmt(v); }
function relicLabel(k) { return (WonderGear.labels && WonderGear.labels[k]) || k; }
function relicStatChips(o) { const e = Object.entries(o); return e.length ? e.map(([k, v]) => `<span class="rc-chip"><small>${relicLabel(k)}</small><b>+${relicVal(k, v)}</b></span>`).join('') : '<span class="rc-none">Unlock relics to gain stats</span>'; }
function showRelics() {
  if (!Relics.get(relicSel)) relicSel = Relics.first(S) || Relics.list[0].id;
  const r = Relics.get(relicSel), st = Relics.star(S, r.id), own = st >= 0, n = Relics.count(S);
  const now = Relics.stats(r.id, Math.max(0, st)), next = st < Relics.maxStar ? Relics.stats(r.id, st + 1) : null;
  const rows = Object.keys(r.stats).map(k => `<li><span>${relicLabel(k)}</span><b class="${own ? '' : 'off'}">+${relicVal(k, now[k])}</b>${own ? (next ? `<em>→ +${relicVal(k, next[k])}</em>` : '<em class="max">Max</em>') : '<em>on unlock</em>'}</li>`).join('');
  const c = Relics.cost(r.id, st), why = Relics.why(S, r.id), dust = Relics.have(S);
  const short = v => v >= 1e6 ? +(v / 1e6).toFixed(1) + 'M' : v >= 10000 ? Math.round(v / 1000) + 'k' : fmt(v);
  const tile = (icon, have, need, name) => `<span class="rc-tile${have < need ? ' low' : ''}" title="${esc(name)}">${icon}<small><b>${short(have)}</b>/${short(need)}</small></span>`;
  const act = c ? `<div class="rc-act"><div class="rc-cost">${tile(bagIcon(Relics.dust), dust, c.dust, 'Relic Dust')}${c.gold ? tile(uiIcon('gold'), S.gold || 0, c.gold, 'Gold') : ''}</div>
      <button class="rc-gold" ${why ? 'disabled' : ''} onclick="relicGo('${r.id}')">${denPlain}${own ? 'Star-up ★' + (st + 1) : 'Unlock'}</button></div>
      ${why ? `<p class="rc-why">${why}</p>` : `<p class="rc-why ok">${own ? 'Lights star ' + (st + 1) + ': +' + Relics.starPct * (st + 1) + '% of its stats' : 'Unlocks it for good: its stats count from now on'}</p>`}`
    : '<p class="rc-why ok">All five stars lit · a copy now turns into ' + Relics.copyDust + ' Relic Dust</p>';
  const cards = Relics.list.map(x => {
    const s2 = Relics.star(S, x.id);
    return `<button class="rc-card r-${x.rar}${s2 < 0 ? ' locked' : ''}${x.id === r.id ? ' on' : ''}" onclick="relicPick('${x.id}')" aria-label="${esc(x.name)}">${denPlain}
      <img src="${artPath('relic-' + x.id)}" alt=""><em class="rc-rar">${Relics.rar[x.rar].name}</em>${s2 < 0 ? `<i class="rc-lock">${RC_LOCK}</i>` : ''}${relicStars(Math.max(0, s2), 'mini')}
      <small>${esc(x.name)}</small>${Relics.can(S, x.id) ? '<i class="rc-dot"></i>' : ''}</button>`;
  }).join('');
  const sets = Relics.sets.map(x => `<div class="rc-set${n >= x.n ? ' on' : ''}"><b>${x.n}<small>relics</small></b><span><em>${esc(x.name)}</em>${relicStatChips(x.stats)}</span><i>${n >= x.n ? 'Active' : n + '/' + x.n}</i></div>`).join('');
  $('#main').innerHTML = `<section class="rc-room">
    <div class="rc-top"><button class="rc-back" data-back aria-label="Back" onclick="relicBack()">‹</button><h2>Relics</h2><span class="rc-count">${n}/${Relics.list.length}</span>
      <div class="rc-wallet"><span class="rc-wchip">${bagIcon(Relics.dust)}${fmt(dust)}</span><span class="rc-wchip">${uiIcon('gold')}${short(S.gold || 0)}</span></div></div>
    <div class="rc-panel r-${r.rar}">
      <div class="rc-big"><img src="${artPath('relic-' + r.id)}" alt="">${own ? '' : `<i class="rc-lock big">${RC_LOCK}Locked</i>`}</div>
      <div class="rc-info"><div class="rc-name"><b>${esc(r.name)}</b><em class="rc-rar">${Relics.rar[r.rar].name}</em></div>${relicStars(Math.max(0, st))}
        <p class="rc-text">${esc(r.text)}</p><ul class="rc-stats">${rows}</ul>${act}</div>
    </div>
    <div class="rc-scroll"><div class="rc-grid">${cards}</div>
      <h3>Collection bonus <small>${n} of ${Relics.list.length} owned</small></h3><div class="rc-sets">${sets}</div>
      <h3>All relics together</h3><div class="rc-total">${relicStatChips(Relics.bonus(S))}</div>
      <p class="rc-note">Relic Dust: 2 from every dungeon guardian, Shadow Hunt caches, the Honor Shop and the Contest Shop. Relic Chests (a rare guardian drop) hold dust and sometimes a relic copy.</p></div>
  </section>`;
}
function relicGo(id) {
  const r = Relics.get(id), res = Relics.act(S, id);
  if (!res) { toast(Relics.why(S, id) || 'Not now'); return; }
  relicSel = id; save(); if (screen === 'relics') showRelics();
  const chips = relicStatChips(Relics.stats(id, res.star)), setNow = res.kind === 'unlock' ? Relics.sets.find(x => x.n === Relics.count(S)) : null;
  resultShow({ title: res.kind === 'unlock' ? 'Relic Unlocked!' : 'Star Lit!', kicker: esc(r.name) + (res.kind === 'star' ? ' · ★' + res.star : ''), win: true,
    body: `<div class="rc-won r-${r.rar}"><img src="${artPath('relic-' + id)}" alt=""></div>${relicStars(res.star, 'won')}<div class="rc-total won">${chips}</div>${setNow ? `<p class="pr-note">Collection bonus <b>${esc(setNow.name)}</b> is active!</p>` : ''}`,
    buttons: [['Confirm', 'gold', '']] });
}
