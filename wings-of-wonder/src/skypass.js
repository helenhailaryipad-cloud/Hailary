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
  perLv: 120,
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
    ['dungeon', 10, 60, 'Defeat dungeon guardians', "go('dungeons')"],
    ['dungeon', 20, 80, 'Defeat dungeon guardians', "go('dungeons')"],
    ['dungeon', 40, 150, 'Defeat dungeon guardians', "go('dungeons')"],
    ['realm', 3, 40, 'Run Resource Realms or gear halls', "go('realms')"],
    ['realm', 6, 60, 'Run Resource Realms or gear halls', "go('realms')"],
    ['matdun', 3, 40, 'Raid Material Dungeons', "playSection=0;go('cityGameplay')"],
    ['gearhall', 3, 40, 'Run the gear halls', "go('realms')"],
    ['hall_solo', 2, 60, 'Enter the Solo Sanctum', "rlPick('solo');go('realms')"],
    ['hall_deep', 3, 60, 'Defeat Moonless Deep bosses', "rlPick('deep');go('realms')"],
    ['hall_pet', 3, 60, 'Defeat Spirit Pet Haven bosses', "rlPick('pet');go('realms')"],
    ['hall_maze', 1, 20, 'Defeat Starwoven Labyrinth bosses', "rlPick('maze');go('realms')"],
    ['hall_maze', 2, 30, 'Defeat Starwoven Labyrinth bosses', "rlPick('maze');go('realms')"],
    ['hall_maze', 4, 40, 'Defeat Starwoven Labyrinth bosses', "rlPick('maze');go('realms')"],
    ['expdun', 2, 20, 'Enter the EXP Forest', "go('expLobby')"],
    ['carnage', 600, 40, 'Spend Carnage Points in Cloud War', "go('cloudWar')"],
    ['carnage', 1800, 100, 'Spend Carnage Points in Cloud War', "go('cloudWar')"],
    ['cloudkill', 10, 100, 'Defeat Cloud War defenders', "go('cloudWar')"],
    ['cloudkill', 20, 100, 'Defeat Cloud War defenders', "go('cloudWar')"],
    ['hunt', 10, 15, 'Draw in the Gear Hunt', "go('huntHall')"],
    ['hunt', 50, 50, 'Draw in the Gear Hunt', "go('huntHall')"],
    ['tomb', 1, 3, 'Open tomb chests (Ancient Titans)', "go('titans')"],
    ['tomb', 5, 15, 'Open tomb chests (Ancient Titans)', "go('titans')"],
    ['tomb', 10, 25, 'Open tomb chests (Ancient Titans)', "go('titans')"],
    ['pull', 10, 30, 'Pull in Star Rites', "go('rites')"],
    ['pull', 50, 60, 'Pull in Star Rites', "go('rites')"],
    ['contest', 2, 25, 'Fight in the Sky Contest', "playSection=4;go('cityGameplay')"],
    ['arena', 2, 25, 'Fight in the Sky Arena', "playSection=3;go('cityGameplay')"],
    ['guildhit', 1, 25, 'Strike the Guild Beast', "go('cityGuild')"],
    ['guildwar', 2, 20, 'Attack in the Guild War', "guildGo('War')"],
    ['duel', 2, 20, 'Fight in the Star Duel', "contestGo('Duel')"],
    ['gather', 1, 20, 'Join the Moonpool or the Starlight Ball', "go('gathering')"],
    ['fish', 1, 20, 'Fish at Moonwater Lake', "go('fishing')"],
    ['mirage', 2, 25, 'Clear Twin Mirage', "go('mirage')"],
    ['cloudhunt', 2, 25, 'Hunt sky beasts in Cloud War', "go('cloudWar')"],
    ['prisms', 288, 15, 'Spend 288 prisms', "go('rites')"],
    ['prisms', 588, 25, 'Spend 588 prisms', "go('rites')"],
    ['prisms', 1288, 40, 'Spend 1,288 prisms', "go('rites')"],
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
// Screen `skyPass`: a light room: top bar (back, clock, prisms), title, level badge, Sky Feather bar, the Skyhoard Chest;
// page `pass` (ten rows: Breeze Pass | level | Gold Feather Pass, Claim all, price plate, Reward Preview) or `tasks`.
let skpPage = 'pass', skpFrom = 'home';
function skyPassOpen(page = 'pass', from = 'home') { skpPage = page; skpFrom = from; go('skyPass'); }
function skpPop(html) { popup(html); $('#modal').classList.add('bw-pop', 'skp-pop'); }
function skpDebug() { return typeof wowTestPay === 'function' && wowTestPay(); }
function skpPainted() { return typeof heroPainted === 'function' && heroPainted(); }
function skpClock(ms) { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return d ? d + 'd ' + h + 'h' : h + 'h ' + String(m).padStart(2, '0') + 'm'; }
function skpToken(cls = '') { return `<img class="skp-tok ${cls}" src="${artPath('skypass-token')}" alt="Sky Feathers">`; }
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
function skpLookTile(kind, th, own) {
  const k = skpPainted() ? (kind === 'gown' ? 'frame' : kind === 'bow' ? 'bubble' : kind) : kind;
  return `<span class="bag-gain skp-look k-${k}" style="--rarity:#9a6ae8"><i class="skp-sr">SR</i>${own ? '<i class="skp-act">Activated</i>' : ''}<span class="skp-lart">${skpLookArt(k, th)}</span><small>${esc(skpLookName(k, th))}</small></span>`;
}
function skpOwnsLook(kind, th) {
  if (!th) return false; const G = WonderGear;
  if (skpPainted() && kind === 'gown') kind = 'frame'; if (skpPainted() && kind === 'bow') kind = 'bubble';
  if (kind === 'frame' || kind === 'bubble') return G.decoCopies(S, kind, th.id) > 0;
  if (kind === 'gown') return !!S.costumes?.owned?.includes(th.dress);
  return !!S.atelier?.owned?.includes('weapon' + th.bow);
}
function skpTiles(r, th) {
  if (typeof bagArtVars === 'function') bagArtVars();
  return (r.look ? skpLookTile(r.look, th, skpOwnsLook(r.look, th)) : '')
    + (r.gold ? bagGain({ kind: 'gold', n: r.gold }) : '')
    + (r.tix ? skpTixTile(r.tix) : '')
    + (r.pearls ? bagGain({ kind: 'pearls', n: r.pearls }) : '')
    + (r.prisms ? `<span class="bag-gain" style="--rarity:#a35ee8">${typeof prismIcon === 'function' ? prismIcon() : uiIcon('prism')}<b>+${fmt(r.prisms)}</b><small>Prisms</small></span>` : '')
    + Object.entries(r.items || {}).map(([id, n]) => bagGain({ kind: 'item', id, n })).join('');
}
function skpTixTile(n) { const r = SkyPass.nextRite(); return r ? `<span class="bag-gain skp-tix" style="--rarity:${r.hue}">${typeof riteTicket === 'function' ? riteTicket(r) : ''}<b>+${fmt(n)}</b><small>${esc(r.ticket)} · next rite</small></span>` : ''; }
function skpGains(out, th) {
  return (out.looks || []).map(([k, id]) => skpLookTile(k, WonderGear.avatarFrames.find(f => f.id === id) || th, false)).join('') + skpTiles({ tix: out.tix, gold: out.gold, pearls: out.pearls, prisms: out.prisms, items: out.items }, th);
}
function skpClosed() {
  const now = Date.now(), at = SkyPass.nextOpen(now), r = Rites.rite(SkyPass.week(at));
  $('#main').innerHTML = `<section class="skp-room p-closed"><div class="skp-top"><button class="skp-back" data-back aria-label="Back" onclick="go('home')">‹</button></div>
    <div class="skp-shut"><img src="${artPath('skypass-chest')}" alt=""><h1 class="skp-title">Sky Pass</h1><p>The Sky Pass comes with every second Star Rites rite. It returns with <b>${esc(r.name)}</b> in <b>${skpClock(at - now)}</b>.</p>
      <p>Its levels pay tickets for the rite after it, the season's SR looks and the Skyhoard Chest.</p><button class="skp-go" onclick="go('rites')">${denPlain}Star Rites</button></div></section>`;
}
function showSkyPass() {
  if (!SkyPass.open() && !SkyPass.due(S)) return skpClosed();
  const now = Date.now(), v = SkyPass.state(S, now), th = SkyPass.theme(now), L = SkyPass.level(v), max = L >= SkyPass.maxLv;
  const into = max ? v.xp - SkyPass.perLv * SkyPass.maxLv : v.xp - L * SkyPass.perLv;
  const taskDot = SkyPass.readyDaily(v).length + SkyPass.readyTasks(v).length > 0, rowDot = SkyPass.readyRows(v).length > 0;
  const top = `<div class="skp-top"><button class="skp-back" data-back aria-label="Back" onclick="go('${skpFrom === 'store' ? 'shop' : 'home'}')">‹</button>
    <span class="skp-time">${wico('time')} <b>${skpClock(SkyPass.ends(now) - now)}</b></span><span class="skp-chip">${typeof prismIcon === 'function' ? prismIcon() : uiIcon('prism')}${fmt(S.scales || 0)}</span></div>
    <div class="skp-head"><div class="skp-hl"><h1 class="skp-title">Sky Pass</h1>
      <div class="skp-lvrow"><span class="skp-lv"><b>${L}</b></span><div class="skp-bar"><small>Sky Feathers</small><i style="width:${max ? 100 : Math.round(into / SkyPass.perLv * 100)}%"></i><em>${max ? 'MAX' + (into > 0 ? ' +' + fmt(into) : '') : fmt(into) + ' / ' + SkyPass.perLv}</em></div></div>
      <small class="skp-theme">${esc(SkyPass.rite(now).name)} · tickets for <b>${esc(SkyPass.nextRite(now).name)}</b> · SR look: <b>${esc(th ? th.name : '')}</b></small></div>
      <button class="skp-chest" onclick="skpChestPop()">${denPlain}<img src="${artPath('skypass-chest')}" alt=""><span>Skyhoard Chest</span>${!v.ch && max ? '<i class="skp-dot"></i>' : ''}</button></div>`;
  let body;
  if (skpPage === 'tasks') {
    const row = (t, k, cur, done, ready, fn) => `<div class="skp-task${ready ? ' ready' : ''}${done ? ' done' : ''}"><div class="skp-tl"><b>${esc(t[3])} <em class="${cur >= t[1] ? 'ok' : ''}">(${fmt(Math.min(cur, t[1]))}/${t[0] === 'eur' ? (t[1] / 100).toFixed(2) : fmt(t[1])})</em></b></div>
      <span class="skp-rew">${skpToken()}<b>${t[2]}</b></span>${done ? '<span class="skp-done">Claimed</span>' : ready ? `<button class="skp-cl" onclick="${fn}(${k})">${denPlain}Claim</button>` : t[4] ? `<button class="skp-go" onclick="${t[4]}">${denPlain}Go</button>` : '<span></span>'}</div>`;
    const cents = c => c;
    const d = SkyPass.daily.map((t, k) => row(t, k, v.dc[t[0]] || 0, v.dg.includes(k), SkyPass.readyDaily(v).includes(k), 'skpDaily')).join('');
    const order = SkyPass.tasks.map((t, k) => k).sort((a, b) => (v.got.includes(a) - v.got.includes(b)) || (SkyPass.readyTasks(v).includes(b) - SkyPass.readyTasks(v).includes(a)) || a - b);
    const w = order.map(k => { const t = SkyPass.tasks[k]; return row(t, k, cents(v.c[t[0]] || 0), v.got.includes(k), SkyPass.readyTasks(v).includes(k), 'skpTask'); }).join('');
    body = `<div class="skp-list"><h3>Today · resets 00:00 UTC</h3>${d}<h3>This season</h3>${w}</div>
      ${taskDot ? `<button class="skp-all" onclick="skpClaimTasks()">${denPlain}Claim all feathers</button>` : ''}`;
  } else {
    const rows = SkyPass.rows.map((r, k) => {
      const on = k < L, fgot = v.fr.includes(k), ggot = v.gr.includes(k);
      return `<div class="skp-row${on ? ' on' : ''}"><div class="skp-cell${fgot ? ' got' : on ? ' ready' : ''}">${skpTiles(r.free, th)}${fgot ? '<i class="skp-tick">✓</i>' : ''}</div>
        <span class="skp-n"><b>${k + 1}</b></span>
        <div class="skp-cell gold${ggot ? ' got' : on && v.gp ? ' ready' : ''}">${v.gp ? '' : '<i class="skp-lock">' + wico('lock') + '</i>'}${r.gold.map(x => skpTiles(x, th)).join('')}${ggot ? '<i class="skp-tick">✓</i>' : ''}</div></div>`;
    }).join('');
    body = `<div class="skp-pass"><div class="skp-cols"><span>Breeze Pass</span><span></span><span class="g">Gold Feather Pass${v.gp ? ' ✓' : ''}</span></div>
      <div class="skp-rows">${rows}</div>
      <div class="skp-foot">${rowDot ? `<button class="skp-all" onclick="skpClaimRows()">${denPlain}Claim rewards</button>` : ''}
        ${v.gp ? '<span class="skp-owned">Gold Feather Pass active</span>' : `<button class="skp-buy" onclick="skpGoldAsk()">${denPlain}<b>${euro(SkyPass.goldEur)}</b><small>unlocks the Gold Feather Pass</small></button>`}
        <button class="skp-prev" onclick="skpPreview()">${denPlain}${wico('gift')}<span>Reward Preview</span></button></div></div>`;
  }
  const nav = `<div class="skp-nav"><button class="${skpPage === 'tasks' ? 'on' : ''}" onclick="skpGo('tasks')">${denPlain}${taskDot ? '<i class="skp-dot"></i>' : ''}${skpToken('n')}<span>Pass Tasks</span></button>
    <button class="${skpPage === 'pass' ? 'on' : ''}" onclick="skpGo('pass')">${denPlain}${rowDot ? '<i class="skp-dot"></i>' : ''}<img class="skp-tok n" src="${artPath('skypass-chest')}" alt=""><span>Sky Pass</span></button></div>`;
  const keep = document.querySelector('.skp-rows, .skp-list')?.scrollTop || 0;
  $('#main').innerHTML = `<section class="skp-room p-${skpPage}">${top}${body}${nav}</section>`;
  const sc = document.querySelector('.skp-rows, .skp-list'); if (sc && keep) sc.scrollTop = keep;
}
function skpGo(p) { skpPage = p; showSkyPass(); }
function skpDaily(k) { if (SkyPass.claimDaily(S, k)) { save(); showSkyPass(); } }
function skpTask(k) { if (SkyPass.claimTask(S, k)) { save(); showSkyPass(); } }
function skpClaimTasks() { if (SkyPass.claimAllTasks(S)) { save(); showSkyPass(); } }
function skpClaimRows() {
  const th = SkyPass.theme(), g = SkyPass.claimRows(S, skpPainted()); if (!g) return;
  save(); wallet(); showSkyPass();
  resultShow({ title: 'Rewards!', kicker: 'Sky Pass', win: true, stars: 3, body: `<div class="bag-gains">${skpGains(g, th)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function skpPreview() {
  const th = SkyPass.theme(), merge = list => { const o = {}; for (const r of list) { if (r.look) (o.looks ??= []).push(r.look); for (const k of ['tix', 'gold', 'pearls', 'prisms']) if (r[k]) o[k] = (o[k] || 0) + r[k]; for (const [id, n] of Object.entries(r.items || {})) (o.items ??= {})[id] = (o.items[id] || 0) + n; } return o; };
  const show = o => (o.looks || []).map(k => skpLookTile(k, th, skpOwnsLook(k, th))).join('') + skpTiles({ tix: o.tix, gold: o.gold, pearls: o.pearls, prisms: o.prisms, items: o.items }, th);
  skpPop(`<h2>Reward Preview</h2><h3 class="skp-ph">Breeze Pass · free</h3><div class="skp-gains">${show(merge(SkyPass.rows.map(r => r.free)))}</div>
    <h3 class="skp-ph g">Gold Feather Pass</h3><div class="skp-gains">${show(merge(SkyPass.rows.flatMap(r => r.gold)))}</div>
    <p class="skp-note">Tickets go to the next rite, ${esc(SkyPass.nextRite()?.name || '')}. The SR look changes with every Sky Pass season: one of the SR Fashion themes, ${esc(th?.name || '')} this week.${skpPainted() ? ' Your class gets the frame and bubble again instead of the gown and bow.' : ''}</p>`);
}
function skpChestPop() {
  const v = SkyPass.read(S), why = SkyPass.chestWhy(S), tiles = skpTiles(SkyPass.chest);
  skpPop(`<h2>Skyhoard Chest</h2><img class="skp-cbig" src="${artPath('skypass-chest')}" alt=""><div class="skp-gains">${tiles}</div>
    <h3 class="skp-ph g">With the Gold Feather Pass you get it twice${v.gp ? ' ✓' : ''}</h3><div class="skp-gains dim">${tiles}</div>
    ${v.ch ? '<span class="skp-claimed">Claimed</span>' : why ? `<p class="skp-note">${why} of the Sky Pass to open the chest.</p><button class="skp-price" disabled>${denPlain}${euro(SkyPass.chestEur)}</button>` : `<button class="skp-price" onclick="skpChestBuy()">${denPlain}${euro(SkyPass.chestEur)}</button>`}
    <p class="skp-small">Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>`);
}
function skpChestBuy() {
  if (!skpDebug()) { toast('Payment is not connected yet'); return; }
  const g = SkyPass.buyChest(S); if (!g) return;
  if (typeof cuPaid === 'function') cuPaid(SkyPass.chestEur);
  save(); wallet(); $('#modal').close?.(); showSkyPass();
  resultShow({ title: 'Skyhoard Chest!', kicker: 'Sky Pass', win: true, stars: 3, body: `<div class="bag-gains">${skpGains(g)}</div>`, buttons: [['Confirm', 'gold', 'resultClose()']] });
}
function skpGoldAsk() {
  const th = SkyPass.theme(), v = SkyPass.read(S), L = SkyPass.level(v), all = SkyPass.rows.flatMap(r => r.gold);
  skpPop(`<h2>Gold Feather Pass</h2><p class="skp-note">Opens the gold column of this season: two rewards on every level, the season's SR ${skpPainted() ? 'frame and bubble' : 'gown and bow'}. Levels you already reached pay at once${L ? ' (' + L + ' now)' : ''}. A Skyhoard Chest pays twice.</p><p class="skp-note"><b>Only for this season: it ends in ${skpClock(SkyPass.ends() - Date.now())}.</b> Rewards not claimed by then are gone.</p>
    <div class="skp-gains">${all.map(r => skpTiles(r, th)).join('')}</div>
    <button class="skp-price" onclick="skpGoldBuy()">${denPlain}${euro(SkyPass.goldEur)}</button>
    <p class="skp-small">Real-money payments are not connected in this prototype yet, so nothing is charged and nothing is given.</p>`);
}
function skpGoldBuy() {
  if (!skpDebug()) { toast('Payment is not connected yet'); return; }
  const g = SkyPass.buyGold(S); if (!g) return;
  if (typeof cuPaid === 'function') cuPaid(SkyPass.goldEur);
  save(); wallet(); $('#modal').close?.(); skpPage = 'pass'; showSkyPass(); toast('Gold Feather Pass unlocked');
}
