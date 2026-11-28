'use strict';
// Material Dungeons (user 2026-11-28, eleven photos of the reference's Gameplay -> Material: one dungeon per system,
// four difficulties each, three stars, Dungeon Raid / Double Sweep / Auto Sweep, 2 attempts a day, extra times).
// Own names and wording. Each dungeon pays the upgrade material of ONE companion slot (Elf, Mount, Cloak, Back,
// Footprint, Tail); `improveCompanion` (gear-data.js) spends it. Pure rules first, UI below MATDUN_UI.
// All numbers are placeholders.
const MatDun = {
  list: [
    { id: 'mount', comp: 'mount', mat: 'matMount', name: 'Mount Dungeon', what: 'Mount', open: [20, 40, 60, 80] },
    { id: 'elf', comp: 'elf', mat: 'matElf', name: 'Elf Dungeon', what: 'Elf', open: [25, 45, 65, 90] },
    { id: 'cloak', comp: 'cloak', mat: 'matCloak', name: 'Cloak Dungeon', what: 'Cloak', open: [30, 50, 75, 100] },
    { id: 'back', comp: 'back', mat: 'matBack', name: 'Satchel Dungeon', what: 'Back Accessory', open: [35, 55, 80, 110] },
    { id: 'footprint', comp: 'footprint', mat: 'matFootprint', name: 'Starstep Dungeon', what: 'Footprint', open: [40, 60, 90, 120] },
    { id: 'tail', comp: 'tail', mat: 'matTail', name: 'Plume Dungeon', what: 'Tail', open: [45, 70, 100, 130] }
  ],
  diffs: ['Hard', 'Elite', 'Nightmare', 'Hell'],
  free: 2, buyMax: 3, buyPrice: 30,          // attempts a UTC day, extra attempts a day, prisms each
  doublePrice: 500,                           // Moon Pearls for a Double Sweep (x3)
  sweepMul: 2, doubleMul: 3,
  starAt: [1, 1.25, 1.6],                     // power / need for 1, 2, 3 stars
  need(id, diff) { const i = this.list.findIndex(d => d.id === id); return Math.round(2000 * (1 + .15 * i) * [1, 1.8, 3, 5][diff]); },
  loot(diff) { return { mat: [6, 10, 16, 24][diff], gold: [2000, 4000, 7000, 11000][diff], exp1: diff + 1 }; },
  get(id) { return this.list.find(d => d.id === id); },
  day(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  state(s, now = Date.now()) {
    const v = s.matdun && typeof s.matdun === 'object' ? s.matdun : {};
    if (v.day !== this.day(now)) { v.day = this.day(now); v.used = {}; v.bought = {}; }
    v.used ??= {}; v.bought ??= {}; v.stars ??= {};
    s.matdun = v; return v;
  },
  left(s, id, now) { const v = this.state(s, now); return this.free + (v.bought[id] || 0) - (v.used[id] || 0); },
  stars(s, id, diff) { return this.state(s).stars[id]?.[diff] || 0; },
  unlocked(id, diff, lv) { return lv >= this.get(id).open[diff]; },
  starsFor(power, need) { let n = 0; for (const k of this.starAt) if (power >= need * k) n++; return n; },
  buy(s, id, now) {
    const v = this.state(s, now); if ((v.bought[id] || 0) >= this.buyMax || (s.scales || 0) < this.buyPrice) return false;
    s.scales -= this.buyPrice; v.bought[id] = (v.bought[id] || 0) + 1; return true;
  },
  pay(s, id, diff, mul) {
    const d = this.get(id), l = this.loot(diff), g = WonderGear;
    g.bagAdd(s, d.mat, l.mat * mul); g.bagAdd(s, 'exp1', l.exp1 * mul); s.gold = (s.gold || 0) + l.gold * mul;
    return { mat: d.mat, n: l.mat * mul, gold: l.gold * mul, exp1: l.exp1 * mul, mul };
  },
  // Dungeon Raid: a fight while the difficulty is below 3 stars (power decides the stars; 0 stars = lost, the attempt
  // is kept), a 2x sweep once it has 3 stars.
  raid(s, id, diff, power, lv, now) {
    if (!this.get(id) || !this.unlocked(id, diff, lv) || this.left(s, id, now) < 1) return null;
    const v = this.state(s, now), had = this.stars(s, id, diff);
    if (had >= 3) { v.used[id] = (v.used[id] || 0) + 1; return { win: true, sweep: true, stars: 3, ...this.pay(s, id, diff, this.sweepMul) }; }
    const got = this.starsFor(power, this.need(id, diff));
    if (!got) return { win: false, stars: 0 };
    v.used[id] = (v.used[id] || 0) + 1; (v.stars[id] ??= [0, 0, 0, 0])[diff] = Math.max(had, got);
    return { win: true, sweep: false, stars: got, first: !had, ...this.pay(s, id, diff, 1) };
  },
  double(s, id, diff, lv, now) {
    if (!this.get(id) || !this.unlocked(id, diff, lv) || this.stars(s, id, diff) < 3 || this.left(s, id, now) < 1 || (s.pearls || 0) < this.doublePrice) return null;
    const v = this.state(s, now); s.pearls -= this.doublePrice; v.used[id] = (v.used[id] || 0) + 1;
    return { win: true, sweep: true, stars: 3, ...this.pay(s, id, diff, this.doubleMul) };
  },
  // Auto Sweep: every dungeon's best 3-star difficulty, all attempts left, 2x each.
  autoSweep(s, lv, now) {
    const out = [];
    for (const d of this.list) {
      let best = -1; for (let i = 3; i >= 0; i--) if (this.stars(s, d.id, i) >= 3 && this.unlocked(d.id, i, lv)) { best = i; break; }
      while (best >= 0 && this.left(s, d.id, now) > 0) out.push({ id: d.id, ...this.raid(s, d.id, best, 0, lv, now) });
    }
    return out;
  },
  due(s, lv, now) { return this.list.some(d => this.left(s, d.id, now) > 0 && d.open[0] <= lv); },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v) || typeof v.day !== 'string') return false;
    const ids = new Set(this.list.map(d => d.id)), num = (o, max) => o === undefined || (o && typeof o === 'object' && !Array.isArray(o) && Object.entries(o).every(([k, n]) => ids.has(k) && Number.isInteger(n) && n >= 0 && n <= max));
    return num(v.used, 99) && num(v.bought, this.buyMax) && (v.stars === undefined || (v.stars && typeof v.stars === 'object' && Object.entries(v.stars).every(([k, a]) => ids.has(k) && Array.isArray(a) && a.length === 4 && a.every(n => Number.isInteger(n) && n >= 0 && n <= 3))));
  }
};
if (typeof globalThis !== 'undefined') globalThis.MatDun = MatDun;

// MATDUN_UI ---------------------------------------------------------------------------------------------------------
let matPick = 'mount', matDiff = 0;
const MD_COLORS = ['#4a8cf0', '#a35ee8', '#f0b52a', '#f06a3a'];
function matArt(d) {
  if (typeof companionIcon !== 'function') return '';
  const id = d.comp === 'mount' ? (typeof chosenMount === 'function' ? chosenMount().id : 'silver-tabby') : WonderGear.companionSkin(S, d.comp).id;
  return companionIcon(d.comp, id);
}
function matDunRoom(tabs) {
  if (typeof bagArtVars === 'function') bagArtVars();
  const d = MatDun.get(matPick) || MatDun.list[0], lv = level(), v = MatDun.state(S), power = stats().power;
  if (!MatDun.unlocked(d.id, matDiff, lv)) { let i = 3; while (i > 0 && !MatDun.unlocked(d.id, i, lv)) i--; matDiff = i; }
  const cards = MatDun.diffs.map((name, i) => {
    const open = MatDun.unlocked(d.id, i, lv), st = MatDun.stars(S, d.id, i);
    return `<button class="md-card ${i === matDiff ? 'on' : ''} ${open ? '' : 'locked'}" style="--md:${MD_COLORS[i]}" onclick="matDiff=${i};cityGameplay()">${denPlain}
      <span class="md-disc">${bagIcon(d.mat)}</span><span class="md-txt"><small>${d.name} (${name})</small><b>${open ? 'Power ' + fmt(MatDun.need(d.id, i)) : 'Unlocks at Lv. ' + d.open[i]}</b></span>
      <span class="md-stars">${[0, 1, 2].map(k => `<i class="${k < st ? 'on' : ''}">★</i>`).join('')}</span></button>`;
  }).join('');
  const l = MatDun.loot(matDiff), three = MatDun.stars(S, d.id, matDiff) >= 3, left = MatDun.left(S, d.id), open = MatDun.unlocked(d.id, matDiff, lv);
  const tile = (icon, n, name) => `<span class="md-loot" title="${esc(name)}">${icon}<b>${fmt(n)}</b></span>`;
  const loot = tile(bagIcon(d.mat), l.mat, WonderGear.bagItemById[d.mat].name) + tile(uiIcon('gold'), l.gold, 'Gold') + tile(bagIcon('exp1'), l.exp1, 'Dew of Wisdom');
  const strip = MatDun.list.map(x => `<button class="${x.id === d.id ? 'on' : ''}" onclick="matPick='${x.id}';matDiff=0;cityGameplay()">${denPlain}${x.name.replace(' Dungeon', '')}${MatDun.left(S, x.id) > 0 && x.open[0] <= lv ? '<em></em>' : ''}</button>`).join('') + `<button onclick="matPick='realms';cityGameplay()">${denPlain}Realms</button>`;
  return `<div class="md-room">
    <div class="md-banner"><img src="${matArt(d)}" alt=""><h2>${d.name}</h2><p>Plenty of ${d.what} upgrade materials!</p></div>
    <div class="md-cards">${cards}</div>
    <div class="md-info"><p><b>Recommended Power: <em class="${power >= MatDun.need(d.id, matDiff) ? 'ok' : 'low'}">${fmt(MatDun.need(d.id, matDiff))}</em></b> <small>3 stars unlock the 2× sweep</small></p><div class="md-loots">${loot}</div></div>
    <div class="md-act"><button class="md-auto" onclick="matAuto()">${denPlain}<i>⟳</i><small>Auto Sweep</small></button>
      <div class="md-go"><button class="md-raid" ${open ? '' : 'disabled'} onclick="matRaid()">${denPlain}${three ? '<em>2×</em>' : ''}Dungeon Raid</button><small>${left > 0 ? 'Free' : 'No attempts'}</small></div>
      <div class="md-go"><button class="md-raid dbl" ${three && open ? '' : 'disabled'} onclick="matDouble()">${denPlain}<em>3×</em>Double Sweep</button><small>${typeof pearlIcon === 'function' ? pearlIcon() : ''}${fmt(MatDun.doublePrice)}</small></div>
      <div class="md-att"><small>Attempts</small><b class="${left > 0 ? '' : 'no'}">${Math.max(0, left)}/${MatDun.free + (v.bought[d.id] || 0)}</b><button onclick="matBuyPop()">${denPlain}+</button><small>Extra ${v.bought[d.id] || 0}/${MatDun.buyMax}</small></div></div>
    <div class="md-strip">${strip}</div>${tabs}</div>`;
}
function matShow(title, res, d) {
  const g = WonderGear, item = g.bagItemById[res.mat];
  resultShow({ win: true, title, kicker: d.name + ' · ' + MatDun.diffs[matDiff], stars: res.stars,
    body: `<div class="bag-gains">${bagGain({ kind: 'item', id: res.mat, n: res.n })}${bagGain({ kind: 'gold', n: res.gold })}${bagGain({ kind: 'item', id: 'exp1', n: res.exp1 })}</div>${res.mul > 1 ? `<p>${res.mul}× sweep</p>` : ''}<p>${esc(item.name)} upgrades your ${d.what} in the Companion room.</p>`,
    buttons: [['Companion', 'violet', `resultClose();companionKey='${d.comp}';go('cityCompanion')`], ['OK', 'gold', 'resultClose();cityGameplay()']] });
}
function matRaid() {
  const d = MatDun.get(matPick); if (!d) return;
  if (MatDun.left(S, d.id) < 1) return matBuyPop();
  const res = MatDun.raid(S, d.id, matDiff, stats().power, level()); if (!res) return;
  if (!res.win) { toast('Too strong for now: Recommended Power ' + fmt(MatDun.need(d.id, matDiff)) + '. The attempt is kept.'); return; }
  if (typeof trailTick === 'function') trailTick('matdun');
  save(); cityGameplay(); matShow(res.sweep ? 'Swept!' : res.first ? 'Cleared!' : 'Victory!', res, d);
}
function matDouble() {
  const d = MatDun.get(matPick); if (!d) return;
  if (MatDun.left(S, d.id) < 1) return matBuyPop();
  if ((S.pearls || 0) < MatDun.doublePrice) return toast('Double Sweep needs ' + fmt(MatDun.doublePrice) + ' Moon Pearls');
  const res = MatDun.double(S, d.id, matDiff, level()); if (!res) return;
  save(); cityGameplay(); matShow('Double Sweep!', res, d);
}
function matAuto() {
  const all = MatDun.autoSweep(S, level());
  if (!all.length) return toast('Clear a difficulty with 3 stars first: Auto Sweep then uses all attempts left');
  const sum = {}; let gold = 0, exp1 = 0;
  for (const r of all) { sum[r.mat] = (sum[r.mat] || 0) + r.n; gold += r.gold; exp1 += r.exp1; }
  save(); cityGameplay();
  resultShow({ win: true, title: 'Auto Sweep', kicker: all.length + ' sweeps', stars: null,
    body: `<div class="bag-gains">${Object.entries(sum).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('')}${bagGain({ kind: 'gold', n: gold })}${bagGain({ kind: 'item', id: 'exp1', n: exp1 })}</div>`,
    buttons: [['OK', 'gold', 'resultClose()']] });
}
function matBuyPop() {
  const d = MatDun.get(matPick), v = MatDun.state(S), b = v.bought[d.id] || 0;
  popup(`<div class="md-pop"><h2>Extra attempts</h2><p>${d.name}: ${Math.max(0, MatDun.left(S, d.id))} left today. Buy up to ${MatDun.buyMax} more a day (${b}/${MatDun.buyMax} bought).</p>
    <div class="den-actions"><button class="den-gold" ${b >= MatDun.buyMax || (S.scales || 0) < MatDun.buyPrice ? 'disabled' : ''} onclick="matBuy()">${denPlain}+1 · ${MatDun.buyPrice} prisms</button></div></div>`);
}
function matBuy() { if (!MatDun.buy(S, matPick)) return toast('Not enough prisms or no extra attempts left today'); save(); $('#modal').close(); cityGameplay(); }
