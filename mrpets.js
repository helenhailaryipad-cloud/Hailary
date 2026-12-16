'use strict';
// Mythic top-up pets (2026-12-16, user photos of the reference's two pets sold for euros: three packs each, a 5-star Adult form,
// a 6-star Ultimate form, an active skill with two tags (PVP + AOE / Boss DMG), "Total Attributes of Wind Pets" by star level and
// a pair aura "any two of these pets: all pets' damage +10%"; "players from other servers buy them to the max at once").
// Own names, art and numbers. Real-money payment is NOT connected: the price opens an info card; ?debug=1 Test purchase.
// Never from summons, Star Rites or shards. Optional save `S.mrpet {b:{id:[1,2,3]}, aw:{id:n}}`. Placeholders throughout.
const MrPets = {
  list: [
    { id: 'd64', key: 'oracle', name: 'Lunaveil Oracle', adult: 'Moonveil Fox', ult: 'Lunaveil Oracle', color: '#8fb8ff',
      tags: ['PVP', 'Boss DMG'], skill: 'Moonfall Rite', shield: .5, bossMul: 1.5,
      text: 'Every 20 s: deals {pct} of its bolt to the foe, wraps the hero in a moonlight shield worth 50% of max HP for 10 s and makes her immune to stuns. Against bosses the rite hits ×1.5.' },
    { id: 'd65', key: 'nightshade', name: 'Twin Nightshade', adult: 'Twin Shadekits', ult: 'Twin Nightshade', color: '#b47cff',
      tags: ['PVP', 'AOE DMG'], skill: 'Twinfang Eclipse', stun: 3, aoe: 20,
      text: 'Every 20 s: deals {pct} of its bolt to up to 20 foes and binds them in shadow for 3 s (they cannot attack or move). While Moonfall Rite\'s shield is up, Twin Nightshade\'s bolts gain 65% of the shield as bonus damage.' }
  ],
  // pack n: EUR price (struck price), what it gives; packs are bought in order, each once
  packs: [
    { n: 1, eur: 10.99, old: 31.99, prisms: 680, star: 5, text: 'The pet at 5★ (Adult form) + 680 prisms' },
    { n: 2, eur: 21.99, old: 65.99, prisms: 1360, star: 6, text: '6★: the Ultimate form + 1,360 prisms' },
    { n: 3, eur: 32.99, old: 98.99, prisms: 2040, aw: 12, text: 'Awakening Lv. 12 + 2,040 prisms' }
  ],
  cd: 20, first: 6, pair: 10, awMax: 30,
  byId(id) { return this.list.find(p => p.id === id); },
  is(id) { return !!this.byId(id); },
  raw(s) { return s.mrpet || (s.mrpet = { b: {}, aw: {} }); },
  bought(s, id) { return s.mrpet?.b?.[id] || []; },
  owns(s, id) { return (s.owned || []).includes(id) && this.bought(s, id).includes(1); },
  stars(s, id) { return this.owns(s, id) ? Math.min(6, s.petStars?.[id] || 0) : 0; },
  awaken(s, id) { return this.owns(s, id) ? s.mrpet?.aw?.[id] || 0 : 0; },
  ultimate(s, id) { return this.stars(s, id) >= 6; },
  // skill damage in % of a bolt: 5★ 350, 6★ 450, Awakening 12+ 500
  skillPct(s, id) { const st = this.stars(s, id), aw = this.awaken(s, id); return !st ? 0 : aw >= 12 ? 500 : st >= 6 ? 450 : 350; },
  // every pet's ATK and bolts +%: 5★ 3, 6★ 5, Awakening 12 5.5, +0.5 every 2 levels to 10 at 30
  allPct(s, id) { const st = this.stars(s, id), aw = this.awaken(s, id); if (!st) return 0; return aw >= 12 ? 5 + (aw - 10) / 4 : st >= 6 ? 5 : 3; },
  allPctSum(s) { return this.list.reduce((a, p) => a + this.allPct(s, p.id), 0); },
  ladder: [[5, 'Adult form · skill 350%', 3], [6, 'Ultimate form · skill 450%', 5], ['A12', 'Awakening 12 · skill 500%', 5.5], ['A20', 'Awakening 20', 7.5], ['A30', 'Awakening MAX', 10]],
  // both fighting (lead pet or Primary Pet slots): all pets' bolts +pair %
  pairOn(s) { const team = typeof WonderGear !== 'undefined' && WonderGear.petTeam ? WonderGear.petTeam(s).slice(0, 3) : []; return this.list.every(p => this.owns(s, p.id) && team.includes(p.id)); },
  atkMul(s) { return 1 + this.allPctSum(s) / 100; },
  boltMul(s) { return this.atkMul(s) * (this.pairOn(s) ? 1 + this.pair / 100 : 1); },
  next(s, id) { const b = this.bought(s, id); return this.packs.find(p => !b.includes(p.n)) || null; },
  why(s, id, n) { const b = this.bought(s, id); if (b.includes(n)) return 'Bought'; if (n > 1 && !b.includes(n - 1)) return 'Buy pack ' + (n - 1) + ' first'; return ''; },
  grant(s, id, n) {
    const p = this.byId(id), k = this.packs.find(x => x.n === n); if (!p || !k || this.why(s, id, n)) return false;
    const v = this.raw(s); v.b[id] = [...this.bought(s, id), n].sort();
    if (k.star) { if (!(s.owned || []).includes(id)) s.owned = [...(s.owned || []), id]; (s.petStars ??= {})[id] = Math.max(s.petStars?.[id] || 0, k.star); }
    if (k.aw) v.aw[id] = Math.max(v.aw[id] || 0, k.aw);
    s.scales = (s.scales || 0) + (k.prisms || 0);
    return k;
  },
  art(s, id) { const n = id.slice(1); return 'familiar-' + n + (s && this.ultimate(s, id) ? 'u' : ''); },
  formName(s, id) { const p = this.byId(id); return this.ultimate(s, id) ? p.ult : p.adult; },
  valid(v) {
    if (v === undefined) return true; const obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
    if (!obj(v) || !obj(v.b) || !obj(v.aw)) return false;
    if (!Object.entries(v.b).every(([k, a]) => this.is(k) && Array.isArray(a) && a.length <= 3 && new Set(a).size === a.length && a.every(n => [1, 2, 3].includes(n)))) return false;
    return Object.entries(v.aw).every(([k, n]) => this.is(k) && Number.isInteger(n) && n >= 0 && n <= this.awMax);
  }
};
globalThis.MrPets = MrPets;

// MRPETS_UI ---------------------------------------------------------------------------------------------------------
let mrTab = 'd64', mrForm = '', mrFrom = 'home';
function mrDebug() { try { return new URLSearchParams(location.search).get('debug') === '1'; } catch { return false; } }
function mrPetsOpen(id, from) { if (id && MrPets.is(id)) mrTab = id; mrForm = ''; mrFrom = from || (typeof screen !== 'undefined' && screen !== 'mrPets' ? screen : mrFrom); go('mrPets'); }
function mrBack() { go(mrFrom && mrFrom !== 'mrPets' ? mrFrom : 'home'); }
function mrFmtEur(n) { return '€' + n.toFixed(2); }
function showMrPets() {
  const M = MrPets, p = M.byId(mrTab), own = M.owns(S, p.id), ult = mrForm ? mrForm === 'u' : M.ultimate(S, p.id), pic = artPath('familiar-' + p.id.slice(1) + (ult ? 'u' : ''));
  const st = M.stars(S, p.id), aw = M.awaken(S, p.id), pct = M.skillPct(S, p.id) || 350, other = M.list.find(x => x.id !== p.id);
  const tabs = M.list.map(x => `<button class="mr-tab${x.id === mrTab ? ' on' : ''}" onclick="mrTab='${x.id}';mrForm='';showMrPets()">${denPlain}<img src="${artPath('familiar-' + x.id.slice(1) + (M.ultimate(S, x.id) ? 'u' : ''))}" alt=""><b>${esc(x.name)}</b>${M.owns(S, x.id) ? '<small>' + M.stars(S, x.id) + '★</small>' : ''}</button>`).join('');
  const lad = M.ladder.map(([k, t, a]) => { const done = typeof k === 'number' ? st >= k : aw >= +k.slice(1); return `<li class="${done ? 'done' : ''}"><b>${typeof k === 'number' ? k + '★' : k.replace('A', 'Awaken ')}</b><span>${t}</span><em>All pets +${a}%</em></li>`; }).join('');
  const packs = M.packs.map(k => { const w = M.why(S, p.id, k.n); return `<div class="mr-pack${w === 'Bought' ? ' got' : ''}"><b>Pack ${k.n}</b><span>${k.text}</span><s>${mrFmtEur(k.old)}</s><button ${w ? 'disabled' : ''} onclick="mrAsk('${p.id}',${k.n})">${denPlain}${w === 'Bought' ? 'Bought ✓' : w ? w : mrFmtEur(k.eur)}</button></div>`; }).join('');
  $('#main').innerHTML = `<section class="mr-room" style="--mr:${p.color}">
   <div class="mr-top"><button class="mr-back" data-back onclick="mrBack()" aria-label="Back">‹</button><h2>Mythic Pets</h2><span class="mr-wallet">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>
   <div class="mr-tabs">${tabs}</div>
   <div class="mr-stage"><img class="mr-pic" src="${pic}" alt=""><i class="mr-mr">MR</i>
    <div class="mr-forms"><button class="${!ult ? 'on' : ''}" onclick="mrForm='a';showMrPets()">${denPlain}Adult form<small>5★</small></button><button class="${ult ? 'on' : ''}" onclick="mrForm='u';showMrPets()">${denPlain}Ultimate form<small>6★</small></button></div></div>
   <div class="mr-name"><h3>${esc(ult ? p.ult : p.adult)}</h3>${p.tags.map((t, i) => `<i class="mr-tag t${i}">${t}</i>`).join('')}${own ? `<em>${st}★${aw ? ' · Awaken ' + aw : ''}</em>` : '<em class="no">Not owned</em>'}</div>
   <div class="mr-card"><h4>${esc(p.skill)} <small>Active · cooldown ${M.cd} s</small></h4><p>${esc(p.text.replace('{pct}', pct + '%'))}</p></div>
   <div class="mr-card"><h4>Moon & Shadow Pact <small>Passive</small></h4><p>When ${esc(p.name)} and ${esc(other.name)} fight together (lead pet or Primary Pet slots): all pets' damage +${M.pair}%.${M.pairOn(S) ? ' <b class="on">Active</b>' : ''}</p></div>
   <div class="mr-card"><h4>Star levels <small>every pet's ATK and damage</small></h4><ol class="mr-lad">${lad}</ol></div>
   <div class="mr-packs">${packs}</div>
   <p class="mr-note">Sold only here, never in summons or Star Rites. Packs are bought in order.</p>
  </section>`;
}
function mrAsk(id, n) {
  const M = MrPets, p = M.byId(id), k = M.packs.find(x => x.n === n);
  popup(`<div class="mr-ask"><h2>${esc(p.name)} · Pack ${n}</h2><img src="${artPath('familiar-' + id.slice(1) + (n >= 2 ? 'u' : ''))}" alt=""><p>${esc(k.text)}</p><p class="mr-price"><s>${mrFmtEur(k.old)}</s> <b>${mrFmtEur(k.eur)}</b></p><p class="mr-off">Payment is not connected yet.</p>${mrDebug() ? `<button class="mr-buy" onclick="mrPay('${id}',${n})">${denPlain}Test purchase</button>` : ''}</div>`);
  $('#modal').classList.add('bw-pop', 'mr-pop');
}
function mrPay(id, n) {
  const k = MrPets.grant(S, id, n); if (!k) return;
  if (typeof cuPaid === 'function') cuPaid(k.eur);
  save(); if (typeof wallet === 'function') wallet(); document.querySelector('#modal')?.close?.(); showMrPets();
  if (typeof resultShow === 'function') resultShow({ title: n === 1 ? 'New Mythic Pet!' : n === 2 ? 'Ultimate form!' : 'Awakened!', kicker: MrPets.byId(id).name, win: true, body: `<img class="mr-res" src="${artPath(MrPets.art(S, id))}" alt="">`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
