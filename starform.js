'use strict';
// Starform room (2026-12-08, 6 user photos of the reference's "Diviniform" page: the hero as a glowing blue constellation silhouette,
// power plate, Current Level 170 with a Blessing bar 2032/5694, ATK 4194 / ELEM. ATK 1677 / HP 454K / ELEM. DEF 18.05K each with the
// gain of the next level, three potions (+100 / +600 / +3000 Blessing Points) with Improve / Auto Enhance, three crystals with a
// usage limit that rises with the level (Sacred Vein 47/200 HP +2400, Divine Crystal 25/100 HP +4800 ELEM. DEF +240 Total Stats +2%,
// a third 41/200, "Reach 192 increases the usage limit"), five skills of which one is open at Lv. 170; bottom tabs Diviniform /
// Parasite / Divine Mask / Mind). Own names, art and numbers (flat ~1/4: it is an early system). Placeholders.
// - ONE level 0-1000, `need(lv)` 24 + 33.4 lv (5,702 at Lv.170 like the photo). Draughts (bag items) give Blessing Points.
// - Crystals: Greenvein Shard (HP), Emberglow Crystal (ELEM. DEF), Sunheart Crystal (HP + ELEM. DEF + Starform Bonus +2%);
//   the usage limit of each rises every `capStep` 24 levels ("Reach Lv. 192 raises the limit"). Starform Bonus % (Sunheart +
//   Companion Privilege) multiplies the level and crystal stats.
// - Five fixed passive skills (no levels) open at Lv. 99 / 199 / 299 / 399 / 499 (user photos 2026-12-08: Path of Light HP +49,999, Sacred Realm
//   ELEM. DEF +2,999, Dragon's Blessing base HP +1%, Demon's Insight ELEM. DEF +0.4%, Divine Physique base ATK +0.8% / ELEM. ATK +0.3%; ours: flat /4).
//   Its own Material Dungeon Genesis Spire (`MatDun.list`, id `starform`).
// Optional save `S.starform {lv, pts, f{crystal: used}}` (`StarForm.valid`). UI below STARFORM_UI.
const StarForm = {
  maxLv: 1000, capStep: 24, privPct: 7,
  need(lv) { return Math.round(24 + 33.4 * lv); },
  perLv: { attack: 6, elementalAttack: 3, health: 170, elementalDefense: 3 },
  potions: [{ id: 'frmDawn', name: 'Dawn Draught', pts: 100 }, { id: 'frmMoon', name: 'Moon Draught', pts: 600 }, { id: 'frmStar', name: 'Starfall Draught', pts: 3000 }],
  crystals: [
    { id: 'frmVein', name: 'Greenvein Shard', give: { health: 600 }, k: 25 },
    { id: 'frmEmber', name: 'Emberglow Crystal', give: { elementalDefense: 30 }, k: 25 },
    { id: 'frmSun', name: 'Sunheart Crystal', give: { health: 1200, elementalDefense: 60 }, pct: 2, k: 12.5 }],
  skills: [
    { name: 'Starlit Mantle', at: 99, fx: { health: 12500 }, text: 'A mantle of starlight settles on the silhouette and lasts for good.' },
    { name: 'Moonstream', at: 199, fx: { elementalDefense: 750 }, text: 'A stream of moonlight hardens her against every element.' },
    { name: 'Comet Veil', at: 299, fx: { healthPercent: 1 }, text: 'A veil of comet dust thickens her base health.' },
    { name: 'Lotus Bloom', at: 399, fx: { elementalDefensePercent: .4 }, text: 'A lotus of light opens and strengthens her element guard.' },
    { name: 'Crown of Dawn', at: 499, fx: { attackPercent: .8, elementalAttackPercent: .3 }, text: 'A crown of dawn lights over the constellation and sharpens her strikes.' }],
  items: {
    frmDawn: { id: 'frmDawn', name: 'Dawn Draught', kind: 'Starform Material', rarity: 'b', text: 'Raises the Starform\'s Blessing Points by 100. Use it in the Starform room to level it up.' },
    frmMoon: { id: 'frmMoon', name: 'Moon Draught', kind: 'Starform Material', rarity: 'p', text: 'Raises the Starform\'s Blessing Points by 600. Use it in the Starform room to level it up.' },
    frmStar: { id: 'frmStar', name: 'Starfall Draught', kind: 'Starform Material', rarity: 'o', text: 'Raises the Starform\'s Blessing Points by 3,000. Use it in the Starform room to level it up.' },
    frmVein: { id: 'frmVein', name: 'Greenvein Shard', kind: 'Starform Material', rarity: 'o', text: 'Use in the Starform room for good: HP +600. The higher the Starform level, the higher the usage limit.' },
    frmEmber: { id: 'frmEmber', name: 'Emberglow Crystal', kind: 'Starform Material', rarity: 'o', text: 'Use in the Starform room for good: ELEM. DEF +30. The higher the Starform level, the higher the usage limit.' },
    frmSun: { id: 'frmSun', name: 'Sunheart Crystal', kind: 'Starform Material', rarity: 'r', text: 'Use in the Starform room for good: HP +1,200, ELEM. DEF +60, Starform Bonus +2%. The higher the Starform level, the higher the usage limit.' }
  },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.starform; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.starform ??= {}; const v = s.starform; v.lv ??= 0; v.pts ??= 0; v.f ??= {}; return v; },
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
    const out = {}; if (!s?.starform) return out;
    for (const o of [this.growth(s), this.skillStats(this.level(s))]) for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100;
    return out;
  },
  points(s) { return this.potions.reduce((a, p) => a + this.have(s, p.id) * p.pts, 0); },
  upgradeWhy(s) { if (this.level(s) >= this.maxLv) return 'Highest level reached.'; if (this.potions.every(p => this.have(s, p.id) < 1)) return 'No draughts. Genesis Spire (Gameplay, Material) and dungeon guardians give them.'; return ''; },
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
  crystalWhy(s, id) { const f = this.crystal(id); if (!f) return 'Unknown crystal.'; if (this.have(s, id) < 1) return 'No ' + f.name + ' in the bag.'; if (this.crystalLeft(s, id) < 1) return 'Limit reached: reach Starform Lv.' + this.nextCapLv(this.level(s)) + ' to raise it.'; return ''; },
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
  hall: { frmMoon: [1, 2, 3, 4], frmVein: [3, 5, 7, 10], frmEmber: [3, 5, 7, 10], frmStar: [[.04, .06, .09, .13]], frmSun: [[.08, .12, .18, .25]] },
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
if (typeof module !== 'undefined') module.exports = StarForm;
// bag items and the Material Dungeon (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const it of Object.values(StarForm.items)) if (!WonderGear.bagItemById[it.id]) { const x = { ...it, mat: true, art: true, frm: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[it.id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'starform')) MatDun.list.push({ id: 'starform', mat: 'frmDawn', name: 'Genesis Spire', short: 'Genesis Spire', what: 'Starform', open: [800, 850, 900, 950], mats: [4, 7, 11, 16], art: 'starform-bg', btn: ['Starform', "starRoomOpen('cityGameplay')"] });


// ---------------------------------------------------------------------------------------------------- STARFORM_UI
// Screen `starRoom`: the Radiance room's look (wg-* / sf-*): the hero as a blue constellation silhouette on the night sky, skills and
// crystals, stats with the gain of the next level, the Blessing bar, the three draughts, Improve / Auto Enhance.
let starFrom = 'home';
function starRoomOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'starRoom') starFrom = from || here || 'home'; go('starRoom'); }
function starBack() { go(['fashion', 'citySkin', 'cityBag', 'cityGameplay', 'cityPet', 'mind'].includes(starFrom) ? starFrom : 'home'); }
function starSkillIcon(i) { return `<i class="wg-sk" style="background-image:url('${artPath('starform-skills')}');background-position:${i / 4 * 100}% 0"></i>`; }
const STAR_STAT = { elementalAttack: 'ELEM. ATK', elementalDefense: 'ELEM. DEF', elementalAttackPercent: 'ELEM. ATK Bonus' };
function starStat(k) { return STAR_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function starVal(k, n) { return typeof wgVal === 'function' ? wgVal(k, n) : String(n); }
function showStarRoom() {
  StarForm.state(S);
  const lv = StarForm.level(S), v = StarForm.data(S), all = typeof wgCP === 'function' ? wgCP(StarForm.bonus(S)) : 0;
  const now = StarForm.growth(S, lv), next = lv < StarForm.maxLv ? StarForm.growth(S, lv + 1) : null, need = StarForm.need(lv), pts = v.pts || 0;
  const top = `<div class="wg-top"><button class="wg-back" data-back onclick="starBack()" aria-label="Back">‹</button><b class="wg-ribbon">Starform</b><span class="wg-wal">${uiIcon('gold')}${fmt(S.gold || 0)}</span><span class="wg-wal">${uiIcon('prism')}${fmt(S.scales || 0)}</span></div>`;
  const stage = `<div class="wg-stage sf-stage fm-stage" style="background-image:url('${artPath('starform-bg')}')"><b class="wg-cp">⚔ ${fmt(all)}</b><div class="fm-show"><i class="fm-halo"></i><img class="fm-hero" src="${typeof reinaWorldLookPath === 'function' ? reinaWorldLookPath() : artPath('reina-avatar')}" alt=""></div>
    <div class="wg-side"><button class="wg-priv ${StarForm.privOn(S) ? 'on' : ''}" onclick="${StarForm.privOn(S) ? '' : "typeof cuOffers==='function'&&cuOffers('priv')"}">${denPlain}<small>Privilege</small><b>+${StarForm.privPct}%</b></button></div></div>`;
  const skills = StarForm.skills.map((k, i) => { const n = StarForm.skillLv(lv, k); return `<button class="wg-skb ${n ? '' : 'off'}" onclick="starSkill(${i})" aria-label="${k.name}">${denPlain}${starSkillIcon(i)}${n ? '' : `<small>Lv.${k.at}</small>`}</button>`; }).join('');
  const crystals = StarForm.crystals.map(f => `<button class="wg-fe" onclick="starCrystal('${f.id}')">${denPlain}${bagIcon(f.id)}<small>${fmt(StarForm.used(S, f.id))}/${fmt(StarForm.cap(f, lv))}</small>${!StarForm.crystalWhy(S, f.id) ? '<i class="wg-dot"></i>' : ''}</button>`).join('');
  const rows = Object.keys(StarForm.perLv).map(k => `<li><span>${starStat(k)}</span><b>${starVal(k, now[k] || 0)}</b>${next && (next[k] || 0) > (now[k] || 0) ? `<em>▲ ${starVal(k, (next[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const p0 = StarForm.pct(S), why = StarForm.upgradeWhy(S);
  const pots = StarForm.potions.map(p => `<button class="wg-ess fm-pot" onclick="starPotion('${p.id}')">${denPlain}${bagIcon(p.id)}<b>${fmt(StarForm.have(S, p.id))}</b></button>`).join('');
  const body = `<div class="wg-panel"><div class="wg-row1"><div class="wg-skills">${skills}</div><div class="wg-feathers">${crystals}</div></div>
   <div class="wg-row2"><ul class="wg-stats">${rows}${p0 ? `<li class="wg-pc"><span>Starform Bonus</span><b>+${+p0.toFixed(2)}%</b></li>` : ''}</ul>
    <div class="wg-lv"><p><b>Lv.${lv}</b><span>${lv >= StarForm.maxLv ? 'MAX' : fmt(pts) + '/' + fmt(need)}</span></p><i class="wg-bar"><s style="width:${lv >= StarForm.maxLv ? 100 : pts / need * 100}%"></s></i>
     <div class="fm-pots">${pots}</div>
     <div class="wg-up"><button class="wg-gold fm-imp" ${why ? 'disabled' : ''} onclick="starImprove(false)">${denPlain}Improve</button><button class="wg-gold" ${why ? 'disabled' : ''} onclick="starImprove(true)">${denPlain}Auto Enhance</button></div>
     ${why ? `<p class="wg-why">${why}</p>` : `<p class="wg-why ok">Draughts give ${StarForm.potions.map(p => p.pts).join(' / ')} Blessing Points</p>`}</div></div></div>`;
  const bar = `<div class="wg-rooms fm-bar"><button class="on">${denPlain}Starform</button><button onclick="vineRoomOpen('starRoom')">${denPlain}Wonder Bloom</button><button onclick="starmaskOpen('starRoom')">${denPlain}Starmask</button><button onclick="mindOpen('starRoom')">${denPlain}Mind</button></div>`;
  $('#main').innerHTML = `<section class="wg-room sf-room fm-room">${top}${stage}${body}${bar}</section>`;
}
function starImprove(all) {
  const r = StarForm.improve(S, all); if (!r.n) return toast(StarForm.upgradeWhy(S) || 'Nothing to do');
  save(); showStarRoom(); toast(r.lv ? 'Starform Lv.' + StarForm.level(S) + '!' : '+' + fmt(r.pts) + ' Blessing Points');
}
function starPotion(id) {
  const p = StarForm.potion(id), it = WonderGear.bagItemById[id], have = StarForm.have(S, id), why = StarForm.level(S) >= StarForm.maxLv ? 'Highest level reached.' : have < 1 ? 'No ' + p.name + ' in the bag.' : '';
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${p.name}</b><small>Usage level: unlimited</small></div></div>
   <p>Raises the Starform's Blessing Points by <b>${fmt(p.pts)}</b>. Use it here to level the Starform up.</p><p class="wg-small">In the bag: ${fmt(have)} · Genesis Spire (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="starDrink('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="starDrink('${id}',${Math.max(1, have)})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function starDrink(id, n) {
  let k = 0, lv0 = StarForm.level(S); while (k < n && StarForm.drink(S, id)) k++;
  if (!k) return toast('Nothing to use'); save(); $('#modal').close(); showStarRoom(); toast(StarForm.level(S) > lv0 ? 'Starform Lv.' + StarForm.level(S) + '!' : 'Used ' + k + ' × ' + StarForm.potion(id).name);
}
function starCrystal(id) {
  const f = StarForm.crystal(id), it = WonderGear.bagItemById[id], have = StarForm.have(S, id), left = StarForm.crystalLeft(S, id), why = StarForm.crystalWhy(S, id), lv = StarForm.level(S);
  const gv = Object.entries(f.give).map(([k, n]) => `${starStat(k)} +${starVal(k, n)}`).join(', ') + (f.pct ? `, Starform Bonus +${f.pct}%` : '');
  popup(`<div class="wg-pop"><div class="wg-ph r-${it.rarity}">${bagIcon(id)}<div><b>${f.name}</b><small>In use ${fmt(StarForm.used(S, id))}/${fmt(StarForm.cap(f, lv))}</small></div></div>
   <p>After use, for good: <b>${gv}</b>. Reach Starform Lv.${StarForm.nextCapLv(lv)} to raise the limit.</p><p class="wg-small">In the bag: ${fmt(have)} · Genesis Spire (Gameplay, Material) gives them.</p>
   <div class="wg-pb">${[1, 10].map(n => `<button class="wg-gold" ${why ? 'disabled' : ''} onclick="starFeed('${id}',${n})">${denPlain}Use ${n}</button>`).join('')}<button class="wg-gold" ${why ? 'disabled' : ''} onclick="starFeed('${id}',${Math.max(1, Math.min(have, left))})">${denPlain}Use all</button></div>${why ? `<p class="wg-why">${why}</p>` : ''}</div>`);
  $('#modal').classList.add('bw-pop');
}
function starFeed(id, n) { const k = StarForm.useCrystal(S, id, n); if (!k) return toast(StarForm.crystalWhy(S, id)); save(); $('#modal').close(); showStarRoom(); toast('Used ' + k + ' × ' + StarForm.crystal(id).name); }
function starSkill(i) {
  const k = StarForm.skills[i], on = StarForm.skillLv(StarForm.level(S), k), fx = Object.entries(k.fx).map(([key, x]) => `${starStat(key)} +${starVal(key, x)}`).join(' and ');
  popup(`<div class="wg-pop"><div class="wg-ph r-o">${starSkillIcon(i)}<div><b>${k.name}</b><small>Passive${on ? ' · active' : ''}</small></div></div><p>${k.text}</p>
   <p>For good: <b>${fx}</b></p><p class="wg-small">${on ? 'Active.' : 'Starform Lv.' + k.at + ' to activate.'}</p></div>`);
  $('#modal').classList.add('bw-pop');
}
