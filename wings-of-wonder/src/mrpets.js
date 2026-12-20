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
  // Limited packs (user 2026-12-16: "opening the 5-star pet 31.99, 50 shards for the 6th star 20.99, 25 shards 10.99; limited, they
  // were on sale for a while and then gone; let them pop up again after some time"). The unlock is once ever; the shard packs once
  // per sale window. A window is open `winDays` days every `winEvery` days from `anchor` (UTC). Shards also drip from the Daily
  // Must-Do 300 chest (`mustShard`, one to a pet she owns). 6-star = `starShards`; Awakening 1-10 = `awShards` each.
  packs: [
    { n: 1, eur: 31.99, star: 5, text: 'Open the pet at 5★ (Adult form)' },
    { n: 2, eur: 20.99, shards: 50, text: '50 Mythic Shards: enough for 6★ (Ultimate form)' },
    { n: 3, eur: 10.99, shards: 25, text: '25 Mythic Shards: one Awakening level' }
  ],
  anchor: Date.UTC(2026, 11, 15), winEvery: 14, winDays: 3, starShards: 50, awShards: 25, awMax: 10, mustShard: 1,
  cd: 20, first: 6, pair: 10,
  byId(id) { return this.list.find(p => p.id === id); },
  is(id) { return !!this.byId(id); },
  raw(s) { const v = s.mrpet || (s.mrpet = { b: {}, aw: {} }); v.sh ??= {}; return v; },
  win(now = Date.now()) { const d = Math.floor((now - this.anchor) / 864e5), k = Math.floor(d / this.winEvery); return { k, open: d >= 0 && d - k * this.winEvery < this.winDays, ends: this.anchor + (k * this.winEvery + this.winDays) * 864e5, next: this.anchor + ((d - k * this.winEvery < this.winDays ? k + 1 : k + 1) * this.winEvery) * 864e5 }; },
  bought(s, id) { return s.mrpet?.b?.[id] || []; },
  wbought(s, id, now = Date.now()) { const w = s.mrpet?.w?.[id]; return w && w.k === this.win(now).k ? w.n : []; },
  owns(s, id) { return (s.owned || []).includes(id) && this.bought(s, id).includes(1); },
  shards(s, id) { return s.mrpet?.sh?.[id] || 0; },
  stars(s, id) { return this.owns(s, id) ? Math.min(6, s.petStars?.[id] || 0) : 0; },
  awaken(s, id) { return this.owns(s, id) ? Math.min(this.awMax, s.mrpet?.aw?.[id] || 0) : 0; },
  ultimate(s, id) { return this.stars(s, id) >= 6; },
  // skill damage in % of a bolt: 5★ 350, 6★ 450, Awakening 5+ 500
  skillPct(s, id) { const st = this.stars(s, id), aw = this.awaken(s, id); return !st ? 0 : st >= 6 && aw >= 5 ? 500 : st >= 6 ? 450 : 350; },
  // every pet's ATK and bolts +%: 5★ 3, 6★ 5, each Awakening level +0.5 (10 at Awakening 10)
  allPct(s, id) { const st = this.stars(s, id); return !st ? 0 : st >= 6 ? 5 + .5 * this.awaken(s, id) : 3; },
  allPctSum(s) { return this.list.reduce((a, p) => a + this.allPct(s, p.id), 0); },
  ladder: [['5★', 'Adult form · skill 350%', 3, (st, aw) => st >= 5], ['6★', 'Ultimate form · skill 450%', 5, (st) => st >= 6], ['Awaken 5', 'skill 500%', 7.5, (st, aw) => aw >= 5], ['Awaken 10', 'MAX', 10, (st, aw) => aw >= 10]],
  // both fighting (lead pet or Primary Pet slots): all pets' bolts +pair %
  pairOn(s) { const team = typeof WonderGear !== 'undefined' && WonderGear.petTeam ? WonderGear.petTeam(s).slice(0, 3) : []; return this.list.every(p => this.owns(s, p.id) && team.includes(p.id)); },
  atkMul(s) { return 1 + this.allPctSum(s) / 100; },
  boltMul(s) { return this.atkMul(s) * (this.pairOn(s) ? 1 + this.pair / 100 : 1); },
  why(s, id, n, now = Date.now()) {
    if (n === 1 ? this.bought(s, id).includes(1) : this.wbought(s, id, now).includes(n)) return n === 1 ? 'Owned' : 'Bought';
    if (!this.win(now).open) return 'Sold out';
    if (n > 1 && !this.owns(s, id)) return 'Open the pet first';
    return '';
  },
  grant(s, id, n, now = Date.now()) {
    const p = this.byId(id), k = this.packs.find(x => x.n === n); if (!p || !k || this.why(s, id, n, now)) return false;
    const v = this.raw(s);
    if (n === 1) { v.b[id] = [1]; if (!(s.owned || []).includes(id)) s.owned = [...(s.owned || []), id]; (s.petStars ??= {})[id] = Math.max(s.petStars?.[id] || 0, k.star); }
    else { v.w ??= {}; const w = this.win(now).k; v.w[id] = { k: w, n: [...this.wbought(s, id, now), n] }; v.sh[id] = Math.min(9999, this.shards(s, id) + k.shards); }
    return k;
  },
  addShards(s, id, n) { if (!this.owns(s, id)) return false; const v = this.raw(s); v.sh[id] = Math.min(9999, this.shards(s, id) + n); return true; },
  // the Daily Must-Do 300 chest: one shard to a pet she owns (the one with fewer shards)
  mustDrip(s) { const own = this.list.filter(p => this.owns(s, p.id)).sort((a, b) => this.shards(s, a.id) - this.shards(s, b.id)); return own.length && this.addShards(s, own[0].id, this.mustShard) ? own[0].id : null; },
  upNeed(s, id) { const st = this.stars(s, id), aw = this.awaken(s, id); return !st ? null : st < 6 ? this.starShards : aw < this.awMax ? this.awShards : null; },
  up(s, id) { const need = this.upNeed(s, id); if (!need || this.shards(s, id) < need) return false; const v = this.raw(s); v.sh[id] -= need;
    if (this.stars(s, id) < 6) s.petStars[id] = 6; else v.aw[id] = this.awaken(s, id) + 1; return true; },
  art(s, id) { const n = id.slice(1); return 'familiar-' + n + (s && this.ultimate(s, id) ? 'u' : ''); },
  formName(s, id) { const p = this.byId(id); return this.ultimate(s, id) ? p.ult : p.adult; },
  valid(v) {
    if (v === undefined) return true; const obj = o => !!o && typeof o === 'object' && !Array.isArray(o), int = n => Number.isInteger(n) && n >= 0;
    if (!obj(v) || !obj(v.b) || !obj(v.aw)) return false;
    if (!Object.entries(v.b).every(([k, a]) => this.is(k) && Array.isArray(a) && a.length <= 3 && new Set(a).size === a.length && a.every(n => [1, 2, 3].includes(n)))) return false;
    if (v.sh !== undefined && !(obj(v.sh) && Object.entries(v.sh).every(([k, n]) => this.is(k) && int(n) && n <= 9999))) return false;
    if (v.w !== undefined && !(obj(v.w) && Object.entries(v.w).every(([k, w]) => this.is(k) && obj(w) && Number.isSafeInteger(w.k) && Array.isArray(w.n) && w.n.every(n => n === 2 || n === 3)))) return false;
    return Object.entries(v.aw).every(([k, n]) => this.is(k) && int(n) && n <= 30);
  }
};
globalThis.MrPets = MrPets;

// MRPETS_UI ---------------------------------------------------------------------------------------------------------
let mrTab = 'd64', mrForm = '', mrFrom = 'home';
function mrDebug() { try { return typeof wowTestPay === 'function' && wowTestPay(); } catch { return false; } }
function mrPetsOpen(id, from) { if (id && MrPets.is(id)) mrTab = id; mrForm = ''; mrFrom = from || (typeof screen !== 'undefined' && screen !== 'mrPets' ? screen : mrFrom); go('mrPets'); }
function mrBack() { go(mrFrom && mrFrom !== 'mrPets' ? mrFrom : 'home'); }
function mrFmtEur(n) { return '€' + n.toFixed(2); }
function mrLeft(t) { const ms = Math.max(0, t - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return d ? d + 'd ' + h + 'h' : h + 'h ' + m + 'm'; }
function mrUp(id) { const st = MrPets.stars(S, id); if (!MrPets.up(S, id)) return; save(); showMrPets(); if (typeof resultShow === 'function') resultShow({ title: st < 6 ? 'Ultimate form!' : 'Awakened!', kicker: MrPets.byId(id).name + (st < 6 ? ' · 6★' : ' · Awaken ' + MrPets.awaken(S, id)), win: true, body: `<img class="mr-res" src="${artPath(MrPets.art(S, id))}" alt="">`, buttons: [['Confirm', 'gold', 'resultClose()']] }); }
function showMrPets() {
  const M = MrPets, p = M.byId(mrTab), own = M.owns(S, p.id), ult = mrForm ? mrForm === 'u' : M.ultimate(S, p.id), pic = artPath('familiar-' + p.id.slice(1) + (ult ? 'u' : ''));
  const st = M.stars(S, p.id), aw = M.awaken(S, p.id), pct = M.skillPct(S, p.id) || 350, other = M.list.find(x => x.id !== p.id);
  const tabs = M.list.map(x => `<button class="mr-tab${x.id === mrTab ? ' on' : ''}" onclick="mrTab='${x.id}';mrForm='';showMrPets()">${denPlain}<img src="${artPath('familiar-' + x.id.slice(1) + (M.ultimate(S, x.id) ? 'u' : ''))}" alt=""><b>${esc(x.name)}</b>${M.owns(S, x.id) ? '<small>' + M.stars(S, x.id) + '★</small>' : ''}</button>`).join('');
  const lad = M.ladder.map(([k, t, a, f]) => `<li class="${f(st, aw) ? 'done' : ''}"><b>${k}</b><span>${t}</span><em>All pets +${a}%</em></li>`).join('');
  const W = M.win(), winLine = W.open ? `Limited offer · ends in ${mrLeft(W.ends)}` : `Sold out · next offer in ${mrLeft(W.next)}`;
  const packs = M.packs.map(k => { const w = M.why(S, p.id, k.n); return `<div class="mr-pack${w === 'Bought' || w === 'Owned' ? ' got' : ''}"><b>${k.n === 1 ? 'Open the pet' : k.shards + ' Shards'}</b><span>${k.text}</span><button ${w ? 'disabled' : ''} onclick="mrAsk('${p.id}',${k.n})">${denPlain}${w === 'Bought' || w === 'Owned' ? w + ' ✓' : w ? w : mrFmtEur(k.eur)}</button></div>`; }).join('');
  const need = M.upNeed(S, p.id), sh = M.shards(S, p.id);
  const grow = own ? `<div class="mr-card mr-grow"><h4>Mythic Shards <small>${need ? (st < 6 ? '6★ Ultimate form' : 'Awakening ' + (aw + 1)) : 'MAX'}</small></h4><div class="mr-bar"><i style="width:${need ? Math.min(100, sh / need * 100) : 100}%"></i><b>${fmt(sh)}${need ? ' / ' + need : ''}</b></div><button class="mr-up" ${need && sh >= need ? '' : 'disabled'} onclick="mrUp('${p.id}')">${denPlain}${st < 6 ? 'Star-up' : 'Awaken'}</button><p class="mr-src">Shards: the limited packs below, and one a day from the Daily Must-Do 300 chest.</p></div>` : '';
  $('#main').innerHTML = `<section class="mr-room" style="--mr:${p.color}">
   <div class="mr-top"><button class="mr-back" data-back onclick="mrBack()" aria-label="Back">‹</button><h2>Mythic Pets</h2><span class="mr-wallet">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>
   <div class="mr-tabs">${tabs}</div>
   <div class="mr-stage"><img class="mr-pic" src="${pic}" alt=""><i class="mr-mr">MR</i>
    <div class="mr-forms"><button class="${!ult ? 'on' : ''}" onclick="mrForm='a';showMrPets()">${denPlain}Adult form<small>5★</small></button><button class="${ult ? 'on' : ''}" onclick="mrForm='u';showMrPets()">${denPlain}Ultimate form<small>6★</small></button></div></div>
   <div class="mr-name"><h3>${esc(ult ? p.ult : p.adult)}</h3>${p.tags.map((t, i) => `<i class="mr-tag t${i}">${t}</i>`).join('')}${own ? `<em>${st}★${aw ? ' · Awaken ' + aw : ''}</em>` : '<em class="no">Not owned</em>'}</div>
   <div class="mr-card"><h4>${esc(p.skill)} <small>Active · cooldown ${M.cd} s</small></h4><p>${esc(p.text.replace('{pct}', pct + '%'))}</p></div>
   <div class="mr-card"><h4>Moon & Shadow Pact <small>Passive</small></h4><p>When ${esc(p.name)} and ${esc(other.name)} fight together (lead pet or Primary Pet slots): all pets' damage +${M.pair}%.${M.pairOn(S) ? ' <b class="on">Active</b>' : ''}</p></div>
   <div class="mr-card"><h4>Star levels <small>every pet's ATK and damage</small></h4><ol class="mr-lad">${lad}</ol></div>
   ${grow}
   <p class="mr-win${W.open ? ' on' : ''}">${winLine}</p>
   <div class="mr-packs">${packs}</div>
   <p class="mr-note">Sold only here, never in summons or Star Rites. The shard packs come back with every limited offer.</p>
  </section>`;
}
function mrAsk(id, n) {
  const M = MrPets, p = M.byId(id), k = M.packs.find(x => x.n === n);
  popup(`<div class="mr-ask"><h2>${esc(p.name)} · Pack ${n}</h2><img src="${artPath('familiar-' + id.slice(1) + (n >= 2 ? 'u' : ''))}" alt=""><p>${esc(k.text)}</p><p class="mr-price"><b>${mrFmtEur(k.eur)}</b></p><p class="mr-off">Payment is not connected yet.</p>${typeof couponLine === 'function' ? couponLine(k.eur, `mrPay('${id}',${n})`) : ''}${mrDebug() ? `<button class="mr-buy" onclick="mrPay('${id}',${n})">${denPlain}Test purchase</button>` : ''}</div>`);
  $('#modal').classList.add('bw-pop', 'mr-pop');
}
function mrPay(id, n) {
  const k = MrPets.grant(S, id, n); if (!k) return;
  if (typeof cuPaid === 'function') cuPaid(k.eur);
  save(); if (typeof wallet === 'function') wallet(); document.querySelector('#modal')?.close?.(); showMrPets();
  if (typeof resultShow === 'function') resultShow({ title: n === 1 ? 'New Mythic Pet!' : '+' + k.shards + ' Mythic Shards', kicker: MrPets.byId(id).name, win: true, body: `<img class="mr-res" src="${artPath(MrPets.art(S, id))}" alt="">`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
