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
// Screen `advance` (2027-01-01): she stands on the marble disc in the clothes the next rank brings, beside her its painted title and its gifts;
// in the frame only the step of now (four things to reach, ten marks, the guardian). Bonus = what a rank changes, now and next.
let advFrom = 'home', advPage = 'rank';
function advanceOpen(from) { advFrom = from || 'home'; advPage = 'rank'; go('advance'); }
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
function advTitleCard(r) {
  popup(`<div class="ghl-got gqs-p"><h2>${esc(Advance.titles[r - 1])}</h2><div class="avc-big">${advTitle(r)}</div><div class="svp-r">${Object.entries(Advance.titleStats(r)).map(([k, v]) => `<p><span>${advLabel(k)}</span><b class="up">+${advVal(k, v)}</b></p>`).join('')}</div><p>The title of R${r}. Your highest one counts.</p></div>`);
}
function advGo(kind) { if (kind === 'pet') petOpen('Formation'); else if (kind === 'power') go('powerHall'); else go(kind === 'boss' ? 'dungeons' : 'expLobby'); }
function advLight() {   // everything of the first step that is reached, in one tap
  const n = Advance.activateAll(S, advCtx()); if (!n) return; save(); showAdvance();
  const st = Advance.rowStats(Advance.next(S)); for (const k in st) st[k] *= n; advFloat(st);
}
// stat gains rising beside the hero, one line after another
function advFloat(st) {
  const box = $('.avc-s'); if (!box?.appendChild) return;
  Object.entries(st).filter(([k, v]) => Advance.pct.has(k) ? v >= .01 : v >= 1).forEach(([k, v], n) => {
    const el = document.createElement('b'); el.className = 'avc-up'; el.style.setProperty('--d', n * .14 + 's'); el.style.top = (18 + n * 8) + '%';
    el.textContent = '+' + advVal(k, Advance.round(k, v)) + ' ' + advLabel(k); box.appendChild(el); setTimeout(() => el.remove(), 2600 + n * 140);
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
  const m = Advance.peek(S).m | 0, n = Advance.quick(S), nx = Advance.next(S); if (!n) { toast(Advance.markWhy(S)); return; }
  const a = Advance.markStats(nx, m), b = Advance.markStats(nx, m + n); for (const k in b) b[k] -= a[k]; save(); showAdvance(); advFloat(b);
}
// The guardian is really fought (two foes, about twelve seconds); the button only stands there when her power is enough.
function advTrial() {
  const ctx = advCtx(), r = Advance.next(S); if (Advance.trialWhy(S) || ctx.power < Advance.bossCp(r)) return;
  const res = Advance.trial(S, ctx.power); if (!res?.win) return; save(); if (typeof trailTick === 'function') trailTick('advance');
  const done = () => { if (screen !== 'advance') return; showAdvance(); advSplash(r, () => resultShow({ title: 'Rank Up!', kicker: 'R' + r + ' · ' + Advance.titles[r - 1], stars: 3, win: true,
    body: `<div class="av-rtitle">${advTitle(r)}</div><div class="bag-gains">${res.reward.map(([id, n]) => bagGain({ kind: 'item', id, n })).join('')}</div>`, buttons: [['OK', 'gold', 'showAdvance()']] })); };
  if (typeof crwPage !== 'function' || typeof document.querySelectorAll !== 'function') return done();
  const art = i => i ? Advance.bossArt(r) : 'guardian-t' + (7 + r % 20);
  $('#main').innerHTML = crwPage({ bg: 'advance-bg', me: arfCard(esc(heroNm()), 'R' + (r - 1)), foe: arfCard('<span class="crw-t2"></span>', '<span class="crw-t3"></span>') });
  const page = document.querySelector('.crw-box'); crwHunt({ bg: 'advance-bg', pw: 2 / 3, ring: .68, foe: { art: art(0) } });
  crwRun({ n: 2, live: () => screen === 'advance' && document.querySelector('.crw-box') === page, foe: i => ({ art: art(i), name: i ? 'R' + r + ' Guardian' : 'Gate Warden', sub: (i + 1) + ' / 2' }), fell: () => [], end: () => 'Victory!', done });
}
function advRow(p, name, sub, act, cls) { return `<div class="skp-tk${cls || ''}"><span class="cup-p">${p}</span><div><b>${name}</b><small>${sub}</small></div><span></span><div class="twg-act">${act}</div></div>`; }
function showAdvance() {
  if (typeof bagArtVars === 'function') bagArtVars();
  const ctx = advCtx(), r = Advance.rank(S), nx = Advance.next(S), ph = Advance.phase(S), v = Advance.peek(S), top = Advance.done(S), shown = top ? r : nx;
  let frame, foe = '';
  const gifts = top ? '' : `<div class="avc-g">${Advance.reward(nx).map(([id, n]) => kitItem(id, n)).join('')}</div>`, title = `<button class="avc-t" onclick="advTitleCard(${shown})">${denPlain}${advTitle(shown)}</button>`;
  if (advPage === 'bonus') {
    const now = Advance.bonus(S), then = top ? now : Advance.bonus({ advance: { r: nx, c: 0, m: 0, best: 0 } }), f = (k, n) => WonderGear.percentKeys.has(k) && !Advance.pct.has(k) ? n + '%' : advVal(k, n);
    const rows = Object.keys(then).map(k => [advLabel(k), top ? '' : f(k, now[k] || 0), f(k, Math.max(then[k], now[k] || 0))]), p = (x, k = r) => '+' + Math.round(x * k * 100) + '%';
    rows.push(['Rare finds', p(Advance.drops[0].step), p(Advance.drops[0].step, nx)], ['Big skill', p(Advance.skillStep), p(Advance.skillStep, nx)], ['Pet levels', '+' + Advance.petCap(S), '+' + Advance.petCapStep * nx]);
    const un = Object.entries(Advance.unlocks).find(([k]) => +k > r);
    frame = [`<h2 class="skp-nm">${top ? 'R' + r : `R${r} <i class="tri"></i> R${nx}`}</h2>`, `<div class="svp-r">${rows.map(([n, a, b]) => `<p><span>${n}</span>${a && a !== b && !/^\+?0%?$/.test(a) ? `<b>${a}<i class="tri"></i></b>` : ''}<b class="${a && a !== b ? 'up' : ''}">${b}</b></p>`).join('')}</div>`, un ? `<p class="gml-line">R${un[0]} opens <b>${un[1].name}</b></p>` : ''];
  } else if (top) frame = [`<h2 class="skp-nm">R${r} · ${esc(Advance.titles[r - 1])}</h2>`, '<p class="gml-line">The highest rank. All of it is yours.</p>'];
  else if (ph === 1) {
    const rows = Advance.rows(S, ctx), c = v.c | 0, ready = rows.some((x, i) => !(c & 1 << i) && x.have >= x.need);
    frame = [`<h2 class="skp-nm">R${nx} · ${esc(Advance.titles[nx - 1])}</h2>`, `<div class="skp-ls">${rows.map((x, i) => { const on = c & (1 << i), ok = x.have >= x.need; return advRow(wico(['star', 'paw', 'shield', 'swords'][i]), esc(['Hero level', 'Lead pet level', `Guardians T${Advance.tierNeed(nx)} and up`, 'Power'][i]), `${advShort(Math.min(x.have, x.need))} / ${advShort(x.need)}`, on ? '<span class="twg-done">✓</span>' : ok ? '' : `<button class="twg-b pale" onclick="advGo('${x.go}')">${denPlain}Go</button>`, ok && !on ? ' ready' : ''); }).join('')}</div>`,
      ready ? `<div class="twg-two"><button class="gml-play" data-mk="1" onclick="advLight()">${denPlain}<b>Light up</b></button></div>` : ''];
  } else if (ph === 2) {
    const m = v.m | 0, c = Advance.markCost(nx), why = Advance.markWhy(S), gain = Advance.markStats(nx, 1);
    frame = [`<h2 class="skp-nm">Ten marks for R${nx}</h2>`, `<div class="avc-m">${Array.from({ length: Advance.marks }, (_, i) => `<i class="${i < m ? 'on' : ''}"></i>`).join('')}</div>`, `<p class="gml-line cup-l">${Object.entries(gain).filter(([k]) => /^(attack|health|defense|penetration)$/.test(k)).map(([k, n]) => `<span>${advLabel(k)} <b class="ok">+${advVal(k, n)}</b></span>`).join('')}</p>`,
      `<div class="gml-go frg-go"><span class="frg-c">${fgCost(bagIcon(Advance.sigil), Advance.have(S, Advance.sigil), c.sigil, `bagOpen('i:${Advance.sigil}')`)}${fgCost(uiIcon('gold'), S.gold || 0, c.gold)}</span><button class="gml-play" ${why ? 'disabled' : 'data-mk="1"'} onclick="advQuick()">${denPlain}<b>Light</b></button><span class="frg-r"></span></div>`, why ? whyGet(why, /gold/.test(why) ? 'gold' : Advance.sigil) : ''];
  } else {
    const cp = Advance.bossCp(nx), ok = ctx.power >= cp; foe = `<img class="avc-foe" src="${artPath(Advance.bossArt(nx))}" alt="">`;
    frame = [`<h2 class="skp-nm">The guardian of R${nx}</h2>`, `<p class="gml-line cup-l"><span>Needed <b class="${ok ? 'ok' : ''}">${advShort(cp)}</b></span><span>You <b>${advShort(ctx.power)}</b></span></p>`, `<div class="twg-two">${ok ? `<button class="gml-play" data-mk="1" onclick="advTrial()">${denPlain}<b>Fight</b></button>` : skpBtn('Upgrade', "go('powerHall')")}</div>`];
  }
  gmLobby({ id: 'avc twg gml-side' + (ph === 1 || advPage === 'bonus' ? '' : ' low'), title: 'Advance', rib: 1, bg: 'advance-bg', back: 'advanceBack()', top: [[bagIcon(Advance.sigil), fmt(Advance.have(S, Advance.sigil))], [uiIcon('gold'), fgBank(S.gold || 0)]],
    pic: `<div class="avc-s${foe ? ' two' : ''}"><img class="avc-me" src="${top || foe ? reinaWorldLookPath() : advPreview(nx)}" alt="">${foe || title}${foe ? '' : gifts}</div>`, frame: frame.filter(Boolean),
    bar: [['crown', 'Steps', "advPage='rank';showAdvance()", advDue(), advPage !== 'bonus'], ['star', 'Bonus', "advPage='bonus';showAdvance()", 0, advPage === 'bonus']],
    steps: [[wico('star'), 'Four things to reach', 'Level, pet, guardians, power.'], [bagIcon(Advance.sigil), 'Ten marks', 'Ascent Sigils from guardians light them.'], [wico('swords'), 'One guardian', 'Beat it: new rank, title and clothes.']], foot: 'What you have lit stays lit.' });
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
