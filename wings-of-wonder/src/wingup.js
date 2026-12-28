'use strict';
// Wing Ascension (2026-12-02): every owned fashion wing (`fashion-wing-N` in S.reinaFashion.wingSkins / wingSkin) has
// a level 0-50 and stars 0-5. A level takes Wing Plumes (Skyplume Spire, the seventh Material Dungeon) and gold; a star
// needs the wing at level 10 / 20 / 30 / 40 / 50 and takes Starlight Quills (a rarer drop of the same dungeon) and gold.
// Each level adds ATK and HP by the wing's rarity (SR / SSR / UR = exclusive and gacha wings); each star adds a share of
// that wing's own level stats. ALL owned wings count, worn or not (`WingUp.bonus` in `stats()`, gear-data.js).
// Optional save `S.wingup {lv:{id:n}, st:{id:n}}` (`WingUp.valid`). Rules first (pure), UI below WINGUP_UI.
// All numbers are placeholders.
const WingUp = {
  maxLv: 50, maxSt: 5,
  starLv: [10, 20, 30, 40, 50],            // level the wing needs for star 1 ... 5
  perLv: { attack: 10, health: 120 },      // stats a level adds to an SR wing
  rarMul: { sr: 1, ssr: 1.5, ur: 2.2 },
  rarName: { sr: 'SR', ssr: 'SSR', ur: 'UR' },
  starPct: 12,                             // each star: +12% of that wing's level stats
  plume: 'wingPlume', quill: 'wingQuill',
  // cost of the level lv -> lv+1, of the star st -> st+1
  lvCost(lv) { return { plume: 2 + Math.floor(lv / 5), gold: 1000 + 500 * lv }; },
  starCost(st) { return { quill: [3, 6, 10, 15, 22][st], gold: [20000, 40000, 70000, 110000, 160000][st] }; },
  num(id) { const m = typeof id === 'string' && id.match(/^fashion-wing-([1-9]\d?)$/); return m ? +m[1] : 0; },
  rarity(id) { const n = this.num(id); return n === 40 || n === 41 || n === 46 || n === 47 ? 'sr' : n >= 21 ? 'ur' : n >= 11 ? 'ssr' : 'sr'; },
  owned(s) {
    const f = s?.reinaFashion || {}, list = [...(Array.isArray(f.wingSkins) ? f.wingSkins : []), f.wingSkin];
    return [...new Set(list.filter(id => this.num(id)))].sort((a, b) => this.num(a) - this.num(b));
  },
  level(s, id) { const n = s?.wingup?.lv?.[id]; return Number.isInteger(n) && n > 0 ? Math.min(n, this.maxLv) : 0; },
  stars(s, id) { const n = s?.wingup?.st?.[id]; return Number.isInteger(n) && n > 0 ? Math.min(n, this.maxSt) : 0; },
  // stats of one wing at (lv, st); defaults to what the save holds
  stats(s, id, lv = this.level(s, id), st = this.stars(s, id)) {
    const m = this.rarMul[this.rarity(id)] * (1 + st * this.starPct / 100), out = {};
    for (const [k, v] of Object.entries(this.perLv)) out[k] = Math.round(v * lv * m);
    return out;
  },
  bonus(s) {
    const b = {};
    for (const id of this.owned(s)) for (const [k, n] of Object.entries(this.stats(s, id))) if (n) b[k] = (b[k] || 0) + n;
    return b;
  },
  have(s, item) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, item) : 0; },
  // '' when the action can be done now, otherwise why not. kind 'lv' | 'st'
  why(s, id, kind) {
    if (!this.num(id)) return 'Unknown wing.';
    if (!this.owned(s).includes(id)) return 'Get these wings in Fashion first.';
    const lv = this.level(s, id), st = this.stars(s, id);
    if (kind === 'st') {
      if (st >= this.maxSt) return 'All stars lit.';
      if (lv < this.starLv[st]) return 'Reach Lv. ' + this.starLv[st] + ' first.';
      const c = this.starCost(st);
      if (this.have(s, this.quill) < c.quill) return 'Not enough Starlight Quills.';
      if ((s.gold || 0) < c.gold) return 'Not enough gold.';
      return '';
    }
    if (lv >= this.maxLv) return 'Highest level reached.';
    const c = this.lvCost(lv);
    if (this.have(s, this.plume) < c.plume) return 'Not enough Wing Plumes.';
    if ((s.gold || 0) < c.gold) return 'Not enough gold.';
    return '';
  },
  data(s) {
    const v = s.wingup && typeof s.wingup === 'object' && !Array.isArray(s.wingup) ? s.wingup : {};
    v.lv = v.lv && typeof v.lv === 'object' ? v.lv : {};
    v.st = v.st && typeof v.st === 'object' ? v.st : {};
    s.wingup = v; return v;
  },
  // up to `times` levels while plumes and gold last; returns the levels gained
  levelUp(s, id, times = 1) {
    let n = 0;
    while (n < times && !this.why(s, id, 'lv')) {
      const c = this.lvCost(this.level(s, id));
      globalThis.WonderGear.bagTake(s, this.plume, c.plume); s.gold -= c.gold;
      this.data(s).lv[id] = this.level(s, id) + 1; n++;
    }
    return n;
  },
  starUp(s, id) {
    if (this.why(s, id, 'st')) return false;
    const c = this.starCost(this.stars(s, id));
    globalThis.WonderGear.bagTake(s, this.quill, c.quill); s.gold -= c.gold;
    this.data(s).st[id] = this.stars(s, id) + 1;
    return true;
  },
  can(s, id) { return !this.why(s, id, 'lv') || !this.why(s, id, 'st'); },
  first(s) { return this.owned(s).find(id => this.can(s, id)) || ''; },
  due(s) { try { return !!this.first(s); } catch { return false; } },
  valid(v, s) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const own = s ? this.owned(s) : null;
    const map = (o, max) => o === undefined || (o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([id, n]) => this.num(id) && (!own || own.includes(id)) && Number.isInteger(n) && n >= 0 && n <= max));
    if (!map(v.lv, this.maxLv) || !map(v.st, this.maxSt)) return false;
    // a star needs its level
    return Object.entries(v.st || {}).every(([id, n]) => !n || (v.lv?.[id] || 0) >= this.starLv[n - 1]);
  }
};
if (typeof globalThis !== 'undefined') globalThis.WingUp = WingUp;

// ---------------------------------------------------------------------------------------------------- WINGUP_UI
// Fashion -> Wings: the panel of an owned wing has "Ascend" (red dot when something can be done), which opens the light
// pop-up `wingUpPop(id)`. Home Power Up "Wing Ascension" and the two bag items open it through `wingUpOpen()`.
function wingUpOpen(id) {
  id = id || WingUp.first(S) || (WingUp.owned(S).includes(S.reinaFashion?.wingSkin) ? S.reinaFashion.wingSkin : WingUp.owned(S)[0]) || '';
  go('fashion'); changeFashionTab('Wings');
  if (!id) { toast('Get a pair of wings in Fashion first: then they can ascend'); return; }
  wingPreview = id; reinaAtelier(); wingUpPop(id);
}
function wingUpButton(id) {
  if (!WingUp.owned(S).includes(id)) return '';
  return `<button class="fx-btn alt wu-asc" onclick="wingUpPop('${id}')">${denPlain}Ascend · Lv.${WingUp.level(S, id)} ★${WingUp.stars(S, id)}${WingUp.can(S, id) ? '<i class="wu-dot"></i>' : ''}</button>`;
}
function wingUpPop(id) {
  const w = typeof fashionWing === 'function' ? fashionWing(id) : { name: id }, lv = WingUp.level(S, id), st = WingUp.stars(S, id), r = WingUp.rarity(id);
  const now = WingUp.stats(S, id), nextLv = lv < WingUp.maxLv ? WingUp.stats(S, id, lv + 1, st) : null, nextSt = st < WingUp.maxSt ? WingUp.stats(S, id, lv, st + 1) : null;
  const row = (label, k) => `<li><span>${label}</span><b>+${fmt(now[k])}</b>${nextLv ? `<em>→ +${fmt(nextLv[k])}</em>` : '<em class="max">Max</em>'}</li>`;
  const short = n => n >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : n >= 10000 ? Math.round(n / 1000) + 'k' : fmt(n);
  const tile = (icon, have, need, name) => `<span class="wu-tile${have < need ? ' low' : ''}" title="${esc(name)}">${icon}<small><b>${short(have)}</b>/${short(need)}</small></span>`;
  const gold = n => tile(uiIcon('gold'), S.gold || 0, n, 'Gold');
  const lc = lv < WingUp.maxLv ? WingUp.lvCost(lv) : null, sc = st < WingUp.maxSt ? WingUp.starCost(st) : null;
  const whyL = WingUp.why(S, id, 'lv'), whyS = WingUp.why(S, id, 'st');
  const total = WingUp.bonus(S), owned = WingUp.owned(S);
  const lvSec = lc ? `<div class="wu-sec"><h3>Level up <small>Lv. ${lv} → ${lv + 1}</small></h3><div class="wu-cost">${tile(bagIcon(WingUp.plume), WingUp.have(S, WingUp.plume), lc.plume, 'Wing Plume')}${gold(lc.gold)}</div>
      <div class="wu-btns"><button class="den-gold" ${whyL ? 'disabled' : ''} onclick="wingUpGo('${id}',1)">${denPlain}Upgrade</button><button class="den-gold" ${whyL ? 'disabled' : ''} onclick="wingUpGo('${id}',10)">${denPlain}×10</button></div>${whyL ? `<p class="wu-why">${whyL}</p>` : ''}</div>`
    : '<div class="wu-sec"><h3>Level up</h3><p class="wu-why ok">Highest level reached</p></div>';
  const stSec = sc ? `<div class="wu-sec"><h3>Star-up <small>★${st} → ★${st + 1} · needs Lv. ${WingUp.starLv[st]}</small></h3><div class="wu-cost">${tile(bagIcon(WingUp.quill), WingUp.have(S, WingUp.quill), sc.quill, 'Starlight Quill')}${gold(sc.gold)}</div>
      <div class="wu-btns"><button class="den-gold" ${whyS ? 'disabled' : ''} onclick="wingUpStar('${id}')">${denPlain}Star-up</button></div>${whyS ? `<p class="wu-why">${whyS}</p>` : `<p class="wu-why ok">Stars: +${WingUp.starPct * (st + 1)}% of this wing's stats → ATK +${fmt(nextSt.attack)}, HP +${fmt(nextSt.health)}</p>`}</div>`
    : '<div class="wu-sec"><h3>Star-up</h3><p class="wu-why ok">All five stars lit</p></div>';
  popup(`<div class="wu-pop"><h2>Wing Ascension</h2>
    <div class="wu-head"><span class="wu-pic r-${r}"><img src="${artPath(w.id || id)}" alt=""></span><div><b>${esc(w.name || id)}</b><em class="wu-rar r-${r}">${WingUp.rarName[r]}</em>
      <small>Lv. <b>${lv}</b> / ${WingUp.maxLv}</small><span class="wu-stars">${[0, 1, 2, 3, 4].map(k => `<i class="${k < st ? 'on' : ''}">★</i>`).join('')}</span></div></div>
    <ul class="wu-stats">${row('ATK', 'attack')}${row('HP', 'health')}</ul>
    <div class="wu-secs">${lvSec}${stSec}</div>
    <p class="wu-total">All ${owned.length} owned wing${owned.length === 1 ? '' : 's'} together: ATK <b>+${fmt(total.attack || 0)}</b> · HP <b>+${fmt(total.health || 0)}</b>, worn or not.</p>
    <div class="den-actions"><button class="den-gold wu-get" onclick="wingUpGet()">${denPlain}Get Wing Plumes</button></div></div>`);
  $('#modal').classList.add('bw-pop', 'sk-pop');
}
function wingUpAfter(id) { save(); if (screen === 'fashion' && fashionCategory === 'Wings') reinaAtelier(); wingUpPop(id); }
function wingUpGo(id, n) {
  const k = WingUp.levelUp(S, id, n);
  if (!k) { toast(WingUp.why(S, id, 'lv') || 'Cannot level up now'); return; }
  toast('Wings Lv. ' + WingUp.level(S, id) + (k > 1 ? ' (+' + k + ')' : '')); wingUpAfter(id);
}
function wingUpStar(id) {
  if (!WingUp.starUp(S, id)) { toast(WingUp.why(S, id, 'st') || 'Cannot star up now'); return; }
  toast('★' + WingUp.stars(S, id) + ' lit'); wingUpAfter(id);
}
function wingUpGet() { $('#modal').close(); go('cityGameplay'); playSection = 0; matPick = 'wing'; matDiff = -1; cityGameplay(); }
