'use strict';
// Zephyr Choir (2026-12-18, owner: "new daily systems of our own: open a room, farm its dungeon a few times a day, raise it, get a little
// stronger every day"). Our own design in the Wings style: five wind spirits sing on a cloud stage at dawn.
// - Five spirits, each levels 0-200 with Breeze Essence (`zphEssence`, `need(lv)` essences a level); each level adds flat stats of
//   its own kind (WonderScale.grow, like the rooms): Lyra ATK, Aurel ARP, Nimbo HP, Pearl DEF, Solvi ATK + HP.
// - Breakthroughs: at Lv. 50 / 100 / 150 the next level first needs 1 / 2 / 3 Gale Crystals (`zphCrystal`).
// - Harmony = the LOWEST spirit level; every `tierStep` 10 harmony = a harmony tier with ATK / HP / DEF Bonus for the whole hero.
// - Each spirit has three songs (lasting passives) at its Lv. 20 / 60 / 120.
// - Its own Material Dungeon Gale Ridge (`MatDun.list` id `zephyr`): Breeze Essence + a Gale Crystal chance per run; on Saturday and
//   Sunday (UTC) a storm doubles the essence.
// Optional save `S.zephyr {lv[5], b[5]}` (`Zephyr.valid`). UI below ZEPHYR_UI. All numbers are placeholders.
const Zephyr = {
  maxLv: 200, tierStep: 10, gates: [50, 100, 150], gateCost: [1, 2, 3],
  // Breeze Essence for one level: 3 at first, +1 every `needStep` 7 levels (sim 2026-12-18: harmony ~75 after 40 days of Gale Ridge)
  needStep: 7,
  need(lv) { return 3 + Math.floor(lv / this.needStep); },
  // percent stats for the whole hero, per harmony tier
  harmonyPer: { attackPercent: .3, healthPercent: .3, defensePercent: .3 },
  spirits: [
    { id: 'sylph', name: 'Lyra', title: 'Breeze Sylph', kind: 'ATK', per: { attack: 28 }, text: 'A sylph girl of the morning breeze. Her harp makes the wind sing.',
      songs: [{ name: 'Morning Air', fx: { attack: 800 } }, { name: 'Harp of the Breeze', fx: { crit: .6 } }, { name: 'Song of Zephyrs', fx: { attackPercent: 1.2 } }] },
    { id: 'falcon', name: 'Aurel', title: 'Gale Falcon', kind: 'ARP', per: { penetration: 46 }, text: 'A young falcon woven of dawn light. Nothing stops its dive.',
      songs: [{ name: 'Dawn Dive', fx: { penetration: 900 } }, { name: 'Piercing Light', fx: { accuracy: .6 } }, { name: 'Falcon\'s Hymn', fx: { penetrationPercent: 1.2 } }] },
    { id: 'whale', name: 'Nimbo', title: 'Cloud Calf', kind: 'HP', per: { health: 420 }, text: 'A baby cloud whale that swims through the sky and hums soft rain songs.',
      songs: [{ name: 'Soft Rain', fx: { health: 12000 } }, { name: 'Cloud Cradle', fx: { dodge: .5 } }, { name: 'Lullaby of Clouds', fx: { healthPercent: 1.2 } }] },
    { id: 'moth', name: 'Pearl', title: 'Dew Moth', kind: 'DEF', per: { defense: 35 }, text: 'A fluffy moth of morning dew. Its pearly wings turn blows aside.',
      songs: [{ name: 'Morning Dew', fx: { defense: 700 } }, { name: 'Dew Shield', fx: { critResistance: .6 } }, { name: 'Pearl Ward', fx: { defensePercent: 1.2 } }] },
    { id: 'fox', name: 'Solvi', title: 'Aurora Fox', kind: 'ATK + HP', per: { attack: 14, health: 210 }, text: 'A fox of the northern lights. Its three tails paint the sky.',
      songs: [{ name: 'Northern Glow', fx: { attack: 400, health: 6000 } }, { name: 'Aurora Dance', fx: { damageBonus: .4 } }, { name: 'Sky Lantern', fx: { damageReduction: .4 } }] }],
  songAt: [20, 60, 120],
  // Gale Ridge pays per run and difficulty 0-3 (the essence itself is MatDun's `mat`); a storm weekend doubles the essence
  hall: { zphCrystal: [[.15, .2, .28, .36]] },
  stormMul: 2, stormDays: [6, 0],
  items: {
    zphEssence: { id: 'zphEssence', name: 'Breeze Essence', kind: 'Zephyr Choir Material', rarity: 'p', text: 'A flask of singing breeze. Raises a wind spirit of the Zephyr Choir. Gale Ridge (Gameplay, Material) gives it, double on storm weekends.' },
    zphCrystal: { id: 'zphCrystal', name: 'Gale Crystal', kind: 'Zephyr Choir Material', rarity: 'o', text: 'A crystal with a whirlwind inside. A wind spirit needs 1 / 2 / 3 of them to break through Lv. 50 / 100 / 150. Gale Ridge sometimes gives one.' }
  },
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : (s.bag?.[id] || 0); },
  take(s, id, n) { if (globalThis.WonderGear?.bagTake) return globalThis.WonderGear.bagTake(s, id, n); s.bag[id] -= n; return true; },
  data(s) { const v = s?.zephyr; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  state(s) { s.zephyr ??= {}; const v = s.zephyr; if (!Array.isArray(v.lv)) v.lv = [0, 0, 0, 0, 0]; if (!Array.isArray(v.b)) v.b = [0, 0, 0, 0, 0]; return v; },
  level(s, i) { const n = this.data(s).lv?.[i]; return Number.isInteger(n) ? Math.min(n, this.maxLv) : 0; },
  breaks(s, i) { const n = this.data(s).b?.[i]; return Number.isInteger(n) ? n : 0; },
  // the highest level reachable before the next breakthrough
  cap(b) { return b >= this.gates.length ? this.maxLv : this.gates[b]; },
  harmony(s) { return Math.min(...this.spirits.map((_, i) => this.level(s, i))); },
  tier(s) { return Math.floor(this.harmony(s) / this.tierStep); },
  weakest(s) { let w = 0; for (let i = 1; i < 5; i++) if (this.level(s, i) < this.level(s, w)) w = i; return w; },
  storm(now = Date.now()) { return this.stormDays.includes(new Date(now).getUTCDay()); },
  // days until the next storm day (0 = today)
  stormIn(now = Date.now()) { const d = new Date(now).getUTCDay(); for (let k = 0; k < 7; k++) if (this.stormDays.includes((d + k) % 7)) return k; return 0; },
  // what blocks the next step of spirit i: '' = ok; `gate` = a breakthrough is due
  gate(s, i) { const lv = this.level(s, i), b = this.breaks(s, i); return lv < this.maxLv && lv >= this.cap(b) ? this.gateCost[b] : 0; },
  stepWhy(s, i) {
    const lv = this.level(s, i), g = this.gate(s, i);
    if (lv >= this.maxLv) return 'Highest level reached.';
    if (g) return this.have(s, 'zphCrystal') < g ? 'Breakthrough needs ' + g + ' Gale Crystal' + (g > 1 ? 's' : '') + ' (Gale Ridge).' : '';
    return this.have(s, 'zphEssence') < this.need(lv) ? 'Not enough Breeze Essence. Gale Ridge (Gameplay, Material) gives it.' : '';
  },
  // one level (or the breakthrough in front of it)
  step(s, i) {
    if (!this.spirits[i] || this.stepWhy(s, i)) return '';
    const v = this.state(s), g = this.gate(s, i);
    if (g) { this.take(s, 'zphCrystal', g); v.b[i] = this.breaks(s, i) + 1; return 'break'; }
    this.take(s, 'zphEssence', this.need(v.lv[i])); v.lv[i] = this.level(s, i) + 1; return 'level';
  },
  // Level up all evenly: always the lowest spirit that can rise, while the bag lasts
  even(s) {
    let n = 0, br = 0;
    for (let k = 0; k < 5000; k++) {
      const order = this.spirits.map((_, i) => i).sort((a, b) => this.level(s, a) - this.level(s, b) || a - b);
      const i = order.find(j => !this.stepWhy(s, j)); if (i === undefined) break;
      const r = this.step(s, i); if (r === 'level') n++; else if (r === 'break') br++; else break;
    }
    return { n, br };
  },
  songOn(s, i, k) { return this.level(s, i) >= this.songAt[k]; },
  spiritStats(i, lv) { const out = {}; WonderScale.lvAdd(out, this.spirits[i].per, lv); for (const k of Object.keys(out)) out[k] = Math.round(out[k]); return out; },
  harmonyStats(t) { const out = {}; if (t > 0) for (const [k, n] of Object.entries(this.harmonyPer)) out[k] = Math.round(n * t * 100) / 100; return out; },
  bonus(s) {
    const out = {}, add = o => { for (const [k, n] of Object.entries(o)) out[k] = Math.round(((out[k] || 0) + n) * 100) / 100; };
    if (!s?.zephyr) return out;
    this.spirits.forEach((sp, i) => { const lv = this.level(s, i); add(this.spiritStats(i, lv)); sp.songs.forEach((g, k) => { if (lv >= this.songAt[k]) add(g.fx); }); });
    add(this.harmonyStats(this.tier(s)));
    return out;
  },
  due(s) { return !!s && this.spirits.some((_, i) => !this.stepWhy(s, i)); },
  dungeonPay(s, diff, mul, rng) {
    const out = {};
    for (const [id, x] of Object.entries(this.hall)) { let n = 0; for (let k = 0; k < mul; k++) if (rng() < x[0][diff]) n++; if (n) { globalThis.WonderGear.bagAdd(s, id, n); out[id] = n; } }
    return out;
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const ok = a => Array.isArray(a) && a.length === 5 && a.every(n => Number.isInteger(n) && n >= 0);
    if (!ok(v.lv) || !ok(v.b)) return false;
    return v.lv.every((lv, i) => { const b = v.b[i]; return b <= this.gates.length && lv <= this.cap(b) && (b === 0 || lv >= this.gates[b - 1]); });
  }
};
if (typeof module !== 'undefined') module.exports = Zephyr;
// bag items, the Material Dungeon and its pay (the files they live in load before this one)
if (typeof WonderGear !== 'undefined') for (const it of Object.values(Zephyr.items)) if (!WonderGear.bagItemById[it.id]) { const x = { ...it, mat: true, art: true, zph: true }; WonderGear.bagItems.push(x); WonderGear.bagItemById[it.id] = x; }
if (typeof MatDun !== 'undefined' && !MatDun.list.some(d => d.id === 'zephyr')) {
  MatDun.list.push({ id: 'zephyr', mat: 'zphEssence', name: 'Gale Ridge', short: 'Gale Ridge', what: 'Zephyr Choir', open: [450, 500, 550, 600], mats: [6, 10, 16, 24], art: 'zephyr-ridge', btn: ['Zephyr Choir', "zephyrOpen('cityGameplay')"] });
  const pay0 = MatDun.pay, drops0 = MatDun.drops;
  MatDun.pay = function (s, id, diff, mul) {
    const out = pay0.call(this, s, id, diff, mul); if (id !== 'zephyr') return out;
    if (Zephyr.storm()) { const x = out.n * (Zephyr.stormMul - 1); WonderGear.bagAdd(s, 'zphEssence', x); out.n += x; out.storm = true; }
    out.more = { ...(out.more || {}), ...Zephyr.dungeonPay(s, diff, mul, this.rng) };
    return out;
  };
  MatDun.drops = function (id, diff) {
    const out = drops0.call(this, id, diff); if (id !== 'zephyr') return out;
    if (Zephyr.storm() && out[0]) out[0] = [out[0][0], out[0][1] * Zephyr.stormMul, 0];
    out.splice(1, 0, ['zphCrystal', 0, Zephyr.hall.zphCrystal[0][diff]]);
    return out;
  };
}
if (typeof SKIN_DUN !== 'undefined') SKIN_DUN.zephyr = 'zephyr';   // the daily dungeon line of the upgrade rooms (gear-ui.js)


// ---------------------------------------------------------------------------------------------------- ZEPHYR_UI
// Screen `zephyrRoom`: a light dawn sky, the five spirits on a cloud arc with level chips, the harmony ring in the middle, a panel
// for the chosen spirit (stats now -> next, cost, Feed / Breakthrough, songs), Level up all evenly, the storm line and Gale Ridge.
let zephyrFrom = 'home', zephyrSel = -1;
const ZEPHYR_SPOTS = [[13, 48], [27, 17], [50, 3], [73, 17], [87, 48]];   // left / top % of the stage (feet of each spirit)
const ZEPHYR_STAT = { penetrationPercent: 'ARP Bonus' };
function zephyrOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'zephyrRoom') zephyrFrom = from || here || 'home'; go('zephyrRoom'); }
function zephyrBack() { go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo'].includes(zephyrFrom) ? zephyrFrom : 'home'); }
function zphStat(k) { return ZEPHYR_STAT[k] || (typeof WG_STAT !== 'undefined' && WG_STAT[k]) || k; }
function zphVal(k, n) { return typeof wgVal === 'function' ? wgVal(k, n) : String(n); }
function zphFx(o) { return Object.entries(o).map(([k, n]) => `${zphStat(k)} +${zphVal(k, n)}`).join(', '); }
function zphSong(i, k, off) { return `<i class="zc-song${off ? ' off' : ''}" style="background-image:url('${artPath('zephyr-songs')}');background-position:${i / 4 * 100}% 0">${k >= 0 ? `<em>${['I', 'II', 'III'][k]}</em>` : ''}</i>`; }
function showZephyrRoom() {
  const Z = Zephyr, h = Z.harmony(S), t = Z.tier(S), w = Z.weakest(S), all = typeof wgCP === 'function' ? wgCP(Z.bonus(S)) : 0;
  if (zephyrSel < 0 || zephyrSel > 4) zephyrSel = w;
  const sel = zephyrSel, sp = Z.spirits[sel], lv = Z.level(S, sel), g = Z.gate(S, sel), why = Z.stepWhy(S, sel), ess = Z.have(S, 'zphEssence'), cry = Z.have(S, 'zphCrystal');
  const storm = Z.storm(), sIn = Z.stormIn();
  const top = `<div class="wg-top zc-top"><button class="wg-back" data-back onclick="zephyrBack()" aria-label="Back">‹</button><b class="wg-ribbon zc-ribbon">Zephyr Choir</b>
    <button class="wg-wal zc-wal" onclick="bagOpen('i:zphEssence')">${denPlain}${bagIcon('zphEssence')}${fmt(ess)}</button><button class="wg-wal zc-wal" onclick="bagOpen('i:zphCrystal')">${denPlain}${bagIcon('zphCrystal')}${fmt(cry)}</button><button class="zc-help" onclick="zephyrRules()" aria-label="Rules">${denPlain}?</button></div>`;
  const next = (t + 1) * Z.tierStep, nextTxt = h >= Z.maxLv ? 'Harmony is complete' : `Next tier at ${next}: raise <b>${Z.spirits[w].name}</b>`;
  const ring = `<button class="zc-ring" onclick="zephyrHarmony()" style="--p:${h >= Z.maxLv ? 100 : (h - t * Z.tierStep) / Z.tierStep * 100}%">${denPlain}<small>Harmony</small><b>${h}</b><span>Tier ${t}</span></button>`;
  const spirits = Z.spirits.map((x, i) => { const [l, tp] = ZEPHYR_SPOTS[i], n = Z.level(S, i), due = !Z.stepWhy(S, i);
    return `<button class="zc-sp zc-${x.id}${i === sel ? ' on' : ''}${i === w && h < Z.maxLv ? ' weak' : ''}" style="left:${l}%;top:${tp}%" onclick="zephyrPick(${i})" aria-label="${x.name}">${denPlain}<i class="zc-glow"></i><img src="${artPath('zephyr-' + x.id)}" alt="">
      <span class="zc-chip">${i === w && h < Z.maxLv ? '<u>Weakest</u>' : ''}<b>${x.name}</b><s>Lv. ${n}</s></span>${due ? '<i class="wg-dot"></i>' : ''}</button>`; }).join('');
  const stage = `<div class="zc-stage" style="background-image:url('${artPath('zephyr-bg')}')"><b class="wg-cp zc-cp">⚔ ${fmt(all)}</b>
    <p class="zc-storm${storm ? ' on' : ''}">${storm ? '🌪 Storm weekend · Gale Ridge pays double' : `Next storm in ${sIn}d · Gale Ridge pays double on weekends`}</p>
    ${spirits}${ring}<p class="zc-hint">Harmony ${h} = the lowest spirit level · ${nextTxt}</p></div>`;
  const now = Z.spiritStats(sel, lv), nx = lv < Z.maxLv && !g ? Z.spiritStats(sel, lv + 1) : null;
  const rows = Object.keys(sp.per).map(k => `<li><span>${zphStat(k)}</span><b>${zphVal(k, now[k] || 0)}</b>${nx ? `<em>▲ ${zphVal(k, (nx[k] || 0) - (now[k] || 0))}</em>` : ''}</li>`).join('');
  const cost = lv >= Z.maxLv ? '<p class="zc-max">MAX</p>' : g
    ? `<div class="zc-cost"><span class="zc-tile${cry < g ? ' short' : ''}">${bagIcon('zphCrystal')}<b>${fmt(cry)}/${g}</b></span><button class="wg-gold zc-feed" ${why ? 'disabled' : ''} onclick="zephyrStep()">${denPlain}Breakthrough</button></div>`
    : `<div class="zc-cost"><span class="zc-tile${ess < Z.need(lv) ? ' short' : ''}">${bagIcon('zphEssence')}<b>${fmt(ess)}/${Z.need(lv)}</b></span><button class="wg-gold zc-feed" ${why ? 'disabled' : ''} onclick="zephyrStep()">${denPlain}Feed</button></div>`;
  const songs = sp.songs.map((x, k) => `<button class="zc-sb${Z.songOn(S, sel, k) ? '' : ' off'}" onclick="zephyrSong(${sel},${k})" aria-label="${x.name}">${denPlain}${zphSong(sel, k, !Z.songOn(S, sel, k))}<small>${Z.songOn(S, sel, k) ? x.name : 'Lv. ' + Z.songAt[k]}</small></button>`).join('');
  const cap = Z.cap(Z.breaks(S, sel));
  const panel = `<div class="zc-panel"><div class="zc-head"><div><b>${sp.name} · ${sp.title}</b><small>Lv. ${lv} / ${cap}${cap < Z.maxLv ? ' · breakthrough at ' + cap : ''} · raises ${sp.kind}</small></div></div>
    <div class="zc-body"><ul class="wg-stats zc-stats">${rows}</ul><div class="zc-songs">${songs}</div></div>
    ${cost}${why && lv < Z.maxLv ? `<p class="wg-why">${why}</p>` : g ? `<p class="wg-why ok">Breakthrough: ${g} Gale Crystal${g > 1 ? 's' : ''} opens Lv. ${Z.cap(Z.breaks(S, sel) + 1)}</p>` : ''}
    <div class="zc-acts"><button class="wg-gold zc-even" ${Z.due(S) ? '' : 'disabled'} onclick="zephyrEven()">${denPlain}Level up all evenly</button><button class="zc-ridge" onclick="skinDunGo('zephyr')">${denPlain}<img src="${artPath('zephyr-ridge')}" alt=""><span>Gale Ridge</span></button></div></div>`;
  const dun = typeof skinDunBar === 'function' ? skinDunBar('zephyr') : '';
  $('#main').innerHTML = `<section class="zc-room">${top}${stage}${panel}${dun}</section>`;
}
function zephyrPick(i) { zephyrSel = i; showZephyrRoom(); }
function zephyrStep() {
  const lv0 = Zephyr.level(S, zephyrSel), r = Zephyr.step(S, zephyrSel); if (!r) return toast(Zephyr.stepWhy(S, zephyrSel) || 'Nothing to do');
  save(); showZephyrRoom(); zphFloat(r === 'break' ? 'Breakthrough!' : 'Lv. ' + (lv0 + 1));
}
function zephyrEven() {
  const h0 = Zephyr.harmony(S), r = Zephyr.even(S); if (!r.n && !r.br) return toast(Zephyr.stepWhy(S, Zephyr.weakest(S)) || 'Nothing to do');
  save(); showZephyrRoom(); zphFloat(Zephyr.harmony(S) > h0 ? 'Harmony ' + Zephyr.harmony(S) : '+' + r.n + ' levels');
}
// a short word that rises over the stage (render only)
function zphFloat(text) { try { const st = document.querySelector?.('.zc-stage'); if (!st || typeof st.appendChild !== 'function') return; const e = document.createElement('b'); e.className = 'zc-float'; e.textContent = text; st.appendChild(e); setTimeout(() => e.remove(), 1500); } catch {} }
function zephyrSong(i, k) {
  const sp = Zephyr.spirits[i], g = sp.songs[k], on = Zephyr.songOn(S, i, k);
  popup(`<div class="wg-pop zc-pop"><div class="wg-ph r-o">${zphSong(i, k, !on)}<div><b>${g.name}</b><small>${sp.name}'s song ${['I', 'II', 'III'][k]} · Passive${on ? ' · active' : ''}</small></div></div>
   <p>For good: <b>${zphFx(g.fx)}</b></p><p class="wg-small">${on ? 'Active.' : sp.name + ' Lv. ' + Zephyr.songAt[k] + ' to sing it.'}</p></div>`);
}
function zephyrHarmony() {
  const Z = Zephyr, t = Z.tier(S), now = Z.harmonyStats(t), nx = Z.harmonyStats(t + 1);
  popup(`<div class="wg-pop zc-pop"><div class="wg-ph"><b class="zc-hbig">${Z.harmony(S)}</b><div><b>Harmony · Tier ${t}</b><small>The lowest spirit level</small></div></div>
   <p>Every ${Z.tierStep} harmony is a tier for your whole hero.</p><p>Now: <b>${t ? zphFx(now) : 'nothing yet'}</b></p>
   ${Z.harmony(S) < Z.maxLv ? `<p>Tier ${t + 1} at harmony ${(t + 1) * Z.tierStep}: <b>${zphFx(nx)}</b></p><p class="wg-small">Raise ${Z.spirits[Z.weakest(S)].name} first: the weakest spirit sets the harmony.</p>` : ''}</div>`);
}
function zephyrRules() {
  popup(`<div class="wg-pop zc-pop"><div class="wg-ph"><img class="zc-pimg" src="${artPath('zephyr-sylph')}" alt=""><div><b>Zephyr Choir</b><small>Five wind spirits</small></div></div>
   <p>1. Feed a spirit Breeze Essence to raise it one level. Each level adds its own stats.</p>
   <p>2. At Lv. 50 / 100 / 150 a spirit needs 1 / 2 / 3 Gale Crystals to break through.</p>
   <p>3. Harmony is the lowest spirit level. Every 10 harmony gives ATK, HP and DEF Bonus to your hero.</p>
   <p>4. Every spirit sings three songs at Lv. 20 / 60 / 120: lasting stats.</p>
   <p>5. Gale Ridge (Gameplay, Material) gives essence and crystals, 2 free runs a day. On Saturday and Sunday (UTC) a storm doubles the essence.</p></div>`);
}
