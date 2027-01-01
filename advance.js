'use strict';
// Rank Advance (2026-12-07): user photos of the reference's class advancement (R15 / R16 at Lv. 850 / 900: three phases,
// Phase 1 four conditions each activated by hand, Phase 2 ten marks with "Quick Activate", Phase 3 a Trial boss with CP,
// rewards = an outfit + a rank title item, "Next turn" column Equip / Wings / Starforge = better drops after advancing,
// "Class Advancement Stats Bonus" pop-up, home bar "Advance to R16" with level progress). Own names, art and numbers.
// Rules first (pure), UI below ADVANCE_UI. Twenty ranks R1-R20 (`levels`). The rank title of the highest rank reached
// counts (stats replace the lower title), the rank stats and every mark add up. Drops: each rank reached multiplies
// three guardian rare-drop groups (`drops`, `dropMul` read in gear-data bossLoot). Optional save
// `S.advance {r, c, m, best}` (`Advance.valid`): r ranks completed, c = Phase 1 rows activated (bit mask), m marks
// of the current rank, best = best % of the trial boss's HP. All numbers are placeholders.
const Advance = {
  max: 28,
  // our own ladder (2026-12-28): 28 ranks at uneven steps
  levels: [90, 135, 185, 230, 280, 330, 380, 435, 485, 535, 590, 640, 695, 745, 790, 845, 895, 945, 995, 1050, 1105, 1155, 1210, 1265, 1320, 1375, 1430, 1485],
  titles: ['Dawn Initiate', 'Leaf Scout', 'Grove Ranger', 'Brook Seeker', 'Moss Warden', 'Ember Adept', 'Gale Rider', 'Frost Vanguard',
    'Thunder Herald', 'Moonblade', 'Sunlance', 'Starward Knight', 'Skyborne Champion', 'Wyrmcrest Hero', 'Aether Warden',
    'Celestial Paragon', 'Eclipse Sovereign', 'Astral Monarch', 'Eternal Seraph', 'Wonderborn Legend', 'Dawnfire Exarch',
    'Tidecaller Saint', 'Stormcrown Regent', 'Moonveil Oracle', 'Sunspire Ascendant', 'Voidwalker Lord', 'Everbloom Empyrean', 'Wonder Eternal'],
  // one rank's worth of stats; rank r totals r units, the ten marks of rank r add `markShare` x r units, a title 4 x r units
  unit: { attack: 24, health: 480, penetration: 12, defense: 12, accuracy: .03, dodge: .03, elementalAttack: 6, elementalDefense: 6 },
  markShare: .04, marks: 10, titleMul: 4, rowShare: .1,
  rankPct: 1, // every rank also ATK% / HP Bonus / DEF Bonus +1 (2026-12-13: the flat units alone were ~4% of power at R13)
  // a Phase 1 row of rank r adds rowShare x r units when activated
  pct: new Set(['accuracy', 'dodge']),
  sigil: 'advSigil',
  markCost(r) { return { sigil: 1 + Math.floor(r / 3), gold: 4000 * r }; }, // r = the rank being earned (1-20)
  // Phase 1 rows: level, lead pet level, guardian tier beaten, power
  petNeed(r) { return Math.min(120, 3 + 4 * r); },
  tierNeed(r) { return Math.max(1, Math.floor(this.levels[r - 1] / 48)); }, // the tier that opens 50 levels before the rank
  // Power scale (2026-12-16): `cpF` of an on-curve player's power at the rank's level (WonderScale). Placeholders.
  cpF: .6,
  cpNeed(r) { return Math.round(WonderScale.power(this.levels[Math.max(0, Math.min(this.levels.length, r) - 1)]) * this.cpF); },
  bossCp(r) { return Math.round(this.cpNeed(r) * 1.15); },
  bossArt(r) { return 'guardian-t' + Math.min(31, 6 + r); },
  bossCount(r) { return 12 + 9 * (r - 1); }, // guardian wins of that tier or higher
  // rank outfit (worn at once when earned): Reina gets a theme gown, a painted class one of its looks (`heroLooks`)
  gowns: ['thmeadow', 'thcandy', 'thbunny', 'thteaparty', 'thlibrary', 'thsnowfall', 'thoasis', 'thtropic', 'thpapillon', 'thkitty', 'thsakura', 'thcarnival', 'thlotus', 'thmelody', 'thknight', 'thstorm', 'thgem', 'thnorthlight', 'thgothic', 'throyal'],
  // rewards for advancing to rank r (besides the title): bag items
  reward(r) { return [['chest3', 1 + Math.floor(r / 5)], [this.sigil, 3 + r], ['ascendShard', 2 + Math.floor(r / 2)]]; },
  // "Next rank" column: each rank reached adds `step` to the chance of these guardian rare drops (x (1 + step x ranks))
  drops: [
    { id: 'equip', name: 'Equip', items: ['setStar', 'setMoon', 'setSun'], what: 'Star / Moon / Sun Set Stones', icon: 'setMoon', step: .05 },
    { id: 'wings', name: 'Wings', items: ['wsDuskmoth', 'wsPolar'], what: 'Shards of Duskmoth and Polar Plume', icon: 'wsDuskmoth', step: .05 },
    { id: 'soul', name: 'Starforge', items: ['sfKey', 'sfTome'], what: 'Shards of Duskwing Key and Verdant Psalm', icon: 'sfKey', step: .05 }
  ],
  // two more "Next rank" lines (user photos at Lv. 122): pet level cap and skill damage
  // systems a rank opens (shown as the last "Next rank" line of that rank; gates in talents.js / mind.js `rankNeed`)
  unlocks: {
    7: { name: 'Talents', icon: 'enchantScroll', text: 'unlock the <em>Star Talents</em> system (a talent point a level)' },
    17: { name: 'Dreamlight', icon: 'mindChest', text: 'unlock the <em>Dreamlight</em> system (nine dream slots)' }
  },
  petCapStep: 2,    // +2 to every pet's level cap a rank (`petCapOf` in gear-data)
  skillStep: .05,   // +5% damage of the class burst skill a rank (Celestial Arrow / Blade ..., `battleSkill` in world.js)
  petCap(s) { return this.petCapStep * this.rank(s); },
  skillMul(s) { return 1 + this.skillStep * this.rank(s); },
  lv(s) { return globalThis.WonderProgress ? globalThis.WonderProgress.level(s.xp || 0) : 1; },
  peek(s) { const v = s?.advance; return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; },
  data(s) {
    const v = this.peek(s);
    for (const k of ['r', 'c', 'm', 'best']) if (!Number.isInteger(v[k])) v[k] = 0;
    s.advance = v; return v;
  },
  rank(s) { const r = this.peek(s).r; return Number.isInteger(r) ? r : 0; },
  next(s) { return Math.min(this.max, this.rank(s) + 1); },
  done(s) { return this.rank(s) >= this.max; },
  phase(s) { if (this.done(s)) return 4; const v = this.peek(s); return (v.c | 0) !== 15 ? 1 : (v.m | 0) < this.marks ? 2 : 3; },
  round(k, v) { return this.pct.has(k) ? Math.round(v * 100) / 100 : Math.round(v); },
  scale(m) { const o = {}; for (const [k, v] of Object.entries(this.unit)) o[k] = this.round(k, v * m); return o; },
  rankStats(r) { return this.scale(r); },
  markStats(r, n) { return this.scale(this.markShare * r * n); },
  titleStats(r) { return r > 0 ? this.scale(this.titleMul * r) : {}; },
  bits(c) { let n = 0; for (let i = 0; i < 4; i++) if (c & (1 << i)) n++; return n; },
  // Phase 1 rows and marks of ranks already completed + those of the current rank
  marksUnits(s) {
    const r = this.rank(s), v = this.peek(s); let u = 0;
    for (let i = 1; i <= r; i++) u += (this.markShare * this.marks + this.rowShare * 4) * i;
    if (!this.done(s)) u += this.next(s) * (this.markShare * (v.m | 0) + this.rowShare * this.bits(v.c | 0));
    return u;
  },
  rowStats(r) { return this.scale(this.rowShare * r); },
  // what the Stats pop-up shows: ranks + marks (the title is apart)
  classStats(s) { return this.scale(this.rank(s) + this.marksUnits(s)); },
  bonus(s) {
    const b = {}, add = o => { for (const [k, v] of Object.entries(o)) b[k] = this.round(k, (b[k] || 0) + v); };
    add(this.classStats(s)); add(this.titleStats(this.rank(s)));
    const r = this.rank(s); if (r) add({ attackPercent: r * this.rankPct, healthPercent: r * this.rankPct, defensePercent: r * this.rankPct });
    for (const k of Object.keys(b)) if (!b[k]) delete b[k];
    return b;
  },
  cp(o) { return Math.round(((o.attack || 0) * 5 + (o.defense || 0) * 4 + (o.health || 0) / 3 + (o.penetration || 0) * 3 + ((o.accuracy || 0) + (o.dodge || 0)) * 300 + ((o.elementalAttack || 0) + (o.elementalDefense || 0)) * 3)*(globalThis.WonderScale?.mul||1)); },
  dropMul(s, id) { const d = this.drops.find(x => x.items.includes(id.replace(/Sh$/, ''))); return d ? 1 + d.step * this.rank(s) : 1; },
  // ---- Phase 1 ----
  // ctx: {lv, pet, tier, power} measured by the caller (UI / tests)
  rows(s, ctx) {
    const r = this.next(s);
    return [
      { id: 'lv', name: 'Level', text: 'Hero reaches Lv. ' + this.levels[r - 1], have: ctx.lv, need: this.levels[r - 1], go: 'adventure' },
      { id: 'pet', name: 'Pet', text: 'Lead pet reaches Lv. ' + this.petNeed(r), have: ctx.pet, need: this.petNeed(r), go: 'pet' },
      { id: 'boss', name: 'Boss', text: 'Defeat T' + this.tierNeed(r) + '+ guardians', have: typeof ctx.kills === 'function' ? ctx.kills(this.tierNeed(r)) : ctx.kills || 0, need: this.bossCount(r), go: 'boss' },
      { id: 'cp', name: 'CP', text: 'Reach a power of ' + this.cpNeed(r).toLocaleString('en-US'), have: ctx.power, need: this.cpNeed(r), go: 'power' }
    ];
  },
  activateWhy(s, i, ctx) {
    if (this.done(s)) return 'Top rank reached.';
    const row = this.rows(s, ctx)[i]; if (!row) return 'Unknown row.';
    if ((this.peek(s).c | 0) & (1 << i)) return 'Already activated.';
    if (row.have < row.need) return 'Not reached yet.';
    return '';
  },
  activate(s, i, ctx) { if (this.activateWhy(s, i, ctx)) return false; this.data(s).c |= 1 << i; return true; },
  activateAll(s, ctx) { let n = 0; for (let i = 0; i < 4; i++) if (this.activate(s, i, ctx)) n++; return n; },
  // ---- Phase 2 ----
  have(s, id) { return globalThis.WonderGear?.bagCount ? globalThis.WonderGear.bagCount(s, id) : 0; },
  markWhy(s) {
    if (this.phase(s) !== 2) return this.phase(s) === 1 ? 'Complete Phase 1 first.' : 'All marks are lit.';
    const c = this.markCost(this.next(s));
    if (this.have(s, this.sigil) < c.sigil) return 'Not enough Ascent Sigils.';
    if ((s.gold || 0) < c.gold) return 'Not enough gold.';
    return '';
  },
  markUp(s) { if (this.markWhy(s)) return false; const c = this.markCost(this.next(s)); globalThis.WonderGear.bagTake(s, this.sigil, c.sigil); s.gold -= c.gold; this.data(s).m++; return true; },
  quick(s) { let n = 0; while (this.markUp(s)) n++; return n; },
  // ---- Phase 3 ----
  // a trial: win when power >= the boss's CP; otherwise the share of its HP dealt is kept as best %
  trialWhy(s) { return this.phase(s) === 3 ? '' : this.done(s) ? 'Top rank reached.' : 'Light all ten marks first.'; },
  trial(s, power) {
    if (this.trialWhy(s)) return null;
    const r = this.next(s), cp = this.bossCp(r), v = this.data(s);
    if (power >= cp) {
      v.r = r; v.c = 0; v.m = 0; v.best = 0;
      for (const [id, n] of this.reward(r)) globalThis.WonderGear.bagAdd(s, id, n);
      return { win: true, rank: r, pct: 100, reward: this.reward(r), outfit: this.giveOutfit(s, r) };
    }
    const pct = Math.max(1, Math.min(99, Math.floor(power / cp * 100)));
    v.best = Math.max(v.best | 0, pct);
    return { win: false, rank: r, pct };
  },
  // Reina: the rank's gown, owned and worn; a painted class: the first look of its list it lacks, worn
  outfitOf(s, r) {
    const looks = globalThis.heroPainted && globalThis.heroPainted() && globalThis.heroLooks ? globalThis.heroLooks() : null;
    if (looks) { const own = new Set(s.hero?.owned || []), pick = looks.find((x, i) => i > 0 && !own.has(x.id)); return pick ? { id: pick.id, name: pick.name, hero: true } : null; }
    return { id: this.gowns[(r - 1) % this.gowns.length], gown: true };
  },
  giveOutfit(s, r) {
    const o = this.outfitOf(s, r); if (!o) return null;
    if (o.hero) { s.hero = s.hero || {}; s.hero.owned = [...new Set([...(s.hero.owned || []), o.id])]; s.hero.look = o.id; return o; }
    const id = o.id;
    s.costumes = s.costumes || { owned: [], equipped: {} }; s.costumes.owned = s.costumes.owned || []; s.costumes.equipped = s.costumes.equipped || {};
    if (!s.costumes.owned.includes(id)) s.costumes.owned.push(id);
    s.costumes.equipped.reina = id; s.reinaLayers = { ...(s.reinaLayers || {}), dress: id };
    s.reinaFashion = s.reinaFashion || { owned: 0, equipped: 0 }; s.reinaFashion.equipped |= 2;
    return { id, gown: true };
  },
  due(s, ctx) {
    try {
      if (this.done(s)) return false;
      const p = this.phase(s);
      if (p === 1) return this.rows(s, ctx).some((row, i) => !this.activateWhy(s, i, ctx));
      if (p === 2) return !this.markWhy(s);
      return ctx.power >= this.bossCp(this.next(s));
    } catch { return false; }
  },
  valid(v) {
    if (v === undefined) return true;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
    const int = (x, a, b) => x === undefined || Number.isInteger(x) && x >= a && x <= b;
    return int(v.r, 0, this.max) && int(v.c, 0, 15) && int(v.m, 0, this.marks) && int(v.best, 0, 100);
  }
};
if (typeof globalThis !== 'undefined') globalThis.Advance = Advance;

// ---------------------------------------------------------------------------------------------------- ADVANCE_UI
// Screen `advance` (light): hero on the ascension hall, the painted rank title over her, "Next rank" column left,
// rewards box, rank and the three phase nodes, Stats button, and a card for the current phase below.
let advFrom = 'home', advTip = -1;
function advanceOpen(from) { advFrom = from || 'home'; advTip = -1; go('advance'); }
function advanceBack() { go(advFrom === 'bag' ? 'cityBag' : 'home'); }
function advCtx() {
  let pet = 0, power = 0;
  try { for (const id of WonderGear.petTeam(S)) if (id) pet = Math.max(pet, WonderGear.petLevel(S, id) || 0); } catch {}
  try { power = WonderGear.stats(S).power || 0; } catch {}
  const kills = t => { let n = 0; try { const cl = S.adventure?.clears || {}; for (const d of (typeof DUNGEONS !== 'undefined' ? DUNGEONS : [])) if (d.tier >= t) n += cl[d.id] || 0; } catch {} return n; };
  return { lv: Advance.lv(S), pet, kills, power };
}
function advDue() { return typeof S !== 'undefined' && Advance.due(S, advCtx()); }
function advTitle(r, cls = '') {
  if (r < 1) return '';
  const i = r - 1;
  return `<div class="av-title ${cls}" role="img" aria-label="${esc(Advance.titles[i])}" style="--ax:${(i % 4) / 3 * 100}%;--ay:${Math.floor(i / 4) / 6 * 100}%;--marks:url('${artPath('advance-titles')}')"></div>`;
}
function advOutfitName(o) { return o.hero ? o.name : (typeof THEME_GOWNS !== 'undefined' && THEME_GOWNS[o.id.slice(2)]) || outfitCatalog[o.id]?.outfit || o.id; }
function advOutfitTile(r) {
  const o = Advance.outfitOf(S, r); if (!o) return '';
  const pic = o.hero ? `<img src="${artPath(heroArt('face', o.id))}" alt="">` : fxDressArt(`previewRegisteredDress('${o.id}')`, artPath('fit-icon-' + o.id));
  return `<span class="av-out" title="${esc(advOutfitName(o))}" onclick="toast('Rank outfit: ${esc(advOutfitName(o)).replace(/'/g, '')} · worn when you advance')">${pic}<em>SR</em></span>`;
}
// the hero as she will look in the rank's outfit (the reference shows the reward outfit on the stage)
function advPreview(r) {
  const o = Advance.outfitOf(S, r);
  try {
    if (o && o.hero) return artPath(heroArt('look', o.id));
    if (o && o.gown) return registeredLookPath(fittedDressId(o.id), undefined, S.atelier?.weapon || ((S.reinaFashion?.equipped & 4) ? 12 : 13), fashionWing().id);
  } catch {}
  return reinaWorldLookPath();
}
function advVal(k, v) { return Advance.pct.has(k) ? (+v).toFixed(2).replace(/\.?0+$/, '') + '%' : fmt(v); }
function advLabel(k) { return (WonderGear.labels && WonderGear.labels[k]) || k; }
function advStatsPop() {
  const st = Advance.classStats(S), r = Advance.rank(S);
  const rows = Object.entries(st).map(([k, v]) => `<li><span>${advLabel(k)}</span><b>${advVal(k, v)}</b></li>`).join('');
  const t = Advance.titleStats(r);
  popup(`<div class="av-pop"><h3>Rank Advance Stats</h3><ul class="av-grid">${rows}</ul>
    <p class="av-cp">⚔ ${fmt(wgCP(st))}</p>
    ${r ? `<h4>Rank title · ${esc(Advance.titles[r - 1])}</h4><ul class="av-grid">${Object.entries(t).map(([k, v]) => `<li><span>${advLabel(k)}</span><b>+${advVal(k, v)}</b></li>`).join('')}</ul><p class="av-note">Only the title of your highest rank counts.</p>` : '<p class="av-note">Advance to R1 for your first rank title.</p>'}</div>`);
  $('#modal').classList.add('bw-pop', 'av-mpop');
}
function advTitleCard(r) {
  const t = Advance.titleStats(r);
  popup(`<div class="av-pop"><div class="av-tbig">${advTitle(r)}</div><h3>${esc(Advance.titles[r - 1])}</h3>
    <p class="av-note">R${r} rank title · granted when you advance to R${r}. Only the title of your highest rank counts.</p>
    <ul class="av-grid">${Object.entries(t).map(([k, v]) => `<li><span>${advLabel(k)}</span><b>+${advVal(k, v)}</b></li>`).join('')}</ul></div>`);
  $('#modal').classList.add('bw-pop', 'av-mpop');
}
function advGo(kind) {
  if (kind === 'pet') go('cityPet');
  else if (kind === 'boss') go('dungeons');
  else if (kind === 'power') { if (typeof homeMenu === 'function') { go('home'); } else go('home'); }
  else go('dungeons');
}
function advActivate(i) {
  const ok = Advance.activate(S, i, advCtx()); if (!ok) return;
  save(); showAdvance(); advFloat(Advance.rowStats(Advance.next(S)));
}
// stat gains rising beside the hero, one line after another
function advFloat(st) {
  const box = $('.av-stage'); if (!box) return;
  Object.entries(st).filter(([k, v]) => Advance.pct.has(k) ? v >= .01 : v >= 1).forEach(([k, v], n) => {
    const el = document.createElement('b'); el.className = 'av-float'; el.style.setProperty('--d', n * .16 + 's'); el.style.top = (30 + n * 6.5) + '%';
    el.textContent = '+ ' + advLabel(k) + ' ' + advVal(k, v); box.appendChild(el); setTimeout(() => el.remove(), 2600 + n * 160);
  });
}
// "Rank Advanced": full-screen moment with the hero in the new outfit and the painted rank title; tap or 5 s to go on
function advSplash(r, then) {
  const el = document.createElement('div'); el.className = 'av-splash';
  el.innerHTML = `<i class="av-sw"></i><i class="av-sw b"></i><div class="av-sbanner"><b>Rank Advanced</b></div>${advTitle(r, 'splash')}
    <img class="av-shero" src="${reinaWorldLookPath()}" alt=""><p class="av-stap">Tap anywhere to continue (<span>5</span>)</p>`;
  ($('#stage') || document.body).appendChild(el);
  let n = 5, done = false; const t = setInterval(() => { n--; const sp = el.querySelector('.av-stap span'); if (sp) sp.textContent = n; if (n <= 0) end(); }, 1000);
  function end() { if (done) return; done = true; clearInterval(t); el.classList.add('out'); setTimeout(() => { el.remove(); then && then(); }, 350); }
  setTimeout(() => el.addEventListener('pointerdown', end), 400);
}
function advQuick() {
  const n = Advance.quick(S);
  if (!n) { toast(Advance.markWhy(S)); return; }
  save(); toast(n + (n === 1 ? ' mark lit' : ' marks lit')); showAdvance();
}
function advTrial() {
  const why = Advance.trialWhy(S); if (why) { toast(why); return; }
  const ctx = advCtx(), r = Advance.next(S), res = Advance.trial(S, ctx.power);
  if (!res) return;
  save();
  const st = $('.av-boss'); if (st) st.classList.add('hit');
  setTimeout(() => {
    if (res.win) {
      if (typeof trailTick === 'function') trailTick('advance');
      showAdvance();
      const of = res.outfit ? `<p class="av-note">New outfit: <b>${esc(advOutfitName(res.outfit))}</b> (worn)</p>` : '';
      advSplash(r, () => resultShow({ title: 'Rank Up!', kicker: 'R' + r + ' · ' + Advance.titles[r - 1], stars: 3, win: true,
        body: `<div class="av-rtitle">${advTitle(r)}</div>${of}<div class="bag-gains">${res.reward.map(([id, n]) => `<span class="bag-gain">${bagIcon(id)}<b>×${fmt(n)}</b><small>${esc(WonderGear.bagItemById[id]?.name || id)}</small></span>`).join('')}</div>`,
        buttons: [['Confirm', 'gold', 'showAdvance()']] }));
    } else {
      resultShow({ title: 'Not yet', kicker: 'R' + r + ' Trial', stars: 0,
        body: `<p class="av-note">You took ${res.pct}% of the guardian's HP. It needs ${fmt(Advance.bossCp(r))} power; you have ${fmt(ctx.power)}.</p>`,
        buttons: [['Power Up', 'violet', "go('home')"], ['Back', 'gold', 'showAdvance()']] });
    }
  }, 900);
}
function showAdvance() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const ctx = advCtx(), r = Advance.rank(S), nx = Advance.next(S), ph = Advance.phase(S), v = Advance.peek(S), top = Advance.done(S);
  const shown = top ? r : nx;
  const un = Advance.unlocks[shown];
  const extra = [{ name: 'Pet', icon: 'petTreat', text: `every pet's level cap <em>+${Advance.petCapStep}</em> a rank (now +${Advance.petCap(S)})` },
    un ? { name: un.name, icon: un.icon, text: un.text }
      : { name: 'Skill', icon: 'enchantScroll', text: `your burst skill deals <em>${Math.round(Advance.skillStep * 100)}% more damage</em> a rank (now +${Math.round((Advance.skillMul(S) - 1) * 100)}%)` }];
  const ents = [...Advance.drops.map(d => ({ name: d.name, icon: d.icon, text: `guardian drop rate of <em>${d.what}</em> +${Math.round(d.step * 100)}% a rank (now +${Math.round(d.step * 100 * r)}%)` })), ...extra];
  const col = ents.map((d, i) => `<button class="av-nx${advTip === i ? ' on' : ''}" onclick="advTip=advTip===${i}?-1:${i};showAdvance()">${denPlain}${bagIcon(d.icon)}<span>${d.name}</span></button>`).join('');
  const tip = advTip >= 0 && ents[advTip] ? `<div class="av-tip" style="--ti:${advTip}"><b>◆ ${top ? 'Your rank bonus' : 'Unlocked on advancing'}:</b><p>${ents[advTip].text[0].toUpperCase() + ents[advTip].text.slice(1)}.</p></div>` : '';
  const node = (n, label) => { const st = top || n < ph ? 'done' : n === ph ? 'on' : ''; return `<div class="av-node ${st}"><i>${st === 'done' ? '✓' : ['I', 'II', 'III'][n - 1]}</i><span>${label}</span></div>`; };
  const rw = top ? '' : `<div class="av-rw">${advOutfitTile(nx)}<button onclick="advTitleCard(${nx})">${denPlain}${advTitle(nx, 'sm')}</button>${Advance.reward(nx).slice(0, 1).map(([id, n]) => `<span onclick="bagOpen('i:${id}')">${bagIcon(id)}<b>${n}</b></span>`).join('')}</div>`;
  let card = '';
  if (top) card = `<div class="av-card"><h3>Top rank reached</h3><p class="av-note">Every rank, mark and the ${esc(Advance.titles[r - 1])} title are yours.</p></div>`;
  else if (ph === 1) {
    const rows = Advance.rows(S, ctx), c = v.c | 0, nDone = rows.filter((x, i) => c & (1 << i)).length;
    card = `<div class="av-card"><h3>Complete <em>(${nDone}/4)</em></h3>${rows.map((x, i) => {
      const on = c & (1 << i), ok = x.have >= x.need;
      const btn = on ? '<span class="av-stamp">Completed</span>' : ok ? `<button class="av-btn" onclick="advActivate(${i})">${denPlain}Activate</button>` : `<button class="av-btn alt" onclick="advGo('${x.go}')">${denPlain}Go</button>`;
      return `<div class="av-row"><i class="av-ri">${wico(['star', 'paw', 'shield', 'swords'][i])}<small>${x.name}</small></i><p>${esc(x.text)} <em class="${ok ? 'ok' : 'no'}">(${advShort(Math.min(x.have, x.need))}/${advShort(x.need)})</em></p>${btn}</div>`;
    }).join('')}</div>`;
  } else if (ph === 2) {
    const m = v.m | 0, now = Advance.classStats(S), gain = Advance.markStats(nx, Advance.marks - m), c = Advance.markCost(nx);
    const why = Advance.markWhy(S);
    card = `<div class="av-card"><h3>Light the Marks <em>(${m}/${Advance.marks})</em></h3>
      <div class="av-marks">${Array.from({ length: Advance.marks }, (_, i) => `<i class="${i < m ? 'on' : ''}"></i>`).join('')}</div>
      <ul class="av-grid">${Object.entries(now).map(([k, val]) => `<li><span>${advLabel(k)}</span><b>${advVal(k, val)}</b><em>▲ ${advVal(k, gain[k])}</em></li>`).join('')}</ul>
      <p class="av-cost">Each mark: <span onclick="bagOpen('i:${Advance.sigil}')">${bagIcon(Advance.sigil)} ${fmt(Advance.have(S, Advance.sigil))}/${c.sigil}</span> <span>🪙 ${fmt(c.gold)}</span></p>
      <button class="av-btn big" ${why ? 'disabled' : ''} onclick="advQuick()">${denPlain}Quick Activate</button>${why ? whyGet(why, /gold/.test(why) ? 'gold' : Advance.sigil, 'av-why') : ''}</div>`;
  } else {
    const cp = Advance.bossCp(nx), best = v.best | 0;
    card = `<div class="av-card av-trial"><h3>Trial Challenge</h3><div class="av-tl">
      <div class="av-boss"><img src="${artPath(Advance.bossArt(nx))}" alt=""><b>R${nx} Guardian</b><small>Lv. ${Advance.levels[nx - 1]}</small>
        <p>CP: <em class="${ctx.power >= cp ? 'ok' : 'no'}">${fmt(cp)}</em></p><div class="av-bar"><i style="width:${best}%"></i><span>${best}%</span></div></div>
      <div class="av-tr"><h4>Advancement Rewards</h4>${rw}<p class="av-note">Your power ${fmt(ctx.power)}</p>
        <button class="av-btn big" onclick="advTrial()">${denPlain}Proceed Now</button></div></div></div>`;
  }
  $('#main').innerHTML = `<section class="av-room">
    <div class="av-top"><button class="av-back" data-back aria-label="Back" onclick="advanceBack()">‹</button><h2>Advance</h2>
      <span class="av-chip">${bagIcon(Advance.sigil)}<b>${fmt(Advance.have(S, Advance.sigil))}</b></span><span class="av-chip">🪙<b>${fmt(S.gold || 0)}</b></span></div>
    <div class="av-stage" style="--av-bg:url('${artPath('advance-bg')}')">
      ${advTitle(shown, 'head')}
      <div class="av-col"><small>Next rank:</small>${col}</div>${tip}
      <div class="av-hero"><img src="${top ? reinaWorldLookPath() : advPreview(nx)}" alt=""></div>
      ${ph < 3 && !top ? rw : ''}
      <button class="av-statsbtn" onclick="advStatsPop()">${denPlain}<i>✦</i><span>Stats</span></button>${typeof unlockRoad==='function'?`<button class="av-statsbtn av-roadbtn" onclick="unlockRoad()">${denPlain}<i>${wico('flag')}</i><span>Road</span></button>`:''}
      <div class="av-track" style="--p:${top ? 100 : (ph - 1) * 50}%"><b class="av-rank">R${shown}</b>${node(1, 'Phase 1')}${node(2, 'Phase 2')}${node(3, 'Phase 3')}</div>
    </div>
    ${card}
  </section>`;
}
// home bar over the chat strip: "Advance to R<n>" with the hero's face and the level progress
function advanceHome() {
  if (typeof bagArtVars === 'function') bagArtVars();
  if (typeof S === 'undefined' || Advance.done(S)) return '';
  const nx = Advance.next(S), ph = Advance.phase(S), v = Advance.peek(S), ctx = advCtx();
  let task;
  if (ph === 1) { const rows = Advance.rows(S, ctx), i = rows.findIndex((x, k) => !((v.c | 0) & (1 << k))), x = rows[i];
    task = x.have >= x.need ? 'Activate: ' + x.text : x.text + ' (' + fmt(Math.min(x.have, x.need)) + '/' + fmt(x.need) + ')'; }
  else if (ph === 2) task = 'Light the marks (' + (v.m | 0) + '/' + Advance.marks + ')';
  else task = 'Trial: R' + nx + ' Guardian';
  let face = artPath('reina-avatar'); try { face = reinaFaceUrl() || face; } catch {}
  return `<button class="city-adv" onclick="advanceOpen('home')">${denPlain}<img src="${face}" alt=""><span><b>${esc(task)}</b><small>R${nx} · Phase ${ph}/3</small></span>${advDue() ? '<i class="av-dot"></i>' : ''}</button>`;
}
function advShort(n) { return n >= 1e7 && typeof bagNum === 'function' ? bagNum(n) : fmt(n); }
