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
    zphEssence: { id: 'zphEssence', name: 'Breeze Essence', kind: 'Zephyr Choir Material', rarity: 'p', text: 'Raises a wind spirit of the Zephyr Choir. From Gale Ridge, double on storm weekends.' },
    zphCrystal: { id: 'zphCrystal', name: 'Gale Crystal', kind: 'Zephyr Choir Material', rarity: 'o', text: 'A wind spirit needs 1 / 2 / 3 to break through Lv. 50 / 100 / 150. Gale Ridge, sometimes.' }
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
    return this.have(s, 'zphEssence') < this.need(lv) ? 'Not enough Breeze Essence.' : '';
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
  MatDun.list.push({ id: 'zephyr', mat: 'zphEssence', name: 'Gale Ridge', short: 'Gale Ridge', what: 'Zephyr Choir', open: [440, 480, 530, 595], mats: [6, 10, 16, 24], art: 'zephyr-ridge', btn: ['Zephyr Choir', "zephyrOpen('cityGameplay')"] });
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
// Screen `zephyrRoom` (2027-01-01, kitRoom): the chosen spirit big in the middle of the dawn sky, the other four around it; below it only its
// next level, its three songs, the harmony of all five and one button.
let zephyrFrom = 'home', zephyrSel = -1;
const ZEPHYR_AT = [[15, 30], [85, 30], [17, 75], [83, 75]];
function zephyrOpen(from) { const here = typeof screen !== 'undefined' ? screen : ''; if (here !== 'zephyrRoom') zephyrFrom = from || here || 'home'; go('zephyrRoom'); }
function zephyrBack() { go(['cityBag', 'cityGameplay', 'powerHall', 'guide', 'mustdo'].includes(zephyrFrom) ? zephyrFrom : 'home'); }
function showZephyrRoom() {
  const Z = Zephyr, h = Z.harmony(S), t = Z.tier(S), w = Z.weakest(S); if (zephyrSel < 0 || zephyrSel > 4) zephyrSel = w;
  const sel = zephyrSel, sp = Z.spirits[sel], lv = Z.level(S, sel), g = Z.gate(S, sel), full = lv >= Z.maxLv;
  let k = 0;
  const pic = `<img class="spr-big" src="${artPath('zephyr-' + sp.id)}" alt="${sp.name}">${Z.storm() ? '<p class="twg-count spr-t">Storm: Gale Ridge pays double</p>' : ''}` + Z.spirits.map((x, i) => i === sel ? '' : kitThing(gmlImg('zephyr-' + x.id), x.name, 'Lv. ' + Z.level(S, i), ...ZEPHYR_AT[k++], `zephyrPick(${i})`, { mk: !Z.stepWhy(S, i) })).join('');
  const songs = `<div class="spr-3">${sp.songs.map((x, j) => { const on = Z.songOn(S, sel, j); return `<button class="twg-t kit-sq${on ? '' : ' shut'}" style="--rarity:${on ? '#e0a33a' : '#a99cc4'}" aria-label="${x.name}" onclick="zephyrSong(${sel},${j})">${denPlain}${gmlCell('zephyr-songs', 5, 1, sel)}${on ? '' : `<b>${Z.songAt[j]}</b>`}</button>`; }).join('')}</div>`;
  kitRoom({ id: 'zeph', title: 'Zephyr Choir', bg: 'zephyr-bg', back: 'zephyrBack()', mats: ['zphEssence', 'zphCrystal'], pic,
    frame: [full ? kitHead(sp.name, 'Lv. ' + lv) : g ? kitHead(sp.name, 'Lv. ' + lv, 'up to ' + Z.cap(Z.breaks(S, sel) + 1)) : kitHead(sp.name, 'Lv. ' + lv, lv + 1), g || full ? kitStats(Z.spiritStats(sel, lv)) : kitStats(Z.spiritStats(sel, lv), Z.spiritStats(sel, lv + 1)), songs,
      `<div role="button" onclick="zephyrHarmony()">${h >= Z.maxLv ? kitLine(wico('friends'), 'Harmony ' + t, 0, 0) : kitLine(wico('friends'), `Harmony ${t}`, h - t * Z.tierStep, Z.tierStep)}</div>`,
      full ? '<p class="gml-line">The highest level</p>' : kitPay(g ? 'zphCrystal' : 'zphEssence', g || Z.need(lv), g ? 'Break through' : 'Raise', 'zephyrStep()', Z.due(S) ? gmlSide(wico('friends'), 'Raise all', 'zephyrEven()') : '')],
    bar: [['horn', 'Choir', 'showZephyrRoom()', 0, 1], ['friends', 'Harmony', 'zephyrHarmony()'], kitDun('zephyr', 'Ridge')],
    steps: [[bagIcon('zphEssence'), 'Feed the spirits', 'Breeze Essence, one level a time.'], [gmlImg('zephyr-fox'), 'Keep harmony', 'The lowest of the five counts.'], [gmlCell('zephyr-songs', 5, 1, 1), 'Learn songs', `At Lv. ${Z.songAt.join(' / ')}, for good.`]], foot: 'Saturday and Sunday Gale Ridge pays double.' });
}
function zephyrPick(i) { zephyrSel = i; showZephyrRoom(); }
function zephyrStep() { if (!kitUp(() => Zephyr.step(S, zephyrSel), showZephyrRoom)) toast(Zephyr.stepWhy(S, zephyrSel) || 'Nothing to do'); }
function zephyrEven() { if (!kitUp(() => Zephyr.even(S), showZephyrRoom)) toast(Zephyr.stepWhy(S, Zephyr.weakest(S)) || 'Nothing to do'); }
function zephyrSong(i, k) {
  const sp = Zephyr.spirits[i], g = sp.songs[k], on = Zephyr.songOn(S, i, k);
  popup(`<div class="ghl-got gqs-p spr-w"><h2>${g.name}</h2><div class="gqs-s"><span class="twg-t" style="--rarity:${on ? '#e0a33a' : '#a99cc4'}">${gmlCell('zephyr-songs', 5, 1, i)}</span></div><p><b>${kitFx(g.fx)}</b>, for good</p><p>${on ? sp.name + ' sings it.' : `${sp.name} sings it from Lv. ${Zephyr.songAt[k]}.`}</p></div>`);
}
function zephyrHarmony() {
  const Z = Zephyr, t = Z.tier(S), h = Z.harmony(S), zero = Object.fromEntries(Object.keys(Z.harmonyPer).map(k => [k, 0]));
  popup(`<div class="ghl-got gqs-p spr-w"><h2>Harmony ${t}</h2>${h < Z.maxLv ? kitStats({ ...zero, ...Z.harmonyStats(t) }, Z.harmonyStats(t + 1)) : kitStats(Z.harmonyStats(t))}<p>${h < Z.maxLv ? `When all five have Lv. ${(t + 1) * Z.tierStep}. The weakest now: <b>${Z.spirits[Z.weakest(S)].name} Lv. ${h}</b>` : 'The choir is complete.'}</p></div>`);
}
