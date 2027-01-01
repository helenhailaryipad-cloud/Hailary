// Sky Pass (2026-12-17, user photos of the reference's Gold Pass: a free Copper track and a paid Gold track side by side
// on ten levels, Gold Token EXP from a long task list (bosses, hunts, dungeons, spending, top-ups), an "Extra grand prize"
// chest sold apart that pays twice with the Gold pass, a Jackpot Preview of each track with SR looks). Own names, numbers
// and art: Breeze Pass (free) and Gold Feather Pass (EUR 5.49), Sky Feathers fill the level bar, the Skyhoard Chest
// (EUR 10.99, opens at the last level; with the Gold Feather Pass it pays twice). Second look (same day, user: "the pass belongs
// to the gacha: its rewards are tickets for the NEXT gacha, the chest 680 crystals + 1,000 tickets; not every gacha, about once in
// two"): a season = one Star Rites rite and runs on every other rite (`open`: odd periods, so Celestial Bloom of 2026-12-17 has one); the levels pay tickets of the rite
// that comes next.
// Each season has an SR theme (one of the plain SR Fashion themes, in turn): its avatar frame and chat bubble on the free
// track, its gown and bow on the gold track (a painted class gets frame / bubble copies instead). Real money is NOT
// connected: prices open an info card, `?debug=1` has a test purchase. Rules `SkyPass` (pure); UI below SKYPASS_UI.
// Optional save `S.spass {w, xp, c{}, got[], dd, dc{}, dg[], fr[], gr[], gp, ch}` (`SkyPass.valid`). Placeholders.
'use strict';
const SkyPass = {
  anchor: Date.UTC(2026, 10, 30),
  perLv: 115,
  maxLv: 10,
  goldEur: 5.49,
  chestEur: 10.99,
  chest: { prisms: 680, tix: 1000, items: { charmSun: 2, fruitDrake: 2, ascendShard: 10, wingQuill: 2, featherSun: 2 } },
  // [key, goal, feathers, text, opener]
  daily: [
    ['login', 1, 10, 'Log in today', ''],
    ['dungeon', 5, 25, 'Defeat dungeon guardians', "go('dungeons')"],
    ['expdun', 1, 20, 'Clear the EXP Forest', "go('expLobby')"],
    ['matdun', 2, 15, 'Raid Material Dungeons', "playSection=0;go('cityGameplay')"],
    ['wheel', 1, 10, 'Spin the Boss Roulette', "openBossWheel()"],
    ['fish', 1, 10, 'Cast at Moonwater Lake', "go('fishing')"]
  ],
  tasks: [
    ['dungeon', 12, 60, 'Defeat dungeon guardians', "go('dungeons')"],
    ['dungeon', 25, 80, 'Defeat dungeon guardians', "go('dungeons')"],
    ['dungeon', 45, 150, 'Defeat dungeon guardians', "go('dungeons')"],
    ['realm', 4, 40, 'Run Resource Realms or gear halls', "go('realms')"],
    ['realm', 8, 60, 'Run Resource Realms or gear halls', "go('realms')"],
    ['matdun', 3, 40, 'Raid Material Dungeons', "playSection=0;go('cityGameplay')"],
    ['gearhall', 3, 40, 'Run the gear halls', "go('realms')"],
    ['hall_solo', 2, 60, 'Enter the Solo Sanctum', "rlPick('solo');go('realms')"],
    ['hall_deep', 3, 60, 'Defeat Moonless Deep bosses', "rlPick('deep');go('realms')"],
    ['hall_pet', 3, 60, 'Defeat Spirit Pet Haven bosses', "rlPick('pet');go('realms')"],
    ['hall_maze', 1, 20, 'Defeat Starwoven Labyrinth bosses', "rlPick('maze');go('realms')"],
    ['hall_maze', 2, 30, 'Defeat Starwoven Labyrinth bosses', "rlPick('maze');go('realms')"],
    ['hall_maze', 4, 40, 'Defeat Starwoven Labyrinth bosses', "rlPick('maze');go('realms')"],
    ['expdun', 2, 20, 'Enter the EXP Forest', "go('expLobby')"],
    ['carnage', 660, 40, 'Spend Carnage Points in Cloud War', "go('cloudWar')"],
    ['carnage', 1980, 100, 'Spend Carnage Points in Cloud War', "go('cloudWar')"],
    ['cloudkill', 12, 100, 'Defeat Cloud War defenders', "go('cloudWar')"],
    ['cloudkill', 24, 100, 'Defeat Cloud War defenders', "go('cloudWar')"],
    ['hunt', 8, 15, 'Draw in the Gear Hunt', "go('huntHall')"],
    ['hunt', 40, 50, 'Draw in the Gear Hunt', "go('huntHall')"],
    ['tomb', 1, 3, 'Open tomb chests (Ancient Titans)', "go('titans')"],
    ['tomb', 4, 15, 'Open tomb chests (Ancient Titans)', "go('titans')"],
    ['tomb', 9, 25, 'Open tomb chests (Ancient Titans)', "go('titans')"],
    ['pull', 8, 30, 'Pull in Star Rites', "go('rites')"],
    ['pull', 45, 60, 'Pull in Star Rites', "go('rites')"],
    ['contest', 2, 25, 'Fight in the Sky Contest', "playSection=4;go('cityGameplay')"],
    ['arena', 2, 25, 'Fight in the Sky Arena', "playSection=3;go('cityGameplay')"],
    ['guildhit', 1, 25, 'Strike the Guild Beast', "go('cityGuild')"],
    ['guildwar', 2, 20, 'Attack in the Guild War', "guildGo('War')"],
    ['duel', 2, 20, 'Fight in the Star Duel', "contestGo('Duel')"],
    ['gather', 1, 20, 'Join the Moonpool or the Starlight Ball', "go('gathering')"],
    ['fish', 1, 20, 'Fish at Moonwater Lake', "go('fishing')"],
    ['mirage', 2, 25, 'Clear Twin Mirage', "go('mirage')"],
    ['cloudhunt', 2, 25, 'Hunt sky beasts in Cloud War', "go('cloudWar')"],
    ['prisms', 250, 15, 'Spend 250 prisms', "go('rites')"],
    ['prisms', 550, 25, 'Spend 550 prisms', "go('rites')"],
    ['prisms', 1200, 40, 'Spend 1,200 prisms', "go('rites')"],
    ['eur', 109, 15, 'Top up EUR 1.09', "go('topup')"],
    ['eur', 549, 25, 'Top up EUR 5.49', "go('topup')"],
    ['eur', 1099, 40, 'Top up EUR 10.99', "go('topup')"]
  ],
  // one free reward and two gold rewards a level; `look` = the season theme's piece
  rows: [
    { free: { tix: 50 }, gold: [{ tix: 100 }, { items: { ascendShard: 2 } }] },
    { free: { items: { petTreat: 10 } }, gold: [{ tix: 100 }, { items: { badgeOre: 6 } }] },
    { free: { tix: 50 }, gold: [{ tix: 150 }, { items: { wingPlume: 6 } }] },
    { free: { look: 'frame' }, gold: [{ look: 'bow' }, { items: { ascendShard: 3 } }] },
    { free: { tix: 100 }, gold: [{ tix: 150 }, { items: { relicDust: 20 } }] },
    { free: { pearls: 2000 }, gold: [{ tix: 150 }, { items: { chest2: 2 } }] },
    { free: { look: 'bubble' }, gold: [{ look: 'gown' }, { items: { rebirthStone: 2 } }] },
    { free: { tix: 100 }, gold: [{ tix: 200 }, { items: { ascendShard: 5 } }] },
    { free: { items: { stonebag: 4 } }, gold: [{ tix: 200 }, { items: { petegg: 1 } }] },
    { free: { tix: 150 }, gold: [{ tix: 250 }, { prisms: 100 }] }
  ],
  week(now = Date.now()) { return typeof Rites !== 'undefined' ? Rites.period(now) : 0; },
  ends(now = Date.now()) { return typeof Rites !== 'undefined' ? Rites.ends(this.week(now)) : now; },
  open(now = Date.now()) { return Math.abs(this.week(now)) % 2 === 1; },
  // the next season's start (when closed) / the rite whose tickets the levels pay (the one after this season's)
  nextOpen(now = Date.now()) { return this.open(now) ? now : this.ends(now); },
  nextRite(now = Date.now()) { return typeof Rites !== 'undefined' ? Rites.rite(this.week(now) + 1) : null; },
  rite(now = Date.now()) { return typeof Rites !== 'undefined' ? Rites.rite(this.week(now)) : null; },
  day(now = Date.now()) { return Math.floor(now / 864e5); },
  theme(now = Date.now()) {
    const list = (globalThis.WonderGear?.avatarFrames || []).filter(f => f.rar === 'sr');
    const k = Math.floor(this.week(now) / 2); return list.length ? list[((k % list.length) + list.length) % list.length] : null;
  },
  fresh(w, d) { return { w, xp: 0, c: {}, got: [], dd: d, dc: { login: 1 }, dg: [], fr: [], gr: [], gp: false, ch: 0 }; },
  state(s, now = Date.now()) {
    const w = this.week(now), d = this.day(now);
    if (!s.spass || s.spass.w !== w) s.spass = this.fresh(w, d);
    const v = s.spass;
    if (v.dd !== d) { v.dd = d; v.dc = { login: 1 }; v.dg = []; }
    return v;
  },
  read(s, now = Date.now()) { return s.spass && s.spass.w === this.week(now) ? this.state(s, now) : this.fresh(this.week(now), this.day(now)); },
  tick(s, key, n = 1, now = Date.now()) {
    if (!(n > 0) || !s || !this.open(now)) return;
    if (!this.daily.some(t => t[0] === key) && !this.tasks.some(t => t[0] === key)) return;
    const v = this.state(s, now);
    v.c[key] = Math.min(1e9, (v.c[key] || 0) + n);
    if (this.daily.some(t => t[0] === key)) v.dc[key] = Math.min(1e9, (v.dc[key] || 0) + n);
  },
  paid(s, eur, now = Date.now()) { if (eur > 0) this.tick(s, 'eur', Math.round(eur * 100), now); },
  level(v) { return Math.min(this.maxLv, Math.floor(v.xp / this.perLv)); },
  readyDaily(v) { return this.daily.map((t, k) => k).filter(k => !v.dg.includes(k) && (v.dc[this.daily[k][0]] || 0) >= this.daily[k][1]); },
  readyTasks(v) { return this.tasks.map((t, k) => k).filter(k => !v.got.includes(k) && (v.c[this.tasks[k][0]] || 0) >= this.tasks[k][1]); },
  addXp(v, n) { v.xp = Math.min(this.perLv * this.maxLv * 4, v.xp + n); },
  claimDaily(s, k, now = Date.now()) {
    const v = this.state(s, now); if (!this.readyDaily(v).includes(k)) return 0;
    v.dg.push(k); this.addXp(v, this.daily[k][2]); return this.daily[k][2];
  },
  claimTask(s, k, now = Date.now()) {
    const v = this.state(s, now); if (!this.readyTasks(v).includes(k)) return 0;
    v.got.push(k); this.addXp(v, this.tasks[k][2]); return this.tasks[k][2];
  },
  claimAllTasks(s, now = Date.now()) {
    const v = this.state(s, now); let n = 0;
    for (const k of this.readyDaily(v)) n += this.claimDaily(s, k, now);
    for (const k of this.readyTasks(v)) n += this.claimTask(s, k, now);
    return n;
  },
  readyRows(v) {
    const out = [], L = this.level(v);
    for (let k = 0; k < L; k++) { if (!v.fr.includes(k)) out.push(['free', k]); if (v.gp && !v.gr.includes(k)) out.push(['gold', k]); }
    return out;
  },
  // gives one reward; looks need the season theme. painted = a painted class (gown / bow become frame / bubble copies)
  give(s, r, th, painted, out, now = Date.now()) {
    const G = globalThis.WonderGear;
    if (r.gold) { s.gold = (s.gold || 0) + r.gold; out.gold = (out.gold || 0) + r.gold; }
    if (r.prisms) { s.scales = (s.scales || 0) + r.prisms; out.prisms = (out.prisms || 0) + r.prisms; }
    if (r.tix) { const R = typeof Rites !== 'undefined' ? Rites : null, rite = this.nextRite(now); if (R && rite) { const v = R.state(s, now); v.t[rite.id] = (v.t[rite.id] || 0) + r.tix; out.tix = (out.tix || 0) + r.tix; } }
    if (r.pearls) { s.pearls = (s.pearls || 0) + r.pearls; out.pearls = (out.pearls || 0) + r.pearls; }
    for (const [id, n] of Object.entries(r.items || {})) { G?.bagAdd?.(s, id, n); (out.items ??= {})[id] = (out.items[id] || 0) + n; }
    if (r.look && th) {
      let kind = r.look;
      if (painted && kind === 'gown') kind = 'frame';
      if (painted && kind === 'bow') kind = 'bubble';
      if (kind === 'frame' || kind === 'bubble') {
        const st = G.supremeState(s), store = G.decoKinds[kind].store;
        st[store][th.id] = (st[store][th.id] || 0) + 1; if (!st[kind]) st[kind] = th.id; G.supremePack(s, st);
        (out.looks ??= []).push([kind, th.id]);
      } else if (kind === 'gown') {
        const cl = s.costumes ??= {}; cl.owned ??= []; cl.equipped ??= {};
        if (cl.owned.includes(th.dress)) { s.pearls = (s.pearls || 0) + 3000; out.pearls = (out.pearls || 0) + 3000; }
        else { cl.owned.push(th.dress); (out.looks ??= []).push(['gown', th.id]); }
      } else if (kind === 'bow') {
        const at = s.atelier ??= { owned: [] }; at.owned ??= [];
        if (at.owned.includes('weapon' + th.bow)) { s.pearls = (s.pearls || 0) + 3000; out.pearls = (out.pearls || 0) + 3000; }
        else { at.owned.push('weapon' + th.bow); (out.looks ??= []).push(['bow', th.id]); }
      }
    }
    return out;
  },
  claimRows(s, painted = false, now = Date.now()) {
    if (!this.open(now) && !s.spass) return null;
    const v = this.state(s, now), th = this.theme(now), out = {}, list = this.readyRows(v);
    if (!list.length) return null;
    for (const [tr, k] of list) {
      const r = this.rows[k];
      if (tr === 'free') { v.fr.push(k); this.give(s, r.free, th, painted, out, now); }
      else { v.gr.push(k); for (const x of r.gold) this.give(s, x, th, painted, out, now); }
    }
    return out;
  },
  // Gold Feather Pass bought (future payment / ?debug=1): the gold column opens; a chest bought before pays its second copy now.
  buyGold(s, now = Date.now()) {
    if (!this.open(now)) return null;
    const v = this.state(s, now); if (v.gp) return null;
    v.gp = true; const out = {};
    if (v.ch === 1) { v.ch = 2; this.give(s, this.chest, null, false, out, now); }
    return out;
  },
  chestWhy(s, now = Date.now()) { if (!this.open(now)) return 'Closed'; const v = this.read(s, now); return v.ch ? 'Claimed' : this.level(v) < this.maxLv ? 'Reach Lv. ' + this.maxLv : ''; },
  buyChest(s, now = Date.now()) {
    if (this.chestWhy(s, now)) return null;
    const v = this.state(s, now), out = {};
    this.give(s, this.chest, null, false, out, now); v.ch = 1;
    if (v.gp) { this.give(s, this.chest, null, false, out, now); v.ch = 2; }
    return out;
  },
  due(s, now = Date.now()) {
    try { if (!this.open(now)) return false; const v = this.read(s, now); return this.readyDaily(v).length + this.readyTasks(v).length + this.readyRows(v).length > 0; } catch { return false; }
  },
  valid(v) {
    if (v === undefined) return true;
    const int = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
    const list = (a, n) => Array.isArray(a) && a.length <= n && new Set(a).size === a.length && a.every(k => int(k, n - 1));
    const counts = o => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length <= 40 && Object.entries(o).every(([k, n]) => /^[a-z]{2,12}$/.test(k) && int(n, 1e9));
    return !!v && typeof v === 'object' && !Array.isArray(v) && int(v.w, 1e5) && int(v.xp, this.perLv * this.maxLv * 4) && int(v.dd, 1e7)
      && counts(v.c) && counts(v.dc) && list(v.got, this.tasks.length) && list(v.dg, this.daily.length) && list(v.fr, this.maxLv) && list(v.gr, this.maxLv)
      && typeof v.gp === 'boolean' && int(v.ch, 2) && (v.ch !== 2 || v.gp);
  }
};
if (typeof globalThis !== 'undefined') globalThis.SkyPass = SkyPass;
// Counts every task key Wayfarer Quests counts (trailTick, prisms spent) and every top-up (Top-up Fest record).
(function () {
  try {
    if (typeof Trail !== 'undefined' && !Trail.skyHook) {
      const t = Trail.tick; Trail.tick = function (s, key, n) { const r = t.apply(this, arguments); try { SkyPass.tick(s, key, n); } catch { } return r; }; Trail.skyHook = true;
    }
    if (typeof Topup !== 'undefined' && !Topup.skyHook) {
      const f = Topup.festRecord; Topup.festRecord = function (s, eur) { const r = f.apply(this, arguments); try { SkyPass.paid(s, eur); } catch { } return r; }; Topup.skyHook = true;
    }
  } catch { }
})();

// ---------------------------------------------------------------------------------------------------- SKYPASS_UI
// Screen `skyPass` in the one format (2027-01-01): a terrace above the clouds (`skypass-bg`), on it the season's gown on HER with the season's bow, the chest
// beside her; in the golden frame the whole way of ten levels at one glance (free above, gold below). Pages of the bar: Pass | Tasks | Chest | Rules.
let skpPage = 'pass', skpFrom = 'home';
function skyPassOpen(page = 'pass', from = 'home') { skpPage = page; skpFrom = from; go('skyPass'); }
function skpDebug() { return typeof wowTestPay === 'function' && wowTestPay(); }
function skpPainted() { return typeof heroPainted === 'function' && heroPainted(); }
function skpClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function skpToken(cls = '') { return `<img class="skp-tok ${cls}" src="${artPath('skypass-token')}" alt="Sky Feathers">`; }
function skpKind(kind) { return skpPainted() ? (kind === 'gown' ? 'frame' : kind === 'bow' ? 'bubble' : kind) : kind; }
function skpLookName(kind, th) {
  if (!th) return '';
  if (kind === 'gown') return (typeof THEME_GOWNS !== 'undefined' && THEME_GOWNS[th.id]) || th.name + ' Gown';
  if (kind === 'bow') return (typeof styleSets !== 'undefined' && styleSets.Weapons.names[th.bow - 1]) || th.name + ' Bow';
  return th.name + (kind === 'frame' ? ' Frame' : ' Bubble');
}
function skpLookArt(kind, th) {
  if (!th) return '';
  if (kind === 'frame') return typeof frameArt === 'function' ? frameArt(th.id, true, 'skp-frame') : '';
  if (kind === 'bubble') return typeof bubbleArt === 'function' ? bubbleArt(th.id, 'Hi!') : '';
  if (kind === 'gown') return (typeof fxDressArt === 'function' ? fxDressArt(`previewRegisteredDress('${th.dress}')`, artPath('fit-icon-' + th.dress)) : '');
  if (kind === 'bow') return typeof fxBowArt === 'function' ? fxBowArt(`previewRegisteredEquipment('Weapons',${th.bow})`) : '';
  return '';
}
// one reward = one enamel square: [picture, number, colour, name]
function skpParts(r, th) {
  if (typeof bagArtVars === 'function') bagArtVars();
  const out = [], rite = SkyPass.nextRite(), hue = k => typeof bagHue === 'function' ? bagHue(k) : '#f0a040';
  if (r.look && th) { const k = skpKind(r.look); out.push([`<span class="skp-art k-${k}">${skpLookArt(k, th)}</span>`, 0, '#9a6ae8', skpLookName(k, th)]); }
  if (r.tix && rite) out.push([typeof riteTicket === 'function' ? riteTicket(rite) : '', r.tix, rite.hue, `${rite.ticket}: tickets for ${rite.name}`]);
  if (r.gold) out.push([uiIcon('gold'), r.gold, hue('o'), 'Gold']);
  if (r.pearls) out.push([uiIcon('pearl'), r.pearls, hue('b'), 'Moon Pearls']);
  if (r.prisms) out.push([uiIcon('prism'), r.prisms, '#a35ee8', 'Prisms']);
  for (const [id, n] of Object.entries(r.items || {})) { const i = WonderGear.bagItemById[id]; out.push([bagIcon(id), n, hue(i.rarity), i.name]); }
  return out;
}
function skpSq(r, th, cls = '') { return skpParts(r, th).map(([p, n, c, name]) => `<button class="twg-t skp-q ${cls}" style="--rarity:${c}" aria-label="${esc(name)}" onclick="skpSay('${esc(name).replace(/'/g, '’')}${n > 1 ? ' ×' + fmt(n) : ''}')">${denPlain}${p}${n > 1 ? `<b${n > 999 ? ' class="w4"' : ''}>${n > 9999 ? Math.round(n / 1000) + 'K' : fmt(n)}</b>` : ''}${cls === 'got' ? '<i class="skp-tick"></i>' : ''}</button>`).join(''); }
function skpSay(t) { const e = document.querySelector('#main .skp-say'); if (e) e.textContent = t; }
function skpGains(out, th) {
  const look = (out.looks || []).map(([k, id]) => `<span class="bag-gain" style="--rarity:#9a6ae8"><span class="skp-art k-${k}">${skpLookArt(k, WonderGear.avatarFrames.find(f => f.id === id) || th)}</span><small>${esc(skpLookName(k, WonderGear.avatarFrames.find(f => f.id === id) || th))}</small></span>`).join('');
  return look + skpParts({ tix: out.tix, gold: out.gold, pearls: out.pearls, prisms: out.prisms, items: out.items }, th).map(([p, n, c, name]) => `<span class="bag-gain" style="--rarity:${c}">${p}<b>${fmt(n)}</b><small>${esc(name)}</small></span>`).join('');
}
// The scene: she in the season's gown with the season's bow (a painted class as she is, with the season's frame), the chest beside her.
function skpFig(th) {
  let src = ''; try { src = skpPainted() || !th ? reinaWorldLookPath() : registeredLookPath(th.dress, undefined, th.bow, (typeof fashionWing === 'function' && fashionWing()?.id) || ''); } catch { }
  return src ? `<img class="skp-me" src="${src}" alt="">` : '';
}
function skpScene(th, chest) {
  const frame = th ? `<button class="skp-fr" aria-label="${esc(th.name)} Frame" onclick="skpSay('${esc(th.name)} Frame and Bubble')">${denPlain}${skpLookArt('frame', th)}${skpLookArt('bubble', th)}</button>` : '';
  return `<div class="skp-sc">${frame}${skpFig(th)}${chest ? `<button class="skp-ch" aria-label="Skyhoard Chest" onclick="skpGo('chest')">${denPlain}<img src="${artPath('skypass-chest')}" alt=""></button>` : ''}</div>`;
}
function skpPageDraw(sub, pic, frame, v, cls = '') {
  const dots = v ? [SkyPass.readyRows(v).length > 0, SkyPass.readyDaily(v).length + SkyPass.readyTasks(v).length > 0] : [];
  gmLobby({ id: 'skp twg gml-side ' + cls, title: 'Sky Pass', bg: 'skypass-bg', back: `go('${skpFrom === 'store' ? 'shop' : 'home'}')`,
    top: [[uiIcon('prism'), fmt(S.scales || 0)]], pic: `<p class="twg-count">${sub}</p>${pic}`, frame,
    steps: [[wico('scroll'), 'Do the tasks', 'Each one gives Sky Feathers.'], [skpToken(), 'Go up the levels', `${SkyPass.perLv} feathers a level, a gift on every one.`], [wico('crown'), 'Gold Pass', 'Two more gifts a level, also for the levels you already have.']],
    foot: 'A season lasts as long as its Star Rite. Take your gifts before it ends.', noRules: !v,
    bar: v ? [[skpToken(), 'Pass', "skpGo('pass')", dots[0], skpPage === 'pass'], ['scroll', 'Tasks', "skpGo('tasks')", dots[1], skpPage === 'tasks'], [`<img src="${artPath('skypass-chest')}" alt="">`, 'Chest', "skpGo('chest')", 0, skpPage === 'chest']] : [] });
}
function skpLevelBar(v) {
  const L = SkyPass.level(v), max = L >= SkyPass.maxLv, into = max ? SkyPass.perLv : v.xp - L * SkyPass.perLv;
  return `<div class="skp-lv">${skpToken()}<b>Level ${L}</b><span><i style="width:${Math.round(into / SkyPass.perLv * 100)}%"></i></span><em>${max ? 'Full' : into + '/' + SkyPass.perLv}</em></div>`;
}
function skpBtn(t, f, off) { return `<button class="gml-play" ${off ? 'disabled' : ''} onclick="${f}">${denPlain}<b>${t}</b></button>`; }
function skpClosed() {
  const now = Date.now(), at = SkyPass.nextOpen(now), th = SkyPass.theme(at + 1000), r = Rites.rite(SkyPass.week(at));
  skpPageDraw(`Back in ${skpClock(at - now)}`, skpScene(th, 0), [`<p class="gml-line">It comes with every second Star Rite. Next: <b>${esc(r.name)}</b></p>`, `<div class="skp-all">${skpSq({ look: 'gown' }, th)}${skpSq({ look: 'bow' }, th)}${skpPainted() ? '' : skpSq({ look: 'frame' }, th) + skpSq({ look: 'bubble' }, th)}</div>`, `<p class="gml-line skp-say">The looks of the next season</p>`, `<div class="twg-two">${skpBtn('Star Rites', "go('rites')")}</div>`], null);
}
// What is still to be done: of several steps of one thing only the next one; what is not open yet stands last.
function skpTodo(v) {
  const seen = new Set(), rows = [];
  SkyPass.daily.forEach((t, k) => { if (!v.dg.includes(k)) rows.push({ t, k, day: 1, cur: v.dc[t[0]] || 0, ready: SkyPass.readyDaily(v).includes(k) }); });
  SkyPass.tasks.forEach((t, k) => { if (v.got.includes(k) || seen.has(t[0])) return; seen.add(t[0]); rows.push({ t, k, day: 0, cur: v.c[t[0]] || 0, ready: SkyPass.readyTasks(v).includes(k) }); });
  for (const r of rows) r.lock = r.t[4] && typeof unlockOfCall === 'function' ? unlockOfCall(r.t[4]) || (/^hall_/.test(r.t[0]) && Realms.hallOpen && !Realms.hallOpen(S, r.t[0].slice(5)) ? { lv: Realms.get(r.t[0].slice(5))?.lv } : null) : null;
  const money = r => /^(prisms|eur)$/.test(r.t[0]) ? 1 : 0;
  return rows.sort((a, b) => b.ready - a.ready || !!a.lock - !!b.lock || b.day - a.day || money(a) - money(b) || (a.lock?.lv || 0) - (b.lock?.lv || 0) || a.k - b.k);
}
const SKP_PIC = { login: 'guildsign', dungeon: 'dungeon', expdun: 'exp', matdun: 'mat', wheel: 'wheel', fish: 'moon', realm: 'realms', gearhall: 'realms', carnage: 'carnage', cloudkill: 'rally', cloudhunt: 'cloudhunt', hunt: 'gallop', tomb: 'tomb', pull: 'pull', contest: 'contest', arena: 'arena', guildhit: 'beast', guildwar: 'guildwar', duel: 'arena', gather: 'gather', mirage: 'mirage', prisms: 'pull', eur: 'golden' };
function skpTaskRow(r) {
  const { t, k, cur } = r, eur = t[0] === 'eur', goal = t[1], n = x => eur ? (x / 100).toFixed(2) : fmt(x);
  const act = r.ready ? `<button class="twg-b" data-mk="1" onclick="${r.day ? 'skpDaily' : 'skpTask'}(${k})">${denPlain}Take</button>` : r.lock ? `<span class="twg-off">Lv. ${r.lock.lv || '?'}</span>` : t[4] ? `<button class="twg-b pale" onclick="${t[4]}">${denPlain}Go</button>` : '';
  return `<div class="skp-tk${r.ready ? ' ready' : ''}${r.lock ? ' shut' : ''}">${typeof muPic === 'function' ? muPic(SKP_PIC[t[0]] || 'realms', t[0] === 'matdun' ? 'matMount' : '') : ''}<div><b>${esc(t[3])}</b><small>${r.day ? 'Today · ' : ''}${n(Math.min(cur, goal))} / ${n(goal)}</small></div><span class="skp-f">+${t[2]}${skpToken()}</span><div class="twg-act">${act}</div></div>`;
}
function showSkyPass() {
  if (!SkyPass.open() && !SkyPass.due(S)) return skpClosed();
  const now = Date.now(), v = SkyPass.state(S, now), th = SkyPass.theme(now), L = SkyPass.level(v), left = skpClock(SkyPass.ends(now) - now), sub = `${esc(th ? th.name : '')} season · ${left} left`;
  const keep = document.querySelector('#main .skp-ls')?.scrollTop || 0, kx = document.querySelector('#main .skp-way')?.scrollLeft;
  if (skpPage === 'tasks') {
    const todo = skpTodo(v), ready = todo.filter(r => r.ready).length;
    skpPageDraw(sub, '', [skpLevelBar(v), `<div class="skp-ls">${todo.map(skpTaskRow).join('') || '<p class="gml-line">All done for this season.</p>'}</div>`, ready > 1 ? `<div class="twg-two">${skpBtn('Take all', 'skpClaimTasks()')}</div>` : ''], v, 'gml-long');
    const e = document.querySelector('#main .skp-ls'); if (e && keep) e.scrollTop = keep; return;
  }
  if (skpPage === 'chest') {
    const why = SkyPass.chestWhy(S), line = v.ch === 2 ? 'Opened, both times' : v.ch ? 'Opened. With the Gold Pass it opens once more' : v.gp ? 'With your Gold Pass it opens <b>twice</b>' : 'With the Gold Pass it opens <b>twice</b>';
    skpPageDraw(sub, `<div class="skp-big"><img src="${artPath('skypass-chest')}" alt=""></div>`, [`<h2 class="skp-nm">Skyhoard Chest</h2>`, `<div class="skp-all">${skpSq(SkyPass.chest, th)}</div>`, `<p class="gml-line skp-say">${line}</p>`, v.ch ? '' : `<div class="twg-two">${skpBtn(why ? `Opens at level ${SkyPass.maxLv}` : euro(SkyPass.chestEur), 'skpAsk(1)', !!why)}</div>`], v, 'skp-low');
    return;
  }
  const row = SkyPass.rows.map((r, k) => { const on = k < L, f = v.fr.includes(k), g = v.gr.includes(k);
    return `<div class="skp-c${on ? ' on' : ''}">${skpSq(r.free, th, f ? 'got' : on ? 'ready' : '')}<em>${k + 1}</em>${r.gold.map(x => skpSq(x, th, g ? 'got' : on && v.gp ? 'ready' : '')).join('')}</div>`; }).join('');
  const n = SkyPass.readyRows(v).length, claim = skpBtn(n ? 'Take gifts' : 'Tasks', n ? 'skpClaimRows()' : "skpGo('tasks')");
  skpPageDraw(sub, skpScene(th, 1), [skpLevelBar(v), `<div class="skp-tr"><div class="skp-lb"><b>Free</b><em></em><b class="g">${v.gp ? '' : wico('lock')}Gold</b></div><div class="skp-way">${row}</div></div>`,
    `<p class="gml-line skp-say">${v.gp ? 'Your Gold Pass is open until the season ends' : `Gold Pass: two more gifts a level, for this season`}</p>`, `<div class="twg-two">${claim}${v.gp ? '' : skpBtn('Gold Pass ' + euro(SkyPass.goldEur), 'skpAsk(0)')}</div>`], v);
  if (typeof faceWhenReady === 'function') faceWhenReady('#main .skp-frame img', 'skyPass');
  const w = document.querySelector('#main .skp-way'); if (w && w.scrollWidth > w.clientWidth + 4) w.scrollLeft = kx ?? Math.max(0, (L - 1)) * (w.scrollWidth / SkyPass.maxLv);
}
function skpGo(p) { skpPage = p; if (typeof screenChangedAt !== 'undefined') screenChangedAt = Date.now(); showSkyPass(); }
function skpDaily(k) { if (SkyPass.claimDaily(S, k)) { save(); showSkyPass(); } }
function skpTask(k) { if (SkyPass.claimTask(S, k)) { save(); showSkyPass(); } }
function skpClaimTasks() { if (SkyPass.claimAllTasks(S)) { save(); showSkyPass(); } }
function skpWon(title, g, th) { save(); wallet(); showSkyPass(); if (g) resultShow({ title, kicker: 'Sky Pass', win: true, stars: 3, body: `<div class="bag-gains">${skpGains(g, th)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] }); }
function skpClaimRows() { const th = SkyPass.theme(), g = SkyPass.claimRows(S, skpPainted()); if (g) skpWon('Rewards!', g, th); }
// Gold Pass (0) or Skyhoard Chest (1): what is in it, until when, the price. Payment is NOT connected (test purchase only).
function skpAsk(chest) {
  const th = SkyPass.theme(), v = SkyPass.read(S), L = SkyPass.level(v), sum = {};
  for (const r of chest ? [SkyPass.chest] : SkyPass.rows.flatMap(r => r.gold)) { if (r.look) (sum.looks ??= []).push(r.look); for (const k of ['tix', 'pearls', 'prisms']) if (r[k]) sum[k] = (sum[k] || 0) + r[k]; for (const [id, n] of Object.entries(r.items || {})) (sum.items ??= {})[id] = (sum.items[id] || 0) + n; }
  popup(`<h2>${chest ? 'Skyhoard Chest' : 'Gold Pass'}</h2><div class="skp-all pop">${(sum.looks || []).map(k => skpSq({ look: k }, th)).join('')}${skpSq(sum, th)}</div>
    <p>${chest ? (v.gp ? 'You get all of this <b>twice</b>.' : 'With the Gold Pass you get all of this twice.') : `All of this on the ten levels${L ? `, levels 1-${L} at once` : ''}. <b>Only this season: ${skpClock(SkyPass.ends() - Date.now())} left.</b>`}</p>
    <div class="den-actions"><button class="den-gold" onclick="${chest ? 'skpChestBuy()' : 'skpGoldBuy()'}">${denPlain}${euro(chest ? SkyPass.chestEur : SkyPass.goldEur)}</button></div>
    <p>Real-money payments are not connected yet, so nothing is charged and nothing is given.</p>`);
}
function skpChestBuy() {
  if (!skpDebug()) { toast('Payment is not connected yet'); return; }
  const g = SkyPass.buyChest(S); if (!g) return;
  if (typeof cuPaid === 'function') cuPaid(SkyPass.chestEur);
  $('#modal').close?.(); skpWon('Skyhoard Chest!', g);
}
function skpGoldBuy() {
  if (!skpDebug()) { toast('Payment is not connected yet'); return; }
  const g = SkyPass.buyGold(S); if (!g) return;
  if (typeof cuPaid === 'function') cuPaid(SkyPass.goldEur);
  $('#modal').close?.(); skpPage = 'pass'; skpWon('Skyhoard Chest!', Object.keys(g).length ? g : null);
}
