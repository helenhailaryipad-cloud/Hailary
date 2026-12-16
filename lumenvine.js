'use strict';
// Wonder Bloom room, id `Lumenvine` (2026-12-08; renamed the same day: the user wants nothing parasite-like, only fairy-tale): OUR OWN system in the slot where the reference has its "Parasite" tab (the user did not want that one:
// "let us invent something similar ourselves"). A magical flower of light floats beside the hero; nectars feed it, blossoms are used up for good,
// five fixed passives bloom at set levels. Built like the Starform room (same look wg-* / sf-* / fm-*, prefix vn), different stats
// (ATK / ARP / DEF / HP, Accuracy, DMG Bonus). Placeholders.
// - ONE level 0-1000, `need(lv)` 30 + 36 lv. Nectars (bag items) give Growth Points. Stage names by level (`stages`).
// - Blossoms: Dawn Bud (ARP), Rose Bloom (DEF + HP), Light Blossom (ATK + Accuracy + Bloom Bonus +2%); the usage limit of each rises every
//   `capStep` 24 levels. Bloom Bonus % (Light Blossom + Companion Privilege) multiplies the level and blossom stats.
// - Five fixed passives (no levels) open at Lv. 120 / 240 / 360 / 480 / 600. Own Material Dungeon Blossom Grove (`MatDun.list`, id `lumenvine`).
// Optional save `S.lvine {lv, pts, f{blossom: used}}` (`Lumenvine.valid`). UI below LUMENVINE_UI.
const Lumenvine = {
  maxLv: 1000, capStep: 24, privPct: 7,
  need(lv) { return Math.round(30 + 36 * lv); },
  perLv: { attack: 5, penetration: 2, defense: 2, health: 120 },
  potions: [{ id: 'vnDew', name: 'Dewdrop Nectar', pts: 100 }, { id: 'vnBloom', name: 'Blossom Nectar', pts: 600 }, { id: 'vnSun', name: 'Sunpetal Nectar', pts: 3000 }],
  crystals: [
    { id: 'vnThorn', name: 'Dawn Bud', give: { penetration: 25 }, k: 25 },
    { id: 'vnRose', name: 'Rose Bloom', give: { defense: 25, health: 400 }, k: 25 },
    { id: 'vnLight', name: 'Light Blossom', give: { attack: 60, accuracy: .1 }, pct: 2, k: 12.5 }],
  stages: [[0, 'Seedling'], [100, 'Sprout'], [250, 'Budding Bloom'], [500, 'Full Bloom'], [800, 'Everbloom']],
  skills: [
    { name: 'Petal Whirl', at: 120, fx: { defense: 600 }, text: 'A whirl of glowing petals circles her and turns aside every blow.' },
    { name: 'Dawn Bud', at: 240, fx: { penetration: 600 }, text: 'A bud of dawn light opens at the tip of her arrows and pierces armour.' },
    { name: 'Grove of Light', at: 360, fx: { healthPercent: 1 }, text: 'A small grove of light grows around her and thickens her base health.' },
    { name: 'Blossom Dance', at: 480, fx: { attackPercent: .8, penetrationPercent: .4 }, text: 'Sunlit petals sharpen every strike.' },
    { name: 'Crown of Wonder', at: 600, fx: { damageBonus: .5, healthPercent: .5 }, text: 'A crown of blossoms lights above her and every blow lands harder.' }],
  items: {
    vnDew: { id: 'vnDew', name: 'Dewdrop Nectar', kind: 'Wonder Bloom Material', rarity: 'b', text: 'Raises the Wonder Bloom\'s Growth Points by 100. Use it in the Wonder Bloom room to level it up.' },
    vnBloom: { id: 'vnBloom', name: 'Blossom Nectar', kind: 'Wonder Bloom Material', rarity: 'p', text: 'Raises the Wonder Bloom\'s Growth Points by 600. Use it in the Wonder Bloom room to level it up.' },
    vnSun: { id: 'vnSun', name: 'Sunpetal Nectar', kind: 'Wonder Bloom Material', rarity: 'o', text: 'Raises the Wonder Bloom\'s Growth Points by 3,000. Use it in the Wonder Bloom room to level it up.' },
    vnThorn: { id: 'vnThorn', name: 'Dawn Bud', kind: 'Wonder Bloom Material', rarity: 'o', text: 'Use in the Wonder Bloom room for good: ARP +25. The higher the Wonder Bloom level, the higher the usage limit.' },
    vnRose: { id: 'vnRose', name: 'Rose Bloom', kind: 'Wonder Bloom Material', rarity: 'o', text: 'Use in the Wonder Bloom room for good: DEF +25, HP +400. The higher the Wonder Bloom level, the higher the usage limit.' },
    vnLight: { id: 'vnLight', name: 'Light Blossom', kind: 'Wonder Bloom Material', rarity: 'r', text: 'Use in the Wonder Bloom room for good: ATK +60, Accuracy +0.1%, Bloom Bonus +2%. The higher the Wonder Bloom level, the higher the usage limit.' }
  },
  stage(lv) { let n = this.stages[0][1]; for (const [at, name] of this.stages) if (lv >= at) n = name; return n; },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.lvine; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.lvine ??= {}; const v = s.lvine; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; return v; },
  level(s) { const n = this.data(s).lv; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  used(s, id) { return this.data(s).f?.[id] || 0; },
  crystal(id) { return this.crystals.find(f => f.id === id); },
  potion(id) { return this.potions.find(p => p.id === id); },
  cap(f, lv) { return Math.round(f.k * (Math.floor(lv / this.capStep) + 1)); },
  nextCapLv(lv) { return (Math.floor(lv / this.capStep) + 1) * this.capStep; },
  skillLv(lv, k) { return lv >= k.at ? 1 : 0; },
  privOn(s) { return typeof CompUp !== 'undefined' && CompUp.privOn(s); },
  pct(s) { const h = this.crystals.find(f => f.pct); return Math.round((this.used(s, h.id) * h.pct + (this.privOn(s) ? this.privPct : 0)) * 100) / 100; },
  growth(s, lv = this.level(s)) {
    const out = {}, add = (o, k) => { for (const [key, n] of Object.entries(o)) out[key] = (out[key] || 0) + n * k; };
    WonderScale.lvAdd(out, this.perLv, lv); for (const f of this.crystals) add(f.give, this.used(s, f.id));
    const m = 1 + this.pct(s) / 100; for (const k of Object.keys(out)) out[k] = Math.round(out[k] * m * 100) / 100;
    return out;
  },
  skillStats(lv) { const out = {}; for (const k of this.skills) { const n = this.skillLv(lv, k); if (n) for (const [key, x] of Object.entries(k.fx)) out[key] = Math.round(((out[key] || 0) + x * n) * 100) / 100; } return out; },
  bonus(s) {
    const out = {}; if (!s?.lvine) return out;
    for (const o of [this.growth(s), this.skillStats(this.level(s))]) for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100;
    return out;
  },
  points(s) { return this.potions.reduce((a, p) => a + this.have(s, p.id) * p.pts, 0); },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.potions.every(p => this.have(s, p.id) < 1)) return 'No nectars. Blossom Grove (Gameplay, Material) and dungeon guardians give them.'; return ''; },
  // use one draught: its points go into the bar, levels rise while the bar is full
  drink(s, id) {
    const p = this.potion(id), v = this.state(s); if (!p || v.lv >= this.maxLv || this.have(s, id) < 1) return 0;
    this.take(s, id, 1); v.pts += p.pts;
    while (v.lv < this.maxLv && v.pts >= this.need(v.lv)) { v.pts -= this.need(v.lv); v.lv++; }
    if (v.lv >= this.maxLv) v.pts = 0;
    return p.pts;
  },
  // Improve: smallest draughts first until the level rises (or they run out); Auto Enhance: everything
  improve(s, all) {
    if (this.upgradeWhy(s)) return { n: 0, pts: 0, lv: 0 };
    const lv0 = this.level(s); let n = 0, pts = 0;
    for (const p of this.potions) while (this.have(s, p.id) > 0 && this.level(s) < this.maxLv && (all || this.level(s) === lv0)) { pts += this.drink(s, p.id); n++; }
    return { n, pts, lv: this.level(s) - lv0 };
  },
  crystalLeft(s, id) { const f = this.crystal(id); return f ? Math.max(0, this.cap(f, this.level(s)) - this.used(s, id)) : 0; },
  crystalWhy(s, id) { const f = this.crystal(id); if (!f) return 'Unknown crystal.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.crystalLeft(s, id) < 1) return 'Limit reached: reach Wonder Bloom Lv.' + this.nextCapLv(this.level(s)) + ' to raise it.'; return ''; },
  useCrystal(s, id, n = 1) {
    if (this.crystalWhy(s, id)) return 0;
    const k = Math.min(n, this.have(s, id), this.crystalLeft(s, id)); if (k < 1) return 0;
    this.take(s, id, k); const v = this.state(s); v.f[id] = (v.f[id] || 0) + k; return k;
  },
  due(s) {
    if (!s) return false;
    if (this.level(s) < this.maxLv && this.potions.some(p => this.have(s, p.id) > 0)) return true;
    return this.crystals.some(f => !this.crystalWhy(s, f.id));
  },
  // the Material Dungeon pays per run and difficulty 0-3 (the Dawn Draught itself is MatDun's `mat`)
  hall: { vnBloom: [1, 2, 3, 4], vnThorn: [3, 5, 7, 10], vnRose: [3, 5, 7, 10], vnSun: [[.04, .06, .09, .13]], vnLight: [[.08, .12, .18, .25]] },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) {
      let n = 0;
      if (Array.isArray(x[0])) { for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; } else n = x[diff] * mul;
      if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; }
    }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    const int = n => Number.isInteger(n) && n >= 0;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    if (!int(v.lv) || v.lv > this.maxLv || !int(v.pts) || (v.lv < this.maxLv ? v.pts >= this.need(v.lv) : v.pts !== 0)) return false;
    if (!v.f || typeof v.f !== 'object' || !Object.entries(v.f).every(([k, n]) => this.crystal(k) && int(n) && n <= this.cap(this.crystal(k), v.lv))) return false;
    return true;
  }
};
if (typeof module !== 'undefined') module.exports = Lumenvine;
// bag items and the Material Dungeon (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const it of Object.values(Lumenvine.items)) if (!WonderGear.bagItemById[it.id]) { const x = { ...it, mat: true, art: true, vin: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[it.id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'lumenvine')) MatDun.list.push({ id: 'lumenvine', mat: 'vnDew', name: 'Blossom Grove', short: 'Blossom Grove', what: 'Wonder Bloom', open: [800, 850, 900, 950], mats: [4, 7, 11, 16], art: 'lumenvine-bg', btn: ['Wonder Bloom', "vineRoomOpen('cityGameplay')"] });


// ---------------------------------------------------------------------------------------------------- LUMENVINE_UI
// Screen `vineRoom`: the Radiance room's look (wg-* / sf-*): the hero as a blue constellation silhouette on the night sky, skills and
// crystals, stats with the gain of the next level, the Blessing bar, the three nectars, Improve / Auto Enhance.
let vineFrom = 'home';
function vineRoomOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'vineRoom') vineFrom = from || here || 'home'; go('vineRoom'); }
function vineBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet', 'mind', 'starRoom', 'starmask'].includes(vineFrom) ? vineFrom : 'home'); }
function vineSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('lumenvine-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
const VINE_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', elementalAttackPercent: 'ELEM. ATK Bonus' };
function vineStat(k) { return VINE_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function vineVal(k, n) { return typeof wgVal === 'function' ? wgVal(k, n) : String(n); }
function showVineRoom() {
  Lumenvine.state(S);
  const lv = Lumenvine.level(S), v = Lumenvine.data(S), all = typeof wgCP === 'function' ? wgCP(Lumenvine.bonus(S)) : 0;
  const now = Lumenvine.growth(S, lv), next = lv < Lumenvine.maxLv ? Lumenvine.growth(S, lv + 1) : null, need = Lumenvine.need(lv), pts = v.pts || 0;
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="vineBack()" aria-label="Back">‹</button><b class="wg-ribbon">Wonder Bloom</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const stage = `<div class="wg-stage sf-stage fm-stage vn-stage" style="background-image:url('${artPath('lumenvine-bg')}')"><b class="wg-cp">⚔ ${fmt(all)}</b><span class="vn-st">${Lumenvine.stage(lv)}</span><img class="vn-fl" src="${artPath('forge-vnLight')}" alt=""><div class="fm-show"><i class="fm-halo"></i><img class="fm-hero" src="${typeof reinaWorldLookPath === 'function' ? reinaWorldLookPath() : artPath('reina-avatar')}" alt=""></div>
    <div class="wg-side"><button class="wg-priv ${Lumenvine.privOn(S) ? 'on' : ''}" onclick="${Lumenvine.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege</small><b>+${Lumenvine.privPct}%</b></button></div></div>`;
  const skills = Lumenvine.skills.map((k, i) => { const n = Lumenvine.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="vineSkill(${i})" aria-label="${k.name}">${denPlain}${vineSkillIcon(i)}${n ? '' : `<small>Lv.${k.at}</small>`}</button>`; }).join('');
  const crystals = Lumenvine.crystals.map(f => `<button class="wg-fe" onclick="vineCrystal('${f.id}')">${denPlain}${bagIcon(f.id)}<small>${fmt(Lumenvine.used(S, f.id))}/${fmt(Lumenvine.cap(f, lv))}</small>${!Lumenvine.crystalWhy(S, f.id) ? '<i class="wg-dot"></i>' : ''}</button>`).join('');
  const rows = Object.keys(Lumenvine.perLv).map(k => `<li><span>${vineStat(k)}</span><b>${vineVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${vineVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const p0 = Lumenvine.pct(S), why = Lumenvine.upgradeWhy(S);
  const pots = Lumenvine.potions.map(p => `<button class="wg-ess fm-pot" onclick="vinePotion('${p.id}')">${denPlain}${bagIcon(p.id)}<b>${fmt(Lumenvine.have(S, p.id))}</b></button>`).join('');
  const body = `<div class="wg-panel"><div class="wg-row1"><div class="wg-skills">${skills}</div><div class="wg-feathers">${crystals}</div></div>
   <div class="wg-row2"><ul class="wg-stats">${rows}${p0 ? `<li class="wg-pc"><span>Bloom Bonus</span><b>+${+p0.toFixed(2)}%</b></li>` : ''}</ul>
    <div class="wg-lv"><p><b>Lv.${lv}</b><span>${lv >= Lumenvine.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= Lumenvine.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="fm-pots">${pots}</div>
     <div class="wg-up"><button class="wg-gold fm-imp" ${why ? 'disabled' : ''} onclick="vineImprove(false)">${denPlain}Improve</button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="vineImprove(true)">${denPlain}Auto Enhance</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Nectars give ${Lumenvine.potions.map(p => p.pts).join(' / ')} Growth Points</p>`}</div></div></div>`;
  const bar = `<div class="wg-rooms fm-bar"><button onclick="starRoomOpen('vineRoom')">${denPlain}Starform</button><button class="on">${denPlain}Wonder Bloom</button><button onclick="starmaskOpen('vineRoom')">${denPlain}Starmask</button><button onclick="mindOpen('vineRoom')">${denPlain}Mind</button></div>`;
  $('#main').innerHTML = `<section class="wg-room sf-room fm-room vn-room">${top}${stage}${body}${bar}</section>`;
}
function vineImprove(all) {
  const r = Lumenvine.improve(S, all); if (!r.n) return toast(Lumenvine.upgradeWhy(S) || 'Nothing to do');
  save(); showVineRoom(); toast(r.lv ? 'Wonder Bloom Lv.' + Lumenvine.level(S) + '!' : '+' + fmt(r.pts) + ' Growth Points');
}
function vinePotion(id) {
  const p = Lumenvine.potion(id), it = WonderGear.bagItemById[id], have = Lumenvine.have(S, id), why = Lumenvine.level(S) >= Lumenvine.maxLv ? 'Highest level reached.' : have < 1 ? 'No ' + p.name + ' in the bag.' : '';
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${p.name}</b><small>Usage level: unlimited</small></div></div>
   <p>Raises the Wonder Bloom's Growth Points by <b>${fmt(p.pts)}</b>. Use it here to level the Wonder Bloom up.</p><p class="wg-small">In the bag: ${fmt(have)} · Blossom Grove (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="vineDrink('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="vineDrink('${id}',${Math.max(1, have)})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function vineDrink(id, n) {
  let k = 0, lv0 = Lumenvine.level(S); while (k < n && Lumenvine.drink(S, id)) k++;
  if (!k) return toast('Nothing to use'); save(); $('#modal').close(); showVineRoom(); toast(Lumenvine.level(S) > lv0 ? 'Wonder Bloom Lv.' + Lumenvine.level(S) + '!' : 'Used ' + k + ' × ' + Lumenvine.potion(id).name);
}
function vineCrystal(id) {
  const f = Lumenvine.crystal(id), it = WonderGear.bagItemById[id], have = Lumenvine.have(S, id), left = Lumenvine.crystalLeft(S, id), why = Lumenvine.crystalWhy(S, id), lv = Lumenvine.level(S);
  const gv = Object.entries(f.give).map(([k, n]) => `${vineStat(k)} +${vineVal(k, n)}`).join(', ') + (f.pct ? `, Bloom Bonus +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(Lumenvine.used(S, id))}/${fmt(Lumenvine.cap(f, lv))}</small></div></div>
   <p>After use, for good: <b>${gv}</b>. Reach Lumenvine Lv.${Lumenvine.nextCapLv(lv)} to raise the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Blossom Grove (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="vineFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="vineFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function vineFeed(id, n) { const k = Lumenvine.useCrystal(S, id, n); if (!k) return toast(Lumenvine.crystalWhy(S, id)); save(); $('#modal').close(); showVineRoom(); toast('Used ' + k + ' × ' + Lumenvine.crystal(id).name); }
function vineSkill(i) {
  const k = Lumenvine.skills[i], on = Lumenvine.skillLv(Lumenvine.level(S), k), fx = Object.entries(k.fx).map(([key, x]) => `${vineStat(key)} +${vineVal(key, x)}`).join(' and ');
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${vineSkillIcon(i)}<div><b>${k.name}</b><small>Passive${on ? ' · active' : ''}</small></div></div><p>${k.text}</p>
   <p>For good: <b>${fx}</b></p><p class="wg-small">${on ? 'Active.' : 'Wonder Bloom Lv.' + k.at + ' to activate.'}</p></div>`);
  $('#modal').classList.add('bw-pop');
}
